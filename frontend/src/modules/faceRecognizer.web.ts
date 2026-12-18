/**
 * Face print (browser build): the MobileFaceNet model run with TensorFlow Lite for
 * the web. The runtime and the model are served from /tflite and /models
 * (frontend/public), so it works without the internet.
 */
import type { FaceBox } from "./faceDetect";
import { FACE_MODEL_SIZE, REGION_SIZE, alignFace, faceRegion, toModelInput, unitLength } from "./facePixels";

type Model = { predict(t: unknown): { dataSync(): ArrayLike<number>; dispose(): void } };
let modelPromise: Promise<Model | null> | null = null;
let modelLoading = false;

/**
 * Run one of the TensorFlow scripts from /tflite. They are "UMD" scripts that
 * check for a global module/exports/define first; run with those hidden, so
 * they always put tf / tflite on window, whatever else the page has loaded.
 */
async function runScript(src: string): Promise<void> {
  const res = await fetch(src);
  if (!res.ok) throw new Error("could not load " + src);
  const code = await res.text();
  // eslint-disable-next-line no-new-func
  new Function("exports", "module", "define", code + "\n//# sourceURL=" + src).call(window, undefined, undefined, undefined);
}

function loadModel(): Promise<Model | null> {
  if (!modelPromise) {
    modelLoading = true;
    modelPromise = (async () => {
      try {
        const w = window as any;
        if (!w.tf) await runScript("/tflite/tf-core.min.js");
        if (!w.tf?.findBackend?.("cpu")) await runScript("/tflite/tf-backend-cpu.min.js");
        if (!w.tflite) await runScript("/tflite/tf-tflite.min.js");
        w.tflite.setWasmPath("/tflite/");
        return (await w.tflite.loadTFLiteModel("/models/mobilefacenet.tflite")) as Model;
      } catch (e) {
        console.warn("[faceRecognizer] could not load the face model:", e);
        modelPromise = null;
        return null;
      } finally {
        modelLoading = false;
      }
    })();
  }
  return modelPromise;
}

/** True while the face model is still being fetched and started. */
export function isFaceRecognizerLoading(): boolean {
  return modelLoading;
}

export function warmUpFaceRecognizer(): void {
  loadModel();
}

export async function faceModelReady(): Promise<boolean> {
  return (await loadModel()) !== null;
}

function loadImage(uri: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = uri;
  });
}

/** The face print for the face found at `box`, or undefined when the model is not available. */
export async function faceEmbedding(uri: string, box: FaceBox, _size?: { width: number; height: number }): Promise<number[] | undefined> {
  const model = await loadModel();
  if (!model) return undefined;
  const img = await loadImage(uri);
  // the area around the face, shrunk to REGION_SIZE, then turned straight
  const R = REGION_SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = R;
  canvas.height = R;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return undefined;
  ctx.fillStyle = "rgb(128,128,128)"; // a face near the edge: grey outside the photo
  ctx.fillRect(0, 0, R, R);
  const region = faceRegion(box);
  ctx.drawImage(img, region.x, region.y, region.side, region.side, 0, 0, R, R);
  const face = alignFace(ctx.getImageData(0, 0, R, R).data, R, R, region, box);
  const S = FACE_MODEL_SIZE;
  const tf = (window as any).tf;
  const input = tf.tensor(toModelInput(face), [1, S, S, 3]);
  try {
    const out = model.predict(input);
    const emb = unitLength(out.dataSync());
    out.dispose();
    return emb;
  } finally {
    input.dispose();
  }
}

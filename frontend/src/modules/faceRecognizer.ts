/**
 * Face print (phone build): the MobileFaceNet model (assets/models/mobilefacenet.tflite)
 * run on the device with react-native-fast-tflite. The browser build uses
 * faceRecognizer.web.ts instead.
 *
 * Needs an app built after the model was added (a new EAS build); in an older
 * build the model cannot load and faceEmbedding gives undefined.
 */
import jpeg from "jpeg-js";
import { Buffer } from "buffer";
import type { FaceBox } from "./faceDetect";
import { REGION_SIZE, alignFace, faceRegion, toModelInput, unitLength } from "./facePixels";

type Model = { run(input: ArrayBuffer[]): Promise<ArrayBuffer[]> };
let modelPromise: Promise<Model | null> | null = null;
let modelLoading = false;

function loadModel(): Promise<Model | null> {
  if (!modelPromise) {
    modelLoading = true;
    modelPromise = (async () => {
      try {
        const { loadTensorflowModel } = await import("react-native-fast-tflite");
        return (await loadTensorflowModel(require("../../assets/models/mobilefacenet.tflite"), [])) as unknown as Model;
      } catch (e) {
        console.warn("[faceRecognizer] could not load the face model:", e);
        return null; // an older app build without the model runtime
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

/** The face print for the face found at `box`, or undefined when the model is not available. */
export async function faceEmbedding(
  uri: string,
  box: FaceBox,
  size?: { width: number; height: number }
): Promise<number[] | undefined> {
  const model = await loadModel();
  if (!model) return undefined;
  const { manipulateAsync, SaveFormat } = await import("expo-image-manipulator");
  const info = size?.width && size?.height ? size : await manipulateAsync(uri, []);
  // the area around the face (kept inside the photo), shrunk to REGION_SIZE
  const region = faceRegion(box);
  const side = Math.round(Math.min(region.side, info.width, info.height));
  const originX = Math.max(0, Math.min(info.width - side, Math.round(region.x)));
  const originY = Math.max(0, Math.min(info.height - side, Math.round(region.y)));
  const R = REGION_SIZE;
  const cut = await manipulateAsync(
    uri,
    [{ crop: { originX, originY, width: side, height: side } }, { resize: { width: R, height: R } }],
    { base64: true, format: SaveFormat.JPEG, compress: 0.95 }
  );
  if (!cut.base64) return undefined;
  const decoded = jpeg.decode(Buffer.from(cut.base64, "base64"), { useTArray: true });
  if (!decoded?.data || !decoded.width || !decoded.height) return undefined;
  // then turned straight, with the face points measured in that picture
  const face = alignFace(decoded.data, decoded.width, decoded.height, { x: originX, y: originY, side }, box);
  const input = toModelInput(face);
  const [out] = await model.run([input.buffer as ArrayBuffer]);
  return unitLength(new Float32Array(out));
}

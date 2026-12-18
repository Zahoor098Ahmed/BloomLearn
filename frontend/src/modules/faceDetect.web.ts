/**
 * Find the face in a photo (web build): MediaPipe's BlazeFace detector, run
 * fully in the browser. Its files are served from /mediapipe (frontend/public),
 * so it works without the internet.
 *
 * Returns the biggest face with its eye positions, `null` when the photo has
 * no face, or `undefined` when the detector could not be loaded.
 */
import type { FaceBox } from "./faceDetect";
export type { FaceBox } from "./faceDetect";

type Detector = import("@mediapipe/tasks-vision").FaceDetector;
let detectorPromise: Promise<Detector | null> | null = null;
let detectorLoading = false;

function loadDetector(): Promise<Detector | null> {
  if (!detectorPromise) {
    detectorLoading = true;
    detectorPromise = (async () => {
      try {
        // loaded from /mediapipe at run time: Metro cannot bundle this file
        const load = new Function("u", "return import(u)") as (u: string) => Promise<typeof import("@mediapipe/tasks-vision")>;
        const { FilesetResolver, FaceDetector } = await load("/mediapipe/vision_bundle.mjs");
        const files = await FilesetResolver.forVisionTasks("/mediapipe");
        return await FaceDetector.createFromOptions(files, {
          baseOptions: { modelAssetPath: "/mediapipe/blaze_face_short_range.tflite", delegate: "CPU" },
          runningMode: "IMAGE",
          minDetectionConfidence: 0.45,
        });
      } catch (e) {
        console.warn("[faceDetect] could not load the face detector:", e);
        detectorPromise = null; // try again next time
        return null;
      } finally {
        detectorLoading = false;
      }
    })();
  }
  return detectorPromise;
}

/** True while the face finder's files are still being fetched and started. */
export function isFaceDetectorLoading(): boolean {
  return detectorLoading;
}

/** Start loading the detector early (the camera screen calls this when it opens). */
export function warmUpFaceDetector(): void {
  loadDetector();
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

type Found = { box: { originX: number; originY: number; width: number; height: number }; points: { x: number; y: number }[] };

/** Look for a face in part of the picture (x, y, size as parts of the whole), zoomed to fill the detector. */
function detectIn(detector: Detector, img: HTMLImageElement, part: { x: number; y: number; w: number; h: number }): Found | null {
  const sx = part.x * img.width;
  const sy = part.y * img.height;
  const sw = part.w * img.width;
  const sh = part.h * img.height;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sw);
  canvas.height = Math.round(sh);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  const found = detector.detect(canvas).detections.filter((d) => d.boundingBox);
  if (!found.length) return null;
  const best = found.reduce((p, q) => (q.boundingBox!.width * q.boundingBox!.height > p.boundingBox!.width * p.boundingBox!.height ? q : p));
  const b = best.boundingBox!;
  // back to the whole picture's pixels
  return {
    box: { originX: sx + b.originX, originY: sy + b.originY, width: b.width, height: b.height },
    // BlazeFace points: two eyes, nose tip, mouth middle, two ears
    points: (best.keypoints ?? []).map((k) => ({ x: sx + k.x * sw, y: sy + k.y * sh })),
  };
}

// The whole picture first; then, for a child standing further back (a small face
// the detector can miss), the middle of the picture zoomed in.
const PARTS = [
  { x: 0, y: 0, w: 1, h: 1 },
  { x: 0.2, y: 0.15, w: 0.6, h: 0.7 },
  { x: 0.3, y: 0.2, w: 0.4, h: 0.5 },
  { x: 0.35, y: 0.22, w: 0.3, h: 0.4 },
];

export async function detectFace(uri: string): Promise<FaceBox | null | undefined> {
  const detector = await loadDetector();
  if (!detector) return undefined;
  try {
    const img = await loadImage(uri);
    let hit: Found | null = null;
    for (const part of PARTS) {
      hit = detectIn(detector, img, part);
      if (hit) break;
    }
    if (!hit) return null;
    // Look again at just the area around the face: in a big camera frame the
    // face is tiny for the detector, and its eye/nose/mouth points come out
    // rough; zoomed in they are exact (needed to line the face up).
    const side = Math.max(hit.box.width, hit.box.height) * 2.6;
    const cx = hit.box.originX + hit.box.width / 2;
    const cy = hit.box.originY + hit.box.height / 2;
    const x0 = Math.max(0, cx - side / 2), y0 = Math.max(0, cy - side / 2);
    const x1 = Math.min(img.width, cx + side / 2), y1 = Math.min(img.height, cy + side / 2);
    const closer = detectIn(detector, img, { x: x0 / img.width, y: y0 / img.height, w: (x1 - x0) / img.width, h: (y1 - y0) / img.height });
    if (closer) hit = closer;
    let leftEye: FaceBox["leftEye"];
    let rightEye: FaceBox["rightEye"];
    if (hit.points.length >= 2) {
      const [p, q] = hit.points;
      [leftEye, rightEye] = p.x <= q.x ? [p, q] : [q, p];
    }
    const b = hit.box;
    return { x: b.originX, y: b.originY, width: b.width, height: b.height, leftEye, rightEye, nose: hit.points[2], mouth: hit.points[3] };
  } catch {
    return null;
  }
}

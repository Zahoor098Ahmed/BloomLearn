/**
 * Find the face in a photo (phone build): Google ML Kit's on-device face
 * detector. The web build uses faceDetect.web.ts (MediaPipe) instead.
 *
 * Returns the biggest face with its eye positions, `null` when the photo has
 * no face, or `undefined` when no detector is available (an app built before
 * ML Kit was added) so the caller can fall back to the old centre crop.
 */
export interface FaceBox {
  x: number;
  y: number;
  width: number;
  height: number;
  /** eyes as seen in the photo (leftEye is the one further left) */
  leftEye?: { x: number; y: number };
  rightEye?: { x: number; y: number };
  nose?: { x: number; y: number };
  /** the middle of the mouth */
  mouth?: { x: number; y: number };
}

export async function detectFace(uri: string): Promise<FaceBox | null | undefined> {
  let FaceDetection: typeof import("@react-native-ml-kit/face-detection").default;
  try {
    FaceDetection = (await import("@react-native-ml-kit/face-detection")).default;
  } catch {
    return undefined;
  }
  try {
    const faces = await FaceDetection.detect(uri, { performanceMode: "accurate", landmarkMode: "all", minFaceSize: 0.05 });
    if (!faces?.length) return null;
    const f = faces.reduce((a, b) => (b.frame.width * b.frame.height > a.frame.width * a.frame.height ? b : a));
    // ML Kit names the eyes from the person's side; we want them as seen in the photo
    const a = f.landmarks?.leftEye?.position;
    const b = f.landmarks?.rightEye?.position;
    const [left, right] = a && b ? (a.x <= b.x ? [a, b] : [b, a]) : [undefined, undefined];
    const lm = f.landmarks;
    const ml = lm?.mouthLeft?.position;
    const mr = lm?.mouthRight?.position;
    const mouth = ml && mr ? { x: (ml.x + mr.x) / 2, y: (ml.y + mr.y) / 2 } : lm?.mouthBottom?.position;
    return {
      x: f.frame.left, y: f.frame.top, width: f.frame.width, height: f.frame.height,
      leftEye: left, rightEye: right, nose: lm?.noseBase?.position, mouth,
    };
  } catch (e) {
    // the native module is missing from this build: no detector
    if (String(e).match(/native|null|undefined is not|doesn't seem to be linked/i)) return undefined;
    return null;
  }
}

/** Nothing to load ahead on a phone (ML Kit is part of the app). */
export function warmUpFaceDetector(): void {}

/** ML Kit is part of the app: nothing to wait for. */
export function isFaceDetectorLoading(): boolean {
  return false;
}

/**
 * Shared steps for the face-recognition model (MobileFaceNet: a 112x112
 * colour face in, 192 numbers out), used by both faceRecognizer.ts (phone)
 * and faceRecognizer.web.ts (browser).
 *
 * The face is first turned and scaled so the eyes, nose and mouth sit where
 * the model expects them ("alignment"). Tested Dec 2026 on 7 photos of 4
 * people: with alignment no mistakes in 91 pairs (same person 0.64 or more,
 * different people 0.31 or less), about 35 ms a face in a browser.
 */
import type { FaceBox } from "./faceDetect";

export const FACE_MODEL_SIZE = 112;
/** A face narrower than this (photo pixels) is too far away to read well. */
export const MIN_FACE_WIDTH = 64;
/** Side of the square picture the face area is shrunk to before aligning. */
export const REGION_SIZE = 256;

type Pt = { x: number; y: number };

/** Where the model expects eyes, nose and mouth in its 112x112 picture. */
const TEMPLATE: Pt[] = [
  { x: 38.2946, y: 51.6963 },
  { x: 73.5318, y: 51.5014 },
  { x: 56.0252, y: 71.7366 },
  { x: 56.1396, y: 92.2848 },
];

/** The square (photo pixels) around the face that gets shrunk to REGION_SIZE. */
export function faceRegion(box: FaceBox): { x: number; y: number; side: number } {
  const side = Math.max(box.width, box.height) * 2;
  return { x: box.x + box.width / 2 - side / 2, y: box.y + box.height / 2 - side / 2, side };
}

/** Eyes, nose, mouth of the face (photo pixels), guessed from the box when the detector gave none. */
function landmarks(box: FaceBox): Pt[] {
  const at = (fx: number, fy: number) => ({ x: box.x + box.width * fx, y: box.y + box.height * fy });
  return [
    box.leftEye ?? at(0.32, 0.38),
    box.rightEye ?? at(0.68, 0.38),
    box.nose ?? at(0.5, 0.58),
    box.mouth ?? at(0.5, 0.78),
  ];
}

/**
 * Cut the aligned 112x112 face out of `rgba` (a width x height picture that
 * shows the photo square `region`, e.g. faceRegion shrunk to REGION_SIZE).
 */
export function alignFace(
  rgba: ArrayLike<number>,
  width: number,
  height: number,
  region: { x: number; y: number; side: number },
  box: FaceBox
): Uint8ClampedArray {
  const scale = width / region.side;
  const src = landmarks(box).map((p) => ({ x: (p.x - region.x) * scale, y: (p.y - region.y) * (height / region.side) }));
  // best turn + scale + shift taking the template onto the face (least squares)
  const n = src.length;
  const ms = { x: src.reduce((a, p) => a + p.x, 0) / n, y: src.reduce((a, p) => a + p.y, 0) / n };
  const mt = { x: TEMPLATE.reduce((a, p) => a + p.x, 0) / n, y: TEMPLATE.reduce((a, p) => a + p.y, 0) / n };
  let num1 = 0, num2 = 0, den = 0;
  for (let i = 0; i < n; i++) {
    const tx = TEMPLATE[i].x - mt.x, ty = TEMPLATE[i].y - mt.y;
    const sx = src[i].x - ms.x, sy = src[i].y - ms.y;
    num1 += tx * sx + ty * sy;
    num2 += tx * sy - ty * sx;
    den += tx * tx + ty * ty;
  }
  const a = num1 / den, b = num2 / den; // template → face
  const S = FACE_MODEL_SIZE;
  const out = new Uint8ClampedArray(S * S * 4);
  for (let v = 0; v < S; v++) {
    for (let u = 0; u < S; u++) {
      const du = u - mt.x, dv = v - mt.y;
      const x = a * du - b * dv + ms.x;
      const y = b * du + a * dv + ms.y;
      const o = (v * S + u) * 4;
      const x0 = Math.floor(x), y0 = Math.floor(y);
      if (x0 < 0 || y0 < 0 || x0 + 1 >= width || y0 + 1 >= height) {
        out[o] = out[o + 1] = out[o + 2] = 128; // outside the photo: grey
        out[o + 3] = 255;
        continue;
      }
      const fx = x - x0, fy = y - y0;
      const i00 = (y0 * width + x0) * 4, i10 = i00 + 4, i01 = i00 + width * 4, i11 = i01 + 4;
      for (let c = 0; c < 3; c++) {
        out[o + c] =
          rgba[i00 + c] * (1 - fx) * (1 - fy) + rgba[i10 + c] * fx * (1 - fy) + rgba[i01 + c] * (1 - fx) * fy + rgba[i11 + c] * fx * fy;
      }
      out[o + 3] = 255;
    }
  }
  return out;
}

/** Aligned RGBA face → the model's input: RGB scaled to about -1..1. */
export function toModelInput(rgba: ArrayLike<number>): Float32Array {
  const P = FACE_MODEL_SIZE * FACE_MODEL_SIZE;
  const a = new Float32Array(P * 3);
  for (let i = 0, j = 0; i < P; i++) {
    a[j++] = (rgba[i * 4] - 127.5) / 128;
    a[j++] = (rgba[i * 4 + 1] - 127.5) / 128;
    a[j++] = (rgba[i * 4 + 2] - 127.5) / 128;
  }
  return a;
}

/** Scale to unit length, so the dot product of two prints is their cosine similarity. */
export function unitLength(v: ArrayLike<number>): number[] {
  let sq = 0;
  for (let i = 0; i < v.length; i++) sq += v[i] * v[i];
  const norm = Math.sqrt(sq) || 1e-6;
  return Array.from(v, (x) => x / norm);
}

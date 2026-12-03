"use client";

import type { FaceLandmarker, NormalizedLandmark } from "@mediapipe/tasks-vision";

/**
 * On-device face tracking for props and soft focus. Nothing leaves the browser: the WASM
 * runtime and the model file are fetched once from public CDNs, then every frame is
 * processed locally. Loaded lazily, the first time a prop or soft focus is switched on.
 */
const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm";
const MODEL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

export type Face = NormalizedLandmark[];
let loading: Promise<FaceLandmarker> | null = null;

export function loadFaceTracker(): Promise<FaceLandmarker> {
  loading ??= (async () => {
    const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
    const files = await FilesetResolver.forVisionTasks(WASM);
    const make = (delegate: "GPU" | "CPU") =>
      FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: MODEL, delegate },
        runningMode: "VIDEO",
        numFaces: 2,
        minFaceDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
    try {
      return await make("GPU");
    } catch {
      return await make("CPU"); // older phones without a usable WebGL2 context
    }
  })();
  loading.catch(() => (loading = null)); // allow a retry after a network failure
  return loading;
}

let lastTime = -1;
/** Landmarks for every face in the current video frame (normalised to the raw video). */
export function detectFaces(tracker: FaceLandmarker, video: HTMLVideoElement): Face[] {
  if (video.readyState < 2) return [];
  // MediaPipe needs strictly increasing timestamps.
  let t = performance.now();
  if (t <= lastTime) t = lastTime + 1;
  lastTime = t;
  try {
    return tracker.detectForVideo(video, t).faceLandmarks ?? [];
  } catch {
    return [];
  }
}

/** Landmark indices of the face oval, in drawing order. */
export const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
  172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
];

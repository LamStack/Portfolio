// Copies MediaPipe's WebAssembly runtime into public/ so the blink camera
// mode loads it from this site instead of a third-party CDN.
import { cpSync, mkdirSync } from "node:fs";

const from = "node_modules/@mediapipe/tasks-vision/wasm";
const to = "public/mediapipe";
mkdirSync(to, { recursive: true });
for (const f of ["vision_wasm_internal.js", "vision_wasm_internal.wasm"]) {
  cpSync(`${from}/${f}`, `${to}/${f}`);
}

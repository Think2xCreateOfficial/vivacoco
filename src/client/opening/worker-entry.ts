import { buildRenderer, type CoconutRenderFn } from "./renderer";

interface WorkerInitMessage {
  cv?: OffscreenCanvas;
  palm?: string;
  bitmap?: ImageBitmap | null;
  args: [number, number, number, number];
}

let draw: CoconutRenderFn | null = null;

self.onmessage = (event: MessageEvent<WorkerInitMessage>) => {
  const msg = event.data;
  try {
    if (msg.cv && msg.palm) {
      draw = buildRenderer(msg.cv, msg.palm, msg.bitmap ?? null);
    }
    if (!draw) {
      self.postMessage({ status: "failed" });
      return;
    }
    draw(...msg.args);
    self.postMessage({ status: "rendered" });
  } catch {
    self.postMessage({ status: "failed" });
  }
};

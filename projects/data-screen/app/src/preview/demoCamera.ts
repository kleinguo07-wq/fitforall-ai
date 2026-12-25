/** 使用预设图像模拟识别。可用 camera=none 或 camera=unknown 预览异常状态。 */
import { summary } from "./testerDemo";

const FRAME_INTERVAL = 200;
const RECOGNISE_AFTER = 4500;
const mode = new URLSearchParams(window.parent.location.search).get("camera");

export const useDemoCamera = (onFrame: (data: string) => void, onDetect: (data: string) => void) => {
  const face = new Image();
  face.src = "./media/demo-face.jpg";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 480;
  const ctx = canvas.getContext("2d")!;
  let timer: ReturnType<typeof setInterval>;

  const frame = (ms: number) => {
    const size = 512 + Math.sin(ms / 900) * 10;
    ctx.drawImage(face, (480 - size) / 2 + Math.sin(ms / 700) * 6, (480 - size) / 2 + Math.cos(ms / 1100) * 5, size, size);
    return canvas.toDataURL("image/jpeg", 0.8).split(",")[1];
  };

  return {
    openCamera: () => {
      clearInterval(timer);
      if (mode === "none") return;
      const start = Date.now();
      timer = setInterval(() => {
        const elapsed = Date.now() - start;
        if (!face.naturalWidth) return;
        onFrame(frame(elapsed));
        if (mode !== "unknown" && elapsed > RECOGNISE_AFTER) onDetect(JSON.stringify({ testerId: summary.testerId }));
      }, FRAME_INTERVAL);
    },
    closeCamera: () => clearInterval(timer)
  };
};

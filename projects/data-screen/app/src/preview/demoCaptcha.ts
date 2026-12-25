export const DEMO_CAPTCHA = "7K4M";

const toBase64 = (canvas: HTMLCanvasElement, type: string) => canvas.toDataURL(type, 0.8).split(",")[1];

export const captchaImage = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 88;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#eef1f8";
  ctx.fillRect(0, 0, 240, 88);
  ctx.font = "900 italic 60px 'Barlow Condensed', sans-serif";
  [...DEMO_CAPTCHA].forEach((char, i) => {
    ctx.save();
    ctx.translate(38 + i * 55, 64);
    ctx.textAlign = "center";
    ctx.rotate((i % 2 ? 1 : -1) * 0.18);
    ctx.fillStyle = ["#1b55d9", "#ba2f17", "#111940", "#1a7a49"][i];
    ctx.fillText(char, 0, 0);
    ctx.restore();
  });
  return toBase64(canvas, "image/png");
};

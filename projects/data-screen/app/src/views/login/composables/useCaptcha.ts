import { onMounted, reactive } from "vue";

import { captchaImage, DEMO_CAPTCHA } from "@/preview/demoCaptcha";

import { throttle } from "lodash-es";

interface Captcha {
  status: "loading" | "ready" | "failed";
  length: number;
  image: string;
}

export const useCaptcha = () => {
  const captcha = reactive<Captcha>({ status: "loading", length: 0, image: "" });

  const load = () => {
    Object.assign(captcha, { status: "loading", length: 0, image: "" });
    try {
      if (new URLSearchParams(window.parent.location.search).get("captcha") === "fail") throw new Error("演示加载失败");
      Object.assign(captcha, { status: "ready", length: DEMO_CAPTCHA.length, image: `data:image/png;base64,${captchaImage()}` });
    } catch (error) {
      captcha.status = "failed";
      console.warn("验证码加载失败", error);
    }
  };
  const loadCaptcha = throttle(load, 1000, { leading: true, trailing: false });
  onMounted(loadCaptcha);

  return { captcha, loadCaptcha };
};

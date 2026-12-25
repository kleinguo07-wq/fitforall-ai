import { onBeforeUnmount, onMounted, ref } from "vue";

import { useDemoCamera } from "@/preview/demoCamera";
import { summary } from "@/preview/testerDemo";
import type { FaceInfo } from "../interface";

/**
 * waiting 等待画面；scanning 有画面、正在认人；matched 已认出、正在取资料；
 * unknown 没认出；failed 认出了但资料没取到；success 成功；offline 摄像头没有画面
 */
export type FaceState = "waiting" | "scanning" | "matched" | "unknown" | "failed" | "success" | "offline";

/** 有画面后多久没认出就提示“未识别到用户” */
export const SCAN_TIMEOUT = 5000;
/** 打开摄像头后的首批画面不稳定，忽略 */
const CAMERA_WARMUP = 1000;
const UNKNOWN_DWELL = 3000;
const RETRY_DELAY = 2000;
/** 超过这么久没有新画面，视为摄像头不可用 */
const FRAME_TIMEOUT = 8000;

export const useFaceRecognition = (onRecognised: (testerId: number) => void) => {
  const state = ref<FaceState>("waiting");
  const frame = ref("");
  const tester = ref<FaceInfo>();
  /** 每开始一轮识别加一，用来重置进度圈 */
  const round = ref(0);

  let openedAt = 0;
  let scanStartedAt = 0;
  let lastFrameAt = 0;
  let canRequest = true;
  let disposed = false;
  let stateTimer: ReturnType<typeof setTimeout>;
  let jumpTimer: ReturnType<typeof setTimeout>;
  let watchdog: ReturnType<typeof setInterval>;

  const startScan = () => {
    clearTimeout(stateTimer);
    scanStartedAt = Date.now();
    round.value += 1;
    state.value = "scanning";
  };

  const openCamera = () => {
    openedAt = lastFrameAt = Date.now();
    frame.value = "";
    state.value = "waiting";
    camera.openCamera();
  };
  const reopenCamera = () => {
    camera.closeCamera();
    openCamera();
  };

  const onFrame = (data: string) => {
    if (!data || state.value === "success") return;
    if (Date.now() - openedAt < CAMERA_WARMUP) return;
    lastFrameAt = Date.now();
    frame.value = `data:image/jpeg;base64,${data}`;

    if (state.value === "waiting" || state.value === "offline") startScan();
    const expired = Date.now() - scanStartedAt > SCAN_TIMEOUT;
    if (state.value === "scanning" && expired) {
      state.value = "unknown";
      stateTimer = setTimeout(startScan, UNKNOWN_DWELL);
    } else if (state.value === "failed" && canRequest && expired) {
      startScan();
    }
  };

  const onDetect = async (data: string) => {
    if (!data || !frame.value || state.value === "success" || !canRequest) return;
    const { testerId }: FaceInfo = JSON.parse(data);
    if (!(testerId > 0)) return;

    canRequest = false;
    clearTimeout(stateTimer);
    if (state.value !== "failed") state.value = "matched";
    try {
      await new Promise(resolve => setTimeout(resolve, 250));
      if (disposed) return;
      tester.value = summary;
      state.value = "success";
      jumpTimer = setTimeout(() => onRecognised(testerId), 2000);
    } catch (error) {
      if (disposed) return;
      console.warn("已识别，但用户资料获取失败", error);
      state.value = "failed";
      // 识别回调很密，隔一会儿再请求，避免接口异常时被连续打满
      setTimeout(() => {
        canRequest = true;
        scanStartedAt = Date.now();
      }, RETRY_DELAY);
    }
  };

  const camera = useDemoCamera(onFrame, onDetect);
  onMounted(() => {
    openCamera();
    watchdog = setInterval(() => {
      if (state.value === "success" || state.value === "offline" || Date.now() - lastFrameAt < FRAME_TIMEOUT) return;
      clearTimeout(stateTimer);
      frame.value = "";
      state.value = "offline";
    }, 1000);
  });

  onBeforeUnmount(() => {
    disposed = true;
    [stateTimer, jumpTimer].forEach(clearTimeout);
    clearInterval(watchdog);
    camera.closeCamera();
  });

  return { state, frame, tester, round, reopenCamera };
};

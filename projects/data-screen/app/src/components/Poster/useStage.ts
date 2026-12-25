import { computed, onMounted, onUnmounted, ref } from "vue";

const isTyping = () => document.activeElement instanceof HTMLInputElement;

/** 画面固定按 1920×1080 设计，整体等比缩放到屏幕 */
export const useStage = () => {
  const width = ref(window.innerWidth);
  const height = ref(window.innerHeight);

  const resize = () => {
    // 触屏键盘弹出会压矮窗口。此时保持原来的字号，只把正在填的输入框滚到可见处
    if (isTyping() && window.innerWidth === width.value && window.innerHeight < height.value) {
      requestAnimationFrame(() => document.activeElement?.scrollIntoView({ block: "center" }));
      return;
    }
    width.value = window.innerWidth;
    height.value = window.innerHeight;
  };
  onMounted(() => window.addEventListener("resize", resize));
  onUnmounted(() => window.removeEventListener("resize", resize));

  return {
    stageStyle: computed(() => ({
      "--stage-scale": Math.min(width.value / 1920, height.value / 1080),
      height: `${height.value}px`
    }))
  };
};

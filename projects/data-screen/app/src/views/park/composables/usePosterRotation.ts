import { computed, onMounted, onUnmounted, ref } from "vue";

import type { Ref } from "vue";

const TICK = 100;
/** 现场无人值守，被路人暂停后要能自己恢复 */
const AUTO_RESUME = 120000;

export const usePosterRotation = (dwell: Ref<number[]>) => {
  const index = ref(0);
  const elapsed = ref(0);
  const paused = ref(false);
  const progress = computed(() => Math.min(elapsed.value / dwell.value[index.value], 1));

  let timer: ReturnType<typeof setInterval>;
  let resumeTimer: ReturnType<typeof setTimeout>;

  const go = (target: number) => {
    const count = dwell.value.length;
    index.value = ((target % count) + count) % count;
    elapsed.value = 0;
  };
  const next = () => go(index.value + 1);
  const prev = () => go(index.value - 1);
  const seek = (ms: number) => (elapsed.value = ms);

  const togglePause = () => {
    paused.value = !paused.value;
    clearTimeout(resumeTimer);
    if (paused.value) resumeTimer = setTimeout(() => (paused.value = false), AUTO_RESUME);
  };

  const onKeydown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest("input, textarea, .el-dialog")) return;
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  };

  onMounted(() => {
    timer = setInterval(() => {
      if (paused.value) return;
      elapsed.value += TICK;
      if (elapsed.value >= dwell.value[index.value]) next();
    }, TICK);
    window.addEventListener("keydown", onKeydown);
  });
  onUnmounted(() => {
    clearInterval(timer);
    clearTimeout(resumeTimer);
    window.removeEventListener("keydown", onKeydown);
  });

  return { index, elapsed, paused, progress, go, next, prev, seek, togglePause };
};

<template>
  <main class="poster-stage" @dragstart.prevent :style="[stageStyle, { background: backdrop ?? footerBackdrop }]">
    <div class="stage">
      <div class="area" :class="{ 'above-footer': $slots.footer }"><slot /></div>
      <footer v-if="$slots.footer">
        <slot name="footer" />
        <DemoTag />
        <slot name="action" />
      </footer>
      <DemoTag v-else class="corner-tag" />
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed } from "vue";

import DemoTag from "@/preview/DemoTag.vue";
import { useStage } from "./useStage";

const props = defineProps<{
  /** 海报底色 */
  color: string;
  /** 没有页脚的页面自己决定舞台外的底色 */
  backdrop?: string;
}>();
const { stageStyle } = useStage();

// 屏幕不是 16:9 时，上下余量延续海报底色和页脚白色，不露黑边
const footerBackdrop = computed(() => `linear-gradient(${props.color} calc(50% + 428px * var(--stage-scale)), #ffffff 0)`);
</script>

<style lang="scss" scoped>
@import "./poster";
.poster-stage {
  position: relative;
  width: 100%;
  overflow: hidden;
  user-select: none;
}
.stage {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 1920px;
  height: 1080px;
  overflow: hidden;
  font-family: $body-font;
  font-weight: 700;
  color: $ink;
  transform: translate(-50%, -50%) scale(var(--stage-scale));
}
.area {
  position: absolute;
  inset: 0;
  overflow: hidden;
  &.above-footer {
    bottom: $footer-height;
  }
}
footer {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: center;
  height: $footer-height;
  padding-left: 48px;
  background: #ffffff;
}
.stage > .corner-tag {
  position: absolute;
  bottom: 28px;
  left: 64px;
  padding: 4px 16px;
  margin: 0;
  color: $ink;
  background: #ffffff;
}
</style>

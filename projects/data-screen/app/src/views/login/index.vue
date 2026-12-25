<template>
  <PosterStage color="#1b55d9" backdrop="linear-gradient(90deg, #1b55d9 calc(50% + 200px * var(--stage-scale)), #ffffff 0)">
    <section class="field">
      <svg class="court" viewBox="0 0 1160 1080" aria-hidden="true">
        <path v-for="x in lanes" :key="x.near" :d="`M${x.near} 1080 L${x.far} 720`" />
        <path d="M0 720 H1160" class="start" />
      </svg>
      <h1 class="display">智慧体育<br />数据平台</h1>
      <p class="hint">登录后，这块屏幕会轮播<br />本园区的运动数据</p>
      <img class="figure-shadow" :src="starter" alt="" />
      <img class="figure" :src="starter" alt="" />
    </section>
    <LoginForm class="panel" />
  </PosterStage>
</template>

<script setup lang="ts" name="login">
import LoginForm from "./components/LoginForm.vue";
import PosterStage from "@/components/Poster/PosterStage.vue";

const starter = "./media/figures/starter.webp";

/** 起跑线前的跑道，向远处收拢 */
const lanes = Array.from({ length: 9 }, (_, i) => ({ near: -520 + i * 260, far: 40 + i * 135 }));
</script>

<style scoped lang="scss">
@import "@/components/Poster/poster";
.field {
  position: absolute;
  inset: 0 760px 0 0;
  overflow: hidden;
  color: #ffffff;
  background: $blue;
}
.court {
  .start {
    stroke-width: 26;
  }
}
h1 {
  position: absolute;
  top: 96px;
  left: 64px;
  font-size: 202px;
  line-height: 1.12;
}
.hint {
  position: absolute;
  top: 568px;
  left: 72px;
  margin: 0;
  font-size: 38px;
  line-height: 1.45;
}
.figure,
.figure-shadow {
  position: absolute;
  right: 44px;
  bottom: 40px;
  height: 1000px;
}
.figure-shadow {
  filter: brightness(0);
  opacity: 0.3;
  transform: skewX(-58deg) scaleY(0.16);
  transform-origin: 50% 98%;
}
.panel {
  position: absolute;
  inset: 0 0 0 auto;
  width: 760px;
}
</style>

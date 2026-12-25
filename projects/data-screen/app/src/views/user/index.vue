<template>
  <PosterStage :color="tabs[index].color">
    <Transition name="wipe">
      <PosterPodium v-if="index === 0" :report="report" />
      <PosterRecent v-else-if="index === 1" :report="report" />
      <PosterItems v-else-if="index === 2" :report="report" />
      <PosterHistory v-else :report="report" />
    </Transition>

    <template #footer>
      <nav aria-label="切换报告内容">
        <button v-for="(tab, i) in tabs" :key="tab.title" type="button" :aria-current="i === index ? 'true' : undefined" @click="index = i">{{ tab.title }}</button>
      </nav>
    </template>
    <template #action>
      <button type="button" class="back" @click="toParkPage">返回主屏</button>
    </template>
  </PosterStage>
</template>

<script setup lang="ts" name="userScreen">
import { ref } from "vue";
import { useRouter } from "vue-router";

import PosterHistory from "./posters/PosterHistory.vue";
import PosterItems from "./posters/PosterItems.vue";
import PosterPodium from "./posters/PosterPodium.vue";
import PosterRecent from "./posters/PosterRecent.vue";
import PosterStage from "@/components/Poster/PosterStage.vue";

import { useTesterReport } from "./composables/useTesterReport";

const coach = "./media/figures/coach.webp";
const leaper = "./media/figures/leaper.webp";
const resting = "./media/figures/resting.webp";

const router = useRouter();
const toParkPage = () => router.replace("/park/index");

const report = useTesterReport();

const tabs = [
  { title: "我的成绩", color: "#ffcb1f" },
  { title: "近期运动", color: "#7fd0ff" },
  { title: "单项成绩", color: "#2dcb7c" },
  { title: "全部记录", color: "#ff8a4c" }
];
const index = ref(0);

// 提前解码后面几张的人物图，切换时不会先露出空底
[leaper, coach, resting].forEach(src => (new Image().src = src));
</script>

<style lang="scss" scoped>
@import "@/components/Poster/poster";
nav {
  display: flex;
  height: 100%;
  button {
    @include footer-tab(250px);
    &[aria-current="true"]::after {
      background: $ink;
    }
  }
}
.back {
  @include footer-action;
}

// 与主屏换张方式一致，个人操作要快一些
.wipe-enter-active {
  z-index: 1;
  transition: clip-path 0.45s cubic-bezier(0.7, 0, 0.2, 1);
}
.wipe-leave-active {
  transition: opacity 0.45s step-end;
}
.wipe-enter-from {
  clip-path: inset(0 0 0 100%);
}
.wipe-enter-to {
  clip-path: inset(0);
}
.wipe-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .wipe-enter-active,
  .wipe-leave-active {
    transition: none;
  }
}
</style>

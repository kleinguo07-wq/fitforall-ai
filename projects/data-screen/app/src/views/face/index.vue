<template>
  <PosterStage :color="view.color">
    <section class="poster face" :style="{ background: view.color }">
      <svg class="court" viewBox="0 0 1920 968" aria-hidden="true">
        <path :d="`M${RING.x} 0 V968`" />
        <path :d="`M${RING.x} 900 H1930`" />
      </svg>

      <div class="ring">
        <img v-if="photo" class="photo" :src="photo" alt="" @error="avatarBroken = true" />
        <svg v-else class="outline" viewBox="0 0 400 400" aria-hidden="true">
          <template v-if="state === 'offline'">
            <path d="M92 142 H142 L164 108 H236 L258 142 H308 V286 H92 Z" />
            <circle cx="200" cy="210" r="44" />
            <path d="M76 76 L324 324" />
          </template>
          <template v-else>
            <ellipse cx="200" cy="168" rx="76" ry="96" />
            <path d="M48 400 C56 316 116 296 160 284 M352 400 C344 316 284 296 240 284" />
          </template>
        </svg>
        <svg class="progress" viewBox="0 0 800 800" aria-hidden="true">
          <circle cx="400" cy="400" r="385" class="base" />
          <circle v-if="state === 'scanning'" :key="round" cx="400" cy="400" r="385" class="bar" pathLength="100" :style="{ animationDuration: `${SCAN_TIMEOUT}ms` }" />
        </svg>
      </div>

      <i class="figure-shadow"></i>
      <img class="figure" :src="guide" alt="" />

      <div v-if="state === 'success' && tester" class="words success" role="status">
        <FitLine :max="150" class="display hello">嗨，{{ tester.name }}</FitLine>
        <p class="label">你已参与运动</p>
        <FitLine :max="250" class="total">
          <span class="numeral">{{ groupDigits(tester.exerciseCount ?? 0) }}</span>
          <span class="display unit">次</span>
        </FitLine>
        <FitLine :max="250" class="total">
          <span class="numeral">{{ groupDigits(toMinutes(tester.duration) ?? 0) }}</span>
          <span class="display unit">分钟</span>
        </FitLine>
        <p class="wish">愿你成为终身运动者</p>
        <p class="next">即将生成你的运动报告…</p>
      </div>
      <div v-else class="words" role="status">
        <h1 class="display">
          <FitLine v-for="line in view.title" :key="line" :max="300">{{ line }}</FitLine>
        </h1>
        <p v-for="line in view.detail" :key="line" class="detail">{{ line }}</p>
        <button v-if="state === 'offline'" type="button" class="retry" @click="reopenCamera">重新打开摄像头</button>
      </div>
    </section>

    <template #footer>
      <p class="how">站在屏幕前约 1 米，露出整张脸，不要被帽子或口罩遮住</p>
    </template>
    <template #action>
      <button type="button" class="back" @click="toParkPage">返回主屏</button>
    </template>
  </PosterStage>
</template>

<script setup lang="ts" name="faceScreen">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";

import FitLine from "@/components/Poster/FitLine.vue";
import PosterStage from "@/components/Poster/PosterStage.vue";

import { type FaceState, SCAN_TIMEOUT, useFaceRecognition } from "./composables/useFaceRecognition";
import { groupDigits, toMinutes } from "@/components/Poster/format";

const guide = "./media/figures/guide.webp";

const RING = { x: 1090 };

const router = useRouter();
const toParkPage = () => router.replace("/park/index");

const { state, frame, tester, round, reopenCamera } = useFaceRecognition(testerId => router.replace(`/user/index/${testerId}`));

const views: Record<FaceState, { color: string; title: string[]; detail: string[] }> = {
  waiting: { color: "#7fd0ff", title: ["正对屏幕", "看镜头"], detail: ["认出你后，打开你的运动报告"] },
  scanning: { color: "#7fd0ff", title: ["正在识别", "请别动"], detail: ["把脸放在圆圈中间"] },
  matched: { color: "#7fd0ff", title: ["认出来了", "请稍等"], detail: ["正在取你的运动数据"] },
  unknown: { color: "#ff8a4c", title: ["没认出你", "再试一次"], detail: ["未识别到用户，", "请检查系统录入照片。", "几秒后自动重新识别"] },
  failed: { color: "#ff8a4c", title: ["认出来了", "数据没取到"], detail: ["正在重新获取，请先不要离开"] },
  success: { color: "#2dcb7c", title: [], detail: [] },
  offline: { color: "#ff8a4c", title: ["摄像头", "没有画面"], detail: ["可以先重试一次。", "仍没有画面，请联系工作人员"] }
};
const view = computed(() => views[state.value]);

const avatarBroken = ref(false);
/** 识别成功后换成录入的头像；没有头像或加载失败时，保留刚才拍到的画面 */
const photo = computed(() => (state.value === "success" && !avatarBroken.value && tester.value?.avatar) || frame.value);
</script>

<style lang="scss" scoped>
@import "@/components/Poster/poster";
.face {
  transition: background-color 0.4s;
}
.ring {
  position: absolute;
  top: 74px;
  left: 680px;
  width: 820px;
  height: 820px;
  overflow: hidden;
  border-radius: 50%;
}
.photo {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.outline {
  position: absolute;
  inset: 14px;
  background: $ink;
  border-radius: 50%;
  fill: none;
  stroke: #ffffff;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 7;
}
.progress {
  position: absolute;
  inset: 0;
  fill: none;
  transform: rotate(-90deg);
  .base {
    stroke: #ffffff;
    stroke-width: 30;
  }
  .bar {
    stroke: $blue;
    stroke-dasharray: 100;
    stroke-width: 30;
    animation: scan 5s linear both;
  }
}

@keyframes scan {
  from {
    stroke-dashoffset: 100;
  }
  to {
    stroke-dashoffset: 0;
  }
}
.figure {
  position: absolute;
  right: 28px;
  bottom: 40px;
  height: 868px;
}

// 手臂伸得很长，用剪影做投影会在地上多出一条横杠
.figure-shadow {
  position: absolute;
  right: 0;
  bottom: 32px;
  width: 340px;
  height: 36px;
  background: $ink;
  border-radius: 50%;
  opacity: 0.22;
}
.words {
  position: absolute;
  top: 116px;
  left: 64px;
  width: 580px;
  p {
    margin: 0;
  }
}
h1 {
  line-height: 1.12;
}
.detail {
  margin-top: 28px !important;
  font-size: 40px;
  line-height: 1.35;
  & + .detail {
    margin-top: 4px !important;
  }
}
.retry {
  @include ink-button;

  width: 100%;
  height: 130px;
  margin-top: 40px;
  font-size: 56px;
}
.success {
  top: 84px;
  .hello {
    line-height: 1.15;
  }
  .label {
    margin-top: 20px;
    font-size: 40px;
  }
  .total {
    line-height: 0.86;
  }
  .unit {
    margin-left: 0.04em;
    font-size: 0.34em;
  }
  .wish {
    margin-top: 28px;
    font-size: 40px;
  }
  .next {
    font-size: 40px;
  }
}
.how {
  margin: 0 0 0 16px;
  font-size: 36px;
}
.back {
  @include footer-action;
}

@media (prefers-reduced-motion: reduce) {
  .face {
    transition: none;
  }
  .progress .bar {
    animation-timing-function: steps(5);
  }
}
</style>

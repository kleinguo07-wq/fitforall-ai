<template>
  <PosterStage class="park-posters" :color="posters[index].color" @pointerdown="onPointerDown" @pointerup="onPointerUp">
    <Transition name="wipe">
      <PosterTotals v-if="index === 0" :overview="data.dataOverview" />
      <PosterFavorites v-else-if="index === 1" :count-top="data.exerciseTop" :duration-top="data.exerciseTimeTop" :metric="metric" @metric="showMetric" />
      <PosterTrend v-else-if="index === 2" :tendency="data.ExerciseTendency" />
      <PosterRecords v-else :exercise="data.exerciseRecord" :run="data.exerciseRunRecord" :page="recordPage" />
    </Transition>

    <header>
      <h1>示例园区</h1>
      <p class="now">
        <template v-if="data.weather.code">
          <img :src="weatherIcon" alt="" />
          <span>{{ data.weather.temperature }}°C {{ data.weather.text }}</span>
        </template>
        <span>{{ now.date }}</span>
        <time>{{ now.time }}</time>
      </p>
    </header>

    <template #footer>
      <nav aria-label="切换海报">
        <button v-for="(poster, i) in posters" :key="poster.key" type="button" :aria-current="i === index ? 'true' : undefined" @click="go(i)">
          {{ poster.title }}
          <i :style="{ transform: `scaleX(${i === index ? progress : 0})` }"></i>
        </button>
      </nav>
      <button type="button" class="pause" :aria-label="paused ? '继续轮播' : '暂停轮播'" @click="togglePause">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path v-if="paused" d="M10 5 L34 20 L10 35 Z" />
          <path v-else d="M8 6 H16 V34 H8 Z M24 6 H32 V34 H24 Z" />
        </svg>
      </button>
    </template>
    <template #action>
      <button type="button" class="report" @click="toFacePage">查看个人运动报告</button>
    </template>
  </PosterStage>
</template>

<script setup lang="ts" name="dataScreen">
import { computed, onUnmounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";

import PosterFavorites from "./posters/PosterFavorites.vue";
import PosterRecords, { ROWS_PER_PAGE } from "./posters/PosterRecords.vue";
import PosterTotals from "./posters/PosterTotals.vue";
import PosterTrend from "./posters/PosterTrend.vue";
import PosterStage from "@/components/Poster/PosterStage.vue";

import { demoParkData } from "@/preview/parkDemo";
import { usePosterRotation } from "./composables/usePosterRotation";
import type { Metric } from "./posters/PosterFavorites.vue";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

const weatherIcon = "./media/weather.png";
const highFive = "./media/figures/high-five.webp";
const rope = "./media/figures/rope.webp";
const runner = "./media/figures/runner.webp";

dayjs.extend(utc);
dayjs.extend(timezone);

const router = useRouter();
const data = reactive(demoParkData());
const refresh = setInterval(() => Object.assign(data, demoParkData()), 60000);
onUnmounted(() => clearInterval(refresh));

const posters = [
  { key: "totals", title: "运动人次", color: "#2dcb7c" },
  { key: "favorites", title: "热门项目", color: "#ffcb1f" },
  { key: "trend", title: "近期趋势", color: "#7fd0ff" },
  { key: "records", title: "最新记录", color: "#ff8a4c" }
];

const METRIC_DWELL = 8000;
const PAGE_DWELL = 6000;
const recordPages = computed(() => {
  const longest = Math.max(data.exerciseRecord.length, data.exerciseRunRecord.length);
  return Math.max(Math.ceil((longest - 1) / ROWS_PER_PAGE), 1);
});
const dwell = computed(() => [10000, METRIC_DWELL * 2, 10000, Math.max(recordPages.value * PAGE_DWELL, 10000)]);
const { index, elapsed, paused, progress, go, next, prev, seek, togglePause } = usePosterRotation(dwell);

const metric = computed<Metric>(() => (elapsed.value < METRIC_DWELL ? "count" : "duration"));
const showMetric = (key: Metric) => seek(key === "count" ? 0 : METRIC_DWELL);
const recordPage = computed(() => Math.floor(elapsed.value / PAGE_DWELL));

let startX = 0;
const onPointerDown = (e: PointerEvent) => (startX = e.clientX);
const onPointerUp = (e: PointerEvent) => {
  const distance = e.clientX - startX;
  if (Math.abs(distance) < 120) return;
  distance < 0 ? next() : prev();
};

// 提前解码后面几张的人物图，切换时不会先露出空底
[rope, runner, highFive].forEach(src => (new Image().src = src));

const weekZh = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
const readClock = () => {
  const t = dayjs().tz("Asia/Shanghai");
  return { date: `${t.format("M月D日")} ${weekZh[t.day()]}`, time: t.format("HH:mm") };
};
const now = ref(readClock());
const clock = setInterval(() => (now.value = readClock()), 1000);
onUnmounted(() => clearInterval(clock));

const toFacePage = () => router.replace("/face/index");
</script>

<style lang="scss" scoped>
@import "./index.scss";
</style>

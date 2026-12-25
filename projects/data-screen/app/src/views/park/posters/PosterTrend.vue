<template>
  <section class="poster trend" aria-label="近期趋势">
    <svg class="track" :viewBox="`0 0 ${W} ${H}`" aria-hidden="true">
      <defs>
        <clipPath id="track-surface"><path :d="area" /></clipPath>
        <clipPath id="track-hills"><rect width="1920" :height="H - BASE" /></clipPath>
      </defs>
      <path :d="area" class="surface" />
      <g clip-path="url(#track-surface)">
        <g clip-path="url(#track-hills)">
          <path v-for="offset in laneOffsets" :key="offset" :d="curve" class="lane" :transform="`translate(0 ${offset})`" />
        </g>
      </g>
      <circle v-for="p in points" :key="p.date" :cx="p.x" :cy="p.y" r="11" class="day" />
      <text v-for="label in labels" :key="label.date" :x="label.x" :y="H - 26" :text-anchor="label.anchor" :class="{ 'peak-label': label.date === peak?.date }">{{ zhDate(label.date) }}</text>
    </svg>

    <img class="figure-shadow" :src="runner" alt="" />
    <img class="figure" :src="runner" alt="" />

    <svg v-if="peak" class="track" :viewBox="`0 0 ${W} ${H}`" aria-hidden="true">
      <circle :cx="peak.x" :cy="peak.y" r="24" class="peak" />
    </svg>

    <template v-if="peak && latest">
      <div class="best">
        <h2 class="display">{{ zhDate(peak.date) }}最热闹</h2>
        <FitLine :max="400" class="hero">
          <span class="numeral">{{ groupDigits(peak.value) }}</span>
          <span class="display unit">次</span>
        </FitLine>
        <p>近{{ points.length }}天里锻炼次数最多的一天</p>
      </div>
      <div class="latest">
        <p>{{ zhDate(latest.date) }}</p>
        <FitLine :max="256">
          <span class="numeral">{{ groupDigits(latest.value) }}</span>
          <span class="display unit">次</span>
        </FitLine>
      </div>
    </template>
    <p v-else class="empty no-trend display">近期还没有锻炼数据，来跑第一圈吧</p>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";

import FitLine from "@/components/Poster/FitLine.vue";

import type { ExerciseTendencyBaseType } from "../interface";
import { groupDigits, zhDate } from "@/components/Poster/format";

const runner = "./media/figures/runner.webp";

const props = defineProps<{ tendency: ExerciseTendencyBaseType[] }>();

const W = 1920;
const H = 968;
const TRACK_HEIGHT = 226;
/** 起伏下方的平直跑道，用来放日期，数值再低也不会露出天空 */
const BASE = 78;
const EDGE = 70;
const LABEL_GAP = 210;
const laneOffsets = [48, 96, 144];

const points = computed(() => {
  const list = [...props.tendency].sort((a, b) => a.date.localeCompare(b.date));
  const max = Math.max(...list.map(d => d.exerciseCount), 1);
  const step = (W - EDGE * 2) / Math.max(list.length - 1, 1);
  // 从 0 起算高度，坡度才如实反映差距
  return list.map((d, i) => ({ date: d.date, value: d.exerciseCount, x: EDGE + i * step, y: H - BASE - (d.exerciseCount / max) * TRACK_HEIGHT }));
});
const peak = computed(() => {
  const best = points.value.reduce<(typeof points.value)[number] | undefined>((acc, p) => (!acc || p.value > acc.value ? p : acc), undefined);
  return best?.value ? best : undefined;
});
const latest = computed(() => points.value[points.value.length - 1]);

/** 单调三次插值：曲线不会冲过真实数据点 */
const curve = computed(() => {
  const p = points.value;
  if (!p.length) return `M0 ${H - BASE - 150} L${W} ${H - BASE - 150}`;
  const slope = p.slice(1).map((q, i) => (q.y - p[i].y) / (q.x - p[i].x));
  const tangent = p.map((_, i) => {
    const a = slope[i - 1];
    const b = slope[i];
    if (a === undefined || b === undefined || a * b <= 0) return 0;
    return (2 * a * b) / (a + b);
  });
  let d = `M0 ${p[0].y} L${p[0].x} ${p[0].y}`;
  for (let i = 1; i < p.length; i++) {
    const h = (p[i].x - p[i - 1].x) / 3;
    d += ` C${p[i - 1].x + h} ${p[i - 1].y + tangent[i - 1] * h} ${p[i].x - h} ${p[i].y - tangent[i] * h} ${p[i].x} ${p[i].y}`;
  }
  return `${d} L${W} ${p[p.length - 1].y}`;
});
const area = computed(() => `${curve.value} L${W} ${H} L0 ${H} Z`);

const labels = computed(() => {
  const list = points.value;
  if (!list.length) return [];
  const first = { ...list[0], x: 40, anchor: "start" };
  const last = { ...list[list.length - 1], x: W - 40, anchor: "end" };
  const mid = peak.value && { ...peak.value, anchor: "middle" };
  if (!mid) return [first, last];
  if (mid.date === first.date) return [first, last];
  if (mid.date === last.date) return [first, last];
  return [mid.x - first.x > LABEL_GAP * 1.2 && first, mid, last.x - mid.x > LABEL_GAP * 1.2 && last].filter(Boolean) as (typeof first)[];
});
</script>

<style lang="scss" scoped>
@import "@/components/Poster/poster";
.trend {
  background: $sky;
}
.track {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  .surface {
    fill: #ba2f17;
  }
  .lane {
    fill: none;
    stroke: #ffffff;
    stroke-width: 7;
  }
  .day {
    fill: #ffffff;
  }
  .peak {
    fill: #ffcb1f;
    stroke: $ink;
    stroke-width: 8;
  }
  text {
    font-family: $body-font;
    font-size: 38px;
    font-weight: 700;
    fill: #ffffff;
  }
  .peak-label {
    fill: #ffe680;
  }
}
.figure,
.figure-shadow {
  position: absolute;
  bottom: 92px;
  left: 812px;
  height: 740px;
}
.figure-shadow {
  filter: brightness(0);
  opacity: 0.3;
  transform: skewX(-62deg) scaleY(0.13);
  transform-origin: 50% 97%;
}
.best {
  position: absolute;
  top: 114px;
  left: 64px;
  width: 780px;
  h2 {
    font-size: 104px;
    line-height: 1;
  }
  .hero {
    margin-top: 8px;
    line-height: 0.8;
  }
  .unit {
    margin-left: 0.04em;
    font-size: 0.28em;
  }
  p {
    margin: 20px 0 0;
    font-size: 40px;
  }
}
.no-trend {
  top: 200px;
  left: 64px;
  width: 720px;
}
.latest {
  position: absolute;
  top: 300px;
  right: 64px;
  width: 440px;
  line-height: 1;
  p {
    margin: 0;
    font-size: 44px;
  }
  .unit {
    margin-left: 0.06em;
    font-size: 0.32em;
  }
}
</style>

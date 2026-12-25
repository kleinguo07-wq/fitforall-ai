<template>
  <svg class="score-line" :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="`测试记录，共${points.length}次`">
    <path v-if="points.length > 1" :d="path" class="line" />
    <circle v-for="(p, i) in points" :key="i" :cx="p.x" :cy="p.y" :r="isMark(p.x) ? 19 : 12" :class="{ mark: isMark(p.x) }" />
    <g v-for="p in marks" :key="`${p.x}`" :text-anchor="p.anchor">
      <text :x="p.tx" :y="p.top - 38" class="value">{{ p.text }}</text>
      <text :x="p.tx" :y="H - 8" class="date">{{ zhDateLoose(p.date) }}</text>
    </g>
  </svg>
</template>

<script setup lang="ts">
import { computed } from "vue";

import type { TendencyListType } from "../interface";
import { scoreParts, zhDateLoose } from "@/components/Poster/format";

const props = defineProps<{ list: TendencyListType[]; unit: string; itemId: number }>();

const W = 700;
const H = 580;
const TOP = 110;
const BOTTOM = 470;
const EDGE = 24;
/** 两个标注之间至少隔这么远，文字才不会互相压住 */
const LABEL_GAP = 210;

const points = computed(() => {
  const list = [...props.list].sort((a, b) => a.date.localeCompare(b.date));
  const scores = list.map(item => item.score);
  const min = Math.min(...scores);
  const span = Math.max(...scores) - min;
  const step = (W - EDGE * 2) / Math.max(list.length - 1, 1);
  return list.map((item, i) => {
    const x = list.length > 1 ? EDGE + i * step : W / 2;
    const anchor = list.length === 1 ? "middle" : i === 0 ? "start" : i === list.length - 1 ? "end" : "middle";
    const text = scoreParts(item.score, props.unit, props.itemId)
      .map(part => part.value + part.unit)
      .join("");
    return { x, y: span ? BOTTOM - ((item.score - min) / span) * (BOTTOM - TOP) : (TOP + BOTTOM) / 2, tx: anchor === "start" ? 0 : anchor === "end" ? W : x, anchor, text, score: item.score, date: item.date };
  });
});
const path = computed(() => `M${points.value.map(p => `${p.x} ${p.y}`).join(" L")}`);

/** 标出第一次、最近一次，以及离两端都够远时的最高值 */
const picked = computed(() => {
  const list = points.value;
  const first = list[0];
  const last = list[list.length - 1];
  if (list.length < 2) return list;
  const top = list.reduce((a, b) => (b.score > a.score ? b : a));
  return top.x - first.x > LABEL_GAP && last.x - top.x > LABEL_GAP ? [first, top, last] : [first, last];
});

/** 数值写在标注点上方，并避开文字宽度内更高的邻近点 */
const marks = computed(() => picked.value.map(p => ({ ...p, top: Math.min(...points.value.filter(q => Math.abs(q.x - p.x) < LABEL_GAP).map(q => q.y)) })));
const isMark = (x: number) => picked.value.some(p => p.x === x);
</script>

<style lang="scss" scoped>
@import "@/components/Poster/poster";
.score-line {
  display: block;
  width: 700px;
  height: 580px;
  margin-top: 8px;
  overflow: visible;
}
.line {
  fill: none;
  stroke: $ink;
  stroke-linejoin: round;
  stroke-width: 12;
}
circle {
  fill: #ffffff;
  stroke: $ink;
  stroke-width: 8;
  &.mark {
    fill: $court;
  }
}
text {
  font-family: $body-font;
  font-weight: 700;
  fill: $ink;
}
.value {
  font-size: 48px;
}
.date {
  font-size: 34px;
}
</style>

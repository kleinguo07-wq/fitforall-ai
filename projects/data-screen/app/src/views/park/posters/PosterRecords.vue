<template>
  <section class="poster records" aria-label="最新记录">
    <svg class="court" viewBox="0 0 1920 968" aria-hidden="true">
      <line x1="960" y1="0" x2="960" y2="968" />
      <line x1="648" y1="884" x2="1272" y2="884" />
    </svg>

    <img class="figure-shadow" :src="highFive" alt="" />
    <img class="figure" :src="highFive" alt="" />

    <div v-for="side in sides" :key="side.title" class="side" :class="side.key">
      <h2 class="display">{{ side.title }}</h2>
      <template v-if="side.first">
        <div class="first">
          <p class="who">
            <span class="name">{{ side.first.name }}</span>
            <span class="detail">{{ side.first.detail }}</span>
          </p>
          <FitLine :max="280" class="result">
            <template v-for="(part, i) in side.first.score" :key="i">
              <span class="numeral">{{ part.value }}</span>
              <span class="display unit">{{ part.unit }}</span>
            </template>
          </FitLine>
          <p class="when">{{ side.first.when }}</p>
        </div>
        <ul>
          <li v-for="(row, i) in side.rows" :key="`${page}-${i}`">
            <p class="who">
              <span class="name">{{ row.name }}</span>
              <span class="score">
                <template v-for="(part, k) in row.score" :key="k">
                  <span class="numeral">{{ part.value }}</span>
                  <span class="score-unit">{{ part.unit }}</span>
                </template>
              </span>
            </p>
            <p class="more">
              <span class="detail">{{ row.detail }}</span>
              <span>{{ row.when }}</span>
            </p>
          </li>
        </ul>
      </template>
      <p v-else class="none">{{ side.empty }}</p>
    </div>
  </section>
</template>

<script lang="ts">
export const ROWS_PER_PAGE = 3;
</script>

<script setup lang="ts">
import { computed } from "vue";

import FitLine from "@/components/Poster/FitLine.vue";

import { fomatScoreUnit } from "@/utils/formatTime";

import type { exerciseRecordBaseType, exerciseRunRecordBaseType } from "../interface";
import { runDistance, runMinutes, splitScore, zhDateTime } from "@/components/Poster/format";

const highFive = "./media/figures/high-five.webp";

interface Row {
  name: string;
  detail: string;
  score: { value: string; unit: string }[];
  when: string;
}

const props = defineProps<{
  exercise: exerciseRecordBaseType[];
  run: exerciseRunRecordBaseType[];
  page: number;
}>();

const exerciseRows = computed<Row[]>(() =>
  props.exercise.map(item => ({
    name: item.testerName,
    detail: item.itemName,
    score: splitScore(String(fomatScoreUnit(0, item.score, item.unit, "zh"))),
    when: zhDateTime(item.startTime)
  }))
);
const runRows = computed<Row[]>(() =>
  props.run.map(item => ({
    name: item.testerName,
    detail: `用时${runMinutes(item.duration)}分钟`,
    score: [runDistance(item.score)],
    when: zhDateTime(item.startTime)
  }))
);

const pageOf = (rows: Row[]) => {
  const rest = rows.slice(1);
  const pages = Math.max(Math.ceil(rest.length / ROWS_PER_PAGE), 1);
  // 末页不足时往前补齐，避免只剩一行、下面空一大片
  const start = Math.min((props.page % pages) * ROWS_PER_PAGE, Math.max(rest.length - ROWS_PER_PAGE, 0));
  return rest.slice(start, start + ROWS_PER_PAGE);
};

const sides = computed(() => [
  { key: "exercise", title: "最近锻炼", first: exerciseRows.value[0], rows: pageOf(exerciseRows.value), empty: "还没有锻炼记录，完成一项就会出现在这里" },
  { key: "run", title: "最近跑圈", first: runRows.value[0], rows: pageOf(runRows.value), empty: "还没有跑圈记录，跑完一圈就会出现在这里" }
]);
</script>

<style lang="scss" scoped>
@import "@/components/Poster/poster";
.records {
  background: $clay;
}
.figure,
.figure-shadow {
  position: absolute;
  bottom: 36px;
  left: 50%;
  height: 806px;
  margin-left: -283px;
}
.figure-shadow {
  filter: brightness(0);
  opacity: 0.2;
  transform: skewX(-20deg) scaleY(0.1);
  transform-origin: 50% 97%;
}
.side {
  position: absolute;
  top: 108px;
  width: 560px;
  &.exercise {
    left: 64px;
  }
  &.run {
    right: 64px;
  }
}
h2 {
  font-size: 72px;
  line-height: 1;
}
p {
  margin: 0;
}
.who,
.more {
  display: flex;
  gap: 20px;
  align-items: baseline;
  justify-content: space-between;
}
.name {
  min-width: 4em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.detail,
.score {
  flex: none;
}
.first {
  margin-top: 22px;
  .who {
    font-size: 52px;
    line-height: 1.3;
  }
  .result {
    line-height: 0.8;
  }
  .unit {
    margin: 0 0.12em 0 0.06em;
    font-size: 0.34em;
  }
  .when {
    font-size: 36px;
  }
}
ul {
  padding: 0;
  margin: 20px 0 0;
  list-style: none;
}
li {
  padding: 12px 0 14px;
  border-top: 6px solid $ink;
  .who {
    font-size: 40px;
    line-height: 1.15;
  }
  .score {
    font-size: 34px;
    .score-unit {
      margin-left: 6px;
    }
    .numeral {
      font-size: 56px;
      line-height: 0.8;
    }
  }
  .more {
    font-size: 30px;
    line-height: 1.3;
  }
}
.none {
  margin-top: 40px;
  font-size: 44px;
  line-height: 1.4;
}
</style>

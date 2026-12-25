<template>
  <section class="poster recent" aria-label="近期运动">
    <PersonBar :person="report.summary.data" />

    <div class="total">
      <h2 class="display">最近{{ days.length || 10 }}天</h2>
      <DataState :status="recent.status" :empty="!days.length" name="最近运动次数" empty-text="最近还没有运动记录，去场地上练一次吧" @retry="report.loadRecent">
        <FitLine :max="400" class="hero">
          <span class="numeral">{{ groupDigits(total) }}</span>
          <span class="display unit">次</span>
        </FitLine>
      </DataState>
    </div>

    <ol v-if="days.length" class="steps">
      <li v-for="day in days" :key="day.date" :style="{ height: `${day.height}px` }">
        <span class="numeral">{{ groupDigits(day.count) }}</span>
        <time>{{ zhDateLoose(day.date) }}</time>
      </li>
    </ol>
    <div v-else class="steps flat"></div>

    <img class="figure" :src="leaper" alt="" />

    <div class="favourites">
      <h2 class="display">喜欢的运动</h2>
      <DataState :status="favourites.status" :empty="!favourites.data.length" name="喜欢的运动" empty-text="多练几次，这里会列出你最常练的项目" @retry="report.loadFavourites">
        <ol>
          <li v-for="item in favourites.data.slice(0, 5)" :key="item.name">
            <span class="name">{{ item.name }}</span>
            <span class="numeral">{{ groupDigits(item.count) }}</span>
            <span>次</span>
          </li>
        </ol>
      </DataState>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";

import DataState from "../components/DataState.vue";
import PersonBar from "../components/PersonBar.vue";
import FitLine from "@/components/Poster/FitLine.vue";

import type { TesterReport } from "../composables/useTesterReport";
import { groupDigits, zhDateLoose } from "@/components/Poster/format";
import { sumBy } from "lodash-es";

const leaper = "./media/figures/leaper.webp";

const props = defineProps<{ report: TesterReport }>();
const { recent, favourites } = props.report;

/** 台阶底部的平直跑道，用来放日期 */
const BASE = 84;
const RISE = 180;

const days = computed(() => {
  const list = [...recent.data].sort((a, b) => a.date.localeCompare(b.date)).slice(-10);
  const max = Math.max(...list.map(day => day.exerciseCount), 1);
  return list.map(day => ({ date: day.date, count: day.exerciseCount, height: BASE + (day.exerciseCount / max) * RISE }));
});
const total = computed(() => sumBy(days.value, "count"));
</script>

<style lang="scss" scoped>
@import "@/components/Poster/poster";
.recent {
  background: $sky;
}
h2 {
  font-size: 84px;
  line-height: 1.1;
}
ol {
  padding: 0;
  margin: 0;
  list-style: none;
}
.total {
  position: absolute;
  top: 136px;
  left: 64px;
  width: 620px;
}
.hero {
  line-height: 0.84;
}
.unit {
  margin-left: 0.04em;
  font-size: 0.3em;
}
.steps {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: flex-end;
  li {
    position: relative;
    flex: 1;
    background: $track;
    border-top: 12px solid #ffffff;
    box-shadow:
      inset 0 26px 0 $track,
      inset 0 32px 0 rgb(255 255 255 / 85%);
  }
  .numeral {
    position: absolute;
    right: 0;
    bottom: calc(100% + 16px);
    left: 0;
    font-size: 96px;
    line-height: 0.8;
    text-align: center;
  }
  time {
    position: absolute;
    right: 0;
    bottom: 10px;
    left: 0;
    font-size: 30px;
    line-height: 1.2;
    color: #ffffff;
    text-align: center;
  }
  &.flat {
    height: 84px;
    background: $track;
    border-top: 12px solid #ffffff;
  }
}
.figure {
  position: absolute;
  top: 128px;
  left: 730px;
  height: 390px;
}
.favourites {
  position: absolute;
  top: 136px;
  right: 64px;
  width: 520px;
  ol {
    margin-top: 10px;
  }
  li {
    display: flex;
    gap: 8px;
    align-items: baseline;
    padding: 4px 0;
    font-size: 36px;
    line-height: 1.2;
    border-top: 5px solid $ink;
  }
  .name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .numeral {
    font-size: 56px;
    line-height: 0.9;
  }
}
</style>

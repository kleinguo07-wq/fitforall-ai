<template>
  <section class="poster history" aria-label="全部记录">
    <svg class="court" viewBox="0 0 1920 968" aria-hidden="true">
      <path d="M0 900 H480 M480 122 V968" />
    </svg>
    <PersonBar :person="report.summary.data" />

    <img class="figure-shadow" :src="resting" alt="" />
    <img class="figure" :src="resting" alt="" />

    <RecordList class="sports" title="运动记录" :total="sports.total" :status="sports.status" :rows="sportRows" empty-text="还没有运动记录，完成一项就会出现在这里" @more="report.loadMoreSports" @retry="report.loadMoreSports" />
    <RecordList class="runs" title="跑圈记录" :total="runs.data.length" :status="runs.status" :rows="runRows" empty-text="近一年还没有跑圈记录，跑完一圈就会出现在这里" @retry="report.loadRuns" />
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";

import PersonBar from "../components/PersonBar.vue";
import RecordList, { type RecordRow } from "../components/RecordList.vue";

import type { TesterReport } from "../composables/useTesterReport";
import { runDistance, runMinutes, scoreParts, zhDateLoose, zhDateTime } from "@/components/Poster/format";

const resting = "./media/figures/resting.webp";

const props = defineProps<{ report: TesterReport }>();
const { sports, runs } = props.report;

const sportRows = computed<RecordRow[]>(() => sports.rows.map(row => ({ title: row.itemName, score: scoreParts(row.score, row.unit, row.itemId), when: zhDateTime(row.startTime) })));
const runRows = computed<RecordRow[]>(() => runs.data.map(run => ({ title: zhDateLoose(run.date), score: [runDistance(run.score, 2)], when: `用时${runMinutes(run.duration)}分钟` })));
</script>

<style lang="scss" scoped>
@import "@/components/Poster/poster";
.history {
  background: $clay;
}
.figure,
.figure-shadow {
  position: absolute;
  bottom: 40px;
  left: 98px;
  height: 790px;
}
.figure-shadow {
  filter: brightness(0);
  opacity: 0.22;
  transform: skewX(-58deg) scaleY(0.13);
  transform-origin: 50% 98%;
}
.sports {
  position: absolute;
  top: 122px;
  left: 536px;
  width: 700px;
}
.runs {
  position: absolute;
  top: 122px;
  right: 64px;
  width: 560px;
}
</style>

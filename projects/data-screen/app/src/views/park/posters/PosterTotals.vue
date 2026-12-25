<template>
  <section class="poster totals" aria-label="运动人次">
    <svg class="court" viewBox="0 0 1920 968" aria-hidden="true">
      <circle cx="1452" cy="540" r="396" />
      <line x1="1452" y1="144" x2="1452" y2="968" />
    </svg>

    <img class="figure-shadow" :src="walkers" alt="" />
    <img class="figure" :src="walkers" alt="" />

    <div class="copy">
      <h2 class="display">运动人次</h2>
      <FitLine :max="376" class="hero numeral">{{ groupDigits(overview.sportsAttendance) }}</FitLine>
      <dl class="stats">
        <div v-for="item in stats" :key="item.label">
          <dt>{{ item.label }}</dt>
          <dd>
            <span class="numeral">{{ item.value }}</span>
            <span class="unit">{{ item.unit }}</span>
          </dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";

import FitLine from "@/components/Poster/FitLine.vue";

import type { dataOverviewBaseType } from "../interface";
import { compact, groupDigits, toMinutes } from "@/components/Poster/format";

const walkers = "./media/figures/walkers.webp";

const props = defineProps<{ overview: dataOverviewBaseType }>();

const stats = computed(() => [
  { label: "参与人数", ...compact(props.overview.testerCount, "人") },
  { label: "锻炼数量", ...compact(props.overview.exerciseCount, "次") },
  { label: "运动时长", ...compact(toMinutes(props.overview.duration), "分钟") },
  { label: "跑步距离", ...compact(props.overview.runningDistance, "千米") }
]);
</script>

<style lang="scss" scoped>
@import "@/components/Poster/poster";
.totals {
  background: $turf;
}
.figure,
.figure-shadow {
  position: absolute;
  right: 22px;
  bottom: 30px;
  width: 900px;
}
.figure-shadow {
  filter: brightness(0);
  opacity: 0.2;
  transform: skewX(-52deg) scaleY(0.34);
  transform-origin: 50% 97%;
}
.copy {
  position: absolute;
  top: 112px;
  left: 64px;
  width: 860px;
}
h2 {
  font-size: 92px;
  line-height: 1;
}
.hero {
  margin-top: 12px;
  line-height: 0.76;
}
.stats {
  display: grid;
  grid-template-columns: 440px 1fr;
  row-gap: 20px;
  margin: 58px 0 0;
  dt {
    font-size: 36px;
    line-height: 1.1;
  }
  dd {
    display: flex;
    gap: 12px;
    align-items: baseline;
    margin: 0;
  }
  .numeral {
    font-size: 164px;
    line-height: 0.76;
  }
  .unit {
    font-size: 40px;
    white-space: nowrap;
  }
}
</style>

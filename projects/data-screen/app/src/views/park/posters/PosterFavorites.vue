<template>
  <section class="poster favorites" aria-label="热门项目">
    <div class="metrics" role="group" aria-label="排行方式">
      <button v-for="m in metrics" :key="m.key" type="button" class="display" :aria-pressed="m.key === metric" @click="emit('metric', m.key)">{{ m.title }}</button>
    </div>

    <template v-if="champion">
      <div class="champion">
        <FitLine :max="256" class="champion-line">
          <span class="display">{{ champion.name }}</span>
          <span class="numeral">{{ groupDigits(champion.value) }}</span>
          <span class="display unit">{{ unit }}</span>
        </FitLine>
      </div>
      <ol class="lanes" start="2">
        <li v-for="(row, i) in others" :key="i" :style="{ '--w': row.value / champion.value }">
          <span class="lane-name">{{ row.name }}</span>
          <span class="lane-value numeral">{{ groupDigits(row.value) }}</span>
          <span class="lane-unit">{{ unit }}</span>
        </li>
      </ol>
    </template>
    <p v-else class="empty display">还没有项目排行，完成一次锻炼就会上榜</p>

    <img :key="figure" class="figure" :class="{ rope: figure === rope }" :src="figure" alt="" />
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";

import FitLine from "@/components/Poster/FitLine.vue";

import type { BaseType, exerciseTimeTopBaseType } from "../interface";
import { groupDigits, toMinutes } from "@/components/Poster/format";

const rope = "./media/figures/rope.webp";
const starJump = "./media/figures/star-jump.webp";

export type Metric = "count" | "duration";

const props = defineProps<{
  countTop: BaseType[];
  durationTop: exerciseTimeTopBaseType[];
  metric: Metric;
}>();
const emit = defineEmits<{ metric: [key: Metric] }>();

const metrics: { key: Metric; title: string }[] = [
  { key: "count", title: "做得最多" },
  { key: "duration", title: "练得最久" }
];

const unit = computed(() => (props.metric === "count" ? "次" : "分钟"));
const rows = computed(() => {
  const list = props.metric === "count" ? props.countTop.map(({ name, count }) => ({ name, value: count })) : props.durationTop.map(({ name, duration }) => ({ name, value: toMinutes(duration) ?? 0 }));
  return list.sort((a, b) => b.value - a.value).slice(0, 10);
});
const champion = computed(() => (rows.value[0]?.value ? rows.value[0] : undefined));
const others = computed(() => rows.value.slice(1));
const figure = computed(() => (champion.value?.name.includes("绳") ? rope : starJump));
</script>

<style lang="scss" scoped>
@import "@/components/Poster/poster";

$lane-right: 64px;
.favorites {
  background: $court;
}
.metrics {
  position: absolute;
  z-index: 1;
  top: 98px;
  right: $lane-right;
  display: flex;
  gap: 44px;
  button {
    padding: 0 4px 6px;
    font-size: 72px;
    line-height: 1.1;
    color: rgb(17 25 64 / 72%);
    cursor: pointer;
    background: none;
    border: 0;
    border-bottom: 10px solid transparent;
    &[aria-pressed="true"] {
      color: $ink;
      border-color: $ink;
    }
  }
}
.champion {
  position: absolute;
  top: 216px;
  right: 0;
  left: 0;
  height: 242px;
  padding: 0 $lane-right 0 744px;
  color: #ffffff;
  background: #1b55d9;
}
.champion-line {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 100%;
  line-height: 1;
  transform: translateY(-12px);
  .numeral {
    margin: 0 0.04em 0 0.14em;
    font-size: 1.18em;
  }
  .display {
    position: relative;
    top: -0.05em;
    font-size: 0.78em;
  }
  .unit {
    top: 0;
    font-size: 0.36em;
  }
}
.lanes {
  position: absolute;
  top: 468px;
  right: 0;
  left: 0;
  padding: 0;
  margin: 0;
  list-style: none;
  li {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    height: 45px;
    padding-right: $lane-right;
    margin-bottom: 8px;
    &::before {
      position: absolute;
      inset: 0;
      content: "";
      background: #ffffff;
      transition: transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
      transform: scaleX(var(--w));
      transform-origin: right;
    }
  }
  span {
    position: relative;
    line-height: 45px;
  }
  .lane-name {
    margin-right: 28px;
    font-size: 34px;
  }
  .lane-value {
    min-width: 96px;
    font-size: 46px;
    text-align: right;
  }
  .lane-unit {
    width: 68px;
    padding-left: 8px;
    font-size: 30px;
  }
}
.figure {
  position: absolute;
  bottom: 20px;
  left: -30px;
  height: 800px;
  &.rope {
    bottom: 12px;
    left: 156px;
    height: 930px;
  }
}
</style>

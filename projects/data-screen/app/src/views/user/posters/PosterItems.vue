<template>
  <section class="poster items" aria-label="单项成绩">
    <svg class="court" viewBox="0 0 1920 968" aria-hidden="true">
      <path d="M0 938 H1920" />
      <circle cx="1690" cy="938" r="330" />
    </svg>
    <PersonBar :person="report.summary.data" />

    <div class="body">
      <DataState big :status="items.status" :empty="!items.data.length" name="运动项目" empty-text="近一年还没有单项成绩，完成一项测试就有了" @retry="report.loadItems">
        <div class="picker" role="group" aria-label="选择项目">
          <button v-for="item in items.data" :key="item.id" type="button" :aria-pressed="item.id === itemId" @click="choose(item.id, $event)">{{ item.name }}</button>
        </div>

        <div class="result">
          <DataState :status="detail.status" :empty="!best" name="单项成绩" empty-text="这个项目还没有成绩" @retry="retryDetail">
            <h2 class="display">最好成绩</h2>
            <FitLine :max="400" class="hero">
              <template v-for="(part, i) in bestParts" :key="i">
                <span class="numeral">{{ part.value }}</span>
                <span class="display unit">{{ part.unit }}</span>
              </template>
            </FitLine>
            <dl>
              <div>
                <dt>排名</dt>
                <dd>
                  <template v-if="best?.rank">
                    <span class="cn">第</span>
                    <span class="numeral">{{ groupDigits(best.rank) }}</span>
                    <span class="cn">名</span>
                  </template>
                  <span v-else class="numeral">--</span>
                </dd>
              </div>
              <div>
                <dt>运动时长</dt>
                <dd>
                  <span class="numeral">{{ groupDigits(spent.value) }}</span>
                  <span class="cn">{{ spent.unit }}</span>
                </dd>
              </div>
            </dl>
          </DataState>
        </div>

        <div v-if="detail.status === 'ready' && best" class="trend">
          <h2 class="display">测试记录</h2>
          <ScoreLine v-if="best.tendencyList?.length" :list="best.tendencyList" :unit="best.unit" :item-id="itemId ?? 0" />
          <p v-else>还没有测试记录</p>
        </div>
      </DataState>
    </div>

    <img class="figure-shadow" :src="coach" alt="" />
    <img class="figure" :src="coach" alt="" />
  </section>
</template>

<script setup lang="ts">
import { computed, toRef } from "vue";

import DataState from "../components/DataState.vue";
import PersonBar from "../components/PersonBar.vue";
import ScoreLine from "../components/ScoreLine.vue";
import FitLine from "@/components/Poster/FitLine.vue";

import type { TesterReport } from "../composables/useTesterReport";
import { groupDigits, scoreParts } from "@/components/Poster/format";
import { round } from "lodash-es";

const coach = "./media/figures/coach.webp";

const props = defineProps<{ report: TesterReport }>();
const { items, detail, itemId, selectItem } = props.report;

const best = toRef(detail, "data");
const bestParts = computed(() => (best.value ? scoreParts(best.value.score ?? 0, best.value.unit, itemId.value) : []));
const spent = computed(() => {
  const seconds = best.value?.duration ?? 0;
  return seconds > 60 ? { value: round(seconds / 60), unit: "分钟" } : { value: seconds, unit: "秒" };
});

const choose = (id: number, event: MouseEvent) => {
  selectItem(id);
  // 点到半露的项目时把它带到完整可见处
  (event.currentTarget as HTMLElement).scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
};
const retryDetail = () => itemId.value !== undefined && selectItem(itemId.value);
</script>

<style lang="scss" scoped>
@import "@/components/Poster/poster";
.items {
  background: $turf;
}
h2 {
  font-size: 72px;
  line-height: 1.1;
}
.body {
  position: absolute;
  inset: 128px 0 0 64px;
}
.picker {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  display: flex;
  gap: 16px;
  padding-right: 64px;
  overflow-x: auto;
  scrollbar-width: none;
  touch-action: pan-x;
  &::-webkit-scrollbar {
    display: none;
  }
  button {
    @include plain-button;

    flex: none;
    height: 96px;
    padding: 0 40px;
    font-size: 40px;
    background: #ffffff;
    &[aria-pressed="true"] {
      color: #ffffff;
      background: $ink;
    }
  }
}
.result {
  position: absolute;
  top: 136px;
  left: 0;
  width: 720px;
}
.hero {
  line-height: 0.86;
}
.unit {
  margin: 0 0.05em;
  font-size: 0.3em;
}
dl {
  display: flex;
  gap: 32px;
  margin: 24px 0 0;
  > div {
    flex: 1;
    padding-top: 14px;
    border-top: 8px solid $ink;
  }
}
dt {
  font-size: 38px;
  line-height: 1.2;
}
dd {
  display: flex;
  align-items: baseline;
  margin: 0;
  white-space: nowrap;
  .numeral {
    margin-right: 10px;
    font-size: 132px;
    line-height: 0.95;
  }
  .cn {
    margin-right: 10px;
    font-size: 40px;
  }
}
.trend {
  position: absolute;
  top: 136px;
  left: 800px;
  width: 700px;
  p {
    margin: 24px 0 0;
    font-size: 44px;
  }
}
.figure,
.figure-shadow {
  position: absolute;
  right: 56px;
  bottom: 40px;
  height: 690px;
}
.figure-shadow {
  filter: brightness(0);
  opacity: 0.22;
  transform: skewX(-58deg) scaleY(0.13);
  transform-origin: 50% 98%;
}
</style>

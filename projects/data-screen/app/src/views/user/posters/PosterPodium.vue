<template>
  <section class="poster podium" aria-label="我的成绩">
    <svg class="court" viewBox="0 0 1920 968" aria-hidden="true">
      <circle cx="960" cy="330" r="306" />
    </svg>

    <div class="who">
      <DataState :status="summary.status" :empty="!person.name" name="个人资料" empty-text="没有查到个人资料，请联系工作人员" @retry="report.loadSummary">
        <TesterAvatar :src="person.avatar" class="avatar" />
        <FitLine :max="230" class="display name">{{ person.name }}</FitLine>
        <p>
          <span v-if="genderText(person.gender)">{{ genderText(person.gender) }}</span>
          <span>{{ person.gradeName }}{{ person.clazzName }}</span>
        </p>
      </DataState>
    </div>

    <div v-if="favourite" class="favourite">
      <p>最常练的运动</p>
      <FitLine :max="190" class="display">{{ favourite.name }}</FitLine>
      <p class="times">
        <span>练过</span>
        <span class="numeral">{{ groupDigits(favourite.count) }}</span>
        <span>次</span>
      </p>
    </div>

    <img class="figure" :src="person.gender === 'M' ? winnerM : winnerF" alt="" />

    <dl>
      <div v-for="block in blocks" :key="block.label" :class="block.key">
        <dt>{{ block.label }}</dt>
        <dd>
          <FitLine :max="block.max">
            <span class="numeral">{{ block.value }}</span>
            <span class="display unit">{{ block.unit }}</span>
          </FitLine>
        </dd>
      </div>
    </dl>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";

import DataState from "../components/DataState.vue";
import TesterAvatar from "../components/TesterAvatar.vue";
import FitLine from "@/components/Poster/FitLine.vue";

import { genderText } from "../components/gender";
import type { TesterReport } from "../composables/useTesterReport";
import { groupDigits } from "@/components/Poster/format";
import { round } from "lodash-es";

const winnerF = "./media/figures/winner-f.webp";
const winnerM = "./media/figures/winner-m.webp";

const props = defineProps<{ report: TesterReport }>();
const summary = props.report.summary;
const person = computed(() => summary.data);
const favourite = computed(() => props.report.favourites.data[0]);

const blocks = computed(() => {
  const { exerciseCount = 0, duration = 0, runningDistance = 0 } = person.value;
  // 没查到人或没取到资料时留空，不能显示成 0
  const known = summary.status === "ready" && !!person.value.name;
  const show = (value: number, unit: string) => (known ? { value: groupDigits(value), unit } : { value: "--", unit: "" });
  return [
    { key: "left", label: "运动时长", max: 176, ...show(round(duration / 60), "分钟") },
    { key: "center", label: "运动次数", max: 262, ...show(exerciseCount, "次") },
    { key: "right", label: "跑圈距离", max: 144, ...show(round(runningDistance / 1000, 2), "千米") }
  ];
});
</script>

<style lang="scss" scoped>
@import "@/components/Poster/poster";
.podium {
  background: $court;
}
p {
  margin: 0;
}
.who {
  position: absolute;
  top: 64px;
  left: 64px;
  width: 560px;
  p {
    display: flex;
    gap: 24px;
    font-size: 44px;
    line-height: 1.3;
  }
}
.avatar {
  width: 168px;
  height: 168px;
}
.name {
  margin-top: 16px;
  line-height: 1.12;
}
.favourite {
  position: absolute;
  top: 64px;
  right: 64px;
  width: 520px;
  p {
    font-size: 44px;
    line-height: 1.3;
  }
  .display {
    line-height: 1.15;
  }
  .times {
    display: flex;
    gap: 10px;
    align-items: baseline;
  }
  .numeral {
    font-size: 100px;
    line-height: 0.9;
  }
}
.figure {
  position: absolute;
  bottom: 306px;
  left: 50%;
  height: 630px;
  transform: translateX(-50%);
}
dl {
  margin: 0;
  > div {
    position: absolute;
    bottom: 0;
    box-sizing: border-box;
    padding: 18px 40px 0;
    color: #ffffff;
    background: $track;
    border-top: 18px solid #dc4a2e;
  }
  .left {
    left: 64px;
    width: 566px;
    height: 262px;
  }
  .center {
    left: 630px;
    width: 660px;
    height: 330px;
    background: $blue;
    border-color: #3f78f2;
  }
  .right {
    left: 1290px;
    width: 566px;
    height: 226px;
  }
}
dt {
  font-size: 40px;
  line-height: 1.2;
}
dd {
  margin: 0;
  line-height: 0.84;
}
.unit {
  margin-left: 0.06em;
  font-size: 0.34em;
}
</style>

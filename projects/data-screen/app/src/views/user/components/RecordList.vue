<template>
  <section class="record-list">
    <h2>
      <span class="display">{{ title }}</span>
      <span v-if="rows.length" class="count">共{{ groupDigits(total) }}条</span>
    </h2>

    <DataState v-if="!rows.length" :status="status" :empty="true" :name="title" :empty-text="emptyText" class="none" @retry="emit('retry')" />
    <template v-else>
      <ul ref="list" tabindex="0" :aria-label="title" @scroll.passive="onScroll">
        <li v-for="(row, i) in rows" :key="i">
          <span class="title">{{ row.title }}</span>
          <span class="score">
            <template v-for="(part, k) in row.score" :key="k">
              <b class="numeral">{{ part.value }}</b>
              <span>{{ part.unit }}</span>
            </template>
          </span>
          <span class="when">{{ row.when }}</span>
        </li>
      </ul>
      <div class="pager">
        <button type="button" :disabled="atTop" @click="page(-1)">上一页</button>
        <button v-if="status === 'failed'" type="button" class="again" @click="emit('retry')">没取到，重试</button>
        <span v-else role="status">{{ progressText }}</span>
        <button type="button" :disabled="atEnd" @click="page(1)">下一页</button>
      </div>
    </template>
  </section>
</template>

<script lang="ts">
export interface RecordRow {
  title: string;
  score: { value: string; unit: string }[];
  when: string;
}
</script>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";

import DataState from "./DataState.vue";

import type { Status } from "../composables/useResource";
import { groupDigits } from "@/components/Poster/format";

const ROW = 108;
const ROWS_PER_PAGE = 5;

const props = defineProps<{ title: string; rows: RecordRow[]; total: number; status: Status; emptyText: string }>();
const emit = defineEmits<{ more: []; retry: [] }>();

const list = ref<HTMLUListElement>();
const firstRow = ref(0);

const lastRow = computed(() => Math.min(firstRow.value + ROWS_PER_PAGE, props.rows.length));
const atTop = computed(() => firstRow.value === 0);
const atEnd = computed(() => lastRow.value >= props.rows.length);
const progressText = computed(() => {
  if (atEnd.value && props.status === "loading") return "正在加载…";
  if (atEnd.value) return "没有更多了";
  return `第${firstRow.value + 1}到${lastRow.value}条`;
});

const onScroll = () => {
  if (!list.value) return;
  firstRow.value = Math.round(list.value.scrollTop / ROW);
  // 提前一页取下一批，翻页时不用等
  const remaining = props.rows.length - lastRow.value;
  if (props.status === "ready" && props.rows.length < props.total && remaining <= ROWS_PER_PAGE) emit("more");
};
const page = (direction: 1 | -1) => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  list.value?.scrollTo({ top: (firstRow.value + direction * ROWS_PER_PAGE) * ROW, behavior: reduced ? "auto" : "smooth" });
};

const refresh = () => nextTick(onScroll);
onMounted(refresh);
watch(() => props.rows.length, refresh);
</script>

<style lang="scss" scoped>
@import "@/components/Poster/poster";
h2 {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  height: 92px;
  margin: 0;
  .display {
    font-size: 72px;
    line-height: 1.1;
  }
  .count {
    font-size: 34px;
  }
}
.none {
  margin-top: 32px;
}
ul {
  height: 540px;
  padding: 0;
  margin: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  list-style: none;
  touch-action: pan-y;
  outline-offset: 6px;
  scroll-snap-type: y mandatory;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
}
li {
  box-sizing: border-box;
  display: grid;
  grid-template-columns: 1fr auto;
  align-content: center;
  height: 108px;
  border-top: 6px solid $ink;
  scroll-snap-align: start;
}
.title {
  overflow: hidden;
  font-size: 40px;
  line-height: 1.25;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.score {
  display: flex;
  grid-row: span 2;
  align-items: baseline;
  align-self: center;
  font-size: 34px;
  .numeral {
    margin: 0 6px 0 10px;
    font-size: 76px;
    line-height: 0.9;
  }
}
.when {
  font-size: 30px;
  line-height: 1.25;
}
.pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 20px;
  border-top: 6px solid $ink;
  button {
    @include plain-button;

    flex: none;
    width: 180px;
    height: 100px;
    padding: 0;
    font-size: 40px;
    color: #ffffff;
    background: $ink;
    &:disabled {
      color: $ink;
      cursor: default;
      background: rgb(17 25 64 / 18%);
    }
  }
  .again {
    flex: 1;
    width: auto;
    margin: 0 12px;
    font-size: 32px;
  }
  span {
    font-size: 32px;
  }
}
</style>

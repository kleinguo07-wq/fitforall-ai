<template>
  <div ref="box" class="fit-line">
    <span ref="line" class="fit-line-inner"><slot /></span>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, onUpdated, ref } from "vue";

/** 单行大字：默认用 max 字号，内容过长时等比缩小到刚好放下，不截断也不换行 */
const props = defineProps<{ max: number }>();
const box = ref<HTMLElement>();
const line = ref<HTMLElement>();

const fit = () => {
  if (!box.value || !line.value) return;
  line.value.style.fontSize = `${props.max}px`;
  const ratio = box.value.clientWidth / line.value.offsetWidth;
  if (ratio < 1) line.value.style.fontSize = `${Math.floor(props.max * ratio)}px`;
};

onMounted(async () => {
  await nextTick();
  fit();
  document.fonts.ready.then(fit);
});
onUpdated(fit);
</script>

<style lang="scss" scoped>
.fit-line {
  width: 100%;
  white-space: nowrap;
}
.fit-line-inner {
  display: inline-block;
}
</style>

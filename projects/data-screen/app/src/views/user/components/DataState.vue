<template>
  <slot v-if="status === 'ready' && !empty" />
  <div v-else class="data-state" :class="{ big }" role="status">
    <p v-if="status === 'loading'">正在取{{ name }}…</p>
    <template v-else-if="status === 'failed'">
      <p>{{ name }}没有取到</p>
      <button type="button" @click="emit('retry')">重新加载</button>
    </template>
    <p v-else>{{ emptyText }}</p>
  </div>
</template>

<script setup lang="ts">
import type { Status } from "../composables/useResource";

defineProps<{ status: Status; empty: boolean; name: string; emptyText: string; big?: boolean }>();
const emit = defineEmits<{ retry: [] }>();
</script>

<style lang="scss" scoped>
@import "@/components/Poster/poster";
.data-state {
  padding-top: 12px;
}
p {
  margin: 0;
  font-size: 52px;
  line-height: 1.35;
}
button {
  @include ink-button;

  height: 96px;
  padding: 0 44px;
  margin-top: 24px;
  font-size: 44px;
}
.big {
  width: 1240px;
  padding-top: 40px;
  p {
    font-family: $display-font;
    font-size: 132px;
    font-weight: 400;
    line-height: 1.2;
    -webkit-text-stroke: 0.022em currentcolor;
  }
  button {
    height: 130px;
    padding: 0 72px;
    font-size: 60px;
  }
}
</style>

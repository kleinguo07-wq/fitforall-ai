<template>
  <span class="tester-avatar">
    <img v-if="src && !broken" :src="src" alt="" @error="broken = true" />
    <svg v-else viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="38" r="19" />
      <path d="M12 100 C14 72 30 64 50 64 C70 64 86 72 88 100 Z" />
    </svg>
  </span>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";

const props = defineProps<{ src?: string }>();
const broken = ref(false);
watch(
  () => props.src,
  () => (broken.value = false)
);
</script>

<style lang="scss" scoped>
.tester-avatar {
  display: inline-block;
  flex: none;
  overflow: hidden;
  background: #ffffff;
  border-radius: 50%;
}
img,
svg {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
svg {
  fill: #111940;
}
</style>

<template>
  <header>
    <TesterAvatar :src="person.avatar" class="avatar" />
    <strong>{{ person.name || "个人运动报告" }}</strong>
    <span v-if="genderText(person.gender)">{{ genderText(person.gender) }}</span>
    <span class="group">{{ person.gradeName }}{{ person.clazzName }}</span>
    <span v-if="person.name" class="title">个人运动报告</span>
  </header>
</template>

<script setup lang="ts">
import TesterAvatar from "./TesterAvatar.vue";

import type { TesterConfig } from "../interface";
import { genderText } from "./gender";

defineProps<{ person: TesterConfig }>();
</script>

<style lang="scss" scoped>
header {
  position: absolute;
  top: 26px;
  right: 64px;
  left: 64px;
  display: flex;
  gap: 24px;
  align-items: center;
  height: 72px;
  font-size: 34px;
  white-space: nowrap;
}
.avatar {
  width: 72px;
  height: 72px;
}
strong,
.group {
  overflow: hidden;
  text-overflow: ellipsis;
}
strong {
  max-width: 640px;
  font-size: 40px;
}
.title {
  margin-left: auto;
}
</style>

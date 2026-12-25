<template>
  <span class="demo">{{ onLogin ? `仅供演示，请用虚构账号和密码，验证码 ${DEMO_CAPTCHA}` : "演示数据" }}</span>
</template>

<script setup lang="ts">
import { useRoute } from "vue-router";

import { DEMO_CAPTCHA } from "./demoCaptcha";

const onLogin = useRoute().name === "login";
</script>

<style lang="scss" scoped>
.demo {
  margin-left: 24px;
  font-size: 28px;
  color: #6a7090;
}
</style>

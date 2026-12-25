<template>
  <form novalidate @submit.prevent="login">
    <h2 class="display">登录</h2>

    <div class="field">
      <label for="login-username">账号</label>
      <input id="login-username" v-model.trim="form.username" type="text" autocomplete="off" autocapitalize="none" :aria-invalid="!!errors.username" aria-describedby="login-username-error" @input="errors.username = ''" />
      <p id="login-username-error" class="error">{{ errors.username }}</p>
    </div>

    <div class="field">
      <label for="login-password">密码</label>
      <div class="with-side">
        <input id="login-password" v-model="form.password" :type="passwordVisible ? 'text' : 'password'" autocomplete="new-password" :aria-invalid="!!errors.password" aria-describedby="login-password-error" @input="errors.password = ''" />
        <button type="button" class="side toggle" @click="passwordVisible = !passwordVisible">{{ passwordVisible ? "隐藏密码" : "显示密码" }}</button>
      </div>
      <p id="login-password-error" class="error">{{ errors.password }}</p>
    </div>

    <div class="field">
      <label for="login-captcha">图形验证码</label>
      <div class="with-side">
        <input id="login-captcha" v-model.trim="form.captcha" type="text" autocomplete="off" autocapitalize="none" :maxlength="captcha.length || undefined" :aria-invalid="!!errors.captcha" aria-describedby="login-captcha-error" @input="errors.captcha = ''" />
        <button type="button" class="side captcha" :class="captcha.status" :aria-label="captcha.status === 'ready' ? '换一张验证码' : undefined" @click="refreshCaptcha">
          <img v-if="captcha.status === 'ready'" :src="captcha.image" alt="图形验证码，点击换一张" />
          <template v-else-if="captcha.status === 'failed'">重新加载</template>
          <template v-else>正在加载…</template>
        </button>
      </div>
      <p id="login-captcha-error" class="error" role="alert">{{ errors.captcha || (captcha.status === "failed" ? "验证码没有加载出来，请检查网络后点“重新加载”" : "") }}</p>
      <p v-if="captcha.status === 'ready' && !errors.captcha" class="tip">看不清时，点图片换一张</p>
    </div>

    <div class="privacy" :class="{ missing: errors.privacy }">
      <label><input v-model="privacyChecked" type="checkbox" @change="errors.privacy = ''" />我已阅读并同意</label>
      <button type="button" @click="privacyDialog?.showModal()">《个人信息隐私保护政策》</button>
    </div>

    <p class="error form-error" role="alert">{{ errors.privacy || errors.form }}</p>
    <button type="submit" class="submit" :disabled="loading">{{ loading ? "正在登录…" : "登录" }}</button>

    <dialog ref="privacyDialog" class="privacy-dialog" aria-label="个人信息隐私保护政策">
      <div class="privacy-text">
        <h3>演示版隐私说明</h3>
        <p>请使用虚构的账号和密码。输入内容仅在本页用于演示，页面不会保存或发送登录信息。</p>
        <p>人脸识别使用预设图像，不会打开摄像头。园区数据与个人报告均为示例。</p>
      </div>
      <button type="button" @click="privacyDialog?.close()">关闭</button>
    </dialog>
  </form>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { DEMO_CAPTCHA } from "@/preview/demoCaptcha";
import { useCaptcha } from "../composables/useCaptcha";

const router = useRouter();
const privacyDialog = ref<HTMLDialogElement>();
const privacyChecked = ref(false);
const passwordVisible = ref(false);
const loading = ref(false);

const form = reactive({ username: "", password: "", captcha: "" });
const errors = reactive({ username: "", password: "", captcha: "", privacy: "", form: "" });
const { captcha, loadCaptcha } = useCaptcha();

const refreshCaptcha = () => {
  form.captcha = "";
  errors.captcha = "";
  loadCaptcha();
};

const checkCaptcha = () => {
  if (captcha.status !== "ready") return "验证码还没有加载出来，请稍等或重新加载";
  if (!form.captcha) return "请输入图片里的验证码";
  return form.captcha.length === captcha.length ? "" : `验证码是 ${captcha.length} 位，请检查`;
};

const validate = () => {
  errors.username = form.username ? "" : "请输入账号";
  errors.password = form.password ? "" : "请输入密码";
  errors.captcha = checkCaptcha();
  errors.privacy = privacyChecked.value ? "" : "请先勾选同意个人信息隐私保护政策";
  errors.form = "";
  return !Object.values(errors).some(Boolean);
};

const login = async () => {
  if (loading.value || !validate()) return;
  loading.value = true;
  if (form.captcha.toUpperCase() !== DEMO_CAPTCHA) {
    errors.form = "验证码错误，请按新图片重新输入";
    refreshCaptcha();
    loading.value = false;
    return;
  }
  form.username = form.password = "";
  await router.replace("/park/index");
  loading.value = false;
};
</script>

<style scoped lang="scss">
@import "@/components/Poster/poster";

$error: #b3200c;
form {
  box-sizing: border-box;
  padding: 88px 80px 0;
  background: #ffffff;
}
h2 {
  font-size: 104px;
  line-height: 1;
}
p {
  margin: 0;
}
.field {
  position: relative;
  height: 164px;
  margin-top: 20px;
  &:first-of-type {
    margin-top: 32px;
  }
  > label {
    display: block;
    font-size: 28px;
    line-height: 40px;
  }
}
input:not([type="checkbox"]) {
  box-sizing: border-box;
  width: 100%;
  height: 84px;
  padding: 0 24px;
  font-family: inherit;
  font-size: 34px;
  font-weight: 700;
  color: $ink;
  user-select: text;
  background: #ffffff;
  border: 5px solid $ink;
  border-radius: 0;
  outline: 0;
  &:focus {
    border-color: $blue;
    box-shadow: 0 0 0 5px $court;
  }
  &[aria-invalid="true"] {
    border-color: $error;
  }
}
.with-side {
  display: flex;
  input:not([type="checkbox"]) {
    flex: 1;
    min-width: 0;
  }
}
.side {
  @include plain-button;

  box-sizing: border-box;
  flex: none;
  width: 200px;
  height: 84px;
  padding: 0;
  margin-left: 16px;
  font-size: 28px;
  background: #e7ebf6;
  &:hover {
    background: #d5dcf0;
  }
}
.captcha {
  &.ready {
    background: #ffffff;
    border: 5px solid #d5dcf0;
  }
  &.failed {
    color: #ffffff;
    background: $error;
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
}
.error,
.tip {
  font-size: 24px;
  line-height: 36px;
}
.error {
  color: $error;
}
.tip {
  position: absolute;
  top: 124px;
  color: #4a5170;
}
.privacy {
  display: flex;
  align-items: center;
  height: 72px;
  margin-top: 8px;
  font-size: 26px;
  label {
    display: flex;
    align-items: center;
    height: 100%;
    cursor: pointer;
  }
  input {
    width: 40px;
    height: 40px;
    margin: 0 16px 0 0;
    accent-color: $ink;
  }
  button {
    @include plain-button;

    height: 100%;
    padding: 0;
    font-size: inherit;
    color: $blue;
    text-decoration: underline;
    text-underline-offset: 6px;
  }
  &.missing input {
    outline: 5px solid $error;
  }
}
.form-error {
  min-height: 36px;
}
.submit {
  @include ink-button;

  width: 100%;
  height: 112px;
  margin-top: 8px;
  &:disabled {
    background: #4a5170;
  }
}
.privacy-dialog {
  width: calc(1500px * var(--stage-scale));
  max-width: none;
  height: calc(960px * var(--stage-scale));
  max-height: none;
  padding: 0;
  overflow: hidden;
  background: #ffffff;
  border: 0;
  &::backdrop {
    background: rgb(17 25 64 / 70%);
  }

  .privacy-text {
    padding: calc(82px * var(--stage-scale));
    color: $ink;
    font: 700 calc(43px * var(--stage-scale))/1.7 $body-font;
    p { margin-bottom: 1em; }
  }
  button {
    @include ink-button;

    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: calc(100px * var(--stage-scale));
    font-size: calc(44px * var(--stage-scale));
  }
}
</style>

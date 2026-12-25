import { createApp, h } from "vue";
import { createMemoryHistory, createRouter, RouterView } from "vue-router";
import Park from "./views/park/index.vue";
import Face from "./views/face/index.vue";
import User from "./views/user/index.vue";
import Login from "./views/login/index.vue";
import "./screen.css";

const routes = [
  { name: "park", path: "/park/index", component: Park },
  { name: "login", path: "/login", component: Login },
  { name: "face", path: "/face/index", component: Face },
  { name: "user", path: "/user/index/:testerId", component: User }
];
const router = createRouter({ history: createMemoryHistory(), routes });
const view = new URLSearchParams(window.parent.location.search).get("view");
const initial = routes.find(route => route.name === view) || routes[0];

// Preserve the kiosk's idle reset without changing the outer site's browser history.
let idle: number;
function resetTimer() {
  clearTimeout(idle);
  const current = router.currentRoute.value.name;
  if (current === "user" || current === "face") {
    idle = window.setTimeout(() => router.replace("/park/index"), 600000);
  }
}
for (const event of ["pointerdown", "pointermove", "keydown", "wheel"]) {
  window.addEventListener(event, resetTimer, { passive: true });
}
router.afterEach(to => {
  resetTimer();
  window.parent.dispatchEvent(new CustomEvent("data-screen-view", { detail: to.name }));
});
router.replace(initial.path.replace(":testerId", "1")).then(() => {
  createApp({ render: () => h(RouterView) }).use(router).mount("#app");
});

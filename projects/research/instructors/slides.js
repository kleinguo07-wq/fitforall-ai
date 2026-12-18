"use strict";

const stage = document.querySelector(".stage");
const slides = [...stage.querySelectorAll(".slide")];
const jump = document.getElementById("jump");
const prev = document.getElementById("prev");
const next = document.getElementById("next");
const expand = document.getElementById("expand");
const pad = n => String(n).padStart(2, "0");
let current = 0;
const locked = () => document.documentElement.hasAttribute("data-internal-access-locked");

slides.forEach((slide, i) => {
  jump.add(new Option(`${pad(i + 1)} / ${pad(slides.length)}　${slide.dataset.name}`, String(i)));
  slide.setAttribute("aria-label", slide.dataset.name);
});

function show(i, updateHash = true) {
  if (i < 0 || i >= slides.length) return;
  current = i;
  slides.forEach((slide, n) => { slide.hidden = i !== n; });
  const slide = slides[i];
  jump.value = String(i);
  prev.disabled = i === 0;
  next.disabled = i === slides.length - 1;
  document.getElementById("position").textContent = `第 ${i + 1} 页，${slide.dataset.name}`;
  if (updateHash) history.replaceState(null, "", "#" + slide.id);
  window.scrollTo(0, 0);
}

function openHash() {
  show(Math.max(0, slides.findIndex(s => "#" + s.id === location.hash)), false);
}
window.addEventListener("hashchange", openHash);
prev.addEventListener("click", () => show(current - 1));
next.addEventListener("click", () => show(current + 1));
jump.addEventListener("change", () => { show(Number(jump.value)); jump.blur(); });
document.addEventListener("keydown", e => {
  if (locked() || e.altKey || e.ctrlKey || e.metaKey || e.target.closest("input,select,textarea,[contenteditable]")) return;
  if (e.key === " " && e.target.closest("button,a")) return;
  const keys = {ArrowRight: current + 1, ArrowLeft: current - 1, PageDown: current + 1,
    PageUp: current - 1, " ": current + 1, Home: 0, End: slides.length - 1};
  if (Object.hasOwn(keys, e.key)) {
    e.preventDefault();
    show(keys[e.key]);
  }
});

let lastTouch;
stage.addEventListener("touchstart", e => {
  lastTouch = e.touches.length === 1 ? e.touches[0] : null;
}, {passive: true});
stage.addEventListener("touchend", e => {
  if (!lastTouch || locked()) return;
  const dx = e.changedTouches[0].clientX - lastTouch.clientX;
  const dy = e.changedTouches[0].clientY - lastTouch.clientY;
  if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 1.6)) show(current + (dx < 0 ? 1 : -1));
  lastTouch = null;
}, {passive: true});

if (!document.fullscreenEnabled) expand.hidden = true;
expand.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    expand.querySelector("span").textContent = "全屏不可用";
  }
});
document.addEventListener("fullscreenchange", () => {
  const label = document.fullscreenElement ? "退出全屏" : "全屏";
  expand.title = label;
  expand.setAttribute("aria-label", label);
  expand.querySelector("span").textContent = label;
});
openHash();

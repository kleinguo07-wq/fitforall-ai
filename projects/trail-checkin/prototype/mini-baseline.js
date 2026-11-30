"use strict";

const miniStandardRecords = [
  { offset: 0, name: "坐姿肘碰膝", time: "09:18", score: 24, unit: "次" },
  { offset: 0, name: "趣味运动", time: "09:06", score: 120, unit: "分" },
  { offset: -2, name: "上肢训练", time: "08:45", score: 16, unit: "次" },
];

function miniCurrentPark() {
  return miniState().parkWithoutTrail ? "社区体育公园" : miniParkName(activeTrail().project);
}

function miniParkHasTrail() {
  return !miniState().parkWithoutTrail && state.trail.trails.some((trail) => trail.project === activeTrail().project && trail.enabled);
}

function miniBaselineImage(file, className = "") {
  return `<img class="${className}" src="./mini-assets/${file}" alt="">`;
}

function miniRunsAtPark() {
  return miniState().signedIn && !miniState().parkWithoutTrail ? demoWorkoutRecords().filter((item) => item.project === activeTrail().project) : [];
}

function miniBaselineHome() {
  const ui = miniState();
  const runs = miniRunsAtPark();
  const total = miniTotal(runs);
  const today = miniTotal(runs.filter((item) => item.date === demoDate()));
  const metrics = [
    ["今日运动", 1, 12 + today.duration, 36 + today.energy],
    ["累计运动", 2, 82 + total.duration, 212 + total.energy],
  ];
  const cards = (items) => `<div class="mini-base-summary">${items.map(([label, icon, minutes, energy]) => `<article class="mini-base-metric"><h3 class="mini-metric-label">${miniBaselineImage(`icon-index-${icon}.svg`)}${label}</h3><div class="mini-metric-value"><strong>${ui.signedIn ? Number(minutes.toFixed(1)) : 0}</strong><small>分钟</small></div>${energy !== undefined ? `<small>共消耗 ${ui.signedIn ? Math.round(energy) : 0} 千卡</small>` : ""}</article>`).join("")}</div>`;
  const profilePage = ui.signedIn ? "profile" : "login";
  return `<div class="mini-baseline-home">
    <div class="mini-base-user"><button class="mini-user-info" type="button" data-action="mini-page" data-value="${profilePage}">${miniBaselineImage("defaultAvatar.png")}<span><strong>${ui.signedIn ? escapeDemo(state.trail.profile.name) : "请登录"}</strong><small>UID: ${ui.signedIn ? "10086" : "-"}</small></span></button><button type="button" class="mini-icon-button" data-action="mini-page" data-value="${profilePage}" aria-label="编辑个人资料">${miniBaselineImage("icon-edit.svg")}</button></div>
    <button type="button" class="mini-base-posture" data-action="mini-page" data-value="posture"><span><strong>体态检测报告 ›</strong><small>查看您的体态分析结果</small></span>${miniBaselineImage("home_posture.png")}</button>
    ${cards(metrics)}
    ${miniParkHasTrail() ? `<button type="button" class="mini-trail-entry" data-action="mini-trail-open">${miniBaselineImage("icon-index-3.svg")}<span><strong>智慧步道</strong><small>${escapeDemo(miniCurrentPark())} · 查看跑步数据与排行</small></span><span aria-hidden="true">›</span></button>` : ""}
    ${total.distance ? miniRunTrend(runs, total.distance) : ""}
    ${cards([["体能训练", 4, 25], ["休闲锻炼", 5, 18]])}
  </div>`;
}

function miniRunTrend(runs, distance) {
  const today = new Date(`${demoDate()}T12:00:00`);
  const offset = (today.getDay() + 6) % 7;
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = demoDate(index - offset);
    return { date, meters: miniTotal(runs.filter((item) => item.date === date)).distance };
  });
  const maxMeters = Math.max(1, ...days.map((day) => day.meters));
  const chosen = miniState().chartDay;
  const series = days.map((day, index) => `<button type="button" class="mini-run-day" data-action="mini-chart-day" data-value="${index}" aria-pressed="${chosen === index}" aria-label="${day.date} ${miniKilometers(day.meters)} 公里"><span class="mini-run-column">${day.meters ? `<span class="mini-run-bar" style="height:${Math.max(16, (day.meters / maxMeters) * 100)}%"></span>` : ""}</span><span>${day.date.slice(5).replace("-", "/")}</span></button>`).join("");
  const selectedDay = days[chosen];
  return `<section class="mini-base-run"><div class="mini-card-head"><h3>${miniBaselineImage("icon-index-3.svg")}累计跑步</h3><b>${miniKilometers(distance)} <small>公里</small></b></div><p class="mini-copy">最近一周</p><div class="mini-run-chart">${series}</div><p class="mini-run-tooltip" aria-live="polite">${selectedDay ? `${selectedDay.date} · ${miniKilometers(selectedDay.meters)} 公里` : ""}</p></section>`;
}

function miniBaselineRecords() {
  if (!miniState().signedIn) return '<div class="mini-empty"><strong>暂无运动记录</strong><button type="button" class="mini-button" data-action="mini-page" data-value="login">去登录</button></div>';
  const rows = miniStandardRecords.map(({ offset, ...row }) => ({ ...row, date: demoDate(offset) }));
  rows.push(...miniRunsAtPark().map((record) => ({ date: record.date, name: "智慧步道跑步", time: record.place, score: miniKilometers(record.distance), unit: "公里", id: record.id })));
  const dates = [...new Set(rows.map((row) => row.date))].sort().reverse();
  return dates.map((date) => `<section class="mini-base-record-group"><h3>${escapeDemo(date)}</h3>${rows.filter((row) => row.date === date).map((row) => {
    const content = `<span><strong>${escapeDemo(row.name)}</strong><small>${escapeDemo(row.time)}</small></span><b>${escapeDemo(row.score)} <small>${row.unit}${row.id ? " ›" : ""}</small></b>`;
    return row.id ? `<button type="button" class="mini-base-record-row" data-action="mini-record" data-value="${escapeDemo(row.id)}">${content}</button>` : `<div class="mini-base-record-row">${content}</div>`;
  }).join("")}</section>`).join("");
}

function miniParkSheet() {
  if (!miniState().parkSheet) return "";
  const groups = [...Object.entries(state.trail.projects), ["no-trail", "社区体育公园"]];
  const current = miniState().parkWithoutTrail ? "no-trail" : activeTrail().project;
  return `<div class="mini-park-overlay"><button type="button" class="mini-park-backdrop" data-action="mini-park-close" aria-label="关闭公园选择"></button><section class="mini-park-sheet" role="dialog" aria-modal="true" aria-label="选择公园"><h3>选择公园</h3>${groups.map(([id, label]) => `<button type="button" data-action="mini-park-select" data-value="${id}" aria-pressed="${id === current}">${escapeDemo(label)}${id === current ? '<span aria-hidden="true"> ✓</span>' : ""}</button>`).join("")}<button type="button" data-action="mini-park-close">取消</button></section></div>`;
}

function miniBaselineLogin() {
  return `<section class="mini-card"><h2 tabindex="-1">微信登录</h2><p class="mini-copy">使用跃享运动账号查询自己的运动数据。</p><button type="button" class="mini-button" data-action="mini-login">模拟微信登录</button></section>`;
}

function miniBaselinePosture() {
  return '<div class="mini-empty"><strong>暂无体态检测报告</strong><p>在全民健身机完成体态检测后，可在这里查看报告。</p></div>';
}

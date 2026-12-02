"use strict";

const screen = document.querySelector("#screen");
const phone = document.querySelector("#phone");
const modal = document.querySelector("#modal");
const frame = document.querySelector("#frame");
const retestLogin = document.querySelector("#retest-login");
const loginResultTool = document.querySelector("#login-result-tool");
const phoneButton = document.querySelector("#phone-view");
const kioskButton = document.querySelector("#kiosk-view");

const SELF_GUIDED_STOP_SCORE = 8;
const LESSON_DURATION = 240;
const DEMO_MEMBER_ID = "demo-member";
const DEMO_OTHER_MEMBER_ID = "demo-other-member";
const urgentItems = [
  "严重事故或跌落后开始背痛，或同时胸痛",
  "两条腿新出现疼痛、麻木或无力",
  "会阴或肛周新出现麻木",
  "新出现排尿困难，或控制不住大小便"
];
const soonItems = [
  "疼痛突然变得很厉害，或很快加重",
  "伴随发热、发冷或明显不舒服"
];
const reviewItems = [
  "疼痛从腰背延伸到腿，或腿新出现麻木",
  "近期受伤或做过手术，或者医生限制过运动",
  "经常在夜里痛或休息时也痛，或体重无故下降",
  "有肿瘤病史，或有骨质疏松且近期跌倒或新出现疼痛"
];
const symptoms = [
  {id:"soon", title:"近期有明显变化", items:soonItems},
  {id:"health", title:"需要先咨询专业人员", items:reviewItems}
];
const resultLabels = {
  seated: "建议先咨询康复专业人员",
  refer: "请先咨询专业人员"
};
const seatedResultReason = "你反馈日常活动明显费力。请先咨询康复专业人员，了解适合自己的活动。";
const trainingLabels = {
  complete: "本次跟练已完成",
  early: "本次跟练提前结束"
};
const comfortCourse = [
  [0, "坐稳，准备开始", "双脚踩实，放松肩膀。按你自己的速度。", "rest"],
  [30, "坐姿小幅活动", "骨盆轻轻向前、回中，再向后、回中。自然呼吸。", "tilt"],
  [75, "坐姿交替轻抬脚", "一只脚轻轻离地，再踩稳换另一边。", "march"],
  [115, "从椅子起身", "能独立站稳、无需搀扶时，慢慢站起再坐回。无法安全完成时，请坐稳休息。", "stand"],
  [165, "扶稳后轻轻提踵", "仅在能独立站稳时练习，双手扶在稳固支撑上。无法安全完成时，请坐稳休息。", "heel"],
  [210, "坐下休息", "坐稳，自然呼吸，留意现在的感受。", "rest"]
];
const upperBackCourse = [
  [0, "坐稳，放松肩膀", "双脚踩实，双手搭在大腿上，自然呼吸。", "upperRest"],
  [35, "肩膀轻轻向后绕", "两肩缓慢向后绕小圈，然后放下。保持头部朝前。", "shoulderRoll"],
  [90, "肩胛骨轻轻向后靠拢", "手臂自然下垂，肩胛骨轻轻向后靠拢，再放松。", "shoulderBlade"],
  [145, "坐姿上背小幅转动", "坐稳后，上背轻轻转向一侧，回到正中，再换一侧。", "upperTurn"],
  [210, "坐稳休息", "双手搭回大腿，放松肩膀，留意现在的感受。", "upperRest"]
];
const lowerStandingCourse = [
  [0, "双脚站稳", "面向屏幕，双脚踩实地面，身体放松。", "standingRest"],
  [35, "站姿骨盆轻收", "双脚留在原地，骨盆轻轻向后卷一点，再回到自然站姿。", "standingTilt"],
  [120, "站姿小幅侧屈", "双脚踩稳，一只手沿同侧大腿轻轻下滑，回正后换边。", "standingSideBend"],
  [210, "站稳放松", "回到中间，自然呼吸。留意现在的感受。", "standingRest"]
];
const upperStandingCourse = [
  [0, "双脚站稳，放松肩膀", "面向屏幕，双脚踩实，手臂自然下垂。", "standingRest"],
  [35, "肩膀轻轻向后绕", "两肩慢慢向后绕小圈，然后放松。头部保持朝前。", "standingShoulderRoll"],
  [90, "肩胛骨轻轻靠拢", "手臂自然下垂，肩胛骨轻轻向后靠拢，再放松。", "standingShoulderBlade"],
  [145, "站姿上背小幅转动", "双脚保持原位，眼睛看向前方，上背轻轻转向一侧，回到中间再换边。", "standingUpperTurn"],
  [210, "站稳放松", "回到中间，放松肩膀，自然呼吸。", "standingRest"]
];
const courses = {
  lowerLong: {
    chair: {title:"舒缓入门", posture:"坐站结合", cover:"tilt", segments:comfortCourse,
      description:"从轻柔坐姿活动开始，再练习起身和扶稳提踵。"},
    standing: {title:"下腰背舒缓（站姿）", posture:"全程站姿", cover:"standingTilt", segments:lowerStandingCourse,
      description:"双脚留在原地，跟随示范小幅活动骨盆和下腰背。"}
  },
  upper: {
    chair: {title:"上背舒缓", posture:"全程坐姿", cover:"shoulderBlade", segments:upperBackCourse,
      description:"坐着活动肩部和上背，按舒服的幅度练。"},
    standing: {title:"上背舒缓（站姿）", posture:"全程站姿", cover:"standingShoulderBlade", segments:upperStandingCourse,
      description:"站稳后轻柔活动肩部和上背，双脚保持在原地。"}
  }
};
const upperCourseModes = {chair:["chair"], standing:["standing"], both:["chair","standing"]};
const painArea = scope => scope==="upper" ? "上背" : "腰背";
const ratingValue = value => value==null ? "未记录" : `${value}/10`;
const modesFor = report => report.scope==="upper" ? (upperCourseModes[report.upperClearance] ?? []) : ["chair","standing"];
const courseFor = report => courses[report.scope]?.[report.courseMode ?? "chair"];
function blankSession(){
  return {page:"home", history:[], answers:{}, assessmentId:null, report:null, scenario:null, sessionLesson:null};
}
let session = blankSession();
let memberId = null;
let loginMethod = null;
let loginTrigger = null;
const memberRecords = new Map();
const guestRecords = new Map();
let nextReportId = 0;
let surface = "kiosk";
let speed = 12;
let animationId = 0;
let liveLessonTimer = 0;

const button = (label, action, kind="primary", other="") =>
  `<button type="button" class="${kind}" data-action="${action}" ${other}>${label}</button>`;
const choice = (label, value, isSelected=false) =>
  button(label, "answer", "choice" + (isSelected ? " chosen" : ""), `data-value="${value}" aria-label="${label}"`);
const header = (label, canBack=true) =>
  `<header class="screen-top">${canBack ? button("‹ 返回","back","") : "<span></span>"}<span>${label}</span>${button("首页","home","")}</header>`;
const track = (percent) =>
  `<div class="track" role="progressbar" aria-label="测评进度" aria-valuenow="${percent}"><i style="width:${percent}%"></i></div>`;
const art = (pose, animate=false) =>
  `<div class="lesson-art"><canvas width="480" height="246" data-pose="${pose}" data-animate="${animate}" role="img" aria-label="动作示意"></canvas><span class="art-label">动作示意</span></div>`;
const options = (items, key) =>
  `<div class="options">${items.map(([value,label])=>choice(label,value,session.answers[key]===value)).join("")}</div>`;
function score(key, left, right) {
  const previous = matchingPrevious();
  const buttons = Array.from({length:11}, (_, value) => {
    const history = previous?.[key] === value ? '<span class="score-history">上次</span>' : "";
    return button(`<span>${value}</span>${history}`,"score","",`data-key="${key}" data-value="${value}" aria-pressed="${session.answers[key]===value}"`);
  }).join("");
  const reference = `<div class="score-reference" role="status" aria-atomic="true" data-score-reference="${key}">${scoreReferenceText(key, session.answers[key])}</div>`;
  return `<div class="score" role="group" aria-label="选择零到十分">${buttons}</div><div class="scale-ends"><span>0 · ${left}</span><span>10 · ${right}</span></div>${reference}`;
}

function panel(title, main, actions="", canBack=true){
  return header(title,canBack) + `<div class="screen-body" tabindex="-1">${main}</div>` + (actions ? `<footer class="screen-bottom">${actions}</footer>` : "");
}
function showDialog(title, text, actions, body=""){
  modal.innerHTML = `<h2 id="modal-title">${title}</h2><p>${text}</p>${body}<div class="actions">${actions}</div>`;
  if (!modal.open) modal.showModal();
}
function setPage(page){
  session.history.push(session.page);
  session.page = page;
  paint();
}
function matchingPrevious(){
  return sameAreaHistory().at(-1) ?? null;
}
function sameAreaHistory(){
  return assessmentHistory(session.answers.scope).filter(record=>record.id!==session.assessmentId);
}
function selectScope(scope){
  if (session.answers.scope !== scope) {
    for (const key of ["pain","difficulty","impact","upperClearance"]) {
      delete session.answers[key];
    }
  }
  session.answers.scope = scope;
  if (scope==="upper") {
    paint(false);
    return screen.querySelector("#upper-ready")?.focus();
  }
  if (scope==="lowerLong") return openRatings();
  if (scope==="lowerShort") return setReport("refer","下腰背自助跟练适用于腰带附近持续或反复 3 个月及以上的不适。请先咨询专业人员。");
  return setReport("refer","请先向专业人员确认不适的部位、持续时间和适合的活动。");
}
function openRatings(){
  const previous = matchingPrevious();
  session.answers.pain ??= previous?.pain;
  session.answers.difficulty ??= previous?.difficulty;
  setPage("ratings");
}
function continueAfterRatings(){
  if (!ratingsReady()) return;
  const {pain, difficulty} = session.answers;
  const concerns = [];
  if (pain>=SELF_GUIDED_STOP_SCORE) concerns.push(`现在${painArea(session.answers.scope)}很不舒服`);
  if (difficulty>=SELF_GUIDED_STOP_SCORE) concerns.push("过去 7 天做日常活动很费力");
  if (concerns.length) {
    return setReport("refer",`你反馈${concerns.join("，")}。今天先暂停自助跟练。`);
  }
  if (session.answers.impact==="help") return setReport("refer","日常活动需要协助时，请先让专业人员评估适合的活动。");
  if (session.answers.impact==="seated") {
    return setReport("seated",session.answers.scope==="upper"
      ? "上背不适已明显影响日常活动。请先咨询专业人员，再决定适合的活动。"
      : seatedResultReason);
  }
  setReport("light","","course");
}
function startOver(){
  if (modal.open) modal.close();
  closeRetestLogin();
  session = blankSession();
  guestRecords.clear();
  surface = "kiosk";
  phone.replaceChildren();
  paint();
}
function setReport(kind, reason, page="report"){
  const fromRatings = session.page==="ratings";
  const earlySafety = session.page==="screening";
  const early = earlySafety || session.page==="scope";
  const {difficulty, pain} = early ? {} : session.answers;
  const scope = earlySafety ? null : session.answers.scope;
  const previousReport = matchingPrevious();
  const previous = previousReport && difficulty != null && pain != null
    ? {pain:previousReport.pain, difficulty:previousReport.difficulty, dateLabel:previousReport.dateLabel}
    : null;
  const dateLabel = new Intl.DateTimeFormat("zh-CN", {month:"long",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:false,timeZone:"Asia/Shanghai"}).format(new Date());
  const id = fromRatings ? (session.assessmentId ??= ++nextReportId) : ++nextReportId;
  const upperClearance = session.answers.upperClearance;
  session.report = {id, ownerId:memberId, dateLabel, kind, reason, scope, difficulty:difficulty ?? null, pain:pain ?? null, previous, training:null, upperClearance};
  if (page==="course") session.report.courseMode = modesFor(session.report)[0];
  if (fromRatings) saveState(session.report);
  phone.replaceChildren();
  setPage(page);
}
function canSaveReport(report){
  return report?.training==="complete";
}
function saveReport(report){
  if (!canSaveReport(report)) return;
  report.ownerId ??= DEMO_MEMBER_ID;
  saveState(report);
}
function saveState({id, ownerId, dateLabel, scope, difficulty, pain}){
  const records = ownerId ? memberRecords : guestRecords;
  records.set(id, {id, ownerId, dateLabel, scope, difficulty, pain});
}
function assessmentHistory(scope){
  const records = memberId ? memberRecords : guestRecords;
  return Array.from(records.values()).filter(record =>
    record.ownerId===memberId && (!scope || record.scope===scope)).sort((a,b)=>a.id-b.id);
}
function latestRecord(){
  return assessmentHistory().at(-1);
}
function showAssessmentEntry(page, current=null){
  const history = ["hub","intro","returning"].includes(session.page) ? [...session.history] : ["home"];
  if (modal.open) modal.close();
  closeRetestLogin();
  session = {...blankSession(), page, history, report:current};
  surface = "kiosk";
  phone.replaceChildren();
  paint();
}
function enterAssessment(current=null){
  showAssessmentEntry(latestRecord()?"returning":"intro",current);
}
function openRetest(){
  if (memberId) return enterAssessment();
  showRetestLogin("methods");
}
function showRetestLogin(step){
  loginMethod = step==="wechat" || step==="face" ? step : null;
  const screens = {
    methods:{title:"登录后复测",detail:"登录后查看自己的测评记录。",actions:
      button("微信扫码登录","wechatLogin") + button("人脸识别登录","faceLogin","secondary")},
    wechat:{title:"使用微信扫一扫登录",detail:"请用微信扫描二维码。",body:'<div class="qr-placeholder">微信扫一扫</div>',
      actions:button("选择其他方式","loginMethods","secondary")},
    face:{title:"人脸识别登录",detail:"请面向屏幕，按提示完成识别。",
      actions:button("选择其他方式","loginMethods","secondary")},
    failed:{title:"登录未完成",detail:"暂时无法登录，可以重试或返回测评。",actions:
      button("重新登录","loginMethods")}
  };
  const {title,detail,body="",actions} = screens[step];
  retestLogin.innerHTML = `<h2 id="login-title">${title}</h2><p>${detail}</p>${body}<div class="actions">${actions}${button("取消","cancelLogin","ordinary")}</div>`;
  if (!retestLogin.open) {
    loginTrigger = document.activeElement;
    frame.classList.add("login-open");
    screen.inert = true;
    phone.inert = true;
    retestLogin.show();
  }
  loginResultTool.hidden = !loginMethod;
  retestLogin.querySelector("button")?.focus();
}
function closeRetestLogin(restoreFocus=false){
  if (retestLogin.open) retestLogin.close();
  loginMethod = null;
  frame.classList.remove("login-open");
  screen.inert = false;
  phone.inert = false;
  loginResultTool.hidden = true;
  if (restoreFocus && loginTrigger?.isConnected) loginTrigger.focus();
  loginTrigger = null;
}
function finishLogin(){
  if (!loginMethod) return;
  guestRecords.clear();
  memberId = DEMO_MEMBER_ID;
  const previous = latestRecord();
  enterAssessment();
  if (!previous) {
    showDialog("还没有测评记录","完成首次状态记录后，下次复测就可以查看对照。",
      button("开始首次测评","startFirst") + button("返回","close","secondary"));
  }
}
function clearPreviousReport(){
  session.report = null;
  session.sessionLesson = null;
  phone.replaceChildren();
}
function goBack(){
  if (session.page==="lesson") return requestStop();
  const previous = session.history.pop();
  if (!previous) return startOver();
  if (session.page==="report" || session.page==="course") clearPreviousReport();
  session.page = previous;
  paint();
}

function home(){
  return `<img class="home-art" alt="全民健身机设备首页" src="设备首页_参考.png"><button type="button" class="home-senior" data-action="senior" aria-label="康乐银发"></button><button type="button" class="home-link" data-action="hub"><span>运动测评</span><span aria-hidden="true">›</span></button>`;
}
function assessmentTabs(active){
  return `<nav class="assessment-tabs" aria-label="选择测评项目">
    ${button("体态检测","showPosture","assessment-tab",`aria-pressed="${active==="posture"}"`)}
    ${button("腰背痛测评与康复","enterAssessment","assessment-tab",`aria-pressed="${active==="back"}"`)}
  </nav>`;
}
function hub(){
  return panel("运动测评",`${assessmentTabs("posture")}
    <article class="assessment-overview">
      <section class="assessment-hero posture-hero">
        <img src="体态检测_人体主视觉.png" alt="">
        <div class="posture-hero-copy">
          <h2>AI 智能体态检测</h2>
          <dl>
            <div><dt>无接触扫描</dt><dd>正面与侧面检测</dd></div>
            <div><dt><b>7</b> 大力线检测</dt><dd>了解当前站立体态</dd></div>
          </dl>
        </div>
      </section>
      <section class="assessment-flow">
        <h3>流程介绍</h3>
        <div class="assessment-flow-summary">正面站位 → 侧面扫描 → 查看报告</div>
      </section>
      <div class="assessment-result-notes">
        <div><strong>体态健康评分</strong><span>查看各项体态结果</span></div>
        <div><strong>个性化改善建议</strong><span>了解适合的改善方向</span></div>
      </div>
    </article>`,
    button("开始检测","posture","primary posture-start"));
}
function chairSetupCard(){
  return `<details class="chair-setup-card">
    <summary>查看椅子摆放示范</summary>
    <div class="chair-video-cover">
      <canvas width="480" height="246" data-pose="chairSetup" role="img" aria-label="椅子摆在屏幕正前方，坐下后面向屏幕"></canvas>
      <span class="chair-video-caption">椅子摆放示范</span>
    </div>
    <p><strong>选一把稳固、无轮的椅子</strong>，坐下时双脚能踩实地面。</p>
    <p><strong>放在屏幕正前方</strong>，坐下时面向屏幕，周围留出起身空间。</p>
  </details>`;
}
const assessmentSources = [
  {
    image:"腰背资料-中国指南.png",
    height:958,
    label:"《中国慢性腰背痛诊疗指南（2024版）》",
    originalTitle:"中国慢性腰背痛诊疗指南（2024版）",
    summary:"外伤后出现背痛、下肢新发无力或排尿排便异常等情况，需要就医评估。疼痛可用数字评分（NRS）记录。活动受限可用 ODI、RMDQ 等功能量表评估。运动康复可纳入整体方案，由专业人员结合疼痛和活动能力安排适合的运动。"
  },
  {
    image:"腰背资料-WHO.png",
    height:904,
    label:"WHO 慢性原发性腰痛指南",
    originalTitle:"WHO guideline for non-surgical management of chronic primary low back pain in adults in primary and community care settings",
    summary:"适用人群：成人慢性原发性下腰痛，包括老年人。疼痛持续或反复超过 3 个月，且无其他疾病或病况可以解释。结构化运动可作为整体照护的一部分，属于有条件推荐。由专业人员评估，结合身体能力、生活情况和偏好安排。"
  },
  {
    image:"腰背资料-NHS.png",
    height:1012,
    label:"NHS 背痛就医提示",
    originalTitle:"Back pain",
    summary:"立即就医：背痛伴胸痛、双腿疼痛或麻木无力、会阴或肛周麻木、排尿排便异常，或严重事故后开始背痛。尽快就医：疼痛突然变得剧烈或迅速加重，或伴发热、发冷、全身不适。肩胛骨之间疼痛、影响日常活动或数周未好转时，咨询医生。活动中疼痛加重时，先停止。"
  },
  {
    image:"腰背资料-CUH.png",
    height:850,
    label:"剑桥大学医院胸椎活动资料",
    originalTitle:"Thoracic spine exercises",
    summary:"胸椎位于脊柱中段。这份资料聚焦这一段的活动。原文有坐姿上背弯曲、伸展和向两侧转动等动作示例。按照物理治疗师指导练习。动作引起疼痛时，咨询物理治疗师或医生。"
  }
];
function intro(){
  return panel("运动测评",`${assessmentTabs("back")}
    <article class="assessment-overview back-overview">
      <section class="assessment-hero back-hero">
        <canvas width="164" height="216" data-pose="backOverview" aria-hidden="true"></canvas>
        <h2>腰背痛测评与康复</h2>
        <dl>
          <div><dt>3步完成简单测评和记录</dt><dd>记录不适程度及对日常活动的影响</dd></div>
          <div><dt>3分钟学会日常康复训练动作</dt><dd>无论站着或者坐着，都能完成康复动作学习</dd></div>
        </dl>
      </section>
      <section class="assessment-flow">
        <h3>流程介绍</h3>
        <div class="assessment-video-placeholder" role="img" aria-label="腰背痛测评流程视频示意"><span aria-hidden="true"></span></div>
      </section>
      <div class="assessment-result-notes">
        <div><strong>AI 跟练</strong><span>可选有椅或站姿课程</span></div>
        <div><strong>复测对照</strong><span>对照首次和上次状态</span></div>
      </div>
    </article>
    <details class="source-card assessment-sources">
      <summary>了解测评依据</summary>
      ${assessmentSources.map(({image,height,label,originalTitle,summary})=>`<figure class="assessment-source">
        <img src="${image}" width="880" height="${height}" alt="${label}。 ${summary}" loading="lazy">
        <figcaption>原文 · ${originalTitle}</figcaption>
      </figure>`).join("")}
    </details>`,
    button("开始测评","screening") + (!memberId ? button("复测","retest","secondary") : ""));
}

function returning(){
  const current = session.report;
  const completed = canSaveReport(current);
  const last = current ?? latestRecord();
  return panel("运动测评",`${assessmentTabs("back")}<h2>腰背痛测评与康复</h2>
    ${completed ? `<div class="tile"><strong>本次跟练已完成</strong>${courseFor(last).title} · ${last.dateLabel}</div>` : ""}
    <h3>${current?"本次记录":"上次记录"}</h3><p class="caption">${last.dateLabel} · ${last.scope==="upper"?"上背":"下腰背"}</p>
    <div class="metrics">
      <div>当时的不适<strong>${ratingValue(last.pain)}</strong></div>
      <div>过去 7 天的活动困难<strong>${ratingValue(last.difficulty)}</strong></div>
    </div><p>站着或坐着都可以。先确认安全情况，再记录今天的感受。</p>`,
    button("开始复测","screening") + (completed ? button("扫码保存到手机","save","secondary") : ""));
}
function screening(){
  return panel("腰背痛测评与康复", `${track(25)}<div class="overline">第 1 步 · 初筛</div><h2>你有以下情况吗？</h2>
    <p class="caption">有哪类情况就点哪类。如果符合多组，选最靠上的一组。</p>
    ${symptoms.map(({id,title,items})=>`<section class="screening-group">
      <div class="screening-group-head"><h3>${title}</h3>
        ${button("有这类情况","safetyConcern","secondary",`data-value="${id}" aria-label="有这类情况，${title}"`)}
      </div><ul>${items.map(item=>`<li>${item}</li>`).join("")}</ul>
    </section>`).join("")}
    <details class="source-card">
      <summary>紧急就医提示</summary>
      <p>如果有以下情况，请立即就医，停止测评和跟练。</p>
      <ul class="bullets">${urgentItems.map(item=>`<li>${item}</li>`).join("")}</ul>
    </details>`,
    button("以上都没有","screeningClear") + button("不确定","safetyConcern","secondary",'data-value="unsure"'));
}
function screeningConcern(value){
  if (value==="soon") return setReport("refer","你反馈了近期明显的变化。请尽快就医，再决定是否开始锻炼。");
  if (value==="health") return setReport("refer","请让专业人员了解你的情况，再选择适合的活动。");
  if (value==="unsure") return setReport("refer","请先咨询医疗专业人员。若出现胸痛、双腿新发麻木或无力、排尿排便异常等紧急症状，请立即就医。");
}
function profile(){
  return panel("腰背痛测评与康复", `${track(50)}<div class="overline">第 1 步 · 初筛</div><h2>哪里不舒服？</h2>
    <p class="caption">选出最符合你现在情况的一项。</p>
    ${options([
      ["lowerLong","下腰背（腰带附近）· 反复或持续至少 3 个月"],
      ["lowerShort","下腰背（腰带附近）· 还不到 3 个月"],
      ["upper","上背（两侧肩胛骨之间）"],
      ["other","其他部位、多处不适，或说不清"]
    ],"scope")}
    ${session.answers.scope==="upper" ? `<section class="tile" id="upper-ready" tabindex="-1">
      <h3>专业人员同意你怎么练？</h3>
      <p>如果医生或康复专业人员已评估你的上背不适，且症状没有变化，请选择他们同意的活动姿势。</p>
      <div class="actions split">
        ${button("可做坐姿","confirmUpper","secondary",'data-value="chair"')}
        ${button("可做站姿","confirmUpper","secondary",'data-value="standing"')}
        ${button("两种都可以","confirmUpper","secondary",'data-value="both"')}
        ${button("未确认，或情况有变化","declineUpper","secondary")}
      </div>
    </section>`:""}`);
}
const impactOptions = [
  ["light","基本不影响，或只有一点影响"],
  ["seated","明显费力，但能独立完成"],
  ["help","需要别人帮助，或做不了"]
];
function historyScores(){
  const history = sameAreaHistory();
  if (!history.length) return "<p class=\"caption\">首次记录 · 请按现在的感受选分。</p>";
  const first = history[0];
  const last = history.at(-1);
  const rows = first===last ? [["首次 · 上次",last]] : [["首次",first],["上次",last]];
  return `<div class="status-history" aria-label="同部位历史记录">
    ${rows.map(([label,r])=>`<div><strong>${label}</strong><small>${r.dateLabel}</small><span>不适 ${ratingValue(r.pain)} · 活动困难 ${ratingValue(r.difficulty)}</span></div>`).join("")}
  </div><p class="caption">下方是本次记录，已带入上次分数，请按今天的感受确认或修改。</p>`;
}
function ratingsReady(){
  const {pain,difficulty,impact} = session.answers;
  return pain!=null && difficulty!=null && Boolean(impact);
}
function ratings(){
  const upper = session.answers.scope==="upper";
  return panel("腰背痛测评与康复", `${track(100)}<div class="overline">第 2 步 · 状态记录</div><h2>记录今天的感受</h2>
    ${historyScores()}
    <section class="rating-block"><h3>现在${painArea(session.answers.scope)}有多不舒服？</h3>${score("pain","不痛","能想象的最痛")}</section>
    <section class="rating-block"><h3>过去 7 天，做日常活动有多费力？</h3>
      <p class="caption">${upper?"例如穿衣、取物、做家务。":"例如起身、走路、做家务。"}</p>
      ${score("difficulty","不费力","做不了")}
    </section>
    <section class="rating-block"><h3>现在能独立完成这些日常活动吗？</h3>
      <div class="options" role="group" aria-label="日常活动影响">
        ${impactOptions.map(([value,label])=>button(label,"impact","choice"+(session.answers.impact===value?" chosen":""),`data-value="${value}" aria-pressed="${session.answers.impact===value}"`)).join("")}
      </div>
    </section>`, button("确认本次记录","reviewRatings","primary",`data-ratings-next ${ratingsReady()?"":"disabled"}`));
}
function courseDetail(){
  const r = session.report;
  const course = courseFor(r);
  const upper = r.scope==="upper";
  const standing = r.courseMode==="standing";
  const modes = modesFor(r);
  const modeOptions = modes.length>1 ? `<div class="course-modes" role="group" aria-label="选择跟练姿势">
    ${modes.map(mode=>button(mode==="standing"?"站着练":upper?"坐着练":"有椅跟练","changeCourse","secondary",
      `data-value="${mode}" aria-pressed="${r.courseMode===mode}"`)).join("")}
  </div>` : "";
  return panel("AI 跟练", `${modeOptions}<div class="course-cover">${art(course.cover)}</div>
    <h2>${course.title}</h2>
    <ul class="course-tags"><li>约 4 分钟</li><li>${course.posture}</li><li>${standing?"无需椅子":"需要稳固座椅"}</li></ul>
    <p>${course.description}</p>
    ${standing?'<p class="caption">课程演示 · 动作与时长待专业审核</p>':""}
    <div class="course-safety"><strong>练习提示</strong>
      <p>${standing?"能独立站稳、无需扶持时再开始。近期跌倒或自觉站不稳时，可只查看测评结果。":`用稳固、没有轮子的椅子，坐稳后双脚踩实地面。${upper?"":"近期有跌倒、站不稳或需要搀扶时，请保持坐姿。"}`}</p>
      <p>不适加重或出现新症状时，选择「结束跟练」。</p>
    </div>
    ${standing?"":chairSetupCard()}
    <h3>跟练内容</h3>
    <ol class="course-segments">${course.segments.map(([,title])=>`<li>${title}</li>`).join("")}</ol>`,
    button(standing?"能站稳，开始跟练":"开始跟练","start") +
    button(standing?"只看测评结果":"没有合适的椅子","assessmentOnly","secondary"));
}
function canStartLesson(){
  const r = session.report;
  return r?.kind==="light" && !r.training && modesFor(r).includes(r.courseMode);
}

function reportPage(){
  const r = session.report;
  const assessmentOnly = session.page==="assessmentOnly";
  const chairCourse = r.courseMode==="chair";
  const standingAvailable = assessmentOnly && chairCourse && modesFor(r).includes("standing");
  const scores = r.pain!=null || r.difficulty!=null ? `<div class="metrics">
    <div>现在的${painArea(r.scope)}不适<strong>${r.pain==null?"未测":r.pain+"/10"}</strong>${r.previous?.pain!=null?`上次 ${r.previous.pain}/10`:""}</div>
    <div>日常活动困难程度<strong>${r.difficulty==null?"未测":r.difficulty+"/10"}</strong>过去 7 天${r.previous?.difficulty!=null?` · 上次 ${r.previous.difficulty}/10`:""}</div>
  </div>` : "";
  const summary = assessmentOnly
    ? `<div class="result-block"><h2>测评已完成</h2><p>本次状态已记录，下次复测时可对照。${standingAvailable ? "能独立站稳时，可查看站姿课程。" : chairCourse ? "备好稳固椅子后，可返回课程详情。" : ""}</p></div>`
    : `<div class="result-block warn"><div class="overline">今日建议</div><h2>${resultLabels[r.kind]}</h2><p>${r.reason}</p></div>`;
  return panel("本次测评结果",`${summary}
    ${scores}${r.previous?`<p class="caption">上次记录于 ${r.previous.dateLabel}。两项分数都来自你自己的感受。</p>`:""}`,
    assessmentOnly ? (standingAvailable ? button("查看站姿课程","showStanding") : "") +
      button("返回腰背痛测评与康复","returnToAssessment","secondary") : "",
    assessmentOnly || !session.scenario);
}
function lessonResult(){
  const r = session.report;
  const complete = canSaveReport(r);
  const upper = r.scope==="upper";
  const nextPractice = upper || r.courseMode==="standing"
    ? "后续请按专业人员确认的安排练习。"
    : "状态稳定、练后不适没有加重时，建议每天跟练 1 次。";
  return panel("AI 跟练结算",`<section class="lesson-result">
    <div class="result-user"><span aria-hidden="true">${r.userName.slice(0,1)}</span><strong>${r.userName}</strong></div>
    <h2>${courseFor(r).title}</h2>
    <p class="caption">${upper?"上背跟练":"腰部舒缓跟练"} · ${trainingLabels[r.training]}</p>
    <div class="metrics">
      <div>跟练得分<strong>${r.lessonScore==null?"—":r.lessonScore+" 分"}</strong></div>
      <div>实际运动时长<strong>${timerText(r.lessonSeconds)}</strong></div>
    </div>
  </section>
  ${complete ? `<p class="lesson-advice">${nextPractice}</p>` : ""}`,
    button("返回腰背痛测评与康复","returnToAssessment") + (complete ? button("扫码保存到手机","save","secondary") : ""),false);
}
function timerText(value){
  return Math.floor(value / 60) + ":" + String(Math.floor(value % 60)).padStart(2,"0");
}
function training(){
  const lesson = session.sessionLesson;
  const course = courseFor(session.report);
  const segments = course.segments;
  const segment = segments[lesson.segment];
  return panel(course.title,`
    <div class="lesson-time"><span>第 ${lesson.segment+1} 段 / ${segments.length} 段</span><span id="lesson-time">${timerText(lesson.elapsed)} / ${timerText(LESSON_DURATION)}</span></div>
    <progress id="lesson-progress" class="lesson-progress" max="${LESSON_DURATION}" value="${lesson.elapsed}" aria-label="跟练进度"></progress>
    ${art(segment[3],true)}<h2>${segment[1]}</h2><p>${segment[2]}</p>
    <p class="caption">不适加重或出现新的不适时，选「结束跟练」。</p>`,`
    ${button("结束跟练","stop","danger")}`,false);
}
// Review order follows known version groups, then the reference card order within each group.
const gameProjects = {
  sandbag:{title:"接沙包", mark:"🐆", path:"sandbag.html", tone:"sandbag"},
  reaction:{title:"选择反应时", mark:"◉", path:"reaction.html", label:"国民体测", tone:"reaction"},
  fruit:{title:"水果达人", mark:"🍉", tone:"fruit"},
  duel:{title:"元气对决", mark:"⚡", tone:"duel"},
  pose:{title:"Pose 打卡", cover:"pose_icon.webp"},
  punches:{title:"拳脚快打", cover:"quanjiaokuaida_icon.webp"},
  words:{title:"单词大作战", cover:"word_icon.webp"},
  flags:{title:"国旗收藏家", cover:"guoqi_icon.webp"},
  tetris:{title:"俄罗斯方块", cover:"fangkuai_icon.webp"},
  rhythm:{title:"节奏跳跃", cover:"jiezoutiaoyue_icon.webp"},
  poems:{title:"诗词大会", cover:"shici_icon.webp"},
  order:{title:"顺序摸球", cover:"shunxumoqiu_icon.webp"},
  wooden:{title:"123 木头人", cover:"mutouren_icon.webp"},
  numbers:{title:"数字王国", cover:"shuziwangguo_icon.webp"},
  relay:{title:"飞毛腿作战", cover:"feimaotu_icon.webp"},
  rock:{title:"石头剪刀布", cover:"shitoujiandaobu_icon.webp"}
};
const gameCategories = {
  all:{label:"全部", projects:Object.keys(gameProjects)},
  hands:{label:"手眼灵敏", projects:["sandbag","reaction","fruit","order"]},
  body:{label:"全身协调", projects:["duel","pose","punches","rhythm","tetris","wooden","relay"]},
  culture:{label:"文体双修", projects:["words","flags","poems","numbers"]}
};
let gameCategory = "all";

function gameList(from){
  const heading = from==="senior" ? "h3" : "h2";
  const filters = Object.entries(gameCategories).map(([value,{label}])=>
    button(label,"gameCategory","game-category",`data-value="${value}" aria-pressed="${gameCategory===value}"`)
  ).join("");
  const query = new URLSearchParams({from,category:gameCategory});
  const cards = gameCategories[gameCategory].projects.map(id=>{
    const {title,cover,mark,path,label,tone} = gameProjects[id];
    const tag = path ? "a" : "div";
    const artwork = cover
      ? `<img class="game-cover" src="game-list-art/${cover}" alt="" loading="lazy">`
      : `<span class="game-mark" aria-hidden="true">${mark}</span>`;
    return `<li><${tag} class="game-tile${tone?" game-tile--"+tone:""}"${path?` href="${path}?${query}"`:""}>
      ${artwork}<strong>${title}</strong>${label?`<span class="game-label">${label}</span>`:""}
    </${tag}></li>`;
  }).join("");
  return `<section class="game-list" aria-labelledby="games-title">
    <div class="games-hero"><${heading} id="games-title">趣味运动</${heading}></div>
    <div class="game-categories" role="group" aria-label="趣味运动分类">${filters}</div>
    <ul class="game-grid">${cards}</ul>
  </section>`;
}
const pages = {
  home, hub, intro, returning,
  senior:()=>panel("全民健身机",`<h2>康乐银发</h2><div class="open-cards">
    <button type="button" class="open-card" data-action="hub"><span class="card-icon" aria-hidden="true">◎</span><span><strong>运动测评</strong><small>了解体态，看看今天适合怎么活动</small></span><span aria-hidden="true">›</span></button>
    </div>
    ${gameList("senior")}`),
  games:()=>panel("全民健身机",gameList("games")),
  posture:()=>panel("体态检测",`<h2>请站到检测框内</h2><p>正对屏幕，双脚站稳。站到指定位置后，按提示完成检测。</p>
    <div class="posture-position" aria-hidden="true"><img src="体态检测_人体主视觉.png" alt=""><i></i></div>`,
    button("返回介绍","back","secondary")),
  screening, scope:profile, ratings, course:courseDetail,
  report:reportPage, assessmentOnly:reportPage,
  lesson:training,
  lessonResult
};

function startLesson(){
  const userName = memberId===DEMO_MEMBER_ID ? "体验用户" : memberId ? "体验用户 B" : "游客";
  session.sessionLesson = {elapsed:0,segment:0,userName};
  session.report.courseTitle = courseFor(session.report).title;
  setPage("lesson");
}
function requestStop(){
  showDialog("结束这次跟练？","确认结束，或继续跟练。",
    button("结束跟练","confirmStop","danger") + button("继续跟练","close","secondary"));
}
function finishLesson(complete){
  const {elapsed,userName} = session.sessionLesson;
  session.sessionLesson = null;
  // 演示沿用现有整节训练达到课程时长 20% 才显示结算的规则。
  if (!complete && elapsed<Math.ceil(LESSON_DURATION * 0.2)) return goBackToCourse();
  const r = session.report;
  r.training = complete ? "complete" : "early";
  r.userName = userName;
  r.lessonSeconds = Math.floor(elapsed);
  r.lessonScore = complete ? 86 : null; // 示例成绩。正式设备读取 AI 课程结算得分。
  if (complete) {
    if (memberId) saveReport(r);
    else saveState(r);
  }
  setPage("lessonResult");
}
function goBackToCourse(){
  session.history.pop();
  session.page = "course";
  paint();
}
function allowPhone(){
  if (!canSaveReport(session.report)) return;
  surface = "phone";
  if (!phone.firstChild) {
    if (typeof window.createMobileReport==="function") phone.append(window.createMobileReport(session.report,{
      onSave:saveReport,
      onContinue:openRetest
    }));
    else phone.textContent = "报告暂时无法打开，请稍后重试。";
  }
  paint();
}

function scenario(name){
  startOver();
  session.scenario = name;
  if (name==="upper") {
    session.answers.scope = "upper";
    return setPage("scope");
  }
  const light = name==="light";
  session.answers = {scope:"lowerLong", difficulty:light?4:6, pain:light?3:5, impact:name};
  setReport(name,light?"":seatedResultReason,light?"course":"report");
}
function lessonTick(){
  const l = session.sessionLesson;
  if (modal.open) return;
  l.elapsed = Math.min(LESSON_DURATION,l.elapsed + speed/4);
  if (l.elapsed>=LESSON_DURATION) return finishLesson(true);
  const index = courseFor(session.report).segments.findLastIndex(item=>item[0]<=l.elapsed);
  if (l.segment!==index){
    l.segment = index;
    return paint(false);
  }
  document.querySelector("#lesson-time").textContent = `${timerText(l.elapsed)} / ${timerText(LESSON_DURATION)}`;
  document.querySelector("#lesson-progress").value = l.elapsed;
}

function phaseFor(page){
  if (surface==="phone") return "phone";
  if (["home","senior","games","hub","intro","returning","posture"].includes(page)) return "entry";
  if (["course","report","assessmentOnly"].includes(page)) return "result";
  if (["lesson","lessonResult"].includes(page)) return "lesson";
  return "questions";
}
function paint(focus=true){
  clearInterval(liveLessonTimer);
  cancelAnimationFrame(animationId);
  const { page, report } = session;
  const active = surface==="phone";
  screen.hidden = active;
  phone.hidden = !active;
  kioskButton.setAttribute("aria-pressed",!active);
  phoneButton.setAttribute("aria-pressed",active);
  phoneButton.disabled = !canSaveReport(report);
  document.querySelector("#pace-tool").hidden = active || page!=="lesson";
  document.querySelector("#posture-reference").hidden = active || !(page==="hub" || page==="posture");
  document.querySelector("#device-account").textContent = memberId ? "设备已登录" : "设备未登录";
  document.querySelector("#logout-sample").hidden = !memberId;
  document.querySelectorAll("[data-phase]").forEach(item=>item.classList.toggle("active",item.dataset.phase===phaseFor(page)));
  document.querySelectorAll("[data-scenario]").forEach(item=>item.setAttribute("aria-pressed",item.dataset.scenario===session.scenario));
  if (active) return;
  screen.classList.toggle("home",page==="home");
  const oldScroll = !focus ? screen.querySelector(".screen-body")?.scrollTop : 0;
  screen.innerHTML = pages[page]();
  if (focus) screen.querySelector(".screen-body")?.focus({preventScroll:true});
  else if (oldScroll) screen.querySelector(".screen-body").scrollTop = oldScroll;
  screen.querySelectorAll("canvas").forEach(drawSample);
  if (page==="lesson") liveLessonTimer = setInterval(lessonTick,250);
}

function beginScreening(){
  const fromEntry = ["intro","returning"].includes(session.page);
  clearPreviousReport();
  session.answers = {};
  session.assessmentId = null;
  if (!fromEntry) showAssessmentEntry(latestRecord()?"returning":"intro");
  setPage("screening");
}

function act(target){
  const {action,value,key} = target.dataset;
  switch(action){
    case "home":
      if (session.page==="lesson") return requestStop();
      return startOver();
    case "back": return goBack();
    case "gameCategory":
      if (!Object.hasOwn(gameCategories,value) || value===gameCategory) return;
      gameCategory = value;
      paint(false);
      screen.querySelector('.game-category[aria-pressed="true"]')?.focus({preventScroll:true});
      return;
    case "showPosture": if (session.page!=="hub") return showAssessmentEntry("hub"); return;
    case "enterAssessment": if (session.page==="hub") return enterAssessment(); return;
    case "retest": return openRetest();
    case "wechatLogin": return showRetestLogin("wechat");
    case "faceLogin": return showRetestLogin("face");
    case "loginMethods": return showRetestLogin("methods");
    case "cancelLogin": return closeRetestLogin(true);

    case "startFirst":
      modal.close();
      return beginScreening();
    case "screening": return beginScreening();
    case "screeningClear": return setPage("scope");
    case "safetyConcern": return screeningConcern(value);
    case "confirmUpper":
      if (session.page==="scope" && session.answers.scope==="upper" && Object.hasOwn(upperCourseModes,value)) {
        session.answers.upperClearance = value;
        return openRatings();
      }
      return;
    case "declineUpper": return setReport("refer","请先让医生或康复专业人员评估上背不适，并确认哪些动作适合现在的情况。");
    case "impact": {
      session.answers.impact = value;
      target.closest(".options").querySelectorAll("button").forEach(entry=>{
        entry.classList.toggle("chosen",entry===target);
        entry.setAttribute("aria-pressed",String(entry===target));
      });
      screen.querySelector("[data-ratings-next]").disabled = !ratingsReady();
      return;
    }
    case "answer": return selectScope(value);
    case "reviewRatings": return continueAfterRatings();
    case "score": {
      session.answers[key] = Number(value);
      target.closest(".score").querySelectorAll("button").forEach(entry =>
        entry.setAttribute("aria-pressed", String(entry === target))
      );
      const reference = screen.querySelector(`[data-score-reference="${key}"]`);
      if (reference) reference.textContent = scoreReferenceText(key, session.answers[key]);
      const next = screen.querySelector("[data-ratings-next]");
      if (next) next.disabled = !ratingsReady();
      return;
    }
    case "start":
      return session.page==="course" && canStartLesson() ? startLesson() : undefined;
    case "changeCourse":
      if (session.page!=="course" || !canStartLesson() || !modesFor(session.report).includes(value)) return;
      session.report.courseMode = value;
      paint(false);
      screen.querySelector('.course-modes [aria-pressed="true"]')?.focus({preventScroll:true});
      return;
    case "assessmentOnly":
      if (session.page !== "course" || !canStartLesson()) return;
      saveState(session.report);
      return setPage("assessmentOnly");
    case "showStanding":
      if (session.page!=="assessmentOnly" || !modesFor(session.report).includes("standing")) return;
      session.report.courseMode = "standing";
      return goBack();
    case "stop": return requestStop();
    case "confirmStop": modal.close(); return finishLesson(false);
    case "returnToAssessment": return enterAssessment(session.report);
    case "save":
      if (!canSaveReport(session.report)) return;
      return showDialog("保存本次测评","用微信扫一扫，即可保存本次测评结果。",
        button("查看手机报告","phone") + button("返回结果","close","secondary"),
        '<div class="qr-placeholder">微信扫一扫</div>');
    case "phone": modal.close(); return allowPhone();
    case "close": return modal.close();
    default: if (Object.hasOwn(pages,action)) return setPage(action);
  }
}

screen.addEventListener("click",event=>{
  const target = event.target.closest("[data-action]");
  if (target) act(target);
});
modal.addEventListener("click",event=>{
  const target = event.target.closest("[data-action]");
  if (target) act(target);
});
retestLogin.addEventListener("click",event=>{
  const target = event.target.closest("[data-action]");
  if (target) act(target);
});
retestLogin.addEventListener("keydown",event=>{
  if (event.key==="Escape") closeRetestLogin(true);
});
document.querySelector("#presets").addEventListener("click",event=>{
  const target = event.target.closest("[data-scenario]");
  if (target) scenario(target.dataset.scenario);
});
document.querySelector("#reset").addEventListener("click",startOver);
document.querySelector("#return-sample").addEventListener("click",()=>{
  guestRecords.clear();
  memberId = DEMO_MEMBER_ID;
  if (!latestRecord()) saveReport({
    id:0, ownerId:memberId, dateLabel:"11 月 9 日", kind:"light", scope:"lowerLong", pain:3, difficulty:4, training:"complete"
  });
  enterAssessment();
});
document.querySelector("#empty-account-sample").addEventListener("click",()=>{
  memberId = DEMO_OTHER_MEMBER_ID;
  startOver();
});
document.querySelector("#logout-sample").addEventListener("click",()=>{
  memberId = null;
  startOver();
});
document.querySelector("#login-success").addEventListener("click",finishLogin);
document.querySelector("#login-failure").addEventListener("click",()=>{
  if (loginMethod) showRetestLogin("failed");
});
phoneButton.addEventListener("click",allowPhone);
kioskButton.addEventListener("click",()=>{surface="kiosk";paint();});
document.querySelector("#speed").addEventListener("click",event=>{
  speed = speed===12 ? 1:12;
  event.currentTarget.textContent = speed===12?"演示加速 ×12":"正常速度 ×1";
  event.currentTarget.setAttribute("aria-pressed",speed===12);
});

function drawSample(canvas){
  const context = canvas.getContext("2d");
  if (!context) return;
  const pose = canvas.dataset.pose;
  const animated = canvas.dataset.animate==="true" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const starts = performance.now();
  function line(points,color,width){
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.strokeStyle=color;
    context.lineWidth=width;
    context.lineCap="round";
    context.lineJoin="round";
    context.stroke();
  }
  function dot(x,y,r,color){
    context.beginPath();
    context.arc(x,y,r,0,Math.PI*2);
    context.fillStyle=color;
    context.fill();
  }
  function draw(now){
    context.clearRect(0,0,480,246);
    if (pose==="chairSetup"){
      line([[52,195],[427,195]],"#aacbc4",2);
      line([[117,190],[125,134],[183,134],[189,190]],"#335756",8);
      line([[125,134],[115,75]],"#335756",8);
      line([[114,71],[115,101]],"#116f65",16);
      line([[125,132],[186,132]],"#116f65",13);
      line([[216,122],[284,122]],"#25877a",5);
      line([[274,112],[284,122],[274,132]],"#25877a",5);
      context.fillStyle="#244653";
      context.fillRect(319,41,64,119);
      context.fillStyle="#4ca69e";
      context.fillRect(326,49,50,94);
      line([[351,163],[351,190]],"#244653",10);
      line([[323,192],[380,192]],"#244653",7);
      context.font = "600 18px sans-serif";
      context.fillStyle="#285753";
      context.textAlign="center";
      context.fillText("面向屏幕",250,102);
      context.fillText("椅子",150,221);
      context.fillText("屏幕",351,221);
      return;
    }
    if (pose==="backOverview"){
      const halo = context.createRadialGradient(82,102,16,82,102,82);
      halo.addColorStop(0,"#62d4ff55");
      halo.addColorStop(1,"#62d4ff00");
      context.fillStyle=halo;
      context.fillRect(0,0,164,200);

      const body = context.createLinearGradient(48,0,116,0);
      body.addColorStop(0,"#65a7db");
      body.addColorStop(.48,"#d8edff");
      body.addColorStop(1,"#639ed5");
      dot(82,27,15,body);
      line([[82,32],[82,58]],body,17);
      line([[55,58],[44,89],[39,119]],body,13);
      line([[109,58],[120,89],[125,119]],body,13);
      line([[68,125],[65,161],[63,196],[60,201]],body,14);
      line([[96,125],[99,161],[101,196],[104,201]],body,14);
      context.fillStyle=body;
      context.beginPath();
      context.moveTo(82,45);
      context.bezierCurveTo(67,45,51,49,52,61);
      context.bezierCurveTo(54,80,63,90,61,113);
      context.bezierCurveTo(59,136,105,136,103,113);
      context.bezierCurveTo(101,90,110,80,112,61);
      context.bezierCurveTo(113,49,97,45,82,45);
      context.fill();

      line([[65,70],[99,70]],"#58d7ef",16);
      line([[68,105],[96,105]],"#78e9ca",15);
      line([[82,51],[82,121]],"#ffffff9c",2);
      return;
    }
    context.fillStyle="#74918744";
    context.beginPath();
    context.ellipse(246,215,123,12,0,0,Math.PI*2);
    context.fill();
    const motion = animated ? (1-Math.cos((now-starts)/680))/2 : .15;
    if (pose==="standingTilt"){
      const hip = [239 + motion*7,132];
      line([[hip[0]-8,132],[228,168],[225,205],[238,209]],"#243b49",12);
      line([hip,[250,170],[250,205],[267,209]],"#2c4b5d",12);
      line([hip,[237,78]],"#168071",33);
      line([[237,77],[249,104],[hip[0]+10,125]],"#b06e54",8);
      line([[hip[0]-11,128+motion*5],[hip[0]+10,128-motion*5]],"#c0ebe2",4);
      dot(239,48,16,"#c99175");
      dot(236,42,13,"#465049");
      if (animated) animationId = requestAnimationFrame(draw);
      return;
    }
    if (pose.startsWith("standing")){
      const cycle = animated ? Math.sin((now-starts)/790) : .45;
      const bend = pose==="standingSideBend" ? 15*cycle : 0;
      const turn = pose==="standingUpperTurn" ? 11*cycle : 0;
      const roll = pose==="standingShoulderRoll" ? 7*motion : 0;
      const retract = pose==="standingShoulderBlade" ? 9*motion : 0;
      const center = 240 + bend + turn*.6;
      const shoulderY = 75 - roll;
      const shoulderWidth = 28 - Math.abs(turn)*.5;
      line([[227,133],[221,169],[219,206],[207,209]],"#243b49",12);
      line([[253,133],[259,169],[261,206],[273,209]],"#2c4b5d",12);
      line([[226,132],[254,132]],"#117669",22);
      line([[240,125],[center,shoulderY]],"#168071",41);
      line([[center-shoulderWidth,shoulderY-bend*.35],[center,73-roll],[center+shoulderWidth,shoulderY+bend*.35]],"#168071",16);
      line([[center-shoulderWidth,shoulderY+5-bend*.35],[center-shoulderWidth-8+retract,108],[208+retract,137-bend*.75]],"#b06e54",8);
      line([[center+shoulderWidth,shoulderY+5+bend*.35],[center+shoulderWidth+8-retract,108],[272-retract,137+bend*.75]],"#b06e54",8);
      dot(240+bend*1.4,shoulderY-28,16,"#c99175");
      dot(240+bend*1.4,shoulderY-34,13,"#465049");
      if (pose==="standingShoulderBlade") {
        line([[center-15+retract*.5,83],[center-9+retract*.5,99]],"#c0ebe2",4);
        line([[center+15-retract*.5,83],[center+9-retract*.5,99]],"#c0ebe2",4);
      }
      if (animated) animationId = requestAnimationFrame(draw);
      return;
    }
    if (["upperRest","shoulderRoll","shoulderBlade","upperTurn"].includes(pose)){
      const turn = pose==="upperTurn" && animated ? Math.sin((now-starts)/680) : 0;
      const rolling = pose==="shoulderRoll";
      const closing = pose==="shoulderBlade";
      const shoulderY = 81 - (rolling ? motion*8 : 0);
      const shoulderShift = rolling && animated ? Math.sin((now-starts)/680)*4 : 0;
      const center = 240 + turn*13 + shoulderShift;
      const bladeWidth = 21 - (closing ? motion*7 : 0);
      line([[194,209],[194,153],[285,153],[285,209]],"#47665e",7);
      line([[211,152],[206,179],[202,211],[217,211]],"#243b49",12);
      line([[269,152],[273,179],[277,211],[262,211]],"#243b49",12);
      line([[240,147],[center,shoulderY+3]],"#168071",47);
      line([[center-36,shoulderY],[center,shoulderY-4],[center+36,shoulderY]],"#168071",19);
      line([[center-36,shoulderY+7],[center-44,111],[218,pose==="upperRest"?150:154]],"#b06e54",8);
      line([[center+36,shoulderY+7],[center+44,111],[262,pose==="upperRest"?150:154]],"#b06e54",8);
      line([[center,shoulderY+6],[240,132]],"#116f65",2);
      if (closing) {
        line([[center-bladeWidth-4,shoulderY+12],[center-bladeWidth,shoulderY+30]],"#c0ebe2",4);
        line([[center+bladeWidth+4,shoulderY+12],[center+bladeWidth,shoulderY+30]],"#c0ebe2",4);
        line([[center-64,94],[center-50,94],[center-56,89]],"#237a72",3);
        line([[center+64,94],[center+50,94],[center+56,89]],"#237a72",3);
      }
      dot(center,shoulderY-31,16,"#c99175");
      dot(center,shoulderY-36,14,"#465049");
      if (animated) animationId = requestAnimationFrame(draw);
      return;
    }
    const stand = pose==="stand"?motion:0;
    const heel = pose==="heel";
    const march = pose==="march"?Math.sin((now-starts)/390):0;
    const tilt = pose==="tilt"?(motion-.5)*13:0;
    line([[174,209],[174,145],[255,145],[255,209]],"#47665e",7);
    line([[175,147],[158,85],[172,85]],"#47665e",7);
    const hip = heel ? [279,118-motion*4] : [203+stand*52,134-stand*29];
    const shoulder = heel ? [272,68-motion*4] : [191+stand*65+tilt,75-stand*33];
    const neck = [shoulder[0]-1,shoulder[1]-18];
    const rearKnee = heel ? [278,162] : [259+stand*1,147+stand*9];
    const frontKnee = heel ? [290,163] : [274-stand*1,148+stand*8-(march>0?7*march:0)];
    const rearFoot = heel ? [275,201-motion*5] : [263,203+(march<0?9*march:0)];
    const frontFoot = heel ? [289,204-motion*5] : [277,207-(march>0?8*march:0)];
    line([hip,rearKnee,rearFoot],"#243b49",13);
    line([hip,frontKnee,frontFoot],"#2c4b5d",14);
    line([rearFoot,[rearFoot[0]+17,208]],"#193441",8);
    line([frontFoot,[frontFoot[0]+17,211]],"#193441",8);
    line([hip,shoulder],"#168071",25);
    if (heel) line([shoulder,[252,87],[176,89]],"#b06e54",8);
    else line([shoulder,[shoulder[0]+13,shoulder[1]+25],[hip[0]+(pose==="stand"?24:43),hip[1]-3]],"#b06e54",8);
    dot(neck[0],neck[1],16,"#c99175");
    context.beginPath();
    context.arc(neck[0]-3,neck[1]-1,15,Math.PI*.65,Math.PI*1.85);
    context.fillStyle="#465049";
    context.fill();
    if (animated) animationId = requestAnimationFrame(draw);
  }
  draw(starts);
}

const initialList = new URLSearchParams(location.search);
const view = initialList.get("view");
const requestedCategory = initialList.get("category");
const category = ["play","fitness"].includes(requestedCategory) ? "hands" : requestedCategory;
if (Object.hasOwn(gameCategories,category)) gameCategory = category;
if (view==="games" || view==="senior") setPage(view);
else paint();

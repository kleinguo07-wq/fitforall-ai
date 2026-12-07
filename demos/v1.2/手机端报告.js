/* 独立网页原型的小程序报告。交互状态保存在当前预览页面。 */
(() => {
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function button(text, action, className = 'mr-btn') {
    const node = el('button', className, text);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function block(title, ...body) {
    const section = el('section', 'mr-card');
    section.append(el('h3', '', title), ...body);
    return section;
  }

  function measure(label, value, note) {
    const row = el('div', 'mr-measure');
    const description = el('div', '', label);
    if (note) description.append(el('small', '', note));
    row.append(description, el('strong', 'mr-value', value));
    return row;
  }

  function userCard(name, avatar, date) {
    const user = el('section', 'mr-user');
    const picture = avatar ? el('img', 'mr-avatar') : el('span', 'mr-avatar', name.slice(0,1));
    if (avatar) {
      picture.src = avatar;
      picture.alt = '';
    } else {
      picture.setAttribute('aria-hidden', 'true');
    }
    const identity = el('div', '');
    identity.append(el('strong', '', name));
    if (date) identity.append(el('small', '', date));
    user.append(picture, identity);
    return user;
  }

  const regionName = (report) => report.scope === 'upper' ? '上背' : '下腰背';
  const score = (value, unit) => value == null ? '—' : `${value} ${unit}`;
  const postureExamples = [
    { value: 90, label: '体态良好', date: '2026.08.23 14:30:34', color: '#efa800' },
    { value: 84, label: '需关注问题 2 个', date: '2026.07.17 15:10:30', color: '#f87005' },
    { value: 79, label: '需关注问题 3 个', date: '2026.06.12 11:32:33', color: '#f87005' },
  ];

  function scaleAverage({ pain, difficulty }) {
    if (!Number.isFinite(pain) || !Number.isFinite(difficulty)) return null;
    return (pain + difficulty) / 2;
  }

  function scaleLevel(average) {
    if (average == null) return '未分级';
    if (average === 0) return '正常';
    if (average < 4) return '轻度';
    if (average < 7) return '中度';
    return '重度';
  }

  const css = `
    .mr-root {box-sizing:border-box;width:100%;min-width:0;min-height:100%;background:linear-gradient(165deg,#dbf0fc 0,#e3f8f2 130px,#f4f7fa 280px);color:#162f37;font-size:14px;line-height:1.55;}
    .mr-root * {box-sizing:border-box;}
    .mr-root h2,.mr-root h3,.mr-root p {margin:0;}
    .mr-root h3 {font-size:16px;line-height:1.35;}
    .mr-root p {color:#405964;}
    .mr-top {display:flex;align-items:center;gap:12px;padding:6px 16px;min-height:56px;background:#fff;border-bottom:1px solid #d7e3e6;color:#183d49;}
    .mr-list-top {justify-content:center;border-bottom:0;background:transparent;}
    .mr-top h2 {font-size:16px;}
    .mr-sheet {display:grid;gap:12px;padding:16px;}
    .mr-tabs {display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:14px;background:#e6f0f4;}
    .mr-tab {min-height:44px;padding:6px 4px;border:0;border-radius:10px;background:transparent;color:#435b6a;font:inherit;font-weight:700;cursor:pointer;}
    .mr-tab[aria-selected="true"] {background:#fff;color:#153d53;box-shadow:0 1px 5px #14344c14;}
    .mr-list {display:grid;gap:12px;}
    .mr-list[hidden] {display:none;}
    .mr-card,.mr-user,.mr-entry {min-width:0;padding:14px;background:#fff;border:1px solid #d7e3e6;border-radius:14px;}
    .mr-card {display:grid;gap:9px;}
    .mr-user {display:flex;align-items:center;gap:12px;background:#dff2ee;color:#164f48;font-size:18px;}
    .mr-user small {display:block;color:#405964;font-size:12px;}
    .mr-avatar {display:grid;place-items:center;flex:none;width:44px;height:44px;border-radius:50%;background:#16695b;color:#fff;object-fit:cover;}
    .mr-measure {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);align-items:center;gap:10px;padding:9px 0;border-top:1px solid #e4edef;}
    .mr-measure:last-child {padding-bottom:0;}
    .mr-measure small,.mr-entry small {display:block;margin-top:2px;color:#49626b;font-size:12px;}
    .mr-value {color:#14685a;text-align:end;font-variant-numeric:tabular-nums;}
    .mr-btn,.mr-entry,.mr-back {min-height:44px;font:inherit;font-weight:700;cursor:pointer;}
    .mr-btn {width:100%;padding:8px 12px;border:0;border-radius:11px;background:#16695b;color:#fff;}
    .mr-entry {display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 14px;width:100%;text-align:start;color:#183d49;}
    .mr-entry small {font-weight:400;}
    .mr-entry-meta {text-align:end;}
    .mr-entry-meta strong {display:block;color:#14685a;font-size:20px;line-height:1.2;white-space:nowrap;}
    .mr-posture-entry {grid-template-columns:auto minmax(0,1fr) auto;min-height:78px;border-color:transparent;border-radius:18px;box-shadow:0 4px 10px #153d5308;}
    .mr-posture-entry small {color:#61717d;}
    .mr-posture-entry .mr-chevron {color:#72848f;font-size:20px;}
    .mr-ring {display:grid;place-items:center;position:relative;isolation:isolate;width:50px;height:50px;border-radius:50%;color:#263246;font-size:18px;font-weight:800;background:conic-gradient(var(--ring-color) var(--ring-value),#edf1f8 0);}
    .mr-ring::before {content:"";position:absolute;inset:4px;z-index:-1;border-radius:inherit;background:#fff;}
    .mr-back {padding:0 4px;border:0;background:transparent;color:#214c53;white-space:nowrap;}
    .mr-root button:hover {filter:brightness(.96);}
    .mr-root button:focus-visible {outline:3px solid #1f7466;outline-offset:2px;}
  `;

  window.createMobileReportCenter = function ({ savedReports, pendingReport, hasPostureExample, opening, initialTab, onSave }) {
    const root = el('div', 'mr-root');
    const header = el('header', 'mr-top');
    const body = el('div', 'mr-sheet');
    const backTitle = '腰背痛测评与康复报告';
    const postureTitle = '体态检测报告';
    root.append(el('style', '', css), header, body);

    function show(title, content, onBack) {
      const heading = el('h2', '', title);
      heading.tabIndex = -1;
      header.replaceChildren();
      header.classList.toggle('mr-list-top', !onBack);
      if (onBack) header.append(button('‹ 返回', onBack, 'mr-back'));
      header.append(heading);
      body.replaceChildren(...content);
      if (root.isConnected) {
        root.parentElement.scrollTop = 0;
        heading.focus({ preventScroll: true });
      }
    }

    function entry(title, open, subtitle, summary) {
      const action = button('', open, 'mr-entry');
      const description = el('span', '');
      description.append(el('strong', '', title));
      if (subtitle) description.append(el('small', '', subtitle));
      const chevron = el('span', 'mr-chevron', '›');
      chevron.setAttribute('aria-hidden', 'true');
      action.append(description, summary ?? chevron);
      return action;
    }

    function showCenter(active = 'posture') {
      const tabList = el('div', 'mr-tabs');
      tabList.setAttribute('role', 'tablist');
      tabList.setAttribute('aria-label', '报告类型');
      const tabs = [
        { id: 'posture', title: '体态检测', cards: postureReports() },
        { id: 'back', title: '腰背痛测评与康复', cards: backReports() },
      ].map(({ id, title, cards }) => {
        const tab = button(title, () => selectTab(id), 'mr-tab');
        const panel = el('div', 'mr-list');
        tab.id = `mr-${id}-tab`;
        panel.id = `mr-${id}-panel`;
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', panel.id);
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
        panel.append(...cards);
        tabList.append(tab);
        return { id, tab, panel };
      });

      function selectTab(selected) {
        active = selected;
        for (const { id, tab, panel } of tabs) {
          const current = id === selected;
          tab.setAttribute('aria-selected', String(current));
          tab.tabIndex = current ? 0 : -1;
          panel.hidden = !current;
        }
      }

      tabList.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs.at(-1) : tabs.find(({ id }) => id !== active);
        selectTab(next.id);
        next.tab.focus();
      });
      selectTab(active);
      show('我的测评', [tabList, ...tabs.map(({ panel }) => panel)]);
    }

    function postureReports() {
      if (!hasPostureExample) return [el('p', 'mr-card', '暂无体态检测报告')];
      return postureExamples.map((report) => {
        const card = entry(report.label, () => showPostureReport(report), report.date);
        card.classList.add('mr-posture-entry');
        const ring = el('span', 'mr-ring', report.value);
        ring.style.setProperty('--ring-value', `${report.value}%`);
        ring.style.setProperty('--ring-color', report.color);
        ring.setAttribute('aria-hidden', 'true');
        card.setAttribute('aria-label', `${report.label}，体态健康评分 ${report.value} 分，${report.date}`);
        card.prepend(ring);
        return card;
      });
    }

    function showPostureReport(report) {
      show(postureTitle, [
        userCard('体验用户', null, report.date),
        block(report.label, measure('体态健康评分', score(report.value, '分'))),
      ], () => showCenter());
    }

    function backReports() {
      const content = savedReports.map((report) => {
        const average = scaleAverage(report);
        const summary = el('span', 'mr-entry-meta');
        summary.append(el('strong', '', score(average, '/ 10')), el('small', '', scaleLevel(average)));
        return entry(`${regionName(report)}痛记录`, () => showReport(report), report.dateLabel, summary);
      });
      if (!content.length) content.push(el('p', 'mr-card', '暂无腰背痛测评与康复报告'));
      if (pendingReport && !savedReports.some((report) => report.id === pendingReport.id)) {
        content.unshift(button('领取本次报告', showClaim));
      }
      return content;
    }

    function showBackReports() {
      showCenter('back');
    }

    function showReport(report) {
      const region = regionName(report);
      show(backTitle, [
        userCard(report.userName ?? '游客', report.userAvatar, report.dateLabel),
        block(`${region}痛记录`,
          measure('不适程度', score(report.pain, '/ 10')),
          measure('日常活动难度', score(report.difficulty, '/ 10'), '过去 7 天')),
        block('本次跟练',
          measure('课程名称', report.courseTitle),
          measure('跟练得分', score(report.lessonScore, '分')),
          measure('运动时长', score(report.lessonSeconds, '秒'))),
      ], showBackReports);
    }

    function showClaim() {
      show('领取测评结果', [
        block(`${regionName(pendingReport)}痛记录`, el('p', '', pendingReport.dateLabel)),
        button('保存到我的测评', () => {
          const saved = onSave(pendingReport);
          savedReports = [saved, ...savedReports].sort((a,b) => b.id - a.id);
          showReport(saved);
        }),
      ], showBackReports);
    }

    if (opening === 'claim' && pendingReport) {
      const saved = savedReports.find((report) => report.id === pendingReport.id);
      if (saved) showReport(saved);
      else showClaim();
    } else {
      showCenter(initialTab);
    }
    return root;
  };
})();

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

  const css = `
    .mr-root {box-sizing:border-box;width:100%;min-width:0;min-height:100%;background:#f2f6f7;color:#162f37;font-size:14px;line-height:1.55;}
    .mr-root * {box-sizing:border-box;}
    .mr-root h2,.mr-root h3,.mr-root p {margin:0;}
    .mr-root h3 {font-size:16px;line-height:1.35;}
    .mr-root p {color:#405964;}
    .mr-top {display:flex;align-items:center;gap:12px;padding:6px 16px;min-height:56px;background:#fff;border-bottom:1px solid #d7e3e6;color:#183d49;}
    .mr-top h2 {font-size:16px;}
    .mr-sheet {display:grid;gap:12px;padding:16px;}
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
    .mr-back {padding:0 4px;border:0;background:transparent;color:#214c53;white-space:nowrap;}
    .mr-root button:hover {filter:brightness(.96);}
    .mr-root button:focus-visible {outline:3px solid #1f7466;outline-offset:2px;}
  `;

  window.createMobileReportCenter = function ({ savedReports, pendingReport, hasPostureExample, opening, onSave }) {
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
      const chevron = el('span', '', '›');
      chevron.setAttribute('aria-hidden', 'true');
      action.append(description, summary ?? chevron);
      return action;
    }

    function showCenter() {
      show('我的测评', [
        entry(postureTitle, showPosture),
        entry(backTitle, showBackReports),
      ]);
    }

    function showPosture() {
      const content = hasPostureExample
        ? [
            userCard('体验用户'),
            block('站立体态检测 · 示例报告', measure('体态健康评分', '82 分')),
          ]
        : [el('p', 'mr-card', '暂无体态检测报告')];
      show(postureTitle, content, showCenter);
    }

    function showBackReports() {
      const content = savedReports.map((report) => {
        const summary = el('span', 'mr-entry-meta');
        summary.append(el('strong', '', score(report.lessonAverageScore, '分')), el('small', '', '跟练平均分'));
        return entry(`${regionName(report)}痛记录`, () => showReport(report), report.dateLabel, summary);
      });
      if (!content.length) content.push(el('p', 'mr-card', '暂无腰背痛测评与康复报告'));
      if (pendingReport && !savedReports.some((report) => report.id === pendingReport.id)) {
        content.unshift(button('领取本次报告', showClaim));
      }
      show(backTitle, content, showCenter);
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
      showCenter();
    }
    return root;
  };
})();

# FitForAll AI · AI 全民健身机

以计算机视觉识别人物运动，连接立式触摸大屏设备、Web 管理后台和手机端小程序的全民健身产品。

**当前产品版本：v1.0（包含体态检测功能）。** 本仓库目前建立产品需求与设计资料基线，用于后续需求梳理、原型和 Demo 迭代；尚未收录设备应用、算法、后台或小程序的实现代码。产品版本不代表仓库已有可运行的软件发行版。

## v1.2 需求与原型

[版本需求](https://kleinguo07-wq.github.io/fitforall-ai/demos/v1.2/)收录腰背痛测评与康复、接沙包和选择反应时。配套页面可体验屏端和手机报告、接沙包结算及左右手触靶流程。GitHub Pages 供需求与交互评审使用。

## v1.1 需求评审

当前 [需求文档](docs/requirements/v1.1-product-review.md)、[功能埋点清单](docs/requirements/v1.1-event-tracking.md) 和 [交互 Demo](demos/v1.1/README.md) 仅展示本期 P0：视频屏保、趣运动项目同步、线上问题修正、老年内容扩充及后台需求。B02 保留文字需求，原型目录隐藏入口。v1.1 为评审草稿，尚未上线。

## 待开发需求池

2026-10-15 将本次 6 项 P1（22 条需求点）及 11 个专属埋点迁入独立[需求池](demos/backlog/)，状态为待排期。保留原编号、详细规则、可交互演示、验收、埋点及迁移前来源快照，当前版本不再展示这些内容。普通运动的共用事件只保留当前来源，后续扩展说明随待开发内容保存。

在仓库根目录运行 `python3 -m http.server 8765`，打开 http://localhost:8765/demos/v1.1/ 。也可直接打开 `demos/v1.1/index.html`。

## 在线项目工作台

GitHub Pages 统一入口：<https://kleinguo07-wq.github.io/fitforall-ai/>。先按产品项目选择，再查看该项目的版本；原型不代表真实产品已交付。

| 项目 | 独立入口 | 当前内容 |
| --- | --- | --- |
| 全民健身机 · 竖屏 | [项目页](https://kleinguo07-wq.github.io/fitforall-ai/projects/fitness/) | v1.2 需求与原型、v1.1 版本资料及待开发需求池 |
| 公园横屏 | [项目页](https://kleinguo07-wq.github.io/fitforall-ai/projects/landscape/) | [v1.0交互原型](https://kleinguo07-wq.github.io/fitforall-ai/projects/landscape/v1.0/#home) |
| 智慧步道打卡杆 | [项目页](https://kleinguo07-wq.github.io/fitforall-ai/projects/trail-checkin/) | 筹备中，暂无原型 |
| 数据大屏 | [项目页](https://kleinguo07-wq.github.io/fitforall-ai/projects/data-screen/) | [园区主屏](https://kleinguo07-wq.github.io/fitforall-ai/projects/data-screen/demo/index.html?view=park)、模拟登录、人脸识别和个人报告演示 |

**[产线调研报告](https://kleinguo07-wq.github.io/fitforall-ai/#research)**　[社会体育指导员合作方案](projects/research/instructors/index.html) · [网页 PPT](https://kleinguo07-wq.github.io/fitforall-ai/projects/research/instructors/slides.html)。徐汇四周试点提案，合作与资源待确认。

**[专业内容共建](https://kleinguo07-wq.github.io/fitforall-ai/#co-creation)**　[上海体育大学运动健康学院合作方案](projects/co-creation/sus/index.html)。交流稿列出五个议题和三个首期候选方向，双方分工与试点安排待确认。

已有竖屏地址 `demos/v1.1/`、`demos/backlog/` 保持不变。横屏使用 `projects/landscape/v1.0/`，不放入竖屏版本列表。本仓库的竖屏产品基线不自动适用于横屏或打卡杆。

后续维护：

1. 竖屏版本仍放在 `demos/v*/`，目录内保留 `index.html` 与 `version.json`。
2. 横屏公开快照位于 `projects/landscape/v*/`；同步方式见 [横屏发布说明](projects/landscape/README.md)。只提交经过检查的公开原型，不复制原始表格、会议、研究或归档。
3. 项目名称、状态和当前版本在 `projects/catalog.json` 维护。打卡杆有可评审原型后再增加版本与构建规则，不提前标记为已实现。
4. 合并到 `main` 后，GitHub Actions 自动构建并发布。

本地检查完整发布结果：

```sh
python3 scripts/build_pages.py
python3 -m http.server 8765 --directory _site
```

打开 <http://localhost:8765/>。`_site` 仅用于检查与自动发布，不提交。

## 产品形态

| 端 | 已确认的信息 | 待补充 |
| --- | --- | --- |
| 设备端 | 带摄像头的立式触摸大屏；9:16，例如 43 寸；计算机视觉识别屏幕前人物运动 | 操作系统、实际分辨率、硬件规格、识别接口与完整交互规则 |
| Web 管理后台 | 产品包含配套管理后台 | 角色、功能模块、配置范围、数据权限 |
| 手机端小程序 | 产品包含配套小程序 | 平台、用户流程、登录与设备关联、数据联动 |

设备首页按热力健将、跃动少年、康乐银发组织人群入口。v1.0 首页增加独立的体态检测入口，热力健将、跃动少年、康乐银发三个人群页均展示体态检测快捷入口。检测指标和内部流程尚待产品经理补充。

## 从这里开始

| 文档 | 用途 |
| --- | --- |
| [产品基线](PRODUCT_BASELINE.md) | v1.0 已知事实、页面结构与证据边界 |
| [界面参考](DESIGN_REFERENCES.md) | 最新原图、版本适用范围与设计约束 |
| [待确认事项](OPEN_QUESTIONS.md) | 按具体功能逐步补齐的信息 |
| [需求模板](PRD_TEMPLATE.md) | 从场景、规则到验收标准的需求写作模板 |
| [原型与 Demo 约定](PROTOTYPE_GUIDE.md) | 原型交付、模拟能力标注与验证方式 |
| [协作指南](CONTRIBUTING.md) | 提需求、记录决策、提交变更的工作方式 |
| [版本记录](CHANGELOG.md) | 已确认的产品版本变化 |

## v1.0 界面

<img src="v1.0-home.png" alt="v1.0 首页：三个人群入口及体态检测入口" width="360">

<img src="v1.0-audience-pages.png" alt="v1.0 跃动少年与康乐银发页面，顶部均有体态检测快捷入口" width="800">

以上为产品经理提供的参考截图，非仓库运行截图。场地、日期、天气与课程封面等展示内容不作为部署参数或实时数据。

<img src="v1.0-adult-page.png" alt="v1.0 热力健将页面，顶部有体态检测入口" width="360">

## 后续迭代

每次围绕一个具体功能，依次补充需求、原型、交互 Demo 和验收结果。未确认的技术栈、算法指标、排期和跨端能力保留为待确认项。当前无需安装依赖，可直接阅读 Markdown 文档；v1.1 Demo 的启动与评审方法见上方链接。

# 数据大屏

[项目主页](https://kleinguo07-wq.github.io/fitforall-ai/projects/data-screen/) · [园区主屏](https://kleinguo07-wq.github.io/fitforall-ai/projects/data-screen/demo/?view=park)

这个交互演示使用本地示例数据和预设人像。页面不会调用摄像头、保存登录信息或连接业务服务。建议横屏查看，可在导航中选择全屏预览。

- 园区主屏轮播运动人次、热门项目、近期趋势和最新记录。可暂停轮播，使用底部标签、左右滑动或方向键切换。
- 选择「查看个人运动报告」，等待模拟识别完成，可查看我的成绩、近期运动、单项成绩和全部记录。
- 模拟登录请使用虚构账号和密码，输入验证码 `7K4M` 并勾选协议。直接打开其他入口无需模拟登录。

## 维护与预览

`app/src/` 保存演示源码。`demo/` 包含发布入口、图片、字体和编译文件。站点的 Python 构建脚本会生成项目主页并为演示入口添加共用导航。只改目录或说明时无需重新编译 Vue。

修改 Vue 源码后，在仓库根目录运行以下命令，并将更新的 `demo/bundle/` 与源码一起提交。

```sh
(cd projects/data-screen/app && pnpm install --frozen-lockfile && pnpm run build)
python3 scripts/build_pages.py
python3 -m http.server 8765 --bind 127.0.0.1 --directory _site
```

打开 [本地项目主页](http://127.0.0.1:8765/projects/data-screen/)。可在演示入口使用 `?view=face&camera=unknown`、`?view=face&camera=none` 或 `?view=login&captcha=fail` 查看异常状态。

代码许可见 [LICENSE](LICENSE)，运行时依赖许可见 [第三方声明](demo/THIRD_PARTY_NOTICES.txt)。字体许可随各字体保存在 [demo/media/fonts/](demo/media/fonts/)。

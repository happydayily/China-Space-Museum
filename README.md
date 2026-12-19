# 中国航天发展史数字博物馆

[**在线参观**](https://happydayily.github.io/China-Space-Museum/)　·　[八站导览](https://happydayily.github.io/China-Space-Museum/#tour/1)　·　[历史年表](https://happydayily.github.io/China-Space-Museum/#timeline/all)　·　[展厅长图](docs/screenshots/review/latest/)　·　[更新记录](CHANGELOG.md)

[![中国航天发展史数字博物馆序厅](docs/screenshots/review/entrance.png)](https://happydayily.github.io/China-Space-Museum/)

从一条中国航天时间轴开始，这个项目逐渐长成了五座可以自由参观的中文展厅。你可以从一张历史报纸出发，认识东方红一号。也可以直接去看月背全景，跟着嫦娥六号走完采样返回的旅程。

## 选一座展厅

| 展厅 | 可以探索的问题 |
| --- | --- |
| [进入太空](https://happydayily.github.io/China-Space-Museum/#grand-hall/access-to-space) | 同一枚火箭飞向不同轨道，能送多重的载荷？ |
| [天基中国](https://happydayily.github.io/China-Space-Museum/#grand-hall/space-based-china) | 天气预报、导航和遥感影像从哪里来？ |
| [人在太空](https://happydayily.github.io/China-Space-Museum/#grand-hall/humans-in-space) | 从一天到半年，航天员如何在轨道上生活？ |
| [奔向月球](https://happydayily.github.io/China-Space-Museum/#grand-hall/to-the-moon) | 月背看不到地球，如何发回第一张全景照片？ |
| [走向行星](https://happydayily.github.io/China-Space-Museum/#grand-hall/toward-planets) | 探测器怎样在火星着陆，又怎样接近旋转的小行星？ |

## 如何参观

- 第一次来可以跟着[八站导览](https://happydayily.github.io/China-Space-Museum/#tour/1)看展。从一张报纸开始，看看[杨利伟手里的两面旗帜](https://happydayily.github.io/China-Space-Museum/#tour/3)，再找找[祝融号的摄影师](https://happydayily.github.io/China-Space-Museum/#tour/8)。进入展厅细看后，点“返回八站导览”就能回到原站。
- 用“全馆检索”输入展厅、任务、展图或年份。试试“航天食品”“月背全景”“鹊桥”或“2026”，按回车打开第一项。输入“展图”可以连续看完 21 张图片。
- 年表默认精选六个节点，展开后可以查看全部十五项，直接进入展厅章节或任务演示。
- 点开展图后，左右方向键翻页，双击缩放，放大后拖动画面，按退出键关闭。在[月背全景](https://happydayily.github.io/China-Space-Museum/#tour/5)上点“看细节”可直接放大。正文和操作使用中文，资料署名和照片上的原始标识保留原貌。
- 在[探月过程](https://happydayily.github.io/China-Space-Museum/#hall/chang-e/change-6)里切换任务、暂停或逐步观看，复制地址就能分享选中的任务。轨迹是教学示意，图中距离和时间未按实际比例绘制。
- 三维地球可以暂停。浏览器未启用三维加速时显示静态地球，展厅和任务仍可参观。

## 项目沿革

当前版本为 **V5.2**。项目保留了早期开发过程和桌面截图，可以对照阅读[历次开发复盘](docs/V1-V5_AI开发复盘.md)、[V5.0 归档](docs/screenshots/v5.0/)、[中文展厅改版](docs/iterations/v5.1.md)、[导览与全馆检查](docs/iterations/v5.2.md)和[开发日志](AI_DEVELOPMENT_LOG.md)。

## 技术栈

- React
- Vite
- Three.js
- React Three Fiber

## 本地运行

Windows 下可以双击 `中国航天博物馆启动器.cmd`。也可以在项目根目录安装依赖并启动开发服务。

```bash
npm ci
npm run dev
```

打开终端显示的地址，保留路径 `/China-Space-Museum/`。生产构建、自动检查和本地预览命令如下。

```bash
npm run build
npm run test:browser
npm run test:visit
npm run screenshots
npm run preview
```

检查和截图脚本优先使用 `dist` 中的构建结果，改动源码后请先重新构建。脚本会尝试使用本机 Edge、Chrome 或 Playwright 的 Chromium，也可以通过 `REVIEW_BROWSER_PATH` 指定浏览器可执行文件。

- `test:browser` 用六档浏览器宽度检查序厅、五座展厅和五份任务档案，并验证图像、中文正文、检索、章节跳转、返回位置和演示控制。
- `test:visit` 逐站、逐图、逐步检查导览、放大与拖动、任务示意、来源、年表往返和站内地址。
- `screenshots` 以 1600 × 900 的视口重新生成[序厅封面](docs/screenshots/review/entrance.png)、[导览截图](docs/screenshots/review/tour.png)、[六页长图](docs/screenshots/review/latest/)和[局部截图](docs/screenshots/review/final-check/)。
- 推送到 `main` 后，[发布工作流](.github/workflows/deploy-pages.yml)会构建并部署到 GitHub Pages。

## 项目结构

```text
src/                    应用源码、页面、组件、数据和运行时素材
src/components/         三维场景、展厅、时间线和任务等组件
src/data/               航天任务、展厅、火箭、时间线和素材来源数据
src/assets/images/      应用使用的图片素材
tools/                  图片采集、排序和素材来源维护工具
docs/iterations/        中文迭代记录和人工验收记录
docs/prompts/           提交给 Codex/AI 的完整中文提示词
docs/screenshots/       精选版本验收截图
scripts/                构建辅助与自动验收截图脚本
中国航天博物馆启动器.cmd  本地一键启动入口
dist/                   本地构建产物，不纳入 Git
node_modules/           npm 依赖安装目录，不纳入 Git
```

## 图片和资料来源

展图与来源分别记录在 [展品数据](src/data/assets.json)和[来源目录](src/data/sources.json)中。[延伸阅读](src/data/mediaLinks.json)收录外部资料链接。序厅采用[美国航天局发布的地球合成影像](https://science.nasa.gov/svs/blue-marble-2015/)。新增素材时应尽可能补充来源、用途和授权/引用说明。`src/assets/images.zip` 是已确认不再需要的历史传输归档，不纳入 Git，也不应重新上传。

## AI 辅助开发说明

项目记录“人工提出需求 → AI/Codex 修改 → 人工验收 → 再次迭代”的过程。AI 生成或修改的内容必须经过人工验收；文档记录应使用中文，代码中的技术目录名、变量名和 API 名称可继续使用英文。

## 迭代记录与提示词档案

- [V5.1 中文展厅与多端导览](docs/iterations/v5.1.md)
- [Git 之前的历史回顾](docs/iterations/000-pre-git-history.md)
- [迭代记录目录](docs/iterations/)
- [Codex/AI 提示词档案说明](docs/prompts/README.md)
- [V4.2 正式基线提示词](docs/prompts/v4.2.md)
- [V4.4 完整中文开发提示词](docs/prompts/v4.4.md)
- [V5.0-E3 迭代记录](docs/iterations/v5.0-e3.md)
- [V5.0-E3 中文提示词](docs/prompts/v5.0-e3.md)
- [V5.0-E4 迭代记录](docs/iterations/v5.0-e4.md)
- [V5.0-E4 中文提示词](docs/prompts/v5.0-e4.md)
- V5.0-E4 六页归档截图：通过 Git commit / Tag 查询
- [V5.0-F 迭代记录](docs/iterations/v5.0-f.md)
- [V5.0-F 中文提示词](docs/prompts/v5.0-f.md)
- V5.0-F 桌面与移动端归档截图：通过 Git commit / Tag 查询
- [V5.0-RC1-PC 迭代记录](docs/iterations/v5.0-rc1-pc.md)
- [V5.0-RC1-PC 中文提示词](docs/prompts/v5.0-rc1-pc.md)
- [V5.0 六张 PC 正式截图](docs/screenshots/v5.0/)
- [V5.0-RC2-PC 迭代记录](docs/iterations/v5.0-rc2-pc.md)
- [V5.0-RC2-PC 中文开发记录](docs/prompts/v5.0-rc2-pc.md)
- [V5.0-RC3.1-PC 迭代记录](docs/iterations/v5.0-rc3.1-pc.md)
- [V5.0-RC3.1-PC 中文开发记录](docs/prompts/v5.0-rc3.1-pc.md)
- [V5.0-RC3.2-PC 迭代记录](docs/iterations/v5.0-rc3.2-pc.md)
- [V5.0-RC3.2-PC 中文开发记录](docs/prompts/v5.0-rc3.2-pc.md)
- [V5.0-RC3-PC 总结与最终验收记录](docs/iterations/v5.0-rc3-pc.md)
- [V5.0-RC3-PC 中文开发记录](docs/prompts/v5.0-rc3-pc.md)
- [AI 辅助开发总日志](AI_DEVELOPMENT_LOG.md)
- [更新日志](CHANGELOG.md)

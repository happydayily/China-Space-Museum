# 从一张照片开始做展馆

[回到项目首页](../README.md)　·　[去展馆里看一看](https://happydayily.github.io/China-Space-Museum/#tour/1)

想做展馆，先挑一件你愿意讲给朋友听的展品。给它配一张图、两句解说和一个能查到出处的链接，就可以请朋友来试逛了。

[![导览第三站，左侧是神舟五号舱内影像，右侧是观察提示和任务入口](images/tour.png)](https://happydayily.github.io/China-Space-Museum/#tour/3)

## 一件展品，三步做完

**先找一个能从画面里问出来的问题。** 打开[月背全景](https://happydayily.github.io/China-Space-Museum/#tour/5)，点「看细节」。沿着车辙能找到月球车，却看不到地球。顺着这个发现，就能讲到鹊桥中继星怎样帮忙把照片传回来。

**把图和出处放在一起核对。** 下面两张照片都拍在月球背面，光搜「月背着陆」很容易配错。翻到原始页面，读完图注，再看画面里的细节。

| 照片 | 看哪里 | 适合讲什么 |
| --- | --- | --- |
| [嫦娥四号着陆区全景](https://commons.wikimedia.org/wiki/File:The_first_panorama_from_the_far_side_of_the_moon.jpg) | 月球车、车辙、远处的地平线 | 月背巡视和中继通信 |
| [嫦娥六号月面合影](https://www.cnsa.gov.cn/n6759533/c10543444/content.html) | 着陆器的支腿、上方的上升器 | 月面起飞和样品返回 |

**让观众有下一步可走。** 一张照片配一条观察提示，再给一个相关入口。比如从[嫦娥六号照片](https://happydayily.github.io/China-Space-Museum/#tour/6)进入任务演示，看第八步到第十一步，最后还能回到第六站。

## 和 AI 合作时，哪些事值得自己盯着

- **让 AI 先写一小段。** 下面这句话可以直接试试。

  > 根据我给的原始图注，写两句给第一次来参观的人看的话。第一句指一个图上看得见的细节，第二句解释它与任务的关系。没有依据的内容单独列出来，留给我核对。
- **核对身份和日期。** 地面模型、在轨照片、教学示意要写清楚。老报纸上的出版日期也可能和发射日期不同。
- **保留署名和许可。** 代码可以按 [MIT 许可证](../LICENSE) 复用。选图时另查[图片版权与来源](media-rights.md)，记下作者、原始页面、许可版本和改动。无法确认能否转载时，可以只放原文链接。
- **把演示停在最后一步。** 有一次神舟五号的文字已经写到着陆，光点还在绕地球飞。逐步比对图和文字，然后把发现的问题写进测试，下次改动就能及时发现。

## 动手改一处

| 想改什么 | 从哪里开始 |
| --- | --- |
| 一张展图 | 图片放进 [images](../src/assets/images)，在[展品表](../src/data/assets.json)和[来源表](../src/data/sources.json)填入相同的 `id`。核对文件名、宽高和图注，同步更新[图片署名与许可](media-rights.md)。要在任务图录中显示它，把编号加进对应任务的 `secondaryAssetIds`。 |
| 一站导览 | 在 [GuidedTour.jsx](../src/components/ImageViewer/GuidedTour.jsx) 填入展品编号、观察提示和目标地址。换图时记得同步改讲解。 |
| 一条年表 | 在 [timeline.json](../src/data/timeline.json) 填写 `destination`，例如 `#hall/chang-e/change-6`。复制地址到新标签页，检查它能否直接落到对应章节。 |
| 一段任务 | [halls.json](../src/data/halls.json) 管任务图文，[missionProcesses.json](../src/data/missionProcesses.json) 管步骤。新增步骤时也要检查[任务示意图](../src/components/MissionProcess/MissionDiagrams.jsx)中的位置。 |

## 发布前逛一遍

先按[首页说明](../README.md)装好依赖。检查脚本优先读取已经构建的页面，改过源码要先重新构建。

```sh
npm run build
npm run test:browser
npm run test:visit
```

脚本会寻找本机的 Edge、Chrome 或 Playwright Chromium，也可以用 `REVIEW_BROWSER_PATH` 指定浏览器。需要对照排版时，运行 `npm run screenshots`，两张预览图会更新，完整页面长图留在本地的 `tmp/review/`。

最后，试试窄屏、键盘翻图、从年表进入再返回。模拟视口只能检查排版，触摸拖动和全屏最好再用手机试一次。用自己的仓库发布时，记得修改 [Vite 的站点路径](../vite.config.js)、启动器和页面里的原站链接，再按[部署流程](../.github/workflows/deploy-pages.yml)检查线上地址。

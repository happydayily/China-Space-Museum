# 中国航天发展史数字博物馆

[**走进展馆**](https://happydayily.github.io/China-Space-Museum/)　·　[跟着八站导览逛一圈](https://happydayily.github.io/China-Space-Museum/#tour/1)　·　[按年份看](https://happydayily.github.io/China-Space-Museum/#timeline/all)　·　[制作笔记](docs/guide.md)

[![展馆序厅，地球上空交错着两条轨道](docs/images/entrance.png)](https://happydayily.github.io/China-Space-Museum/)

这是我第一次尝试和 AI 一起把一个想法做成完整的项目。最初是一条中国航天时间轴，后来慢慢长成了五座展厅。

导览从一张老报纸开始。1970 年 4 月 24 日，东方红一号升空。翻开两天后的《人民日报》，看看当时的人们在头版读到了什么。

## 有几分钟的话，推荐先看这三处

- [神舟五号的舷窗旁](https://happydayily.github.io/China-Space-Museum/#tour/3)　看看杨利伟手里的两面旗帜，再点开飞行演示，跟着他从酒泉出发，绕地球飞十四圈。
- [月球背面的车辙](https://happydayily.github.io/China-Space-Museum/#tour/5)　点一下「看细节」，沿着车辙找月球车。这里看不到地球，照片是怎么传回来的？
- [火星上的合影](https://happydayily.github.io/China-Space-Museum/#tour/8)　祝融号和着陆平台都在画面里。那谁在镜头后面？

喜欢自己逛，可以去[发射场](https://happydayily.github.io/China-Space-Museum/#grand-hall/access-to-space)比较火箭，到[天基中国](https://happydayily.github.io/China-Space-Museum/#grand-hall/space-based-china)看看卫星怎样帮我们追踪台风。用「全馆检索」搜「航天食品」「鹊桥」或年份也能找到展项。

## 想做一座自己的展馆

[制作笔记](docs/guide.md)里有两张很容易配错的月背照片。我用它们举例，讲讲怎么选图、写解说，哪些事可以让 AI 帮忙，哪些细节要自己核对。

项目用 React 和 Vite 搭建，序厅的地球用 Three.js 绘制。下载[当前源码](https://github.com/happydayily/China-Space-Museum/archive/refs/heads/main.zip)并解压，安装 Node.js 长期支持版。Windows 用户可以双击 `中国航天博物馆启动器.cmd`，首次按 `Y` 联网安装依赖，以后就能直接打开。

喜欢用终端的话，在项目根目录运行下面两条命令。

```sh
npm ci
npm run dev
```

打开终端显示的地址，保留末尾的 `/China-Space-Museum/`。

## 想借用代码或图片

欢迎把展馆改成自己喜欢的样子。原创代码采用 [MIT 许可证](LICENSE)，可以学习、修改、发布，也可以商用。分发代码或其中的重要部分时，请一并保留版权声明和许可全文。第三方依赖沿用各自的许可证。

照片、图解、地球底图、截图中的素材和外部音视频另按各自的条件使用。准备发布自己的展馆时，先看[图片版权与来源](docs/media-rights.md)，尤其留意嫦娥六号月面合影和中国空间站全貌图。只想借用展厅框架的话，换上自己的图片和解说最省心。

## 写在最后

这个小展馆先做到这里，欢迎随时回来逛逛。资料整理到 2026 年 12 月。想知道进行中的任务后来怎么样了，可以沿着展项里的链接去看最新通报。

这是个人制作的中文科普项目。飞行路线和舱段位置是教学示意。点开展图或展开「授权与来源登记」，就能找到资料出处。

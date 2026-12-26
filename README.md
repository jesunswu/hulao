# 三英战吕布 · 虎牢关

[**▶ 在线观影**](https://jesunswu.github.io/hulao/)　·　[单文件离线版](https://github.com/jesunswu/hulao/releases/latest/download/hulao-4k.html)　·　[完整源码与构建素材](https://github.com/jesunswu/hulao/releases/latest/download/hulao-source.zip)

[![刘备第一人称，双剑与方天画戟交锋](duel.jpg)](https://jesunswu.github.io/hulao/)

关羽、张飞分向两翼，赤兔从阵前迎面冲来。你在刘备的马上，双剑出鞘，错马之后再度回身。

这部 36 秒的短片由 Three.js 与 WebGL 2 实时渲染，画布固定为 3840 × 2160。建议在开启硬件加速的桌面版 Chrome 或 Edge 中观看。首次打开会下载约 73 MB 的场景和声音数据，再生成战马、武将和地形。等待片头加载完成，点击「开始观影」。

## 观察战场

| 操作 | 功能 |
| --- | --- |
| 空格 | 播放或暂停 |
| P | 切换武将近景和刘备视角 |
| G | 切换马道近景和刘备视角 |
| 1 / 2 / 3 | 在武将近景选择吕布、关羽或张飞，在马道近景查看车辙、蹄印或水坑 |
| 拖动 / 滚轮 | 在近景环看或调整距离 |
| 逗号 / 句号 | 逐帧后退或前进 |
| H / F / M | 显隐控制栏、全屏、静音 |

## 离线观看与构建

下载 [hulao-4k.html](https://github.com/jesunswu/hulao/releases/latest/download/hulao-4k.html) 后直接用浏览器打开，贴图、音轨和渲染程序已内嵌。

本仓库的 main 分支提供 GitHub Pages 网页版。可在仓库根目录运行 `python -m http.server 8000` 并打开 [本地播放器](http://localhost:8000/)。请让九个二进制素材包与播放器保持在同一目录。

如需修改人物、地形、动作或镜头，请下载 [hulao-source.zip](https://github.com/jesunswu/hulao/releases/latest/download/hulao-source.zip)，解压后按包内说明构建。素材署名和 Three.js 许可证随成片和源码提供。

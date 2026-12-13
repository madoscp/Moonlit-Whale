# 月夜鲸歌 · Moonlit Whale

**V1.0 · WebGL 2 · 3840 × 2160 · 24 秒循环**

这里公开《月夜鲸歌》实时壁纸的渲染代码，方便查看海面反光、水母、眨眼和发丝的动画实现，也方便对照本地文件检查网页加载了什么。

## 从哪里开始读

| 文件 | 内容 |
| --- | --- |
| [src/web.js](src/web.js) | WebGL 2 初始化、纹理解码、绘制、暂停和恢复 |
| [src/base.frag](src/base.frag) | 角色动画、鲸尾、海面、云层、灯光、地面反射与流星 |
| [src/foams.vert](src/foams.vert) 和 [src/foams.frag](src/foams.frag) | 水母、泡泡、星尘、波光与串灯 |
| [src/base.vert](src/base.vert) 和 [src/uniforms.glsl](src/uniforms.glsl) | 顶点坐标和共用的着色器函数 |
| [src/sprites.json](src/sprites.json) | 344 条粒子参数 |
| [runtime/index.html](runtime/index.html) 和 [runtime/project.json](runtime/project.json) | 网页入口与壁纸配置 |
| [runtime/animation.js](runtime/animation.js) | V1.0 本地成品中的实际脚本，含上述着色器、粒子参数与播放逻辑 |

`src/` 按功能拆分，便于阅读。网页直接使用 `runtime/animation.js`，修改 `src/` 后需要重新打包才会影响运行。

## 图片和离线运行

这份源码供审阅。插画、纹理、预览图、MP4 和制作工具均未随仓库分发。单独下载仓库无法播放完整壁纸。

如果已有 V1.0 网页版，可将原版的 `assets/` 文件夹、`cover.jpg` 和 `preview.jpg` 复制到本地的 `runtime/` 下，与 `index.html` 放在同一级目录，再用支持 WebGL 2 的浏览器打开该入口。无需把这些资源提交到仓库。

## 如何核对

[SHA256SUMS.txt](SHA256SUMS.txt) 记录了本地 V1.0 网页版的 13 个文件，路径以原版网页目录为准，包含未在本仓库分发的美术资源。可以在原版网页目录打开 PowerShell，先核对两份脚本。

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath '.\animation.js', '.\assets\moonlight.js'
```

在本地 V1.0 样本中，`assets/moonlight.js` 只给 `window.seabreeze` 赋值，内容是 7 张 PNG 的 Base64 数据。已逐字节核对它们与原版独立 PNG 一致。浏览器离线测试覆盖一个完整循环，页面只请求了 `index.html`、`cover.jpg`、`animation.js` 和 `assets/moonlight.js`，未观察到对外请求。

上述记录针对本地 V1.0 网页文件。未核验 Steam 订阅副本，也未测试宿主程序自身的联网行为。

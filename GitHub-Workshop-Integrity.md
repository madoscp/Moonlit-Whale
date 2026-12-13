# 月夜鲸歌 · Steam 工坊分发副本核验

**2026-12-13 · [Workshop 3855318678](https://steamcommunity.com/sharedfiles/filedetails/?id=3855318678) · 本机已安装清单 `343961183569359237`**

实测订阅的是 **V1.0 网页版**。入口、动画脚本、纹理数据包、7 张独立纹理和封面共 11 份文件与本地 V1.0 逐字节相同。**整包有差异**，发布配置和预览图详见下表。本次检查未发现新增运行代码、原生程序或页面外联请求。

## 如何对应本仓库

核验基于 [提交 `d62a6993113c`](https://github.com/madoscp/Moonlit-Whale/tree/d62a6993113c09b87f72e59c48b014cc1099cfee)。订阅副本的 [index.html](https://github.com/madoscp/Moonlit-Whale/blob/d62a6993113c09b87f72e59c48b014cc1099cfee/runtime/index.html) 和 [animation.js](https://github.com/madoscp/Moonlit-Whale/blob/d62a6993113c09b87f72e59c48b014cc1099cfee/runtime/animation.js) 与该提交完全一致。仓库内的 [SHA256SUMS.txt](https://github.com/madoscp/Moonlit-Whale/blob/d62a6993113c09b87f72e59c48b014cc1099cfee/SHA256SUMS.txt) 记录的是**发布前的本地 V1.0 网页项目**。分发副本请使用本页下方的独立清单。

| 相对本地 V1.0 的差异 | 核查结果 |
| --- | --- |
| `project.json` 变更 | 入口仍为 `web` 和 `index.html`。变化集中于作品介绍、标签、分级、可见性、预览引用及主题色等字段。没有新增文件或目录属性。 |
| 移除 `preview.jpg`，增加 `preview.gif` | 配置改用 160 × 160、50 帧的 GIF。已检查文件结构并解码全部帧，未发现额外载荷。网页播放时没有请求这张预览图。 |

`assets/moonlight.js` 可由订阅目录内 7 张 PNG 的 Base64 数据和固定赋值语句完整重建。其 SHA-256 匹配发布前清单。V1.1 的 `coast.png` 及相应栏杆修复逻辑不在此订阅快照中。

## 离线运行检查

直接加载 Steam 下载目录中的入口，在两个独立的 Chrome 会话中分别模拟离线，以及保持页面在线标志并阻断外部协议。每轮均跨过完整的 24 秒循环。每轮只观察到 4 个本地 GET，分别读取 `index.html`、`assets/moonlight.js`、`animation.js`、`cover.jpg`。未观察到外部请求、目录外资源请求、网页存储写入、下载或文件选择事件。

## Steam 订阅副本 SHA-256

共 13 个文件，37,101,701 字节。以下路径相对于 `steamapps/workshop/content/431960/3855318678/`。可在该目录使用 PowerShell 的 `Get-FileHash -Algorithm SHA256 -LiteralPath '.\animation.js'` 核对单个文件。核对整包时，也请检查文件数量和额外路径。

```text
8e16d3915bdad8c672e38c072c1d6fc097ad2c97e129bb86f2149bec836936f1  animation.js
425a5191f3012c069825c1a2ce398cffc326b2cb4178ccc1291b6a747d3cb8b3  assets/eye.png
cfacfd3e0c18034515fb0cda4e3e69d5b56ab26d75637b814d9e247db3bf58cc  assets/halo.png
07207b7dede2e63437661db748d877fe5f6addf15a89a0d0f89e91617b77d674  assets/jelly.png
2ee72c4cc689c4b60b7182de4cc7eef8a7345762a1bb0a7dfac5c8e259d6ed14  assets/locks.png
33081baa2f64095e41773d7aa16f958267b01df2d8e376ee012966d0a096b4b6  assets/moonlight.js
5a7ff31917cc7494a72dccc84cf787559e3271ebce221b15609c71917cfdb9fd  assets/rig.png
8df82f1d2bd0b143ab3410bc2b418f28b5f0a2763bbb636e7235b3c66b3dc689  assets/sea.png
e340b400329e15517976ba5bc1db705a732fec32981b71c5ff9e8990c7b99033  assets/tail.png
823a644fba8076e2364b31d9474651dff6f6a4fc3c6cf9d32a4b0f5a23ce6b36  cover.jpg
385ef8b2ba006306546f4098240a513ec4b4f5b80405f2d512c07a687c2e2ad8  index.html
65a1d972377ca8dddda914522ccbe56f03f6a75dabb1d3f356059a27bb11cd33  preview.gif
7c0d92c0aea4dcecb2123bc0c8ac789df497b0e6b42c3cd819e7307d48e55944  project.json
```

**范围**　本次为作者侧的本地完整性核验，未进行第三方安全认证。运行观测限于网页层，未监控 Steam、Wallpaper Engine 或操作系统的全部行为。其他清单或后续更新需要重新比对。

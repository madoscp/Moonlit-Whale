# 月夜鲸歌 V1.1 · Steam 分发副本完整性与安全审计

[作品主页](README.md) · [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3855318678) · [Steam 清单](Steam_SHA256SUMS.txt) · [文件对照](audit/file-comparison.csv) · [测试记录](audit/measurements.json)

**本次作者自查未发现未经说明的运行文件、远程依赖或外部请求。** 实装目录有 15 个文件，其中 13 个与本地 V1.1 完全相同，发布配置和 GIF 预览的差异已核实。范围仅限本次文件快照和页面测试。

This author review covers item 3855318678, manifest 987577570930737906. Thirteen files match the local V1.1 build. The published metadata and extra GIF preview were checked separately. No external requests were observed in the isolated browser sessions.

## 1. 核验基准

- 核验区间为 2026-12-20T20:40:22+08:00 至 2026-12-20T20:43:13+08:00，采用本机时间。读取 Steam 应用 431960 的安装记录，已安装和缓存的最新清单编号均为 `987577570930737906`。
- 在实际订阅目录递归枚举并计算每个文件主数据流的 SHA-256。文件共 37,850,804 字节，与 Steam 安装记录相符。核验前后文件列表、摘要和修改时间一致。
- 本地 V1.1 发行目录共 14 个文件，36,927,815 字节，与 2026-12-13 的本地归档清单一致。另对照当前编辑器工程和 V1.0 历史记录。
- 检查未发现隐藏文件、重解析点、多重硬链接、命名数据流、未知目录、EXE、DLL 或额外脚本。

## 2. 逐项差异

| 比较对象 | 结果 |
| --- | --- |
| 本地 V1.1 和 Steam | 13 项相同，project.json 变化，新增 preview.gif，没有缺失文件 |
| 编辑器工程和 Steam | 14 项相同，只有 project.json 不同 |
| V1.0 和 V1.1 订阅目录 | 7 项相同，6 项内容变化，新增 2 项，没有移除文件 |

**发布配置。** [project.json](runtime/project.json) 的类型保持 web，入口为 index.html。与本地包相比，标题、描述、标签、公开状态、评级附加项、主题色、预览引用、工坊 ID、工坊链接和配置版本等字段存在差异。与编辑器工程相比，订阅配置省去 snapshotformat、snapshotoverlay，数值 version 从 1 变为 0。这个数值不能用来判定发行版本。工坊 ID 和 Steam 链接均指向 3855318678。介绍内的 GitHub 地址只作为说明文字保存。

**图片。** Steam 使用 160 × 160、50 帧共 2 秒的 GIF 预览，全部字节与当前编辑器一致，摘要与 V1.0 不同。原有 512 × 288 的 preview.jpg 仍在目录中，未被网页请求。1920 × 1080 的 cover.jpg 是网页载入时的封面。检查了文件头、GIF 图像与扩展块、JPEG 元数据、解码和尾部，未发现附加内容。

**相对上一版。** [V1.0 分发清单](https://github.com/madoscp/Moonlit-Whale/blob/a03aa408857d7442b7da4b8ad13c5fc0efc66adc/Steam_SHA256SUMS.txt) 中的 7 张 PNG 未改变。animation.js、assets/moonlight.js、cover.jpg、index.html、preview.gif 和 project.json 内容发生变化。新增 assets/coast.png 和 preview.jpg。新遮罩参与片元着色，保留的预览图不参与渲染。

## 3. 运行路径与嵌入数据

- [网页入口](runtime/index.html) 从本地加载 cover.jpg、assets/moonlight.js、[animation.js](runtime/animation.js)。两份 JS 均通过 Node.js v24.18.0 的语法检查。HTML 不包含内容安全策略声明，本次动态测试由浏览器测试环境阻断外部连接。
- assets/moonlight.js 只给 window.seabreeze 赋值一次。以 8 张独立 PNG 重新生成赋值文本后，与订阅文件的 20,406,284 字节完全相同。PNG 块仅有 IHDR、IDAT 和 IEND，已检查 CRC、压缩流、像素解码和尾随字节。
- animation.js 含 5 段 GLSL、344 组各含 9 个数字的粒子参数和播放代码。从 [可读源码](src/) 在内存中重建的脚本与 Steam 发布脚本逐字节相同。相对上一版，只有 [base.frag](src/base.frag) 发生变化，其余着色器、粒子和 [web.js](src/web.js) 均未变。
- atob、Blob 和 createImageBitmap 用于解码本地 PNG。页面读取查询参数 time 作为画面时间，监听可见性、暂停和 WebGL 上下文事件。上下文恢复时重载当前页。未见远程加载、动态执行 JavaScript、文件选择、路径遍历、系统调用、剪贴板、输入采集或上传逻辑。
- 两份运行脚本、入口、元数据和嵌入内容分开检查。发布简介的链接不参与网页运行。审计期间另行访问工坊和 GitHub，浏览器探针使用本机调试连接，这些操作不计作壁纸请求。

## 4. 实际订阅页面运行测试

直接打开已安装的 index.html，使用 Chrome 159.0.8154.112、独立临时配置、禁用缓存和下载、阻断外联。只读记录 WebGL 时间参数并原样转发调用，未改写磁盘上的壁纸。离线与在线标志下各观察到至少一次 24 秒时钟回绕。

| 测试 | 播放取样 | 回绕次数 | 暂停前 / 暂停后 / 恢复后计数 | 本地请求 | 外部请求 |
| --- | ---: | ---: | --- | ---: | ---: |
| 离线 | 24.065 s | 1 | 1450 / 1450 / 1509 | 4 | 0 |
| 在线标志，外联阻断，短测 | 4.208 s | 0 | 259 / 259 / 319 | 4 | 0 |
| 在线标志，外联阻断，完整循环 | 24.065 s | 1 | 1450 / 1450 / 1510 | 4 | 0 |

计数来自着色器时钟值的变化，用于验证暂停和恢复，不等同于显示器实测帧率。每轮仅看到入口、封面和两份脚本的本地 GET 请求。画布均为 3840 × 2160 且可见。未观察到异常、WebGL 报错、上下文丢失、下载、弹窗或存储变化。检查了 localStorage、sessionStorage、Cookie、IndexedDB 和 Cache Storage。

## 5. 文件摘要与复核

| 文件 | 字节 | SHA-256 |
| --- | ---: | --- |
| animation.js | 59,393 | `8169a31c1229bd2b3df5fe25ebee17a571a1a440efa85c2217ddf8b0a9f47f1e` |
| assets/coast.png | 294,714 | `edadcd30ec27446a2550336b88cbd5808b72c73dbfbfe717aac2d41ca11a2705` |
| assets/eye.png | 233,992 | `425a5191f3012c069825c1a2ce398cffc326b2cb4178ccc1291b6a747d3cb8b3` |
| assets/halo.png | 34,179 | `cfacfd3e0c18034515fb0cda4e3e69d5b56ab26d75637b814d9e247db3bf58cc` |
| assets/jelly.png | 198,137 | `07207b7dede2e63437661db748d877fe5f6addf15a89a0d0f89e91617b77d674` |
| assets/locks.png | 1,816,486 | `2ee72c4cc689c4b60b7182de4cc7eef8a7345762a1bb0a7dfac5c8e259d6ed14` |
| assets/moonlight.js | 20,406,284 | `cac2ab91811195b4067331704d4d060e9179660f2b73d0d1083fc6f3887df81d` |
| assets/rig.png | 651,277 | `5a7ff31917cc7494a72dccc84cf787559e3271ebce221b15609c71917cfdb9fd` |
| assets/sea.png | 11,599,181 | `8df82f1d2bd0b143ab3410bc2b418f28b5f0a2763bbb636e7235b3c66b3dc689` |
| assets/tail.png | 476,660 | `e340b400329e15517976ba5bc1db705a732fec32981b71c5ff9e8990c7b99033` |
| cover.jpg | 1,069,004 | `cd6e303afa52dd59c1dd356fcb520424d7faef6bad21e2e1da143e9cf228c7a3` |
| index.html | 647 | `ac17e9a6cb1d2d7a3b07cadf0cf8c360f517b60c08b714d46182d1e4331d8717` |
| preview.gif | 918,415 | `3824d21233d5491c2aa41bb90f591498449f1d39e3b406da6edd3a0ff7834326` |
| preview.jpg | 87,528 | `a00bcbebb305741a15675f495c97f22278989c21f17adff3875ceeed713b98aa` |
| project.json | 4,907 | `1e142079b8a35d3d0f9fc15699dbe9a7821500ae717911f948dd62a955ba8945` |

[校验工具](verify.py) 对照 [Steam 清单](Steam_SHA256SUMS.txt) 或[本地清单](SHA256SUMS.txt)，并支持[公开文件核验](audit/SOURCE_SHA256SUMS.txt)。用法见 [README](README.md)。

本次自查不覆盖 Steam、Wallpaper Engine 宿主进程、浏览器自身或操作系统的全部活动。测试不构成第三方认证，摘要用于比对快照，不能单独证明软件安全。其他版本、未来更新或文件改写后应重新核对。

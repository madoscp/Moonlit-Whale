# 月夜鲸歌 · Moonlit Whale Song

**V1.1 · WebGL 2 · 3840 × 2160 · 24 秒循环 · 目标 60 FPS**

[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3855318678) · [分发审计](GitHub-Workshop-Integrity.md) · [Steam 校验清单](Steam_SHA256SUMS.txt) · [逐文件比对](audit/file-comparison.csv) · [实测数据](audit/measurements.json)

月亮在海面上铺了一条银色的小路。鲸尾轻轻摆动，水母从栏杆外缓缓升起。留意她和月亮之间的天空，那里偶尔有流星划过。

Moonlight traces a silver path across the sea. A whale tail sways and jellyfish drift past the terrace. Watch the sky between her and the moon for a shooting star.

## V1.1 更新

修复了石栏杆随海浪扭动的问题。新遮罩将八处栏杆间隙的海水与石材分开，让灯笼、线缆和建筑边缘保持稳定。水面和灯光仍会自然变化。与 V1.0 相比，五段着色器中只有 [base.frag](src/base.frag) 改变，播放逻辑和 344 组粒子参数保持原样。

V1.1 keeps the stone railing steady by masking the water in eight gaps. The lighting and reflections still move. Playback logic and particle data are unchanged.

## Steam 分发副本核验

2026-12-20，作者对 Steam Workshop **3855318678** 的实际订阅目录进行了复核。Steam 清单编号为 `987577570930737906`，15 个文件共 37,850,804 字节。

- 与本地 V1.1 对照，13 个文件完全相同。其中 12 个为网页、脚本和素材，另一个是保留的 preview.jpg。发布配置 project.json 有差异，并新增了编辑器使用的 preview.gif。两项差异均已核对。
- 8 张内嵌 PNG 与各自独立文件逐字节相同。检查未发现额外程序、远程依赖、输入采集或下载执行代码的路径。
- 在隔离浏览器中从订阅目录直接打开页面。离线模式与保留在线标志并阻断外联的模式均完成 24 秒循环。只观察到 4 个本地资源请求，未观察到外部请求或存储变化。

The Steam installation contained 15 files. Thirteen were identical to the local build. The published configuration differs and Steam includes an extra GIF preview. Both full-cycle browser tests loaded four local resources with no external requests observed.

结论只涵盖指定文件快照与浏览器测试条件。详见[审计范围及限制](GitHub-Workshop-Integrity.md)。实际帧率取决于硬件、显示器与 Wallpaper Engine 设置。

## 自行校验

| 核验对象 | 对应清单 | 预期数量 |
| --- | --- | ---: |
| Steam 订阅目录 | [Steam_SHA256SUMS.txt](Steam_SHA256SUMS.txt) | 15 |
| 作者本地发布前目录 | [SHA256SUMS.txt](SHA256SUMS.txt) | 14 |
| 本仓库原始文件 | [SOURCE_SHA256SUMS.txt](audit/SOURCE_SHA256SUMS.txt) | 17，清单本身除外 |

可选工具 [verify.py](verify.py) 只用 Python 3.9+ 标准库，读取文件并在内存中比对，不执行壁纸脚本。壁纸本身无需安装 Python。建议从 GitHub 下载源代码 ZIP 后原样解压，避免换行转换改变文件摘要。

在仓库根目录打开 PowerShell，将第一行换成自己的订阅目录。

```powershell
$item = 'D:\SteamLibrary\steamapps\workshop\content\431960\3855318678'
python -B .\verify.py "$item"
python -B .\verify.py --source
```

第一条检查命令应显示 `PASS steam 15/15 matching files`，同时核对内嵌 PNG。第二条应显示 `PASS source 17/17 matching files`，另在内存中从 src 重建并核对 animation.js。验证作者发布前的目录时使用 `--local`。工具会报告文件变更、缺失或额外项目。若有差异，先核对目录、版本和文件换行，再检查差异内容。

## 代码与素材

| 文件 | 用途 |
| --- | --- |
| [index.html](runtime/index.html) · [animation.js](runtime/animation.js) · [project.json](runtime/project.json) | 直接来自实际 Steam 订阅副本的网页入口、动画脚本和配置 |
| [web.js](src/web.js) | WebGL 初始化、纹理解码、暂停及循环播放 |
| [base.vert](src/base.vert) · [base.frag](src/base.frag) | 主画面、人物、海面与石栏杆遮罩 |
| [foams.vert](src/foams.vert) · [foams.frag](src/foams.frag) | 水母、气泡、星尘等实例化绘制 |
| [uniforms.glsl](src/uniforms.glsl) · [sprites.json](src/sprites.json) | 共用参数与 344 组粒子数据 |

仓库提供可读逻辑与核验材料。原画、封面、预览、PNG 和内嵌纹理的 assets/moonlight.js 由 Steam 分发，未纳入仓库。若要离线预览，请先完成源码核验，再从同版本订阅目录将 assets 文件夹和 cover.jpg 复制到独立的 runtime 副本，打开其中的 index.html。请保留 Steam 管理的原文件。

The repository includes the rendering code and verification tools. Artwork is distributed separately through Steam. For local playback, copy the matching assets folder and cover.jpg into a separate copy of runtime.

原画由 ChatGPT 辅助创作，动画工程由 Codex 辅助开发。公开源码便于学习和核验，不授予美术资源再分发许可。

## 历史版本

[V1.0 源码](https://github.com/madoscp/Moonlit-Whale/tree/a03aa408857d7442b7da4b8ad13c5fc0efc66adc) · [V1.0 订阅副本审计](https://github.com/madoscp/Moonlit-Whale/blob/a03aa408857d7442b7da4b8ad13c5fc0efc66adc/GitHub-Workshop-Integrity.md) · [V1.0 Steam 清单](https://github.com/madoscp/Moonlit-Whale/blob/a03aa408857d7442b7da4b8ad13c5fc0efc66adc/Steam_SHA256SUMS.txt)

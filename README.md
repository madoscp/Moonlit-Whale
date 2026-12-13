# 月夜鲸歌 · Moonlit Whale

**V1.0 · WebGL 2 · 3840 × 2160 · 24 秒循环**

[在 Steam 创意工坊订阅](https://steamcommunity.com/sharedfiles/filedetails/?id=3855318678) · [安全审计摘要](GitHub-Workshop-Integrity.md) · [Steam 订阅版校验清单](Steam_SHA256SUMS.txt)

《月夜鲸歌》是一张用 WebGL 2 实时渲染的动态壁纸。本仓库公开海面反光、水母、眨眼和发丝等动画的实现。完整壁纸可通过上方工坊链接订阅。

## 安全审计结果

2026 年 12 月 13 日，作者核验了从 Steam 下载的 **V1.0** 订阅副本。工坊 ID 为 `3855318678`，安装清单 ID 为 `343961183569359237`。

- **运行代码一致。** 订阅版的 `index.html` 和 `animation.js` 与[核验时的仓库版本](https://github.com/madoscp/Moonlit-Whale/tree/d62a6993113c09b87f72e59c48b014cc1099cfee/runtime)逐字节相同。`assets/moonlight.js` 只为 `window.seabreeze` 赋值，解码后的 7 张 PNG 与独立纹理逐一匹配。未发现新增可执行代码、EXE、DLL 或远程依赖。
- **13 个文件中有 11 个与发布前的 V1.0 完全相同。** 其余差异为 `project.json` 中的作品信息和预览配置等字段变更，以及 `preview.jpg` 换为 `preview.gif`。壁纸类型仍为 `web`，入口仍为 `index.html`。
- **运行测试中未观察到对外请求。** 在 Chrome 中分别模拟离线、保留在线状态但拦截外部请求，每次播放一个完整的 24 秒循环。两次都只读取了本地的 `index.html`、`assets/moonlight.js`、`animation.js` 和 `cover.jpg`，未观察到目录外资源访问、网页存储写入或下载。

本次为作者自查，范围限于上述订阅副本及其网页行为，未覆盖 Steam 或 Wallpaper Engine 宿主程序，也未经第三方认证。后续版本需重新核验。[查看核验方法和逐文件结果](GitHub-Workshop-Integrity.md)

## 如何核对下载的文件

| 你手中的文件 | 对应的 SHA-256 清单 |
| --- | --- |
| 从 Steam 创意工坊下载的 V1.0，含 `preview.gif` | [Steam_SHA256SUMS.txt](Steam_SHA256SUMS.txt) |
| 发布前的本地 V1.0 网页版，含 `preview.jpg` | [SHA256SUMS.txt](SHA256SUMS.txt) |

两份清单各记录 13 个文件，路径以各自的壁纸目录为准。仓库只包含部分运行文件，不能用仓库目录代替完整壁纸目录进行核对。

<details>
<summary>在 Windows 上用 PowerShell 列出全部文件并核对 SHA-256</summary>

打开 Steam 库下的 `steamapps/workshop/content/431960/3855318678/` 文件夹，在该目录打开 PowerShell，运行以下只读命令。若核对的是发布前原版，请在原版网页目录中运行。

```powershell
$root = (Get-Location).Path.TrimEnd('\') + '\'
Get-ChildItem -LiteralPath . -File -Recurse -Force -ErrorAction Stop |
    Sort-Object FullName | ForEach-Object {
        $name = $_.FullName.Substring($root.Length).Replace('\', '/')
        $hash = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256 -ErrorAction Stop).Hash
        "$($hash.ToLowerInvariant())  $name"
    }
```

按相对路径与对应清单逐行核对。应有 13 行，文件名和每个文件的哈希值都应匹配。若有多余、缺失或哈希不同的文件，请先确认安装清单 ID 和版本，再检查具体差异。

</details>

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

仓库供源码审阅，未附插画、纹理、预览图、MP4 和制作工具。单独下载仓库无法播放完整壁纸。

如果已有完整的 V1.0 网页版，可直接用支持 WebGL 2 的浏览器打开壁纸目录中的 `index.html`。如需用仓库中的代码离线预览，请将同版本的 `assets/` 文件夹和 `cover.jpg` 复制到本地的 `runtime/` 下，与 `index.html` 放在同一级目录，再打开该入口。预览图仅供壁纸管理界面使用，无需将美术资源提交到仓库。

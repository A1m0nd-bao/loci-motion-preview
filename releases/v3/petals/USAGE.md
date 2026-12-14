# 花瓣飘落 · 透明图层

独立条目 `sipplay-petals`（编号 `W3-15`）。

## 文件说明
- `petals.html`：正式交付的透明背景叠层文件（下载链接指向此文件）。页面与动效层均为透明，不画宿主背景，置于有宽高的容器或 iframe 内即可铺满；`pointer-events: none`，不阻挡下层点击与滚动。
- `index.html`：站点预览版，仅将 `html` / `body` 背景改为 `#000000` 以便深色底查看。
- `source.zip`：完整交付包（包含以上文件与本说明）。

## 适配与控制
- 通过 `ResizeObserver` / `resize` / `orientationchange` 自动适配容器尺寸变化。
- 页面不可见（`document.hidden`）或系统开启 `prefers-reduced-motion: reduce` 时自动暂停。
- 预览时可按 `Space` 键切换暂停 / 恢复。

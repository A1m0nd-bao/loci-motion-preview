# 回复灵感 · 弹窗动效 (Motion + 精简 Lottie)

- **组件 ID**: `sipplay-reply-inspiration-popups` (`W3-31`)
- **尺寸**: `860 × 380`（不含聊天框，仅包含 3 个回复灵感弹窗卡片 + 剩余次数提示 + `36×36` 圆角矩形触发灯泡按钮 `radius: 10px`）
- **灯泡按钮三态逻辑**：
  1. **生成弹出态 (`generating`)**：仅在 3 个弹窗依次弹出期间灯泡点亮发光（粉紫实心 + 闪电弹跳），弹出完成后自动恢复原灰线框常态。
  2. **常态点击态 (`normal`)**：手动点击灯泡弹出窗口后，灯泡立即置灰不可点（`is-disabled`），弹窗收起后恢复常态。
  3. **提示使用态 (`hint`)**：弹窗未弹出时，灯泡以中快节奏（`0.86s` 循环）在灰线框与粉紫发光之间闪动，提示按钮可点击；点击后立即停止闪动并弹出窗口。
- **交付物**：
  - `index.html` / `reply-inspiration-popups.html`：Motion 11.18.0 离线单文件
  - `reply-inspiration-popups.json`：裁剪至 `861×356` 仅弹窗区域的纯矢量 Lottie JSON
  - `reply-inspiration-popups.lottie`：裁剪后的 dotLottie 压缩包（6.1 KB）

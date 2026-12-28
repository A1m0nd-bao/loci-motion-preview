# 回复灵感 · 弹窗动效 (Motion + 精简 Lottie)

- **组件 ID**: `sipplay-reply-inspiration-popups` (`W3-31`)
- **尺寸**: `860 × 380`（不含聊天框，仅包含 3 个回复灵感弹窗卡片 + 剩余次数提示 + 触发灯泡按钮）
- **交互与动效参数**（对齐原 60fps Lottie）：
  - 点击灯泡触发单次粉紫发光脉冲（3.1s 慢淡出）
  - 3 张建议卡片由下至上依次从灯泡中心弹出：错峰 `70ms`，时长 `520ms`，缓动 `cubic-bezier(0.16, 1, 0.3, 1)`，缩放 `[0.14, 0.30] → [1, 1]`
  - 右上角 `5 free tries left` 在 `360ms` 后上移淡入
- **交付物**：
  - `index.html` / `reply-inspiration-popups.html`：Motion 11.18.0 离线单文件
  - `reply-inspiration-popups.json`：裁剪至 `861×356` 仅弹窗区域的纯矢量 Lottie JSON
  - `reply-inspiration-popups.lottie`：裁剪后的 dotLottie 压缩包（6.1 KB）

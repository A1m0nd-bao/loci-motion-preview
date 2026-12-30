# W3-26 · 个人主页动效 · 深海水母（Midnight Bloom · 3 层解耦架构）

已对齐至 Sipplay 个人主页标准 3 层架构：

- **Layer 1 · 纯背景层 (`z-index: 1`)**：`web-detail-v7.mp4?v=7`（网页）/ `mobile-detail-v7.mp4?v=7`（手机）— 纯氛围背景 H.264 MP4，不含头像框。
- **Layer 2 · 业务头像与 UI (`z-index: 2`)**：真实圆形头像、昵称、UID、关注按钮。
- **Layer 3 · 独立透明头像框 (`z-index: 3`)**：`frame.png` / `avatar-frame.html` — 绑定在 `.avatar-wrap` 正中（`width: 146%; height: 146%`），前景装饰永远压在头像边缘前方，支持聊天/评论/资料卡多尺寸复用。

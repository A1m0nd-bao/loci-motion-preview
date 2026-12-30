# W3-22 · 个人主页动效 · 碎金星环（Champagne Orbit · 3 层解耦架构）

已对齐至 Sipplay 个人主页标准 3 层架构：

- **Layer 1 · 纯背景层 (`z-index: 1`)**：`bg-layer.html` / `SipplayProfileLayeredFX.mountBackground(cv, { theme: 'golddust' })` — 1:1 等比无拉伸纯氛围背景，不含头像框。
- **Layer 2 · 业务头像与 UI (`z-index: 2`)**：真实圆形头像、昵称、UID、关注按钮。
- **Layer 3 · 独立透明头像框 (`z-index: 3`)**：`avatar-frame.html` / `SipplayProfileLayeredFX.mountAvatarFrame(cv, { theme: 'golddust' })` — 绑定在 `.avatar-wrap` 正中（`width: 181.82%; height: 181.82%`），前景流光与装饰永远压在头像边缘前方，支持聊天/评论/资料卡多尺寸复用。

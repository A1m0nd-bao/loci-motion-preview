# SipPlay SwiftUI Motion Handoff (P-04 · 对应 W3-03 等)

从 Web Motion 原版（`sipplay-mobile-input-bar.html` / `loci-motion-preview`）逐帧移植的 **原生 SwiftUI 实现**（iOS 17+，零第三方依赖，仅依赖 SwiftUI `Canvas` / `Animatable` / `TimelineView` / `DragGesture`）。

## 包含文件

- `SipplayMobileInputBar.swift` — **W3-03** 手机输入框三态完整实现：
  - 底对齐向上生长：`input`（`102pt`, `r=20`）↔ `idle`（`55pt`, `r=26.5`）↔ `record`（`102pt`, `r=20`）
  - 展开 `0.30s` / 收起 `0.24s`，曲线 `[0.22, 0.9, 0.28, 1.0]`，`#1B1818 @ 80%`
  - **W2-01**：`+` / 置灰 `↑` / `#CF78F4 → #EC5844` 渐变 `↑` 原位路径变形（`0.36s`）
  - **W2-04**：麦克风 ↔ 键盘原位路径变形（`0.42s` `[0.4, 0, 0.2, 1]`）
  - **W2-05**：44 根竖条实时波形（完整保留原始 `WAVE_HEIGHTS` 与 `6.9s` `demoLevel(t)` 节拍包络）+ 短按(`≤160ms`)/长按(`>160ms`) + 上滑 `≥56pt` 取消态
  - **W3-13**：灵感灯泡（粉紫渐变 + 内发光 + 闪电弹簧闪烁）
- `MotionComponents.swift` — 常用 SipPlay 动效组件库：
  - **W1-02** `ImageSipLoadingView`（`125×125`, `rx=16` 生图流光吸饮）
  - **W1-16** `OrganicVoiceWaveView`（5 根竖条 `4.8s` 自然说话节奏）
  - **W2-02** `LikeHeartButton`（`#EB5A4E` 填色弹跳 + 6 颗放射火花）
  - **W2-05** `VoiceInputWaveformView`（44 根输入波形）
  - **W2-06** `GiftPopButton`（礼盒待机微闪 + 点击回弹）
  - **W2-07** `PaperPlaneButton`（纸飞机回拉起飞 `0.76s`）
  - **W3-12 / M-07** `DotsOrbitLoader`（三点水平轮转 `1.8s`）
  - **M-02** `.staggerEntrance(index:)`（错峰入场 `0.55s`）
  - **M-03** `PressBounceButtonStyle`（按压弹簧 `duration: 0.30, bounce: 0.30`）
- `DesignTokens.swift` — 配色与 `Color(hex:)` 辅助扩展
- `Assets/` — `avatar_jaylo.png`、`icon_chat_mojito.png`、`icon_gift.png`（放入 `Assets.xcassets` 同名 imageset 即可开箱使用）

## 快速接入

```swift
SipplayMobileInputBar(
    text: $draftMessage,
    selectedPersona: $selectedPersona,
    selectedModel: $selectedModel,
    isComposerFocused: $isComposerFocused,
    personas: ["Jaylo br...", "Almonds", "Guest"],
    models: ["Mojito", "Espresso", "Negroni"],
    onSendText: { /* 发送文字 */ },
    onSendVoice: { /* 发送语音 */ },
    onCancelVoice: { /* 取消语音 */ },
    onToggleBulb: { isOn in /* 切换灵感模式 */ },
    onTapPlus: { /* 更多操作 */ }
)
```

> 自动遵循系统 `@Environment(\.accessibilityReduceMotion)`。已在 iOS 26.4 SDK（`arm64-apple-ios17.0`）通过 `swiftc -typecheck` 零错误验证。

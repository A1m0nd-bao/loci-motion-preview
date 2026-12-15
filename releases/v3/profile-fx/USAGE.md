# Sipplay 个人主页动效 · 研发接入指南（React + Motion / Web / iOS / Android）

> **预览与开发彻底分离**：
> - 动效站预览页（`dist/index.html`）包含完整的模拟头像、作品列表、手机背景切换与兼容模式调试栏；
> - **研发下载源码包内的 `src/` 与 `standalone/` 不含任何模拟页面元素与预览控件**，开箱即用。

---

## 1. React + Motion 业务接入（Web / H5 / 跨端 WebView）

依赖：`react`、`react-dom`、`motion`（兼容 `motion/react`）。

```tsx
import { ProfileFxOverlay } from './src';

export function ProfileHeader({ tier }: { tier: 'vip' | 'intermediate' | 'none' }) {
  const effect = tier === 'vip' ? 'butterfly' : tier === 'intermediate' ? 'meteor' : 'none';

  return (
    <div style={{ position: 'relative', height: 156, overflow: 'hidden' }}>
      {/* 你的真实业务 UI（头像、昵称、关注按钮等）放在 zIndex: 2 */}
      <ProfileFxOverlay
        effect={effect}
        platform="auto"      // 自动识别 web / ios / android
        layout="auto"        // web 端用 1060x156 自适应宽；移动端用 390x230 基准比例
        compatMode="auto"    // 自动降级策略（Canvas 2D -> 透明视频 -> 静态 PNG）
        assetsBaseUrl="/fx"  // 存放 assets/ 与 fallback/ 的静态目录
        knockout={true}      // 默认柔化避让头像/文字/关注区；若布局改版可传 false 或自定义 safeZones
      />
    </div>
  );
}
```

### Props 说明

| Prop | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `effect` | `'butterfly' \| 'meteor' \| 'none'` | `'butterfly'` | 会员蝶恋 / 中级流星雨 / 无动效（`AnimatePresence` 平滑切换） |
| `platform` | `'auto' \| 'web' \| 'ios' \| 'android'` | `'auto'` | 运行端识别（也可手动强制指定用于调试） |
| `layout` | `'auto' \| 'web' \| 'mobile'` | `'auto'` | 基准比例：`web` 为 156px 顶栏自适应宽，`mobile` 为 390×230 比例 |
| `compatMode` | `'auto' \| 'canvas' \| 'video' \| 'fallback'` | `'auto'` | 兼容模式开关 |
| `paused` | `boolean` | `undefined` | 受控暂停/恢复；不传时由 `autoplay` 决定 |
| `speed` | `number` | `1` | 播放倍速 |
| `knockout` | `boolean` | `true` | 是否启用安全区镂空遮罩 |
| `safeZones` | `SafeZonesConfig \| null` | `null` | 自定义头像/昵称/数据/按钮的避让坐标 |
| `assetsBaseUrl` | `string` | `'.'` | `assets/` 与 `fallback/` 静态资源前缀 |

---

## 2. 三端兼容模式矩阵

| 运行端 | 首选模式 | 备选透明视频模式 | 静态兜底 | 关键坑位规避 |
|---|---|---|---|---|
| **Web（桌面/移动浏览器）** | `canvas`（Canvas 2D 自适应宽度） | `video-vp9`（`assets/web/*.webm`） | `fallback/web-*.png` | 不把固定 1060px WebM 横向拉伸；`ResizeObserver` 随父容器重排 |
| **iOS（Native / WKWebView）** | Native `AVPlayerLooper` 播 `assets/mobile/*.mov`（HEVC Alpha）；WebView 内走 `canvas` | `video-hevc`（`.mov`） | `fallback/mobile-*.png` | 禁止在 iOS 上播放 VP9 WebM（Safari/WKWebView 无 Alpha 透明）；开启减弱动态或低电量模式自动降级 PNG |
| **Android（Native / WebView）** | WebView 内走 `canvas`（避开硬解丢 Alpha）；Native 用 Media3 + `TextureView`（`isOpaque = false`）播 `.webm` | `video-vp9`（`assets/mobile/*.webm`） | `fallback/mobile-*.png` | **禁止使用 `SurfaceView` 叠加透明视频**；部分机型 VP9 硬解会变黑底，遇错/黑底时立即回退 `canvas` 或静态 PNG |

---

## 3. 非 React / iframe / 原生 WebView 透明叠层接入

直接下载使用 `standalone/sipplay-profile-fx-transparent.html`（单文件自包含、透明底、`pointer-events: none`、无任何模拟 UI）：

```html
<iframe
  src="./sipplay-profile-fx-transparent.html?platform=mobile&effect=butterfly"
  allowtransparency="true"
  style="position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent;pointer-events:none"
></iframe>
```

支持 URL 参数：`effect=butterfly|meteor`、`platform=web|mobile`、`knockout=0|1`、`speed=1`。

---

## 4. 原生端示例代码

* **iOS（SwiftUI / UIKit）**：见 `examples/ios/ProfileFxOverlayView.swift`
* **Android（Kotlin / Media3 + WebView 兜底）**：见 `examples/android/ProfileFxOverlayView.kt`
* **React 业务最小接入**：见 `examples/react/ProfileHeaderExample.tsx`

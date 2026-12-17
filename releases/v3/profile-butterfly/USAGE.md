# Sipplay 个人主页动效 · 蝶恋【月费会员 · $15.99】

> **预览与开发彻底分离**：
> - 动效站预览页（`index.html`）含完整模拟主页 UI（头像、昵称、作品列表、手机背景切换与三端兼容模式模拟）；
> - **下载源码包与透明叠层 HTML（`sipplay-profile-butterfly-transparent.html`）零模拟页面元素**，研发可直接接入。

---

## 1. React + Motion 业务接入

依赖：`react`、`react-dom`、`motion`（兼容 `motion/react`）。

```tsx
import { ButterflyProfileFx } from './src';

export function ProfileHeader({ isMobileLayout = false }: { isMobileLayout?: boolean }) {
  return (
    <div style={{ position: 'relative', height: isMobileLayout ? 230 : 156, overflow: 'hidden' }}>
      {/* 你的真实业务 UI 放在 zIndex: 2 */}
      <ButterflyProfileFx
        platform="auto"      // 自动探测 web / ios / android
        layout={isMobileLayout ? 'mobile' : 'web'}
        compatMode="auto"    // 自动选优：Canvas 2D -> 透明视频 -> 静态 PNG 降级
        assetsBaseUrl="/fx"
        knockout={true}      // 可选传 safeZones 自定义避让区，或 false 关闭
        borderOpacity={0.5}  // 0~1 可调蝴蝶边框透明度
      />
    </div>
  );
}
```

---

## 2. 三端兼容模式矩阵

| 运行端 | 首选渲染模式 | 备选透明视频 | 静态兜底 |
|---|---|---|---|
| **Web（桌面/移动浏览器）** | Canvas 2D（`156px` 顶栏自适应宽） | `assets/web/butterfly.webm`（VP9 Alpha） | `fallback/web-butterfly.png` |
| **iOS（Native / WKWebView）** | Native `AVPlayerLooper` 播 `assets/mobile/butterfly.mov`（HEVC Alpha）；WebView 内走 Canvas 2D | `assets/mobile/butterfly.mov` | `fallback/mobile-butterfly.png` |
| **Android（Native / WebView）** | WebView 内走 Canvas 2D（规避部分机型硬解 VP9 丢 Alpha 变黑底）；Native 用 Media3 + `TextureView`（`isOpaque = false`） | `assets/mobile/butterfly.webm`（VP9 Alpha） | `fallback/mobile-butterfly.png` |

---

## 3. 非 React / iframe / WebView 透明叠层

```html
<iframe
  src="./sipplay-profile-butterfly-transparent.html?platform=web"
  allowtransparency="true"
  style="position:absolute;inset:0;width:100%;height:156px;border:0;background:transparent;pointer-events:none"
></iframe>
```

---

## 4. 三端示例代码

- React 接入示例：`examples/react/ProfileHeaderExample.tsx`
- iOS 原生 SwiftUI / UIKit：`examples/ios/ProfileFxOverlayView.swift`
- Android 原生 Kotlin（Media3 TextureView + WebView 兜底）：`examples/android/ProfileFxOverlayView.kt`

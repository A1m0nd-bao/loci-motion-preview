# Sipplay · 心动涂鸦【月费会员 · $15.99】

Love Notes · 玫粉手绘双心、霓虹笔迹与头像角标。8 秒无声循环，30 fps。权益由业务系统判断，界面使用独立透明层。

## React + Motion

将 src 置于项目内，安装 react、react-dom、motion。将 fallback 复制到静态资源目录 /fx 下。

```tsx
import { ProfileFxOverlay } from './src';
export function ProfileDecoration({ mobile = false }) {
  return <div style={{position:'absolute', inset:0, pointerEvents:'none',
    height:mobile ? 'auto' : 156, aspectRatio:mobile ? '390 / 230' : undefined, bottom:'auto'}}>
    <ProfileFxOverlay effect="loveletter" layout={mobile ? 'mobile' : 'web'} assetsBaseUrl="/fx" compatMode="canvas" />
  </div>;
}
```

## 预览与适配

预览用 index.html。生产包内 standalone/sipplay-profile-loveletter-transparent.html 为独立透明层，手机端加 ?platform=mobile。请置于人像和头像上层、昵称及关注按钮下层。头像中心与半径在 Web 为 (76,76,44)，手机为 (48,148,32)，布局变化时通过 safeZones 调整。手机使用 390 × 230 设计比例，Web 使用 1060 × 156 设计基准。预留区域基于布局坐标，不追踪照片人脸。

## 播放资源

网站源码包采用 Canvas 2D 透明层，支持 Web、iOS 和 Android WebView。减少动态效果或无法使用 Canvas 时使用 fallback 目录下对应的 PNG。

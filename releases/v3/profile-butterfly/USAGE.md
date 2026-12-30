# W3-18 · 个人主页动效 · 蝶恋（Butterfly Kiss · 3 层解耦架构样板）

本组件已从「单条合层不透明 MP4」升级为 **3 层解耦结构**，彻底解决头像框蝴蝶被人物头像遮挡、以及换分辨率/复用头像框错位的问题。

## 层级结构

| 层级 | `z-index` | 职责 | 交付文件 |
| :--- | :---: | :--- | :--- |
| **Layer 1 · 纯背景层** | `1` | 氛围底光、丝带流光、角落蕾丝与远景漂浮蝴蝶（**不含头像环与主角蝴蝶**） | `bg-butterfly-layer.html` / `ButterflyLayeredFX.mountBackground()` |
| **Layer 2 · 头像与业务 UI** | `2` | 真实圆形头像、昵称、UID、统计数据、Follow 按钮 | 业务端原生/前端组件 |
| **Layer 3 · 独立透明头像框** | `3` | 绑定在 `.avatar-wrap` 正中（`width: 181.82%; height: 181.82%`），包含 3 圈玫瑰金流光环 + **前景停落蝴蝶**（永远压在头像边缘前方） | `avatar-frame-butterfly.html` / `ButterflyLayeredFX.mountAvatarFrame()` |

## 接入方式

```html
<div class="profile-banner" style="position:relative;overflow:hidden">
  <!-- Layer 1: Pure Background -->
  <canvas id="bg-canvas" style="position:absolute;inset:0;width:100%;height:100%;z-index:1"></canvas>

  <!-- Layer 2 + Layer 3 -->
  <div class="avatar-wrap" style="position:relative;width:88px;height:88px;z-index:2">
    <img class="avatar" src="..." style="width:100%;height:100%;border-radius:50%;position:relative;z-index:2" />
    <canvas id="frame-canvas" style="position:absolute;left:50%;top:50%;width:181.82%;height:181.82%;transform:translate(-50%,-50%);z-index:3;pointer-events:none"></canvas>
  </div>
</div>

<script src="butterfly-layered-engine.js"></script>
<script>
  const bg = ButterflyLayeredFX.mountBackground(document.getElementById('bg-canvas'), { platform: 'web' });
  const frame = ButterflyLayeredFX.mountAvatarFrame(document.getElementById('frame-canvas'));
  // 同一时钟驱动两层，严格同步
  let t = 0, last = 0;
  function tick(now) {
    if (last) t = (t + (now - last) / 1000) % 8;
    last = now;
    bg.render(t);
    frame.render(t);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
</script>
```

## 客户端原生资产落地建议
- **Layer 1 纯背景**：导出无头像框的纯氛围 H.264 MP4（`80–180 KB`），`cover` 铺底。
- **Layer 3 独立透明头像框**：导出 `240×240` 正方形透明资产（Lottie / `.lottie` / 透明 WebP / PAG / VAP），按 `1.82×` 头像尺寸居中叠在头像上方，一套资产即可通吃个人主页、聊天列表、评论区与资料卡。

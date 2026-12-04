# Auto Photos · 主动收图引导

打开 `index.html` 预览；`auto-photos.html` 与它是同一份独立单文件，无外部资源。

- 页面标题为「SipPlay · Auto Photos 引导」。图形视窗 313×240，页面画布 280×240。
- 引导约 5.6 秒，默认循环。约 1.00 秒打开 5/5 开关，约 1.38 秒演示开关退场；文案上移 576 毫秒（缓动 cubic-bezier(.4, 0, .2, 1)）；用户消息约 2.02 秒进入，角色回复约 2.39 秒进入，图片与聊天上移约 2.92 秒（上移 640 毫秒）。
- 点击手势出现在约 0.77–1.34 秒，位置在 5/5 右下角（161.6932 / 70.3567）。Lottie 与播放器已内嵌。
- 打开后徽章变为粉色，胶囊填充为 `#ED78F4`、透明度 23%。没有独立的滚动流光层，也没有流光开关。
- 页面下方有「重新演示」和「暂停 / 播放」。
- 单文件 521,649 字节。本包未改用户交来的 HTML。
- 支持系统「减少动态效果」：不循环、不显示手势。关闭态会停在第 0 毫秒，此时演示内容透明度为 0，卡片看起来是空的；打开开关后会跳到约 4 秒的出图画面。未在真机系统设置里复验。

相对现网 `?v=20261126-copy`：改为默认循环；去掉收起/展开、底部流光开关、变速档位，以及 `reset` / `setCollapsed` / `toggleActual` / `flow` API。

```js
window.preview.seek(1400); // 毫秒，暂停到指定帧
window.preview.replay();
window.preview.pause();
window.preview.play();
window.preview.setLoop(false);
window.preview.setSpeed(1.5);
window.preview.time;
window.preview.phase;
window.preview.switch; // 当前开关是否打开
```

这是引导与开关的前端演示，真实收图能力和业务状态需由宿主接入。
未单独验收原生 App 播放器或真机 WebView。

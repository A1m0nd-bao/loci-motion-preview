# 圣诞底部 Tab · 小剧场

2026-12-07，Web v3 新增。名称中的「V2」是本组件的制作迭代版，不是动效站的 Web v2 批次。

## 文件

- index.html：动效站预览，仅保留底栏，已移除标题、说明、状态、工具栏与页脚。接受 compact / embed 参数。仅此文件附加站内控制桥接，使暂停、继续及变速覆盖 Shadow DOM 中的动画。
- sipplay-christmas-bottom-bar-v2.html：同样为无演示文案的单文件版，可离线使用；原贴图、组件几何和运动代码保持不变。
- sipplay-christmas-bar-v2.js：内嵌素材的 Web Component，无第三方运行库。
- sipplay-christmas-bottom-bar.html / sipplay-christmas-bar.js：上一版，供页脚对比。
- source.zip：上述文件与两版原始制作说明。

## 接入

加载 sipplay-christmas-bar-v2.js 后使用 <sipplay-christmas-bar value="home" speed="1"></sipplay-christmas-bar>。元素保持 375:106 比例，建议 width:375px;max-width:100%。不要同时加载两版组件脚本。

value 取 home / chat / add / user；外部赋值不发送业务事件。用户切换触发 nav-change，detail 包含 value、previous、index、label。宿主负责路由、底部定位、安全区；不等待装饰动画结束才处理导航。重复点击只重播，不重复导航事件。

所有图标保持原色，以暖光与标记表示选择。小屋主动作680ms、花环800ms、挂饰880ms、雪人760ms，炊烟等细节最迟约1.23秒结束，无默认常驻循环。点击切换、重复点击重播，支持方向键与系统减少动态。站内预览的播放控制由站点提供，不再在动效内部重复显示。隐藏、移除、减少动态时清理动画。

reduced 属性存在即减少动态，系统设置同时生效。保留静态选择，不播放装饰运动。

## 验证边界

Web HTML / SVG组件，不是Lottie、视频或原生App交付。页面中的图片已经内嵌，约3.16MB；本次不重绘、不压缩素材，不更改已确认运动。原生iOS / Android、Safari与真机性能未验收；v1 / v2冻结总交付包不变。

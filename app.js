import { createPageController } from './page-controller.js?v=christmas-invitation-20261207-r1';
import { motionMotions } from "./motion/catalog.js?v=20261211-dots-orbit";
import { renderFamilyPanel } from "./lottie-families.js?v=20261030-isolated";
import { setupConvertedWindow, showConvertedEntry } from "./motion-lottie-window.js?v=20261201-quiet";
import { entriesForNumber, motionCatalogReady, motionSearchTokens, setMotionCatalog } from "./motion-numbers.js?v=20261201";
import { webMotions } from "./web-components/catalog.js?v=20261029-release-v1";
import { createWebController, copyExample, downloadExample, setupWebDetail, getWebValues, syncWebBackgrounds } from "./web-components/integration.js?v=preview-viewport-20261126";
import { clearItemComments, mountItemComments } from "./comments/item-comments.js?v=preview-fit-20261126";
import { fitWebFrame, pagePreviewURL, pageSceneSize } from "./page-preview.js?v=reply-mobile-20261228";

if (import.meta.env?.DEV) document.querySelector("#motionStudioLocal").hidden = false;

const isInteractiveKind = kind => kind === "web" || kind === "web-page" || kind === "motion";
let selectedWebRelease = "all";
let selectedLottieColumn = "product";
let selectedRefFilter = "all";

const isReferenceItem = (item) => Boolean(item && (item.isReference || item.category === "精选参考"));
function isWebFormat(item) {
  return item?.kind === "web" || item?.kind === "web-page";
}
function deliveryKindKey(item) {
  return isWebFormat(item) ? "web" : (item.kind || "practice");
}
const getDeliveryMotions = () => {
  const library = motions.filter((item) => !isReferenceItem(item) && !isWebFormat(item));
  return orderDeliveryMotions([...library, ...publishedWebItems()]);
};
const publishedV2 = [
  {
    "id": "sipplay-plus-arrow-toggle",
    "name": "加号与发送箭头 · 三态切换",
    "note": "加号 / 不可发送 / 可发送 · 原位变形，0.36 秒利落起步、柔和收尾",
    "file": "./releases/v2/plus-arrow/index.html",
    "download": "./releases/v2/plus-arrow/plus-arrow.html",
    "symbol": "↑",
    "tags": "加号 发送 箭头 三态",
    "published": true
  },
  {
    "id": "sipplay-like-heart",
    "name": "心动点赞",
    "note": "16 / 18 / 20 像素 · 红色 #EB5A4E，轻收、小跳与自下而上填充",
    "file": "./releases/v2/like-heart/index.html?v=red-20261124",
    "download": "./releases/v2/like-heart/like-heart.html?v=red-20261124",
    "symbol": "♡",
    "tags": "点赞 爱心 心动 红色 18px",
    "published": true
  },
  {
    "id": "sipplay-strength-cup",
    "name": "强度滑块液面联动",
    "note": "自由拖动、松手吸附 · 液面缓动、冰块与柠檬联动",
    "file": "./releases/v2/strength-cup/index.html",
    "download": "./releases/v2/strength-cup/strength-cup.html",
    "symbol": "◒",
    "tags": "强度 液面 滑块 酒杯 冰块 柠檬",
    "published": true
  },
  {
    "id": "sipplay-mic-keyboard-toggle",
    "name": "麦克风与键盘切换",
    "note": "话筒收拢为按键，支架展为空格键 · 0.42 秒自然衔接",
    "file": "./releases/v2/mic-keyboard/index.html",
    "download": "./releases/v2/mic-keyboard/mic-keyboard.html",
    "symbol": "◉",
    "tags": "麦克风 键盘 语音 输入 切换",
    "published": true
  },
  {
    "id": "sipplay-voice-input-wave",
    "name": "语音正在输入",
    "note": "声波原位错峰起落 · 强弱交替，停顿柔和收低",
    "file": "./releases/v2/voice-input/index.html",
    "download": "./releases/v2/voice-input/voice-input.html",
    "symbol": "≋",
    "tags": "语音 输入 声波 说话",
    "published": true
  },
  {
    "id": "sipplay-gift-pop",
    "name": "礼盒轻弹",
    "note": "常态三颗星辰错落闪烁 · 快节奏轻弹迸发璀璨星芒与光斑",
    "file": "./releases/v2/gift-pop/index.html",
    "download": "./releases/v2/gift-pop/gift-pop.html",
    "symbol": "✧",
    "tags": "礼物 礼盒 星光 星辰 悬停 点击 斜开 迸发 闪烁 星芒 gift pop",
    "published": true
  },
  {
    "id": "sipplay-paper-plane",
    "name": "纸飞机起飞",
    "note": "点击触发 · 向右上飞出，从左下柔和归位",
    "file": "./releases/v2/paper-plane/index.html",
    "download": "./releases/v2/paper-plane/paper-plane.html",
    "symbol": "➤",
    "tags": "纸飞机 发送 点击 消息",
    "published": true
  },
  {
    "id": "sipplay-image-arrow-toggle",
    "name": "图片箭头切换",
    "note": "点击切换左右方向 · 箭头自然变向、柔和落位",
    "file": "./releases/v2/image-arrow/index.html",
    "download": "./releases/v2/image-arrow/image-arrow.html",
    "symbol": "↔",
    "tags": "图片 箭头 切换 左右",
    "published": true
  },
  {
    "id": "sipplay-relic-journey",
    "name": "Relic Journey · 活动页",
    "note": "Lv1–40 扩展版 · Lv20 后迷雾散开无缝续接酒红蜡滴路径，全英文界面，支持 Lv21–40 随机/可配置排布。",
    "file": "./releases/v2/relic-journey/index.html?v=relic-lv40-20261225",
    "download": "./releases/v2/relic-journey/index.html?v=relic-lv40-20261225",
    "symbol": "✦",
    "tags": "活动页 遗物 Relic Journey",
    "published": true
  },
  {
    "id": "sipplay-paid-reward",
    "name": "付费权益奖励",
    "note": "锁扣解锁、待领取与已领取 · 6款宝石与双色系切换、会员联动、红点与横向流光",
    "file": "./releases/v2/paid-reward/index.html",
    "download": "./releases/v2/paid-reward/paid-reward.html",
    "symbol": "✦",
    "tags": "付费 权益 会员 战令 签到 宝石 解锁 领取 光效 gem reward",
    "published": true
  },
  {
    "id": "sipplay-pin-toggle-v2",
    "name": "图钉选中切换",
    "note": "点击切换固定状态 · 已固定使用新版空心图钉",
    "file": "./releases/v2/pin-toggle/index.html",
    "download": "./releases/v2/pin-toggle/pin-toggle.html",
    "symbol": "⌖",
    "tags": "图钉 置顶 固定 pin 空心 切换",
    "published": true
  },
  {
    "id": "sipplay-reward-ticket",
    "name": "邀请奖励卡券",
    "note": "常态月光银丝微芒 · 悬停礼盒轻弹掀盖、标签微摆、彩带向右伸展、白色斜光穿梭",
    "file": "./releases/v2/reward-ticket/index.html",
    "download": "./releases/v2/reward-ticket/reward-ticket.html",
    "symbol": "🎟",
    "tags": "邀请 奖励 卡券 礼盒 彩带 流光 礼物 ticket reward",
    "published": true
  },
  {
    "id": "sipplay-chest-burst",
    "name": "独立宝箱错落展开",
    "note": "蓄力微蹲・弹开物理・彩带纸屑从中心错落升腾展开与优雅吸回",
    "file": "./releases/v2/chest-burst/index.html",
    "download": "./releases/v2/chest-burst/chest-burst.html",
    "symbol": "🎁",
    "tags": "宝箱 礼盒 展开 开启 弹出 彩带 纸屑 错落 礼物 chest box",
    "published": true
  },
  {
    "id": "sipplay-confetti-fireworks",
    "name": "物理礼花庆典系统",
    "note": "真实物理礼花庆典 · 四角礼花筒与中心放射双模式，彩带翻卷飘落与重力漫天消散",
    "file": "./releases/v2/confetti-fireworks/index.html",
    "download": "./releases/v2/confetti-fireworks/confetti-fireworks.html",
    "symbol": "🎉",
    "tags": "礼花 烟花 庆典 彩带 纸屑 粒子 喷射 爆开 物理 confetti fireworks",
    "published": true
  },
  {
    "id": "sipplay-ticket-tear",
    "name": "票券撕副券 · 动态名额联动",
    "note": "521×285 撕开副券 · 物理网格弯折算法、Motion 规范弹簧名额槽波浪传递、一键复制邀请码",
    "file": "./releases/v2/ticket-tear/index.html",
    "download": "./releases/v2/ticket-tear/ticket-tear.html",
    "symbol": "🎟",
    "tags": "票券 撕票 兑换 邀请码 名额 弹簧 动效 ticket tear",
    "published": true
  },
  {
    "id": "sipplay-character-select",
    "name": "页面入场与角色选择",
    "note": "轻量版 · 442 KB 单文件，三种性别、人物高亮、选择后启用 Play Now 与重置。",
    "file": "./releases/v2/character-select/index.html?v=final-sync-20261125",
    "download": "./releases/v2/character-select/character-select.html?v=final-sync-20261125",
    "symbol": "👥",
    "tags": "角色选择 性别 入场 分镜 立绘 自然光感 non-binary character select",
    "published": true
  },
  {
    "id": "sipplay-reward-celebration",
    "name": "奖励庆祝与聚光背光",
    "note": "双宝石与单宝石动态聚光庆祝 · 644×644 绚丽聚光背光、星芒散射与数字步进",
    "file": "./releases/v2/reward-celebration/index.html",
    "download": "./releases/v2/reward-celebration/reward-celebration.html",
    "symbol": "✨",
    "tags": "奖励 庆祝 聚光 背光 宝石 结算 弹窗 celebration backglow reward",
    "published": true
  },
  {
    "id": "sipplay-chest-two-state",
    "name": "豪华奖励迸发 · 宝箱两态",
    "note": "760×685 完整两态编排 · 内部蓄力挤压、开盖全屏震颤、光柱爆发、卡券与水晶离散迸发",
    "file": "./releases/v2/chest-two-state/index.html",
    "download": "./releases/v2/chest-two-state/chest-two-state-motion.html",
    "symbol": "🎁",
    "tags": "宝箱 奖励 迸发 开盖 迎新 礼包 卡券 动效 chest welcome gift burst",
    "published": true
  },
  {
    "id": "sipplay-invitation-code",
    "name": "输入邀请码 · 邀请信函与蓝宝石雨",
    "note": "375×812 移动端端内流程 · 初始输入态、错误抖动提示、火漆印章物理溶解、信纸滑出、蓝宝石高脚杯粒子碰撞",
    "file": "./releases/v2/invitation-code/index.html",
    "download": "./releases/v2/invitation-code/invitation-code-motion.html",
    "symbol": "✉️",
    "tags": "邀请码 信封 火漆 蓝宝石 奖励 兑换 秋日 落叶 invitation code sapphire",
    "published": true
  },
  {
    "id": "sipplay-maple-gift-pop",
    "name": "枫叶礼盒轻弹",
    "note": "35×29 枫叶礼盒，独立于 32×26 原礼盒。星辰闪烁，0.48 秒轻弹，枫叶轻颤。浏览器核对了重复播放、四次连点、375px 布局与 Enter 重播。一次窄屏鼠标自动化超时未解决。不是穷尽或逐帧验收。",
    "file": "./releases/v2/maple-gift-pop/index.html",
    "download": "./releases/v2/maple-gift-pop/maple-gift-pop.html",
    "symbol": "🍁",
    "tags": "枫叶 礼盒 星辰 轻弹 点击 迸发 maple gift leaf",
    "published": true
  },
  {
    "id": "sipplay-reward-ticket-pumpkin",
    "name": "奖励票券 · 红金南瓜弹跳",
    "note": "167×36 红金票，独立于邀请奖励卡券和红金南瓜 Ease-Out。南瓜在票外跳一次更高的弧，茎尖可越出票边，落地后停住。吊牌只跟一下。悬停加点击不排第二跳。",
    "file": "./releases/v2/reward-ticket-pumpkin/index.html",
    "download": "./releases/v2/reward-ticket-pumpkin/reward-ticket-pumpkin.html",
    "symbol": "🎃",
    "tags": "奖励 票券 南瓜 弹跳 吊牌 红金 飘带 pumpkin bounce ticket harvest",
    "published": true
  },
  {
    "id": "sipplay-autumn-transparent-leaves",
    "name": "秋日落叶 · 透明图层",
    "note": "独立透明落叶层，铺满容器，不挡点击。目录预览是黑色底；下载文件背景透明。不是邀请函、礼盒或票券。",
    "file": "./releases/v2/autumn-transparent-leaves/index.html",
    "download": "./releases/v2/autumn-transparent-leaves/autumn-motion-transparent.html",
    "symbol": "🍂",
    "tags": "秋叶 落叶 透明 图层 autumn leaves transparent",
    "published": true
  },
  {
    "id": "sipplay-invitation-code-autumn",
    "name": "输入邀请码 · 秋日邀请函",
    "note": "375×812 v5 离线单文件，独立于原来的邀请信函。闭合、空输入、已填、成功与错误态。浏览器核对了四态、彩带半透明、侧叶错峰、背景落叶、8 位输入与混合粘贴、视口。IME 与 reduced-motion 未测。579588 字节，大于原件 384809。",
    "file": "./releases/v2/invitation-code-autumn/index.html",
    "download": "./releases/v2/invitation-code-autumn/invitation-code-motion.html",
    "symbol": "✉️",
    "tags": "邀请码 秋日 信封 落叶 蓝宝石 invitation autumn",
    "published": true
  },
  {
    "id": "sipplay-ticket-tear-autumn",
    "name": "票券撕副券 · 秋叶",
    "note": "541×289 秋叶撕副券，独立于原来的 521×285 撕副券。字体文字。浏览器看过 541、375、compact 和撕票，没有明显白边或双字。compact 很小。Linux 未测真正的 Apple SF Pro。",
    "file": "./releases/v2/ticket-tear-autumn/index.html",
    "download": "./releases/v2/ticket-tear-autumn/ticket-tear.html",
    "symbol": "🎟",
    "tags": "票券 撕票 秋叶 邀请码 320146 ticket tear autumn",
    "published": true
  },
  {
    "id": "sipplay-gems-pack-popup",
    "name": "50% OFF · Gems Pack Coupon",
    "note": "主窗口 0–400ms 先出现，400ms 起按钮和光一起进入。按钮单段，光只改透明度。v2 修了循环交接跳动。核对了初始和 3 次重播、375 和 reduced-motion。关闭热区仍会被 CTA 挡住，Enter 可用。不是全部交互都通过。",
    "file": "./releases/v2/gems-pack-popup/index.html",
    "download": "./releases/v2/gems-pack-popup/gems-pack-popup.html",
    "symbol": "✦",
    "tags": "弹窗 优惠券 宝石 50% OFF gems pack coupon popup",
    "published": true
  },
  {
    "id": "sipplay-welcome-gift-collect",
    "name": "豪华奖励迸发 · 收取",
    "note": "压缩更新版 · 奖励开箱、领取后收缩飞入目标，支持终点与收取速度配置。",
    "file": "./releases/v2/welcome-gift-collect/index.html?v=final-sync-20261125",
    "download": "./releases/v2/welcome-gift-collect/welcome-gift-collect.html?v=final-sync-20261125",
    "symbol": "🎁",
    "tags": "迎新 礼盒 收取 宝箱 贝塞尔 Claim welcome gift collect",
    "published": true
  },
  {
    "id": "sipplay-battlepass-pack-textured",
    "name": "战令礼包 · 贴图均衡版",
    "note": "279 KB · 宝箱蓄力开盖，红宝石错峰弹出与悬浮，领取按钮带按压和流光反馈。",
    "file": "./releases/v2/battlepass-pack-textured/index.html",
    "download": "./releases/v2/battlepass-pack-textured/battlepass-pack-motion-textured.html",
    "symbol": "✦",
    "tags": "战令 礼包 宝箱 红宝石 开盖 领取 贴图 均衡 battlepass pack textured",
    "published": true
  },
  {
    "id": "sipplay-invite-ticket-v13",
    "name": "活动页兑换码 · 自适应奖券",
    "note": "v17 · 桌面与手机自适应，支持待兑换、已兑换、已过期三态，以及兑换撕券和重播。",
    "file": "./releases/v2/invite-ticket-v13/index.html?v=responsive-v17-20261125",
    "download": "./releases/v2/invite-ticket-v13/invite-ticket-responsive-v17.html?v=20261125",
    "symbol": "✦",
    "tags": "活动页 兑换码 邀请码 奖券 撕券 自适应 桌面 手机 invite ticket responsive v17",
    "published": true
  },
  {
    "id": "sipplay-gem-bonus-composite",
    "name": "宝石加赠合成 · 单文件版",
    "note": "单文件交互演示 · 支持档位切换、标准数量与加赠数量合成、时间轴跳转和完整重播。",
    "file": "./releases/v2/gem-bonus-composite/index.html",
    "download": "./releases/v2/gem-bonus-composite/gem-bonus-composite.html",
    "symbol": "✦",
    "tags": "宝石 加赠 合成 奖励 档位 时间轴 重播 gem bonus composite",
    "published": true
  },
  {
    "id": "sipplay-red-gold-chest-v3",
    "name": "红金宝箱 · 跃起开箱",
    "note": "v10 · 点击开箱，固定铰链开盖与厚度箱体，支持重新打开。",
    "file": "./releases/v2/red-gold-chest-v3/index.html?v=chest-v10-20261125",
    "download": "./releases/v2/red-gold-chest-v3/red-gold-chest-v10.html?v=20261125",
    "symbol": "✦",
    "tags": "红金 宝箱 点击 开箱 蓝宝石 枫叶 奖励 chest opening red gold v5",
    "published": true
  },
  {
    "id": "sipplay-billionaire-button-lite",
    "name": "Billionaire · 按钮选中切换",
    "note": "自适应版 · 桌面 / 手机独立版式，点击选中切换，支持重播与慢放。",
    "file": "./releases/v2/billionaire-button-lite/index.html?v=responsive-buttons-r3-20261125",
    "download": "./releases/v2/billionaire-button-lite/billionaire-button-lite.html?v=responsive-buttons-r3-20261125",
    "symbol": "✦",
    "tags": "billionaire 按钮 选中 切换 弹簧 轻量 重播 慢速 button lite",
    "published": true
  },
  {
    "id": "sipplay-ice-hockey-button-lite",
    "name": "Ice Hockey · 按钮选中切换",
    "note": "自适应版 · 桌面 / 手机独立版式，点击选中切换，支持重播与慢放。",
    "file": "./releases/v2/ice-hockey-button-lite/index.html?v=responsive-buttons-r3-20261125",
    "download": "./releases/v2/ice-hockey-button-lite/ice-hockey-button-lite.html?v=responsive-buttons-r3-20261125",
    "symbol": "✦",
    "tags": "ice-hockey 按钮 选中 切换 弹簧 轻量 重播 慢速 button lite",
    "published": true
  },
  {
    "id": "sipplay-lifecycle-item-counter",
    "name": "Lifecycle Link · 道具数量",
    "note": "压缩版 · 蓝红道具独立计数、跨位数滚动与外框伸缩，支持连续更新和半速预览。",
    "file": "./releases/v2/lifecycle-item-counter/index.html?v=final-sync-20261125",
    "download": "./releases/v2/lifecycle-item-counter/item-counter.html?v=final-sync-20261125",
    "symbol": "✦",
    "tags": "Lifecycle Link · 道具数量 道具 数量 碰杯 弹窗",
    "published": true
  },
  {
    "id": "sipplay-cheers-popup",
    "name": "Sipplay Plus · 碰杯弹窗",
    "note": "3.9 秒碰杯循环 · 手腕不再拉伸，前臂随手自然跟随；保留双手淡入、杯沿闪光与暖色 / 淡紫背光。",
    "file": "./releases/v2/cheers-popup/index.html?v=cheers-wrist-20261207",
    "download": "./releases/v2/cheers-popup/cheers-popup.html?v=cheers-wrist-20261207",
    "symbol": "✦",
    "tags": "Sipplay Plus · 碰杯弹窗 道具 数量 碰杯 弹窗",
    "published": true
  }
];
const localDrafts = [];
const v2Entries = [...publishedV2, ...localDrafts];
const publishedV3 = [
  {
    "id": "sipplay-reply-inspiration-popups-mobile",
    "name": "回复灵感 · 手机端弹窗动效 (Motion)",
    "note": "手机端 341×48 候选卡（含铅笔图标、淡紫剩余次数胶囊、圆形灯泡，不含聊天框）：支持生成弹出（亮→复原）、常态点击（即置灰）、提示闪动三态。",
    "file": "./releases/v3/reply-inspiration-popups-mobile/index.html",
    "download": "./releases/v3/reply-inspiration-popups-mobile/reply-inspiration-popups-mobile.html",
    "symbol": "💡",
    "tags": "回复灵感 手机端 弹窗 引导 灯泡 Motion mobile reply inspiration popups",
    "published": true
  },
  {
    "id": "sipplay-reply-inspiration-popups",
    "name": "回复灵感 · 弹窗动效 (Motion)",
    "note": "仅弹窗与圆角矩形灯泡（不含聊天框）：支持生成弹出（弹出亮→完成复原）、常态点击（弹出即置灰）、提示使用（未弹出时中快节奏闪动）三态逻辑。",
    "file": "./releases/v3/reply-inspiration-popups/index.html?v=bulb-states-20261228",
    "download": "./releases/v3/reply-inspiration-popups/reply-inspiration-popups.html",
    "symbol": "💡",
    "tags": "回复灵感 弹窗 引导 灯泡 Motion reply inspiration popups",
    "published": true
  },
  {
    "id": "sipplay-relic-journey-web",
    "name": "Relic Journey · Web 端抽屉 (Lv1–40)",
    "note": "Web 端 380×900 右侧抽屉适配 · 垂直发光时间轴 + 头像节点，扩展至 40 级，达 Lv20 迷雾散开，支持 Lv21–40 随机与可视化配置。",
    "file": "./releases/v3/relic-journey-web/index.html",
    "download": "./releases/v3/relic-journey-web/sipplay-relic-journey-web.html",
    "symbol": "✦",
    "tags": "Relic Journey Web 抽屉 40级 迷雾 散雾 活动页 遗物 奖励 timeline mist",
    "published": true
  },
  {
    "id": "sipplay-profile-tide",
    "file": "./releases/v3/profile-tide/index.html",
    "symbol": "◌",
    "published": true,
    "name": "个人主页动效 · 深海水母【年费候选】",
    "note": "Midnight Bloom · 水母舒展与深海光束。MP4 · 网页 157.3 KB / 手机 184.8 KB · 4 秒",
    "download": "./releases/v3/profile-tide/web-detail-v7.mp4",
    "mobileVideo": "./releases/v3/profile-tide/mobile-detail-v7.mp4",
    "category": "个人主页",
    "tags": "profile MP4 深海水母 tide 年费候选"
  },
  {
    "id": "sipplay-profile-space",
    "file": "./releases/v3/profile-space/index.html",
    "symbol": "◉",
    "published": true,
    "name": "个人主页动效 · 黑洞星轨【年费候选】",
    "note": "Event Horizon · 引力星轨与金色吸积盘。MP4 · 网页 137.1 KB / 手机 168.6 KB · 8 秒",
    "download": "./releases/v3/profile-space/web-v7.mp4",
    "mobileVideo": "./releases/v3/profile-space/mobile-v7.mp4",
    "category": "个人主页",
    "tags": "profile MP4 黑洞星轨 space 年费候选"
  },
  {
    "id": "sipplay-profile-storm",
    "file": "./releases/v3/profile-storm/index.html",
    "symbol": "☂",
    "published": true,
    "name": "个人主页动效 · 霓虹雨窗【月费会员 · $15.99】",
    "note": "After Hours · 窗外霓虹失焦，雨珠滑落，远处闪电。MP4 · 网页 102.4 KB / 手机 115.4 KB · 8 秒",
    "download": "./releases/v3/profile-storm/web-v7.mp4",
    "mobileVideo": "./releases/v3/profile-storm/mobile-v7.mp4",
    "category": "个人主页",
    "tags": "profile MP4 霓虹雨窗 storm 月费会员"
  },
  {
    "id": "sipplay-profile-live",
    "file": "./releases/v3/profile-live/index.html",
    "symbol": "♬",
    "published": true,
    "name": "个人主页动效 · 演出现场【月费会员 · $15.99】",
    "note": "Headliner · 节拍灯束与舞台火花。MP4 · 网页 152.2 KB / 手机 140.3 KB · 4 秒",
    "download": "./releases/v3/profile-live/web-detail-v7.mp4",
    "mobileVideo": "./releases/v3/profile-live/mobile-detail-v7.mp4",
    "category": "个人主页",
    "tags": "profile MP4 演出现场 live 月费会员"
  },
  {
    "id": "sipplay-profile-butterfly",
    "name": "个人主页动效 · 蝶恋【月费会员 · $15.99】",
    "note": "Butterfly Kiss · 自由飞舞 V4 · 手机柔光。MP4 · 网页 182.8 KB / 手机 89.0 KB · 8 秒",
    "file": "./releases/v3/profile-butterfly/index.html",
    "download": "./releases/v3/profile-butterfly/web-detail-v7.mp4",
    "symbol": "🦋",
    "tags": "profile MP4 蝶恋 butterfly 月费会员",
    "published": true,
    "category": "个人主页",
    "mobileVideo": "./releases/v3/profile-butterfly/mobile-v7.mp4"
  },
  {
    "id": "sipplay-profile-meteor",
    "name": "个人主页动效 · 流星雨【小额付费 · $0.99】",
    "note": "Meteor Shower · 24° 流星 · 间歇波次。MP4 · 网页 47.7 KB / 手机 49.5 KB · 8 秒",
    "file": "./releases/v3/profile-meteor/index.html",
    "download": "./releases/v3/profile-meteor/web-v7.mp4",
    "symbol": "☄",
    "tags": "profile MP4 流星雨 meteor 小额付费",
    "published": true,
    "category": "个人主页",
    "mobileVideo": "./releases/v3/profile-meteor/mobile-v7.mp4"
  },
  {
    "id": "sipplay-profile-aurora",
    "name": "个人主页动效 · 极光微澜【月费会员 · $15.99】",
    "note": "Aurora Veil · 冰晶星芒与极光丝幕。MP4 · 网页 179.5 KB / 手机 113.6 KB · 8 秒",
    "file": "./releases/v3/profile-aurora/index.html",
    "download": "./releases/v3/profile-aurora/web-v7.mp4",
    "symbol": "🌌",
    "tags": "profile MP4 极光微澜 aurora 月费会员",
    "published": true,
    "category": "个人主页",
    "mobileVideo": "./releases/v3/profile-aurora/mobile-v7.mp4"
  },
  {
    "id": "sipplay-profile-firefly",
    "name": "个人主页动效 · 森境流萤【小额付费 · $0.99】",
    "note": "Forest Fireflies · 双色萤火 · 呼吸游走。MP4 · 网页 119.6 KB / 手机 101.9 KB · 8 秒",
    "file": "./releases/v3/profile-firefly/index.html",
    "download": "./releases/v3/profile-firefly/web-v7.mp4",
    "symbol": "✨",
    "tags": "profile MP4 森境流萤 firefly 小额付费",
    "published": true,
    "category": "个人主页",
    "mobileVideo": "./releases/v3/profile-firefly/mobile-v7.mp4"
  },
  {
    "id": "sipplay-profile-golddust",
    "name": "个人主页动效 · 碎金星环【月费会员 · $15.99】",
    "note": "Champagne Orbit · 双轨星环与香槟金星芒。MP4 · 网页 136.6 KB / 手机 105.1 KB · 8 秒",
    "file": "./releases/v3/profile-golddust/index.html",
    "download": "./releases/v3/profile-golddust/web-v7.mp4",
    "symbol": "✦",
    "tags": "profile MP4 碎金星环 golddust 月费会员",
    "published": true,
    "category": "个人主页",
    "mobileVideo": "./releases/v3/profile-golddust/mobile-v7.mp4"
  },
  {
    "id": "sipplay-profile-loveletter",
    "file": "./releases/v3/profile-loveletter/index.html",
    "download": "./releases/v3/profile-loveletter/web-v7.mp4",
    "symbol": "♡",
    "published": true,
    "name": "个人主页动效 · 心动涂鸦【月费会员 · $15.99】",
    "note": "Love Notes · 玫粉手绘双心、霓虹笔迹与头像角标。MP4 · 网页 70.7 KB / 手机 46.8 KB · 8 秒",
    "tags": "profile MP4 心动涂鸦 loveletter 月费会员",
    "category": "个人主页",
    "mobileVideo": "./releases/v3/profile-loveletter/mobile-v7.mp4"
  },
  {
    "id": "sipplay-profile-supernova",
    "file": "./releases/v3/profile-supernova/index.html",
    "download": "./releases/v3/profile-supernova/web-v7.mp4",
    "symbol": "✦",
    "published": true,
    "name": "个人主页动效 · 超新星【年费会员】",
    "note": "Supernova · 银紫立体星体、轨道入场与环绕头像星标。MP4 · 网页 97.4 KB / 手机 76.1 KB · 8 秒",
    "tags": "profile MP4 超新星 supernova 年费会员",
    "category": "个人主页",
    "mobileVideo": "./releases/v3/profile-supernova/mobile-v7.mp4"
  },
  {
    "id": "sipplay-snow",
    "name": "雪花飘落 · 透明图层",
    "note": "独立透明飘雪叠层（Snow v2），含雪花切图、细雪粒子与暖光柔焦，铺满容器、不挡点击。目录预览为黑底，下载文件为透明背景。",
    "file": "./releases/v3/snow/index.html",
    "download": "./releases/v3/snow/snow.html",
    "symbol": "❄",
    "tags": "雪花 飘雪 透明 图层 暖光 snow flakes transparent",
    "published": true
  },
  {
    "id": "sipplay-petals",
    "name": "花瓣飘落 · 透明图层",
    "note": "独立透明花瓣飘落叠层（Petals v5），内嵌多形态花瓣图，铺满容器、不挡点击。目录预览为黑底，下载文件为透明背景。",
    "file": "./releases/v3/petals/index.html",
    "download": "./releases/v3/petals/petals.html",
    "symbol": "🌸",
    "tags": "花瓣 樱花 飘落 透明 图层 petals sakura transparent",
    "published": true
  },
  {
    "id": "sipplay-meteor",
    "name": "流星雨 · 透明图层",
    "note": "独立透明流星雨叠层，铺满容器、不挡点击，内置 ResizeObserver 自适应与隐藏暂停。目录预览为黑底，下载文件为透明背景。",
    "file": "./releases/v3/meteor/index.html",
    "download": "./releases/v3/meteor/meteor.html",
    "symbol": "☄",
    "tags": "流星 流星雨 透明 图层 夜空 meteor shower transparent",
    "published": true
  },
  {
    "id": "sipplay-bulb-motion",
    "name": "灵感灯泡 · 开关与闪动",
    "note": "56×56 独立灯泡动效，支持点击开关（灰线框 ↔ 粉紫实心发光 + 闪电弹跳）与 1.6s 灰粉交替闪动两种状态，单文件无外部依赖。",
    "file": "./releases/v3/bulb-motion/index.html",
    "download": "./releases/v3/bulb-motion/index.html",
    "symbol": "💡",
    "tags": "灯泡 灵感 bulb 开关 闪动 发光 toggle blink",
    "published": true
  },
  {
    "id": "sipplay-dots-orbit",
    "name": "三点水平轮转加载 · Motion",
    "note": "基于 Motion 13.5.1 实现的 3 点水平轮转加载动效（1.8s 循环）：左点长距横扫至右，右点收束缩小至中（0.66x），中点放大滑移至左，每次换位短暂驻停。支持减少动态效果与独立 HTML 下载。",
    "file": "./releases/v3/dots-orbit/index.html",
    "download": "./releases/v3/dots-orbit/index.html",
    "symbol": "⋯",
    "tags": "加载 loading dots orbit 三点 轮转 motion",
    "published": true
  },
  {
    "id": "sipplay-camera-switch",
    "name": "相机开关 · 整体发光高亮",
    "note": "纯透明背景，整个图标粉紫霓虹呼吸发光，点击可切换 off ↔ on 状态。",
    "file": "./releases/v3/camera-switch/index.html",
    "download": "./releases/v3/camera-switch/index.html",
    "symbol": "📷",
    "tags": "相机 开关 发光 高亮 off on camera switch",
    "published": true
  },
  {
    "id": "sipplay-auto-photos",
    "name": "Auto Photos · 主动收图引导",
    "note": "单文件 521649 字节。默认 5.6 秒循环引导，带播放与重播。没有独立滚动流光层，也没有流光开关。手势在 5/5 右下角。prefers-reduced-motion 时跳过动效。未单独验收原生播放器。",
    "file": "./releases/v3/auto-photos/index.html?v=auto-photos-20261204-1640",
    "download": "./releases/v3/auto-photos/auto-photos.html?v=auto-photos-20261204-1640",
    "symbol": "✦",
    "tags": "auto photos 主动 收图 照片 引导 开关 引导重构",
    "published": true
  },
  {
    "id": "sipplay-input-bar",
    "name": "聊天输入框 · 浏览与输入过渡",
    "note": "聊天输入框单独一页，浏览与输入 0.32 秒过渡；引导在 guide-standalone.html，两页不叠在一起。按下有反馈。",
    "file": "./releases/v3/input-bar/index.html?v=input-bar-fit-20261203",
    "download": "./releases/v3/input-bar/index.html?v=input-bar-fit-20261203",
    "symbol": "⌨",
    "tags": "聊天 输入框 浏览 输入 过渡 按下 流光 引导 input bar",
    "published": true
  },
  {
    "id": "sipplay-mobile-input-bar",
    "name": "SipPlay 手机输入框",
    "note": "新版未输入展开态：左下灵感灯泡（bulb-motion 动效）、右上 5 竖条语音波纹（短按切换语音条 / 长按直接录音）、右下三态（未点加号 → 点入灰箭头 → 打字粉橙发送箭头）。",
    "file": "./releases/v3/mobile-input-bar/index.html?v=mobile-input-v3-20261225",
    "download": "./releases/v3/mobile-input-bar/mobile-input-bar.html?v=mobile-input-v3-20261225",
    "symbol": "▭",
    "tags": "SipPlay 手机 输入框 按住说话 录音 波形 加号 发送 键盘 麦克风 不可发送 Hold to talk",
    "published": true
  },
  {
    "id": "sipplay-christmas-snow",
    "name": "圣诞飘雪 · 风感与远近景深",
    "note": "右上往左下的缓慢阵风，近景雪点逐渐变大失焦、轮廓微变，远景细雪清晰慢飘；六角冰晶立体翻转，淡暖柔光轻微呼吸，附透明叠层。",
    "file": "./releases/v3/christmas-snow/index.html?v=christmas-20261207-r20",
    "download": "./releases/v3/christmas-snow/sipplay-christmas-snow.html?v=christmas-20261207-r20",
    "symbol": "❄",
    "tags": "雪 圣诞 christmas snow 透明 白色 细雪 右上 斜飘 动态模糊 柔焦 拖影 景深 暖光 冰晶 立体 倒角",
    "category": "奖励与活动",
    "published": true
  },
  {
    "id": "sipplay-christmas-gift",
    "name": "圣诞礼盒 · 向左开盖庆祝",
    "note": "独立礼盒向左打开约 18°，保留弹跳节奏和开盖庆祝元素。",
    "file": "./releases/v3/christmas-gift/index.html?v=christmas-20261203-r7",
    "download": "./releases/v3/christmas-gift/sipplay-christmas-gift.html?v=christmas-20261203-r7",
    "symbol": "✦",
    "tags": "礼盒 圣诞 christmas gift 开盖 庆祝",
    "category": "奖励与活动",
    "published": true
  },
  {
    "id": "sipplay-christmas-ticket",
    "name": "圣诞活动按钮 · Invite & Rewards",
    "note": "修正礼盒左侧金色圆吊饰中的白雪花位置，与圆牌居中并绑定；保留红黄搅动流光、丝带流光和左侧开盖。",
    "file": "./releases/v3/christmas-ticket/index.html?v=christmas-ticket-20261204-r8",
    "download": "./releases/v3/christmas-ticket/sipplay-christmas-ticket.html?v=christmas-ticket-20261204-r8",
    "symbol": "✦",
    "tags": "按钮 邀请 奖励 圣诞 christmas invite rewards 流光 礼盒 丝带 搅动 柔光",
    "category": "奖励与活动",
    "published": true
  },
  {
    "id": "sipplay-logo-christmas",
    "name": "SipPlay 圣诞 Logo · 全版本合集",
    "note": "新图标适配：左上松枝积雪、移除旧挂球与散点，S对齐新版；5种出场节奏保留，可切换预览并打包下载。",
    "file": "./releases/v3/logo-christmas/all-versions.html?v=logo-christmas-20261204-r6",
    "download": "./releases/v3/logo-christmas/reference-idle.html?v=logo-christmas-20261204-r6",
    "symbol": "S",
    "tags": "SipPlay logo 圣诞 christmas 品牌 全部 合集 原版 抖动 色边 叠影 路径 生长 换装 对齐 L2-54 L2-55 L2-56",
    "category": "品牌与节日",
    "published": true
  },
  {
    "id": "sipplay-christmas-bottom-bar",
    "name": "圣诞底部 Tab · 小剧场",
    "note": "圣诞底部 Tab，点击切换，重复点击重播。",
    "file": "./releases/v3/christmas-bottom-bar/index.html?v=christmas-bottom-bar-20261207-clean",
    "download": "./releases/v3/christmas-bottom-bar/sipplay-christmas-bottom-bar-v2.html?v=christmas-bottom-bar-20261207-clean",
    "symbol": "T",
    "tags": "圣诞 底部 导航 Tab 切换 christmas home chat add user 小屋 花环 挂饰 雪人",
    "category": "基础控件",
    "published": true
  },
  {
    "id": "sipplay-christmas-invitation",
    "name": "圣诞邀请函 · 邀请码领取",
    "note": "按圣诞四状态稿还原：雪景信封与火漆拆封、礼盒邀请码页、错误反馈和200蓝宝石奖励杯；沿用参考2秒抽卡节奏，附可编辑素材与独立HTML。",
    "file": "./releases/v3/christmas-invitation/sipplay-christmas-invitation.html?v=christmas-invitation-20261207-r1",
    "download": "./releases/v3/christmas-invitation/sipplay-christmas-invitation.html?v=christmas-invitation-20261207-r1",
    "symbol": "✉",
    "tags": "圣诞 christmas 邀请 邀请码 信封 火漆 礼盒 蓝宝石 奖励 invitation code redeem",
    "category": "奖励与活动",
    "published": true
  },
  {
    "id": "sipplay-icon-idle",
    "name": "SipPlay 图标 · idle",
    "note": "174×174 常驻 idle。酒瓶轻摇并跟随液面，气泡上浮，原稿山形液面叠向左波纹；背景紫色光斑旋转漂移，背景微弱横光，前景斜向流光扫过灰色图形。紫色渐变圆角底是图标的一部分，页面外围黑底 #0a0c10。不是生图加载态。",
    "file": "./releases/v3/icon-idle/index.html",
    "download": "./releases/v3/icon-idle/index.html",
    "symbol": "✦",
    "tags": "SipPlay 图标 idle 酒瓶 气泡 液面 山形 波纹 紫光 横光 流光 icon",
    "published": true
  }
];
const v3Entries = [...publishedV3];
const pageGroups = {
  "基础控件": ["plus-arrow-toggle", "like-heart", "strength-cup", "mic-keyboard-toggle", "pin-toggle-v2", "image-arrow-toggle", "billionaire-button-lite", "ice-hockey-button-lite", "lifecycle-item-counter"],
  "消息与输入": ["voice-input-wave", "paper-plane", "invitation-code", "invitation-code-autumn", "input-bar", "mobile-input-bar"],
  "角色与引导": ["character-select", "auto-photos"],
  "奖励与活动": ["gift-pop", "relic-journey", "paid-reward", "reward-ticket", "chest-burst", "confetti-fireworks", "ticket-tear", "reward-celebration", "chest-two-state", "maple-gift-pop", "reward-ticket-pumpkin", "autumn-transparent-leaves", "ticket-tear-autumn", "gems-pack-popup", "welcome-gift-collect", "battlepass-pack-textured", "invite-ticket-v13", "gem-bonus-composite", "red-gold-chest-v3", "cheers-popup"],
};
function pageCategory(item) {
  const slug = String(item.id || "").replace(/^sipplay-/, "");
  return item.category || Object.keys(pageGroups).find((name) => pageGroups[name].includes(slug)) || "其他";
}
function toPageMotion(item, webRelease) {
  const tags = String(item.tags || "").split(/\s+/).filter(Boolean);
  const scene = pageSceneSize(item.id);
  return {
    id: item.id,
    name: item.name,
    description: item.note || "",
    category: pageCategory(item),
    tags,
    kind: "web-page",
    kindLabel: "Web",
    file: item.mobileVideo ? item.file + "?v=4" : item.file,
    download: item.mobileVideo ? item.download + "?v=4" : item.download || item.file,
    mobileVideo: item.mobileVideo ? item.mobileVideo + "?v=4" : undefined,
    fileName: item.mobileVideo ? `${item.id}-web.mp4` : `${item.id}.html`,
    width: scene.width,
    height: scene.height,
    webRelease,
  };
}
function isPublishedWebEntry(item) {
  return Boolean(item) && item.published === true;
}
function uniqueWebItems(items) {
  const seen = new Set();
  const result = [];
  for (const item of items) {
    const key = item?.id || item?.file;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }
  return result;
}
function pageMotionsFrom(entries, version, { publishedOnly = false } = {}) {
  const source = publishedOnly ? entries.filter(isPublishedWebEntry) : entries;
  return source.map((item) => toPageMotion(item, version));
}
function v1WebMotions() {
  return motions
    .filter((item) => item.kind === "web")
    .map((item) => ({ ...item, webRelease: "v1" }));
}
function publishedWebItems() {
  return uniqueWebItems([
    ...pageMotionsFrom(v3Entries, "v3", { publishedOnly: true }),
    ...pageMotionsFrom(v2Entries, "v2", { publishedOnly: true }),
    ...v1WebMotions(),
  ]);
}
let cachedWebPageMotions = null;
function allWebPageMotions() {
  if (!cachedWebPageMotions) {
    cachedWebPageMotions = [
      ...pageMotionsFrom(v3Entries, "v3"),
      ...pageMotionsFrom(v2Entries, "v2"),
    ];
  }
  return cachedWebPageMotions;
}
function findMotionByFile(file) {
  return motions.find((item) => item.file === file)
    || allWebPageMotions().find((item) => item.file === file);
}
function orderDeliveryMotions(items) {
  const lottie = [];
  const web = [];
  const other = [];
  for (const item of items) {
    if (item.kind === "lottie") lottie.push(item);
    else if (isWebFormat(item)) web.push(item);
    else other.push(item);
  }
  return [...lottie, ...web, ...other];
}
function webReleaseHash(version = selectedWebRelease) {
  return version === "all" ? "#web" : `#web-${version}`;
}
function webVersionItems(version = selectedWebRelease) {
  if (version === "v2") return pageMotionsFrom(v2Entries, "v2");
  if (version === "v3") return pageMotionsFrom(v3Entries, "v3");
  if (version === "v1") return v1WebMotions();
  return publishedWebItems();
}
function webVersionCount(version = selectedWebRelease) {
  if (version === "v2") return v2Entries.length;
  if (version === "v3") return v3Entries.length;
  if (version === "v1") return motions.filter((item) => item.kind === "web").length;
  return publishedWebItems().length;
}


const gallery = document.querySelector("#gallery");
const quickRail = document.querySelector("#quickRail");
const formatNav = document.querySelector("#formatNav");
const homeView = document.querySelector("#homeView");
const homeModules = document.querySelector("#homeModules");
const homePrimaryCta = document.querySelector("#homePrimaryCta");
const homeSecondaryCta = document.querySelector("#homeSecondaryCta");
const homeTotal = document.querySelector("#homeTotal");
const homeFormats = document.querySelector("#homeFormats");
const homeCategories = document.querySelector("#homeCategories");
const homePanelTotal = document.querySelector("#homePanelTotal");
const homeBreakdown = document.querySelector("#homeBreakdown");
const quickSection = document.querySelector("#quickSection");
const libraryView = document.querySelector("#libraryView");
const homeTrigger = document.querySelector("#homeTrigger");
const sidebar = document.querySelector(".sidebar");
const empty = document.querySelector("#empty");
const count = document.querySelector("#count");
const search = document.querySelector("#search");
const kindSelect = document.querySelector("#kind");
const category = document.querySelector("#category");
const speed = document.querySelector("#speed");
const speedLabel = document.querySelector("#speedLabel");
const previewBg = document.querySelector("#previewBg");
const previewBgLabel = document.querySelector("#previewBgLabel");
const autoplay = document.querySelector("#autoplay");
const loop = document.querySelector("#loop");
const refresh = document.querySelector("#refresh");
const videoSpotlight = document.querySelector("#videoSpotlight");
const videoSpotlightStage = document.querySelector("#videoSpotlightStage");
const videoSpotlightPlayer = document.querySelector("#videoSpotlightPlayer");
const videoSpotlightTitle = document.querySelector("#videoSpotlightTitle");
const videoSpotlightMeta = document.querySelector("#videoSpotlightMeta");
const fileInput = document.querySelector("#fileInput");
const dropzone = document.querySelector("#dropzone");
const template = document.querySelector("#motionCard");
const quickTemplate = document.querySelector("#quickCard");
const moduleTemplate = document.querySelector("#moduleCard");
const detailDialog = document.querySelector("#detailDialog");
const detailTitle = document.querySelector("#detailTitle");
const detailPath = document.querySelector("#detailPath");
const detailHost = document.querySelector("#detailPlayer");
const detailClose = document.querySelector("#detailClose");
const detailPlay = document.querySelector("#detailPlay");
const detailPause = document.querySelector("#detailPause");
const detailSpeed = document.querySelector("#detailSpeed");
const detailSpeedLabel = document.querySelector("#detailSpeedLabel");
const detailLoop = document.querySelector("#detailLoop");
const detailPreviewBg = document.querySelector("#detailPreviewBg");
const detailPreviewBgLabel = document.querySelector("#detailPreviewBgLabel");
const detailResolution = document.querySelector("#detailResolution");
const detailTags = document.querySelector("#detailTags");
const detailTimeline = document.querySelector("#detailTimeline");
const detailCurrentFrame = document.querySelector("#detailCurrentFrame");
const detailTotalFrames = document.querySelector("#detailTotalFrames");
const detailCurrentTime = document.querySelector("#detailCurrentTime");
const detailTotalDuration = document.querySelector("#detailTotalDuration");
const detailCopy = document.querySelector("#detailCopy");
const detailOpen = document.querySelector("#detailOpen");
const detailDownload = document.querySelector("#detailDownload");
const detailComments = document.querySelector("#detailComments");

let motions = [];
let visibleMotions = [];
let activeMotion = null;
let activeMotionInfo = null;
let detailController = null;
let timelineRaf = 0;
let currentView = "home";
let activeKind = "all";
let homeOpeningTimer = 0;
let homeVisualWakeTimer = 0;
let manifestSignature = "";
let manifestReady = false;

const motionInfoCache = new Map();
const previewBackgroundKey = "motion-preview-bg";
const defaultPreviewBackground = "#0a0c10";
const previewPosterFrameRatio = 0.35;
const kindLabels = {
  all: "全部格式",
  lottie: "Lottie",
  video: "视频动效",
  gif: "GIF",
  rive: "Rive",
  practice: "实践型动效",
  web: "Web 组件",
  motion: "Motion",
};
const live2dModule = {
  label: "Live2D",
  description: "角色模型与交互预览",
  href: "https://a1m0nd-bao.github.io/loci-live2d-preview/",
};
const previewControllers = new WeakMap();
const lazyHostObserver =
  "IntersectionObserver" in window
    ? new IntersectionObserver(handleHostVisibility, {
        root: null,
        rootMargin: "200px 0px",
        threshold: 0.01,
      })
    : null;

if (window.matchMedia("(max-width: 820px)").matches) {
  sidebar.removeAttribute("open");
}
window.matchMedia('(max-width: 820px)').addEventListener('change', event => {
  sidebar.open = !event.matches;
});

applyPreviewBackground(localStorage.getItem(previewBackgroundKey) || defaultPreviewBackground, {
  persist: false,
});
seedHomeChrome();

async function loadMotionCatalog() {
  if (motionCatalogReady()) return;
  try {
    const response = await fetch("./motion-catalog.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(String(response.status));
    setMotionCatalog(await response.json());
  } catch (error) {
    console.warn("motion-catalog.json did not load; number tags stay hidden.", error);
  }
}

let manifestRevalidated = false;

async function loadManifest({ refresh = false } = {}) {
  const catalogPromise = loadMotionCatalog();
  try {
    const response = await fetch("./manifest.json", refresh ? { cache: "no-cache" } : undefined);
    if (!response.ok) throw new Error("manifest not found");
    applyManifest(await response.json());
    setGalleryStatus("");
    catalogPromise.then(() => {
      if (motionCatalogReady() && search.value.trim()) render();
    }).catch(() => {});
    loadConvertedWindow();
    if (!refresh) revalidateManifest();
  } catch {
    await catalogPromise.catch(() => {});
    if (motions.length) return;
    manifestReady = true;
    motions = [...webMotions.map(normalizeMotion), ...motionMotions.map(normalizeMotion)];
    populateKinds();
    populateCategories();
    render();
    setGalleryStatus("清单没有载入。交互预览仍可使用。");
  }
}

function applyManifest(data) {
  const remoteLabels = data.kindLabels && typeof data.kindLabels === "object" ? data.kindLabels : {};
  Object.assign(kindLabels, remoteLabels);
  const items = Array.isArray(data.items) ? data.items : [];
  const signature = JSON.stringify([items, remoteLabels]);
  if (signature === manifestSignature && motions.length) return false;
  manifestReady = true;
  manifestSignature = signature;
  motions = items.map(normalizeMotion);
  // Kept separate from the generated asset manifest so sync jobs cannot prune the catalog.
  motions.push(...webMotions.map(normalizeMotion), ...motionMotions.map(normalizeMotion));
  populateKinds();
  populateCategories();
  render();
  return true;
}

function loadConvertedWindow() {
  Promise.all([
    fetch("./motion-lottie-v1.json?v=20261030-isolated").then((response) => (response.ok ? response.json() : null)),
    loadMotionCatalog(),
  ])
    .then(([data]) => {
      if (!data) return;
      setupConvertedWindow((data.items || []).map(normalizeMotion), openDetail);
    })
    .catch(() => {});
}

function revalidateManifest() {
  if (manifestRevalidated) return;
  manifestRevalidated = true;
  fetch("./manifest.json", { cache: "no-cache" })
    .then(async (fresh) => {
      if (!fresh.ok) return;
      applyManifest(await fresh.json());
    })
    .catch(() => {});
}

function setGalleryStatus(message) {
  const node = document.querySelector("#galleryStatus");
  if (!node) return;
  node.hidden = !message;
  node.textContent = message || "";
}

function normalizeMotion(item) {
  const kind = normalizeKind(item.kind || item.format || item.kindLabel || item.file);
  return {
    ...item,
    kind,
    kindLabel: kindLabels[kind] || item.kindLabel || kind,
    category: item.category || "未分类",
    tags: Array.isArray(item.tags) ? item.tags : [],
    fileName: item.fileName || filenameToName(item.file),
    firstSeenAt: item.firstSeenAt || "",
  };
}

function seedHomeChrome() {
  const kinds = ["lottie", "web", "video", "gif", "practice", "motion"];
  formatNav.replaceChildren();
  formatNav.append(createFormatButton("all", "全部格式", "…", "总览业务动效资产"));
  for (const kind of kinds) formatNav.append(createFormatButton(kind, labelForKind(kind), "…", formatDescription(kind)));
  formatNav.append(createExternalFormatLink(live2dModule));
  renderHomeModules(kinds, Object.fromEntries(kinds.map((kind) => [kind, "…"])));
}

function populateKinds() {
  const selected = kindSelect.value || "all";
  const deliveryMotions = getDeliveryMotions();
  const counts = countBy(deliveryMotions, deliveryKindKey);
  const kinds = getOrderedKinds(counts);

  kindSelect.innerHTML = '<option value="all">全部格式</option>';
  for (const kind of kinds) {
    const option = document.createElement("option");
    option.value = kind;
    option.textContent = `${labelForKind(kind)} (${counts[kind]})`;
    kindSelect.append(option);
  }
  kindSelect.value = kinds.includes(selected) ? selected : "all";

  formatNav.replaceChildren();
  formatNav.append(createFormatButton("all", "全部格式", deliveryMotions.length, "总览业务动效资产"));
  for (const kind of kinds) {
    formatNav.append(createFormatButton(kind, labelForKind(kind), counts[kind], formatDescription(kind)));
  }
  formatNav.append(createExternalFormatLink(live2dModule));

  renderHomeModules(kinds, counts);
  renderHomeIndex(kinds, counts);
}

function createFormatButton(kind, label, amount, description) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `format-button${kindSelect.value === kind ? " active" : ""}`;
  button.dataset.kind = kind;
  button.innerHTML = `<strong></strong><span class="format-count"></span><span></span>`;
  button.querySelector("strong").textContent = label;
  button.querySelector(".format-count").textContent = String(amount);
  button.querySelector("span:last-child").textContent = description;
  button.addEventListener("click", () => {
    enterModule(kind);
  });
  return button;
}

function createExternalFormatLink({ label, description, href }) {
  const link = document.createElement("a");
  link.className = "format-button format-button-external";
  link.href = href;
  link.target = "_blank";
  link.rel = "noreferrer noopener";
  link.innerHTML = `<strong></strong><span class="format-count">↗</span><span></span>`;
  link.querySelector("strong").textContent = label;
  link.querySelector("span:last-child").textContent = description;
  link.setAttribute("aria-label", `打开 ${label} 预览站`);
  return link;
}

function renderHomeModules(kinds, counts) {
  homeModules.replaceChildren();
  for (const kind of kinds) {
    homeModules.append(createModuleCard(kind, counts[kind] || 0));
  }

  for (const kind of ["video", "gif", "practice"]) {
    if (counts[kind]) continue;
    homeModules.append(createModuleCard(kind, 0));
  }

  homeModules.append(createExternalModuleCard(live2dModule));
}

function renderHomeIndex(kinds, counts) {
  const deliveryMotions = getDeliveryMotions();
  const categories = new Set(deliveryMotions.map((item) => item.category || "未分类"));
  homeTotal.textContent = String(deliveryMotions.length);
  homeFormats.textContent = String(kinds.length);
  homeCategories.textContent = String(categories.size);
  homePanelTotal.textContent = String(deliveryMotions.length);

  homeBreakdown.replaceChildren();
  const total = Math.max(1, deliveryMotions.length);
  const rows = kinds.length ? kinds : ["lottie"];
  for (const kind of rows.slice(0, 5)) {
    const amount = counts[kind] || 0;
    const row = document.createElement("div");
    row.className = "home-breakdown-row";
    row.innerHTML = `
      <span><strong></strong><em></em></span>
      <div class="home-breakdown-bar"><i></i></div>
    `;
    row.querySelector("strong").textContent = labelForKind(kind);
    row.querySelector("em").textContent = String(amount);
    row.querySelector("i").style.width = `${Math.max(4, (amount / total) * 100)}%`;
    homeBreakdown.append(row);
  }
}

function createModuleCard(kind, amount) {
  const node = moduleTemplate.content.firstElementChild.cloneNode(true);
  node.dataset.kind = kind;
  node.querySelector(".module-icon").textContent = moduleIcon(kind);
  node.querySelector("strong").textContent = labelForKind(kind);
  node.querySelector(".module-meta").textContent = `${amount} 个资产 / ${formatDescription(kind)}`;
  node.addEventListener("click", () => enterModule(kind));
  return node;
}

function createExternalModuleCard({ label, description, href }) {
  const link = document.createElement("a");
  link.className = "module-card module-card-external";
  link.href = href;
  link.target = "_blank";
  link.rel = "noreferrer noopener";
  link.innerHTML = `
    <span class="module-icon">2D</span>
    <strong></strong>
    <span class="module-meta"></span>
    <span class="module-link-label">打开预览站 ↗</span>
  `;
  link.querySelector("strong").textContent = label;
  link.querySelector(".module-meta").textContent = description;
  link.setAttribute("aria-label", `打开 ${label} 预览站`);
  return link;
}

function enterModule(kind) {
  document.body.classList.remove("home-opening", "is-returning-home");
  window.dispatchEvent(new CustomEvent("motion-home-visual-sleep"));
  currentView = "library";
  if (activeKind !== kind) {
    search.value = "";
    category.value = "all";
  }
  activeKind = kind;
  kindSelect.value = kind;
  history.replaceState(null, "", `${location.pathname}${location.search}${isInteractiveKind(kind) ? (kind === "web" ? webReleaseHash() : `#${kind}`) : ""}`);
  window.scrollTo(0, 0);
  populateCategories();
  render();
}

function showHome() {
  history.replaceState(null, "", `${location.pathname}${location.search}`);
  window.scrollTo(0, 0);
  currentView = "home";
  activeKind = "all";
  kindSelect.value = "all";
  populateCategories();
  render();
  window.dispatchEvent(new CustomEvent("motion-home-visual-wake"));
}

function startHomeOpening({ returning = false } = {}) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.clearTimeout(homeOpeningTimer);
  window.clearTimeout(homeVisualWakeTimer);

  if (reduceMotion) {
    finishHomeOpening();
    return;
  }

  document.body.classList.add("home-opening");
  document.body.classList.toggle("is-returning-home", returning);
  scheduleHomeVisualWake(returning);
  homeOpeningTimer = window.setTimeout(finishHomeOpening, returning ? 820 : 1100);
}

function finishHomeOpening() {
  window.clearTimeout(homeOpeningTimer);
  window.clearTimeout(homeVisualWakeTimer);
  document.body.classList.remove("home-opening", "is-returning-home");
}

function scheduleHomeVisualWake(returning) {
  homeVisualWakeTimer = window.setTimeout(
    () => window.dispatchEvent(new CustomEvent("motion-home-visual-wake")),
    returning ? 120 : 180,
  );
}

function populateCategories() {
  const selected = category.value || "all";
  const selectedKind = kindSelect.value;
  const deliveryMotions = getDeliveryMotions();
  let source;
  if (selectedKind === "web") {
    source = webVersionItems();
  } else if (selectedKind === "all") {
    source = deliveryMotions;
  } else if (selectedKind === "lottie") {
    source = selectedLottieColumn === "reference"
      ? motions.filter((item) => item.kind === "lottie" && isReferenceItem(item))
      : deliveryMotions.filter((item) => item.kind === "lottie");
  } else {
    source = deliveryMotions.filter((item) => item.kind === selectedKind);
  }
  const categories = [...new Set(source.map((item) => item.category || "未分类"))].sort((a, b) =>
    a.localeCompare(b, "zh-Hans-CN"),
  );
  category.innerHTML = '<option value="all">全部分类</option>';

  for (const item of categories) {
    const option = document.createElement("option");
    option.value = item;
    option.textContent = item;
    category.append(option);
  }

  category.value = categories.includes(selected) ? selected : "all";
}

function matchesQuery(item, query) {
  if (!query) return true;
  const tags = Array.isArray(item.tags) ? item.tags : String(item.tags || "").split(/\s+/);
  const haystack = [item.name, item.id, item.file, item.fileName, item.kindLabel, item.description, item.category, item.interactionType, item.note, ...tags, ...motionSearchTokens(item)]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(query);
}

function render() {
  const isHome = currentView === "home";
  const query = search.value.trim().toLowerCase();
  const selectedKind = kindSelect.value;
  showConvertedEntry(!isHome && selectedKind === 'lottie');
  const selectedCategory = category.value;
  const isLottie = !isHome && selectedKind === "lottie";
  // Lottie reference column & filter controls
  const lottieReleaseSection = document.querySelector("#lottieReleaseSection");
  const lottieReferenceIntro = document.querySelector("#lottieReferenceIntro");
  if (lottieReleaseSection) lottieReleaseSection.hidden = !isLottie;
  if (lottieReferenceIntro) lottieReferenceIntro.hidden = !isLottie || selectedLottieColumn !== "reference";

  const allLotties = motions.filter((m) => m.kind === "lottie");
  const refLotties = allLotties.filter((m) => isReferenceItem(m));
  const prodLotties = allLotties.filter((m) => !isReferenceItem(m));

  const elAll = document.querySelector("#lottieTabCountAll");
  const elRef = document.querySelector("#lottieTabCountRef");
  const elProd = document.querySelector("#lottieTabCountProd");
  if (elAll) elAll.textContent = String(prodLotties.length);
  if (elRef) elRef.textContent = String(refLotties.length);
  if (elProd) elProd.textContent = String(prodLotties.length);

  document.querySelectorAll("[data-lottie-tab]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.lottieTab === selectedLottieColumn));
  });
  document.querySelectorAll("[data-ref-filter]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.refFilter === selectedRefFilter);
  });

  const deliveryMotions = getDeliveryMotions();
  document.body.classList.toggle("is-home-view", isHome);
  if (isHome) {
    visibleMotions = deliveryMotions;
  } else if (selectedKind === "web") {
    visibleMotions = webVersionItems().filter((item) => matchesQuery(item, query) && (selectedCategory === "all" || item.category === selectedCategory));
  } else if (selectedKind === "all") {
    visibleMotions = deliveryMotions.filter((item) => matchesQuery(item, query) && (selectedCategory === "all" || item.category === selectedCategory));
  } else {
    visibleMotions = motions.filter((item) => {
      const matchesSearch = matchesQuery(item, query);
      const matchesKind = item.kind === selectedKind;
      const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;

      const isRef = isReferenceItem(item);
      let matchesLottieColumn = true;
      if (isLottie) {
        if (selectedLottieColumn === "reference") {
          matchesLottieColumn = isRef;
          if (matchesLottieColumn && selectedRefFilter !== "all") {
            if (selectedRefFilter === "sm") matchesLottieColumn = Boolean(item.hasStateMachine);
            else if (selectedRefFilter === "guide") matchesLottieColumn = item.subcategory === "引导与微反馈";
            else if (selectedRefFilter === "load") matchesLottieColumn = item.subcategory === "加载与形态变换";
            else if (selectedRefFilter === "celebrate") matchesLottieColumn = item.subcategory === "庆典与特效";
          }
        } else {
          matchesLottieColumn = !isRef;
        }
      }

      return matchesSearch && matchesKind && matchesCategory && matchesLottieColumn;
    });
  }

  // Tear down mounted players before the next list replaces their cards.
  const keepSkeleton = !manifestReady && !motions.length;
  if (!keepSkeleton) {
    for (const host of gallery.querySelectorAll(".media-host")) releasePreviewHost(host, { skeleton: false });
    for (const host of quickRail.querySelectorAll(".media-host")) releasePreviewHost(host, { skeleton: false });
    lazyHostObserver?.disconnect();
    gallery.replaceChildren();
    gallery.setAttribute("aria-busy", "false");
    setGalleryStatus("");
    quickRail.replaceChildren();
    previewControllers.get(videoSpotlightPlayer)?.destroy?.();
    previewControllers.delete(videoSpotlightPlayer);
    videoSpotlightPlayer.replaceChildren();
    empty.hidden = visibleMotions.length > 0;
  }
  videoSpotlight.hidden = isHome || selectedKind !== "video" || visibleMotions.length === 0;
  if (manifestReady || motions.length) count.textContent = String(visibleMotions.length);
  homeView.hidden = !isHome;
  quickSection.hidden = isHome || isInteractiveKind(selectedKind);
  document.querySelector("#webLibraryIntro").hidden = isHome || selectedKind !== "web";
  document.querySelector("#motionLibraryIntro").hidden = isHome || selectedKind !== "motion";
  document.querySelectorAll("[data-library-media-only]").forEach((el) => { el.hidden = isInteractiveKind(selectedKind); });
  libraryView.hidden = isHome;
  document.querySelector("#webReleaseSection").hidden = isHome || selectedKind !== "web";
  document.querySelector("#v2Drafts").hidden = true;
  gallery.hidden = false;
  category.disabled = false;
  const versionCount = webVersionCount();
  document.querySelector("#webReleaseTitle").textContent = selectedWebRelease === "all" ? "全部 Web 动效" : `动效 ${selectedWebRelease}`;
  document.querySelector("#webReleaseNote").textContent = `${versionCount} 个动效 · 悬停预览，打开详情可体验或下载`;
  document.querySelector("#v1Download").hidden = selectedWebRelease !== "v1";
  document.querySelector("#v2Download").hidden = selectedWebRelease !== "v2";
  document.querySelectorAll("[data-web-release]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.webRelease === selectedWebRelease));
    const label = button.querySelector("span");
    if (label) label.textContent = `${webVersionCount(button.dataset.webRelease)} 项`;
  });


  if (isHome) {
    updateFormatActiveState();
    return;
  }

  if (selectedKind === "video" && visibleMotions.length) {
    renderVideoSpotlight(visibleMotions[0]);
  }

  const quickMotions = [...visibleMotions]
    .filter((item) => !isReferenceItem(item))
    .sort((a, b) => getUpdatedTime(b) - getUpdatedTime(a))
    .slice(0, 8);

  renderGalleryCards(visibleMotions, selectedKind);

  for (const motion of quickMotions.filter((item) => !isInteractiveKind(item.kind))) {
    quickRail.append(createQuickCard(motion));
  }

  updateFormatActiveState();
  syncPreviewHosts();
}

function renderVideoSpotlight(motion) {
  videoSpotlightTitle.textContent = motion.fileName || motion.name || filenameToName(motion.file);
  videoSpotlightMeta.textContent = [motion.category, motion.interactionType, "MOV / MP4 / HEVC / Alpha"]
    .filter(Boolean)
    .join("  /  ");
  setupPreviewHost(videoSpotlightPlayer, motion);
  videoSpotlightStage.onclick = () => openDetail(motion);
}

function getUpdatedTime(motion) {
  const time = Date.parse(motion.updatedAt || motion.createdAt || "");
  return Number.isFinite(time) ? time : 0;
}

function createWebBlockHeading(text) {
  const heading = document.createElement("h2");
  heading.className = "web-source-heading";
  heading.textContent = text;
  return heading;
}

function appendVersionedWebCards(items, labelFor) {
  let previousVersion = "";
  for (const motion of items) {
    const version = motion.webRelease || "v1";
    if (version !== previousVersion) {
      gallery.append(createWebBlockHeading(labelFor(version)));
      previousVersion = version;
    }
    gallery.append(createCard(motion));
  }
}

function renderGalleryCards(items, selectedKind) {
  if (selectedKind === "web") {
    if (selectedWebRelease === "all") {
      appendVersionedWebCards(items, (version) => `sipplay / ${version}`);
      return;
    }
    if (items.length) gallery.append(createWebBlockHeading(`sipplay / ${selectedWebRelease}`));
    for (const motion of items) gallery.append(createCard(motion));
    return;
  }

  if (selectedKind === "all") {
    let previousVersion = "";
    for (const motion of items) {
      if (isWebFormat(motion)) {
        const version = motion.webRelease || "v1";
        if (version !== previousVersion) {
          gallery.append(createWebBlockHeading(`Web 组件 · ${version}`));
          previousVersion = version;
        }
      }
      gallery.append(createCard(motion));
    }
    return;
  }

  if (selectedKind !== "lottie") {
    for (const motion of items) gallery.append(createCard(motion));
    return;
  }

  const recentItems = [];
  const historicalItems = [];
  for (const motion of items) {
    if (isHistoricalLottie(motion)) historicalItems.push(motion);
    else recentItems.push(motion);
  }

  for (const motion of recentItems) gallery.append(createCard(motion));

  if (!historicalItems.length) return;
  gallery.append(createHistoryDivider(historicalItems.length));
  for (const motion of historicalItems) gallery.append(createCard(motion));
}

function isHistoricalLottie(motion) {
  if (motion.kind !== "lottie") return false;
  const time = Date.parse(motion.firstSeenAt || motion.createdAt || motion.updatedAt || "");
  return Number.isFinite(time) && time < Date.parse("2026-07-01T00:00:00+08:00");
}

function createHistoryDivider(amount) {
  const divider = document.createElement("div");
  divider.className = "history-divider";
  divider.innerHTML = `
    <strong>历史上传动效</strong>
    <em>${amount} 个 / 7 月前上传</em>
  `;
  return divider;
}

function createQuickCard(motion) {
  const node = quickTemplate.content.firstElementChild.cloneNode(true);
  const host = node.querySelector(".media-host");
  const label = node.querySelector("span");

  setupPreviewHost(host, motion);
  label.textContent = getMotionTitle(motion);
  node.title = `${label.textContent} - ${motion.kindLabel} - ${motion.category || "未分类"}`;
  node.addEventListener("click", () => openDetail(motion));

  return node;
}

function createCard(motion) {
  const node = template.content.firstElementChild.cloneNode(true);
  const host = node.querySelector(".media-host");
  const title = node.querySelector("h2");
  const path = node.querySelector(".path");
  const resolution = node.querySelector(".resolution");
  const badge = node.querySelector(".badge");
  const tags = node.querySelector(".tags");
  const openLink = node.querySelector("a");
  const downloadLink = node.querySelector(".download-link");

  setupPreviewHost(host, motion);

  title.textContent = getMotionTitle(motion);
  path.textContent = motion.file;
  path.title = motion.file;
  resolution.textContent = motion.width && motion.height ? `${motion.width} × ${motion.height}` : "规格 --";
  if (motion.hasStateMachine) {
    badge.textContent = "⚡ 状态机";
    badge.classList.add("badge-state-machine");
  } else if (motion.isReference || motion.isDotLottie) {
    badge.textContent = "dotLottie";
    badge.classList.add("badge-reference");
  } else {
    badge.textContent = motion.kindLabel || labelForKind(motion.kind);
  }
  openLink.href = motion.file;
  downloadLink.href = motion.file;
  downloadLink.download = getDownloadName(motion);

  if (isInteractiveKind(motion.kind)) {
    node.classList.add("web-motion-card");
    path.textContent = motion.id;
    resolution.textContent = motion.description;
    resolution.dataset.loaded = "true";
    node.querySelector('[data-action="detail"]').textContent = "体验 / 代码";
    node.querySelector('[data-action="copy"]').textContent = "复制 HTML";
    openLink.textContent = "独立体验";
    downloadLink.textContent = "下载 HTML";
    if (motion.kind === "web-page") {
      downloadLink.href = motion.download || motion.file;
      downloadLink.download = `${motion.id}.html`;
      if (motion.mobileVideo) {
        const phone = downloadLink.cloneNode(false);
        phone.classList.remove("download-link");
        phone.href = motion.mobileVideo;
        phone.download = `${motion.id}-mobile.mp4`;
        phone.textContent = "手机 MP4";
        node.querySelector('[data-action="copy"]').replaceWith(phone);
        downloadLink.download = motion.fileName;
        downloadLink.textContent = "网页 MP4";
        node.querySelector('[data-action="detail"]').textContent = "视频详情";
      }
    } else {
      downloadLink.addEventListener("click", (event) => {
        event.preventDefault();
        downloadExample(motion);
      });
    }
  }

  const tagValues = [motion.category, motion.interactionType, ...(motion.tags || [])].filter(Boolean);
  for (const tag of tagValues) {
    const tagNode = document.createElement("span");
    tagNode.textContent = tag;
    tags.append(tagNode);
  }

  node.addEventListener("click", async (event) => {
    const action = event.target.dataset.action;
    if (!action && event.target.closest("a")) return;
    if (!action) {
      openDetail(motion);
      return;
    }

    const controller = ensurePreviewController(host, motion);
    if (action === "play") controller.play?.();
    if (action === "pause") controller.pause?.();
    if (action === "detail") openDetail(motion);
    if (action === "copy") {
      if (motion.kind === "web-page") {
        await copyPageHtml(event.target, motion);
        return;
      }
      if (isInteractiveKind(motion.kind)) {
        await copyExample(event.target, motion);
        return;
      }
      await navigator.clipboard.writeText(motion.file);
      event.target.textContent = "已复制";
      window.setTimeout(() => {
        event.target.textContent = "复制路径";
      }, 1100);
    }
  });

  return node;
}

function setupPreviewHost(host, motion) {
  host.classList.toggle("is-lottie", motion.kind === "lottie");
  host.dataset.loaded = "false";
  host.dataset.visible = "false";
  host.dataset.previewActive = "false";
  host.dataset.kind = motion.kind === "web-page" ? "web" : motion.kind;
  host.dataset.src = motion.file;
  applyMediaSizing(host, motion);
  bindPreviewFocusPlayback(host, motion);

  paintPreviewSkeleton(host);
  if (lazyHostObserver) {
    lazyHostObserver.observe(host);
    return;
  }

  host.dataset.visible = "true";
  ensurePreviewController(host, motion);
  syncPreviewHost(host);
  updateVisibleHostInfo(host, motion);
}

function handleHostVisibility(entries) {
  for (const entry of entries) {
    const host = entry.target;
    const motion = findMotionByFile(host.dataset.src);
    host.dataset.visible = entry.isIntersecting ? "true" : "false";

    if (entry.isIntersecting && motion) {
      ensurePreviewController(host, motion);
      syncPreviewHost(host);
      updateVisibleHostInfo(host, motion);
    } else if (distanceFromViewport(host) > 900) {
      releasePreviewHost(host);
    } else {
      syncPreviewHost(host);
    }
  }
}

function distanceFromViewport(host) {
  const rect = host.getBoundingClientRect();
  if (rect.bottom < 0) return -rect.bottom;
  if (rect.top > window.innerHeight) return rect.top - window.innerHeight;
  return 0;
}

function releasePreviewHost(host, { skeleton = true } = {}) {
  previewControllers.get(host)?.destroy?.();
  previewControllers.delete(host);
  host.replaceChildren();
  host.classList.remove("media-error", "is-page-fit", "is-page-viewport");
  host.dataset.loaded = "false";
  if (skeleton && host.isConnected) paintPreviewSkeleton(host);
}

function paintPreviewSkeleton(host) {
  if (host.querySelector(".preview-skeleton")) return;
  const skeleton = document.createElement("span");
  skeleton.className = "preview-skeleton";
  skeleton.setAttribute("aria-hidden", "true");
  host.append(skeleton);
}

function ensurePreviewController(host, motion) {
  if (previewControllers.has(host)) return previewControllers.get(host);
  const controller = createMediaController(host, motion, { detail: false });
  previewControllers.set(host, controller);
  host.dataset.loaded = "true";
  controller.ready?.().then(() => syncPreviewHost(host)).catch(() => {});
  return controller;
}

function syncPreviewHosts() {
  for (const host of document.querySelectorAll(".gallery .media-host, .quick-rail .media-host, #videoSpotlightPlayer")) {
    syncPreviewHost(host);
  }
}

function syncPreviewHost(host) {
  const controller = previewControllers.get(host);
  if (!controller) return;

  controller.setSpeed?.(Number(speed.value));
  controller.setLoop?.(loop.checked);

  const hoverOnly = autoplay.checked;
  const shouldPlay = host.dataset.visible === "true" && (hoverOnly ? host.dataset.previewActive === "true" : true);
  if (shouldPlay) controller.play?.();
  else {
    controller.pause?.();
    if (hoverOnly) controller.showPoster?.();
  }
}

function bindPreviewFocusPlayback(host, motion) {
  const target = host.closest(".preview") || host.closest(".quick-card") || host;
  const activate = () => {
    host.dataset.previewActive = "true";
    ensurePreviewController(host, motion);
    syncPreviewHost(host);
  };
  const deactivate = () => {
    host.dataset.previewActive = "false";
    syncPreviewHost(host);
  };

  target.addEventListener("pointerenter", activate);
  target.addEventListener("pointerleave", deactivate);
  target.addEventListener("focusin", activate);
  target.addEventListener("focusout", deactivate);
}

async function openDetail(motion, family = motion.variants ? motion : null) {
  if (family && motion.variants) motion = family.variants.find(v => v.file === family.file) || family.variants[0];
  activeMotion = motion;
  const title = family ? family.name : getMotionTitle(motion);
  detailTitle.textContent = title;
  detailPath.textContent = motion.file;
  detailPath.title = motion.file;
  stopTimelineLoop();
  resetTimeline();
  detailResolution.textContent = "--";
  detailController?.destroy?.();
  detailController = null;
  detailHost.replaceChildren();
  detailOpen.href = motion.file;
  detailDownload.href = motion.kind === "web-page" ? (motion.download || motion.file) : motion.file;
  detailDownload.download = motion.kind === "web-page" ? `${motion.id}.html` : getDownloadName(motion);
  detailHost.dataset.kind = motion.kind === "web-page" ? "web" : motion.kind;
  setupWebDetail(motion, () => detailController);
  document.querySelector("#detailMobileVideo")?.remove();
  if (motion.mobileVideo) {
    detailDownload.download = motion.fileName;
    detailDownload.textContent = "网页 MP4";
    const phone = document.createElement("a");
    phone.id = "detailMobileVideo";
    phone.href = motion.mobileVideo;
    phone.download = `${motion.id}-mobile.mp4`;
    phone.textContent = "手机 MP4";
    detailDownload.after(phone);
    document.querySelector("#webCode").textContent = profileVideoMarkup(motion);
  }
  renderFamilyPanel(family, motion, (variant, group) => openDetail(variant, group));
  renderStateMachinePanel(motion, () => detailController);
  setupDotLottieActions(motion);
  if (family) detailLoop.checked = motion.playbackSegment === "loop" || motion.sourceComponent === "sipplay-voice-wave";
  detailTags.replaceChildren();

  const tags = (isInteractiveKind(motion.kind) ? [motion.category, motion.interactionType] : [motion.kindLabel || labelForKind(motion.kind), motion.category, motion.interactionType, ...(motion.tags || [])]).filter(Boolean);
  for (const tag of tags) {
    const node = document.createElement("span");
    node.textContent = tag;
    detailTags.append(node);
  }

  detailDialog.showModal();
  const previousComment = detailComments?.dataset.term;
  mountItemComments(detailComments, motion, { family });
  if (detailComments?.dataset.term !== previousComment) detailComments.closest(".detail-shell")?.scrollTo?.(0, 0);
  updateDetailInfo(motion);
  await nextFrame();
  if (!detailDialog.open || activeMotion !== motion) return;
  detailController = createMediaController(detailHost, motion, { detail: true });
  const controller = detailController;
  syncDetailPlayer();
  await controller.ready?.();
  if (!detailDialog.open || activeMotion !== motion || detailController !== controller) return;
  await updateDetailInfo(motion);
  detailController.play?.();
  if (!isInteractiveKind(motion.kind)) startTimelineLoop();
}

function profileVideoMarkup(motion) {
  const link = path => new URL(path, document.baseURI).href;
  return `<video muted loop playsinline preload="metadata" controls style="display:block;width:100%;height:auto">
  <source media="(max-width: 620px)" src="${link(motion.mobileVideo)}" type="video/mp4">
  <source src="${link(motion.download)}" type="video/mp4">
</video>`;
}

async function copyPageHtml(button, motion) {
  const label = button.textContent;
  try {
    if (motion.mobileVideo) {
      await navigator.clipboard.writeText(profileVideoMarkup(motion));
      button.textContent = "已复制 HTML";
      window.setTimeout(() => { if (button.isConnected) button.textContent = label; }, 1600);
      return;
    }
    const response = await fetch(motion.download || motion.file);
    if (!response.ok) throw new Error("html");
    await navigator.clipboard.writeText(await response.text());
    button.textContent = "已复制 HTML";
  } catch {
    button.textContent = "复制失败，请下载 HTML";
  }
  window.setTimeout(() => { if (button.isConnected) button.textContent = label; }, 1600);
}

function createPagePreview(host, motion, options = {}) {
  const frame = document.createElement("iframe");
  frame.className = "web-component-frame";
  frame.title = `${motion.name} · 预览`;
  frame.tabIndex = options.detail ? 0 : -1;
  frame.setAttribute("referrerpolicy", "no-referrer");
  host.dataset.kind = "web";
  host.append(frame);
  const scene = pageSceneSize(motion.id);
  const releaseFit = fitWebFrame(frame, host, {
    scene: { width: motion.width || scene.width, height: motion.height || scene.height },
    detail: Boolean(options.detail),
  });
  const src = pagePreviewURL(motion.file, options.detail);
  const show = () => { frame.src = src; };
  show();
  return {
    element: frame,
    play() {
      if (!frame.getAttribute("src")) show();
      frame.contentWindow?.__sipplayMotionPreview?.play?.();
    },
    pause() { frame.contentWindow?.__sipplayMotionPreview?.pause?.(); },
    showPoster() {},
    replay() { frame.src = "about:blank"; show(); },
    setLoop(value) { frame.contentWindow?.__sipplayMotionPreview?.setLoop?.(value); },
    setSpeed(value) { frame.contentWindow?.__sipplayMotionPreview?.setSpeed?.(value); },
    destroy() { releaseFit(); frame.removeAttribute("src"); },
  };
}

function createMediaController(host, motion, options = {}) {
  host.replaceChildren();
  if (motion.kind === "web-page") return createPageController(host, motion, options);
  if (isInteractiveKind(motion.kind)) return createWebController(host, motion, options);
  if (motion.kind === "lottie") return createLottieController(host, motion, options);
  if (motion.kind === "gif") return createImageController(host, motion);
  if (motion.kind === "hevc" || motion.kind === "video") return createVideoController(host, motion, options);
  if (motion.kind === "rive") return createRiveController(host, motion);
  return createFallbackController(host, motion);
}

function createLottieController(host, motion, options = {}) {
  if (motion.file?.endsWith(".lottie") || motion.isDotLottie) {
    const player = document.createElement("dotlottie-wc");
    player.setAttribute("src", motion.file);
    if (motion.hasStateMachine && motion.stateMachineId) {
      player.setAttribute("stateMachineId", motion.stateMachineId);
    } else {
      player.setAttribute("loop", "");
    }
    player.style.width = "100%";
    player.style.height = "100%";
    player.style.display = "block";
    host.append(player);

    const readyPromise = new Promise((resolve) => {
      player.addEventListener("load", () => resolve(), { once: true });
      player.addEventListener("ready", () => resolve(), { once: true });
      setTimeout(resolve, 800);
    });
    const runtime = () => player.dotLottie || player;
    let wantsPlayback = false;

    return {
      element: player,
      ready: () => readyPromise,
      play: async () => {
        wantsPlayback = true;
        player.setAttribute("autoplay", "");
        await readyPromise;
        if (!wantsPlayback) return;
        const animation = runtime();
        if (animation.isLoaded === false) {
          const onLoad = () => {
            animation.removeEventListener?.("load", onLoad);
            if (wantsPlayback) animation.play?.();
          };
          animation.addEventListener?.("load", onLoad);
          return;
        }
        return animation.play?.();
      },
      pause: () => { wantsPlayback = false; runtime().pause?.(); },
      showPoster: () => {},
      setLoop: (value) => { player.toggleAttribute("loop", value); runtime().setLoop?.(value); },
      setSpeed: (value) => runtime().setSpeed?.(value),
      seek: (frame) => runtime().setFrame?.(frame),
      getFrame: () => Number(runtime().currentFrame || 0),
      destroy: () => {
        wantsPlayback = false;
        runtime().pause?.();
        player.removeAttribute("src");
      },
      stateMachineLoad: (id) => player.stateMachineLoad?.(id),
      stateMachineStart: () => player.stateMachineStart?.(),
      stateMachineStop: () => player.stateMachineStop?.(),
      stateMachineFireEvent: (name) => player.stateMachineFireEvent?.(name),
      stateMachineSetBooleanInput: (name, val) => player.stateMachineSetBooleanInput?.(name, val),
      stateMachineSetNumericInput: (name, val) => player.stateMachineSetNumericInput?.(name, val),
      stateMachineGetCurrentState: () => player.stateMachineGetCurrentState?.(),
      stateMachineGetInputs: () => player.stateMachineGetInputs?.(),
    };
  }

  const player = document.createElement("lottie-player");
  player.setAttribute("background", "transparent");
  player.setAttribute("loading", "lazy");
  player.setAttribute("src", motion.file);
  host.append(player);
  let animationItem = null;

  const showPoster = () => {
    if (!animationItem || options.detail) return;
    const totalFrames = Number(animationItem.totalFrames) || Number(animationItem.animationData?.op) || 0;
    const frame = Math.max(1, Math.floor(totalFrames * previewPosterFrameRatio));
    animationItem.goToAndStop(frame, true);
  };

  const ready = async () => {
    if (typeof player.load === "function") {
      try {
        await player.load(motion.file);
      } catch {
        player.setAttribute("src", motion.file);
      }
    }

    try {
      if (typeof player.getLottie === "function") animationItem = await player.getLottie();
    } catch {
      animationItem = null;
    }
  };

  const readyPromise = ready();
  return {
    element: player,
    ready: () => readyPromise,
    play: () => player.play?.(),
    pause: () => player.pause?.(),
    showPoster,
    setLoop: (value) => player.toggleAttribute("loop", value),
    setSpeed: (value) => player.setSpeed?.(value),
    seek: (frame) => animationItem?.goToAndStop?.(frame, true) || player.seek?.(frame),
    getFrame: () => Number(animationItem?.currentFrame || 0),
    destroy: () => {
      player.pause?.();
      player.removeAttribute("src");
    },
  };
}

function createImageController(host, motion) {
  const image = document.createElement("img");
  image.src = motion.file;
  image.alt = motion.name || filenameToName(motion.file);
  image.loading = "lazy";
  image.decoding = "async";
  host.append(image);
  return {
    element: image,
    play: () => {},
    pause: () => {},
    showPoster: () => {},
    setLoop: () => {},
    setSpeed: () => {},
    destroy: () => image.removeAttribute("src"),
  };
}

function createVideoController(host, motion, options = {}) {
  const video = document.createElement("video");
  video.src = canPlayOriginalVideo(video, motion) ? motion.file : motion.previewFile || motion.file;
  video.muted = true;
  video.playsInline = true;
  video.setAttribute("playsinline", "");
  video.preload = "metadata";
  video.controls = false;
  host.append(video);
  let unsupported = false;
  const showPoster = () => {
    if (!Number.isFinite(video.duration) || options.detail) return;
    video.currentTime = Math.max(0, video.duration * previewPosterFrameRatio);
  };

  const showUnsupported = () => {
    if (unsupported) return;
    unsupported = true;
    host.classList.add("media-error");
    host.append(createFallbackNode("浏览器暂不支持此视频编码", "可尝试 Safari / iOS，或下载原文件"));
  };

  video.addEventListener("loadedmetadata", showPoster, { once: true });
  video.addEventListener("error", showUnsupported);

  return {
    element: video,
    ready: () =>
      new Promise((resolve) => {
        if (Number.isFinite(video.duration) && video.duration > 0) resolve();
        else {
          video.addEventListener("loadedmetadata", resolve, { once: true });
          video.addEventListener("error", resolve, { once: true });
        }
      }),
    play: () => video.play().catch(() => {}),
    pause: () => video.pause(),
    showPoster,
    setLoop: (value) => {
      video.loop = value;
    },
    setSpeed: (value) => {
      video.playbackRate = value;
    },
    seek: (frame) => {
      if (!activeMotionInfo?.frameRate) return;
      video.currentTime = Number(frame) / activeMotionInfo.frameRate;
    },
    getFrame: () => (activeMotionInfo?.frameRate ? video.currentTime * activeMotionInfo.frameRate : 0),
    destroy: () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
    },
  };
}

function canPlayOriginalVideo(video, motion) {
  if (!motion.previewFile) return true;
  const original = String(motion.file || "").split(/[?#]/)[0];
  // Only Safari attempts `file`, and only as an HEVC / QuickTime original.
  // VP9 WebM alpha stays on previewFile so the gallery is not handed qtrle or WebM.
  if (!/\.(mov|mp4|m4v)$/i.test(original)) return false;
  const userAgent = navigator.userAgent || "";
  const isSafari = /Safari/i.test(userAgent) && !/Chrome|Chromium|CriOS|Android/i.test(userAgent);
  if (!isSafari) return false;
  return [
    video.canPlayType('video/mp4; codecs="hvc1"'),
    video.canPlayType("video/quicktime"),
  ].some((result) => result === "probably" || result === "maybe");
}

function createRiveController(host, motion) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 640;
  host.append(canvas);
  let riveInstance = null;

  if (window.rive?.Rive) {
    riveInstance = new window.rive.Rive({
      src: motion.file,
      canvas,
      autoplay: false,
      fit: window.rive.Fit?.Contain,
    });
  } else {
    host.replaceChildren(createFallbackNode("Rive 预览器加载失败", "可以打开文件下载查看"));
  }

  return {
    element: canvas,
    play: () => riveInstance?.play?.(),
    pause: () => riveInstance?.pause?.(),
    setLoop: () => {},
    setSpeed: () => {},
    destroy: () => riveInstance?.cleanup?.(),
  };
}

function createFallbackController(host, motion) {
  const node = createFallbackNode(motion.kindLabel || labelForKind(motion.kind), "点击查看可打开完整文件");
  host.append(node);
  return {
    element: node,
    play: () => {},
    pause: () => {},
    setLoop: () => {},
    setSpeed: () => {},
    destroy: () => {},
  };
}

function createFallbackNode(title, subtitle) {
  const node = document.createElement("div");
  node.className = "fallback-preview";
  const strong = document.createElement("strong");
  const span = document.createElement("span");
  strong.textContent = title;
  span.textContent = subtitle;
  node.append(strong, span);
  return node;
}

function syncDetailPlayer() {
  detailSpeedLabel.textContent = `${detailSpeed.value}x`;
  detailController?.setSpeed?.(Number(detailSpeed.value));
  detailController?.setLoop?.(detailLoop.checked);
}

function applyPreviewBackground(value, options = {}) {
  const color = normalizeHexColor(value) || defaultPreviewBackground;
  const label = color.toUpperCase();
  document.documentElement.style.setProperty("--preview-bg", color);
  syncWebBackgrounds();
  previewBg.value = color;
  detailPreviewBg.value = color;
  previewBgLabel.textContent = label;
  detailPreviewBgLabel.textContent = label;

  if (options.persist !== false) {
    localStorage.setItem(previewBackgroundKey, color);
  }
}

function normalizeHexColor(value) {
  const color = String(value || "").trim();
  if (/^#[0-9a-f]{6}$/i.test(color)) return color.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(color)) {
    return `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`.toLowerCase();
  }
  return "";
}

async function updateVisibleCardResolution(host, motion) {
  return updateVisibleHostInfo(host, motion);
}

async function updateVisibleHostInfo(host, motion) {
  if (host.dataset.sized === "true") return;
  let info = null;
  try {
    info = await getMotionInfo(motion);
    applyMediaSizing(host, info);
  } catch {
    info = null;
  }

  if (info?.width) host.dataset.sized = "true";
  const resolution = host.closest(".motion-card")?.querySelector(".resolution");
  if (!resolution || resolution.dataset.loaded === "true") return;
  resolution.dataset.loaded = "true";
  if (info) {
    resolution.textContent = `规格 ${formatInfoSummary(info, motion)}`;
  } else {
    resolution.textContent = "规格 未知";
  }
}

async function updateDetailInfo(motion) {
  if (isInteractiveKind(motion.kind)) return;
  try {
    const info = await getMotionInfo(motion);
    if (activeMotion?.file !== motion.file) return;
    applyMediaSizing(detailHost, info);
    applyMotionInfo(info, motion);
    detailResolution.textContent = formatResolution(info);
  } catch {
    if (activeMotion?.file !== motion.file) return;
    resetTimeline("未知");
    detailResolution.textContent = "未知";
  }
}

function applyMediaSizing(host, info) {
  if (!host || !info?.width || !info?.height) return;
  host.style.setProperty("--media-aspect", `${info.width} / ${info.height}`);
  // Web documents keep a full-bleed host. Detail uses it as a real viewport.
  // Gallery cards scale the scene inside the same host.
  if (host.dataset.kind === "web" || info.kind === "web-page") return;
  const bounds = getMediaBounds(host);
  const fitted = fitWithin(info.width, info.height, bounds.width, bounds.height);
  host.style.width = `${fitted.width}px`;
  host.style.height = `${fitted.height}px`;
}

function getMediaBounds(host) {
  const detailStage = host.closest(".detail-preview");
  if (detailStage) {
    const rect = detailStage.getBoundingClientRect();
    return {
      width: Math.max(220, Math.min(760, rect.width * 0.94)),
      height: Math.max(220, Math.min(760, rect.height * 0.94)),
    };
  }

  const quickStage = host.closest(".quick-card");
  if (quickStage) {
    const rect = host.getBoundingClientRect();
    return {
      width: Math.max(80, rect.width || 148),
      height: Math.max(70, rect.height || 116),
    };
  }

  const previewStage = host.closest(".preview");
  const rect = previewStage?.getBoundingClientRect();
  return {
    width: Math.max(120, Math.min(230, (rect?.width || 295) * 0.78)),
    height: Math.max(120, Math.min(200, (rect?.height || 214) * 0.78)),
  };
}

function fitWithin(width, height, maxWidth, maxHeight) {
  const scale = Math.min(maxWidth / width, maxHeight / height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

async function getMotionInfo(motion) {
  if (motionInfoCache.has(motion.file)) return motionInfoCache.get(motion.file);
  let info;
  if (motion.kind === "web-page" && motion.width && motion.height) {
    info = { width: motion.width, height: motion.height, kind: "web-page", frameRate: 0, frames: 0, duration: 0, inPoint: 0, outPoint: 0 };
  } else if (motion.width && motion.height && motion.duration) {
    info = {
      width: motion.width,
      height: motion.height,
      frameRate: motion.frameRate || 60,
      frames: motion.frames || Math.round(motion.duration * (motion.frameRate || 60)),
      duration: motion.duration,
      inPoint: 0,
      outPoint: motion.frames || Math.round(motion.duration * (motion.frameRate || 60))
    };
  } else if (motion.kind === "lottie") info = await getLottieInfo(motion.file);
  else if (motion.kind === "hevc" || motion.kind === "video") info = await getVideoInfo(motion.previewFile || motion.file);
  else if (motion.kind === "gif") info = await getImageInfo(motion.file);
  else info = { width: 0, height: 0, frames: 0, duration: 0, frameRate: 0 };
  motionInfoCache.set(motion.file, info);
  return info;
}

async function getLottieInfo(file) {
  const response = await fetch(file);
  if (!response.ok) throw new Error("Unable to read lottie json");
  const data = await response.json();
  const frameRate = Number(data.fr) || 0;
  const inPoint = Number(data.ip) || 0;
  const outPoint = Number(data.op) || 0;
  const width = Number(data.w) || 0;
  const height = Number(data.h) || 0;
  const frames = Math.max(0, Math.round(outPoint - inPoint));
  const duration = frameRate > 0 ? frames / frameRate : 0;
  return { frameRate, inPoint, outPoint, width, height, frames, duration };
}

function getVideoInfo(file) {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      const duration = Number(video.duration) || 0;
      const frameRate = 30;
      resolve({
        width: video.videoWidth || 0,
        height: video.videoHeight || 0,
        frameRate,
        frames: Math.round(duration * frameRate),
        duration,
      });
    };
    video.onerror = reject;
    video.src = file;
  });
}

function getImageInfo(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () =>
      resolve({
        width: image.naturalWidth || 0,
        height: image.naturalHeight || 0,
        frames: 0,
        duration: 0,
        frameRate: 0,
      });
    image.onerror = reject;
    image.src = file;
  });
}

function formatInfoSummary(info, motion) {
  const resolution = formatResolution(info);
  if (motion.kind === "lottie" && info.frames) return `${resolution} / ${info.frames.toLocaleString()}帧`;
  if ((motion.kind === "hevc" || motion.kind === "video") && info.duration) return `${resolution} / ${formatSeconds(info.duration)}s`;
  return resolution;
}

function formatResolution(info) {
  if (!info?.width || !info?.height) return "未知";
  return `${Math.round(info.width).toLocaleString()} × ${Math.round(info.height).toLocaleString()}`;
}

function resetTimeline(label = "--") {
  activeMotionInfo = null;
  detailTimeline.disabled = true;
  detailTimeline.min = "0";
  detailTimeline.max = "0";
  detailTimeline.value = "0";
  detailCurrentFrame.textContent = label;
  detailTotalFrames.textContent = label;
  detailCurrentTime.textContent = label;
  detailTotalDuration.textContent = label;
}

function applyMotionInfo(info, motion) {
  activeMotionInfo = info;
  const hasTimeline = (motion.kind === "lottie" || motion.kind === "hevc" || motion.kind === "video") && info.frames > 0;
  detailTimeline.disabled = !hasTimeline;
  detailTimeline.min = "0";
  detailTimeline.max = String(info.frames || 0);
  detailTimeline.value = "0";
  detailTotalFrames.textContent = info.frames ? info.frames.toLocaleString() : "--";
  detailTotalDuration.textContent = info.duration ? `${formatSeconds(info.duration)}s` : "--";
  updateTimelineLabels(0);
}

function updateTimelineLabels(frame) {
  if (!activeMotionInfo) return;
  const safeFrame = Math.min(activeMotionInfo.frames || 0, Math.max(0, Math.round(frame)));
  const currentSeconds = activeMotionInfo.frameRate > 0 ? safeFrame / activeMotionInfo.frameRate : 0;
  detailCurrentFrame.textContent = activeMotionInfo.frames ? safeFrame.toLocaleString() : "--";
  detailCurrentTime.textContent = activeMotionInfo.duration ? `${formatSeconds(currentSeconds)}s` : "--";
  detailTimeline.value = String(safeFrame);
}

function seekDetailFrame(frame) {
  const targetFrame = Number(frame);
  if (!Number.isFinite(targetFrame)) return;

  detailController?.pause?.();
  stopTimelineLoop();
  detailController?.seek?.(targetFrame);
  updateTimelineLabels(targetFrame);
}

function startTimelineLoop() {
  stopTimelineLoop();

  const tick = () => {
    if (activeMotionInfo && detailController?.getFrame) {
      updateTimelineLabels(detailController.getFrame());
    }

    timelineRaf = window.requestAnimationFrame(tick);
  };

  timelineRaf = window.requestAnimationFrame(tick);
}

function stopTimelineLoop() {
  if (!timelineRaf) return;
  window.cancelAnimationFrame(timelineRaf);
  timelineRaf = 0;
}

function nextFrame() {
  return new Promise((resolve) => window.requestAnimationFrame(resolve));
}

function formatSeconds(value) {
  if (!Number.isFinite(value)) return "0.00";
  return value >= 10 ? value.toFixed(1) : value.toFixed(2);
}

function getMotionTitle(motion) {
  const name = String(motion?.name || "").trim();
  if (name && !name.startsWith("@") && !name.includes("feishucdn.com") && !/^\d+$/.test(name)) return name;
  return motion?.fileName || filenameToName(motion?.file || "motion");
}

function filenameToName(file) {
  return file
    .split("/")
    .pop()
    .replace(/\.[^.]+$/i, "")
    .replace(/[-_]+/g, " ");
}

function getDownloadName(motion) {
  if (motion.downloadName) return motion.downloadName;

  try {
    const url = new URL(motion.file, window.location.href);
    return decodeURIComponent(url.pathname.split("/").pop() || "") || `${slugifyFileName(motion.name || "motion")}.json`;
  } catch {
    return String(motion.file || "").split("/").pop() || `${slugifyFileName(motion.name || "motion")}.json`;
  }
}

function slugifyFileName(value) {
  return (
    String(value)
      .trim()
      .replace(/\.[^.]+$/i, "")
      .replace(/[\\/:*?"<>|]+/g, "-")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "motion"
  );
}

function addLocalFiles(files) {
  const localItems = [...files]
    .filter((file) => inferKindFromFile(file.name, file.type))
    .map((file) => {
      const kind = inferKindFromFile(file.name, file.type);
      return {
        name: filenameToName(file.name),
        file: URL.createObjectURL(file),
        downloadName: file.name,
        kind,
        kindLabel: labelForKind(kind),
        category: "临时预览",
        tags: ["local"],
        mimeType: file.type,
      };
    });

  motions = [...localItems, ...motions.filter((item) => item.category !== "临时预览")];
  if (kindSelect.value === 'web' && selectedWebRelease !== 'v1') enterModule('all');
  populateKinds();
  populateCategories();
  category.value = "临时预览";
  render();
}

function normalizeKind(value) {
  const text = String(value || "").trim().toLowerCase();
  if (text === "web" || text === "motion") return text;
  if (text.includes("lottie") || text.includes("json") || text.endsWith(".lottie")) return "lottie";
  if (text.includes("hevc") || text.includes("alpha") || text.includes("透明视频") || text.includes("视频动效") || text === "video") return "video";
  if (text.includes("gif") || text.endsWith(".gif")) return "gif";
  if (text.includes("riv") || text.includes("rive") || text.endsWith(".riv")) return "rive";
  if (text.includes("实践") || text.includes("app") || text.includes("交互") || /\.html?$/i.test(text)) return "practice";
  if (/\.(mov|mp4|m4v|webm)$/i.test(text)) return "video";
  return "practice";
}

function inferKindFromFile(name, type = "") {
  const text = `${name} ${type}`.toLowerCase();
  if (text.includes("application/json") || /\.json$/i.test(name) || /\.lottie$/i.test(name)) return "lottie";
  if (text.includes("image/gif") || /\.gif$/i.test(name)) return "gif";
  if (/\.riv$/i.test(name)) return "rive";
  if (/\.html?$/i.test(name)) return "practice";
  if (text.includes("video/") || /\.(mov|mp4|m4v|webm)$/i.test(name)) return "video";
  return "";
}

function labelForKind(kind) {
  return kindLabels[kind] || kind || "实践型动效";
}

function formatDescription(kind) {
  return {
    lottie: "JSON / dotLottie",
    video: "MOV / MP4 / HEVC / Alpha",
    gif: "轻量循环图",
    rive: "状态机与交互动画",
    practice: "App 内交互原型",
    web: "可交互 / 调参 / 复制代码",
    motion: "弹簧 / 手势 / 时间线 / SVG",
  }[kind] || "自定义格式";
}

function moduleIcon(kind) {
  return {
    lottie: "L",
    gif: "G",
    rive: "R",
    practice: "P",
    video: "V",
    web: "W",
    motion: "M",
  }[kind] || "M";
}

function getOrderedKinds(counts) {
  const order = ["lottie", "web", "video", "gif", "rive", "practice", "motion"];
  return Object.keys(counts).sort((a, b) => {
    const left = order.indexOf(a);
    const right = order.indexOf(b);
    if (left !== -1 || right !== -1) return (left === -1 ? 999 : left) - (right === -1 ? 999 : right);
    return labelForKind(a).localeCompare(labelForKind(b), "zh-Hans-CN");
  });
}

function countBy(list, getter) {
  return list.reduce((result, item) => {
    const key = getter(item);
    result[key] = (result[key] || 0) + 1;
    return result;
  }, {});
}

function updateFormatActiveState() {
  for (const button of formatNav.querySelectorAll(".format-button")) {
    button.classList.toggle("active", button.dataset.kind === kindSelect.value);
  }
}

search.addEventListener("input", render);
homeTrigger.addEventListener("click", showHome);
homePrimaryCta.addEventListener("click", () => enterModule("all"));
homeSecondaryCta.addEventListener("click", () => enterModule("lottie"));
kindSelect.addEventListener("change", () => {
  enterModule(kindSelect.value);
});
category.addEventListener("change", render);
refresh.addEventListener("click", () => {
  manifestSignature = "";
  manifestRevalidated = false;
  loadManifest({ refresh: true });
});

speed.addEventListener("input", () => {
  speedLabel.textContent = `${speed.value}x`;
  syncPreviewHosts();
});

previewBg.addEventListener("input", (event) => applyPreviewBackground(event.target.value));
autoplay.addEventListener("change", syncPreviewHosts);
loop.addEventListener("change", syncPreviewHosts);
fileInput.addEventListener("change", (event) => addLocalFiles(event.target.files));
detailClose.addEventListener("click", () => detailDialog.close());
detailPlay.addEventListener("click", () => {
  if (isInteractiveKind(activeMotion?.kind)) { detailController?.replay?.(); return; }
  detailController?.play?.();
  startTimelineLoop();
});
detailPause.addEventListener("click", () => {
  detailController?.pause?.();
  stopTimelineLoop();
});
detailSpeed.addEventListener("input", syncDetailPlayer);
detailLoop.addEventListener("change", syncDetailPlayer);
detailPreviewBg.addEventListener("input", (event) => applyPreviewBackground(event.target.value));
detailTimeline.addEventListener("input", (event) => seekDetailFrame(event.target.value));

detailCopy.addEventListener("click", async () => {
  if (!activeMotion) return;
  if (activeMotion.kind === "web-page") { await copyPageHtml(detailCopy, activeMotion); return; }
  if (isInteractiveKind(activeMotion.kind)) { await copyExample(detailCopy, activeMotion, getWebValues()); return; }
  await navigator.clipboard.writeText(activeMotion.file);
  detailCopy.textContent = "已复制";
  window.setTimeout(() => {
    detailCopy.textContent = "复制路径";
  }, 1100);
});

detailDownload.addEventListener("click", (event) => {
  if (activeMotion?.kind === "web-page") return;
  if (!isInteractiveKind(activeMotion?.kind)) return;
  event.preventDefault();
  downloadExample(activeMotion, getWebValues());
});

detailDialog.addEventListener("click", (event) => {
  if (event.target === detailDialog) detailDialog.close();
});

detailDialog.addEventListener("close", () => {
  detailController?.pause?.();
  detailController?.destroy?.();
  detailController = null;
  stopTimelineLoop();
  clearItemComments(detailComments);
});

dropzone.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropzone.classList.add("active");
});

dropzone.addEventListener("dragleave", () => dropzone.classList.remove("active"));

dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropzone.classList.remove("active");
  addLocalFiles(event.dataTransfer.files);
});

document.querySelectorAll(".tab").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".tab.active").classList.remove("active");
    button.classList.add("active");
    gallery.classList.toggle("list", button.dataset.view === "list");
  });
});

// Bind Lottie Column and Reference filter buttons
document.querySelectorAll("[data-lottie-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedLottieColumn = btn.dataset.lottieTab;
    if (selectedLottieColumn === "reference") {
      history.replaceState(null, "", `${location.pathname}${location.search}#lottie-reference`);
    } else {
      history.replaceState(null, "", `${location.pathname}${location.search}#lottie`);
    }
    populateCategories();
    render();
  });
});

document.querySelectorAll("[data-ref-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedRefFilter = btn.dataset.refFilter;
    render();
  });
});

loadManifest().then(() => {
  routeFromLocation();
});

function routeFromLocation() {
  const params = new URLSearchParams(location.search);
  const query = (params.get("q") || "").trim();
  const hash = location.hash;
  const numbered = entriesForNumber(query);
  const l1Window = "Lottie 动效 v1（当前产品转换稿）";
  const record = numbered.find((entry) => entry.alias_of) || numbered.find((entry) => entry.window !== l1Window) || numbered[0] || null;
  const webHash = hash.match(/^#web(?:-(v1|v2|v3))?$/);
  if (webHash) selectedWebRelease = webHash[1] || "all";
  else if (!hash && record?.window === "Web v2") selectedWebRelease = "v2";
  else if (!hash && record?.window === "Web v3") selectedWebRelease = "v3";
  else if (!hash && record?.window === "Web 组件 v1") selectedWebRelease = "v1";

  if (hash === "#lottie-reference" || hash === "#reference" || (!hash && record?.window === "参考库")) selectedLottieColumn = "reference";
  else if (hash === "#lottie" || hash === "#lottie-product" || hash === "#lottie-v1") selectedLottieColumn = "product";

  const kind = kindFromRoute(hash, record);
  if (kind) enterModule(kind);
  else if (query) enterModule("all");

  const openL1 = hash === "#lottie-v1" || (!hash && record?.window === l1Window);
  if (openL1) {
    search.value = "";
    render();
    history.replaceState(null, "", `${location.pathname}${location.search}#lottie-v1`);
    document.querySelector("#convertedLottieDialog")?.showModal();
    highlightConvertedNumber(query);
    return;
  }

  if (query) {
    search.value = query;
    render();
  }
  if (kind === "lottie" || kind === "video" || kind === "gif" || kind === "practice") {
    const nextHash = hash && hash !== "#lottie-v1" ? hash : "";
    if (nextHash) history.replaceState(null, "", `${location.pathname}${location.search}${nextHash}`);
  }
}

function kindFromRoute(hash, record) {
  if (/^#web(?:-v[123])?$/.test(hash)) return "web";
  if (["#lottie-reference", "#reference", "#lottie", "#lottie-product", "#lottie-v1"].includes(hash)) return "lottie";
  if (["#motion", "#video", "#gif", "#practice"].includes(hash)) return hash.slice(1);
  if (!record) return "";
  if (record.window.startsWith("Web")) return "web";
  if (record.window === "Motion 原生示例") return "motion";
  if (record.window === "视频动效") return "video";
  if (record.window === "GIF") return "gif";
  if (record.window === "实践型动效") return "practice";
  if (record.window.includes("Lottie") || record.window === "参考库" || record.window.startsWith("产品")) return "lottie";
  return "all";
}

function highlightConvertedNumber(number) {
  const wanted = String(number || "").trim().toUpperCase();
  const grid = document.querySelector("#convertedLottieGrid");
  if (!grid || !wanted) return;
  for (const button of grid.querySelectorAll("[data-number]")) {
    const selected = button.dataset.number.toUpperCase() === wanted;
    button.classList.toggle("is-numbered-current", selected);
    if (selected) {
      button.scrollIntoView({ block: "nearest" });
      button.focus({ preventScroll: true });
    }
  }
}
window.setInterval(loadManifest, 30000);

const releaseCanvasObserver = new ResizeObserver(entries => {
  for (const {target, contentRect} of entries) {
    const width = Number(target.dataset.sceneWidth), height = Number(target.dataset.sceneHeight);
    const scale = Math.min((contentRect.width - 24) / width, (contentRect.height - 24) / height, 1);
    target.firstElementChild.style.transform = `translate(-50%, -50%) scale(${Math.max(.01, scale)})`;
  }
});

document.querySelectorAll("[data-web-release]").forEach(button => {
  button.addEventListener("click", () => {
    selectedWebRelease = button.dataset.webRelease;
    history.replaceState(null, "", `${location.pathname}${location.search}${webReleaseHash()}`);
    window.scrollTo(0, 0);
    search.value = "";
    category.value = "all";
    populateCategories();
    render();
  });
});

const releaseDetailDialog = document.querySelector('#releaseDetailDialog');
const releaseDetailTitle = document.querySelector('#releaseDetailTitle');
const releaseDetailNote = document.querySelector('#releaseDetailNote');
const releaseDetailStage = document.querySelector('#releaseDetailStage');
const releaseDetailFacts = document.querySelector('#releaseDetailFacts');
const releaseDetailUsage = document.querySelector('#releaseDetailUsage');
let releaseDetailEpoch = 0;
const releaseManifestPromises = new Map();

function releaseAsset(path, version = "v2") {
  if (!path) return null;
  const base = new URL(`./releases/${version}/`, location.href), url = new URL(path, base);
  return url.origin === base.origin && url.pathname.startsWith(base.pathname) ? url.href : null;
}

function renderReleaseUsage(host, markdown) {
  host.replaceChildren();
  const paragraph = [], code = []; let inCode = false, list = null;
  const inline = value => value.replace(/`([^`]+)`/g, '$1');
  const flush = () => {
    if (!paragraph.length) return;
    const p = document.createElement('p'); p.textContent = inline(paragraph.join(' ')); host.append(p); paragraph.length = 0;
  };
  const flushCode = () => {
    const pre = document.createElement('pre'), node = document.createElement('code');
    node.textContent = code.join('\n'); pre.append(node); host.append(pre); code.length = 0;
  };
  for (const line of markdown.split(/\r?\n/)) {
    if (line.trim().startsWith('```')) { flush(); list = null; if (inCode) flushCode(); inCode = !inCode; continue; }
    if (inCode) { code.push(line); continue; }
    if (!line.trim()) { flush(); list = null; continue; }
    const heading = line.match(/^#{1,6}\s+(.+)/), bullet = line.match(/^[-*]\s+(.+)/);
    if (heading) { flush(); list = null; const h = document.createElement('h4'); h.textContent = inline(heading[1]); host.append(h); }
    else if (bullet) { flush(); if (!list) { list = document.createElement('ul'); host.append(list); } const li = document.createElement('li'); li.textContent = inline(bullet[1]); list.append(li); }
    else { list = null; paragraph.push(line.trim()); }
  }
  flush(); if (inCode) flushCode();
}

async function renderReleaseSwiftUI(entry, version, epoch) {
  const link = document.querySelector('#releaseDetailSwiftUI');
  const panel = document.querySelector('#releaseDetailSwiftUIPanel');
  const tabs = document.querySelector('#releaseSwiftUITabs');
  const code = document.querySelector('#releaseSwiftUICode');
  const copyBtn = document.querySelector('#releaseSwiftUICopy');
  if (!link || !panel || !tabs || !code || !copyBtn) return;
  const spec = entry?.swiftui;
  if (!spec || !Array.isArray(spec.files) || !spec.files.length) {
    link.hidden = panel.hidden = true;
    link.removeAttribute('href');
    tabs.replaceChildren();
    code.textContent = '';
    return;
  }
  const pkgUrl = releaseAsset(spec.package, version);
  if (pkgUrl) { link.href = pkgUrl; link.hidden = false; }
  else { link.hidden = true; link.removeAttribute('href'); }
  panel.hidden = false;
  tabs.replaceChildren();
  const cache = new Map();
  let activeText = '';
  const loadFile = async (file, btn) => {
    tabs.querySelectorAll('.release-swiftui-tab').forEach(b => b.setAttribute('aria-selected', String(b === btn)));
    code.textContent = '正在加载 SwiftUI 源码…';
    const url = releaseAsset(file.path, version);
    if (!url) { code.textContent = '路径无效'; return; }
    try {
      if (!cache.has(url)) {
        const res = await fetch(url);
        if (!res.ok) throw new Error('fetch');
        cache.set(url, await res.text());
      }
      if (epoch !== releaseDetailEpoch || !releaseDetailDialog.open) return;
      activeText = cache.get(url);
      code.textContent = activeText;
    } catch {
      if (epoch === releaseDetailEpoch && releaseDetailDialog.open) code.textContent = '源码加载失败，可点击「下载 SwiftUI 包」获取完整文件。';
    }
  };
  copyBtn.textContent = '复制当前代码';
  copyBtn.onclick = async () => {
    if (!activeText) return;
    try {
      await navigator.clipboard.writeText(activeText);
      copyBtn.textContent = '已复制';
    } catch {
      copyBtn.textContent = '复制失败';
    }
    setTimeout(() => { if (copyBtn.isConnected) copyBtn.textContent = '复制当前代码'; }, 1600);
  };
  let firstBtn = null;
  spec.files.forEach((file, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'release-swiftui-tab';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(idx === 0));
    btn.textContent = file.name;
    btn.addEventListener('click', () => loadFile(file, btn));
    tabs.append(btn);
    if (idx === 0) firstBtn = btn;
  });
  if (firstBtn) loadFile(spec.files[0], firstBtn);
}

async function openReleaseDetail(item, version = "v2") {
  const epoch = ++releaseDetailEpoch;
  document.querySelector('.release-detail-aside').scrollTop = 0;
  document.querySelector('.release-detail-body').scrollTop = 0;
  document.querySelector("#releaseDetailVersion").textContent = `SIPPLAY · ${version.toUpperCase()}`;
  releaseDetailTitle.textContent = item.name; releaseDetailNote.textContent = item.note;
  releaseDetailFacts.replaceChildren(); releaseDetailStage.replaceChildren();
  releaseDetailUsage.textContent = '正在加载接入说明…'; releaseDetailUsage.setAttribute('aria-busy', 'true');
  document.querySelector('#releaseDetailOpen').href = item.file;
  const download = document.querySelector('#releaseDetailDownload');
  download.href = item.download || item.file; download.download = `Sipplay-${version}-${item.id.replace('sipplay-', '')}.html`;
  const source = document.querySelector('#releaseDetailSource'), docs = document.querySelector('#releaseDetailDocs');
  const swiftLink = document.querySelector('#releaseDetailSwiftUI'), swiftPanel = document.querySelector('#releaseDetailSwiftUIPanel');
  source.hidden = docs.hidden = true; source.removeAttribute('href'); docs.removeAttribute('href');
  if (swiftLink) { swiftLink.hidden = true; swiftLink.removeAttribute('href'); }
  if (swiftPanel) swiftPanel.hidden = true;
  const loading = document.createElement('p'); loading.className = 'release-detail-loading'; loading.textContent = '正在载入交互预览…';
  const frame = document.createElement('iframe'); frame.id = 'releaseDetailFrame'; frame.title = `${item.name} · 完整交互预览`;
  frame.addEventListener('load', () => {
    loading.hidden = true;
    frame.contentDocument?.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.defaultPrevented && releaseDetailDialog.open) {
        event.preventDefault(); releaseDetailDialog.close();
      }
    });
  });
  releaseDetailStage.append(loading, frame);
  frame.src = item.file;
  if (!releaseDetailDialog.open) releaseDetailDialog.showModal();
  const releaseComments = document.querySelector("#releaseComments");
  const previousComment = releaseComments?.dataset.term;
  mountItemComments(releaseComments, item, { version });
  if (releaseComments?.dataset.term !== previousComment) releaseComments.closest(".release-detail-shell")?.scrollTo?.(0, 0);
  try {
    if (!releaseManifestPromises.has(version)) {
      releaseManifestPromises.set(version, fetch(`./releases/${version}/release.json?v=mobile-input-swiftui-20261224`).then(response => {
        if (!response.ok) throw new Error('manifest'); return response.json();
      }).catch(error => { releaseManifestPromises.delete(version); throw error; }));
    }
    const manifest = await releaseManifestPromises.get(version);
    if (epoch !== releaseDetailEpoch || !releaseDetailDialog.open) return;
    const entry = manifest.components.find(component => component.id === item.id);
    if (!entry) throw new Error('component');
    const facts = [['版本', version], ['尺寸', entry.size], ['切换时长', entry.duration ? `${entry.duration} 秒` : null]];
    for (const [label, value] of facts) {
      if (!value) continue; const term = document.createElement('dt'), definition = document.createElement('dd');
      term.textContent = label; definition.textContent = value; releaseDetailFacts.append(term, definition);
    }
    const sourceUrl = releaseAsset(entry.package || entry.source, version), docsUrl = releaseAsset(entry.usage, version);
    if (sourceUrl) { source.href = sourceUrl; source.hidden = false; source.textContent = entry.package ? '下载源码包' : '下载组件源码'; }
    renderReleaseSwiftUI(entry, version, epoch);
    if (!docsUrl) throw new Error('usage');
    docs.href = docsUrl; docs.hidden = false;
    const response = await fetch(docsUrl); if (!response.ok) throw new Error('usage');
    const markdown = await response.text();
    if (epoch !== releaseDetailEpoch || !releaseDetailDialog.open) return;
    renderReleaseUsage(releaseDetailUsage, markdown);
  } catch {
    if (epoch === releaseDetailEpoch && releaseDetailDialog.open) releaseDetailUsage.textContent = '接入说明暂时未能加载，可在独立预览中查看或稍后重试。';
  } finally {
    if (epoch === releaseDetailEpoch) releaseDetailUsage.removeAttribute('aria-busy');
  }
}

document.querySelector('#releaseDetailClose').addEventListener('click', () => releaseDetailDialog.close());
releaseDetailDialog.addEventListener('click', event => { if (event.target === releaseDetailDialog) releaseDetailDialog.close(); });
releaseDetailDialog.addEventListener('close', () => { releaseDetailEpoch++; releaseDetailStage.replaceChildren(); clearItemComments(document.querySelector("#releaseComments")); });

function renderStateMachinePanel(motion, getController) {
  const panel = document.querySelector("#dotLottieStateMachinePanel");
  if (!panel) return;
  if (!motion || !motion.hasStateMachine || !motion.stateMachines?.length) {
    panel.hidden = true;
    panel.replaceChildren();
    return;
  }

  panel.hidden = false;
  panel.replaceChildren();

  let activeSm = motion.stateMachines[0];

  const header = document.createElement("div");
  header.className = "sm-panel-header";

  const titleWrap = document.createElement("div");
  titleWrap.className = "sm-title";
  titleWrap.innerHTML = `<span>⚡ State Machine 状态机交互响应</span>`;

  const stateBadge = document.createElement("span");
  stateBadge.className = "sm-state-badge";
  stateBadge.id = "smCurrentState";
  stateBadge.textContent = `当前状态: ${activeSm.initial || "Running"}`;

  header.append(titleWrap, stateBadge);

  if (motion.stateMachines.length > 1) {
    const tabs = document.createElement("div");
    tabs.className = "sm-tabs";
    for (const sm of motion.stateMachines) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sm-tab-btn${sm.id === activeSm.id ? " active" : ""}`;
      btn.textContent = sm.name || sm.id;
      btn.addEventListener("click", () => {
        activeSm = sm;
        tabs.querySelectorAll(".sm-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
        stateBadge.textContent = `当前状态: ${sm.initial || "Running"}`;
        const ctrl = getController();
        ctrl?.stateMachineLoad?.(sm.id);
        ctrl?.stateMachineStart?.();
        renderInputs();
      });
      tabs.append(btn);
    }
    header.append(tabs);
  }

  const controlsGrid = document.createElement("div");
  controlsGrid.className = "sm-controls-grid";

  const hint = document.createElement("p");
  hint.className = "sm-hint";
  hint.textContent = "💡 提示：在上方画面中直接点击、长按或悬停可触发真实状态机转换；亦可使用下方按钮精准调用输入事件。";

  function renderInputs() {
    controlsGrid.replaceChildren();
    const inputs = activeSm.inputs || [];
    for (const input of inputs) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sm-trigger-btn";

      if (input.type === "Event") {
        btn.textContent = input.label || `触发 ${input.name}`;
        btn.addEventListener("click", () => {
          const ctrl = getController();
          ctrl?.stateMachineFireEvent?.(input.name);
          btn.classList.add("active");
          setTimeout(() => btn.classList.remove("active"), 220);
          updateCurrentState();
        });
      } else if (input.type === "Boolean") {
        let val = Boolean(input.value);
        btn.textContent = `${input.label || input.name}: ${val ? "开" : "关"}`;
        btn.addEventListener("click", () => {
          val = !val;
          btn.textContent = `${input.label || input.name}: ${val ? "开" : "关"}`;
          btn.classList.toggle("active", val);
          const ctrl = getController();
          ctrl?.stateMachineSetBooleanInput?.(input.name, val);
          updateCurrentState();
        });
      } else if (input.type === "String") {
        btn.textContent = input.label || `输入 ${input.name}`;
        btn.addEventListener("click", () => {
          const ctrl = getController();
          ctrl?.stateMachineFireEvent?.(input.name);
          btn.classList.add("active");
          setTimeout(() => btn.classList.remove("active"), 220);
          updateCurrentState();
        });
      }
      controlsGrid.append(btn);
    }
  }

  function updateCurrentState() {
    const ctrl = getController();
    try {
      const state = ctrl?.stateMachineGetCurrentState?.();
      if (state) stateBadge.textContent = `当前状态: ${state}`;
    } catch {}
  }

  renderInputs();
  panel.append(header, controlsGrid, hint);
}

function setupDotLottieActions(motion) {
  const container = document.querySelector("#dotLottieActions");
  const dlLottie = document.querySelector("#detailDownloadLottie");
  const dlJson = document.querySelector("#detailDownloadJson");
  const lottieLink = document.querySelector("#detailLottieFilesLink");
  if (!container) return;

  if (motion?.isReference || motion?.isDotLottie) {
    container.hidden = false;
    if (dlLottie) {
      dlLottie.href = motion.lottieFile || motion.file;
      dlLottie.download = motion.fileName || "animation.lottie";
    }
    if (dlJson) {
      dlJson.href = motion.jsonFile || motion.file.replace(".lottie", ".json");
      dlJson.download = (motion.fileName || "animation").replace(".lottie", ".json");
    }
    if (lottieLink) {
      if (motion.sourceUrl) {
        lottieLink.href = motion.sourceUrl;
        lottieLink.hidden = false;
      } else {
        lottieLink.hidden = true;
      }
    }
  } else {
    container.hidden = true;
  }
}

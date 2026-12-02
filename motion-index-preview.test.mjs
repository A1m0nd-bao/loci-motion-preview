import assert from "node:assert/strict";
import { placeholderLabel, previewMediaKind, relativePreviewHref, rowPreviewsActive, videoPlaybackHref } from "./motion-index-preview.js";

assert.equal(rowPreviewsActive({}), false);
assert.equal(rowPreviewsActive({ query: "  ", series: "all", status: "all" }), false);
assert.equal(rowPreviewsActive({ query: "W2-21" }), true);
assert.equal(rowPreviewsActive({ series: "L2" }), true);
assert.equal(rowPreviewsActive({ status: "已下线" }), true);

assert.equal(previewMediaKind(""), "missing");
assert.equal(previewMediaKind("https://a1m0nd-bao.github.io/loci-motion-preview/web-components/preview.html?id=sipplay-billing-tabs"), "html");
assert.equal(previewMediaKind("./lotties/动效 v1/file.json"), "lottie");
assert.equal(previewMediaKind("./lotties/参考/01_Coupon_Reveal.lottie"), "dotlottie");
assert.equal(previewMediaKind("./motions/GIF/a.gif"), "gif");
assert.equal(previewMediaKind("./motions/video/a.mov"), "video");
assert.equal(previewMediaKind("./motions/video/a.mp4"), "video");
assert.equal(previewMediaKind("./motions/实践型动效/a.zip"), "missing");

assert.equal(
  relativePreviewHref("https://a1m0nd-bao.github.io/loci-motion-preview/releases/v2/plus-arrow/index.html"),
  "./releases/v2/plus-arrow/index.html",
);
assert.equal(videoPlaybackHref("./motions/video/clip.mov"), "./motions/video/clip.mov.preview.mp4");
assert.equal(videoPlaybackHref("./motions/video/clip.mp4"), "./motions/video/clip.mp4");
assert.equal(placeholderLabel({ preview_url: "", status: "已下线" }, "missing"), "预览已下线");
assert.equal(placeholderLabel({ preview_url: "", status: "正式" }, "missing"), "暂无预览");

const css = await import("node:fs").then(({ readFileSync }) => readFileSync(new URL("./motion-index.css", import.meta.url), "utf8"));
assert.equal(css.toLowerCase().includes("f6d7a8"), false);
assert.match(css, /--accent:\s*#e8b9e5/i);
assert.match(css, /--accent-blue:\s*#C8B7FE/);
assert.match(css, /--accent-green:\s*#FCD1C5/);
assert.match(css, /--preview-bg:\s*#0a0c10/);
assert.match(css, /\.row-preview\s*\{[^}]*width:\s*520px;/);
assert.match(css, /\.row-preview\s*\{[^}]*height:\s*364px;/);
assert.match(css, /\.result\.has-preview\s*\{[^}]*grid-template-columns:\s*520px/);
assert.equal(css.includes("width: 132px"), false);
assert.equal(css.includes("height: 86px"), false);
assert.match(css, /\.result\.is-exact/);
assert.match(css, /\.match-group/);
assert.equal(css.includes("-webkit-line-clamp"), false);
assert.match(css, /width:\s*520px/);
assert.match(css, /height:\s*364px/);
assert.match(css, /\.row-preview\[data-scene="phone"\]\s*\{[^}]*width:\s*252px;/);
assert.match(css, /\.row-preview\[data-scene="phone"\]\s*\{[^}]*height:\s*532px;/);

console.log("index preview helpers ok");

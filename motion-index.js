import { fitWebFrame, indexRowScene, pagePreviewURL, pageSceneSize } from "./page-preview.js?v=20261201-phone";
import { SERIES_ORDER, libraryHrefForEntry, searchResultPlan, seriesKey } from "./motion-numbers.js?v=20261201-fluency";
import {
  placeholderLabel,
  previewMediaKind,
  relativePreviewHref,
  rowPreviewsActive,
  videoPlaybackHref,
} from "./motion-index-preview.js?v=20261201-polish";

const SERIES_LABELS = {
  W1: "W1 Web v1",
  W2: "W2 Web v2",
  W3: "W3 Web v3",
  L1: "L1 动效 v1",
  LP: "LP 7月前",
  L2: "L2 7月后",
  R: "R 参考库",
  V: "V 视频",
  G: "G GIF",
  M: "M Motion",
  P: "P 实践",
};

const queryInput = document.querySelector("#query");
const seriesFilters = document.querySelector("#seriesFilters");
const statusFilters = document.querySelector("#statusFilters");
const summary = document.querySelector("#summary");
const results = document.querySelector("#results");
const indexError = document.querySelector("#indexError");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const params = new URLSearchParams(location.search);
const state = {
  catalog: null,
  query: params.get("q") || "",
  series: params.get("series") || "all",
  status: params.get("status") || "all",
};

let previewObserver = null;
let inputTimer = 0;

queryInput.value = state.query;
queryInput.addEventListener("input", () => {
  state.query = queryInput.value;
  syncUrl();
  window.clearTimeout(inputTimer);
  inputTimer = window.setTimeout(render, 160);
});

try {
  const response = await fetch("./motion-catalog.json");
  if (!response.ok) throw new Error(String(response.status));
  state.catalog = await response.json();
  render();
  queryInput.focus();
  fetch("./motion-catalog.json", { cache: "no-cache" })
    .then(async (fresh) => {
      if (!fresh.ok) return;
      const next = await fresh.json();
      if (JSON.stringify(next) === JSON.stringify(state.catalog)) return;
      state.catalog = next;
      render();
    })
    .catch(() => {});
} catch {
  indexError.hidden = false;
}

function render() {
  const entries = state.catalog?.entries || [];
  const statusCounts = countBy(entries, (entry) => entry.status);
  paintFilters(seriesFilters, [{ id: "all", label: `全部 ${entries.length}` }, ...SERIES_ORDER.map((series) => ({ id: series, label: seriesChip(series, entries) }))], state.series, (series) => {
    state.series = series;
    syncUrl();
    render();
  });
  paintFilters(statusFilters, [
    { id: "all", label: "全部状态" },
    { id: "正式", label: `正式 ${statusCounts["正式"] || 0}` },
    { id: "仅预览", label: `仅预览 ${statusCounts["仅预览"] || 0}` },
    { id: "已下线", label: `已下线 ${statusCounts["已下线"] || 0}` },
  ], state.status, (status) => {
    state.status = status;
    syncUrl();
    render();
  });

  const filtered = entries.filter((entry) => {
    if (state.series !== "all" && seriesKey(entry) !== state.series) return false;
    if (state.status !== "all" && entry.status !== state.status) return false;
    return true;
  });
  const plan = searchResultPlan(filtered, state.query);
  const visible = plan.filter((item) => item.type === "entry");
  const showPreviews = rowPreviewsActive(state);
  const uniqueNumbers = new Set(entries.map((entry) => entry.number)).size;
  summary.textContent = `${entries.length} 条记录 · ${uniqueNumbers} 个冻结编号 · 当前 ${visible.length} 条。L1-19 的别名不另占 L2 编号。`;
  releasePreviews();
  results.replaceChildren();
  results.setAttribute("aria-busy", "false");
  if (!visible.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "没有符合条件的编号。";
    results.append(empty);
    return;
  }
  const observer = showPreviews ? ensurePreviewObserver() : null;
  for (const item of plan) {
    if (item.type === "heading") {
      results.append(groupHeading(item));
      continue;
    }
    const row = renderEntry(item.entry, showPreviews, item.match.kind);
    results.append(row);
    if (observer) observer.observe(row.querySelector(".row-preview"));
  }
}

function renderEntry(entry, showPreview, matchKind = "") {
  const exact = matchKind === "exact-number";
  const row = document.createElement("article");
  row.className = `result${entry.status === "已下线" ? " is-retired" : ""}${showPreview ? " has-preview" : ""}${exact ? " is-exact" : ""}`;

  const identity = document.createElement("div");
  identity.className = "identity";
  identity.append(chip("span", "motion-number", entry.number, `${entry.number} · ${entry.window}`));
  if (exact) identity.append(chip("span", "motion-status is-exact", "精确匹配"));
  if (entry.alias_of) identity.append(chip("span", "motion-status is-alias", `别名 · 显示 ${entry.alias_of}`));
  if (entry.status === "已下线") identity.append(chip("span", "motion-status is-retired", "已下线"));
  if (entry.status === "仅预览") identity.append(chip("span", "motion-status is-preview", "仅预览"));

  const copy = document.createElement("div");
  copy.className = "copy";
  const title = document.createElement("h2");
  title.textContent = entry.title;
  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent = [entry.window, entry.id].filter(Boolean).join(" · ");
  if (showPreview) copy.append(identity);
  copy.append(title, meta);
  if (entry.notes) {
    const notes = document.createElement("p");
    notes.className = "notes";
    notes.textContent = entry.notes;
    copy.append(notes);
  }

  const links = document.createElement("div");
  links.className = "result-links";
  const href = relativePreviewHref(entry.preview_url);
  if (href) links.append(anchor(href, "打开预览"));
  const library = libraryHrefForEntry(entry);
  if (library) links.append(anchor(library, "在库中查看"));

  if (showPreview) {
    const preview = document.createElement("div");
    preview.className = "row-preview";
    const kind = previewMediaKind(entry.preview_url);
    preview.dataset.kind = kind;
    preview.dataset.scene = indexRowScene(entry.id);
    preview.dataset.href = kind === "video" ? videoPlaybackHref(href) : href;
    preview.dataset.entryId = entry.id || "";
    preview.dataset.label = placeholderLabel(entry, kind);
    preview.append(placeholderNode(kind === "missing" ? preview.dataset.label : "加载预览"));
    row.append(preview, copy, links);
  } else {
    row.append(identity, copy, links);
  }
  return row;
}

function ensurePreviewObserver() {
  if (previewObserver) return previewObserver;
  previewObserver = new IntersectionObserver((records) => {
    for (const record of records) {
      if (record.isIntersecting) startRowPreview(record.target);
      else stopRowPreview(record.target);
    }
  }, { rootMargin: "180px 0px" });
  return previewObserver;
}

function releasePreviews() {
  previewObserver?.disconnect();
  for (const host of results.querySelectorAll(".row-preview")) stopRowPreview(host);
}

function startRowPreview(host) {
  if (!host?.isConnected || host.dataset.mounted) return;
  const token = `${Date.now()}-${Math.random()}`;
  host.dataset.token = token;
  host.dataset.mounted = "pending";
  const kind = host.dataset.kind;
  const href = host.dataset.href;
  if (kind === "missing" || !href) {
    paintPlaceholder(host, host.dataset.label || "暂无预览");
    host.dataset.mounted = "ready";
    return;
  }
  host._stop = attachPreview(host, kind, href);
  host.dataset.mounted = "ready";
  const controller = new AbortController();
  host._abort = controller;
  const timer = window.setTimeout(() => controller.abort(), 4000);
  reachable(href, controller.signal).then((ok) => {
    window.clearTimeout(timer);
    if (!host.isConnected || host.dataset.token !== token || ok !== false) return;
    paintPlaceholder(host, "预览不可用");
  });
}

function stopRowPreview(host) {
  if (!host) return;
  host.dataset.token = "";
  host.dataset.mounted = "";
  host._abort?.abort();
  host._abort = null;
  host._stop?.();
  host._stop = null;
  host.classList.remove("is-page-fit");
  host.replaceChildren(placeholderNode(host.dataset.kind === "missing" ? host.dataset.label || "暂无预览" : "加载预览"));
}

function attachPreview(host, kind, href) {
  host.replaceChildren();
  if (kind === "html") return attachHtml(host, href);
  if (kind === "lottie" || kind === "dotlottie") return attachLottie(host, href, kind === "dotlottie");
  if (kind === "gif") return attachImage(host, href);
  if (kind === "video") return attachVideo(host, href);
  paintPlaceholder(host, "暂无预览");
  return () => {};
}

function attachHtml(host, href) {
  const frame = document.createElement("iframe");
  frame.className = "web-component-frame";
  frame.title = "动效预览";
  frame.tabIndex = -1;
  frame.setAttribute("referrerpolicy", "no-referrer");
  host.append(frame);
  const scene = pageSceneSize(host.dataset.entryId);
  const release = fitWebFrame(frame, host, { scene, detail: false });
  frame.src = pagePreviewURL(href, false);
  return () => {
    release?.();
    frame.removeAttribute("src");
  };
}

function attachLottie(host, href, dot) {
  const player = document.createElement(dot ? "dotlottie-wc" : "lottie-player");
  player.setAttribute("src", new URL(href, document.baseURI).href);
  if (!reduceMotion) player.setAttribute("autoplay", "");
  player.setAttribute("loop", "");
  if (!dot) player.setAttribute("background", "transparent");
  player.addEventListener("error", () => paintPlaceholder(host, "预览不可用"));
  host.append(player);
  return () => player.pause?.();
}

function attachImage(host, href) {
  const image = document.createElement("img");
  image.alt = "";
  image.decoding = "async";
  image.src = href;
  image.addEventListener("error", () => paintPlaceholder(host, "预览不可用"));
  host.append(image);
  return () => { image.removeAttribute("src"); };
}

function attachVideo(host, href) {
  const video = document.createElement("video");
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.loop = !reduceMotion;
  video.autoplay = !reduceMotion;
  video.preload = "metadata";
  video.controls = false;
  video.src = href;
  video.addEventListener("error", () => paintPlaceholder(host, "预览不可用"));
  host.append(video);
  if (!reduceMotion) video.play?.().catch(() => {});
  return () => { video.pause(); video.removeAttribute("src"); };
}

function paintPlaceholder(host, text) {
  host._stop?.();
  host._stop = null;
  host.classList.remove("is-page-fit");
  host.replaceChildren(placeholderNode(text));
}

function placeholderNode(text) {
  const node = document.createElement("p");
  node.className = text === "加载预览" ? "placeholder is-skeleton" : "placeholder";
  node.textContent = text;
  return node;
}

async function reachable(href, signal) {
  try {
    const url = new URL(href, document.baseURI);
    const response = await fetch(url, { method: "HEAD", signal });
    return response.ok;
  } catch {
    return null;
  }
}

function groupHeading(item) {
  const heading = document.createElement("p");
  heading.className = "match-group";
  heading.dataset.group = item.id;
  heading.textContent = item.label;
  return heading;
}

function paintFilters(container, options, selected, onSelect) {
  container.replaceChildren();
  for (const option of options) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = option.label;
    button.setAttribute("aria-pressed", String(option.id === selected));
    button.addEventListener("click", () => onSelect(option.id));
    container.append(button);
  }
}

function chip(tag, className, text, title = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  if (title) node.title = title;
  return node;
}

function anchor(href, text) {
  const link = document.createElement("a");
  link.href = href;
  link.textContent = text;
  return link;
}

function seriesChip(series, entries) {
  const rows = entries.filter((entry) => seriesKey(entry) === series);
  const unique = new Set(rows.map((entry) => entry.number)).size;
  const aliases = rows.filter((entry) => entry.alias_of).length;
  return `${SERIES_LABELS[series]} ${unique}${aliases ? "+别名" : ""}`;
}

function countBy(entries, keyFor) {
  const counts = {};
  for (const entry of entries) {
    const key = keyFor(entry);
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

function syncUrl() {
  const next = new URLSearchParams();
  if (state.query.trim()) next.set("q", state.query.trim());
  if (state.series !== "all") next.set("series", state.series);
  if (state.status !== "all") next.set("status", state.status);
  const search = next.toString();
  history.replaceState(null, "", `${location.pathname}${search ? `?${search}` : ""}`);
}

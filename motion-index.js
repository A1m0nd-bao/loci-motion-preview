import { SERIES_ORDER, entryMatchesQuery, libraryHrefForEntry, seriesKey } from "./motion-numbers.js?v=20261201";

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

const params = new URLSearchParams(location.search);
const state = {
  catalog: null,
  query: params.get("q") || "",
  series: params.get("series") || "all",
  status: params.get("status") || "all",
};

queryInput.value = state.query;
queryInput.addEventListener("input", () => {
  state.query = queryInput.value;
  syncUrl();
  render();
});

try {
  const response = await fetch("./motion-catalog.json", { cache: "no-cache" });
  if (!response.ok) throw new Error(String(response.status));
  state.catalog = await response.json();
  render();
  queryInput.focus();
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

  const visible = entries.filter((entry) => {
    if (state.series !== "all" && seriesKey(entry) !== state.series) return false;
    if (state.status !== "all" && entry.status !== state.status) return false;
    return entryMatchesQuery(entry, state.query);
  });
  const uniqueNumbers = new Set(entries.map((entry) => entry.number)).size;
  summary.textContent = `${entries.length} 条记录 · ${uniqueNumbers} 个冻结编号 · 当前 ${visible.length} 条。L1-19 的别名不另占 L2 编号。`;
  results.replaceChildren();
  if (!visible.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "没有符合条件的编号。";
    results.append(empty);
    return;
  }
  for (const entry of visible) results.append(renderEntry(entry));
}

function renderEntry(entry) {
  const row = document.createElement("article");
  row.className = `result${entry.status === "已下线" ? " is-retired" : ""}`;

  const identity = document.createElement("div");
  identity.className = "identity";
  identity.append(chip("span", "motion-number", entry.number, `${entry.number} · ${entry.window}`));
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
  copy.append(title, meta);
  if (entry.notes) {
    const notes = document.createElement("p");
    notes.className = "notes";
    notes.textContent = entry.notes;
    copy.append(notes);
  }

  const links = document.createElement("div");
  links.className = "result-links";
  const preview = previewHref(entry);
  if (preview) links.append(anchor(preview, "打开预览"));
  const library = libraryHrefForEntry(entry);
  if (library) links.append(anchor(library, "在库中查看"));

  row.append(identity, copy, links);
  return row;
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

function previewHref(entry) {
  if (!entry.preview_url) return "";
  return entry.preview_url.replace(/^https?:\/\/[^/]+\/loci-motion-preview\//, "./");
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

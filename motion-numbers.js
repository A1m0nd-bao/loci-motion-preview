const L1_WINDOW = "Lottie 动效 v1（当前产品转换稿）";

export const SERIES_ORDER = ["W1", "W2", "W3", "L1", "LP", "L2", "R", "V", "G", "M", "P"];

const HASH_BY_WINDOW = {
  "Web 组件 v1": "#web-v1",
  "Web v2": "#web-v2",
  "Web v3": "#web-v3",
  [L1_WINDOW]: "#lottie-v1",
  "Lottie 上一款产品（7 月前）": "#lottie",
  "产品 Lottie（7 月后）": "#lottie",
  参考库: "#lottie-reference",
  视频动效: "#video",
  GIF: "#gif",
  "Motion 原生示例": "#motion",
  实践型动效: "#practice",
};

const SHARED_SHELLS = new Set(["web-components/preview.html", "motion/preview.html"]);

let activeIndex = createMotionIndex({ entries: [] });

export function createMotionIndex(catalog = {}) {
  const entries = Array.isArray(catalog.entries) ? catalog.entries : [];
  const byPath = new Map();
  const byId = new Map();

  for (const entry of entries) {
    for (const id of splitIds(entry.id)) add(byId, id, entry);
    for (const path of extractCatalogPaths(`${entry.file || ""}\n${entry.preview_url || ""}`)) {
      add(byPath, normalizePath(path), entry);
    }
  }

  function recordFor(motion) {
    if (!motion || typeof motion !== "object") return null;
    const windowName = windowForMotion(motion);
    let pool = uniqueEntries(pathsOfMotion(motion).flatMap((path) => byPath.get(normalizePath(path)) || []));
    pool = preferWindow(pool, windowName);
    if (!pool.length) {
      pool = preferWindow(uniqueEntries(idsOfMotion(motion).flatMap((id) => byId.get(id) || [])), windowName);
    }
    const numbers = new Set(pool.map((entry) => entry.number));
    if (numbers.size !== 1) return null;
    return chooseEntry(pool, motion);
  }

  return {
    catalog,
    entries,
    recordFor,
    numberFor(motion) {
      return recordFor(motion)?.number || "";
    },
    entriesForNumber(number) {
      const wanted = String(number || "").trim().toLowerCase();
      if (!wanted) return [];
      return entries.filter((entry) => String(entry.number || "").toLowerCase() === wanted);
    },
  };
}

export function setMotionCatalog(catalog) {
  activeIndex = createMotionIndex(catalog);
  return activeIndex;
}

export function motionCatalogReady() {
  return activeIndex.entries.length > 0;
}

export function motionRecord(motion) {
  return activeIndex.recordFor(motion);
}

export function motionSearchTokens(motion) {
  const record = motionRecord(motion);
  if (!record) return [];
  return [record.number, record.status, record.window, record.title, record.id, record.alias_of].filter(Boolean);
}

export function entriesForNumber(number) {
  return activeIndex.entriesForNumber(number);
}

export function seriesKey(entry) {
  return String(entry?.number || "").split("-")[0];
}

export function entryMatchesQuery(entry, query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return true;
  return [entry.number, entry.title, entry.id, entry.window, entry.status, entry.alias_of, entry.file, entry.preview_url, entry.notes, entry.related]
    .filter(Boolean)
    .join("\n")
    .toLowerCase()
    .includes(q);
}

export function libraryHashForEntry(entry) {
  return HASH_BY_WINDOW[entry?.window] || "";
}

export function libraryHrefForEntry(entry) {
  if (!entry || entry.status === "已下线") return "";
  return `./index.html?q=${encodeURIComponent(entry.number)}${libraryHashForEntry(entry)}`;
}

export function windowForMotion(motion) {
  if (!motion) return "";
  const kind = motion.kind || "";
  const file = String(motion.file || "");
  if (kind === "motion") return "Motion 原生示例";
  if (kind === "video") return "视频动效";
  if (kind === "gif") return "GIF";
  if (kind === "practice") return "实践型动效";
  if (kind === "web" || (kind === "web-page" && motion.webRelease === "v1")) return "Web 组件 v1";
  if (motion.webRelease === "v2" || (kind === "web-page" && file.includes("/releases/v2/"))) return "Web v2";
  if (motion.webRelease === "v3" || (kind === "web-page" && file.includes("/releases/v3/"))) return "Web v3";
  if (kind === "lottie" && (motion.isReference || motion.category === "精选参考")) return "参考库";
  if (kind === "lottie" && (motion.category === "动效 v1" || motion.sourceComponent || file.includes("/动效 v1/"))) return L1_WINDOW;
  return "";
}

export function extractCatalogPaths(text) {
  if (!text) return [];
  const found = [];
  const re = /(?:https?:\/\/[^；;\n（、]+|\.\/[^；;\n（、]+)/g;
  for (const match of String(text).matchAll(re)) {
    const token = match[0].trim().replace(/[）)]+$/, "");
    if (token) found.push(token);
  }
  return found;
}

export function normalizePath(input) {
  let value = String(input || "").trim();
  if (!value) return "";
  try {
    value = decodeURIComponent(value);
  } catch {
    /* Keep the raw token when it is not valid percent-encoding. */
  }
  value = value.replace(/^https?:\/\/[^/]+\/loci-motion-preview\//, "");
  value = value.replace(/^\.\//, "");
  value = value.split("#")[0];
  const queryAt = value.indexOf("?");
  const pathname = (queryAt === -1 ? value : value.slice(0, queryAt)).replace(/\/+$/, "");
  const params = new URLSearchParams(queryAt === -1 ? "" : value.slice(queryAt + 1));
  const id = params.get("id");
  const key = id ? `${pathname}?id=${id}` : pathname;
  if (!key || SHARED_SHELLS.has(key)) return "";
  return key;
}

function add(map, key, entry) {
  if (!key) return;
  const list = map.get(key);
  if (!list) map.set(key, [entry]);
  else if (!list.includes(entry)) list.push(entry);
}

function splitIds(id) {
  return String(id || "")
    .split(/\s*\/\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function uniqueEntries(entries) {
  const seen = new Set();
  const result = [];
  for (const entry of entries) {
    if (!entry) continue;
    const key = `${entry.number}\0${entry.window}\0${entry.id}\0${entry.alias_of || ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(entry);
  }
  return result;
}

function preferWindow(entries, windowName) {
  if (!windowName || !entries.length) return entries;
  const matched = entries.filter((entry) => entry.window === windowName);
  return matched.length ? matched : entries;
}

function chooseEntry(pool, motion) {
  if (pool.length === 1) return pool[0];
  const preferCanonical = Boolean(motion?.sourceComponent) || motion?.category === "动效 v1" || windowForMotion(motion) === L1_WINDOW;
  if (preferCanonical) return pool.find((entry) => !entry.alias_of) || pool[0];
  return pool.find((entry) => entry.alias_of) || pool.find((entry) => !entry.alias_of) || pool[0];
}

function pathsOfMotion(motion) {
  const paths = [motion.file, motion.download, motion.lottieFile, motion.jsonFile, motion.previewFile];
  if (Array.isArray(motion.variants)) {
    for (const variant of motion.variants) paths.push(variant?.file);
  }
  return paths.filter(Boolean);
}

function idsOfMotion(motion) {
  const ids = splitIds(motion.id);
  if (motion.sourceComponent && motion.sourceComponent !== "sipplay-pin") ids.push(motion.sourceComponent);
  const file = String(motion.file || "");
  const queryAt = file.indexOf("?");
  if (queryAt !== -1) {
    const id = new URLSearchParams(file.slice(queryAt + 1)).get("id");
    if (id) ids.push(id);
  }
  return ids;
}

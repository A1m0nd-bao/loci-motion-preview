const PAGES_PREFIX = /^https?:\/\/[^/]+\/loci-motion-preview\//;

export function relativePreviewHref(url) {
  if (!url) return "";
  return String(url).replace(PAGES_PREFIX, "./");
}

export function previewMediaKind(url) {
  if (!url) return "missing";
  const path = String(url).split("?")[0].split("#")[0].toLowerCase();
  if (path.endsWith(".json")) return "lottie";
  if (path.endsWith(".lottie")) return "dotlottie";
  if (path.endsWith(".gif")) return "gif";
  if (path.endsWith(".mp4") || path.endsWith(".webm") || path.endsWith(".m4v")) return "video";
  if (path.endsWith(".mov")) return "video";
  if (path.endsWith(".html") || path.endsWith(".htm")) return "html";
  return "missing";
}

export function videoPlaybackHref(relativeUrl) {
  const [path, query = ""] = String(relativeUrl || "").split("?");
  if (/\.mov$/i.test(path)) return `${path}.preview.mp4`;
  return query ? `${path}?${query}` : path;
}

export function rowPreviewsActive({ query = "", series = "all", status = "all" } = {}) {
  return Boolean(String(query).trim()) || series !== "all" || status !== "all";
}

export function placeholderLabel(entry, kind) {
  if (!entry?.preview_url || kind === "missing") {
    if (entry?.status === "已下线") return "预览已下线";
    return "暂无预览";
  }
  return "预览不可用";
}

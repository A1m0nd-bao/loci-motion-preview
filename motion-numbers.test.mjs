import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { classifyEntryQuery, createMotionIndex, entryMatchesQuery, extractCatalogPaths, libraryHrefForEntry, normalizeMotionNumber, normalizePath, searchResultPlan, seriesKey } from "./motion-numbers.js";

const root = new URL("./", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const catalogText = read("motion-catalog.json");
const catalog = JSON.parse(catalogText);
assert.equal(read("motion-index.json"), catalogText, "motion-index.json must stay identical to motion-catalog.json");
const manifest = JSON.parse(read("manifest.json"));
const l1 = JSON.parse(read("motion-lottie-v1.json"));
const app = read("app.js");
const webCatalog = read("web-components/catalog.js");
const motionCatalog = read("motion/catalog.js");
const css = read("styles.css");
const index = createMotionIndex(catalog);

const counts = {};
for (const entry of catalog.entries) counts[seriesKey(entry)] = (counts[seriesKey(entry)] || 0) + 1;
assert.equal(catalog.entries.length, 231);
assert.equal(new Set(catalog.entries.map((entry) => entry.number)).size, 230);
assert.deepEqual(counts, { W1: 23, W2: 37, W3: 1, L1: 20, LP: 24, L2: 58, R: 37, V: 16, G: 6, M: 6, P: 3 });
assert.deepEqual(
  catalog.entries.filter((entry) => entry.status === "已下线").map((entry) => entry.number).sort(),
  ["L2-57", "W2-35", "W2-36"],
);
const alias = catalog.entries.filter((entry) => entry.alias_of);
assert.equal(alias.length, 1);
assert.equal(alias[0].number, "L1-19");
assert.equal(alias[0].alias_of, "L1-19");
assert.equal(alias[0].id, "image-sip-dark.json");
assert.equal(catalog.entries.filter((entry) => entry.number === "L1-19" && !entry.alias_of).length, 1);
for (const series of Object.keys(counts)) {
  const numbers = catalog.entries.filter((entry) => seriesKey(entry) === series).map((entry) => Number(entry.number.slice(series.length + 1)));
  const unique = [...new Set(numbers)].sort((a, b) => a - b);
  assert.deepEqual(unique, Array.from({ length: unique.length }, (_, i) => i + 1), `${series} skips or restarts`);
}

const unmatchedCatalog = [];
for (const entry of catalog.entries) {
  const paths = extractCatalogPaths(`${entry.file || ""}\n${entry.preview_url || ""}`).map(normalizePath).filter(Boolean);
  assert.ok(paths.length, `${entry.number} produced no path`);
  const present = paths.filter((path) => existsSync(new URL(path, root)));
  if (!present.length && entry.status !== "已下线") unmatchedCatalog.push(entry.number);
}
assert.deepEqual(unmatchedCatalog, []);

function expectNumber(motion, number, { aliasOf = null } = {}) {
  const record = index.recordFor(motion);
  assert.ok(record, `no number for ${motion.id || motion.file}`);
  assert.equal(record.number, number, `${motion.id || motion.file} -> ${record.number}`);
  assert.equal(record.alias_of, aliasOf);
  assert.notEqual(record.number.startsWith("L2") && number === "L1-19", true);
}

const webIds = [...webCatalog.matchAll(/id:\s*"(sipplay-[^"]+)"/g)].map((match) => match[1]);
assert.equal(new Set(webIds).size, 23);
for (const id of webIds) {
  const expected = catalog.entries.find((entry) => entry.id === id && entry.window === "Web 组件 v1");
  expectNumber({ id, kind: "web", webRelease: "v1", file: `./web-components/preview.html?id=${id}` }, expected.number);
}

const pageSource = `${slice(app, "const publishedV2", "const localDrafts")}\n${slice(app, "const publishedV3", "const pageGroups")}`;
const pages = [...pageSource.matchAll(/"id":\s*"([^"]+)"[\s\S]*?"file":\s*"([^"]+)"/g)].map((match) => ({ id: match[1], file: match[2] }));
assert.equal(pages.length, 36);
for (const page of pages) {
  const webRelease = page.file.includes("/releases/v3/") ? "v3" : "v2";
  const windowName = webRelease === "v3" ? "Web v3" : "Web v2";
  const expected = catalog.entries.find((entry) => entry.id === page.id && entry.window === windowName);
  assert.ok(expected, page.id);
  expectNumber({ ...page, kind: "web-page", webRelease }, expected.number);
}
assert.equal(pages.some((page) => page.id === "sipplay-prop-spotlight"), false);
assert.equal(pages.some((page) => page.id === "sipplay-reward-ticket-harvest"), false);

const motionIds = [...motionCatalog.matchAll(/\["(motion-js-[^"]+)"/g)].map((match) => match[1]);
assert.deepEqual(motionIds, ["motion-js-spring", "motion-js-stagger", "motion-js-gesture", "motion-js-sequence", "motion-js-path", "motion-js-scroll"]);
motionIds.forEach((id, offset) => {
  expectNumber({ id, kind: "motion", file: `./motion/preview.html?id=${id}` }, `M-${String(offset + 1).padStart(2, "0")}`);
});

const unmatchedLive = [];
for (const item of manifest.items) {
  const record = index.recordFor(item);
  if (!record) {
    unmatchedLive.push(item.file);
    continue;
  }
  const prefix = seriesKey(record);
  if (item.kind === "video") assert.equal(prefix, "V", item.file);
  if (item.kind === "gif") assert.equal(prefix, "G", item.file);
  if (item.kind === "practice") assert.equal(prefix, "P", item.file);
  if (item.isReference || item.category === "精选参考") assert.equal(prefix, "R", item.file);
  if (item.kind === "lottie" && !item.isReference && item.category !== "精选参考") {
    const allowed = prefix === "LP" || prefix === "L2" || (record.number === "L1-19" && record.alias_of === "L1-19");
    assert.equal(allowed, true, `${item.file} got ${record.number}`);
  }
}
assert.deepEqual(unmatchedLive, []);

for (const item of l1.items) {
  const record = index.recordFor(item);
  assert.ok(record, item.file);
  assert.equal(seriesKey(record), "L1", item.file);
  assert.equal(record.alias_of, null, item.file);
}

const darkFile = "./lotties/未分类/image-sip-dark-18159f38.json";
expectNumber({ kind: "lottie", category: "未分类", file: darkFile, fileName: "image-sip-dark-18159f38.json" }, "L1-19", { aliasOf: "L1-19" });
expectNumber({ kind: "web", webRelease: "v1", id: "sipplay-image-sip-loading", file: "./web-components/preview.html?id=sipplay-image-sip-loading" }, "W1-02");
expectNumber({ id: "sipplay-plus-arrow-toggle", kind: "web-page", webRelease: "v2", file: "./releases/v2/plus-arrow/index.html" }, "W2-01");
expectNumber({ id: "sipplay-auto-photos", kind: "web-page", webRelease: "v3", file: "./releases/v3/auto-photos/index.html?v=20261126-copy" }, "W3-01");
const reference = manifest.items.find((item) => item.fileName === "01_Coupon_Reveal.lottie");
expectNumber(reference, "R-01");
const inputBar = manifest.items.find((item) => String(item.file || "").endsWith("sipplay-mobile-input-bar-alpha.webm"));
expectNumber(inputBar, "V-16");
assert.equal(index.recordFor(inputBar).id, "sipplay-mobile-input-bar");
assert.equal(inputBar.file.endsWith("sipplay-mobile-input-bar-alpha.webm"), true);
assert.equal(inputBar.previewFile.endsWith("sipplay-mobile-input-bar-alpha.mov.preview.mp4"), true);
assert.equal(inputBar.kind, "video");
assert.equal(catalog.next_free.V, "V-17");
assert.equal(catalog.counts.V, 16);

assert.equal(libraryHrefForEntry(catalog.entries.find((entry) => entry.number === "W2-21")), "./index.html?q=W2-21#web-v2");
assert.equal(libraryHrefForEntry(catalog.entries.find((entry) => entry.number === "L1-01")), "./index.html?q=L1-01#lottie-v1");
assert.equal(libraryHrefForEntry(alias[0]), "./index.html?q=L1-19#lottie");
assert.equal(libraryHrefForEntry(catalog.entries.find((entry) => entry.number === "W2-35")), "");
assert.equal(libraryHrefForEntry(catalog.entries.find((entry) => entry.number === "L2-57")), "");

assert.match(css, /\.preview \{[^}]*min-height: 190px;/);
assert.match(css, /\.preview \{[^}]*aspect-ratio: 16 \/ 10\.5;/);
assert.match(css, /\.preview > \.media-host \{[^}]*width: min\(78%, 212px\);[^}]*height: min\(78%, 184px\);/);
assert.match(css, /\.quick-card \{[^}]*grid-template-rows: 92px 34px;/);
assert.match(css, /\.video-spotlight-stage \{[^}]*min-height: min\(58vh, 520px\);/);
assert.match(css, /\.is-web-detail \.detail-preview \{[^}]*min-height: min\(52vh, 440px\)/);

for (const entry of catalog.entries) {
  assert.equal(normalizeMotionNumber(entry.number), entry.number.toLowerCase(), entry.number);
}

function legacyMatches(entry, query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return true;
  const haystack = [entry.number, entry.title, entry.id, entry.window, entry.status, entry.alias_of, entry.file, entry.preview_url, entry.notes, entry.related]
    .filter(Boolean)
    .join("\n")
    .toLowerCase();
  return haystack.includes(q);
}

function identity(entry) {
  return `${entry.number}|${entry.id}|${entry.alias_of || ""}`;
}

for (const query of ["", "W2-21", "w2-21", "南瓜", "红金南瓜弹跳", "sipplay-reward-ticket-pumpkin", "sipplay-reward-ticket", "image-sip-dark.json", "L1-19", "正式"]) {
  const legacy = catalog.entries.filter((entry) => legacyMatches(entry, query)).map(identity).sort();
  const next = catalog.entries.filter((entry) => entryMatchesQuery(entry, query)).map(identity).sort();
  assert.deepEqual(next, legacy, query);
}

const numberPlan = searchResultPlan(catalog.entries, "W2-21");
const numberRows = numberPlan.filter((item) => item.type === "entry").map((item) => item.entry.number);
assert.equal(numberRows[0], "W2-21");
assert.ok(numberRows.indexOf("W2-21") < numberRows.indexOf("W2-12"));
assert.ok(numberRows.indexOf("W2-21") < numberRows.indexOf("W2-36"));
assert.deepEqual(numberPlan[0], { type: "heading", id: "exact", label: "精确编号" });
assert.equal(numberPlan[1].entry.number, "W2-21");
assert.equal(numberPlan[1].match.kind, "exact-number");
assert.equal(classifyEntryQuery(catalog.entries.find((entry) => entry.number === "W2-12"), "W2-21").kind, "mention");
assert.equal(classifyEntryQuery(catalog.entries.find((entry) => entry.number === "W2-36"), "W2-21").kind, "mention");
const mentionAt = numberPlan.findIndex((item) => item.type === "heading" && item.id === "mention");
assert.equal(mentionAt, 2);
assert.ok(numberPlan.slice(mentionAt + 1).every((item) => item.match.kind !== "exact-number"));

for (const query of ["w2-21", "W2 21", "w221"]) {
  assert.equal(classifyEntryQuery(catalog.entries.find((entry) => entry.number === "W2-21"), query).kind, "exact-number", query);
}

const titlePlan = searchResultPlan(catalog.entries, "红金南瓜弹跳").filter((item) => item.type === "entry");
assert.equal(titlePlan[0].entry.number, "W2-21");
assert.equal(titlePlan[0].match.kind, "title");
assert.equal(titlePlan.filter((item) => item.match.kind === "title").every((item) => item.entry.title.includes("红金南瓜弹跳")), true);

const idPlan = searchResultPlan(catalog.entries, "sipplay-reward-ticket-pumpkin").filter((item) => item.type === "entry");
assert.equal(idPlan[0].entry.number, "W2-21");
assert.equal(idPlan[0].match.kind, "exact-id");
assert.ok(idPlan.slice(1).every((item) => item.match.rank > idPlan[0].match.rank));

const prefixPlan = searchResultPlan(catalog.entries, "sipplay-reward-ticket").filter((item) => item.type === "entry");
assert.equal(prefixPlan[0].entry.number, "W2-12");
assert.equal(prefixPlan[0].match.kind, "exact-id");

const aliasPlan = searchResultPlan(catalog.entries, "L1-19").filter((item) => item.type === "entry");
assert.deepEqual(aliasPlan.slice(0, 2).map((item) => item.entry.number), ["L1-19", "L1-19"]);
assert.deepEqual(aliasPlan.slice(0, 2).map((item) => item.match.kind), ["exact-number", "exact-number"]);
assert.ok(aliasPlan.slice(2).every((item) => item.match.kind === "mention"));
assert.equal(searchResultPlan(catalog.entries, "").some((item) => item.type === "heading"), false);
assert.equal(searchResultPlan(catalog.entries, "").length, catalog.entries.length);

function slice(source, start, end) {
  return source.slice(source.indexOf(start), source.indexOf(end));
}

console.log(`motion numbers: ${catalog.entries.length} entries, ${manifest.items.length} manifest items, ${l1.items.length} L1 segments, ${webIds.length + pages.length + motionIds.length} interactive ids`);

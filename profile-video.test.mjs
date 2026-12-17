import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { pageSceneSize } from "./page-preview.js";
const read = file => readFileSync(new URL(file, import.meta.url), "utf8");
const release = JSON.parse(read("./releases/v3/release.json"));
const app = read("./app.js");
const entries = JSON.parse(app.slice(app.indexOf("[", app.indexOf("const publishedV3 =")), app.indexOf("];",app.indexOf("const publishedV3 ="))+1));
const catalog = JSON.parse(read("./motion-catalog.json")).entries;
const profiles = entries.filter(item => item.category === "个人主页");
assert.equal(profiles.length,11);
assert.ok(!profiles.some(item => item.id === "sipplay-profile-rain"));
assert.ok(!release.components.some(item => item.id === "sipplay-profile-rain"));
assert.ok(profiles.some(item => item.id === "sipplay-profile-storm"));
for (const entry of profiles) {
  const record = release.components.find(m => m.id === entry.id);
  const number = catalog.find(m => m.id === entry.id);
  assert.equal(number.title, entry.name);
  assert.equal(record.name, entry.name);
  assert.equal(pageSceneSize(entry.id).height,230);
  assert.ok(read(entry.file).includes(number.number));
  for (const [field, size, link] of [["download","fileSize","download"],["mobileDownload","mobileFileSize","mobileVideo"]]) {
    const uri = "./releases/v3/" + record[field];
    assert.equal(uri,entry[link]);
    assert.match(uri,/\.mp4$/);
    const bytes = statSync(new URL(uri,import.meta.url)).size;
    assert.ok(bytes > 0 && bytes <= 200000, uri);
    assert.equal(bytes,record[size]);
  }
  if(record.original) for(const file of ["preview","download","usage","package"]) assert.ok(statSync(new URL("./releases/v3/"+record.original[file],import.meta.url)).size);
}
console.log("11 profile entries, 22 MP4 downloads, original links and byte limits verified");

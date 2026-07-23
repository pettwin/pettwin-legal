import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("publishes support and privacy destinations", async () => {
  const home = await read("index.html");
  const privacy = await read("privacy/index.html");

  assert.match(home, /PetTwin Technical Alpha/);
  assert.match(home, /mailto:pettwin\.support@gmail\.com/);
  assert.match(home, /href="privacy\/"/);
  assert.match(privacy, /Effective date: July 23, 2026/);
  assert.match(privacy, /pettwin\.support@gmail\.com/);
});

test("contains the required privacy disclosures", async () => {
  const privacy = await read("privacy/index.html");

  assert.match(privacy, /stored locally on your Apple devices/i);
  assert.match(privacy, /does not upload this data to a PetTwin server/i);
  assert.match(privacy, /does not use advertising or third-party analytics/i);
  assert.match(privacy, /not a medical device/i);
  assert.match(privacy, /not.*GPS safety tracker/i);
});

test("does not load scripts or third-party assets", async () => {
  const files = await Promise.all([
    read("index.html"),
    read("privacy/index.html"),
    read("styles.css"),
  ]);
  const source = files.join("\n");

  assert.doesNotMatch(source, /<script/i);
  assert.doesNotMatch(source, /https?:\/\//i);
  assert.doesNotMatch(source, /@import/i);
});

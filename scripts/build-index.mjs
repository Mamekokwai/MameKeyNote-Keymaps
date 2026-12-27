#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { STANDARD_MODIFIERS, validateAllKeymaps } from "./validate.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST_DIR = path.join(ROOT, "dist");
const CHECK_ONLY = process.argv.includes("--check-only");
const STD_SET = new Set(STANDARD_MODIFIERS);

function normalizeMods(mods) {
  const std = STANDARD_MODIFIERS.filter((m) => mods.includes(m));
  const custom = mods.filter((m) => !STD_SET.has(m)).sort((a, b) => a.localeCompare(b));
  return [...std, ...custom];
}

const { results, errorCount } = validateAllKeymaps();
if (results.length === 0 || errorCount > 0) {
  console.error(`[build-index] Validation failed (${errorCount} issues). Aborting.`);
  process.exit(1);
}

const entries = [];
const distFiles = [];

for (const { data } of results) {
  const { meta } = data;
  const distRelPath = `keymaps/${meta.category}/${meta.id}.json`;
  const serialized = `${JSON.stringify(data, null, 2)}\n`;
  const hash = crypto.createHash("sha256").update(serialized, "utf8").digest("hex");

  const layerSet = new Set();
  const catSet = new Set();
  for (const b of data.bindings) {
    layerSet.add(normalizeMods(b.mods).join("+"));
    if (b.category && b.category.trim()) catSet.add(b.category.trim());
  }

  const categories = Array.from(catSet);
  const categoriesEn = categories
    .map((c) => data.categoryLabels?.[c]?.en?.trim())
    .filter((v) => Boolean(v));

  entries.push({
    id: meta.id,
    app: data.app.trim(),
    appId: meta.appId,
    appVersion: meta.appVersion,
    name: meta.name,
    nameEn: meta.nameEn,
    category: meta.category,
    ...(Array.isArray(meta.categoryTags) && meta.categoryTags.length > 0 ? { categoryTags: meta.categoryTags } : {}),
    ...(typeof meta.homepage === "string" && meta.homepage.trim() ? { homepage: meta.homepage.trim() } : {}),
    aliases: meta.aliases || [],
    tags: meta.tags || [],
    ...(Array.isArray(meta.tagsEn) && meta.tagsEn.length > 0 ? { tagsEn: meta.tagsEn } : {}),
    platforms: meta.platforms,
    basePlatform: meta.basePlatform,
    presetType: meta.presetType,
    sourceType: meta.sourceType,
    maintainerType: meta.maintainerType,
    sourceNote: meta.sourceNote,
    ...(typeof meta.sourceNoteEn === "string" && meta.sourceNoteEn.trim() ? { sourceNoteEn: meta.sourceNoteEn.trim() } : {}),
    author: meta.author,
    layout: data.layout,
    entryCount: data.bindings.length,
    layerCount: layerSet.size,
    categories,
    ...(categoriesEn.length === categories.length && categoriesEn.length > 0 ? { categoriesEn } : {}),
    revision: meta.revision,
    updatedAt: meta.updatedAt,
    contentHash: `sha256:${hash}`,
    path: distRelPath,
    license: meta.license,
  });

  distFiles.push({ distRelPath, serialized });
}

entries.sort((a, b) => a.category.localeCompare(b.category) || a.id.localeCompare(b.id));
const existingIndexPath = path.join(DIST_DIR, "index.json");
const latestEntryMs = entries.reduce((m, e) => { const t = Date.parse(e.updatedAt); return Number.isNaN(t) ? m : Math.max(m, t); }, 0);
let prev = null;
if (fs.existsSync(existingIndexPath)) { try { prev = JSON.parse(fs.readFileSync(existingIndexPath, "utf8")); } catch {} }
const prevMs = prev && typeof prev.generatedAt === "string" && !Number.isNaN(Date.parse(prev.generatedAt)) ? Date.parse(prev.generatedAt) : 0;
const sameData = prev && prev.schemaVersion === "1.0" && prevMs > 0 && JSON.stringify(prev.keymaps) === JSON.stringify(entries);
const generatedAt = sameData ? prev.generatedAt : new Date(Math.max(Date.now(), latestEntryMs, prevMs ? prevMs + 1000 : 0)).toISOString();
const indexPayload = { schemaVersion: "1.0", generatedAt, keymaps: entries };

if (CHECK_ONLY) {
  console.log(`[build-index] Dry-run OK: ${entries.length} keymap(s) ready.`);
  process.exit(0);
}

fs.mkdirSync(DIST_DIR, { recursive: true });
fs.rmSync(path.join(DIST_DIR, "keymaps"), { recursive: true, force: true });
for (const { distRelPath, serialized } of distFiles) {
  const outPath = path.join(DIST_DIR, distRelPath);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, serialized, "utf8");
}
fs.writeFileSync(path.join(DIST_DIR, "index.json"), `${JSON.stringify(indexPayload, null, 2)}\n`, "utf8");
console.log(`[build-index] Built dist/index.json with ${entries.length} keymap(s).`);

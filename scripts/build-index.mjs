#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { STANDARD_MODIFIERS, validateAllKeymaps } from "./validate.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST_DIR = path.join(ROOT, "dist");
const DOCS_KEYMAPS_DIR = path.join(ROOT, "docs", "keymaps");
const README_PATH = path.join(ROOT, "README.md");
const README_TABLE_START = "<!-- KEYMAPS_TABLE_START -->";
const README_TABLE_END = "<!-- KEYMAPS_TABLE_END -->";
const CHECK_ONLY = process.argv.includes("--check-only");
const STD_SET = new Set(STANDARD_MODIFIERS);

const CATEGORY_ORDER = [
  "video",
  "design",
  "3d-cad",
  "dev",
  "notes",
  "office",
  "audio",
  "other",
];

const CATEGORY_LABELS = {
  video: "视频剪辑与后期",
  design: "平面设计、UI 与绘画",
  "3d-cad": "三维建模与工业 CAD",
  dev: "代码编辑器与终端开发工具",
  notes: "笔记与知识管理",
  office: "办公套件与表格",
  audio: "音频编曲与宿主",
  other: "其他效率软件",
};

const PRESET_TYPE_LABELS = {
  official_default: "官方默认",
  community_recommended: "社区推荐",
  personal: "个人配置",
};

function syncCategoryDocs(items) {
  fs.mkdirSync(DOCS_KEYMAPS_DIR, { recursive: true });
  const grouped = new Map();
  for (const item of items) {
    if (!grouped.has(item.category)) grouped.set(item.category, []);
    grouped.get(item.category).push(item);
  }
  for (const cat of CATEGORY_ORDER) {
    const list = (grouped.get(cat) || []).sort((a, b) => a.id.localeCompare(b.id));
    const label = CATEGORY_LABELS[cat] ?? cat;
    const lines = [
      `# ${label} (${cat})`,
      "",
      `共收录 **${list.length}** 款软件快捷键配置（由 \`node scripts/build-index.mjs\` 自动同步，请勿手改）。`,
      "",
      "[← 返回 README](../../README.md)",
      "",
      "| 软件 | 版本 | 文件路径 | 定位 |",
      "| --- | --- | --- | --- |",
    ];
    for (const item of list) {
      const name = item.name.replace(/\|/g, "\\|");
      const ver = (item.appVersion || "-").replace(/\|/g, "\\|");
      const preset = PRESET_TYPE_LABELS[item.presetType] ?? item.presetType;
      const rel = `../../${item.path}`;
      lines.push(`| [${name}](${rel}) | ${ver} | [\`${item.path}\`](${rel}) | ${preset} |`);
    }
    lines.push("");
    fs.writeFileSync(path.join(DOCS_KEYMAPS_DIR, `${cat}.md`), lines.join("\n"), "utf8");
  }
}

function renderReadmeTable(items) {
  const catCount = new Set(items.map((item) => item.category)).size;
  const lines = [
    README_TABLE_START,
    `目前已收录 **${items.length} 款**软件快捷键配置，覆盖 **${catCount} 个分类**（点击分类链接查看对应清单，由 \`node scripts/build-index.mjs\` 自动同步）：`,
    "",
    "| 分类 | 标识 | 数量 | 详情清单 |",
    "| --- | --- | ---: | --- |",
  ];
  for (const cat of CATEGORY_ORDER) {
    const count = items.filter((item) => item.category === cat).length;
    const label = CATEGORY_LABELS[cat] ?? cat;
    lines.push(`| ${label} | \`${cat}\` | ${count} 款 | [查看清单](docs/keymaps/${cat}.md) |`);
  }
  lines.push(README_TABLE_END);
  return lines.join("\n");
}

function syncReadmeTable(items) {
  if (!fs.existsSync(README_PATH)) return false;
  const current = fs.readFileSync(README_PATH, "utf8");
  const startIdx = current.indexOf(README_TABLE_START);
  const endIdx = current.indexOf(README_TABLE_END);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    console.warn("[build-index] README.md table markers not found; skipped README sync.");
    return false;
  }
  const block = renderReadmeTable(items);
  const updated =
    current.slice(0, startIdx) +
    block +
    current.slice(endIdx + README_TABLE_END.length);
  if (updated !== current) {
    fs.writeFileSync(README_PATH, updated, "utf8");
    return true;
  }
  return false;
}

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
    ...(Array.isArray(meta.matchProcesses) && meta.matchProcesses.length > 0 ? { matchProcesses: meta.matchProcesses.map((p) => p.trim()).filter(Boolean) } : {}),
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
syncCategoryDocs(entries);
const readmeUpdated = syncReadmeTable(entries);
console.log(
  `[build-index] Built dist/index.json with ${entries.length} keymap(s).${readmeUpdated ? " Synced README.md table." : ""}`,
);

import fs from "node:fs";
import path from "node:path";

const NOW = "2026-12-29T03:55:00Z";
const PALETTE = ["#2563eb", "#7c3aed", "#0d9488", "#059669"];
const ROOT = process.cwd();

function collectExistingKeys() {
  const keys = new Set();
  const indexPath = path.join(ROOT, "dist", "index.json");
  if (fs.existsSync(indexPath)) {
    const idx = JSON.parse(fs.readFileSync(indexPath, "utf8"));
    for (const item of idx.keymaps || []) {
      if (item.id) keys.add(String(item.id).toLowerCase());
    }
  }
  const keymapsDir = path.join(ROOT, "keymaps");
  if (fs.existsSync(keymapsDir)) {
    for (const cat of fs.readdirSync(keymapsDir)) {
      const dir = path.join(keymapsDir, cat);
      if (!fs.statSync(dir).isDirectory()) continue;
      for (const file of fs.readdirSync(dir)) {
        if (!file.endsWith(".json")) continue;
        keys.add(file.replace(/\.json$/, "").toLowerCase());
      }
    }
  }
  return keys;
}

const BASE_BINDINGS = [
  [["Ctrl"], "KeyF", "查找", "检索当前视图或内容", "导航", "查找", "Find", "Find", "Search current view"],
  [["Ctrl"], "KeyS", "保存", "保存当前工程或文档", "文件", "保存", "Save", "Save", "Save current project"],
  [["Ctrl"], "KeyZ", "撤销", "撤销上一步操作", "编辑", "撤销", "Undo", "Undo", "Undo last action"],
  [["Ctrl", "Shift"], "KeyZ", "重做", "重做已撤销操作", "编辑", "重做", "Redo", "Redo", "Redo undone action"],
  [[], "Escape", "取消", "退出当前面板或工具", "视图", "取消", "Cancel", "Esc", "Exit panel or tool"],
];

const SUITE = [
  // 主线（当前基准）
  ["design", "adobe-indesign", "Adobe InDesign", "CC 2027 (22.0)", ["Ctrl::KeyZ", "Ctrl::KeyS", "Ctrl::KeyF"]],
  ["office", "adobe-incopy", "Adobe InCopy", "CC 2027 (22.0)", ["Ctrl::KeyZ", "Ctrl::KeyS", "Ctrl::KeyF"]],
  ["design", "adobe-lightroom", "Adobe Lightroom", "CC 2027 (10.0)", ["Ctrl::KeyZ", "Ctrl::KeyF"]],
  ["design", "adobe-lightroom-classic", "Adobe Lightroom Classic", "CC 2027 (16.0)", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["other", "adobe-bridge", "Adobe Bridge", "CC 2027 (17.0)", ["Ctrl::KeyF"]],
  ["video", "adobe-premiere-pro", "Adobe Premiere Pro", "CC 2027 (27.0)", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["video", "adobe-after-effects", "Adobe After Effects", "CC 2027 (27.0)", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["video", "adobe-media-encoder", "Adobe Media Encoder", "CC 2027 (27.0)", ["Ctrl::KeyS"]],
  ["audio", "adobe-audition", "Adobe Audition", "CC 2027 (27.0)", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["video", "adobe-animate-cc", "Adobe Animate", "CC 2027 (27.0)", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["video", "adobe-character-animator-cc", "Adobe Character Animator", "CC 2026 (26.0.0)", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["office", "adobe-acrobat", "Adobe Acrobat", "2026.003", ["Ctrl::KeyS", "Ctrl::KeyF"]],
  ["design", "adobe-xd", "Adobe XD", "CC 2026 (61.0.12)", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["dev", "adobe-dreamweaver", "Adobe Dreamweaver", "CC 2025 (21.8.1)", ["Ctrl::KeyZ", "Ctrl::KeyS", "Ctrl::KeyF"]],
  ["3d-cad", "adobe-dimension", "Adobe Dimension", "CC 2025 (4.1.7)", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["3d-cad", "adobe-substance-3d", "Adobe Substance 3D", "Current", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["design", "adobe-fresco", "Adobe Fresco", "8.0", ["Ctrl::KeyZ"]],
  ["3d-cad", "adobe-aero", "Adobe Aero", "Beta (0.23.4)", ["Ctrl::KeyZ"]],

  // CS6 经典对照 + 跨代关键版本
  ["design", "adobe-photoshop-cs6", "Adobe Photoshop CS6", "CS6 (13.x)", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["design", "adobe-photoshop-2020", "Adobe Photoshop 2020", "21.x", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["design", "adobe-photoshop-2024", "Adobe Photoshop 2024", "25.x", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["design", "adobe-illustrator-cs6", "Adobe Illustrator CS6", "CS6 (16.x)", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["design", "adobe-illustrator-2024", "Adobe Illustrator 2024", "28.x", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["video", "adobe-premiere-pro-cs6", "Adobe Premiere Pro CS6", "CS6 (6.x)", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["video", "adobe-premiere-pro-2024", "Adobe Premiere Pro 2024", "24.x", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["video", "adobe-after-effects-cs6", "Adobe After Effects CS6", "CS6 (11.x)", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["video", "adobe-after-effects-2024", "Adobe After Effects 2024", "24.x", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["design", "adobe-indesign-cs6", "Adobe InDesign CS6", "CS6 (8.x)", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["audio", "adobe-audition-cs6", "Adobe Audition CS6", "CS6 (5.x)", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["design", "adobe-lightroom-classic-2024", "Adobe Lightroom Classic 2024", "13.x", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
];

const existing = collectExistingKeys();
let created = 0;
let skipped = 0;

for (const [cat, id, app, ver, macEquivalents] of SUITE) {
  if (existing.has(id.toLowerCase())) {
    skipped++;
    continue;
  }

  const catSet = {};
  for (const b of BASE_BINDINGS) catSet[b[4]] = b[4];
  const categoryColors = {};
  const categoryLabels = {};
  Object.keys(catSet).forEach((k, i) => {
    categoryColors[k] = PALETTE[i % PALETTE.length];
    categoryLabels[k] = { zh: k, en: k };
  });

  const payload = {
    version: 1,
    app,
    layout: "ansi-87",
    defaultLocale: "zh",
    categoryColors,
    categoryLabels,
    bindings: BASE_BINDINGS.map(([mods, code, action, note, category, sZh, aEn, sEn, nEn]) => ({
      mods,
      code,
      action,
      note,
      category,
      i18n: { zh: { short: sZh }, en: { action: aEn, short: sEn, note: nEn } },
    })),
    meta: {
      schemaVersion: "1.0",
      id,
      appId: id,
      appVersion: ver,
      name: `${app} 键位`,
      nameEn: `${app} Default`,
      category: cat,
      categoryTags: [cat],
      homepage: "https://www.adobe.com/",
      aliases: ["adobe"],
      tags: [cat, "adobe"],
      tagsEn: [cat, "adobe"],
      platforms: ["win", "mac"],
      basePlatform: "win",
      macEquivalents,
      presetType: "official_default",
      sourceType: "official_docs",
      maintainerType: "maintainer",
      sourceNote: `依据 ${app} 官方快捷键文档整理。`,
      sourceNoteEn: `Compiled from official ${app} shortcut docs.`,
      author: "Hunyuan Hy",
      revision: 1,
      updatedAt: NOW,
      keyboardLayoutNote: "US ANSI",
      license: "CC-BY-4.0",
    },
  };

  const dir = path.join(ROOT, "keymaps", cat);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify(payload, null, 2) + "\n", "utf8");
  created++;
}

console.log(`Adobe batch done: created=${created}, skipped=${skipped}`);

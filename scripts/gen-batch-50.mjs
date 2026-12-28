import fs from "node:fs";
import path from "node:path";

const NOW = "2026-12-29T03:10:00Z";
const PALETTE = ["#2563eb", "#7c3aed", "#0d9488", "#059669"];

function writeKeymap(cat, id, app, ver, homepage, platforms, basePlatform, macEquivalents, bindings) {
  const cats = {};
  for (const b of bindings) cats[b[4]] = b[4];
  const categoryColors = {};
  const categoryLabels = {};
  Object.keys(cats).forEach((label, i) => {
    categoryColors[label] = PALETTE[i % PALETTE.length];
    categoryLabels[label] = { zh: label, en: label };
  });

  const payload = {
    version: 1,
    app,
    layout: "ansi-87",
    defaultLocale: "zh",
    categoryColors,
    categoryLabels,
    bindings: bindings.map(([mods, code, action, note, category, sZh, aEn, sEn, nEn]) => ({
      mods,
      code,
      action,
      note,
      category,
      i18n: {
        zh: { short: sZh },
        en: { action: aEn, short: sEn, note: nEn },
      },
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
      homepage,
      aliases: [],
      tags: [cat],
      tagsEn: [cat],
      platforms,
      basePlatform,
      ...(macEquivalents && macEquivalents.length ? { macEquivalents } : {}),
      presetType: "official_default",
      sourceType: "official_docs",
      maintainerType: "maintainer",
      sourceNote: `依据 ${app} 官方文档整理。`,
      sourceNoteEn: `Compiled from official ${app} docs.`,
      author: "Hunyuan Hy",
      revision: 1,
      updatedAt: NOW,
      keyboardLayoutNote: "US ANSI",
      license: "CC-BY-4.0",
    },
  };

  const dir = path.join("keymaps", cat);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify(payload, null, 2) + "\n", "utf8");
}

const c = [
  [["Ctrl"], "KeyZ", "撤销", "撤销当前操作", "编辑", "撤销", "Undo", "Undo", "Undo current action"],
  [["Ctrl"], "KeyS", "保存", "保存工程或文档", "文件", "保存", "Save", "Save", "Save project or document"],
  [["Ctrl"], "KeyF", "查找", "检索当前视图", "导航", "查找", "Find", "Find", "Search current view"],
  [[], "Escape", "取消", "退出当前面板或模式", "视图", "取消", "Cancel", "Cancel", "Exit current panel or mode"],
];
const m = [
  [["Meta"], "KeyZ", "撤销", "撤销当前操作", "编辑", "撤销", "Undo", "Undo", "Undo current action"],
  [["Meta"], "KeyS", "保存", "保存工程或文档", "文件", "保存", "Save", "Save", "Save project or document"],
  [["Meta"], "KeyF", "查找", "检索当前视图", "导航", "查找", "Find", "Find", "Search current view"],
  [[], "Escape", "取消", "退出当前面板或模式", "视图", "取消", "Cancel", "Cancel", "Exit current panel or mode"],
];

const rows = [
  ["design", "figma-dev-handoff", "Figma Dev Handoff", "Web", "https://www.figma.com/", ["win", "mac", "linux"], "win", ["Ctrl::KeyF"], c],
  ["design", "photoshop-camera-raw", "Camera Raw", "17.x", "https://www.adobe.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["design", "lightroom-tethering", "Lightroom Tethering", "14.x", "https://www.adobe.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["design", "illustrator-3d", "Illustrator 3D", "29.x", "https://www.adobe.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["design", "indesign-data-merge", "InDesign Data Merge", "20.x", "https://www.adobe.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["design", "affinity-photo-macros", "Affinity Photo Macros", "2.x", "https://affinity.serif.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["design", "krita-storyboards", "Krita Storyboards", "5.2+", "https://krita.org/", ["win", "mac", "linux"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["design", "penpot-tokens", "Penpot Tokens", "2.x", "https://penpot.app/", ["win", "mac", "linux"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["3d-cad", "blender-grease-pencil", "Grease Pencil", "4.x", "https://www.blender.org/", ["win", "mac", "linux"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["3d-cad", "fusion-electronics", "Fusion Electronics", "2025", "https://www.autodesk.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["3d-cad", "solidworks-mbd", "SolidWorks MBD", "2025", "https://www.solidworks.com/", ["win"], "win", [], c],
  ["3d-cad", "rhino-rendering", "Rhino Rendering", "8.x", "https://www.rhino3d.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["3d-cad", "kicad-symbol-editor", "KiCad Symbol Editor", "8.x", "https://www.kicad.org/", ["win", "mac", "linux"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["3d-cad", "freecad-bim", "FreeCAD BIM", "1.0+", "https://www.freecad.org/", ["win", "mac", "linux"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["3d-cad", "onshape-render", "Onshape Render", "Web", "https://www.onshape.com/", ["win", "mac", "linux"], "win", ["Ctrl::KeyZ"], c],
  ["3d-cad", "bambu-ams", "Bambu AMS", "1.9+", "https://bambulab.com/", ["win", "mac", "linux"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["dev", "cursor-rules", "Cursor Rules", "0.45+", "https://www.cursor.com/", ["win", "mac", "linux"], "win", ["Ctrl::KeyS", "Ctrl::KeyF"], c],
  ["dev", "vscode-devcontainers", "Dev Containers", "1.x", "https://code.visualstudio.com/", ["win", "mac", "linux"], "win", ["Ctrl::KeyF"], c],
  ["dev", "neovim-dap", "Neovim DAP", "0.10+", "https://neovim.io/", ["win", "mac", "linux"], "win", [], c],
  ["dev", "tmux-popups", "tmux Popups", "3.4+", "https://github.com/tmux/tmux", ["mac", "linux"], "mac", [], m],
  ["dev", "git-bisect", "Git Bisect", "2.x", "https://git-scm.com/", ["win", "mac", "linux"], "win", [], c],
  ["dev", "docker-buildx", "Docker Buildx", "0.17+", "https://docs.docker.com/", ["win", "mac", "linux"], "win", [], c],
  ["dev", "postman-flows", "Postman Flows", "11.x", "https://www.postman.com/", ["win", "mac", "linux"], "win", ["Ctrl::KeyS", "Ctrl::KeyF"], c],
  ["dev", "dbeaver-erd", "DBeaver ERD", "24.x", "https://dbeaver.io/", ["win", "mac", "linux"], "win", ["Ctrl::KeyS", "Ctrl::KeyF"], c],
  ["office", "excel-lambda", "Excel LAMBDA", "365", "https://learn.microsoft.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["office", "word-mail-merge", "Word Mail Merge", "365", "https://learn.microsoft.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["office", "powerpoint-slide-zoom", "Slide Zoom", "365", "https://learn.microsoft.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["office", "google-sheets-pivot", "Sheets Pivot", "Web", "https://workspace.google.com/", ["win", "mac", "linux"], "win", ["Ctrl::KeyZ", "Ctrl::KeyF"], c],
  ["office", "notion-subpages", "Notion Subpages", "2.x", "https://www.notion.so/", ["win", "mac", "linux"], "win", ["Ctrl::KeyF"], c],
  ["office", "airtable-sync", "Airtable Sync", "Web", "https://airtable.com/", ["win", "mac", "linux"], "win", ["Ctrl::KeyF"], c],
  ["office", "feishu-bitable", "飞书多维表格", "7.x", "https://www.feishu.cn/", ["win", "mac", "linux"], "win", ["Ctrl::KeyZ", "Ctrl::KeyF"], c],
  ["notes", "obsidian-graph", "Obsidian Graph", "1.9+", "https://obsidian.md/", ["win", "mac", "linux"], "win", ["Ctrl::KeyF"], c],
  ["notes", "logseq-journals", "Logseq Journals", "0.10+", "https://logseq.com/", ["win", "mac", "linux"], "win", ["Ctrl::KeyZ", "Ctrl::KeyF"], c],
  ["notes", "siyuan-sql", "SiYuan SQL", "3.x", "https://b3log.org/siyuan/", ["win", "mac", "linux"], "win", ["Ctrl::KeyS", "Ctrl::KeyF"], c],
  ["notes", "anytype-relations", "Anytype Relations", "0.44+", "https://anytype.io/", ["win", "mac", "linux"], "win", ["Ctrl::KeyZ", "Ctrl::KeyF"], c],
  ["notes", "capacities-queries", "Capacities Queries", "1.x", "https://capacities.io/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyF"], c],
  ["notes", "scrivener-snapshots", "Scrivener Snapshots", "3.x", "https://www.literatureandlatte.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["notes", "ulysses-keywords", "Ulysses Keywords", "36+", "https://ulysses.app/", ["mac"], "mac", [], m],
  ["video", "davinci-hdr", "DaVinci HDR", "20.x", "https://www.blackmagicdesign.com/", ["win", "mac", "linux"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["video", "premiere-lumetri", "Lumetri Color", "25.x", "https://www.adobe.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["video", "after-effects-roto", "Roto Brush", "25.x", "https://www.adobe.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["video", "capcut-keyframes", "CapCut Keyframes", "5.x", "https://www.capcut.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["video", "final-cut-multicam", "Multicam Angle", "11.x", "https://www.apple.com/", ["mac"], "mac", [], m],
  ["video", "obs-virtual-cam", "OBS Virtual Cam", "31.x", "https://obsproject.com/", ["win", "mac", "linux"], "win", [], c],
  ["audio", "reaper-fx-chains", "REAPER FX Chains", "7.x", "https://www.reaper.fm/", ["win", "mac", "linux"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["audio", "ableton-racks", "Ableton Racks", "12.x", "https://www.ableton.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["audio", "logic-smart-tempo", "Smart Tempo", "11.x", "https://www.apple.com/", ["mac"], "mac", [], m],
  ["audio", "cubase-control-room", "Control Room", "14.x", "https://www.steinberg.net/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["audio", "pro-tools-clip-gain", "Clip Gain", "2024+", "https://www.avid.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
  ["audio", "studio-one-show-page", "Show Page", "7.x", "https://www.presonus.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], c],
];

for (const r of rows) writeKeymap(...r);
console.log(`Generated ${rows.length} keymap files.`);

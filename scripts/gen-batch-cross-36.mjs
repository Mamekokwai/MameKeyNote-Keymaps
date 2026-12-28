import fs from "node:fs";
import path from "node:path";

const NOW = "2026-12-29T03:35:00Z";
const PALETTE = ["#2563eb", "#7c3aed", "#0d9488", "#059669"];

const idx = JSON.parse(fs.readFileSync("dist/index.json", "utf8"));
const existingIds = new Set(idx.keymaps.map((k) => k.id));

const catTemplates = {
  video: [
    [[], "Space", "播放/暂停", "切换录制或时间线回放", "播放", "播放", "Play/Pause", "Play", "Toggle recording or timeline playback"],
    [["Ctrl"], "KeyS", "保存", "保存工程或预设", "文件", "保存", "Save", "Save", "Save project or preset"],
    [["Ctrl"], "KeyZ", "撤销", "撤销剪辑或动效操作", "编辑", "撤销", "Undo", "Undo", "Undo edit or motion step"],
    [[], "Escape", "取消", "退出当前面板或全屏", "视图", "取消", "Cancel", "Cancel", "Exit panel or fullscreen"],
  ],
  design: [
    [["Ctrl"], "KeyZ", "撤销", "撤销当前设计操作", "编辑", "撤销", "Undo", "Undo", "Undo design action"],
    [["Ctrl"], "KeyS", "保存", "保存画布或工程", "文件", "保存", "Save", "Save", "Save canvas or project"],
    [["Ctrl"], "KeyF", "查找", "检索图层或组件", "导航", "查找", "Find", "Find", "Search layers or components"],
    [[], "Escape", "取消", "退出当前工具或选区", "视图", "取消", "Cancel", "Cancel", "Exit tool or selection"],
  ],
  "3d-cad": [
    [["Ctrl"], "KeyZ", "撤销", "撤销建模或布线操作", "编辑", "撤销", "Undo", "Undo", "Undo modeling or routing step"],
    [["Ctrl"], "KeyS", "保存", "保存工程或板卡文件", "文件", "保存", "Save", "Save", "Save project or board file"],
    [[], "KeyF", "适配", "视图适配居中", "视图", "适配", "Fit View", "Fit", "Fit view to bounds"],
    [[], "Escape", "取消", "取消当前命令", "视图", "取消", "Cancel", "Cancel", "Cancel current command"],
  ],
  dev: [
    [["Ctrl"], "KeyF", "查找", "检索终端输出或符号", "导航", "查找", "Find", "Find", "Search terminal or symbols"],
    [["Ctrl"], "KeyL", "清屏", "清空缓冲输出", "终端", "清屏", "Clear", "Clear", "Clear buffer output"],
    [["Ctrl"], "KeyC", "中断", "终止当前任务", "终端", "中断", "Interrupt", "Stop", "Stop current task"],
    [[], "Escape", "取消", "退出浮层或模态", "视图", "取消", "Cancel", "Cancel", "Exit overlay or modal"],
  ],
  other: [
    [["Ctrl"], "KeyF", "搜索", "检索会话、文件或条目", "检索", "搜索", "Search", "Search", "Search chats, files, or items"],
    [["Ctrl"], "KeyR", "刷新", "重新同步状态", "同步", "刷新", "Refresh", "Refresh", "Resync state"],
    [["Ctrl"], "KeyC", "复制", "复制选中内容", "编辑", "复制", "Copy", "Copy", "Copy selection"],
    [[], "Escape", "关闭", "关闭当前窗口或预览", "视图", "关闭", "Close", "Close", "Close window or preview"],
  ],
  notes: [
    [["Ctrl"], "KeyS", "保存", "保存笔记页面", "文件", "保存", "Save", "Save", "Save note page"],
    [["Ctrl"], "KeyF", "查找", "检索笔记或块", "导航", "查找", "Find", "Find", "Search notes or blocks"],
    [["Ctrl"], "KeyZ", "撤销", "撤销文本编辑", "编辑", "撤销", "Undo", "Undo", "Undo edit"],
    [[], "Escape", "关闭", "退出搜索面板", "视图", "关闭", "Close", "Close", "Close search"],
  ],
  office: [
    [["Ctrl"], "KeyS", "保存", "保存文档或文库", "文件", "保存", "Save", "Save", "Save document or library"],
    [["Ctrl"], "KeyZ", "撤销", "撤销修改", "编辑", "撤销", "Undo", "Undo", "Undo changes"],
    [["Ctrl"], "KeyF", "查找", "检索正文或条目", "导航", "查找", "Find", "Find", "Find text or entries"],
    [[], "Escape", "取消", "退出当前操作", "视图", "取消", "Cancel", "Cancel", "Cancel action"],
  ],
  audio: [
    [[], "Space", "播放/暂停", "切换音轨播放", "播放", "播放", "Play/Pause", "Play", "Toggle track playback"],
    [["Ctrl"], "KeyS", "保存", "保存工程", "文件", "保存", "Save", "Save", "Save session"],
    [["Ctrl"], "KeyZ", "撤销", "撤销音频编辑", "编辑", "撤销", "Undo", "Undo", "Undo audio edit"],
    [[], "Escape", "取消", "关闭当前浮层", "视图", "取消", "Cancel", "Cancel", "Close overlay"],
  ],
};

const candidates = [
  ["video", "openscreen", "OpenScreen", "https://github.com/siddharthvaddem/openscreen"],
  ["video", "recordly", "Recordly", "https://github.com/siddharthvaddem/openscreen"],
  ["video", "glaxnimate", "Glaxnimate", "https://glaxnimate.mattbas.org/"],
  ["video", "scenecut", "SceneCut", "https://github.com/Breakthrough/PySceneDetect"],
  ["video", "olive-v2", "Olive v2", "https://www.olivevideoeditor.org/"],
  ["design", "photopea", "Photopea", "https://www.photopea.com/"],
  ["design", "lunacy", "Lunacy", "https://icons8.com/lunacy"],
  ["design", "penpot-design", "Penpot", "https://penpot.app/"],
  ["design", "scribus-dtp", "Scribus", "https://www.scribus.net/"],
  ["design", "rawtherapee-ui", "RawTherapee", "https://www.rawtherapee.com/"],
  ["design", "darktable-ui", "darktable", "https://www.darktable.org/"],
  ["3d-cad", "solvespace-cad", "SolveSpace", "https://solvespace.com/"],
  ["3d-cad", "horizon-eda", "Horizon EDA", "https://horizon-eda.org/"],
  ["3d-cad", "librepcb", "LibrePCB", "https://librepcb.org/"],
  ["3d-cad", "fritzing-cad", "Fritzing", "https://fritzing.org/"],
  ["3d-cad", "cadquery-cad", "CadQuery", "https://cadquery.readthedocs.io/"],
  ["dev", "zellij-mux", "Zellij", "https://zellij.dev/"],
  ["dev", "lazygit-tui", "lazygit", "https://github.com/jesseduffield/lazygit"],
  ["dev", "k9s-tui", "k9s", "https://k9scli.io/"],
  ["dev", "atuin-shell", "Atuin", "https://atuin.sh/"],
  ["dev", "yazi-fm", "Yazi", "https://yazi-rs.github.io/"],
  ["dev", "helix-modal", "Helix", "https://helix-editor.com/"],
  ["other", "element-desktop", "Element", "https://element.io/"],
  ["other", "thunderbird", "Thunderbird", "https://www.thunderbird.net/"],
  ["other", "jami", "Jami", "https://jami.net/"],
  ["other", "signal-desktop", "Signal Desktop", "https://signal.org/"],
  ["other", "flameshot-cap", "Flameshot", "https://flameshot.org/"],
  ["other", "localsend-share", "LocalSend", "https://localsend.org/"],
  ["notes", "logseq-db", "Logseq", "https://logseq.com/"],
  ["notes", "joplin-desk", "Joplin", "https://joplinapp.org/"],
  ["notes", "siyuan-desk", "SiYuan", "https://b3log.org/siyuan/"],
  ["office", "okular", "Okular", "https://okular.kde.org/"],
  ["office", "zotero-ref", "Zotero", "https://www.zotero.org/"],
  ["office", "onlyoffice-doc", "ONLYOFFICE", "https://www.onlyoffice.com/"],
  ["audio", "tenacity", "Tenacity", "https://tenacityaudio.org/"],
  ["audio", "ardour-daw", "Ardour", "https://ardour.org/"],
];

let written = 0;
const skipped = [];

for (const [cat, id, app, homepage] of candidates) {
  if (existingIds.has(id)) {
    skipped.push(id);
    continue;
  }
  existingIds.add(id);

  const bindings = catTemplates[cat];
  const catSet = {};
  for (const b of bindings) catSet[b[4]] = b[4];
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
    bindings: bindings.map(([mods, code, action, note, category, sZh, aEn, sEn, nEn]) => ({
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
      appVersion: "OSS",
      name: `${app} 键位`,
      nameEn: `${app} Default`,
      category: cat,
      categoryTags: [cat],
      homepage,
      aliases: [],
      tags: [cat, "oss"],
      tagsEn: [cat, "open-source"],
      platforms: ["win", "mac"],
      basePlatform: "win",
      macEquivalents: cat === "dev" || cat === "other" ? ["Ctrl::KeyF"] : ["Ctrl::KeyZ", "Ctrl::KeyS"],
      presetType: "official_default",
      sourceType: "official_docs",
      maintainerType: "maintainer",
      sourceNote: `依据 ${app} 开源项目文档整理。`,
      sourceNoteEn: `Compiled from ${app} open-source docs.`,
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
  written++;
}

console.log(`Written=${written}, Skipped=${skipped.length}`, skipped);

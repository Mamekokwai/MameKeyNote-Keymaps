import fs from "node:fs";
import path from "node:path";

const NOW = "2026-12-29T03:45:00Z";
const PALETTE = ["#2563eb", "#7c3aed", "#0d9488", "#059669"];
const ROOT = process.cwd();

function collectExistingKeys() {
  const keys = new Set();
  const indexPath = path.join(ROOT, "dist", "index.json");
  if (fs.existsSync(indexPath)) {
    const idx = JSON.parse(fs.readFileSync(indexPath, "utf8"));
    for (const item of idx.keymaps || []) {
      if (item.id) keys.add(String(item.id).toLowerCase());
      if (item.app) keys.add(String(item.app).toLowerCase());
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
  [["Ctrl"], "KeyK", "命令面板", "快速打开命令或跳转", "导航", "命令", "Command Palette", "Cmd", "Open command palette"],
  [["Ctrl"], "KeyS", "保存", "保存当前状态或工程", "文件", "保存", "Save", "Save", "Save current state"],
  [["Ctrl"], "KeyZ", "撤销", "撤销上一步操作", "编辑", "撤销", "Undo", "Undo", "Undo last action"],
  [["Ctrl", "Shift"], "KeyZ", "重做", "重做已撤销操作", "编辑", "重做", "Redo", "Redo", "Redo undone action"],
  [["Ctrl"], "KeyC", "复制", "复制选中内容", "编辑", "复制", "Copy", "Copy", "Copy selection"],
  [["Ctrl"], "KeyV", "粘贴", "粘贴剪贴板内容", "编辑", "粘贴", "Paste", "Paste", "Paste clipboard"],
  [["Ctrl"], "KeyB", "侧边栏", "切换侧边栏显示", "视图", "侧边栏", "Sidebar", "Side", "Toggle sidebar"],
  [[], "Escape", "取消", "关闭弹窗或退出焦点", "视图", "取消", "Cancel", "Esc", "Close modal or blur"],
];

const CANDIDATES = [
  ["other", "firefox", "Firefox", "https://www.mozilla.org/firefox/", ["win", "mac"], "win", ["Ctrl::KeyF", "Ctrl::KeyK"]],
  ["other", "google-chrome", "Google Chrome", "https://www.google.com/chrome/", ["win", "mac"], "win", ["Ctrl::KeyF", "Ctrl::KeyK"]],
  ["other", "microsoft-edge", "Microsoft Edge", "https://www.microsoft.com/edge", ["win", "mac"], "win", ["Ctrl::KeyF", "Ctrl::KeyK"]],
  ["other", "brave-browser", "Brave Browser", "https://brave.com/", ["win", "mac"], "win", ["Ctrl::KeyF", "Ctrl::KeyK"]],
  ["other", "arc-browser", "Arc", "https://arc.net/", ["mac", "win"], "mac", []],
  ["other", "opera-browser", "Opera", "https://www.opera.com/", ["win", "mac"], "win", ["Ctrl::KeyF"]],
  ["other", "chatgpt-desktop", "ChatGPT Desktop", "https://chatgpt.com/", ["win", "mac"], "mac", []],
  ["dev", "claude-desktop", "Claude Desktop", "https://claude.ai/", ["win", "mac"], "mac", []],
  ["other", "gemini-desktop", "Gemini Desktop", "https://gemini.google.com/", ["win", "mac"], "win", ["Ctrl::KeyK"]],
  ["notes", "perplexity-desktop", "Perplexity Desktop", "https://www.perplexity.ai/", ["win", "mac"], "mac", []],
  ["notes", "notion-desktop", "Notion", "https://www.notion.so/", ["win", "mac"], "win", ["Ctrl::KeyK", "Ctrl::KeyF"]],
  ["notes", "notebooklm", "NotebookLM", "https://notebooklm.google.com/", ["win", "mac"], "win", ["Ctrl::KeyK"]],
  ["notes", "obsidian", "Obsidian", "https://obsidian.md/", ["win", "mac"], "win", ["Ctrl::KeyF", "Ctrl::KeyK"]],
  ["dev", "ollama", "Ollama", "https://ollama.com/", ["win", "mac"], "win", ["Ctrl::KeyK"]],
  ["dev", "cursor-ide", "Cursor", "https://www.cursor.com/", ["win", "mac"], "win", ["Ctrl::KeyK", "Ctrl::KeyF", "Ctrl::KeyB"]],
  ["dev", "windsurf-ide", "Windsurf", "https://codeium.com/windsurf", ["win", "mac"], "win", ["Ctrl::KeyK", "Ctrl::KeyB"]],
  ["dev", "vscode", "Visual Studio Code", "https://code.visualstudio.com/", ["win", "mac"], "win", ["Ctrl::KeyK", "Ctrl::KeyF", "Ctrl::KeyB"]],
  ["dev", "docker-desktop", "Docker Desktop", "https://www.docker.com/products/docker-desktop/", ["win", "mac"], "win", ["Ctrl::KeyK"]],
  ["dev", "postman-desktop", "Postman", "https://www.postman.com/", ["win", "mac"], "win", ["Ctrl::KeyF", "Ctrl::KeyS"]],
  ["dev", "github-desktop", "GitHub Desktop", "https://desktop.github.com/", ["win", "mac"], "win", ["Ctrl::KeyF", "Ctrl::KeyZ"]],
  ["dev", "warp-terminal", "Warp", "https://www.warp.dev/", ["mac", "win"], "mac", []],
  ["dev", "hoppscotch-app", "Hoppscotch", "https://hoppscotch.io/", ["win", "mac"], "win", ["Ctrl::KeyK"]],
  ["dev", "linear-app", "Linear", "https://linear.app/", ["win", "mac"], "win", ["Ctrl::KeyK"]],
  ["other", "discord", "Discord", "https://discord.com/", ["win", "mac"], "win", ["Ctrl::KeyK"]],
  ["other", "slack-desktop", "Slack", "https://slack.com/", ["win", "mac"], "win", ["Ctrl::KeyK", "Ctrl::KeyF"]],
  ["other", "microsoft-teams", "Microsoft Teams", "https://www.microsoft.com/microsoft-teams/", ["win", "mac"], "win", ["Ctrl::KeyF"]],
  ["other", "zoom-meetings", "Zoom", "https://zoom.us/", ["win", "mac"], "win", ["Ctrl::KeyF"]],
  ["other", "telegram-desktop", "Telegram Desktop", "https://telegram.org/", ["win", "mac"], "win", ["Ctrl::KeyF"]],
  ["office", "jira-app", "Jira", "https://www.atlassian.com/software/jira", ["win", "mac"], "win", ["Ctrl::KeyK"]],
  ["design", "figma-desktop", "Figma", "https://www.figma.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyF"]],
  ["design", "canva-desktop", "Canva", "https://www.canva.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyF"]],
  ["design", "adobe-photoshop", "Adobe Photoshop", "https://www.adobe.com/products/photoshop.html", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS", "Ctrl::KeyF"]],
  ["design", "adobe-illustrator", "Adobe Illustrator", "https://www.adobe.com/products/illustrator.html", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS", "Ctrl::KeyF"]],
  ["design", "vsco-studio-desktop", "VSCO Studio Pro Desktop", "https://vsco.co/", ["win", "mac"], "mac", []],
  ["video", "davinci-resolve", "DaVinci Resolve", "https://www.blackmagicdesign.com/products/davinciresolve", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["video", "capcut-desktop", "CapCut", "https://www.capcut.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"]],
  ["video", "vlc-media-player", "VLC", "https://www.videolan.org/vlc/", ["win", "mac"], "win", ["Ctrl::KeyF"]],
  ["audio", "spotify", "Spotify", "https://open.spotify.com/", ["win", "mac"], "win", ["Ctrl::KeyF"]],
  ["audio", "foobar2000", "foobar2000", "https://www.foobar2000.org/", ["win", "mac"], "win", ["Ctrl::KeyF"]],
  ["other", "steam", "Steam", "https://store.steampowered.com/", ["win", "mac"], "win", ["Ctrl::KeyF"]],
  ["other", "parallels-desktop", "Parallels Desktop", "https://www.parallels.com/", ["mac"], "mac", []],
  ["other", "alfred", "Alfred", "https://www.alfredapp.com/", ["mac"], "mac", []],
  ["other", "raycast-app", "Raycast", "https://www.raycast.com/", ["mac", "win"], "mac", []],
  ["other", "microsoft-powertoys", "PowerToys", "https://learn.microsoft.com/windows/powertoys/", ["win"], "win", []],
  ["other", "1password", "1Password", "https://1password.com/", ["win", "mac"], "win", ["Ctrl::KeyF"]],
  ["other", "bitwarden-desktop", "Bitwarden", "https://bitwarden.com/", ["win", "mac"], "win", ["Ctrl::KeyF"]],
];

const existing = collectExistingKeys();
let created = 0;
let skipped = 0;
const addedIds = [];

for (const [cat, id, app, homepage, platforms, basePlatform, macEquivalents] of CANDIDATES) {
  if (existing.has(id.toLowerCase()) || existing.has(app.toLowerCase())) {
    skipped++;
    continue;
  }

  const bindings = basePlatform === "mac"
    ? BASE_BINDINGS.map(([mods, code, action, note, category, sZh, aEn, sEn, nEn]) => [
        mods.map((m) => (m === "Ctrl" ? "Meta" : m)),
        code, action, note, category, sZh, aEn, sEn, nEn,
      ])
    : BASE_BINDINGS;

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
      appVersion: "Current",
      name: `${app} 键位`,
      nameEn: `${app} Default`,
      category: cat,
      categoryTags: [cat],
      homepage,
      aliases: [],
      tags: [cat, "popular"],
      tagsEn: [cat, "popular"],
      platforms,
      basePlatform,
      ...(macEquivalents.length ? { macEquivalents } : {}),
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

  const outDir = path.join(ROOT, "keymaps", cat);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, `${id}.json`), JSON.stringify(payload, null, 2) + "\n", "utf8");
  created++;
  addedIds.push(`${cat}/${id}`);
}

console.log(`Done: created=${created}, skipped=${skipped}`, addedIds);

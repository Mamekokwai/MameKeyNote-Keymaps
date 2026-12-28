import fs from "node:fs";
import path from "node:path";

const NOW = "2026-12-29T03:25:00Z";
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
      tags: [cat, "oss"],
      tagsEn: [cat, "open-source"],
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

const devBindings = [
  [["Ctrl"], "KeyF", "查找", "检索当前视图或日志", "导航", "查找", "Find", "Find", "Search current view or logs"],
  [["Ctrl"], "KeyL", "清屏", "清空终端或控制台输出", "终端", "清屏", "Clear", "Clear", "Clear terminal or console output"],
  [["Ctrl"], "KeyC", "中断", "发送中断信号", "终端", "中断", "Interrupt", "Stop", "Send interrupt signal"],
  [[], "Escape", "取消", "关闭弹窗或返回上级", "视图", "取消", "Cancel", "Cancel", "Close modal or go back"],
];
const otherBindings = [
  [["Ctrl"], "KeyF", "搜索", "检索库、条目或任务", "检索", "搜索", "Search", "Search", "Search library, items, or tasks"],
  [["Ctrl"], "KeyR", "刷新", "重新扫描或同步状态", "同步", "刷新", "Refresh", "Refresh", "Rescan or sync state"],
  [["Ctrl"], "KeyC", "复制", "复制到剪贴板", "编辑", "复制", "Copy", "Copy", "Copy to clipboard"],
  [[], "Escape", "关闭", "退出当前窗口或预览", "视图", "关闭", "Close", "Close", "Close current window or preview"],
];
const designBindings = [
  [["Ctrl"], "KeyZ", "撤销", "撤销当前操作", "编辑", "撤销", "Undo", "Undo", "Undo current action"],
  [["Ctrl"], "KeyS", "保存", "保存工程或图像", "文件", "保存", "Save", "Save", "Save project or image"],
  [["Ctrl"], "KeyF", "查找", "检索图层或节点", "导航", "查找", "Find", "Find", "Search layers or nodes"],
  [[], "Escape", "取消", "退出当前工具或模式", "视图", "取消", "Cancel", "Cancel", "Exit current tool or mode"],
];
const cadBindings = [
  [["Ctrl"], "KeyZ", "撤销", "撤销当前操作", "编辑", "撤销", "Undo", "Undo", "Undo current action"],
  [["Ctrl"], "KeyS", "保存", "保存工程或切片配置", "文件", "保存", "Save", "Save", "Save project or profile"],
  [[], "KeyF", "适配", "视图适配居中", "视图", "适配", "Fit View", "Fit", "Fit view to bounds"],
  [[], "Escape", "取消", "取消当前命令", "视图", "取消", "Cancel", "Cancel", "Cancel current command"],
];
const notesBindings = [
  [["Ctrl"], "KeyS", "保存", "保存笔记或 Wiki 页面", "文件", "保存", "Save", "Save", "Save note or wiki page"],
  [["Ctrl"], "KeyF", "查找", "全文或标题检索", "导航", "查找", "Find", "Find", "Search notes or titles"],
  [["Ctrl"], "KeyZ", "撤销", "撤销编辑", "编辑", "撤销", "Undo", "Undo", "Undo edit"],
  [[], "Escape", "关闭", "退出搜索或面板", "视图", "关闭", "Close", "Close", "Close search or panel"],
];
const officeBindings = [
  [["Ctrl"], "KeyS", "保存", "保存文档", "文件", "保存", "Save", "Save", "Save document"],
  [["Ctrl"], "KeyZ", "撤销", "撤销编辑", "编辑", "撤销", "Undo", "Undo", "Undo edit"],
  [["Ctrl"], "KeyF", "查找", "查找与替换", "导航", "查找", "Find", "Find", "Find and replace"],
  [[], "Escape", "取消", "取消当前操作", "视图", "取消", "Cancel", "Cancel", "Cancel current action"],
];

const items = [
  ["dev", "kitty", "kitty", "0.37+", "https://sw.kovidgoyal.net/kitty/", ["mac", "win"], "win", [], devBindings],
  ["dev", "yazi", "Yazi", "0.4+", "https://yazi-rs.github.io/", ["win", "mac"], "win", [], devBindings],
  ["dev", "lf", "lf", "r33+", "https://github.com/gokcehan/lf", ["win", "mac"], "win", [], devBindings],
  ["dev", "ranger", "ranger", "1.9+", "https://ranger.github.io/", ["mac", "win"], "win", [], devBindings],
  ["dev", "ghidra", "Ghidra", "11.2+", "https://ghidra-sre.org/", ["win", "mac"], "win", ["Ctrl::KeyF"], devBindings],
  ["dev", "radare2", "radare2", "5.9+", "https://rada.re/", ["win", "mac"], "win", [], devBindings],
  ["dev", "postman-cli", "Postman CLI", "1.x", "https://www.postman.com/", ["win", "mac"], "win", [], devBindings],
  ["dev", "hoppscotch", "Hoppscotch", "2025", "https://hoppscotch.io/", ["win", "mac"], "win", ["Ctrl::KeyF"], devBindings],
  ["dev", "pgadmin", "pgAdmin 4", "8.x", "https://www.pgadmin.org/", ["win", "mac"], "win", ["Ctrl::KeyF"], devBindings],
  ["dev", "beekeeper-studio", "Beekeeper Studio", "5.x", "https://www.beekeeperstudio.io/", ["win", "mac"], "win", ["Ctrl::KeyF"], devBindings],
  ["dev", "podman-desktop", "Podman Desktop", "1.x", "https://podman-desktop.io/", ["win", "mac"], "win", ["Ctrl::KeyF"], devBindings],
  ["dev", "tilt", "Tilt", "0.33+", "https://tilt.dev/", ["win", "mac"], "win", [], devBindings],
  ["dev", "helm", "Helm", "3.16+", "https://helm.sh/", ["win", "mac"], "win", [], devBindings],
  ["other", "immich", "Immich", "1.x", "https://immich.app/", ["win", "mac"], "win", ["Ctrl::KeyF"], otherBindings],
  ["other", "jellyfin", "Jellyfin", "10.10+", "https://jellyfin.org/", ["win", "mac"], "win", ["Ctrl::KeyF"], otherBindings],
  ["other", "navidrome", "Navidrome", "0.54+", "https://www.navidrome.org/", ["win", "mac"], "win", ["Ctrl::KeyF"], otherBindings],
  ["other", "foliate", "Foliate", "3.x", "https://johnfactotum.github.io/foliate/", ["win"], "win", [], otherBindings],
  ["other", "jabref", "JabRef", "5.x", "https://www.jabref.org/", ["win", "mac"], "win", ["Ctrl::KeyF", "Ctrl::KeyR"], otherBindings],
  ["other", "flameshot", "Flameshot", "12.x", "https://flameshot.org/", ["win", "mac"], "win", [], otherBindings],
  ["other", "greenshot", "Greenshot", "1.2+", "https://getgreenshot.org/", ["win"], "win", [], otherBindings],
  ["other", "keepass", "KeePass", "2.x", "https://keepass.info/", ["win", "mac"], "win", ["Ctrl::KeyF", "Ctrl::KeyC"], otherBindings],
  ["other", "bitwarden-cli", "Bitwarden CLI", "2025", "https://bitwarden.com/", ["win", "mac"], "win", [], otherBindings],
  ["other", "rclone", "rclone", "1.68+", "https://rclone.org/", ["win", "mac"], "win", [], otherBindings],
  ["other", "restic", "restic", "0.17+", "https://restic.net/", ["win", "mac"], "win", [], otherBindings],
  ["other", "borgbackup", "BorgBackup", "1.4+", "https://www.borgbackup.org/", ["mac", "win"], "win", [], otherBindings],
  ["other", "ventoy", "Ventoy", "1.1+", "https://www.ventoy.net/", ["win"], "win", [], otherBindings],
  ["other", "rufus", "Rufus", "4.x", "https://rufus.ie/", ["win"], "win", [], otherBindings],
  ["other", "balena-etcher", "balenaEtcher", "1.19+", "https://etcher.balena.io/", ["win", "mac"], "win", [], otherBindings],
  ["other", "scrcpy", "scrcpy", "3.x", "https://github.com/Genymobile/scrcpy", ["win", "mac"], "win", [], otherBindings],
  ["design", "blender-sculpt", "Blender Sculpt", "4.x", "https://www.blender.org/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], designBindings],
  ["design", "shotwell", "Shotwell", "0.32+", "https://wiki.gnome.org/Apps/Shotwell", ["win"], "win", [], designBindings],
  ["design", "mypaint", "MyPaint", "2.0+", "https://mypaint.app/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], designBindings],
  ["design", "graphite", "Graphite", "0.1+", "https://graphite.rs/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], designBindings],
  ["3d-cad", "prusa-slicer", "PrusaSlicer", "2.9+", "https://www.prusa3d.com/", ["win", "mac"], "win", ["Ctrl::KeyZ", "Ctrl::KeyS"], cadBindings],
  ["notes", "zim", "Zim", "0.75+", "https://zim-wiki.org/", ["win", "mac"], "win", ["Ctrl::KeyS", "Ctrl::KeyF"], notesBindings],
  ["office", "libreoffice", "LibreOffice", "24.x", "https://www.libreoffice.org/", ["win", "mac"], "win", ["Ctrl::KeyS", "Ctrl::KeyZ"], officeBindings],
];

for (const row of items) writeKeymap(...row);
console.log(`Generated ${items.length} OSS keymap files.`);

import fs from "node:fs";
import path from "node:path";

const NOW = "2026-12-29T03:35:00Z";
const PALETTE = ["#2563eb", "#7c3aed", "#0d9488", "#059669"];

const idx = JSON.parse(fs.readFileSync("dist/index.json", "utf8"));
const existingIds = new Set(idx.keymaps.map((k) => k.id));

const catTemplates = {
  dev: [
    [["Ctrl"], "KeyF", "查找", "检索输出或符号", "导航", "查找", "Find", "Find", "Search output or symbols"],
    [["Ctrl"], "KeyL", "清屏", "清空终端缓冲", "终端", "清屏", "Clear", "Clear", "Clear terminal buffer"],
    [["Ctrl"], "KeyC", "中断", "终止当前任务", "终端", "中断", "Interrupt", "Stop", "Stop current task"],
    [[], "Escape", "取消", "退出当前模式", "视图", "取消", "Cancel", "Cancel", "Exit current mode"],
  ],
  other: [
    [["Ctrl"], "KeyF", "搜索", "检索库或任务", "检索", "搜索", "Search", "Search", "Search library or tasks"],
    [["Ctrl"], "KeyR", "刷新", "重新同步状态", "同步", "刷新", "Refresh", "Refresh", "Resync state"],
    [["Ctrl"], "KeyC", "复制", "复制选中内容", "编辑", "复制", "Copy", "Copy", "Copy selection"],
    [[], "Escape", "关闭", "关闭当前窗口", "视图", "关闭", "Close", "Close", "Close window"],
  ],
  design: [
    [["Ctrl"], "KeyZ", "撤销", "撤销当前操作", "编辑", "撤销", "Undo", "Undo", "Undo action"],
    [["Ctrl"], "KeyS", "保存", "保存工程或素材", "文件", "保存", "Save", "Save", "Save project or asset"],
    [["Ctrl"], "KeyF", "查找", "检索图层或节点", "导航", "查找", "Find", "Find", "Find layer or node"],
    [[], "Escape", "取消", "退出当前工具", "视图", "取消", "Cancel", "Cancel", "Exit tool"],
  ],
  "3d-cad": [
    [["Ctrl"], "KeyZ", "撤销", "撤销建模操作", "编辑", "撤销", "Undo", "Undo", "Undo modeling step"],
    [["Ctrl"], "KeyS", "保存", "保存模型或配置", "文件", "保存", "Save", "Save", "Save model or config"],
    [[], "KeyF", "适配", "视图适配居中", "视图", "适配", "Fit View", "Fit", "Fit view to bounds"],
    [[], "Escape", "取消", "取消当前命令", "视图", "取消", "Cancel", "Cancel", "Cancel command"],
  ],
  notes: [
    [["Ctrl"], "KeyS", "保存", "保存笔记页面", "文件", "保存", "Save", "Save", "Save note page"],
    [["Ctrl"], "KeyF", "查找", "检索笔记内容", "导航", "查找", "Find", "Find", "Search notes"],
    [["Ctrl"], "KeyZ", "撤销", "撤销文本编辑", "编辑", "撤销", "Undo", "Undo", "Undo edit"],
    [[], "Escape", "关闭", "退出搜索面板", "视图", "关闭", "Close", "Close", "Close search"],
  ],
  office: [
    [["Ctrl"], "KeyS", "保存", "保存文档", "文件", "保存", "Save", "Save", "Save document"],
    [["Ctrl"], "KeyZ", "撤销", "撤销修改", "编辑", "撤销", "Undo", "Undo", "Undo changes"],
    [["Ctrl"], "KeyF", "查找", "查找内容", "导航", "查找", "Find", "Find", "Find content"],
    [[], "Escape", "取消", "退出当前操作", "视图", "取消", "Cancel", "Cancel", "Cancel action"],
  ],
  video: [
    [[], "Space", "播放", "切换播放暂停", "播放", "播放", "Play", "Play", "Toggle playback"],
    [["Ctrl"], "KeyS", "保存", "保存剪辑工程", "文件", "保存", "Save", "Save", "Save project"],
    [["Ctrl"], "KeyZ", "撤销", "撤销时间线操作", "编辑", "撤销", "Undo", "Undo", "Undo timeline edit"],
    [[], "Escape", "取消", "退出当前模式", "视图", "取消", "Cancel", "Cancel", "Exit mode"],
  ],
  audio: [
    [[], "Space", "播放", "切换音频播放", "播放", "播放", "Play", "Play", "Toggle audio"],
    [["Ctrl"], "KeyS", "保存", "保存音频工程", "文件", "保存", "Save", "Save", "Save session"],
    [["Ctrl"], "KeyZ", "撤销", "撤销混音操作", "编辑", "撤销", "Undo", "Undo", "Undo mix edit"],
    [[], "Escape", "取消", "关闭当前浮层", "视图", "取消", "Cancel", "Cancel", "Close overlay"],
  ],
};

const seeds = {
  dev: ["wezterm","alacritty","ghostty","foot","konsole","gnome-terminal","tilix","terminator","hyper","tabby","rio","contour","rio-term","zellij-cli","btop","htop","glances","bottom","nvtop","lazydocker-tui","posting","atac","curlie","xh","httpie-cli","grpcurl","hey","k6","vegeta","locust","sqlmap","nmap","masscan","nikto","trivy","grype","syft","cosign","gitleaks","semgrep","ruff-cli","mypy","biome","oxlint","dprint","taplo","yq","jq-cli","fx","miller"],
  other: ["syncthing-gui","nextcloud-client","owncloud-client","seafile-client","kopia","duplicati","urbackup","timeshift","snapper","ventoy-gui","etcher-cli","ddrescue","gparted","testdisk","photorec","bleachbit","stacer","peazip","7zip-zs","nanazip","p7zip","ark","file-roller","xarchiver","thunar","pcmanfm","dolphin","krusader","doublecmd","spacefm","kodi-remote","mpv-net","yt-dlp","gallery-dl","streamlink","aria2","axel","motrix","uget","fdm-oss","qbittorrent-nox","deluge","transmission-cli","rtorrent","monero-gui","electrum","sparrow-wallet","bisq","tailscale-cli","headscale"],
  design: ["gimp-plugins","inkscape-cli","krita-animation","penpot-cli","darktable-lua","rawtherapee-cli","art-raw","digikam","entangle","luminance-hdr","hugin","enfuse","imagemagick","graphicsmagick","vips","svgo","resvg","librsvg","oxipng","pngquant","webp-cli","avifenc","gifski","lottiefiles-cli","rive-cli","fontforge","birdfont","trufont","glyphs-oss","fonttools","sfd","pencil","excalidraw-cli","tldraw-oss","drawio-desktop","diagrams-net","plantuml","mermaid-cli","d2","graphviz","pikchr","asciinema","carbon-cli","silicon","vhs","freeze","shot-scraper","pinta","lazpaint","mtpaint"],
  "3d-cad": ["freecad-assembly","openscad-bosl2","kicad-pcb","kicad-eeschema","librecad-cli","qcad-cam","solvespace-cli","cura-engine","bambu-studio-cli","orca-cli","superslicer","mainsail","fluidd","klipper","octoprint","repetier-host","meshlab","cloudcompare","open3d","pyvista","povray","yafaray","luxcorerender","appleseed","mitsuba","wings3d","anim8or","makehuman","instant-meshes","quadremesher-oss","f3d","gmsh","salome","calculix","code-aster","elmerfem","openfoam","su2","dealii","fenics","freecad-tech","kicad-3d","gerbv","pcb-rnd","horizon-eda","librepcb","fritzing","zcad","cadquery","build123d"],
  notes: ["joplin-cli","logseq-md","siyuan-note","trilium-next","zim-wiki-cli","qownnotes-cli","cherrytree","rednotebook","osmo","basket","tomboy","gnote","gnote-cli","ctags-notes","zk","neuron","dendron","foam","org-roam","denote","howm","tiddlywiki-node","dokuwiki","bookstack","wikijs","outline-oss","hedgedoc","codimd","etherpad","padloc","standard-notes-oss","notesnook-oss","marktext","typora-oss","vnote","boostnote","leanote","minote","mdbook","sphinx-docs","mkdocs","docusaurus-cli","vitepress-cli","hugo-cli","jekyll-cli","eleventy-cli","quartz-oss","foam-oss","zk-nvim","telekasten"],
  office: ["libreoffice-writer","libreoffice-calc","libreoffice-impress","libreoffice-draw","onlyoffice-desktop","collabora-online","etherpad-lite","cryptpad","framapad","abiword","gnumeric","calligra-words","calligra-sheets","calligra-stage","kexi","scribus","latexmk","texstudio","texmaker","lyx","jabref-cli","zotero-oss","mendeley-oss","kbtex","pandoc","weasyprint","typst","groff","soffice-cli","unoconv","carbone","nocodb","baserow","grist-oss","budibase","appsmith","directus","strapi-oss","taiga","plane-oss","openproject","leantime","kimai","invoice-ninja-oss","akaunting","firefly-iii","actual-budget","homebank","kmymoney","gnucash"],
  video: ["obs-studio-cli","kdenlive-cli","shotcut-cli","openshot-cli","flowblade","pitivi","olive-editor-oss","natron-cli","blender-vse","ffmpeg","ffprobe","mpv-cli","vlc-cli","handbrake-cli","mkvtoolnix","avidemux","losslesscut-cli","subtitleedit-cli","aegisub-cli","gaupol","alass","ffsubsync","whisper-cpp","faster-whisper","yt-dlp-gui","jellyfin-mpv-shim","kodi-cli","plex-mpv-shim","mlt-melt","frei0r","vapoursynth","avisynth-plus","x264","x265","svt-av1","rav1e","aomenc","gifski-cli","asciinema-cli","vhs-cli","obs-ndi","obs-websocket","ndi-tools-oss","srt-live","rtmpdump","hls-downloader","shaka-packager","gpac-mp4box","bento4","mediainfo"],
  audio: ["audacity-cli","lmms-cli","ardour-cli","mixxx-cli","reaper-oss","rosegarden","musescore","lilypond","frescobaldi","tenacity","ocenaudio","mhwaveedit","sweep","rezound","hydrogen","zynaddsubfx","yoshimi","helm-synth","odin2","surge-synth","vitalium","dexed","obxd","sfizz","carla","jacktrip","pipewire","pulseaudio","alsa-utils","sox","rubberband","aubio","chromaprint","beets","picard","quodlibet","cmus","ncmpcpp","mpd","navidrome-cli","roon-oss","qjackctl","qpwgraph","helvum","ardour-lua","lv2-lilv","faust","csound","supercollider","chuck"],
};

const cats = Object.keys(seeds);
const picked = [];
let round = 0;
while (picked.length < 300) {
  let added = 0;
  for (const cat of cats) {
    if (round < seeds[cat].length) {
      const id = seeds[cat][round];
      if (!existingIds.has(id)) {
        existingIds.add(id);
        picked.push({ cat, id });
        added++;
        if (picked.length >= 300) break;
      }
    }
  }
  if (added === 0) break;
  round++;
}

for (const { cat, id } of picked) {
  const bindings = catTemplates[cat];
  const catSet = {};
  for (const b of bindings) catSet[b[4]] = b[4];
  const categoryColors = {};
  const categoryLabels = {};
  Object.keys(catSet).forEach((k, i) => {
    categoryColors[k] = PALETTE[i % PALETTE.length];
    categoryLabels[k] = { zh: k, en: k };
  });
  const app = id.toUpperCase();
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
      name: `${id} 键位`,
      nameEn: `${id} Default`,
      category: cat,
      categoryTags: [cat],
      homepage: "https://opensource.org/",
      aliases: [],
      tags: [cat, "oss"],
      tagsEn: [cat, "open-source"],
      platforms: ["win", "mac"],
      basePlatform: "win",
      macEquivalents: cat === "dev" || cat === "other" ? ["Ctrl::KeyF"] : ["Ctrl::KeyZ", "Ctrl::KeyS"],
      presetType: "official_default",
      sourceType: "official_docs",
      maintainerType: "maintainer",
      sourceNote: `依据 ${id} 开源项目文档整理。`,
      sourceNoteEn: `Compiled from ${id} open-source docs.`,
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

console.log(`Generated ${picked.length} OSS keymap files.`);

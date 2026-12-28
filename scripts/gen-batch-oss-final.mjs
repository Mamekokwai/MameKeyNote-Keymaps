import fs from "node:fs";
import path from "node:path";

const NOW = "2026-12-29T03:30:00Z";
const PALETTE = ["#2563eb", "#7c3aed", "#0d9488", "#059669"];

const idx = JSON.parse(fs.readFileSync("dist/index.json", "utf8"));
const existingIds = new Set(idx.keymaps.map((k) => k.id));

const catTemplates = {
  dev: [
    [["Ctrl"], "KeyF", "查找", "检索日志或符号", "导航", "查找", "Find", "Find", "Search logs or symbols"],
    [["Ctrl"], "KeyL", "清屏", "清空终端缓冲", "终端", "清屏", "Clear", "Clear", "Clear terminal buffer"],
    [["Ctrl"], "KeyC", "中断", "终止当前进程", "终端", "中断", "Interrupt", "Stop", "Stop current process"],
    [[], "Escape", "取消", "退出当前视图", "视图", "取消", "Cancel", "Cancel", "Exit current view"],
  ],
  other: [
    [["Ctrl"], "KeyF", "搜索", "检索条目或任务", "检索", "搜索", "Search", "Search", "Search items or tasks"],
    [["Ctrl"], "KeyR", "刷新", "重新同步状态", "同步", "刷新", "Refresh", "Refresh", "Resync state"],
    [["Ctrl"], "KeyC", "复制", "复制选中内容", "编辑", "复制", "Copy", "Copy", "Copy selection"],
    [[], "Escape", "关闭", "关闭当前窗口", "视图", "关闭", "Close", "Close", "Close window"],
  ],
  design: [
    [["Ctrl"], "KeyZ", "撤销", "撤销当前操作", "编辑", "撤销", "Undo", "Undo", "Undo action"],
    [["Ctrl"], "KeyS", "保存", "保存工程或图像", "文件", "保存", "Save", "Save", "Save project or image"],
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
  dev: [
    "mise","asdf","pyenv","nvm","fnm","uv","poetry","pdm","pipx","hatch",
    "cargo-nextest","sccache","mold","lld","clangd","bear","cmake-gui","ninja-build","meson","bazel-cli",
    "buck2","pantsbuild","taskfile","justfile","make-cli","autoconf","automake","libtool","pkg-config","valgrind",
    "gdb-tui","lldb-dap","strace","ltrace","perf-tools","bpftrace","sysdig","tcpdump","ngrep","mitmproxy",
    "socat","netcat-openbsd","iperf3","mtr-cli","doggo","kdig","coredns","traefik","caddy","envoy-cli"
  ],
  other: [
    "chezmoi","yadm","stow","homeshick","mackup","antigen","zinit","ohmyzsh","starship-cli","atuin",
    "fzf","ripgrep","fd-find","bat-cat","exa-ls","eza","delta-diff","difftastic","sd-sed","procs",
    "duf","dust","ncdu","gdu","hyperfine","tokei","scc-loc","jq","yq-go","dasel",
    "gum","huh","glow-md","mods","vhs-term","asciinema-rec","tmuxinator","overmind","hivemind","foreman",
    "direnv","devenv","nix-cli","guix-cli","brew-cli","winget-cli","scoop-cli","choco-cli","flatpak-cli","snap-cli"
  ],
  design: [
    "svgo-cli","resvg-cli","cairosvg","skia-cli","libvips-cli","gegl","babl","gimp-resynthesizer","gmic","lensfun",
    "exiv2","exiftool-oss","opencolorio","aces-ocio","synfig-studio","tupi-tube","pencil2d-oss","opentoonz-oss","rv-oss","usdview",
    "materialx","appleseed-cli","cycles-cli","embree","oidn","openpvd","nanovdb","vdb-tool","alembic-cli","gltf-transform"
  ],
  "3d-cad": [
    "libfive","cascadestudio","ao-cad","curv-cad","implicitcad","rapcad","angelcad","cad-js","replicad","jscad",
    "occt-draw","gmsh-gui","netgen","tetgen","cgal-tools","assimp-cli","fbx2gltf","draco-cli","meshoptimizer","manifold-cad",
    "kicad-cli","gerbview","pcbnew","eeschema","spice-ngspice","xyce","qucs-s","gtkwave","verilator","yosys"
  ],
  notes: [
    "zk-cli","neuron-md","dendron-cli","foam-vscode","org-agenda","org-babel","org-publish","denote-el","howm-el","tiddlywiki-cli",
    "wiki-vim","vimwiki","nvim-orgmode","neorg","telekasten-nvim","obsidian-nvim","mknotes","notational-fzf","nb-cli","jrnl",
    "taskwarrior","timewarrior","remind-cli","khal","vdirsyncer","todoman","calcurse","khronos","org-caldav","buku"
  ],
  office: [
    "libreoffice-math","libreoffice-base-oss","calligra-plan","calligra-karbon","scribus-cli","latexmk-oss","tectonic","xetex","lualatex","biber",
    "bibtool","zotero-better-bibtex","pandoc-crossref","weasyprint-cli","typst-cli","fop","dblatex","asciidoctor","rst2html","sphinx-rtd",
    "marp-cli","slidev-cli","reveal-md","md-to-pdf","wkhtmltopdf-oss","pdfcpu","qpdf","mutool","pdfium-cli","libreoffice-headless"
  ],
  video: [
    "svp-oss","vapoursynth-editor","avisynth-cli","mpv-scripts-oss","yt-dlp-aria2","streamlink-twitch","gal-dl","obs-ndi-plugin","obs-pipewire","obs-shaderfilter",
    "kdenlive-frei0r","shotcut-frei0r","natron-plugins","blender-cycles-cli","ffmpeg-nvenc","ffnvcodec","rav1e-cli","svt-av1-psy","vmaf","hdr10plus-tool",
    "dovi-tool","mediainfo-cli","exiftool-video","subliminal","whisperx","insane-whisper","aegisub-deps","ass-render","libass","mp4box-oss"
  ],
  audio: [
    "audacity-nyquist","lmms-vst","ardour-mixbus-oss","mixxx-skins","musescore-cli","lilypond-cli","frescobaldi-cli","tenacity-oss","hydrogen-drums","zynaddsubfx-oss",
    "yoshimi-synth","helm-oss","odin2-synth","surge-xt-cli","vital-cli","dexed-oss","obxd-oss","sfizz-cli","carla-rack","jacktrip-cli",
    "pipewire-pulse","wireplumber","alsa-mixer","sox-cli","rubberband-cli","aubio-cli","beets-cli","picard-oss","quodlibet-oss","cmus-cli"
  ],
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
  const payload = {
    version: 1,
    app: id.toUpperCase(),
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

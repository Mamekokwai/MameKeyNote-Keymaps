# 贡献指南 / Contributing Guide

欢迎参与共建 **MameKeyNote Keymaps**！无论你是新增一款软件的默认快捷键、修正某条键码误差，还是分享高效的社区推荐配置，都非常欢迎。

## 1. 只需改 1 个文件

- 全部源数据位于 `keymaps/<category>/<id>.json`；
- **严禁手动修改 `dist/` 目录或 `dist/index.json`**（由维护者或 CI 自动运行 `node scripts/build-index.mjs` 生成，彻底避免多人 PR 冲突）。

## 2. 目录分类约定

| 目录名 (`meta.category`) | 适用领域 |
| --- | --- |
| `video` | 视频剪辑与后期（Premiere Pro、After Effects、DaVinci Resolve、剪映等） |
| `design` | 平面设计、UI 与绘画（Photoshop、Figma、Illustrator、CSP 等） |
| `3d-cad` | 三维建模与工业 CAD（Blender、SolidWorks、Maya、C4D、AutoCAD 等） |
| `dev` | 代码编辑器与终端开发工具（VS Code、JetBrains、Neovim 等） |
| `notes` | 笔记与知识管理（Obsidian、Notion、Logseq 等） |
| `office` | 办公套件与表格（Excel、Word、WPS 等） |
| `audio` | 音频编曲与宿主（Ableton Live、FL Studio、Logic Pro 等） |
| `other` | 其他效率软件 |

文件路径必须与 `meta.category` 和 `meta.id` 一致（例如 `keymaps/video/premiere-pro-2022.json`）。

## 3. 质量与核验要求

1. **键码规范**：所有 `bindings[].code` 使用标准 W3C `KeyboardEvent.code`（如 `KeyC`、`Digit1`、`BracketLeft`、`Space`、`ArrowUp`），以 **US ANSI 键盘布局**为基准；
2. **修饰键规范**：标准修饰键仅限 `Ctrl`、`Shift`、`Alt`、`Meta`；自定义修饰键需在 `customModifiers` 声明；
3. **跨平台映射谨慎原则**：切勿假设所有 `Ctrl` 在 macOS 下都等价于 `Command`。仅将核验过的等价条目填入 `meta.macEquivalents` 白名单（如 `"Ctrl::KeyS"`）；
4. **来源与版权**：必须填写 `meta.sourceType`、`meta.sourceNote` 与 `meta.license: "CC-BY-4.0"`，不得直接整篇搬运受版权保护的厂商文档或图片；
5. **本地一键校验**（Node.js 18+）：运行 `node scripts/validate.mjs`。

## 4. 免 Git 投稿通道

直接打开本仓库的 **Issues -> New issue -> 快捷键配置投稿**，粘贴 MameKeyNote 导出的 JSON 即可。

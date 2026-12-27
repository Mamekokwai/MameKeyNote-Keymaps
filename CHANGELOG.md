# Changelog

All notable updates to the MameKeyNote community keymap library are documented here.

## [Unreleased]

- 快捷键库扩充至 100 款软件，覆盖 8 个分类。
- 为 100 款软件补齐官网链接与跨领域多分类标签。
- 文档清单同步更新，README 收录表格与当前数据保持一致。

## [1.0.0] - 2026-12-21

### Added
- Frozen Store Keymap Schema v1.0 (`schema/keymap.schema.json`) compatible with MameKeyNote runtime Keymap v1.
- Automated validation (`scripts/validate.mjs`) and index builder (`scripts/build-index.mjs`).
- Initial 5 verified default keymap presets:
  - Premiere Pro 2022 (`keymaps/video/premiere-pro-2022.json`)
  - Adobe Photoshop 2024 (`keymaps/design/photoshop.json`)
  - Blender 4.x (`keymaps/3d-cad/blender-4.json`)
  - Visual Studio Code (`keymaps/dev/vscode.json`)
  - Obsidian (`keymaps/notes/obsidian.json`)

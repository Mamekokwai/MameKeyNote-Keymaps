# MameKeyNote Store Keymap Schema v1.0

所有键位文件遵循 [`keymap.schema.json`](./keymap.schema.json)。

## 设计原则

1. **零转换复用运行时引擎**：正文直接采用 MameKeyNote 运行时 `Keymap`（`version: 1`），可零改造直接交给 `parseKeymapJson`、`StackedKeymapView` 与练习引擎消费；导入本地时自动剥离顶层 `meta`，保持本地 JSON 纯净。
2. **标准物理键码**：`bindings[].code` 统一使用 W3C `KeyboardEvent.code`，以 US ANSI 键盘布局为基准。
3. **白名单跨平台映射**：仅 `meta.macEquivalents` 中明确列出的含 `Ctrl` 绑定会在 macOS 视图下映射为 `Meta/Cmd`，未列入的组合保留原样。

## 顶层字段

- `version`：固定为 `1`
- `app`：导入本地后的默认软件名
- `layout`：基准配列 ID（默认 `"ansi-87"`）
- `customModifiers`（可选）：自定义修饰键数组
- `categoryColors`（可选）：分类名到 `#rrggbb` 映射
- `bindings`：非空数组，每项含 `mods`、`code`、`action`、`note`、`category`
- `meta`：商店元数据（`schemaVersion: "1.0"`、`id`、`appId`、`appVersion`、`name`、`nameEn`、`category`、`aliases`、`tags`、`platforms`、`basePlatform`、`macEquivalents`、`presetType`、`sourceType`、`maintainerType`、`sourceNote`、`author`、`revision`、`updatedAt`、`license: "CC-BY-4.0"`）

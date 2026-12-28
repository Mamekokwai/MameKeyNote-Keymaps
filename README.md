# MameKeyNote Keymaps — 开放快捷键知识库

> **Help build the world's shortcut knowledge library. Everyone is welcome to contribute!**
>
> 这是一个开放、共享、持续成长的公共快捷键知识库，为 [MameKeyNote](https://github.com/Mamekokwai/MameKeyNote)（桌面端 / 网页端 / Obsidian 插件）提供开箱即用的软件快捷键配置。欢迎任何人通过 Pull Request 提交、修正和完善快捷键配置！

## 已收录软件与分类

<!-- KEYMAPS_TABLE_START -->
目前已收录 **1371 款**软件快捷键配置，覆盖 **8 个分类**（点击分类链接查看对应清单，由 `node scripts/build-index.mjs` 自动同步）：

| 分类 | 标识 | 数量 | 详情清单 |
| --- | --- | ---: | --- |
| 视频剪辑与后期 | `video` | 160 款 | [查看清单](docs/keymaps/video.md) |
| 平面设计、UI 与绘画 | `design` | 172 款 | [查看清单](docs/keymaps/design.md) |
| 三维建模与工业 CAD | `3d-cad` | 168 款 | [查看清单](docs/keymaps/3d-cad.md) |
| 代码编辑器与终端开发工具 | `dev` | 198 款 | [查看清单](docs/keymaps/dev.md) |
| 笔记与知识管理 | `notes` | 161 款 | [查看清单](docs/keymaps/notes.md) |
| 办公套件与表格 | `office` | 155 款 | [查看清单](docs/keymaps/office.md) |
| 音频编曲与宿主 | `audio` | 158 款 | [查看清单](docs/keymaps/audio.md) |
| 其他效率软件 | `other` | 199 款 | [查看清单](docs/keymaps/other.md) |
<!-- KEYMAPS_TABLE_END -->

> 仅上架经过实际核对与自动化校验的快捷键库，不放置未核验的占位空文件。

## 数据分发源

在 MameKeyNote 客户端打开 **「快捷键商店 / Store」** 即可在线浏览、预览键盘图、进入肌肉记忆练习或一键智能导入。客户端按以下优先级自动降级：

1. **国内首选镜像**：`https://mamekeynote.nywerya.xyz/keymaps/index.json`
2. **海外 CDN 备用**：`https://cdn.jsdelivr.net/gh/Mamekokwai/MameKeyNote-Keymaps@main/dist/index.json`
3. **GitHub Raw 兜底**：`https://raw.githubusercontent.com/Mamekokwai/MameKeyNote-Keymaps/main/dist/index.json`

## 30 秒提交 PR（欢迎共建！）

你**不需要**编写代码、**不需要**修改 `dist/index.json`，只需提交 **1 个 JSON 文件**：

1. 在 MameKeyNote 中整理并导出软件快捷键 JSON；
2. 按 [`schema/README.md`](./schema/README.md) 补充顶层 `meta` 信息；
3. 将文件放到 `keymaps/<category>/<id>.json` 并发起 Pull Request（详见 [`CONTRIBUTING.md`](./CONTRIBUTING.md)）；
4. 不会用 Git？直接填写 [快捷键配置投稿 Issue](../../issues/new?template=submit.yml) 粘贴 JSON 即可！

## 数据来源与许可证

- 本仓库整体采用 **[CC BY 4.0](./LICENSE)** 许可协议。
- 贡献者须确认有权提交相关整理内容，请勿直接整篇复制受版权保护的厂商文档原文或图片素材。

## 贡献者名单

- [@Mamekokwai](https://github.com/Mamekokwai) — 项目发起人 & 首批基础键位整理

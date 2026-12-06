# Reelio 用户 Wiki

Reelio 的独立使用指南，使用 VitePress 发布。

## 编辑与预览

文章在 `docs/`，页面引用的部署配置在 `docs/snippets/`。安装 Node.js 22 后运行以下命令。

```bash
npm ci
npm run dev
```

运行 `npm run build` 生成静态网站。推送到 `main` 后，GitHub Actions 构建并发布到 GitHub Pages。

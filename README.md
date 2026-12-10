# 个人知识库

本站使用 [VitePress](https://vitepress.dev/) 构建，当前部署在腾讯云 EdgeOne Pages。官网为 [www.xurongze.cn](https://www.xurongze.cn/)。

## 本地开发

```bash
yarn install
yarn dev
```

修改首页标题、简介和分类卡片，请编辑 [docs/index.md](docs/index.md)。顶部导航、站点 Logo 和页脚在 [docs/.vitepress/config.mts](docs/.vitepress/config.mts) 中配置。

如需检查生产构建，在项目根目录运行以下命令。构建产物位于 `docs/.vitepress/dist`，预览地址为 <http://localhost:8082>。

```bash
yarn build
yarn preview
```

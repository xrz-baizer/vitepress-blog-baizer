# Blog 自动部署 V2

发布流程为 **Mac 本地写作 → `Publish-Blog` → GitHub `production` → 腾讯云 EdgeOne Makers 自动构建和发布**。

## 域名无需 ICP 备案

**创建 EdgeOne Makers 项目时，加速区域选择「全球可用区（不含中国大陆）」，绑定自定义域名无需办理中国大陆 ICP 备案。** 这个选项使用中国大陆以外的加速节点。加速区域包含中国大陆时，腾讯云要求绑定的自定义域名已完成 ICP 备案。

正式分享时使用绑定的自定义域名。腾讯云说明，选用该区域后，在中国大陆直接打开 Makers 默认项目域名可能收到 `401`。绑定自定义域名后，可以用大陆网络实测网站的访问情况。

参考 [腾讯云 Makers 加速区域与域名说明](https://cloud.tencent.com/document/product/1552/127403) 和 [默认域名访问规则](https://cloud.tencent.com/document/product/1552/127391)。

## EdgeOne Makers 构建设置

在腾讯云 EdgeOne Makers 中选择 **创建项目 → 导入 Git 仓库**，授权并选择 `xrz-baizer/vitepress-blog-baizer`。按下表填写并开始部署，生产环境开启自动部署。

| 字段 | 设置 |
| --- | --- |
| 加速区域 | `全球可用区（不含中国大陆）` |
| 生产分支 | `production` |
| 框架预设 | `Vite` |
| 根目录 | `./` |
| 输出目录 | `docs/.vitepress/dist` |
| 构建命令 | `yarn build` |
| 安装命令 | `yarn install --frozen-lockfile` |
| 环境变量 | 留空 |

构建产物部署在域名根路径，VitePress 的 `base` 使用默认值 `/`。

参考 [腾讯云 Makers 导入 Git 仓库](https://cloud.tencent.com/document/product/1552/127369) 和 [构建指南](https://cloud.tencent.com/document/product/1552/127392)。

## 绑定自己的域名

1. 在 Makers 项目的 **域名管理** 中添加自定义域名，关联到 **生产环境**。
2. 按控制台提示验证域名归属，在域名的 DNS 管理页添加 CNAME，记录值填写 Makers 为这个域名分配的地址。
3. 在 Makers 配置 HTTPS 证书。域名生效后，用 `https://` 打开首页和至少一篇文章。如果正式域名有变化，把 VitePress 配置里的 `sitemap.hostname` 更新为新的正式地址。

参考 [腾讯云 Makers 自定义域名](https://cloud.tencent.com/document/product/1552/127404)。

## 日常发布

1. 在 Mac 的 iCloud Drive `KnowledgeRepository` 中编辑 Markdown 和图片。
2. 在终端运行 `Publish-Blog "更新博客文章"`。省略提交说明时，脚本使用 `auto commit`。
3. 发布脚本把 `00-TechnicalFile`、`01-Essay`、`02-Other` 和 `Image` 同步到 Blog 项目的 `docs/`，提交改动并推送到 GitHub 的 `production` 分支。同步采用镜像方式，源目录中删除的文件也会从博客副本中删除。
4. 等云端构建成功，再打开生产网址确认首页、文章和图片都能加载。

```zsh
alias Publish-Blog="/Users/Work/Blog/auto-deploy/deploy.sh"
Publish-Blog "更新博客文章"
```

本地发布脚本负责同步、提交和推送。Markdown 转 HTML 和静态站点发布由 Makers 完成。旧服务器的发布脚本保存在 Blog 项目的 `auto-deploy/deploy-legacy.sh`。

## 构建与排查

- `yarn install --frozen-lockfile` 按 `yarn.lock` 安装依赖。调整依赖时，同时提交 `package.json` 和更新后的 `yarn.lock`。
- `yarn build` 执行 `vitepress build docs`，首页产物为 `docs/.vitepress/dist/index.html`。
- 如果云端日志出现 `Could not resolve`，检查 Markdown 中的图片引用和 Git 里的实际文件名是否连大小写都一致，例如 `.png` 和 `.PNG`。在 iCloud 源目录修正后再运行发布脚本。
- 如果推送后没有看到新内容，先确认 GitHub 的 `production` 已收到新提交，再到 Makers 的 **构建部署** 查看该提交的日志。

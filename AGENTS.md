# Denis Wen 博客协作指南

适用于整个仓库。这里是 Python 生成的三语静态站，浏览器直接加载原生 ES Modules。先阅读相关页面的模板、入口和样式，再做局部修改。目录、构建或发布方式有变化时，手动更新本文件与 [README](README.md)。

## 正式发布走 Cloudflare Pages

**[deniswen.com](https://deniswen.com/) 由 Cloudflare Pages 项目 `denis-wen-blog` 托管。** GitHub 仓库 `biubiuqiu/biubiuqiu.github.io` 是源码仓库。推送或合并到 `main` 后，Cloudflare 通过 GitHub 集成自动拉取该提交，在仓库根目录执行以下命令。

```sh
python3 -m pip install -r requirements.txt && npm ci && npm run build && python3 scripts/build_pages.py
```

- **生产环境**使用 `SITE_BASE_URL=https://deniswen.com/`。Cloudflare 只发布 `dist/` 中的文件。新增公开资源时确认 [打包脚本](scripts/build_pages.py) 会将其复制到 `dist/`。
- **预览环境**由其他分支的推送触发。预览地址可用不代表正式域名已更新。
- **上线验收**在 Cloudflare 的 Workers & Pages → `denis-wen-blog` → Deployments 中核对 Production 部署的提交 SHA 和成功状态，再访问正式域名验证改动。若 GitHub 提交成功但站点未更新，先看该次 Cloudflare 构建日志。
- **GitHub Pages** 仅保留 [旧站地址](https://biubiuqiu.github.io/)。它的发布状态不影响 `deniswen.com`。正常发布无需手动上传 `dist/`、运行 Wrangler 或另配 GitHub Actions。

## 从哪里改

| 需求 | 模板和数据 | 前端入口或实现 |
| --- | --- | --- |
| 首页 | `src/home/page.html` 按顺序引入同目录下各章节，文案在 `src/locales.json` | `static/home/index.js`，首屏在 `opening.js`，F1 在 `race.js` 和 `race.css` |
| 图库 | `src/album.html`、`src/albums.json`、`src/photos.json` 和 `scripts/albums.py` | `static/gallery/index.js`、`static/gallery/album.css` |
| 文章列表 | `src/writing/page.html`、`filters.html` 和 `src/posts.json` | `static/writing/archive.js`、`select.js`、`archive-motion.js` |
| 文章详情 | `src/writing/article.html`、`src/posts/` 和 `scripts/writing.py` | `static/writing/article.js`、`clipboard.js` |
| 跨页功能 | 首屏主题初始化在 `src/theme-init.js`，文章界面翻译在 `src/writing/ui.json` | `static/shared/site.js` 装配主题、导航、搜索和看图。文章间共享逻辑在 `static/writing/common.js` |

- 在 `scripts/frontend.py` 维护页面入口、CSS 加载顺序和文章 Demo 映射。首页章节用独占一行的 `<!-- include: name -->` 插入，文件放在 `src/home/name.html`。仅首页布局展开这些标记。
- 页面功能放回对应目录。跨页面复用时再提取到 `static/shared/`，通过显式导入共享，避免在 window 上挂状态。保留原生多页面架构，新增依赖时说明用途和成本。
- 优先复用共享样式和变量。滚动进度计算由 `static/shared/motion.js` 负责，各页定义自己的动画。保留自然滚动、减少动态效果偏好、键盘操作和静态内容可读性。横向浏览要兼容触控板和触屏。
- 保留现有路由、主题、分享元数据、原始照片和素材出处。不要用缩略图覆盖原图或跳过 `scripts/image-quality-manifest.json` 校验。图片尺寸清单 `src/photo-dimensions.json` 供 PhotoSwipe 在运行时读取。
- 只使用公开的个人内容，保留 Denis 的署名。勿加入公司信息、密钥、内部链接、未经证实的个人经历或项目数据。

## 内容与生成边界

- 中文、英文、日文分别从 `/`、`/en/`、`/ja/` 进入。文章使用同一 slug，在 `src/posts/`、`src/posts/en/`、`src/posts/ja/` 写对应 HTML。中文元数据在 `src/posts.json`，另两种语言各有 `metadata.json`。
- Demo 中文源文件放在 `static/demos/`，翻译维护在 `src/demo-messages.json`。构建会生成 `static/demos/en/` 和 `static/demos/ja/`，不要直接改译本。
- 修改源文件后重新生成页面。Cloudflare 会自行构建正式站。为兼容从仓库根目录发布的旧站，仍需提交有变化的 HTML、Atom、站点地图和 `pagefind/`。不要手改生成物或提交 `dist/`、`node_modules/`。

## 验证与交付

首次安装和部署说明见 [README](README.md)。在仓库根目录运行：

```sh
npm run build
python3 scripts/build_pages.py
python3 scripts/check_site.py
python3 -m http.server 8000 --directory dist
```

- 从本地 HTTP 地址检查页面。涉及共享功能时，覆盖三种语言、桌面与手机、浅色与深色，检查控制台和失败请求。按改动验证导航、搜索、筛选后返回、阅读进度、复制、看图、轮播或对应 Demo。静态路径检查无法替代交互验证。
- 提交前看 `git status --short` 和 `git diff --cached --check`，保留他人未提交的工作。推送到 `main` 会触发正式部署，按用户授权执行。交付时区分本地验证、提交和实际上线状态。

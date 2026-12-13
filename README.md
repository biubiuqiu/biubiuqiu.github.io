# Denis Wen · 个人博客

[中文](https://deniswen.com/) · [English](https://deniswen.com/en/) · [日本語](https://deniswen.com/ja/)

个人技术写作、Lester 开源项目、山野摄影和兴趣收藏。Python 生成静态 HTML，浏览器直接加载 CSS 和原生 JavaScript 模块。Node 仅用于构建 Pagefind 搜索索引。

## 本地运行

准备 Python 3、Node.js 和 npm。在仓库根目录运行以下命令。

```sh
python3 -m pip install -r requirements.txt
npm ci
npm run build
python3 scripts/build_pages.py
python3 scripts/check_site.py
python3 -m http.server 8000 --directory dist
```

打开 <http://localhost:8000/>。只修改模板时可以用 `python3 scripts/build.py` 快速生成页面，再从仓库根目录启动 HTTP 服务。这个命令不更新搜索索引或 `dist/`。

## 目录导航

| 页面 | 从这里改结构 | 从这里看交互 |
| --- | --- | --- |
| 首页 | [首页布局与各章节](src/home/) | [首屏、项目、兴趣和轮播](static/home/) |
| 图库 | [相册模板](src/album.html) | [分类与布局](static/gallery/) |
| 文章列表 | [目录模板](src/writing/page.html) | [筛选、搜索与返回定位](static/writing/archive.js) |
| 文章详情 | [正文模板](src/writing/article.html) | [阅读与目录](static/writing/article.js)、[互动示例](static/demos/) |

[共享模块](static/shared/) 包含主题、导航、全站搜索、图片查看器和滚动动画。各页面的脚本入口和样式顺序在 [frontend.py](scripts/frontend.py) 注册。更详细的修改与验证约定见 [AGENTS.md](AGENTS.md)。

## 更新内容

- 首页文案和各语言通用文本在 [locales.json](src/locales.json)，文章界面在 [writing/ui.json](src/writing/ui.json)。三语页面共享模板，根地址默认中文。
- 在 [posts.json](src/posts.json) 定义文章 slug、日期、分类、标签和封面。`cover` 用于列表与推荐，`banner`、`banner_alt`、`banner_position` 控制正文头图。三语正文均在 [posts/](src/posts/) 下，英文和日文的标题、摘要、标签等写入对应子目录的 `metadata.json`。
- 代码示例使用 `<pre><code class="language-python">…</code></pre>`，由 Pygments 在构建时高亮。互动示例的译文来自 [demo-messages.json](src/demo-messages.json)。
- 徒步照片与图注见 [photos.json](src/photos.json)，图库分组见 [albums.json](src/albums.json)。保持原图和尺寸清单同步。兴趣素材的来源见 [SOURCES.md](assets/interests/SOURCES.md)。
- 本地托管 [PhotoSwipe、Embla 和 Pagefind 的许可及相关文件](vendor/) 与 [Phosphor 图标](assets/icons/)。站点支持浅色、深色和跟随系统，偏好保存在浏览器中。

## 正式发布 · Cloudflare Pages

**正式站 <https://deniswen.com/> 由 Cloudflare Pages 托管。** 项目 `denis-wen-blog` 通过 GitHub 集成监听 `biubiuqiu/biubiuqiu.github.io`。推送或合并到 `main` 后，Cloudflare 在仓库根目录自动构建并发布 `dist/`。其他分支仅生成预览部署。

```sh
python3 -m pip install -r requirements.txt && npm ci && npm run build && python3 scripts/build_pages.py
```

`SITE_BASE_URL` 默认为 `https://deniswen.com/`，用于 canonical、hreflang、Open Graph、站点地图和订阅链接。[build_pages.py](scripts/build_pages.py) 只打包公开资源，包括查看器读取的 `src/photo-dimensions.json`。

发布后在 Cloudflare 的 Workers & Pages → `denis-wen-blog` → Deployments 中确认 Production 对应的提交 SHA 和部署状态，再打开正式域名检查页面。

### 旧地址兼容

[GitHub Pages](https://biubiuqiu.github.io/) 独立从 `main` 根目录发布，`.nojekyll` 跳过 Jekyll。为保持旧地址可用，提交源文件时一并提交对应的生成页面和内容更新后的索引。正式站不依赖 GitHub Pages 的构建结果。

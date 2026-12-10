# Denis Wen · 个人主页

全景雪山封面、白底与陶红点缀、杂志式双栏排版的响应式个人主页，围绕 Lester、AI Agent、高原徒步、电影、游戏和 F1。支持中文、英文、日文，以及浅色、深色和跟随系统三种外观。正文和语言切换无需 JavaScript；手动主题切换使用小型脚本。

| 语言 | 地址 |
| --- | --- |
| 中文 | <https://deniswen.com/> |
| English | <https://deniswen.com/en/> |
| 日本語 | <https://deniswen.com/ja/> |

每个版本都有对应的 HTML 语言标记、页面标题、简介、canonical、hreflang 和社交分享信息。页头的原生 HTML 菜单提供语言切换；根地址默认中文，不强制重定向访客。

## 修改内容

- `src/locales.json`：三种语言的文案，使用统一的翻译字段。
- `src/template.html`：共享页面结构。
- 文章原文在 `src/posts/`，英文和日文译稿分别在 `src/posts/en/` 与 `src/posts/ja/`。同一篇文章使用同一个文件名，各语言的标题、摘要和标签写入对应的 `metadata.json`。构建时会同时生成三套文章目录、正文和 Atom 订阅源。
- `styles.css`：白底/陶红浅色主题与炭黑深色主题，以及响应式排版。
- `theme.js`：外观菜单、系统外观变化与跨标签页同步。
- `src/theme-init.js`：首屏渲染前恢复主题，避免跨语言导航时闪烁。
- `scripts/build.py`：生成静态页面并检查翻译字段，使用 Pygments 在构建时渲染代码高亮。文章原文沿用 HTML，代码示例可使用 <code>&lt;pre&gt;&lt;code class="language-python"&gt;…&lt;/code&gt;&lt;/pre&gt;</code> 标明语言。
- `index.html`、`en/index.html`、`ja/index.html`、`sitemap.xml`：生成后的发布文件。
- `favicon.svg`：标签页图标。

修改模板或翻译后，在仓库根目录运行：

```bash
python3 -m pip install -r requirements.txt
python3 scripts/build.py
```

将源文件和生成的 HTML 一起提交到 `main`，GitHub Pages 会自动发布。

## 本地预览

在仓库根目录运行 `python3 -m http.server 8000`，然后访问 <http://localhost:8000>。

## 发布配置

GitHub Pages 使用 **Deploy from a branch → main → /(root)**；`.nojekyll` 跳过 Jekyll 处理。

本仓库仅包含个人公开内容，不包含任职经历、内部项目、密码、邮箱或第三方统计脚本。网站展示的 HTML/CSS 可由访客查看。仓库是否私有与已发布网站是否公开是不同的设置；GitHub Free 的 Pages 需要公开仓库。

官方说明：<https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site>

如更换账号或自定义域名，同步更新 `scripts/build.py` 的 `BASE_URL`、模板中的 GitHub 链接，再重新生成页面。

## 外观行为

未保存外观偏好时默认显示浅色主题。点击页头半圆图标，选择「跟随系统」「浅色」「深色」。选择保存在 localStorage（`denis-theme`），刷新和切换语言后保留。跟随系统时响应系统外观变化；标签页间同步选择。存储不可用时仍可切换当前页面。禁用 JavaScript 时隐藏手动外观菜单，使用默认浅色配色，正文和语言导航照常可用。

无衬线字体使用系统字库，不同设备的中文字形可能略有差异。不加载第三方字体或统计脚本。


## 内容结构

- 简介与兴趣导航。
- Lester：目前正在做的项目，保留简短介绍与源码链接。
- AI Agent：产品体验与设计问题。
- 高原徒步：梅里北坡、虎跳峡、阿布吉措、哈巴西坡、麦理浩径。
- F1：红牛车队与 Max Verstappen。

三种语言共享模板与字号体系，兴趣段落使用自然换行，不包含虚构文章或游记链接。

## 阅读与图标

五个兴趣章节使用原生 HTML details，全部带 open 属性，进入页面时完整展开，可以自然向下滚动阅读；也可手动收起。关闭 JavaScript 时正文、章节开合和语言导航仍然可用。

图标使用 Phosphor Icons；本地 SVG 及 MIT 许可位于 assets/icons/，无需外部字体或图标服务。

## 徒步相册

8 张真实旅行照片保存在 assets/hiking/，WebP 版本按原比例展示，不添加未经确认的地名。src/photos.json 维护三语言图注与图片尺寸。图片懒加载；点击打开原生 dialog，Escape 或关闭按钮退出。不支持 dialog 时保留图片链接。

## 电影与游戏

电影章节使用 AI 生成的空影院氛围图，不代表个人实拍。游戏章节包含《荒野大镖客》、GTA V、GTA VI 与《最后生还者》，每张游戏图附官方来源链接，素材出处记录在 assets/interests/SOURCES.md。GTA VI 以关注中的作品介绍，不表述个人通关经历或发售日期。

## 图片查看器

徒步、电影和游戏配图均可点击查看；同一章节内分组浏览。全屏暗底按原比例适配屏幕，提供前后切换、张数、方向键、手机单指横滑、Escape/按钮/空白关闭与图片单独打开。打开时锁定背景，关闭后恢复滚动位置和焦点；加载失败有提示。不支持 dialog 或关闭 JavaScript 时保留标准图片链接。

## Horizon Journal 布局

首页使用真实徒步照片全景封面。正文为简介/Lester 与徒步的双栏，接电影/游戏、AI Agent/F1 两组开放内容，手机上自然变为单栏。所有内容默认可读；八张徒步照片通过主图和七张缩略图保留。五张游戏官方封面均可放大，分别包含《最后生还者》1 和 2。现有主题选择继续保留，默认白底，支持深色与跟随系统。

## 首页与文章头图

首页三种语言统一使用相册中的日照金山照片 `assets/hiking/full/img_1931.jpg`，直接加载 1536px 大图，并按桌面和手机分别设置裁切位置。

文章参考 Hexo Fluid / Butterfly 的头图结构：顶部通栏照片约占半屏，叠加文章标题、作者、日期、字数、阅读时长和标签；下方进入左侧固定目录与正文阅读卡片。手机目录可折叠。原有目录定位、阅读进度、继续阅读、代码复制和主题切换继续使用。

`src/posts.json` 的 `cover` 用于归档及相关文章卡片；`banner`、`banner_alt` 和 `banner_position` 分别控制文章顶部照片、说明与裁切。未配置 `banner` 时回退到 `cover`。修改后运行 `python3 scripts/build.py`，一起提交源文件和生成页面。

## UI/UX 2.0

- `design.css`：共享配色、排版、间距、组件状态、玻璃材质和动画规范。原有液态玻璃光学采样在摄影封面上保留，停靠后使用实色与背景混合。
- `ui-home.css`、`src/project.html`：摄影封面入场、Lester 架构与功能区、F1/电影/游戏横向浏览。
- `ui.js`：停靠导航、分类选择、全站搜索、详情弹窗、共享封面过渡。
- `photo-gallery.js`：按需加载 PhotoSwipe，使用原图尺寸清单。旧版静态图片链接仍可直接打开。
- `vendor/`：本地托管 PhotoSwipe 5.4.4（MIT）、Embla Carousel 8.6.0（MIT），Pagefind 1.6.0（MIT）许可随代码一同保留。
- `pagefind/`：静态生成后的三语言搜索索引。网站无运行时 Node 或后端服务；Node 仅用于构建索引。

修改内容后执行 `npm ci && npm run build`，提交 HTML、源码及更新后的 `pagefind/`。仅运行 Python 生成器时不会更新全文搜索索引。无需将博客迁移到 React。

## Cloudflare Pages

构建环境使用以下设置，静态文件发布到 `dist/`：

- Production branch: `main`
- Build command: `python3 -m pip install -r requirements.txt && npm ci && npm run build && python3 scripts/build_pages.py`
- Build output directory: `dist`
- Environment variable: `SITE_BASE_URL=https://deniswen.com/`

`SITE_BASE_URL` 控制生成的 canonical、hreflang、Open Graph、站点地图和订阅链接。
默认使用正式域名 `https://deniswen.com/`。原 GitHub Pages 地址仍可访问。构建脚本仅打包网站所需的资源，包括
PhotoSwipe 运行时使用的 `src/photo-dimensions.json`。


首次生产部署已使用 Direct Upload。Cloudflare 的 GitHub 安装授权尚需完成；
在 Git 自动构建启用前，推送源码后需重新执行上述构建并部署生成的 `dist/`。
可使用已获 Pages Write 授权的 Wrangler：

```sh
npx wrangler pages deploy dist --project-name denis-wen-blog --branch main
```

"""Page assets in cascade order. Each entry owns its ES module imports."""
from pathlib import Path
import re
from textwrap import indent

ROOT = Path(__file__).resolve().parents[1]
SHARED = "shared/design.css"
MOTION = "shared/motion.css"
WRITING = ("writing/writing.css", "shared/liquid-nav.css")
PAGES = {
    "home": ("home/index.js", (*WRITING, "home/home.css", SHARED, "home/ui-home.css", MOTION, "home/motion.css", "home/race.css")),
    "gallery": ("gallery/index.js", ("shared/liquid-nav.css", "gallery/album.css", SHARED, MOTION)),
    "archive": ("writing/archive.js", (*WRITING, SHARED, "writing/archive-filter.css", MOTION)),
    "article": ("writing/article.js", (*WRITING, SHARED)),
}

DEMOS = {
    "agent-context-management": ("context-demos",),
    "agent-tool-design": ("context-demos", "tool-demos", "parameter-demos"),
    "agent-sandbox-workspace": ("context-demos", "sandbox-demos"),
    "agent-sandbox-economics": ("sandbox-capacity",),
}


def page_assets(page, language, slug=None):
    entry, styles = PAGES[page]
    demos = DEMOS.get(slug, ())
    tags = []
    for css in ("shared/styles.css", *styles, *(f"demos/{name}.css" for name in demos)):
        tags.append(f'<link rel="stylesheet" href="/static/{css}">')
    if page == "home":
        tags.append('<script defer src="/vendor/embla/embla-carousel.umd.js"></script>')
    tags.append(f'<script type="module" src="/static/{entry}"></script>')
    locale = "" if language == "zh-CN" else language + "/"
    for name in demos:
        tags.append(f'<script defer src="/static/demos/{locale}{name}.js"></script>')
    return "\n".join(tags)


def home_template():
    """Only the layout includes partials. Expand before validating locale keys."""
    folder = ROOT / "src/home"
    layout = (folder / "page.html").read_text(encoding="utf-8")

    def include(match):
        part = folder / (match["name"] + ".html")
        return indent(part.read_text(encoding="utf-8").rstrip(), match["space"])

    return re.sub(r"^(?P<space> *)<!-- include: (?P<name>[a-z-]+) -->$", include, layout, flags=re.M)

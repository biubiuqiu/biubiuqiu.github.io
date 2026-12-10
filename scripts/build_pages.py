"""Package the generated blog for Cloudflare Pages without publishing source files."""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
PUBLIC_DIRS = ("assets", "en", "ja", "gallery", "writing", "pagefind", "vendor")
PUBLIC_FILES = ("index.html", "atom.xml", "sitemap.xml", "favicon.svg", "favicon.ico")


def package():
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir()
    for directory in PUBLIC_DIRS:
        shutil.copytree(ROOT / directory, DIST / directory)
    for name in PUBLIC_FILES:
        shutil.copy2(ROOT / name, DIST / name)
    for pattern in ("*.css", "*.js"):
        for asset in ROOT.glob(pattern):
            shutil.copy2(asset, DIST / asset.name)

    # PhotoSwipe loads the image dimensions lazily from this public JSON file.
    (DIST / "src").mkdir()
    shutil.copy2(ROOT / "src/photo-dimensions.json", DIST / "src/photo-dimensions.json")

    # Pages treats a site without a 404 document as a single-page application.
    (DIST / "404.html").write_text(
        '<!doctype html><html lang="en"><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
        '<title>404 — Denis Wen</title><style>body{font:1rem/1.7 system-ui;'
        'margin:4rem auto;padding:1.5rem;max-width:36rem}a{color:inherit}</style>'
        '<h1>404</h1><p>Page not found · 页面不存在 · ページが見つかりません。</p>'
        '<p><a href="/">中文首页</a> / <a href="/en/">Home</a> / '
        '<a href="/ja/">ホーム</a></p></html>',
        encoding="utf-8",
    )


if __name__ == "__main__":
    package()

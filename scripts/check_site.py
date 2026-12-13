"""Check the packaged site without a server or browser dependencies."""
from html.parser import HTMLParser
import re
from urllib.parse import unquote, urljoin, urlsplit

from build import LANGUAGES
from build_pages import DIST

# The site uses relative ES imports and absolute runtime resource URLs.
JS_URL = re.compile(r"""\b(?:import\s+(?:[^;'"]*?\s+from\s+)?|(?:import|fetch)\s*\(\s*)['"]([^'"]+)['"]""")
CSS_URL = re.compile(r"""url\(\s*['"]?([^'")]+)""")


def check_url(source, ref):
    url = urlsplit(urljoin("/" + source.relative_to(DIST).as_posix(), ref))
    if url.scheme or url.netloc or not url.path:
        return
    target = DIST / unquote(url.path).lstrip("/")
    if target.is_dir():
        target /= "index.html"
    if not target.is_file():
        raise ValueError(f"{source.relative_to(DIST)} references missing {ref}")


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.entries = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_comment(self, comment):
        if comment.strip().startswith("include:"):
            raise ValueError(f"Unresolved include in {self.path}: {comment}")

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        for key in ("src", "href", "poster"):
            if attributes.get(key):
                check_url(self.path, attributes[key])
        for item in attributes.get("srcset", "").split(","):
            if item.strip():
                check_url(self.path, item.split()[0])
        if tag == "script" and attributes.get("type") == "module":
            self.entries.append(attributes.get("src"))


def check():
    routes = None
    for locale in LANGUAGES.values():
        root = DIST / locale["path"]
        articles = set((root / "writing").glob("*/index.html"))
        current = {p.parent.name for p in articles}
        if not current or (routes is not None and current != routes):
            raise ValueError(f"Article routes differ in {root}: {current}")
        routes = current
        pages = {root / "index.html", root / "gallery/index.html", root / "writing/index.html"}
        for page in articles | pages:
            entries = Page(page).entries
            if len(entries) != 1 or not entries[0]:
                raise ValueError(f"Expected one module entry for {page}")
    for extension, pattern in [("js", JS_URL), ("css", CSS_URL)]:
        for path in (DIST / "static").rglob("*." + extension):
            for ref in pattern.findall(path.read_text(encoding="utf-8")):
                check_url(path, ref)
    print(f"Checked {len(LANGUAGES)} languages, {len(routes)} articles per language and local assets.")


if __name__ == "__main__":
    check()

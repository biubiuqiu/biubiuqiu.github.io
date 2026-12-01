"""Render authored pre/code pairs. Live demo panes own their output separately."""
import html
import re
from functools import lru_cache

from pygments.lexers import get_lexer_by_name
from pygments.token import Comment, Keyword, Name, Number, String
from pygments.util import ClassNotFound

BLOCK = re.compile(r'<pre><code(?: class="language-([\w+-]+)")?>(.*?)</code></pre>', re.S)
LABELS = {
    "zh-CN": {"text": "纯文本", "pseudocode": "伪代码", "output": "输出示例"},
    "en": {"text": "Plain text", "pseudocode": "Pseudocode", "output": "Sample output"},
    "ja": {"text": "プレーンテキスト", "pseudocode": "擬似コード", "output": "出力例"},
}
NAMES = {"python": "Python", "bash": "Shell", "java": "Java", "json": "JSON"}
COLORS = {Comment: "comment", Keyword: "keyword", String: "string", Number: "number",
          Name.Tag: "key", Name.Attribute: "key", Name.Function: "function",
          Name.Builtin: "function", Name.Class: "type", Name.Decorator: "type"}


@lru_cache
def lexer_for(language):
    try:
        return get_lexer_by_name(language)
    except ClassNotFound:
        return None


def highlight(source, language):
    lexer = None if language in LABELS["en"] else lexer_for(language)
    if lexer is None:
        return html.escape(source, quote=False)
    parts = []
    for _, token, value in lexer.get_tokens_unprocessed(source):
        color = next((COLORS[parent] for parent in reversed(token.split()) if parent in COLORS), None)
        text = html.escape(value, quote=False)
        parts.append(f'<span class="syntax-{color}">{text}</span>' if color else text)
    return ''.join(parts)


def render_blocks(content, locale, ui):
    def render(match):
        language = match[1] or "text"
        label = LABELS[locale].get(language, NAMES.get(language, language))
        source = html.unescape(match[2])
        return (f'<div class="code-window"><div class="code-titlebar" data-pagefind-ignore>'
                f'<span class="code-lights" aria-hidden="true"><i></i><i></i><i></i></span>'
                f'<span class="code-language">{html.escape(label)}</span>'
                f'<button type="button" class="code-copy" hidden aria-label="{html.escape(ui["copy_block"])}">'
                f'{html.escape(ui["copy_code"])}</button></div>'
                f'<pre tabindex="0" role="region" aria-label="{html.escape(label)}">'
                f'<code>{highlight(source, language)}</code></pre></div>')
    return BLOCK.sub(render, content)

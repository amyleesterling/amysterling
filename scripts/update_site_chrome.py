"""Apply the shared sunshine favicon and per-post editing links.

Run after adding handwritten pages: python3 scripts/update_site_chrome.py
Existing article text, media, and embedded experiences are preserved.
"""
from pathlib import Path
import re
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
FAVICON = ('<link rel="icon" href="/favicon.ico?v=sunshine-1" sizes="16x16 32x32 48x48">\n'
           '<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=sunshine-1" sizes="any">')
ICON = re.compile(r'<link\b(?=[^>]*\brel=[\"\'](?:shortcut )?icon[\"\'])[^>]*>\s*', re.I)
PENCIL = ('<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">'
          '<path d="m15.5 4.5 4 4M4 20l4.5-1 12-12a2.8 2.8 0 0 0-4-4l-12 12L4 20Z" '
          'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" '
          'stroke-linejoin="round"/></svg>')


def favicon(text):
    return re.sub(r'</head>', FAVICON + '\n</head>', ICON.sub('', text), count=1, flags=re.I)


def edit_link(path):
    href = 'https://github.com/amyleesterling/amysterling/edit/main/' + quote(path, safe='/')
    return (f'<a class="edit-post" href="{href}" target="_blank" rel="noopener" '
            f'title="Edit this post in GitHub (opens in a new tab)">{PENCIL}Edit post</a>')


def update():
    changed = 0
    for path in sorted(ROOT.rglob('*.html')):
        if '.git' in path.parts:
            continue
        original = path.read_text()
        text = favicon(original)
        relative = path.relative_to(ROOT).as_posix()
        if relative.startswith('blog/') and '<article class="post">' in text and 'class="edit-post"' not in text:
            text, count = re.subn(
                r'(<p class="eyebrow">.*?</p>)',
                lambda match: '<div class="post-meta-row">' + match[1] + edit_link(relative) + '</div>',
                text, count=1, flags=re.S)
            if not count:
                raise ValueError(f'Could not find the date line in {relative}')
        if text != original:
            path.write_text(text)
            changed += 1
    print(f'Updated {changed} pages')


if __name__ == '__main__':
    update()

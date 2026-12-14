"""Apply the shared favicon, editing links, newsletter signup and RSS feed.

Run after adding handwritten pages: python3 scripts/update_site_chrome.py
Existing article text, media, and embedded experiences are preserved.
"""
from pathlib import Path
import re
import subprocess
if __package__:
    from .newsletter import add_newsletter
else:
    from newsletter import add_newsletter
from urllib.parse import quote
import html
import json
import datetime as dt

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
    href = '/editor/?post=' + quote(path, safe='')
    return (f'<a class="edit-post" href="{href}" target="_blank" rel="noopener" '
            f'title="Edit this post visually">{PENCIL}Edit post</a>')


def update():
    changed = 0
    for path in sorted(ROOT.rglob('*.html')):
        if any(part in {'.git', 'node_modules', 'publisher', '.venv'} for part in path.relative_to(ROOT).parts):
            continue
        original = path.read_text()
        text = original if FAVICON in original else favicon(original)
        relative = path.relative_to(ROOT).as_posix()
        if relative in {'index.html', 'blog/index.html'} or (relative.startswith('blog/') and '<article class="post">' in text):
            text = add_newsletter(text, relative)
        if relative.startswith('blog/') and '<article class="post">' in text:
            if 'class="edit-post"' in text:
                text = re.sub(r'<a\b[^>]*class="edit-post"[^>]*>.*?</a>', lambda _: edit_link(relative), text, count=1, flags=re.S)
            else:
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
    posts = []
    for path in sorted((ROOT / 'blog').rglob('*.html')):
        text = path.read_text()
        if '<article class="post">' not in text:
            continue
        title = re.search(r'<h1[^>]*>(.*?)</h1>', text, re.S)
        date = re.search(r'<time[^>]*datetime="(\d{4}-\d{2}-\d{2})', text)
        if date:
            date_value = date[1]
        else:
            eyebrow = re.search(r'<p class="eyebrow">(.*?)</p>', text, re.S)
            match = re.search(r'([A-Z][a-z]+ \d{1,2}, \d{4})', eyebrow[1] if eyebrow else '')
            date_value = dt.datetime.strptime(match[1], '%B %d, %Y').date().isoformat() if match else ''
        desc = re.search(r'<meta name="description" content="([^"]*)"', text)
        posts.append({'path': path.relative_to(ROOT).as_posix(), 'title': html.unescape(re.sub('<[^>]+>', '', title[1])), 'date': date_value, 'description': html.unescape(desc[1]) if desc else ''})
    (ROOT / 'data/editor-posts.json').write_text(json.dumps({'posts': posts}, ensure_ascii=False, indent=2) + '\n')
    print(f'Indexed {len(posts)} posts for the visual editor')
    subprocess.run(['node', 'scripts/update_feed.mjs'], cwd=ROOT, check=True)


if __name__ == '__main__':
    update()

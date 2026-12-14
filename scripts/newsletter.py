"""Shared static signup for the homepage, blog listing and articles."""
import re
from textwrap import indent

RSS = '<link rel="alternate" type="application/rss+xml" title="Amy Sterling · Notes" href="https://amysterling.org/blog/feed.xml">'
FORM = re.compile(r'^ *<form\b[^>]*\bclass="subscribe(?: blog-sub)?"[^>]*>.*?</form>', re.M | re.S)


def signup(home=False):
    heading = 'h3' if home else 'h2'
    classes = 'subscribe' if home else 'subscribe blog-sub'
    # Keep this a native POST so the reader sees any challenge or validation
    # message on Buttondown, even with JavaScript or popups blocked.
    return indent(f'''<form class="{classes}" id="subscribe" aria-labelledby="sub-title" action="https://buttondown.com/api/emails/embed-subscribe/amysterling" method="post">
  <{heading} id="sub-title">A rare email</{heading}>
  <p>I don’t often write a newsletter, but when I do I promise it won’t be boring.</p>
  <input type="hidden" name="embed" value="1">
  <label class="sr" for="sub-email">Email address</label>
  <div class="sub-row">
    <input id="sub-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com" aria-describedby="sub-help">
    <button class="btn primary" type="submit">Subscribe</button>
  </div>
  <p class="sub-help" id="sub-help">Finish signing up on <a href="https://buttondown.com/amysterling">Buttondown</a>, then check your inbox.</p>
  <p class="sub-feed">Want every post? <a href="/blog/feed.xml">Follow via RSS</a></p>
</form>''', '    ' if home else '  ')


def add_newsletter(text, relative):
    home = relative == 'index.html'
    if RSS not in text and 'type="application/rss+xml"' not in text:
        text = text.replace('</head>', RSS + '\n</head>', 1)
    form = signup(home)
    if FORM.search(text):
        return FORM.sub(lambda _: form, text, count=1)
    if home:
        raise ValueError('Missing homepage signup location')
    if relative == 'blog/index.html':
        return text.replace('  <!-- ARCHIVE -->', form + '\n\n  <!-- ARCHIVE -->', 1)
    return text.replace('</main>', '\n' + form + '\n</main>', 1)

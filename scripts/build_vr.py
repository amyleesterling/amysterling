"""Build the static VR field guide. Run from the repository root."""
import json
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
items = json.loads((ROOT / 'vr/experiences.json').read_text())

def e(value):
    return escape(str(value), quote=True)

def card(item):
    art = f'<div class="illustration" aria-hidden="true"><span>{e(item["icon"])}</span></div>'
    if item.get('image'):
        art += f'<img src="{e(item["image"])}" alt="{e(item["title"])} — creator preview" loading="lazy" width="640" height="360" style="position:absolute;inset:0">'
    return f'''<article class="card {e(item['color'])}" id="{e(item['id'])}" data-kind="{e(item['kind'])}" data-title="{e(item['title'])}">
  <div class="visual">{art}<span class="ribbon">{e(item['theme'])}</span></div>
  <div class="card-body">
    <p class="maker">{e(item['maker'])}</p>
    <h3 tabindex="-1">{e(item['title'])}</h3>
    <p class="desc">{e(item['description'])}</p>
    <p class="motion">{e(item['motion'])}</p>
    <p class="note">{e(item['note'])}</p>
    <div class="card-actions"><a class="button" href="{e(item['url'])}" target="_blank" rel="noopener noreferrer" aria-label="Open {e(item['title'])} in a new tab">Open experience</a><button type="button" class="save" aria-label="Save {e(item['title'])}" aria-pressed="false" data-enhanced hidden>☆</button></div>
    <p class="facts"><span>{e(item['cost'])}</span><span>{e(item['status'])}</span></p>
    <details><summary>Controls &amp; creator source</summary><p>{e(item['controls'])}</p><p><a href="{e(item['source'])}" target="_blank" rel="noopener noreferrer">Read the creator’s description</a></p></details>
  </div>
</article>'''

html = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Little Trips, Big Wonder — Browser VR Experiences | Amy Sterling</title>
<meta name="description" content="A family-minded field guide to beautiful browser VR: dreamy flights, glowing gardens, underwater worlds and gentle adventures. Direct WebXR links and Meta Quest tips.">
<link rel="canonical" href="https://amysterling.org/vr/">
<meta property="og:title" content="Little trips. Big wonder. — Amy Sterling">
<meta property="og:description" content="14 beautiful places to visit through your browser. Dream flights, glass gardens, giant whales. A family-minded WebXR field guide.">
<meta property="og:url" content="https://amysterling.org/vr/">
<meta property="og:type" content="website">
<meta name="theme-color" content="#080d18">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ctext y='27' font-size='29'%3E✧%3C/text%3E%3C/svg%3E">
<link rel="stylesheet" href="vr.css">
<script src="vr.js" defer></script>
</head>
<body>
<a class="skip" href="#experiences">Skip to experiences</a>
<header class="top"><div class="wrap"><a class="brand" href="/"><span aria-hidden="true">✧</span>Amy Sterling</a><nav aria-label="Main navigation"><a href="#experiences" aria-current="page">The collection</a><a href="#quest">Quest guide</a><a href="#about">About</a></nav></div></header>
<main class="wrap">
<section class="hero" aria-labelledby="title">
  <div><p class="eyebrow">A field guide to the wondrous web</p><h1 id="title">Little trips.<br><em>Big wonder.</em></h1>
  <p class="lede">Fly through a dream. Meet a whale. Wander a garden made of glass. Beautiful places people built for us to step inside, right in a browser.</p>
  <div class="actions"><a class="button primary" href="#experiences">Find a little adventure</a><button class="button" id="surprise" type="button" data-enhanced hidden>Surprise me</button></div>
  <p class="meta-line">14 destinations · 8 creators · no store downloads<br>Curated December 13, 2026</p></div>
  <figure class="hero-art"><img src="https://rcweb.live/journey-xr/screenshot.png" alt="A luminous imaginary world from Journey XR" width="720" height="640" fetchpriority="high"><figcaption>A glimpse of <a href="#journey" data-trip>Journey XR</a> · image by RCWeb</figcaption></figure>
</section>
<p class="story">This collection began with the feeling of a beautiful VR exhibit: <strong>the sky opens, something impossible floats past, and you forget you’re in a room.</strong> Here are web experiences with that spirit, chosen for wonder, gentle curiosity and family appeal. Most are places to visit; a few invite you to plant, explore or look a little closer.</p>
<section class="first-stops" aria-labelledby="first"><div><h2 id="first">Three lovely places to begin</h2><p>A garden, a reef, then a flying dream.</p></div><ol><li><a href="#garden" data-trip>The Garden</a><small>Stay still. Let the world sparkle.</small></li><li><a href="#aqua" data-trip>Aqua Ballet</a><small>Watch the gentle giants pass.</small></li><li><a href="#journey" data-trip>Journey XR</a><small>Try a slow glide into the imaginary.</small></li></ol></section>
<section id="experiences" aria-labelledby="collection">
  <header class="browse-head"><h2 id="collection">Where shall we go?</h2><p>Choose the feeling first. Every link opens the creator’s site in a new tab.</p></header>
  <div class="tools" data-enhanced hidden><div class="filters" role="group" aria-label="Filter experiences"><button type="button" data-filter="all" aria-pressed="true">All experiences</button><button type="button" data-filter="still" aria-pressed="false">Stay &amp; wonder</button><button type="button" data-filter="ride" aria-pressed="false">Drift &amp; ride</button><button type="button" data-filter="explore" aria-pressed="false">Explore &amp; tinker</button><button type="button" data-filter="saved" aria-pressed="false">My little list</button></div><label class="search"><span class="sr">Search experiences</span><input id="search" type="search" placeholder="Whales, flowers, planets…" autocomplete="off"></label></div>
  <p class="results" id="results" role="status" aria-live="polite">14 destinations to explore</p>
  <div class="grid">CARDS_PLACEHOLDER</div>
  <p class="empty" id="empty" hidden></p>
  <noscript><p>All experiences and source links work without JavaScript. Search and saved favorites need JavaScript.</p></noscript>
</section>
<section class="guide" id="quest" aria-labelledby="quest-title">
  <div><p class="eyebrow">The doorway is a browser</p><h2 id="quest-title">Opening these<br>on Meta Quest</h2><p>WebXR is today’s browser VR standard, the successor to WebVR. These links lead to the experiences themselves.</p></div>
  <ol><li><strong>Open this page inside the headset’s browser.</strong> Type <a href="https://amysterling.org/vr/">amysterling.org/vr</a> into Meta Quest Browser.</li><li><strong>Choose Open experience.</strong> Wait for the world to load, then choose its Enter VR button and follow the browser’s prompts. If a project offers a quality setting, start with its Quest setting.</li><li><strong>Begin with a fixed viewpoint.</strong> The Garden or Aqua Ballet gives you a world to look around. Flights and train rides add camera motion; try a slower speed where available.</li><li><strong>Preview together on a regular screen.</strong> Most links also offer mouse/touch or desktop viewing. If Enter VR is unavailable, check that you opened the actual world in the headset browser; older experiments may no longer be compatible.</li></ol>
  <p class="age"><strong>For families:</strong> child-friendly subject matter and headset age limits are separate things. Meta currently sets a minimum age of 10; follow the guidance for your headset and region. Younger children can enjoy supported screen versions. For eligible headset users, supervise, keep the space clear, take breaks, and stop if anything feels uncomfortable. <a href="https://www.meta.com/quest/parent-info/" target="_blank" rel="noopener noreferrer">Meta’s parent guidance</a>.</p>
</section>
<section class="about" id="about" aria-labelledby="about-title"><p class="eyebrow">A curious parent’s shortlist</p><h2 id="about-title">Chosen for the feeling of wonder</h2><p>This is an editorial collection of family-minded content ideas, not formal age ratings. An adult should preview each world. Motion notes describe the design, not a guarantee of comfort. Some experiences are works in progress.</p><p>Creator pages and links were reviewed on December 13, 2026. Journey XR and Aqua Ballet rendered in desktop previews; The Endless Trip’s launch screen was checked. <strong>No headset sessions have been tested for this guide.</strong> Older experiments are labeled individually. Several destinations belong to the same maker; the collection spans eight creators rather than fourteen separate apps.</p>
<details><summary>How this list was researched</summary><p>Searches covered current WebXR directories, independent creator portfolios, open-source demos, immersive art, nature worlds, educational scenes and passive rides. Each card links to its creator’s description or project page. The shortlist favors self-contained experiences over public social worlds, combat, scores and store installs.</p><p>Six distinct Sparksbud worlds appear because they offer different experiences: a garden, reef, lantern meadow, mountain lookout, bridge tower and light-tunnel ride. <a href="https://sparksbud.com/worlds/" target="_blank" rel="noopener noreferrer">Explore the maker’s wider catalog</a>. Discovery also drew on <a href="https://wolvic.com/en/start/" target="_blank" rel="noopener noreferrer">Wolvic’s browser experience directory</a> and <a href="https://vrsites.com/" target="_blank" rel="noopener noreferrer">VR Sites</a>; creator pages take precedence over directory descriptions.</p></details>
<details><summary>A few promising things that didn’t make the main list</summary><ul><li><strong>Hello WebXR:</strong> a landmark demo, but its original host is gone, and its rooms include darkness and a vertigo scene. An <a href="https://vrsites.com/news/hello-webxr-rescued.php" target="_blank" rel="noopener noreferrer">archive documents a restored copy</a>. Better as an adult-led curiosity than a blanket children’s recommendation.</li><li><strong>VR Endless Forest:</strong> its <a href="https://github.com/reality2-roycdavies/vr-forest" target="_blank" rel="noopener noreferrer">source description</a> includes animal surprises and storm effects. A peaceful title alone isn’t enough for this list.</li><li><strong>EyeTripVR:</strong> an intriguing <a href="https://eyetripvr.com/" target="_blank" rel="noopener noreferrer">browser art flythrough</a>, with optional collection mechanics and visually intense passages. Preview first; this guide does not evaluate the site’s health-related marketing.</li></ul></details>
<p>Preview images belong to their respective creators: RCWeb and Sparksbud. Symbol illustrations are navigation artwork, not screenshots. Stars save favorites only in this browser; they do not create an account or send a list anywhere.</p>
</section>
</main><footer><div class="wrap"><p><a href="/">Amy Sterling</a> · Small portals. Enormous possibilities.</p><p>Links checked December 13, 2026 · <a href="#title">Back to the stars</a></p></div></footer>
</body></html>'''
html = html.replace('CARDS_PLACEHOLDER', '\n'.join(card(item) for item in items))
(ROOT / 'vr/index.html').write_text(html)
print(f'Built {len(items)} VR experience cards.')

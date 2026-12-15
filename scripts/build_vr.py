"""Build the static browser VR collection. Run from the repository root."""
import json
from html import escape
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
items=[i for i in json.loads((ROOT/'vr/experiences.json').read_text(encoding='utf-8')) if i.get('listed',True)]
web_items=sorted([i for i in items if i.get('platform','web')=='web'],key=lambda i:i.get('priority',20))
quest_items=[i for i in items if i.get('platform')=='quest']
def e(value): return escape(str(value),quote=True)
def card(item):
    visual=f'<img src="{e(item["image"])}" alt="{e(item["title"])} — creator preview" loading="lazy" width="800" height="500">'
    is_quest=item.get('platform')=='quest'
    badge=f'<span class="play-label">{"Quest · " if is_quest else "Browser · "}{e(item.get("price","Free"))}</span>'
    action='View on Meta Store' if is_quest else 'Open in browser'
    tags=' '.join(item.get('tags',[]))
    caption=item.get('imageCredit','Creator screenshot')
    return f'''<article class="card {e(item['color'])}" id="{e(item['id'])}" data-kind="{e(item['kind'])}" data-platform="{e(item.get('platform','web'))}" data-tags="{e(tags)}" data-title="{e(item['title'])}" data-new="{'true' if item.get('new') else 'false'}">
    <a class="visual" href="{e(item['url'])}" target="_blank" rel="noopener noreferrer" aria-label="Open {e(item['title'])} in a new tab">{visual}<span class="visual-shade"></span>{badge}<span class="world-kind">{e(item['theme'])}</span><h3 tabindex="-1">{e(item['title'])}</h3><span class="art-credit">{caption}</span></a>
    <div class="card-body"><div class="card-meta"><p class="maker">{e(item['maker'])}</p><button class="save" type="button" aria-label="Save {e(item['title'])}" aria-pressed="false" data-enhanced hidden>☆</button></div>
    <p class="desc">{e(item['description'])}</p><p class="motion">{e(item['motion'])}</p>
    <div class="card-bottom"><a class="text-link" href="{e(item['url'])}" target="_blank" rel="noopener noreferrer" aria-label="Visit {e(item['title'])}">{action}</a><details><summary>Before you go</summary><div class="details-body"><p>{e(item['note'])}</p><p>{e(item['controls'])}</p><p class="facts">{e(item['cost'])}<br>{e(item['status'])}</p><a href="{e(item['source'])}" target="_blank" rel="noopener noreferrer">Creator &amp; source</a></div></details></div></div></article>'''
html='''<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Other Lives — Interactive Worlds | Amy Sterling</title>
<meta name="description" content="Meet baby dinosaurs, explore ancient Egypt, call a unicorn, fly with a tropicbird or travel through the brain. Explore in a browser or VR headset.">
<link rel="canonical" href="https://amysterling.org/vr/"><meta property="og:title" content="Other Lives — Interactive Worlds"><meta property="og:description" content="Playful worlds to explore and build in. Browser VR and affordable Quest games, selected by Amy Sterling."><meta property="og:url" content="https://amysterling.org/vr/"><meta property="og:type" content="website"><meta name="theme-color" content="#09191a">
<meta property="og:image" content="https://amysterling.org/vr/images/worlds/nursery.webp">
<link rel="stylesheet" href="vr.css?v=14"><script src="worlds.js?v=4" defer></script><script src="vr.js?v=7" defer></script><script src="scenery.js?v=4" defer></script><link rel="icon" href="/favicon.ico?v=sunshine-1" sizes="16x16 32x32 48x48">
<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=sunshine-1" sizes="any">
</head><body>
<a class="skip" href="#our-experiences">Skip to our experiences</a>
<header class="top" id="title">
  <a class="brand" href="#our-experiences">
    <svg viewBox="0 0 50 44" width="48" height="43" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
      <circle cx="25" cy="22" r="17"/><ellipse cx="25" cy="22" rx="8" ry="17" transform="rotate(26 25 22)"/>
      <path d="M11 12q11 13 31 14M8 20q10 12 30 13M13 8Q0 31 4 34q5 7 28-7T41 8"/>
      <path d="M42 1q0 7 7 7-7 0-7 7 0-7-7-7 7 0 7-7" fill="currentColor" stroke-width="1"/>
    </svg>Other Lives
  </a>
  <button id="menu" aria-expanded="false" aria-controls="navigation" hidden data-enhanced>Menu <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 16h18"/></svg></button>
  <nav id="navigation" aria-label="Main navigation">
    <a href="#our-experiences">Worlds</a>
    <a href="#brain">Brain VR</a>
    <a href="#experiences">Collection</a>
    <a href="#quest"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#headset"/></svg>Quest setup</a>
    <a href="/">Amy Sterling <span aria-hidden="true">↗</span></a>
  </nav>
</header>
<main>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="headset" viewBox="0 0 24 24"><path d="M3 7q.3-2 3-2h12q2.7 0 3 2l1.3 9q.2 3-3 3h-2q-1.5 0-2.6-2l-.9-1.5q-1.8-2.7-3.6 0L9.3 17q-1.1 2-2.6 2h-2q-3.2 0-3-3z"/><path d="M7 10h.5M16.5 10h.5"/></symbol>
  <symbol id="external" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></symbol>
</svg>
<section class="hero" id="our-experiences" aria-label="Interactive worlds">
  <div class="feature" data-world="nursery">
    <div class="backdrop">
      <img class="hero-art" src="images/worlds/nursery.webp" width="1600" height="900" alt="" fetchpriority="high">
    </div>
    <div class="feature-copy">
      <div aria-live="polite" aria-atomic="true">
        <p class="category">Dinosaur safari</p>
        <h1>Little Giants</h1>
        <p class="story">Ride a Jeep through the Cretaceous forest. Meet five dinosaur families and watch a baby T. rex hatch.</p>
      </div>
      <div class="actions">
        <button type="button" class="play" data-enhanced hidden><svg width="16" height="18" viewBox="0 0 16 18" fill="currentColor" aria-hidden="true"><path d="M1 2.5q0-2 2-1l12 6.4q1.9 1.1 0 2.2L3 16.5q-2 1-2-1z"/></svg>Play here</button>
        <a class="open" href="/vr/nursery/" target="_blank" rel="noopener">Open full page <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#external"/></svg></a>
      </div>
      <p class="devices"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4M8 21h8"/></svg>Browser
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/></svg>Touch
        <span class="vr-device"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#headset"/></svg>VR</span>
      </p>
    </div>
    <button id="motion" class="circle" type="button" aria-pressed="false" data-enhanced hidden><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2v12M11 2v12" stroke="currentColor" stroke-width="2.5"/></svg><span class="sr">Pause scenery</span></button>
  </div>
  <div class="studio" hidden>
    <div class="studio-heading">
      <button class="close" type="button"><span aria-hidden="true">←</span> Worlds</button>
      <h2></h2>
      <a class="open" href="/vr/nursery/" target="_blank" rel="noopener">Open full page <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#external"/></svg></a>
    </div>
    <iframe class="flight-player" title="Little Giants — interactive experience" allow="fullscreen; xr-spatial-tracking; autoplay" allowfullscreen></iframe>
    <div class="studio-caption">
      <p data-caption="nursery">Drag to look around. Pinch or scroll to zoom. Tap Jeep while seated to replay the family’s reaction. <a href="/vr/nursery/guide.html">Field guide ↗</a></p>
      <p data-caption="egypt" hidden>Drag to look around and hold the arrows to walk. In VR, squeeze the grip to advance to the next stop.</p>
      <p data-caption="unicorn" hidden>Tap the ground to move or choose Explore to travel. In VR, select the travel sign or a landing spot. Pinch to feed a friend.</p>
      <p data-caption="cubs" hidden>Drag to look around the hide. Pinch or hold the trigger to raise your binoculars in VR.</p>
      <p data-caption="sky" hidden>Steer with touch, a mouse or the arrow keys. In VR, pinch to fly or pause. Choose Steer myself to turn.</p>
      <p data-caption="safari" hidden>Choose Next for a guided drive or open the field guide to find an animal. Drag to look around and pinch or scroll to zoom.</p>
      <p data-caption="cretaceous" hidden>Choose Play to chase a dragonfly or Hatch to watch Honey emerge. <a href="/vr/cretaceous/">Original nest encounter ↗</a> <a href="https://interactive-worlds-two.vercel.app/cretaceous/">Try the river drive ↗</a></p>
    </div>
  </div>
  <div class="chooser">
    <div class="rail-head">
      <h2>Choose a world</h2>
      <div class="paging" data-enhanced hidden>
        <span class="position" aria-hidden="true"></span>
        <button class="circle" id="prev" aria-label="Previous world"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m8-8-8 8 8 8"/></svg></button>
        <button class="circle" id="next" aria-label="Next world"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18m-8-8 8 8-8 8"/></svg></button>
      </div>
    </div>
    <nav class="worlds" aria-label="Choose an experience">
      <a data-world="nursery" href="/vr/nursery/" aria-current="true"
         data-category="Dinosaur safari" data-story="Ride a Jeep through the Cretaceous forest. Meet five dinosaur families and watch a baby T. rex hatch.">
        <img src="images/worlds/nursery-sm.webp" alt=""><span>Little Giants</span>
      </a>
      <a data-world="egypt" href="/vr/egypt/"
         data-category="Sophie’s Time Machine" data-story="Walk through the market at Giza, meet King Menkaure and bring a loaf of bread back to the present.">
        <img src="images/worlds/egypt-sm.webp" alt=""><span>Ancient Egypt</span>
      </a>
      <a data-world="unicorn" href="/vr/unicorn/"
         data-category="Unicorn kingdom" data-story="Meet twelve unicorns across seven habitats. Pet Princess Sprinkles, find a hidden foal or fly with Lark.">
        <img src="images/worlds/unicorn-sm.webp" alt=""><span>Cloudberry Vale</span>
      </a>
      <a data-world="sky" href="https://interactive-worlds-two.vercel.app/"
         data-category="Pacific flight" data-story="Follow a red-tailed tropicbird along a Pacific island. Skim the waves, then climb above the waterfall.">
        <img src="images/worlds/sky-sm.webp" alt=""><span>On the Wing</span>
      </a>
      <a data-world="safari" href="https://interactive-worlds-two.vercel.app/safari/"
         data-category="African safari" data-story="Drive across the savanna at sunrise. Look for zebras and giraffes, and track 35 species in your field guide.">
        <img src="images/worlds/safari-sm.webp" alt=""><span>First Light</span>
      </a>
      <a data-world="cubs" href="https://interactive-worlds-two.vercel.app/safari/hide.html"
         data-category="Observation hide" data-story="Settle into a hide in the tall grass. Raise your binoculars to follow a cheetah and her cubs.">
        <img src="images/worlds/cubs-sm.webp" alt=""><span>Cheetahs &amp; Cubs</span>
      </a>
      <a data-world="cretaceous" href="/vr/nursery/?stop=4&amp;view=beach"
         data-category="Dinosaur family" data-story="Join Amber and her three young on the shore. Watch Cinnamon chase a dragonfly or see Honey break out of her shell.">
        <img src="images/worlds/cretaceous-sm.webp" alt=""><span>T. rex Beach</span>
      </a>
    </nav>
  </div>
</section>
<section class="moments" aria-labelledby="moments-title">
  <h2 id="moments-title">Jump into a moment</h2>
  <div class="scenes">
    <a href="/vr/nursery/?stop=5&amp;view=chicks"><img src="images/worlds/raptors.webp" loading="lazy" alt=""><span>Little Giants</span>Watch Velociraptors jump <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#external"/></svg></a>
    <a href="/vr/egypt/?stop=nile&amp;view=sail"><img src="images/worlds/nile.webp" loading="lazy" alt=""><span>Ancient Egypt</span>Sail down the Nile <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#external"/></svg></a>
    <a href="/vr/unicorn/?friend=sprinkles"><img src="images/worlds/court.webp" loading="lazy" alt=""><span>Cloudberry Vale</span>Pet Princess Sprinkles <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#external"/></svg></a>
    <a href="/vr/nursery/?stop=3"><img src="images/worlds/horns.webp" loading="lazy" alt=""><span>Little Giants</span>Meet the Triceratops calf <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#external"/></svg></a>
  </div>
  <section class="savanna" aria-labelledby="savanna-title">
    <div><h3 id="savanna-title">The Sunset Safari</h3><p>Join Sophia and Cora for seven story stops and 25 more discoveries. Browser only.</p></div>
    <a href="https://amyleesterling.github.io/the-animal-game/safari.html">Play free in browser ↗</a>
    <a href="https://amyleesterling.github.io/the-animal-game/animal-lab.html">Explore the 3D animals ↗</a>
  </section>
</section>

<section class="brain" id="brain" aria-labelledby="brain-title"><div class="wrap">
<p class="eyebrow">What is a Brain? &nbsp; / &nbsp; Neuroscience in VR</p>
<h2 id="brain-title">Inside the <em>brain</em></h2>
<div class="brain-launch">
<a href="https://whatisabrain.com/vr/?stage=brain"><img src="https://whatisabrain.com/vr/thumbs/brain.jpg?v=2" alt="" loading="lazy"><strong>Scales of the Brain</strong>Travel from the human brain to a single neuron.</a>
<a href="https://whatisabrain.com/vr/?stage=mind"><img src="https://whatisabrain.com/vr/thumbs/mind.jpg" alt="" loading="lazy"><strong>Mind Control</strong>Time your signals in a real neural circuit.</a>
<a href="https://whatisabrain.com/vr/?stage=intro"><img src="https://whatisabrain.com/vr/thumbs/intro.jpg" alt="" loading="lazy"><strong>Starship</strong>Fly along the branches of one neuron.</a>
<a href="https://whatisabrain.com/vr/?stage=fly"><img src="https://whatisabrain.com/vr/thumbs/fly.jpg" alt="" loading="lazy"><strong>The Fly</strong>Explore a fly’s brain and nerve cord.</a>
<a href="https://lumis-laboratory.amysterling.chatgpt.site/forest/xr.html"><img src="https://whatisabrain.com/icons/electric-forest.webp" alt="" loading="lazy"><strong>Electric Forest</strong>Walk among towering pyramidal neurons.</a>
</div>
<p class="brain-more"><a href="https://whatisabrain.com/">More interactives at What Is a Brain? ↗</a> <a href="https://whatisabrain.com/vr/">VR launchpad ↗</a></p>
</div></section>
<section class="collection wrap" id="experiences" aria-labelledby="collection-title"><header class="browse-head"><div><p class="eyebrow">The collection</p><h2 id="collection-title">More to <em>explore</em></h2></div><p>A selection of browser worlds and games for Meta Quest.</p></header>
<section class="expeditions" id="expeditions" aria-labelledby="expeditions-title">
<h2 id="expeditions-title">Wildlife &amp; underwater expeditions</h2>
<ul class="expedition-list">
<li><h3><a href="https://explore.360worlds.com/view/fE9y17NRGTZ1?scene=f4451502-6e4f-4ca0-82ef-2a4c82d0da93">African Safari</a></h3><p class="expedition-format">360Worlds · 360° still panoramas · Subscription required for full access</p><p>Choose a viewpoint at the watering hole, beside giraffes or above the savanna. Drag to look around each stop.</p></li>
<li><h3><a href="https://sparksbud.com/?view=360&amp;world=ballet">Aqua Ballet</a></h3><p class="expedition-format">Browser · Free · Fixed viewpoint</p><p>Look around a softly lit reef as whales, rays, turtles and schools of fish pass you. The desktop scene was checked.</p></li>
<li><h3><a href="https://www.meta.com/experiences/submarine-ride-explore-the-ocean/1514267981763370/">Submarine Ride</a></h3><p class="expedition-format">Meta Quest · $4.99 · Pilot a sub</p><p>Grab the cockpit controls and steer through coral gardens, canyons and shipwrecks. Pick <em>Explore the ocean</em> for a relaxed dive with rays, dolphins and a humpback whale.</p></li>
<li><h3><a href="https://www.meta.com/experiences/marenostrumvr/1285928187939875/">Marenostrum.VR</a></h3><p class="expedition-format">Meta Quest · Free · Swim freely</p><p>Explore a Mediterranean seabed at your own pace and see which fish and marine plants you can spot.</p></li>
<li><h3><a href="https://www.meta.com/experiences/ocean-rift/2134272053250863/">Ocean Rift</a></h3><p class="expedition-format">Meta Quest · $9.99 · Swim freely</p><p>Choose from 14 habitats and swim among dolphins, turtles, manatees and other animals. Start with a gentle habitat, then try sharks or prehistoric creatures if you want a bigger encounter.</p></li>
<li><h3><a href="https://www.meta.com/experiences/national-geographic-explore-vr/2046607608728563/">National Geographic Explore VR</a></h3><p class="expedition-format">Meta Quest · $9.99 · Guided expedition</p><p>Kayak around Antarctic icebergs in search of emperor penguins, or visit Machu Picchu and spot alpacas. The Antarctic route includes a climb and a snowstorm.</p></li>
</ul>
<p class="expedition-note">Quest prices and availability checked on the Meta Store. Headset play has yet to be tested.</p>
</section>
<div class="quick-picks"><button id="surprise" type="button" data-enhanced hidden>Pick one for me</button><a href="#castle" data-show="web">Build a castle · free</a><a href="#sea" data-show="quest">Explore islands · $9.99</a><a href="#fujii" data-show="quest">Meet garden critters · $9.99</a></div>
<div class="tools" data-enhanced hidden><div class="filters" role="group" aria-label="Filter experiences"><button type="button" data-filter="all" aria-pressed="true">Everything</button><button type="button" data-filter="web" aria-pressed="false">Browser · free</button><button type="button" data-filter="quest" aria-pressed="false">Quest games</button><button type="button" data-filter="explore" aria-pressed="false">Explore</button><button type="button" data-filter="creatures" aria-pressed="false">Creatures</button><button type="button" data-filter="build" aria-pressed="false">Build &amp; make</button><button type="button" data-filter="still" aria-pressed="false">Just look around</button><button type="button" data-filter="saved" aria-pressed="false">Saved</button></div><label class="search"><span class="sr">Search experiences</span><input type="search" id="search" placeholder="Search worlds, creatures, building…" autocomplete="off"></label></div>
<p class="results" id="results" role="status" aria-live="polite">COUNT playable experiences</p>
<div class="result-section" data-results-section><h2 class="section-label">Free in your browser <span>WEBTOTAL experiences · no store installation</span></h2><div class="grid">WEBCARDS</div></div>
<div class="result-section quest-section" id="quest-games" data-results-section><h2 class="section-label">On Meta Quest <span>QUESTTOTAL released games · free to $19.99</span></h2><p class="store-note">These install from the Meta Store. US prices checked December 13, 2026; regional prices and offers may vary. Check the store listing for your headset model.</p><div class="grid">QUESTCARDS</div></div>
<p class="empty" id="empty" hidden></p><noscript><p>All links work without JavaScript. Search and saved places need JavaScript.</p></noscript></section>
<section class="guide wrap" id="quest" aria-labelledby="quest-title"><div><p class="eyebrow">Using Meta Quest</p><h2 id="quest-title">Open a world<br>on Quest.</h2><p>On Meta Quest, open <a href="https://amysterling.org/vr/">amysterling.org/vr</a> in the headset browser. For featured worlds, choose Open full page. Look for Enter VR in experiences that support WebXR. Quest games open their store listing so you can install them.</p></div><ol><li><strong>Choose a world.</strong> Some worlds, including First Light, play in the browser without immersive VR. For a Quest game, install it from its Meta Store page, then open it from your library.</li><li><strong>Find your pace.</strong> Fixed viewpoints let you look around while the world moves. Flights and rides add camera motion. Each listing describes what to expect.</li><li><strong>Save a favorite.</strong> Tap the star on a place you love. Favorites stay in this browser, ready for another visit.</li></ol><p class="age">For families: content suitability and headset age limits are separate. Meta currently sets a minimum age of 10; follow the guidance for your device and region. Younger children can use supported screen versions. Preview worlds, supervise eligible headset users, take breaks and stop if uncomfortable. <a href="https://www.meta.com/quest/parent-info/" target="_blank" rel="noopener noreferrer">Meta’s parent guidance</a>.</p></section>
<section class="about wrap" id="about" aria-labelledby="about-title"><h2 id="about-title">About this selection</h2><details><summary>What “family-minded” means here</summary><p>This is an editorial collection of content ideas, not formal age ratings. The selection includes exploration, friendly creatures, creative building and some quiet visual scenes. Social worlds are marked in their notes; begin with solo modes where available. An adult should preview every world. Motion notes describe the design, not a guarantee of comfort. Several projects are experimental, and older ones are labeled.</p></details><details><summary>What has been checked</summary><p>Reviewed December 13, 2026. The nine browser entries rendered in desktop browsers. Movement was also checked in Enchanted Forest and Stellarium. Creature quests and VR-only interactions were not completed. The six Quest games have released store listings; prices and creator previews were reviewed. <strong>No headset sessions have been tested for this guide.</strong> Sources are linked under Before you go. Several destinations belong to the same creator.</p></details><details><summary>Sources, artwork &amp; the open web</summary><p>Discovery draws on creator portfolios, official project repositories, <a href="https://wolvic.com/en/start/">Wolvic</a>, <a href="https://vrsites.com/">VR Sites</a>, <a href="https://goxr.io/">GoXR</a> and <a href="https://www.nxtwebxr.com/">NXT/WebXR</a>. Creator descriptions take precedence over directory labels.</p><p>The dinosaur and Egypt covers use illustrations from the field guide and Sophie’s Time Machine. The Velociraptor scene and other previews come from Little Giants, Cloudberry Vale and <a href="https://github.com/amyleesterling/interactive-worlds">Interactive Worlds</a>. The collection below them uses browser captures and creator screenshots credited on each card. Saved favorites remain only in this browser.</p><p>Hello WebXR’s original host has gone offline; <a href="https://vrsites.com/news/hello-webxr-rescued.php">a restored archive</a> exists. Its dark and vertigo rooms make it a better adult-led curiosity than a default first stop. VR Endless Forest includes animal surprises and storm effects, so it was left out.</p></details></section>
</main><footer><a href="/">Amy Sterling</a><p>Selected by Amy Sterling · December 2026</p><a href="#title">Back to top</a></footer></body></html>'''
html=html.replace('NEW_COUNT',str(sum(bool(i.get('new')) for i in items))).replace('COUNT',str(len(items))).replace('WEBTOTAL',str(len(web_items))).replace('QUESTTOTAL',str(len(quest_items))).replace('WEBCARDS','\n'.join(card(i) for i in web_items)).replace('QUESTCARDS','\n'.join(card(i) for i in quest_items))
(ROOT/'vr/index.html').write_text(html, encoding='utf-8', newline='\n')
print(f'Built {len(items)} destinations.')

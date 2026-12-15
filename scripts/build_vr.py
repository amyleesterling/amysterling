"""Build Amy's first-party interactive experience gallery. Run from repo root."""
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NURSERY_URL = "/vr/nursery/?mode=land&stop=1&v=shore2"
NURSERY_COVER = "/vr/images/worlds/nursery.webp?v=triceratops"
WORLDS = [
 ("nursery","Baby Dinosaurs","Prehistoric wildlife","Meet a Stegosaurus and its young at the first stop. Visit the Triceratops mother and calf at stop three.",NURSERY_URL,NURSERY_COVER),
 ("sky","On the Wing","Flight","Fly alongside a red-tailed tropicbird above a Pacific island and its waterfalls.","https://interactive-worlds-two.vercel.app/","https://interactive-worlds-two.vercel.app/docs/preview.jpg"),
 ("unicorn","Cloudberry Vale","Fantasy","Meet, feed and ride magical unicorns across seven enchanted habitats.","/vr/unicorn/","/vr/unicorn/vale-preview.jpg"),
 ("egypt","Ancient Egypt","Time travel","Travel back to Giza with Sophie, explore monuments and discover ancient artifacts.","/vr/egypt/","/vr/egypt/sphinx.webp"),
 ("safari","Safari","Wildlife","Drive through the African savanna at sunrise and discover 35 species.","https://interactive-worlds-two.vercel.app/safari/","https://interactive-worlds-two.vercel.app/safari/assets/preview.jpg"),
 ("cubs","Cheetahs & Cubs","Wildlife","Watch a cheetah family from an observation hide and look through your binoculars.","https://interactive-worlds-two.vercel.app/safari/hide.html","https://interactive-worlds-two.vercel.app/safari/assets/dawn.webp"),
 ("cretaceous","T. rex Beach","Prehistoric wildlife","Meet a T. rex family on the beach, follow the young along the tideline and see Amber swim.","/vr/nursery/?stop=4&view=beach&v=shore2","/vr/nursery/rex.png"),
]
BRAIN = [
 ("scales","Scales of the Brain","Neuroscience","Travel from an entire human brain to a single neuron.","https://whatisabrain.com/vr/?stage=brain","https://whatisabrain.com/vr/thumbs/brain.jpg?v=2"),
 ("mind","Mind Control","Neuroscience","Time your signals in a real neural circuit.","https://whatisabrain.com/vr/?stage=mind","https://whatisabrain.com/vr/thumbs/mind.jpg"),
 ("starship","Starship","Neuroscience","Fly along the branches of one neuron.","https://whatisabrain.com/vr/?stage=intro","https://whatisabrain.com/vr/thumbs/intro.jpg"),
 ("fly","The Fly","Neuroscience","Explore a fruit fly's brain and nerve cord.","https://whatisabrain.com/vr/?stage=fly","https://whatisabrain.com/vr/thumbs/fly.jpg"),
 ("electric","Electric Forest","Neuroscience","Walk among towering pyramidal neurons.","https://lumis-laboratory.amysterling.chatgpt.site/forest/xr.html","https://whatisabrain.com/icons/electric-forest.webp"),
]

def e(value):
    return escape(value, quote=True)

PREVIEW = {
 "nursery": NURSERY_URL + "&preview=1",
 "sky": "https://interactive-worlds-two.vercel.app/?preview=1",
 "unicorn": "/vr/unicorn/?preview=1",
 "egypt": "/vr/egypt/?stop=boat&preview=1",
 "safari": "https://interactive-worlds-two.vercel.app/safari/?preview=1",
 "cubs": "https://interactive-worlds-two.vercel.app/safari/hide.html?preview=1",
 "cretaceous": "/vr/nursery/?stop=4&view=beach&preview=1&v=shore2",
 "scales": "https://whatisabrain.com/vr/?stage=brain&clean&surf=22",
 "mind": "https://whatisabrain.com/vr/?stage=mind&clean",
 "starship": "https://whatisabrain.com/vr/?stage=intro&clean",
 "fly": "https://whatisabrain.com/vr/?stage=fly&clean",
}

def card(world, i):
    key,title,category,description,url,image = map(e,world)
    if i < 7:
        thumbnail = NURSERY_COVER.replace(".webp", "-sm.webp") if key == "nursery" else f"/vr/images/worlds/{key}-sm.webp"
        return f"""<article class="experience" id="{key}" data-story="{description}">
        <a class="preview" href="{url}" data-preview="{e(PREVIEW[key])}" aria-label="Play {title}" aria-current="{'true' if not i else 'false'}">
        <img src="{e(thumbnail)}" alt=""></a>
        <h3><a href="{url}">{title}</a></h3><button class="peek" type="button" aria-label="Preview {title}" hidden>Preview</button></article>"""
    extra = '<p class="extra"><a href="/vr/cretaceous/">Original hatchling encounter ↗</a> · <a href="https://interactive-worlds-two.vercel.app/cretaceous/">River drive ↗</a></p>' if key == "cretaceous" else ""
    return f"""<article class="experience" id="{key}">
  <a class="preview" href="{url}" data-preview="{e(PREVIEW.get(world[0], world[4]))}" aria-label="Open {title}">
    <img src="{image}" alt="" loading="{'eager' if i < 3 else 'lazy'}" decoding="async">
    <span class="preview-mask"></span><span class="preview-tag">▶ <span>Live preview</span></span>
  </a>
  <div class="card-info"><p class="category">{category}</p><h3><a href="{url}">{title}</a></h3>
  <p class="description">{description}</p>
  <div class="card-actions"><a class="launch" href="{url}">Explore <span aria-hidden="true">↗</span></a><button class="peek" type="button" aria-pressed="false" aria-label="Preview {title}" hidden>Preview</button></div>{extra}</div>
</article>"""

html = (ROOT / 'vr/gallery.template.html').read_text(encoding='utf-8')
html = html.replace('{{NURSERY_URL}}', e(NURSERY_URL)).replace('{{NURSERY_COVER}}', e(NURSERY_COVER))
WORLDS = [WORLDS[i] for i in (0,3,2,1,4,5,6)]
html = html.replace('<!-- W0RLDS -->', '\n'.join(card(w,i) for i,w in enumerate(WORLDS)))
html = html.replace('<!-- BRA1N -->', '\n'.join(card(w,i+10) for i,w in enumerate(BRAIN)))
(ROOT / 'vr/index.html').write_text(html, encoding='utf-8', newline='\n')
print(f'Built {len(WORLDS)+len(BRAIN)} original experiences.')

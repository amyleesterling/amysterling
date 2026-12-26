import * as T from "./mister-three.js";
import { model } from "./mister-models.js";
const cards = [...document.querySelectorAll(".mm-parts li")];
const ids =
  "pump nozzles tubing tee valve filter tank bin esp32 clock mosfet buck knobs bits adapter box cork orchid wall frame base gutter fan orchids".split(
    " ",
  );
const index = (li) => ids.indexOf(li.id.slice(5));
if (
  cards.length &&
  cards.every((li) => index(li) >= 0) &&
  !document.querySelector("[contenteditable=true]")
) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        init();
      }
    },
    { rootMargin: "750px" },
  );
  observer.observe(document.querySelector("#diagram"));
  observer.observe(document.querySelector("#parts"));
}
function init() {
  const canvas = document.createElement("canvas");
  if (!canvas.getContext("webgl2", { alpha: true, antialias: true })) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 1000);
  scene.add(new T.HemisphereLight(0xffffff, 0xc4d2e5, 1.8));
  for (const [x, y, z, power] of [
    [-4, 7, 4, 2.3],
    [3, 4, -4, 1.8],
    [4, 1, 3, 0.65],
  ]) {
    const l = new T.DirectionalLight(0xfff7ed, power);
    l.position.set(x, y, z);
    scene.add(l);
  }
  const names = ids.slice(),
    details = ids.slice();
  names[16] = "Cork slab";
  names[17] = "Orchid";
  names[18] = "Complete orchid wall";
  details[16] = "A single mount and hanging loop";
  details[17] = "Roots, leaves, spike and blooms";
  details[18] = "Tap a part to inspect it";
  for (const li of cards) {
    names[index(li)] = li.querySelector("b").textContent.trim();
    details[index(li)] = li.querySelector("span").textContent;
  }
  const order = [18, ...cards.map(index), 16, 17];
  const dlg = document.createElement("dialog");
  dlg.className = "mv";
  dlg.setAttribute("aria-label", "Interactive 3D parts");
  dlg.innerHTML =
    '<header><select aria-label="Choose a model"></select><button aria-label="Close">✕</button></header><div class="stage"><div class="mv-tag">Drag to rotate · Pinch to zoom</div><div class="zoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button></div></div><div class="mv-bar"><button class="primary">Take apart</button><input type="range" min="0" max="100" value="0" aria-label="Separation"><button>Reset</button></div><div class="pieces"></div><p class="note"></p><footer><button>← Prev</button><button>Whole wall</button><button>Next →</button></footer>';
  document.body.append(dlg);
  const $ = (s) => dlg.querySelector(s),
    select = $("select"),
    stage = $(".stage"),
    slider = $("input"),
    pieces = $(".pieces"),
    tag = $(".mv-tag");
  const [close, plus, minus, explode, reset, prev, wall, next] =
    dlg.querySelectorAll("button");
  for (let i of order) select.add(new Option(names[i], i));
  stage.prepend(canvas);
  const ctrl = new T.OrbitControls(cam, canvas);
  ctrl.enablePan = false;
  ctrl.minZoom = 0.5;
  ctrl.maxZoom = 6;
  let obj,
    id,
    amount = 0,
    selected = "",
    anim,
    frame,
    drag,
    home;
  const draw = () => renderer.render(scene, cam);
  ctrl.addEventListener("change", () => {
    if (dlg.open) draw();
  });
  function dispose() {
    if (!obj) return;
    scene.remove(obj);
    obj.traverse((m) => {
      if (m.geometry?.userData.temp) m.geometry.dispose();
      if (m.userData.highlight) m.material.dispose();
    });
    obj = null;
  }
  function move(t) {
    for (const g of obj.children) {
      g.position.copy(g.userData.delta).multiplyScalar(t);
      for (const m of g.children)
        if (m.userData.shift) {
          m.userData.start ??= m.position.clone();
          m.position
            .copy(m.userData.start)
            .addScaledVector(m.userData.shift, t);
        }
    }
    obj.updateMatrixWorld(true);
  }
  function fit(w, h, t, preview = false) {
    const ratio = w / h;
    const b = new T.Box3().setFromObject(obj),
      center = b.getCenter(new T.Vector3());
    const d = b.getSize(new T.Vector3());
    let scale =
      Math.max(
        (d.x * 0.96 + d.z * Math.abs(home.x)) / ratio,
        d.y + Math.abs(home.y) * d.z,
      ) * (preview ? 0.54 : 0.59);
    if (!preview) {
      ctrl.target.copy(center);
      cam.position.copy(center).addScaledVector(home, 120);
    } else cam.position.copy(center).addScaledVector(home, 120);
    cam.lookAt(center);
    cam.left = -scale * ratio;
    cam.right = scale * ratio;
    cam.top = scale;
    cam.bottom = -scale;
    cam.updateProjectionMatrix();
  }
  function resize() {
    if (!dlg.open || !obj) return;
    const w = stage.clientWidth,
      h = stage.clientHeight,
      p = Math.min(2, devicePixelRatio);
    renderer.setSize(Math.round(w * p), Math.round(h * p), false);
    home = cam.position.clone().sub(ctrl.target).normalize();
    fit(w, h, amount);
    ctrl.update();
    draw();
  }
  new ResizeObserver(resize).observe(stage);
  function direction(i) {
    return new T.Vector3(
      i === 18 ? 0.32 : 0.46,
      [2, 6, 7].includes(i) ? 0.76 : i === 1 ? -0.36 : i === 18 ? 0.21 : 0.39,
      1,
    ).normalize();
  }
  function change(t) {
    amount = t;
    slider.value = Math.round(100 * t);
    explode.textContent = t > 0.5 ? "Reassemble" : "Take apart";
    move(t);
    resize();
  }
  function highlight(name) {
    selected = selected === name ? "" : name;
    for (const g of obj.children)
      g.traverse((m) => {
        if (!m.isMesh) return;
        if (m.userData.highlight) {
          m.material.dispose();
          m.material = m.userData.highlight;
          delete m.userData.highlight;
        }
        if (g.name === selected) {
          m.userData.highlight = m.material;
          m.material = m.material.clone();
          m.material.emissive.setHex(0xf08812);
          m.material.emissiveIntensity = 0.67;
        }
      });
    for (const b of pieces.children)
      b.setAttribute("aria-pressed", String(b.textContent === selected));
    tag.textContent = selected || "Drag to rotate · Pinch to zoom";
    draw();
  }
  function show(i) {
    cancelAnimationFrame(anim);
    dispose();
    id = i;
    selected = "";
    select.value = i;
    obj = model(i);
    scene.add(obj);
    if (!dlg.open) dlg.showModal();
    $(".note").textContent =
      details[i].replace(/[.]$/, "") + " · Illustrative model only.";
    pieces.replaceChildren();
    for (const g of obj.children) {
      if ([...pieces.children].some((b) => b.textContent === g.name)) continue;
      const b = document.createElement("button");
      b.textContent = g.name;
      b.onclick = () =>
        g.userData.link != null ? show(g.userData.link) : highlight(g.name);
      pieces.append(b);
    }
    wall.textContent =
      i === 18 ? "Timer box" : i >= 8 && i <= 13 ? "Timer box" : "Whole wall";
    tag.textContent = "Drag to rotate · Pinch to zoom";
    cam.zoom = 1;
    ctrl.target.set(0, 0, 0);
    cam.position.copy(direction(i)).multiplyScalar(120);
    change(0);
    dlg.scrollTop = 0;
  }
  close.onclick = () => dlg.close();
  dlg.onclose = () => {
    cancelAnimationFrame(anim);
    dispose();
    queue();
  };
  select.onchange = () => show(+select.value);
  reset.onclick = () => show(id);
  wall.onclick = () => show(wall.textContent === "Timer box" ? 15 : 18);
  next.onclick = () => show(order[(order.indexOf(id) + 1) % order.length]);
  prev.onclick = () =>
    show(order[(order.indexOf(id) + order.length - 1) % order.length]);
  for (let [b, k] of [
    [plus, 1.3],
    [minus, 1 / 1.3],
  ])
    b.onclick = () => {
      cam.zoom = Math.max(0.5, Math.min(6, cam.zoom * k));
      cam.updateProjectionMatrix();
      draw();
    };
  slider.oninput = () => {
    cancelAnimationFrame(anim);
    change(slider.value / 100);
  };
  explode.onclick = () => {
    cancelAnimationFrame(anim);
    let start = performance.now(),
      from = amount,
      to = amount > 0.5 ? 0 : 1;
    function tick(now) {
      let u = Math.min(1, (now - start) / 780);
      change(from + (to - from) * u * u * (3 - 2 * u));
      if (u < 1) anim = requestAnimationFrame(tick);
    }
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) change(to);
    else anim = requestAnimationFrame(tick);
  };
  canvas.onpointerdown = (e) => {
    drag = e.isPrimary ? [e.clientX, e.clientY] : null;
  };
  canvas.onpointerup = (e) => {
    if (!drag || Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) > 6)
      return;
    const r = canvas.getBoundingClientRect(),
      ray = new T.Raycaster();
    ray.setFromCamera(
      {
        x: ((e.clientX - r.left) * 2) / r.width - 1,
        y: 1 - ((e.clientY - r.top) * 2) / r.height,
      },
      cam,
    );
    let hit = ray.intersectObject(obj)[0]?.object;
    if (!hit) return;
    while (hit.parent !== obj) hit = hit.parent;
    if (hit.userData.link != null) show(hit.userData.link);
    else highlight(hit.name);
  };
  const open = document.createElement("button");
  open.className = "mv-open";
  open.textContent = "Explore the wall in View 3D ↗";
  open.onclick = () => show(18);
  document.querySelector("#mm-h1").after(open);
  const hint = document.createElement("p");
  hint.className = "mm-lead";
  hint.textContent =
    "Tap an image to rotate it and take it apart. Underlined names open shopping links.";
  document.querySelector(".mm-parts").before(hint);
  const pending = [];
  const watch = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          watch.unobserve(e.target);
          pending.push(cards.indexOf(e.target));
        }
      queue();
    },
    { rootMargin: "350px" },
  );
  function queue() {
    cancelAnimationFrame(frame);
    if (!pending.length || dlg.open) return;
    frame = requestAnimationFrame(() => {
      if (dlg.open) return;
      const i = pending.shift(),
        img = document.createElement("canvas");
      img.width = 380;
      img.height = 300;
      renderer.setSize(380, 300, false);
      obj = model(index(cards[i]));
      scene.add(obj);
      home = direction(index(cards[i]));
      cam.zoom = 1;
      fit(380, 300, 0, true);
      draw();
      img.getContext("2d").drawImage(canvas, 0, 0);
      cards[i].querySelector("svg")?.replaceWith(img);
      dispose();
      queue();
    });
  }
  cards.forEach((li) => {
    const i = index(li);
    const b = document.createElement("button");
    b.className = "mv-card";
    b.setAttribute("aria-label", "Inspect " + names[i] + " in 3D");
    b.onclick = () => show(i);
    b.append(li.querySelector("svg"));
    b.insertAdjacentHTML("beforeend", "<small>View 3D ↗</small>");
    li.prepend(b);
    watch.observe(li);
  });
}

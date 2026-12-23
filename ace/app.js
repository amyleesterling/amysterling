(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const canvas = $('gl');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!gl) { $('nogl').hidden = false; return; }

  const VS = `
    attribute vec3 aPos; attribute vec3 aCol;
    uniform mat4 uMVP; uniform float uSize, uZ0, uZ1, uAtten, uFaceLo, uFaceHi;
    varying vec3 vCol;
    void main() {
      gl_Position = uMVP * vec4(aPos, 1.0);
      float raw = uSize / gl_Position.w;
      float sz = clamp(raw, 1.5, 96.0);
      gl_PointSize = sz;
      float fade = min(1.0, (raw * raw) / (sz * sz));
      float d = min(aPos.z - uFaceLo, uFaceHi - aPos.z);
      fade *= mix(1.0, exp(-d / 0.11), uAtten);
      if (aPos.z < uZ0 || aPos.z > uZ1) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      vCol = aCol * fade;
    }`;
  const FS = `
    precision mediump float;
    varying vec3 vCol; uniform float uExp;
    void main() {
      vec2 p = gl_PointCoord - 0.5;
      float a = exp(-dot(p, p) * 16.0) - 0.018;
      if (a <= 0.0) discard;
      gl_FragColor = vec4(vCol * a * uExp, 1.0);
    }`;
  function shader(type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog); gl.useProgram(prog);
  const U = {}; ['uMVP', 'uSize', 'uZ0', 'uZ1', 'uAtten', 'uFaceLo', 'uFaceHi', 'uExp'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });
  const posBuf = gl.createBuffer(), colBuf = gl.createBuffer();
  const aPos = gl.getAttribLocation(prog, 'aPos'), aCol = gl.getAttribLocation(prog, 'aCol');
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.DEPTH_TEST);
  gl.clearColor(0.012, 0.018, 0.035, 1);

  const FOV = 35 * Math.PI / 180;
  let data, colors, dirty = true, colorsDirty = true;
  const cam = { yaw: -0.45, pitch: 0.3, dist: 30, target: [0, 0, 0] };
  let tween = null, selCh = 0, selCell = -1, amp = 0, ampTarget = 0;
  const mvp = new Float32Array(16);

  // ---------- data ----------
  function setData(d) {
    data = d; colors = new Float32Array(d.n * 3); selCell = -1; $('cell').hidden = true; $('ring').hidden = true;
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferData(gl.ARRAY_BUFFER, d.pos, gl.STATIC_DRAW);
    selCh = Math.max(0, d.channels.findIndex(c => c.on));
    $('badge').textContent = d.provenance === 'synthetic'
      ? 'Synthetic demonstration data · not research findings'
      : 'Imported point table · ' + d.n.toLocaleString('en-US') + ' cells · provenance not verified';
    buildChannels(); syncSlice(); colorsDirty = dirty = true;
    flyTo('tissue', 0);
  }
  function hex(h) { return [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255); }
  function recolor() {
    const { n, inten, channels } = data;
    const act = [];
    channels.forEach((c, i) => { if (c.on) act.push({ i, rgb: hex(c.color), thr: c.thr * 255, k: c.gain / (255 * (1 - c.thr)) }); });
    for (let p = 0; p < n; p++) {
      let r = 0, g = 0, b = 0;
      for (let a = 0; a < act.length; a++) {
        const c = act[a], v = inten[p * 16 + c.i] - c.thr;
        if (v > 0) { const w = v * c.k; r += c.rgb[0] * w; g += c.rgb[1] * w; b += c.rgb[2] * w; }
      }
      colors[p * 3] = r; colors[p * 3 + 1] = g; colors[p * 3 + 2] = b;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.bufferData(gl.ARRAY_BUFFER, colors, gl.DYNAMIC_DRAW);
    colorsDirty = false; dirty = true;
  }

  // ---------- camera ----------
  function eye() {
    const cp = Math.cos(cam.pitch);
    return [cam.target[0] + cam.dist * cp * Math.sin(cam.yaw), cam.target[1] + cam.dist * Math.sin(cam.pitch), cam.target[2] + cam.dist * cp * Math.cos(cam.yaw)];
  }
  function buildMVP(aspect) {
    const e = eye(), t = cam.target;
    let fx = t[0] - e[0], fy = t[1] - e[1], fz = t[2] - e[2];
    const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
    let sx = -fz, sy = 0, sz = fx; // f x up(0,1,0)
    const sl = Math.hypot(sx, sz) || 1; sx /= sl; sz /= sl;
    const ux = sy * fz - sz * fy, uy = sz * fx - sx * fz, uz = sx * fy - sy * fx;
    const near = Math.max(0.005, cam.dist * 0.02), far = cam.dist + 40;
    const f = 1 / Math.tan(FOV / 2), nf = 1 / (near - far);
    const V = [sx, ux, -fx, 0, sy, uy, -fy, 0, sz, uz, -fz, 0,
      -(sx * e[0] + sy * e[1] + sz * e[2]), -(ux * e[0] + uy * e[1] + uz * e[2]), fx * e[0] + fy * e[1] + fz * e[2], 1];
    const P = [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      let s = 0; for (let k = 0; k < 4; k++) s += P[k * 4 + r] * V[c * 4 + k];
      mvp[c * 4 + r] = s;
    }
  }
  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function animateTo(to, ms) {
    if (!ms) { Object.assign(cam, to, { target: to.target.slice() }); tween = null; dirty = true; return; }
    tween = { from: { yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist, target: cam.target.slice() }, to, t0: performance.now(), ms };
  }
  function span() { const b = data.bounds; return Math.max(b.max[0] - b.min[0], b.max[1] - b.min[1], 0.001); }
  function flyTo(scale, ms) {
    document.querySelectorAll('#scales button').forEach(b => b.classList.toggle('on', b.dataset.scale === scale));
    const s = span();
    const focus = selCell >= 0 ? [data.pos[selCell * 3], data.pos[selCell * 3 + 1], data.pos[selCell * 3 + 2]] : cam.target.slice();
    if (scale === 'tissue') animateTo({ yaw: -0.45, pitch: 0.3, dist: s * 1.75 * Math.max(1, 0.95 * canvas.clientHeight / Math.max(1, canvas.clientWidth)), target: [0, 0, 0] }, ms);
    else if (scale === 'hood') animateTo({ yaw: cam.yaw + 0.25, pitch: 0.2, dist: Math.min(1.1, s * 0.25), target: focus }, ms);
    else animateTo({ yaw: cam.yaw + 0.4, pitch: 0.12, dist: Math.min(0.16, s * 0.04), target: focus }, ms);
  }

  // ---------- render ----------
  function sliceRange() {
    const lo = data.bounds.min[2], hi = data.bounds.max[2], T = hi - lo;
    const c = lo + (+$('zc').value) * T, h = (+$('zt').value) * T / 2;
    return [Math.max(lo, c - h) - 1e-4, Math.min(hi, c + h) + 1e-4];
  }
  function syncSlice() {
    const [a, b] = sliceRange(), lo = data.bounds.min[2];
    const fmt = (mm) => mm >= 1 ? mm.toFixed(2) + ' mm' : Math.round(mm * 1000) + ' µm';
    $('zc-out').textContent = fmt((a + b) / 2 - lo); $('zt-out').textContent = fmt(Math.max(0, b - a));
    dirty = true;
  }
  function draw(w, h) {
    gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT);
    buildMVP(w / h);
    const [z0, z1] = sliceRange();
    gl.uniformMatrix4fv(U.uMVP, false, mvp);
    gl.uniform1f(U.uSize, (+$('psize').value) * h / (2 * Math.tan(FOV / 2)));
    gl.uniform1f(U.uZ0, z0); gl.uniform1f(U.uZ1, z1);
    gl.uniform1f(U.uAtten, amp);
    gl.uniform1f(U.uFaceLo, data.bounds.min[2]); gl.uniform1f(U.uFaceHi, data.bounds.max[2]);
    gl.uniform1f(U.uExp, +$('exp').value);
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.enableVertexAttribArray(aCol); gl.vertexAttribPointer(aCol, 3, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.POINTS, 0, data.n);
  }
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(2, Math.round(canvas.clientWidth * dpr)), h = Math.max(2, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; dirty = true; }
  }
  function overlays() {
    const ch = canvas.clientHeight, pxPerMm = ch / (2 * Math.tan(FOV / 2)) / cam.dist;
    const steps = [5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005];
    const len = steps.find(s => s * pxPerMm <= 150) || 0.005;
    const sb = $('scalebar'); sb.firstElementChild.style.width = (len * pxPerMm) + 'px';
    sb.lastElementChild.textContent = (len >= 1 ? len + ' mm' : Math.round(len * 1000) + ' µm') + ' at focus';
    const ring = $('ring');
    if (selCell < 0) { ring.hidden = true; return; }
    const p = project(selCell), r = canvas.getBoundingClientRect();
    ring.hidden = !p; if (p) { ring.style.left = (r.left + p[0]) + 'px'; ring.style.top = (r.top + p[1]) + 'px'; }
  }
  function project(i) {
    const x = data.pos[i * 3], y = data.pos[i * 3 + 1], z = data.pos[i * 3 + 2];
    const w = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];
    if (w <= 0) return null;
    return [((mvp[0] * x + mvp[4] * y + mvp[8] * z + mvp[12]) / w * 0.5 + 0.5) * canvas.clientWidth,
      (0.5 - (mvp[1] * x + mvp[5] * y + mvp[9] * z + mvp[13]) / w * 0.5) * canvas.clientHeight, w];
  }
  function frame(now) {
    resize();
    if (tween) {
      const k = Math.min(1, (now - tween.t0) / tween.ms), e = ease(k), f = tween.from, t = tween.to;
      cam.yaw = f.yaw + (t.yaw - f.yaw) * e; cam.pitch = f.pitch + (t.pitch - f.pitch) * e;
      cam.dist = Math.exp(Math.log(f.dist) + (Math.log(t.dist) - Math.log(f.dist)) * e);
      for (let d = 0; d < 3; d++) cam.target[d] = f.target[d] + (t.target[d] - f.target[d]) * e;
      if (k >= 1) tween = null; dirty = true;
    }
    if (Math.abs(amp - ampTarget) > 0.002) { amp += (ampTarget - amp) * 0.08; dirty = true; }
    if (colorsDirty) recolor();
    if (dirty) { draw(canvas.width, canvas.height); overlays(); dirty = false; }
    requestAnimationFrame(frame);
  }

  // ---------- picking and inspection ----------
  function pick(cx, cy) {
    const [z0, z1] = sliceRange(); let best = -1, bestD = 14 * 14, bestW = Infinity;
    for (let i = 0; i < data.n; i++) {
      const z = data.pos[i * 3 + 2]; if (z < z0 || z > z1) continue;
      if (colors[i * 3] + colors[i * 3 + 1] + colors[i * 3 + 2] < 0.02) continue;
      const p = project(i); if (!p) continue;
      const d = (p[0] - cx) * (p[0] - cx) + (p[1] - cy) * (p[1] - cy);
      if (d < bestD && (d < bestD * 0.5 || p[2] < bestW)) { best = i; bestD = d; bestW = p[2]; }
    }
    return best;
  }
  function inspect(i) {
    selCell = i; const P = data.pos, x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], R = 0.1;
    const sum = new Float32Array(16); let cnt = 0;
    for (let j = 0; j < data.n; j++) {
      const dx = P[j * 3] - x, dy = P[j * 3 + 1] - y, dz = P[j * 3 + 2] - z;
      if (dx * dx + dy * dy + dz * dz < R * R) { cnt++; for (let c = 0; c < data.nch; c++) sum[c] += data.inten[j * 16 + c]; }
    }
    $('cell').hidden = false;
    $('cell-meta').textContent = 'cell #' + i + ' · depth ' + Math.round((z - data.bounds.min[2]) * 1000) + ' µm';
    const fin = $('finger'); fin.textContent = '';
    let top = 0, topV = -1;
    for (let c = 0; c < data.nch; c++) {
      const v = data.inten[i * 16 + c] / 255, bar = document.createElement('i');
      bar.style.height = Math.max(1, v * 100) + '%'; bar.style.background = data.channels[c].color;
      bar.title = data.channels[c].name + ': ' + v.toFixed(2); fin.appendChild(bar);
      const m = sum[c] / cnt; if (m > topV) { topV = m; top = c; }
    }
    $('hood-meta').textContent = cnt.toLocaleString('en-US') + ' cells within 100 µm. Brightest channel on average there: ' + data.channels[top].name + '.';
    dirty = true;
  }

  // ---------- UI ----------
  function buildChannels() {
    const ul = $('channels'); ul.textContent = '';
    data.channels.forEach((c, i) => {
      const li = document.createElement('li'); li.tabIndex = 0;
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = c.on; cb.setAttribute('aria-label', 'Show ' + c.name);
      const col = document.createElement('input'); col.type = 'color'; col.value = c.color; col.setAttribute('aria-label', c.name + ' color');
      const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = c.name;
      const nt = document.createElement('span'); nt.className = 'nt'; nt.textContent = c.note; nm.appendChild(nt);
      li.append(cb, col, nm);
      cb.onchange = () => { c.on = cb.checked; li.classList.toggle('off', !c.on); colorsDirty = true; };
      col.oninput = () => { c.color = col.value; colorsDirty = true; if (selCell >= 0) inspect(selCell); };
      li.onclick = (e) => { if (e.target === cb || e.target === col) return; select(i); };
      li.onkeydown = (e) => { if (e.key === 'Enter' && e.target === li) select(i); };
      li.classList.toggle('off', !c.on);
      ul.appendChild(li);
    });
    select(selCh);
  }
  function select(i) {
    selCh = i; const c = data.channels[i];
    [...$('channels').children].forEach((li, k) => li.classList.toggle('sel', k === i));
    $('sel-name').textContent = c.name + ' levels'; $('thr').value = c.thr; $('gain').value = c.gain;
  }
  $('thr').oninput = (e) => { data.channels[selCh].thr = +e.target.value; colorsDirty = true; };
  $('gain').oninput = (e) => { data.channels[selCh].gain = +e.target.value; colorsDirty = true; };
  $('solo-none').onclick = () => { data.channels.forEach(c => { c.on = false; }); buildChannels(); colorsDirty = true; };
  $('zc').oninput = $('zt').oninput = syncSlice;
  $('exp').oninput = $('psize').oninput = () => { dirty = true; };
  $('scales').onclick = (e) => { const s = e.target.dataset.scale; if (s) flyTo(s, 1600); };
  $('amp').onclick = (e) => {
    if (e.target.dataset.amp === undefined) return;
    ampTarget = +e.target.dataset.amp;
    [...$('amp').children].forEach(b => b.classList.toggle('on', b === e.target));
  };
  $('cover').onclick = () => { const on = document.body.classList.toggle('cover'); $('cover').textContent = on ? 'Exit cover composition' : 'Cover composition'; requestAnimationFrame(() => flyTo('tissue', 900)); };
  $('sources').onclick = () => $('about').showModal();
  $('reset').onclick = () => setData(ACEData.generate(150000, 7));
  $('import').onclick = () => $('file').click();
  $('file').onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { setData(ACEData.fromTable(JSON.parse(await f.text()))); }
    catch (err) { alert('Could not read that file: ' + err.message); }
  };
  $('export').onclick = () => {
    const cover = document.body.classList.contains('cover');
    const w = cover ? 2480 : 3840, h = cover ? 3260 : Math.round(3840 * canvas.clientHeight / canvas.clientWidth);
    const max = gl.getParameter(gl.MAX_VIEWPORT_DIMS), k = Math.min(1, max[0] / w, max[1] / h);
    const W = Math.round(w * k), H = Math.round(h * k), ow = canvas.width, oh = canvas.height;
    canvas.width = W; canvas.height = H; draw(W, H);
    const out = document.createElement('canvas'); out.width = W; out.height = H;
    const ctx = out.getContext('2d'); ctx.drawImage(canvas, 0, 0);
    ctx.font = Math.round(H * 0.011) + 'px monospace'; ctx.fillStyle = 'rgba(255,210,122,.85)'; ctx.textBaseline = 'bottom';
    ctx.fillText($('badge').textContent.toUpperCase(), W * 0.02, H * 0.985);
    canvas.width = ow; canvas.height = oh; dirty = true;
    out.toBlob((blob) => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = 'ace-landscape-' + (cover ? 'cover' : 'view') + '.png'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    }, 'image/png');
  };

  // pointer: drag to orbit, shift-drag or two fingers to pan, wheel or pinch to zoom, click to pick
  const ptrs = new Map(); let moved = 0, pinch = 0;
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; pinch = 0; });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    tween = null;
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) cam.dist = clampDist(cam.dist * pinch / d); pinch = d; pan(dx / 2, dy / 2);
    } else if (e.shiftKey || e.buttons === 2) pan(dx, dy);
    else { cam.yaw -= dx * 0.005; cam.pitch = Math.max(-1.5, Math.min(1.5, cam.pitch + dy * 0.005)); }
    dirty = true;
  });
  const up = (e) => {
    const had = ptrs.delete(e.pointerId);
    if (had && moved < 5 && ptrs.size === 0 && e.type === 'pointerup') {
      const r = canvas.getBoundingClientRect(), i = pick(e.clientX - r.left, e.clientY - r.top);
      if (i >= 0) { inspect(i); flyTo(cam.dist > 1.2 ? 'hood' : 'cell', 1500); }
    }
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); tween = null; cam.dist = clampDist(cam.dist * Math.exp(e.deltaY * 0.0012)); dirty = true; }, { passive: false });
  function clampDist(d) { return Math.max(0.03, Math.min(span() * 6, d)); }
  function pan(dx, dy) {
    const k = cam.dist * 2 * Math.tan(FOV / 2) / canvas.clientHeight, cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), sp = Math.sin(cam.pitch), cp = Math.cos(cam.pitch);
    cam.target[0] += (-dx * cy - dy * sp * sy) * k; cam.target[1] += dy * cp * k; cam.target[2] += (dx * sy - dy * sp * cy) * k;
  }
  window.addEventListener('resize', () => { dirty = true; });

  setData(ACEData.generate(150000, 7));
  cam.dist = span() * 5; cam.yaw = -1.3; cam.pitch = 0.7;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) flyTo('tissue', 0); else flyTo('tissue', 2600);
  requestAnimationFrame(frame);
  window.__ace = { cam, get data() { return data; }, pick, inspect, flyTo };
})();

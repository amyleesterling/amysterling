(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const canvas = $('gl');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  if (!gl) { $('nogl').hidden = false; return; }

  // Channel mixing happens in the vertex shader: each cell carries its 16
  // intensities as four byte vectors, and color, threshold and gain are uniforms.
  // Changing a channel therefore costs nothing per cell.
  const VS = `
    attribute vec3 aPos; attribute vec4 aI0, aI1, aI2, aI3;
    uniform mat4 uMVP; uniform float uSize, uZ0, uZ1, uAtten, uFaceLo, uFaceHi;
    uniform vec3 uCol[16]; uniform float uThr[16];
    varying vec3 vCol;
    void main() {
      gl_Position = uMVP * vec4(aPos, 1.0);
      float raw = uSize / gl_Position.w;
      float sz = clamp(raw, 1.5, 96.0);
      gl_PointSize = sz;
      float fade = min(1.0, (raw * raw) / (sz * sz));
      float d = min(aPos.z - uFaceLo, uFaceHi - aPos.z);
      fade *= mix(1.0, exp(-d / 0.11), uAtten);
      vec3 c = vec3(0.0);
      for (int j = 0; j < 4; j++) {
        c += uCol[j] * max(aI0[j] - uThr[j], 0.0);
        c += uCol[4 + j] * max(aI1[j] - uThr[4 + j], 0.0);
        c += uCol[8 + j] * max(aI2[j] - uThr[8 + j], 0.0);
        c += uCol[12 + j] * max(aI3[j] - uThr[12 + j], 0.0);
      }
      if (aPos.z < uZ0 || aPos.z > uZ1 || c.r + c.g + c.b < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      vCol = c * fade;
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
  const U = {}; ['uMVP', 'uSize', 'uZ0', 'uZ1', 'uAtten', 'uFaceLo', 'uFaceHi', 'uExp', 'uCol', 'uThr'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });
  const posBuf = gl.createBuffer(), intBuf = gl.createBuffer();
  const aPos = gl.getAttribLocation(prog, 'aPos');
  const aI = ['aI0', 'aI1', 'aI2', 'aI3'].map(n => gl.getAttribLocation(prog, n));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.DEPTH_TEST);
  gl.clearColor(0.012, 0.018, 0.035, 1);

  const FOV = 35 * Math.PI / 180, TANH = Math.tan(FOV / 2);
  let data, dirty = true, chDirty = true, act = [];
  const cam = { yaw: -0.45, pitch: 0.3, dist: 30, target: [0, 0, 0] };
  const basis = { e: [0, 0, 1], f: [0, 0, -1], s: [1, 0, 0], u: [0, 1, 0] };
  let tween = null, selCh = 0, selCell = -1, amp = 0, ampTarget = 0, stamp = null, stampId = 0;
  const mvp = new Float32Array(16), uCol = new Float32Array(48), uThr = new Float32Array(16);

  // ---------- data ----------
  function setData(d) {
    ACEData.shuffle(d); ACEData.buildGrid(d);
    data = d; selCell = -1; $('cell').hidden = true; $('ring').hidden = true;
    stamp = new Uint32Array(d.grid.start.length); stampId = 0;
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferData(gl.ARRAY_BUFFER, d.pos, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, intBuf); gl.bufferData(gl.ARRAY_BUFFER, d.inten, gl.STATIC_DRAW);
    selCh = Math.max(0, d.channels.findIndex(c => c.on));
    const count = d.n.toLocaleString('en-US') + ' cells';
    $('badge').textContent = d.provenance === 'synthetic' ? 'Synthetic demonstration data · ' + count + ' · not research findings'
      : d.provenance === 'dataset' ? d.label + ' · ' + count + ' · ' + d.source
        : 'Imported point table · ' + count + ' · provenance not verified';
    // Start the glow at about half the mean spacing between cells.
    const b = d.bounds, vol = Math.max(1e-9, (b.max[0] - b.min[0]) * (b.max[1] - b.min[1]) * Math.max(b.max[2] - b.min[2], 0.01));
    $('psize').value = Math.max(0.002, Math.min(0.08, 0.5 * Math.cbrt(vol / d.n)));
    // Keep overall brightness the same whatever the cell count: light scales with n x glow area.
    d.expNorm = (150000 * 0.028 * 0.028) / (d.n * Math.pow(+$('psize').value, 2));
    buildChannels(); syncSlice(); chDirty = dirty = true;
    flyTo('tissue', 0);
  }
  function hex(h) { return [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255); }
  function syncChannels() {
    uCol.fill(0); uThr.fill(1); act = [];
    data.channels.forEach((c, i) => {
      if (!c.on) return;
      const rgb = hex(c.color), k = c.gain / (1 - c.thr);
      uCol[i * 3] = rgb[0] * k; uCol[i * 3 + 1] = rgb[1] * k; uCol[i * 3 + 2] = rgb[2] * k; uThr[i] = c.thr;
      act.push({ i, thr: c.thr * 255, k: k / 255 });
    });
    chDirty = false; dirty = true;
  }
  // Same visibility rule as the shader, for the handful of cells picking looks at.
  function lum(p) {
    let s = 0;
    for (let a = 0; a < act.length; a++) { const v = data.inten[p * 16 + act[a].i] - act[a].thr; if (v > 0) s += v * act[a].k; }
    return s;
  }

  // ---------- camera ----------
  function buildMVP(aspect) {
    const cp = Math.cos(cam.pitch), t = cam.target;
    const e = [t[0] + cam.dist * cp * Math.sin(cam.yaw), t[1] + cam.dist * Math.sin(cam.pitch), t[2] + cam.dist * cp * Math.cos(cam.yaw)];
    let fx = t[0] - e[0], fy = t[1] - e[1], fz = t[2] - e[2];
    const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
    let sx = -fz, sz = fx; const sl = Math.hypot(sx, sz) || 1; sx /= sl; sz /= sl;
    const ux = -sz * fy, uy = sz * fx - sx * fz, uz = sx * fy;
    basis.e = e; basis.f = [fx, fy, fz]; basis.s = [sx, 0, sz]; basis.u = [ux, uy, uz];
    const near = Math.max(0.005, cam.dist * 0.02), far = cam.dist + 40;
    const f = 1 / TANH, nf = 1 / (near - far);
    const V = [sx, ux, -fx, 0, 0, uy, -fy, 0, sz, uz, -fz, 0,
      -(sx * e[0] + sz * e[2]), -(ux * e[0] + uy * e[1] + uz * e[2]), fx * e[0] + fy * e[1] + fz * e[2], 1];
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
  function homeDist() { return span() * 1.75 * Math.max(1, 0.95 * canvas.clientHeight / Math.max(1, canvas.clientWidth)); }
  function flyTo(scale, ms) {
    document.querySelectorAll('#scales button').forEach(b => b.classList.toggle('on', b.dataset.scale === scale));
    const s = span();
    const focus = selCell >= 0 ? [data.pos[selCell * 3], data.pos[selCell * 3 + 1], data.pos[selCell * 3 + 2]] : cam.target.slice();
    if (scale === 'tissue') animateTo({ yaw: -0.45, pitch: 0.3, dist: homeDist(), target: [0, 0, 0] }, ms);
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
  // Level of detail: the cells are in random order, so the first k are a fair
  // subsample. The budget applies at the whole-tissue view and grows with zoom.
  function drawCount(full) {
    if (full) return data.n;
    const zoom = homeDist() / cam.dist;
    return Math.max(1, Math.min(data.n, Math.round((+$('lod').value) * Math.max(1, zoom * zoom))));
  }
  function draw(w, h, full) {
    gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT);
    buildMVP(w / h);
    const [z0, z1] = sliceRange(), k = drawCount(full);
    gl.uniformMatrix4fv(U.uMVP, false, mvp);
    gl.uniform1f(U.uSize, (+$('psize').value) * h / (2 * TANH));
    gl.uniform1f(U.uZ0, z0); gl.uniform1f(U.uZ1, z1);
    gl.uniform1f(U.uAtten, amp);
    gl.uniform1f(U.uFaceLo, data.bounds.min[2]); gl.uniform1f(U.uFaceHi, data.bounds.max[2]);
    gl.uniform1f(U.uExp, (+$('exp').value) * data.expNorm * data.n / k);
    gl.uniform3fv(U.uCol, uCol); gl.uniform1fv(U.uThr, uThr);
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, intBuf);
    aI.forEach((loc, j) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 4, gl.UNSIGNED_BYTE, true, 16, j * 4); });
    gl.drawArrays(gl.POINTS, 0, k);
    return k;
  }
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(2, Math.round(canvas.clientWidth * dpr)), h = Math.max(2, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; dirty = true; }
  }
  function overlays(k) {
    const pxPerMm = canvas.clientHeight / (2 * TANH) / cam.dist;
    const steps = [5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005];
    const len = steps.find(s => s * pxPerMm <= 150) || 0.005;
    const sb = $('scalebar'); sb.firstElementChild.style.width = (len * pxPerMm) + 'px';
    sb.lastElementChild.textContent = (len >= 1 ? len + ' mm' : Math.round(len * 1000) + ' µm') + ' at focus';
    $('lod-out').textContent = k >= data.n ? 'all cells' : Math.round(100 * k / data.n) + '% drawn';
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
  let lastMs = 0;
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
    if (data) {
      if (chDirty) syncChannels();
      if (dirty) { const t0 = performance.now(); overlays(draw(canvas.width, canvas.height, false)); lastMs = performance.now() - t0; dirty = false; }
    }
    requestAnimationFrame(frame);
  }

  // ---------- picking and inspection ----------
  // Walks the click ray through the grid and only examines cells in bins near it.
  function pick(cx, cy) {
    const g = data.grid, [z0, z1] = sliceRange(), W = canvas.clientWidth, H = canvas.clientHeight;
    const nx = (cx / W * 2 - 1) * TANH * W / H, ny = (1 - cy / H * 2) * TANH;
    const o = basis.e, dir = [0, 1, 2].map(k => basis.f[k] + basis.s[k] * nx + basis.u[k] * ny);
    const lo = [data.bounds.min[0], data.bounds.min[1], z0], hi = [data.bounds.max[0], data.bounds.max[1], z1];
    let t0 = 0, t1 = Infinity;
    for (let k = 0; k < 3; k++) {
      if (Math.abs(dir[k]) < 1e-9) { if (o[k] < lo[k] || o[k] > hi[k]) return -1; continue; }
      let a = (lo[k] - o[k]) / dir[k], b = (hi[k] - o[k]) / dir[k]; if (a > b) { const s = a; a = b; b = s; }
      t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    }
    if (t0 > t1) return -1;
    const binMin = Math.min(g.size[0], g.size[1], g.size[2]), step = binMin * 0.5, pxPerMmAt1 = H / (2 * TANH);
    let best = -1, bestD = 14 * 14, bestW = Infinity;
    stampId++;
    for (let t = t0; t <= t1 + step; t += step) {
      const r = Math.min(14 * t / pxPerMmAt1, binMin * 5);
      const a = [0, 0, 0], b = [0, 0, 0];
      for (let k = 0; k < 3; k++) {
        const c = o[k] + dir[k] * t;
        a[k] = Math.max(0, Math.min(g.dim[k] - 1, Math.floor((c - r - g.min[k]) * g.inv[k])));
        b[k] = Math.max(0, Math.min(g.dim[k] - 1, Math.floor((c + r - g.min[k]) * g.inv[k])));
      }
      for (let iz = a[2]; iz <= b[2]; iz++) for (let iy = a[1]; iy <= b[1]; iy++) for (let ix = a[0]; ix <= b[0]; ix++) {
        const id = ix + g.dim[0] * (iy + g.dim[1] * iz);
        if (stamp[id] === stampId) continue; stamp[id] = stampId;
        for (let q = g.start[id]; q < g.start[id + 1]; q++) {
          const i = g.order[q], z = data.pos[i * 3 + 2];
          if (z < z0 || z > z1 || lum(i) < 0.02) continue;
          const p = project(i); if (!p) continue;
          const d = (p[0] - cx) * (p[0] - cx) + (p[1] - cy) * (p[1] - cy);
          if (d < bestD && (d < bestD * 0.5 || p[2] < bestW)) { best = i; bestD = d; bestW = p[2]; }
        }
      }
    }
    return best;
  }
  function inspect(i) {
    selCell = i; const P = data.pos, g = data.grid, c0 = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], R = 0.1;
    const sum = new Float64Array(16); let cnt = 0;
    const a = [0, 0, 0], b = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      a[k] = Math.max(0, Math.floor((c0[k] - R - g.min[k]) * g.inv[k]));
      b[k] = Math.min(g.dim[k] - 1, Math.floor((c0[k] + R - g.min[k]) * g.inv[k]));
    }
    for (let iz = a[2]; iz <= b[2]; iz++) for (let iy = a[1]; iy <= b[1]; iy++) for (let ix = a[0]; ix <= b[0]; ix++) {
      const id = ix + g.dim[0] * (iy + g.dim[1] * iz);
      for (let q = g.start[id]; q < g.start[id + 1]; q++) {
        const j = g.order[q], dx = P[j * 3] - c0[0], dy = P[j * 3 + 1] - c0[1], dz = P[j * 3 + 2] - c0[2];
        if (dx * dx + dy * dy + dz * dz < R * R) { cnt++; for (let c = 0; c < data.nch; c++) sum[c] += data.inten[j * 16 + c]; }
      }
    }
    $('cell').hidden = false;
    $('cell-meta').textContent = 'depth ' + Math.round((c0[2] - data.bounds.min[2]) * 1000) + ' µm';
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

  // ---------- loading ----------
  function status(msg) { $('badge').textContent = msg; }
  async function fetchBuf(url, label) {
    const res = await fetch(url); if (!res.ok) throw new Error(label + ': HTTP ' + res.status);
    const total = +res.headers.get('content-length') || 0;
    if (!res.body || !total) return res.arrayBuffer();
    const out = new Uint8Array(total), reader = res.body.getReader(); let got = 0;
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      if (got + value.length > total) throw new Error(label + ': longer than its declared size');
      out.set(value, got); got += value.length;
      status('Loading ' + label + ' · ' + Math.round(100 * got / total) + '%');
    }
    return out.buffer.slice(0, got);
  }
  async function loadUrl(url) {
    const base = new URL(url, location.href);
    status('Loading manifest…');
    const man = await (await fetch(base)).json();
    const pos = await fetchBuf(new URL(man.positions, base), 'positions');
    const inten = await fetchBuf(new URL(man.intensities, base), 'intensities');
    setData(ACEData.fromBinary(man, pos, inten));
  }
  async function loadFiles(files) {
    const json = files.find(f => /\.json$/i.test(f.name)); if (!json) throw new Error('Select a .json file.');
    const obj = JSON.parse(await json.text());
    if (obj.format !== 'ace-cells/1') { setData(ACEData.fromTable(obj)); return; }
    const need = (name) => { const f = files.find(x => x.name === String(name).split('/').pop()); if (!f) throw new Error('Also select ' + name + '.'); return f.arrayBuffer(); };
    setData(ACEData.fromBinary(obj, await need(obj.positions), await need(obj.intensities)));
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
      cb.onchange = () => { c.on = cb.checked; li.classList.toggle('off', !c.on); chDirty = true; };
      col.oninput = () => { c.color = col.value; chDirty = true; if (selCell >= 0) inspect(selCell); };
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
  $('thr').oninput = (e) => { data.channels[selCh].thr = +e.target.value; chDirty = true; };
  $('gain').oninput = (e) => { data.channels[selCh].gain = +e.target.value; chDirty = true; };
  $('solo-none').onclick = () => { data.channels.forEach(c => { c.on = false; }); buildChannels(); chDirty = true; };
  $('zc').oninput = $('zt').oninput = syncSlice;
  $('exp').oninput = $('psize').oninput = $('lod').oninput = () => { dirty = true; };
  $('scales').onclick = (e) => { const s = e.target.dataset.scale; if (s) flyTo(s, 1600); };
  $('amp').onclick = (e) => {
    if (e.target.dataset.amp === undefined) return;
    ampTarget = +e.target.dataset.amp;
    [...$('amp').children].forEach(b => b.classList.toggle('on', b === e.target));
  };
  $('cover').onclick = () => { const on = document.body.classList.toggle('cover'); $('cover').textContent = on ? 'Exit cover composition' : 'Cover composition'; requestAnimationFrame(() => flyTo('tissue', 900)); };
  $('sources').onclick = () => $('about').showModal();
  const synthetic = (n) => setData(ACEData.generate(n, 7));
  $('reset').onclick = () => synthetic(150000);
  $('import').onclick = () => $('file').click();
  $('file').onchange = async (e) => {
    const files = [...e.target.files]; e.target.value = ''; if (!files.length) return;
    const before = $('badge').textContent;
    try { await loadFiles(files); } catch (err) { status(before); alert('Could not read that selection: ' + err.message); }
  };
  $('export').onclick = () => {
    const cover = document.body.classList.contains('cover');
    const w = cover ? 2480 : 3840, h = cover ? 3260 : Math.round(3840 * canvas.clientHeight / canvas.clientWidth);
    const max = gl.getParameter(gl.MAX_VIEWPORT_DIMS), k = Math.min(1, max[0] / w, max[1] / h);
    const W = Math.round(w * k), H = Math.round(h * k), ow = canvas.width, oh = canvas.height;
    canvas.width = W; canvas.height = H; draw(W, H, true);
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
    const p = ptrs.get(e.pointerId); if (!p || !data) return;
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
    if (had && data && moved < 5 && ptrs.size === 0 && e.type === 'pointerup') {
      const r = canvas.getBoundingClientRect(), i = pick(e.clientX - r.left, e.clientY - r.top);
      if (i >= 0) { inspect(i); flyTo(cam.dist > 1.2 ? 'hood' : 'cell', 1500); }
    }
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); if (!data) return; tween = null; cam.dist = clampDist(cam.dist * Math.exp(e.deltaY * 0.0012)); dirty = true; }, { passive: false });
  function clampDist(d) { return Math.max(0.03, Math.min(span() * 6, d)); }
  function pan(dx, dy) {
    const k = cam.dist * 2 * TANH / canvas.clientHeight;
    for (let i = 0; i < 3; i++) cam.target[i] += (-dx * basis.s[i] + dy * basis.u[i]) * k;
  }
  window.addEventListener('resize', () => { dirty = true; });

  // ?data=<manifest url> loads a converted cell set; ?cells=<n> sizes the synthetic one (for load testing).
  const q = new URLSearchParams(location.search);
  function intro() {
    cam.dist = span() * 5; cam.yaw = -1.3; cam.pitch = 0.7;
    flyTo('tissue', matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2600);
  }
  if (q.get('data')) {
    loadUrl(q.get('data')).then(intro).catch((err) => { synthetic(150000); intro(); alert('Could not load that dataset, showing synthetic data instead: ' + err.message); });
  } else {
    synthetic(Math.max(1000, Math.min(5000000, parseInt(q.get('cells'), 10) || 150000))); intro();
  }
  requestAnimationFrame(frame);
  window.__ace = { cam, get data() { return data; }, get drawMs() { return lastMs; }, pick, inspect, flyTo };
})();

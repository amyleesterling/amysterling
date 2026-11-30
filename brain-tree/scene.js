// Brain Tree: the stage. One three.js scene that holds a pool of soft
// ellipsoids and a pool of glowing beads, and flows them from one stop's
// recipe to the next. See models.js for what the shapes mean.

import * as THREE from "./vendor/three/three.module.min.js";
import { REGION_COLORS } from "./models.js";

const MAX_BEADS = 1500;

const VERT = /* glsl */`
uniform float uTime, uGyri, uWobble, uSeed;
varying vec3 vN, vV, vO;
varying float vG;
void main() {
  vec3 p = position;
  float w = sin(p.x * 3.0 + uTime * 1.3 + uSeed) * sin(p.y * 3.4 + uTime * 1.1 + uSeed * 0.7)
          * sin(p.z * 2.8 + uTime * 0.9);
  p += normal * w * 0.045 * uWobble;
  float g = sin(p.x * 9.0 + sin(p.y * 7.0 + uSeed) * 2.0) * sin(p.y * 8.0 + sin(p.z * 6.0) * 2.0)
          * sin(p.z * 9.0 + sin(p.x * 5.0 + uSeed) * 2.0);
  p += normal * g * 0.028 * uGyri;
  vG = g; vO = position;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = /* glsl */`
uniform vec3 uColor;
uniform float uTime, uGyri, uGlow, uAlpha, uGhost, uSeed;
varying vec3 vN, vV, vO;
varying float vG;
void main() {
  vec3 N = normalize(vN);
  float nv = clamp(abs(dot(N, vV)), 0.0, 1.0);
  float fres = pow(1.0 - nv, 2.0);
  // thin-film style rainbow that slides with the view angle and with time
  vec3 irid = 0.5 + 0.5 * cos(6.2831 * (fres * 1.15 + vO.y * 0.18 + uTime * 0.045 + uSeed * 0.1
              + vec3(0.0, 0.33, 0.67)));
  float light = 0.62 + 0.38 * dot(N, normalize(vec3(-0.35, 0.8, 0.5)));
  vec3 base = uColor * light;
  float groove = smoothstep(-0.2, 0.3, vG);
  base *= mix(1.0, 0.5 + 0.5 * groove, uGyri);
  float pulse = 0.5 + 0.5 * sin(uTime * 2.2 + uSeed);
  vec3 col = mix(base, irid, fres * 0.18) + fres * 0.12;
  col += uColor * uGlow * (0.22 + 0.3 * pulse);
  col += irid * uGlow * fres * 0.5;
  float a = mix(uAlpha, 1.0, fres * 0.38);
  if (uGhost > 0.5) {
    col = mix(uColor, irid, 0.6) * (0.6 + fres);
    a = fres * 0.42 + 0.025 + uGlow * 0.16;
  }
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}`;

// The brain itself is one fused surface, not a pile of spheres: every outer
// region is an ellipsoid in a distance field, joined with a smooth union so
// neighbouring lobes melt into each other the way they do in a real brain.
const MAX_PARTS = 18;
const MAX_SEGS = 10;
const SURF_VERT = /* glsl */`
varying vec3 vObj;
void main() {
  vObj = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const SURF_FRAG = /* glsl */`
precision highp float;
uniform vec3 uCam;
uniform float uTime;
uniform int uCount;
uniform vec3 uPos[${MAX_PARTS}];
uniform vec3 uRad[${MAX_PARTS}];
uniform vec3 uCol[${MAX_PARTS}];
uniform vec4 uLook[${MAX_PARTS}];   // alpha, glow, folds (negative = cerebellar stripes), rotation about z
uniform int uSegCount;
uniform vec3 uSegA[${MAX_SEGS}];
uniform vec3 uSegB[${MAX_SEGS}];
uniform vec4 uSegR[${MAX_SEGS}];    // radius at a, radius at b, alpha, glow
uniform vec3 uSegCol[${MAX_SEGS}];
varying vec3 vObj;

float gyri(vec3 p) {
  return sin(p.x * 21.0 + sin(p.y * 16.0) * 2.0) * sin(p.y * 19.0 + sin(p.z * 14.0) * 2.0)
       * sin(p.z * 21.0 + sin(p.x * 12.0) * 2.0);
}
float part(int i, vec3 p) {
  vec3 q = p - uPos[i];
  float c = cos(uLook[i].w), s = sin(uLook[i].w);
  q.xy = vec2(c * q.x + s * q.y, -s * q.x + c * q.y);
  vec3 r = max(uRad[i], vec3(0.002));
  float k0 = length(q / r), k1 = length(q / (r * r));
  float d = k0 * (k0 - 1.0) / max(k1, 1e-4);
  float f = uLook[i].z;
  // cortex folds in blotches; a cerebellum folds in fine parallel leaves
  return d - (f >= 0.0 ? f * 0.012 * gyri(q) : -f * 0.009 * sin(q.x * 52.0 + q.y * 16.0));
}
// a tapered, round-ended segment: nerve cords, tracts and stalks
float seg(int i, vec3 p) {
  vec3 a = uSegA[i], b = uSegB[i];
  float r1 = uSegR[i].x, r2 = uSegR[i].y;
  vec3 ba = b - a;
  float l2 = max(dot(ba, ba), 1e-6), rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1.0 / l2;
  vec3 pa = p - a;
  float y = dot(pa, ba), z = y - l2;
  vec3 xv = pa * l2 - ba * y;
  float x2 = dot(xv, xv), y2 = y * y * l2, z2 = z * z * l2;
  float k = sign(rr) * rr * rr * x2;
  if (sign(z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
  if (sign(y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
  return (sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
float map(vec3 p) {
  float d = 1e9;
  for (int i = 0; i < ${MAX_PARTS}; i++) {
    if (i >= uCount) break;
    d = smin(d, part(i, p), 0.07);
  }
  for (int i = 0; i < ${MAX_SEGS}; i++) {
    if (i >= uSegCount) break;
    d = smin(d, seg(i, p), 0.05);
  }
  return d;
}
void main() {
  vec3 rd = normalize(vObj - uCam);
  float t = max(length(vObj - uCam) - 0.02, 0.0), tmax = t + 5.4;
  float d = 1.0;
  bool hit = false;
  for (int k = 0; k < 44; k++) {
    d = map(uCam + rd * t);
    if (d < 0.0025) { hit = true; break; }
    t += d * 0.9;
    if (t > tmax) break;
  }
  if (!hit) discard;
  vec3 p = uCam + rd * t;
  vec2 e = vec2(0.004, -0.004);
  vec3 n = normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));

  // each region tints the surface near it
  vec3 col = vec3(0.0); vec3 look = vec3(0.0); float wsum = 0.0;
  for (int i = 0; i < ${MAX_PARTS}; i++) {
    if (i >= uCount) break;
    float w = exp(-max(part(i, p), 0.0) * 34.0);
    col += uCol[i] * w; look += vec3(uLook[i].xy, abs(uLook[i].z)) * w; wsum += w;
  }
  for (int i = 0; i < ${MAX_SEGS}; i++) {
    if (i >= uSegCount) break;
    float w = exp(-max(seg(i, p), 0.0) * 34.0);
    col += uSegCol[i] * w; look += vec3(uSegR[i].zw, 0.0) * w; wsum += w;
  }
  col /= max(wsum, 1e-4); look /= max(wsum, 1e-4);

  // lit the same way as the real meshes, so the two kinds of model sit together
  vec3 L = normalize(vec3(-0.35, 0.8, 0.5));
  float nv = clamp(dot(n, -rd), 0.0, 1.0);
  float fres = pow(1.0 - nv, 2.4);
  vec3 irid = 0.5 + 0.5 * cos(6.2831 * (fres * 1.1 + uTime * 0.045 + vec3(0.0, 0.33, 0.67)));
  float light = 0.5 + 0.5 * dot(n, L);
  // soft shadow where lobes meet, from how crowded the field is just off the surface
  float occ = clamp(map(p + n * 0.09) / 0.09, 0.0, 1.0);
  float groove = mix(1.0, 0.55 + 0.45 * smoothstep(-0.25, 0.3, gyri(p)), min(look.z, 1.0));
  vec3 base = col * (0.34 + 0.76 * light) * mix(0.55, 1.08, occ) * groove;
  float spec = pow(max(dot(reflect(rd, n), L), 0.0), 22.0) * occ;
  float pulse = 0.5 + 0.5 * sin(uTime * 2.2);
  vec3 outc = mix(base, irid, fres * 0.3) + fres * 0.1 + spec * 0.22 + col * look.y * (0.16 + 0.2 * pulse);
  // a part that is not the one being read about turns to clear glass
  float glass = 1.0 - smoothstep(0.15, 0.6, look.x);
  outc = mix(outc, mix(col, irid, 0.5) * (0.75 + fres), glass);
  float alpha = mix(mix(look.x, 1.0, fres * 0.6), fres * 0.5 + 0.09, glass);
  gl_FragColor = vec4(outc, alpha);
  #include <colorspace_fragment>
}`;

// Real anatomy, where a stop has it: measured meshes packed by
// tools/build_meshes.py. Folds are shaded from the mesh's own geometry, and a
// cortex can carry an atlas group per vertex so single areas can light up.
const REAL_VERT = /* glsl */`
attribute float aShade;
attribute float aGroup;
uniform float uHot[24];
uniform float uTint[24];
varying vec3 vN, vV;
varying float vShade, vHot, vTint;
void main() {
  int g = int(aGroup + 0.5);
  vShade = aShade; vHot = uHot[g]; vTint = uTint[g];
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;
const REAL_FRAG = /* glsl */`
uniform vec3 uColor, uTintColor;
uniform float uAlpha, uGlow, uTime, uAnyHot;
varying vec3 vN, vV;
varying float vShade, vHot, vTint;
void main() {
  vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 L = normalize(vec3(-0.35, 0.8, 0.5));
  float nv = clamp(dot(N, vV), 0.0, 1.0);
  float fres = pow(1.0 - nv, 2.4);
  vec3 irid = 0.5 + 0.5 * cos(6.2831 * (fres * 1.1 + uTime * 0.045 + vec3(0.0, 0.33, 0.67)));
  vec3 col = mix(uColor, uTintColor, vTint);
  float hot = max(uGlow, vHot);
  // with one area picked out, the rest of the surface steps back to grey
  col = mix(col, vec3(dot(col, vec3(0.333))) * 0.78, uAnyHot * (1.0 - vHot));
  float light = 0.5 + 0.5 * dot(N, L);
  float fold = mix(0.3, 1.14, smoothstep(0.12, 0.8, vShade));
  vec3 base = col * (0.34 + 0.76 * light) * fold;
  float spec = pow(max(dot(reflect(-vV, N), L), 0.0), 22.0) * vShade;
  float pulse = 0.5 + 0.5 * sin(uTime * 2.2);
  vec3 outc = mix(base, irid, fres * 0.3) + fres * 0.1 + spec * 0.22 + col * hot * (0.16 + 0.2 * pulse) * fold;
  float solid = max(smoothstep(0.15, 0.6, uAlpha), vHot);
  outc = mix(mix(col, irid, 0.5) * (0.75 + fres), outc, solid);
  gl_FragColor = vec4(outc, mix(fres * 0.4 + 0.04, 1.0, solid) * smoothstep(0.0, 0.12, uAlpha + vHot));
  #include <colorspace_fragment>
}`;

export function createScene(canvas, opts = {}) {
  const reduced = !!opts.reduced;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch (e) {
    return null;
  }
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const DIST = 9;
  camera.position.set(0, 0, DIST);

  const root = new THREE.Group();     // placed and sized to the stage frame
  const spin = new THREE.Group();     // user rotation
  root.add(spin);
  scene.add(root);

  // ---- blobs ----
  const sphere = new THREE.SphereGeometry(1, 56, 40);
  const blobs = new Map();
  const colorCache = {};
  const colorOf = r => colorCache[r] || (colorCache[r] = new THREE.Color(REGION_COLORS[r] || "#cfe"));

  function makeBlob(key) {
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false,
      uniforms: {
        uTime: { value: 0 }, uGyri: { value: 0 }, uWobble: { value: reduced ? 0 : 1 },
        uSeed: { value: (blobs.size * 1.618) % 6.28 }, uColor: { value: new THREE.Color("#fff") },
        uGlow: { value: 0 }, uAlpha: { value: 0.6 }, uGhost: { value: 0 },
      },
    });
    const mesh = new THREE.Mesh(sphere, mat);
    mesh.scale.setScalar(0.0001);
    mesh.userData.key = key;
    spin.add(mesh);
    const b = {
      key, mesh, mat, live: false, region: null, struct: null, ghost: false, inner: false,
      p: new THREE.Vector3(), s: new THREE.Vector3(0, 0, 0), pv: new THREE.Vector3(), sv: new THREE.Vector3(),
      tp: new THREE.Vector3(), ts: new THREE.Vector3(0, 0, 0), rz: 0, trz: 0,
      gyri: 0, tgyri: 0, glow: 0, tglow: 0, alpha: 0.6, talpha: 0.6, kick: 0,
      tcolor: new THREE.Color("#fff"), fresh: true, fused: false,
    };
    blobs.set(key, b);
    return b;
  }

  // ---- the fused surface ----
  const surfU = {
    uCam: { value: new THREE.Vector3() }, uTime: { value: 0 }, uCount: { value: 0 },
    uPos: { value: Array.from({ length: MAX_PARTS }, () => new THREE.Vector3()) },
    uRad: { value: Array.from({ length: MAX_PARTS }, () => new THREE.Vector3(0.002, 0.002, 0.002)) },
    uCol: { value: Array.from({ length: MAX_PARTS }, () => new THREE.Color()) },
    uLook: { value: Array.from({ length: MAX_PARTS }, () => new THREE.Vector4()) },
    uSegCount: { value: 0 },
    uSegA: { value: Array.from({ length: MAX_SEGS }, () => new THREE.Vector3()) },
    uSegB: { value: Array.from({ length: MAX_SEGS }, () => new THREE.Vector3()) },
    uSegR: { value: Array.from({ length: MAX_SEGS }, () => new THREE.Vector4()) },
    uSegCol: { value: Array.from({ length: MAX_SEGS }, () => new THREE.Color()) },
  };
  const segs = new Map();
  function makeSeg(key, l) {
    const g = { key, live: false, region: null, struct: null,
      a: new THREE.Vector3(...l.a), b: new THREE.Vector3(...l.b), ta: new THREE.Vector3(), tb: new THREE.Vector3(),
      r1: 0, r2: 0, tr1: 0, tr2: 0, alpha: 0.9, talpha: 0.9, glow: 0, tglow: 0,
      color: new THREE.Color(), tcolor: new THREE.Color() };
    segs.set(key, g);
    return g;
  }
  const surface = new THREE.Mesh(new THREE.SphereGeometry(2.2, 32, 20), new THREE.ShaderMaterial({
    vertexShader: SURF_VERT, fragmentShader: SURF_FRAG, uniforms: surfU, transparent: true, depthWrite: false,
  }));
  surface.renderOrder = 2;
  surface.frustumCulled = false;
  spin.add(surface);
  const camLocal = new THREE.Vector3();
  let bound = 2.2, boundTarget = 2.2;

  // ---- beads ----
  const beadGeo = new THREE.IcosahedronGeometry(1, 1);
  const beadMat = new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const beadMesh = new THREE.InstancedMesh(beadGeo, beadMat, MAX_BEADS);
  beadMesh.frustumCulled = false;
  beadMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX_BEADS * 3), 3);
  spin.add(beadMesh);
  const M = beadMesh.instanceMatrix.array;
  const C = beadMesh.instanceColor.array;
  for (let i = 0; i < MAX_BEADS; i++) { M[i * 16 + 15] = 1; }
  // current and target, flat for speed: x y z s r g b
  const cur = new Float32Array(MAX_BEADS * 7);
  const tgt = new Float32Array(MAX_BEADS * 7);
  const meta = new Array(MAX_BEADS).fill(null);
  for (let i = 0; i < MAX_BEADS; i++) {
    const a = i * 2.39996, r = 0.2 + (i % 17) / 17 * 0.6;
    cur[i * 7] = Math.cos(a) * r; cur[i * 7 + 1] = ((i * 0.618) % 1 - 0.5) * 1.6; cur[i * 7 + 2] = Math.sin(a) * r;
  }

  // ---- real anatomy ----
  const reals = new Map();   // stop id -> built meshes
  let real = null;           // the one on stage
  const realRoot = new THREE.Group();
  spin.add(realRoot);
  function buildReal(id, man, buf) {
    const group = new THREE.Group();
    group.visible = false;
    realRoot.add(group);
    const chunks = man.chunks.map(rec => {
      const q = new Int16Array(buf, rec.pos, rec.verts * 3);
      const pos = new Float32Array(rec.verts * 3);
      for (let i = 0; i < pos.length; i++) pos[i] = q[i] * man.scale;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("aShade", new THREE.BufferAttribute(new Uint8Array(buf, rec.shade, rec.verts), 1, true));
      const groups = rec.groups != null ? new Uint8Array(buf, rec.groups, rec.verts) : new Uint8Array(rec.verts);
      geo.setAttribute("aGroup", new THREE.BufferAttribute(groups, 1));
      geo.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, rec.index, rec.tris * 3), 1));
      geo.computeVertexNormals();
      const tint = new Float32Array(24);
      if (rec.groups != null && man.emphasis) man.emphasis.groups.forEach(g => { tint[g] = 1; });
      const mat = new THREE.ShaderMaterial({
        vertexShader: REAL_VERT, fragmentShader: REAL_FRAG, side: THREE.DoubleSide,
        uniforms: {
          uColor: { value: colorOf(rec.region).clone() }, uTintColor: { value: new THREE.Color("#ffc46b") },
          uAlpha: { value: 0 }, uGlow: { value: 0 }, uTime: { value: 0 }, uAnyHot: { value: 0 },
          uHot: { value: new Float32Array(24) }, uTint: { value: tint },
        },
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = rec.inner ? 1 : 2;
      group.add(mesh);
      return { rec, mesh, mat, groups: rec.groups != null ? groups : null, alpha: 0, talpha: 0, glow: 0, tglow: 0,
        hot: new Float32Array(24), thot: new Float32Array(24), anyHot: 0, tanyHot: 0 };
    });
    const built = { id, man, group, chunks, grow: 0.86 };
    reals.set(id, built);
    return built;
  }
  function lookReal() {
    if (!real) return;
    const man = real.man, gs = man.group_structs || {}, cs = man.chunk_structs || {};
    const hotGroups = focus && gs[focus.struct] ? gs[focus.struct] : null;
    const hitChunk = c => !!focus && (c.rec.struct === focus.struct || (cs[focus.struct] || []).includes(c.rec.name)
      || (focus.byRegion && c.rec.region === focus.region));
    const soft = !!(focus && focus.soft);
    const innerHit = !soft && real.chunks.some(c => c.rec.inner && hitChunk(c));
    real.chunks.forEach(c => {
      const hit = hitChunk(c), grouped = !!(hotGroups && c.groups);
      c.thot.fill(0);
      if (grouped) hotGroups.forEach(g => { c.thot[g] = 1; });
      c.tanyHot = grouped && !soft ? 1 : 0;
      if (c.rec.inner) { c.talpha = hit && !soft ? 1 : 0; c.tglow = hit ? 0.7 : 0; }
      else if (soft) { c.talpha = 1; c.tglow = hit && !grouped ? 0.6 : 0; }
      else if (!focus) { c.talpha = 1; c.tglow = 0; }
      else if (hit) { c.talpha = 1; c.tglow = grouped ? 0 : 0.7; }
      else { c.talpha = innerHit ? 0.16 : grouped ? 1 : hotGroups ? 1 : 0.16; c.tglow = 0; }
    });
  }
  function setReal(id, man, buf) {
    if (real) { real.group.visible = false; real = null; }
    if (!id) return;
    real = reals.get(id) || buildReal(id, man, buf);
    real.group.visible = true;
    real.grow = 0.86;
    real.chunks.forEach(c => { c.alpha = 0; c.glow = 0; });
    lookReal();
  }

  let featured = null;   // { structs:Set, regions:Set } pulsing softly at this stop
  let focus = null;      // { struct, region } lit hard, everything else dimmed
  let yaw = 0.4, pitch = 0.2, tyaw = 0.4, tpitch = 0.2, vyaw = 0, dragging = false;
  let frame = { cx: 0, cy: 0, size: 300 };
  let W = 1, H = 1;

  function hits(item) {
    if (!focus) return false;
    if (focus.struct && item.struct === focus.struct) return true;
    return !!focus.byRegion && item.region === focus.region;
  }
  function isFeatured(item) {
    if (!featured) return false;
    return (item.struct && featured.structs.has(item.struct)) || featured.regions.has(item.region);
  }

  function applyLook() {
    const soft = !!(focus && focus.soft);
    lookReal();
    blobs.forEach(b => {
      if (!b.live) return;
      const hit = hits(b), feat = isFeatured(b);
      b.tglow = hit ? 1 : focus ? 0 : feat ? 0.32 : 0;
      const base = b.inner ? (feat ? 0.5 : 0.16) : 0.9;
      b.talpha = !focus ? base : hit ? 0.96 : soft ? (b.inner ? 0.1 : 0.9) : b.inner ? 0.06 : 0.16;
    });
    for (let i = 0; i < MAX_BEADS; i++) {
      const m = meta[i];
      if (!m) continue;
      const hit = hits(m);
      m.gain = focus ? (hit ? 1.5 : soft ? 0.7 : 0.22) : 1;
    }
    segs.forEach(g => {
      if (!g.live) return;
      const hit = hits(g);
      g.tglow = hit ? 1 : focus ? 0 : isFeatured(g) && g.struct ? 0.32 : 0;
      g.talpha = !focus || hit || soft ? 0.9 : 0.16;
    });
  }

  function setModel(model, instant) {
    const seen = new Set();
    for (const p of model.parts) {
      const b = blobs.get(p.key) || makeBlob(p.key);
      seen.add(p.key);
      b.live = true; b.region = p.region; b.struct = p.struct; b.ghost = p.ghost; b.inner = p.inner;
      b.tp.set(p.p[0], p.p[1], p.p[2]);
      b.ts.set(p.s[0], p.s[1], p.s[2]);
      b.trz = p.rz; b.tgyri = p.gyri;
      b.tcolor.copy(colorOf(p.region));
      b.mat.uniforms.uGhost.value = p.ghost ? 1 : 0;
      b.mesh.renderOrder = p.ghost ? 4 : 3;
      b.fused = !p.ghost && !p.inner;
      if (b.fresh) {            // a new part swells up in place, it does not fly in
        b.p.copy(b.tp); b.rz = b.trz; b.mat.uniforms.uColor.value.copy(b.tcolor); b.fresh = false;
      }
      if (b.s.lengthSq() < 1e-6) { b.p.copy(b.tp); b.rz = b.trz; b.mat.uniforms.uColor.value.copy(b.tcolor); }
    }
    blobs.forEach(b => { if (!seen.has(b.key)) { b.live = false; b.ts.set(0, 0, 0); } });
    const seenSeg = new Set();
    for (const l of model.limbs || []) {
      const fresh = !segs.has(l.key), g = segs.get(l.key) || makeSeg(l.key, l);
      seenSeg.add(l.key);
      g.live = true; g.region = l.region; g.struct = l.struct;
      g.ta.set(...l.a); g.tb.set(...l.b); g.tr1 = l.r1; g.tr2 = l.r2;
      g.tcolor.copy(colorOf(l.region));
      if (fresh || g.r1 + g.r2 < 1e-4) { g.a.copy(g.ta); g.b.copy(g.tb); g.color.copy(g.tcolor); }
    }
    segs.forEach(g => { if (!seenSeg.has(g.key)) { g.live = false; g.tr1 = 0; g.tr2 = 0; } });
    let reach = 0.5;
    for (const p of model.parts) if (!p.ghost && !p.inner) reach = Math.max(reach, Math.hypot(...p.p) + Math.max(...p.s));
    for (const l of model.limbs || []) reach = Math.max(reach, Math.hypot(...l.a) + l.r1, Math.hypot(...l.b) + l.r2);
    boundTarget = Math.min(2.6, reach + 0.2);
    bound = Math.max(bound, boundTarget);     // grow at once; shrink only after the old shape has gone

    const n = Math.min(model.beads.length, MAX_BEADS);
    for (let i = 0; i < MAX_BEADS; i++) {
      const o = i * 7;
      if (i < n) {
        const d = model.beads[i], c = colorOf(d.region);
        tgt[o] = d.x; tgt[o + 1] = d.y; tgt[o + 2] = d.z; tgt[o + 3] = d.s;
        tgt[o + 4] = c.r * d.dim; tgt[o + 5] = c.g * d.dim; tgt[o + 6] = c.b * d.dim;
        meta[i] = { region: d.region, struct: d.struct, w: d.w, g: d.g, gain: 1, cg: meta[i] ? meta[i].cg : 1 };
      } else {
        tgt[o + 3] = 0;
        meta[i] = null;
      }
    }
    tyaw = model.yaw; tpitch = model.pitch; vyaw = 0;
    focus = null;
    applyLook();
    if (instant || reduced) snap();
  }

  function snap() {
    blobs.forEach(b => {
      b.p.copy(b.tp); b.s.copy(b.ts); b.pv.set(0, 0, 0); b.sv.set(0, 0, 0); b.rz = b.trz;
      b.gyri = b.tgyri; b.glow = b.tglow; b.alpha = b.talpha; b.mat.uniforms.uColor.value.copy(b.tcolor);
    });
    cur.set(tgt);
    segs.forEach(g => { g.a.copy(g.ta); g.b.copy(g.tb); g.r1 = g.tr1; g.r2 = g.tr2; g.alpha = g.talpha; g.glow = g.tglow; g.color.copy(g.tcolor); });
    yaw = tyaw; pitch = tpitch;
    if (real) { real.grow = 1; real.chunks.forEach(c => { c.alpha = c.talpha; c.glow = c.tglow; c.hot.set(c.thot); c.anyHot = c.tanyHot; }); }
  }

  // ---- interaction: drag to turn, tap to pick ----
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let down = null;
  canvas.addEventListener("pointerdown", e => {
    down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
    dragging = true; vyaw = 0;
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", e => {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!down.moved && Math.hypot(dx, dy) > 6) down.moved = true;
    if (down.moved) {
      const k = 0.0075;
      tyaw += (e.clientX - (down.lx ?? down.x)) * k;
      tpitch = Math.max(-0.9, Math.min(0.9, tpitch + (e.clientY - (down.ly ?? down.y)) * k));
      vyaw = (e.clientX - (down.lx ?? down.x)) * k;
    }
    down.lx = e.clientX; down.ly = e.clientY;
  });
  function up(e) {
    if (!down) return;
    const tap = !down.moved && performance.now() - down.t < 500;
    dragging = false;
    if (tap && opts.onPick) {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      if (real) {
        const hits = ray.intersectObjects(real.chunks.filter(c => c.alpha > 0.5).map(c => c.mesh), false);
        if (!hits.length) return void (opts.onPick(null), (down = null));
        const c = real.chunks.find(k => k.mesh === hits[0].object);
        let struct = c.rec.struct || null;
        if (!struct && c.groups) {
          const g = c.groups[hits[0].face.a], gs = real.man.group_structs || {};
          struct = Object.keys(gs).find(k => gs[k].includes(g)) || null;
        }
        opts.onPick({ region: c.rec.region, struct });
        down = null;
        return;
      }
      const list = [];
      blobs.forEach(b => { if (b.live && !b.ghost) list.push(b.mesh); });
      const found = ray.intersectObjects(list, false);
      // prefer a part that tells a story at this stop over the shell around it
      let pick = null;
      for (const f of found) {
        const b = blobs.get(f.object.userData.key);
        if (!pick) pick = b;
        if (b.struct || (featured && featured.regions.has(b.region))) { pick = b; break; }
      }
      if (pick) { pick.kick = 1; opts.onPick({ region: pick.region, struct: pick.struct }); }
      else opts.onPick(null);
    }
    down = null;
  }
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", () => { down = null; dragging = false; });

  // The surface costs most per pixel. If frames run slow, draw fewer pixels
  // rather than fewer frames; never below one canvas pixel per CSS pixel.
  let quality = 1.5, slow = 0, frames = 0;
  function watchSpeed(dt) {
    if (++frames < 40) return;            // let loading settle first
    slow = dt > 0.03 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 45 && quality > 1) { quality = Math.max(1, quality - 0.25); slow = 0; frames = 0; resize(); }
  }

  // ---- layout ----
  function layout() {
    const wpp = 2 * DIST * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / H;
    root.position.set((frame.cx - W / 2) * wpp, -(frame.cy - H / 2) * wpp, 0);
    root.scale.setScalar(frame.size * 0.5 * wpp * 0.94);
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    // the surface is ray-marched per pixel, so cap the density to keep phones smooth
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    layout();
  }
  function setFrame(f) { frame = f; layout(); }

  // ---- the loop ----
  let last = performance.now(), time = 0, raf = 0, running = true;
  const tmpC = new THREE.Color();
  function tick(now) {
    raf = running ? requestAnimationFrame(tick) : 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    watchSpeed(dt);

    if (!dragging && !reduced) {
      tyaw += vyaw; vyaw *= Math.pow(0.02, dt);
    }
    const idle = reduced ? 0 : Math.sin(time * 0.35) * 0.22;
    const e = 1 - Math.exp(-dt * 7);
    yaw += (tyaw - yaw) * e; pitch += (tpitch - pitch) * e;
    spin.rotation.set(pitch, yaw + idle, 0, "XYZ");
    spin.position.y = reduced ? 0 : Math.sin(time * 0.8) * 0.02;

    const damp = Math.exp(-dt * 11), kS = 90, kP = 60, eu = 1 - Math.exp(-dt * 6);
    let nSurf = 0;
    blobs.forEach(b => {
      // spring, slightly under-damped, so parts settle with a soft overshoot
      b.sv.x = (b.sv.x + (b.ts.x - b.s.x) * kS * dt) * damp;
      b.sv.y = (b.sv.y + (b.ts.y - b.s.y) * kS * dt) * damp;
      b.sv.z = (b.sv.z + (b.ts.z - b.s.z) * kS * dt) * damp;
      b.s.addScaledVector(b.sv, dt);
      b.pv.x = (b.pv.x + (b.tp.x - b.p.x) * kP * dt) * damp;
      b.pv.y = (b.pv.y + (b.tp.y - b.p.y) * kP * dt) * damp;
      b.pv.z = (b.pv.z + (b.tp.z - b.p.z) * kP * dt) * damp;
      b.p.addScaledVector(b.pv, dt);
      b.rz += (b.trz - b.rz) * eu;
      b.gyri += (b.tgyri - b.gyri) * eu;
      b.glow += (b.tglow - b.glow) * eu;
      b.alpha += (b.talpha - b.alpha) * eu;
      b.kick *= Math.exp(-dt * 4.5);
      const k = 1 + Math.sin(b.kick * 9) * b.kick * 0.16;
      const sx = Math.max(b.s.x, 0.0001), sy = Math.max(b.s.y, 0.0001), sz = Math.max(b.s.z, 0.0001);
      b.mesh.visible = sx > 0.002 && !b.fused;
      b.mesh.position.copy(b.p);
      b.mesh.scale.set(sx * k, sy * (2 - k), sz * k);
      b.mesh.rotation.z = b.rz;
      const u = b.mat.uniforms;
      u.uTime.value = time; u.uGyri.value = b.gyri; u.uGlow.value = b.glow; u.uAlpha.value = b.alpha;
      u.uColor.value.lerp(b.tcolor, eu);
      if (b.fused && sx > 0.004 && nSurf < MAX_PARTS) {
        surfU.uPos.value[nSurf].copy(b.p);
        surfU.uRad.value[nSurf].copy(b.mesh.scale);
        surfU.uCol.value[nSurf].copy(u.uColor.value);
        surfU.uLook.value[nSurf].set(b.alpha, b.glow, b.gyri, b.rz);
        nSurf++;
      }
    });
    if (real) {
      real.grow += (1 - real.grow) * (1 - Math.exp(-dt * 5));
      real.group.scale.setScalar(real.grow);
      real.chunks.forEach(c => {
        c.alpha += (c.talpha - c.alpha) * eu; c.glow += (c.tglow - c.glow) * eu; c.anyHot += (c.tanyHot - c.anyHot) * eu;
        for (let g = 0; g < 24; g++) c.hot[g] += (c.thot[g] - c.hot[g]) * eu;
        const u = c.mat.uniforms, solid = c.alpha > 0.97;
        u.uAlpha.value = c.alpha; u.uGlow.value = c.glow; u.uTime.value = time; u.uAnyHot.value = c.anyHot;
        u.uHot.value.set(c.hot);
        c.mesh.visible = c.alpha > 0.01;
        if (c.mat.transparent === solid) { c.mat.transparent = !solid; c.mat.depthWrite = solid; c.mat.needsUpdate = true; }
      });
    }
    let nSeg = 0;
    segs.forEach(g => {
      g.a.lerp(g.ta, eu); g.b.lerp(g.tb, eu);
      g.r1 += (g.tr1 - g.r1) * eu; g.r2 += (g.tr2 - g.r2) * eu;
      g.alpha += (g.talpha - g.alpha) * eu; g.glow += (g.tglow - g.glow) * eu;
      g.color.lerp(g.tcolor, eu);
      if (g.r1 + g.r2 > 0.006 && nSeg < MAX_SEGS) {
        surfU.uSegA.value[nSeg].copy(g.a); surfU.uSegB.value[nSeg].copy(g.b);
        surfU.uSegR.value[nSeg].set(g.r1, g.r2, g.alpha, g.glow);
        surfU.uSegCol.value[nSeg].copy(g.color);
        nSeg++;
      }
    });
    surfU.uSegCount.value = nSeg;
    bound += (boundTarget - bound) * (1 - Math.exp(-dt * 1.2));
    surface.scale.setScalar(bound / 2.2);
    surfU.uCount.value = nSurf;
    surfU.uTime.value = time;
    surface.visible = nSurf + nSeg > 0;
    spin.updateMatrixWorld(true);
    surfU.uCam.value.copy(spin.worldToLocal(camLocal.copy(camera.position)));

    for (let i = 0; i < MAX_BEADS; i++) {
      const o = i * 7, m = meta[i];
      const rate = 1 - Math.exp(-dt * (2.6 + (i % 9) * 0.45));
      for (let k = 0; k < 7; k++) cur[o + k] += (tgt[o + k] - cur[o + k]) * rate;
      let s = cur[o + 3], gain = 0.75, bx = 0, by = 0;
      if (m) {
        m.cg += (m.gain - m.cg) * eu;
        // a signal running along each strand, or out across a net
        let d = (time * 0.32 + m.g) % 1 - m.w;
        d -= Math.round(d);
        const pulse = reduced ? 0 : Math.exp(-d * d * 90);
        gain = (0.5 + pulse * 0.95) * m.cg;
        s *= 1 + pulse * 0.45;
        if (!reduced) { bx = Math.sin(time * 1.1 + i * 1.7) * 0.004; by = Math.cos(time * 0.9 + i * 2.3) * 0.004; }
      }
      const q = i * 16;
      M[q] = s; M[q + 5] = s; M[q + 10] = s;
      M[q + 12] = cur[o] + bx; M[q + 13] = cur[o + 1] + by; M[q + 14] = cur[o + 2];
      C[i * 3] = cur[o + 4] * gain; C[i * 3 + 1] = cur[o + 5] * gain; C[i * 3 + 2] = cur[o + 6] * gain;
    }
    beadMesh.instanceMatrix.needsUpdate = true;
    beadMesh.instanceColor.needsUpdate = true;

    renderer.render(scene, camera);
  }

  resize();
  raf = requestAnimationFrame(tick);
  // drawing stops while the tab is hidden or a plate covers the stage
  let active = true;
  function updateVisibility() {
    running = active && !document.hidden;
    if (!running && raf) { cancelAnimationFrame(raf); raf = 0; }
    if (running && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  document.addEventListener("visibilitychange", updateVisibility);

  return {
    setActive(value) { active = value; updateVisibility(); },
    // where a point in model space lands on the page, and how many pixels one model unit spans
    toScreen(x, y, z) {
      const v = spin.localToWorld(new THREE.Vector3(x, y, z)).project(camera);
      const r = canvas.getBoundingClientRect();
      return { x: r.left + (v.x * 0.5 + 0.5) * r.width, y: r.top + (-v.y * 0.5 + 0.5) * r.height, unit: frame.size * 0.5 * 0.94 };
    },
    setReal,
    setModel, setFrame, resize,
    setFeatured(f) { featured = f; applyLook(); },
    setFocus(f) { focus = f; applyLook(); },
    kick(struct) { blobs.forEach(b => { if (b.live && b.struct === struct) b.kick = 1; }); },
  };
}

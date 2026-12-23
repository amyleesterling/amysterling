// Synthetic tissue generator for the ACE concept viewer.
// Everything produced here is procedural placeholder data. It is shaped like a
// 1 mm-thick coronal slab so the renderer has structure to show, but none of it
// is measured, and the channel patterns are not the markers used in the paper.
(function () {
  'use strict';

  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const CHANNELS = [
    { name: 'Ch 01', note: 'all neurons', color: '#9fb4c8', on: false },
    { name: 'Ch 02', note: 'upper cortical band + curved hippocampal layer', color: '#3fd0d4', on: true },
    { name: 'Ch 03', note: 'middle cortical band', color: '#7aa2ff', on: false },
    { name: 'Ch 04', note: 'deep cortical band', color: '#f2b84b', on: true },
    { name: 'Ch 05', note: 'deepest cortical band', color: '#c98a5a', on: false },
    { name: 'Ch 06', note: 'sparse scattered cells, deep-biased', color: '#ff6f91', on: false },
    { name: 'Ch 07', note: 'sparse scattered cells, upper-biased', color: '#ff9d6c', on: false },
    { name: 'Ch 08', note: 'sparse scattered cells, surface layer', color: '#d98cff', on: false },
    { name: 'Ch 09', note: 'evenly tiled support cells', color: '#5b7cff', on: true },
    { name: 'Ch 10', note: 'fiber-tract band', color: '#e8e2d0', on: false },
    { name: 'Ch 11', note: 'very sparse tiled cells', color: '#8fe3a1', on: false },
    { name: 'Ch 12', note: 'branching vessel-like network', color: '#ff5d73', on: true },
    { name: 'Ch 13', note: 'dense V-shaped granule layer', color: '#ffe9a8', on: true },
    { name: 'Ch 14', note: 'central nuclei', color: '#b07cff', on: true },
    { name: 'Ch 15', note: 'lateral patchy region', color: '#4fb7a0', on: false },
    { name: 'Ch 16', note: 'every cell (nuclear-style)', color: '#6f7f95', on: false }
  ];

  // Rows are channels, columns are the 16 synthetic cell classes below.
  // 0 upper ctx, 1 mid ctx, 2 deep ctx, 3 deepest ctx, 4-6 sparse classes,
  // 7 support, 8 tract, 9 very sparse, 10 vessel, 11 curved hippocampal layer,
  // 12 granule, 13 central nuclei, 14 lateral, 15 other neuron
  const NEURON = [0, 1, 2, 3, 4, 5, 6, 11, 12, 13, 14, 15];
  const E = [];
  for (let c = 0; c < 16; c++) E.push(new Float32Array(16));
  NEURON.forEach(t => { E[0][t] = 0.8; });
  E[1][0] = 0.9; E[1][11] = 0.7;
  E[2][1] = 0.95; E[2][13] = 0.4;
  E[3][2] = 0.9;
  E[4][3] = 0.9;
  E[5][4] = 0.95; E[6][5] = 0.95; E[7][6] = 0.95;
  E[8][7] = 0.9; E[9][8] = 0.9; E[10][9] = 0.95; E[11][10] = 0.95;
  E[12][12] = 0.95; E[12][11] = 0.25;
  E[13][13] = 0.9; E[14][14] = 0.9;
  for (let t = 0; t < 16; t++) E[15][t] = 0.7;

  const A = 3.4, B = 2.6, T = 1.0; // half-width, half-height, thickness (mm)

  function generate(n, seed) {
    const rand = rng(seed || 7);
    const gauss = () => {
      let u = 0; while (u === 0) u = rand();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * rand());
    };
    const pos = new Float32Array(n * 3);
    const type = new Uint8Array(n);
    let k = 0;
    const put = (x, y, z, t) => {
      if (k >= n) return;
      pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; type[k] = t; k++;
    };
    const pick = (table) => {
      let r = rand();
      for (let i = 0; i < table.length; i += 2) { r -= table[i + 1]; if (r <= 0) return table[i]; }
      return table[table.length - 2];
    };
    const glia = [7, 0.55, 8, 0.2, 9, 0.15, 10, 0.1];

    // Thin, dense layers and the vessel network are placed parametrically.
    const nCA = Math.floor(n * 0.05), nDG = Math.floor(n * 0.045), nVes = Math.floor(n * 0.05);
    for (let i = 0; i < nCA; i++) {
      const side = rand() < 0.5 ? -1 : 1;
      const a = -0.5 + rand() * 3.5; // radians along the arc
      const r = 0.72 + gauss() * 0.022;
      put(side * (1.3 + Math.cos(a) * r), 0.5 + Math.sin(a) * r * 0.72, (rand() - 0.5) * T, 11);
    }
    for (let i = 0; i < nDG; i++) {
      const side = rand() < 0.5 ? -1 : 1;
      const a = 3.5 + rand() * 2.6;
      const r = 0.34 + gauss() * 0.02;
      put(side * (1.05 + Math.cos(a) * r), 0.52 + Math.sin(a) * r * 0.8, (rand() - 0.5) * T, 12);
    }
    const perVessel = 90;
    for (let v = 0; v < nVes / perVessel; v++) {
      const ang = rand() * Math.PI * 1.2 - 0.1 * Math.PI;
      let x = Math.cos(ang) * A * 0.98, y = Math.sin(ang) * B * 0.98, z = (rand() - 0.5) * T;
      let dx = -Math.cos(ang), dy = -Math.sin(ang), dz = gauss() * 0.15;
      for (let s = 0; s < perVessel; s++) {
        dx += gauss() * 0.12; dy += gauss() * 0.12; dz += gauss() * 0.1;
        const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
        x += dx * 0.022; y += dy * 0.022; z += dz * 0.022;
        if (z > T / 2 || z < -T / 2) { dz = -dz; z = Math.max(-T / 2, Math.min(T / 2, z)); }
        if ((x / A) * (x / A) + (y / B) * (y / B) > 1) break;
        put(x + gauss() * 0.004, y + gauss() * 0.004, z + gauss() * 0.004, 10);
      }
    }

    // Everything else by rejection sampling inside the outline.
    while (k < n) {
      const x = (rand() * 2 - 1) * A, y = (rand() * 2 - 1) * B, z = (rand() - 0.5) * T;
      const r = Math.sqrt((x / A) * (x / A) + (y / B) * (y / B));
      if (r > 1) continue;
      const u = Math.abs(x);
      const dorsal = y / B > -0.35;
      if (dorsal && r > 0.7 && u < 0.05 && y > 0) continue; // midline fissure
      let dens, table;
      if (dorsal && r > 0.8) {
        const f = (1 - r) / 0.2;
        if (f < 0.08) { dens = 0.15; table = [6, 0.5, 7, 0.4, 10, 0.1]; }
        else {
          const layer = f < 0.35 ? 0 : f < 0.48 ? 1 : f < 0.7 ? 2 : 3;
          dens = [0.9, 1, 0.7, 0.85][layer];
          const inA = 0.02 + 0.05 * f, inB = 0.07 - 0.05 * f;
          table = [layer, 0.76, 4, inA, 5, inB, 7, 0.08, 9, 0.03, 8, 0.02, 10, 0.02];
        }
      } else if (dorsal && r > 0.75) {
        dens = 0.3; table = [8, 0.7, 7, 0.15, 9, 0.1, 10, 0.05];
      } else {
        const hx = (u - 1.25) / 1.0, hy = (y - 0.5) / 0.75;
        const tx = (u - 0.8) / 0.9, ty = (y + 0.5) / 0.6;
        if (hx * hx + hy * hy < 1) { dens = 0.18; table = [7, 0.5, 5, 0.15, 9, 0.15, 8, 0.1, 10, 0.1]; }
        else if (tx * tx + ty * ty < 1) {
          const patch = Math.sin(u * 7.1) * Math.cos(y * 6.3 + 1.7);
          dens = 0.5 + 0.25 * patch; table = [13, 0.72, 4, 0.06, 7, 0.12, 8, 0.05, 9, 0.03, 10, 0.02];
        } else if (u > 1.7 && y > -1.3 && y < 0.3) {
          const patch = Math.sin(u * 9 + y * 4) * Math.sin(y * 8 - u * 3);
          dens = patch > 0.25 ? 0.25 : 0.75; table = [14, 0.74, 4, 0.05, 7, 0.11, 8, 0.05, 9, 0.03, 10, 0.02];
        } else { dens = 0.5; table = [15, 0.7, 4, 0.05, 7, 0.13, 8, 0.06, 9, 0.04, 10, 0.02]; }
      }
      if (rand() > dens) continue;
      let t = pick(table);
      if (t === -1) t = pick(glia);
      put(x, y, z, t);
    }

    const inten = new Uint8Array(n * 16);
    for (let i = 0; i < n; i++) {
      const t = type[i];
      const cellGain = Math.exp(gauss() * 0.25);
      for (let c = 0; c < 16; c++) {
        const v = E[c][t] * cellGain * Math.exp(gauss() * 0.2) + rand() * 0.05;
        inten[i * 16 + c] = Math.max(0, Math.min(255, Math.round(v * 255)));
      }
    }
    return {
      n, pos, inten, nch: 16,
      channels: CHANNELS.map(c => Object.assign({ thr: 0.25, gain: 1 }, c)),
      bounds: { min: [-A, -B, -T / 2], max: [A, B, T / 2] },
      provenance: 'synthetic'
    };
  }

  // Imported point table:
  // { "units": "mm" | "um", "channels": ["name", ...], "cells": [[x, y, z, i1, ..., iN], ...] }
  function fromTable(obj) {
    if (!obj || !Array.isArray(obj.cells) || !obj.cells.length) throw new Error('No "cells" array found.');
    const scale = obj.units === 'um' ? 0.001 : 1;
    const first = obj.cells[0];
    if (!Array.isArray(first) || first.length < 4) throw new Error('Each cell needs [x, y, z, intensity...].');
    const nch = Math.min(16, first.length - 3), n = obj.cells.length;
    const pos = new Float32Array(n * 3), raw = new Float32Array(n * nch);
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    const cmax = new Float32Array(nch);
    for (let i = 0; i < n; i++) {
      const row = obj.cells[i];
      for (let d = 0; d < 3; d++) {
        const v = +row[d] * scale;
        if (!isFinite(v)) throw new Error('Non-numeric coordinate in row ' + i + '.');
        pos[i * 3 + d] = v; if (v < min[d]) min[d] = v; if (v > max[d]) max[d] = v;
      }
      for (let c = 0; c < nch; c++) {
        const v = Math.max(0, +row[3 + c] || 0);
        raw[i * nch + c] = v; if (v > cmax[c]) cmax[c] = v;
      }
    }
    const ctr = [0, 1, 2].map(d => (min[d] + max[d]) / 2);
    for (let i = 0; i < n; i++) for (let d = 0; d < 3; d++) pos[i * 3 + d] -= ctr[d];
    const inten = new Uint8Array(n * 16);
    for (let i = 0; i < n; i++) for (let c = 0; c < nch; c++) {
      inten[i * 16 + c] = cmax[c] > 0 ? Math.round(raw[i * nch + c] / cmax[c] * 255) : 0;
    }
    const channels = [];
    for (let c = 0; c < nch; c++) {
      channels.push({
        name: String((obj.channels && obj.channels[c]) || 'Ch ' + (c + 1)).slice(0, 40),
        note: 'imported, scaled to its own maximum', color: CHANNELS[c].color, on: c < 6, thr: 0.25, gain: 1
      });
    }
    return {
      n, pos, inten, nch, channels,
      bounds: { min: min.map((v, d) => v - ctr[d]), max: max.map((v, d) => v - ctr[d]) },
      provenance: 'imported'
    };
  }

  window.ACEData = { generate, fromTable };
})();

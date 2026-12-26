import * as T from "./mister-three.js";
const ink = 0x233446,
  black = 0x141f2a,
  silver = 0xb8c9d2,
  brass = 0xe6a53e,
  gold = 0xffcd65,
  blue = 0x2473b8,
  green = 0x087669,
  milk = 0xf1efe4,
  red = 0xd64936,
  aqua = 0x299eaa,
  wood = 0xb57444,
  pi = Math.PI;
const materials = new Map(),
  shapes = new Map();
function texture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#cb8957";
  ctx.fillRect(0, 0, 256, 256);
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 3900; i++) {
    ctx.fillStyle = ["#59261185", "#88351170", "#fbd79c90", "#3e201865"][i % 4];
    ctx.fillRect(rand() * 256, rand() * 256, rand() * 5, rand() * 21);
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
function mat(c) {
  if (!materials.has(c)) {
    const metal = [brass, silver, gold].includes(c),
      glass = c === "glass";
    materials.set(
      c,
      new T.MeshStandardMaterial({
        color: glass ? 0x91dce5 : c === wood ? 0xffffff : c,
        map: c === wood ? texture() : null,
        metalness: metal ? 0.48 : 0.06,
        roughness: metal ? 0.26 : 0.5,
        transparent: glass,
        opacity: glass ? 0.32 : 1,
        depthWrite: !glass,
      }),
    );
  }
  return materials.get(c);
}
function geometry(key, make) {
  if (!shapes.has(key)) shapes.set(key, make());
  return shapes.get(key);
}
const v = (...p) => new T.Vector3(...p);
export function model(id) {
  const root = new T.Group();
  let g;
  function layer(name, x = 0, y = 0, z = 0, link) {
    g = new T.Group();
    g.name = name;
    g.userData = { delta: v(x, y, z), link };
    root.add(g);
    return g;
  }
  function mesh(geo, c, x, y, z) {
    const m = new T.Mesh(geo, mat(c));
    g.add(m);
    m.position.set(x, y, z);
    return m;
  }
  function box(c, x, y, z, w, h, d, r = 0.045) {
    r = Math.min(r, w / 3, h / 3, d / 3);
    return mesh(
      geometry([w, h, d, r].join(), () =>
        r
          ? new T.RoundedBoxGeometry(w, h, d, 2, r)
          : new T.BoxGeometry(w, h, d),
      ),
      c,
      x,
      y,
      z,
    );
  }
  function cyl(c, x, y, z, r, l, axis = "y", n = 36, r2 = r) {
    const m = mesh(
      geometry(
        "c" + [r, l, n, r2].join(),
        () => new T.CylinderGeometry(r, r2, l, n),
      ),
      c,
      x,
      y,
      z,
    );
    if (axis === "x") m.rotation.z = -pi / 2;
    if (axis === "z") m.rotation.x = pi / 2;
    return m;
  }
  function oval(c, x, y, z, w, h, d) {
    const m = mesh(
      geometry("o", () => new T.SphereGeometry(1, 24, 14)),
      c,
      x,
      y,
      z,
    );
    m.scale.set(w, h, d);
    return m;
  }
  function pipe(c, r, ...pts) {
    const geo = new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((p) => v(...p))),
      Math.max(24, pts.length * 3),
      r,
      10,
      false,
    );
    geo.userData.temp = true;
    return mesh(geo, c, 0, 0, 0);
  }
  const sides = [-1, 1];
  function screws(x, y, z) {
    for (let s of sides)
      for (let t of sides) {
        cyl(silver, s * x, t * y, z, 0.086, 0.07, "z");
        box(ink, s * x, t * y, z + 0.037, 0.12, 0.018, 0.009, 0).rotation.z =
          s * t * 0.6;
      }
  }
  function nozzle() {
    layer("Inlet", 0, 1.85);
    cyl(brass, 0, 0.87, 0, 0.36, 0.65);
    for (let i = 0; i < 6; i++) cyl(gold, 0, 0.65 + i * 0.093, 0, 0.39, 0.042);
    cyl(ink, 0, 1.2, 0, 0.22, 0.01);
    layer("Seal", 0, 1);
    cyl(black, 0, 0.52, 0, 0.43, 0.11);
    layer("Anti-drip spring", 0, 0.45);
    pipe(
      silver,
      0.044,
      ...Array.from({ length: 100 }, (_, i) => [
        0.2 * Math.cos(i * 0.4),
        0.46 - i * 0.007,
        0.2 * Math.sin(i * 0.4),
      ]),
    );
    layer("Check ball", 0, -0.3);
    oval(silver, 0, -0.34, 0, 0.18, 0.18, 0.18);
    layer("Hex body", 0, -1.15);
    cyl(brass, 0, 0, 0, 0.59, 0.97, "y", 6);
    cyl(gold, 0, -0.44, 0, 0.54, 0.13);
    layer("Spray tip", 0, -1.95);
    cyl(brass, 0, -0.71, 0, 0.43, 0.42, "y", 32, 0.21);
    cyl(silver, 0, -0.95, 0, 0.18, 0.09);
    cyl(black, 0, -1, 0, 0.04, 0.012);
  }
  if (id === 0) {
    layer("Rubber feet", 0, -1.4);
    box(black, 0, -1, 0, 4, 0.22, 1.85);
    for (let s of sides)
      for (let t of sides) cyl(silver, s * 1.78, -0.87, t * 0.72, 0.11, 0.09);
    layer("Motor", 1.6);
    cyl(ink, 0.93, 0, 0, 0.88, 2.24, "x");
    cyl(black, 2.12, 0, 0, 0.78, 0.24, "x");
    for (let i = 0; i < 6; i++)
      cyl(silver, 1.46 + i * 0.095, 0, 0, 0.897, 0.04, "x");
    box(milk, 0.63, 0, 0.87, 1.17, 0.75, 0.045);
    for (let i = 0; i < 5; i++)
      box(ink, 0.55, 0.2 - i * 0.1, 0.9, 0.78 - i * 0.08, 0.044, 0.01, 0);
    layer("Drive plate", 0.45);
    cyl(silver, -0.32, 0, 0, 0.92, 0.27, "x");
    cyl(brass, -0.54, 0, 0, 0.32, 0.24, "x");
    layer("Diaphragm", -0.5);
    cyl(black, -0.72, 0, 0, 0.85, 0.14, "x");
    cyl(ink, -0.8, 0, 0, 0.66, 0.08, "x");
    layer("Pump head", -1.6);
    box(red, -1.38, 0, 0, 1.13, 1.72, 1.74, 0.24);
    for (let i = 0; i < 4; i++)
      box(0xa22e28, -1.71 + i * 0.22, 0, 0.865, 0.08, 1.04, 0.09);
    for (let s of sides)
      for (let t of sides)
        cyl(silver, -1.96, s * 0.57, t * 0.57, 0.1, 0.12, "x", 6);
    layer("Water ports", -1.6, 1.15);
    for (let s of sides) {
      cyl(ink, -1.38, 0.98, s * 0.48, 0.24, 0.34);
      cyl(aqua, -1.38, 1.18, s * 0.48, 0.25, 0.1);
      cyl(black, -1.38, 1.24, s * 0.48, 0.15, 0.02);
    }
  } else if (id === 1) nozzle();
  else if (id === 2) {
    for (let j = 0; j < 4; j++) {
      layer("Turn " + (j + 1), 0, (j - 1.5) * 0.75);
      pipe(
        aqua,
        0.135,
        ...Array.from({ length: 61 }, (_, i) => {
          let a = (i * pi) / 30 + 0.54;
          return [
            1.48 * Math.sin(a),
            -0.56 + (j + i / 60) * 0.28,
            1.48 * Math.cos(a),
          ];
        }),
      );
    }
    for (let s of sides)
      cyl(ink, 0.76, 0.56 * s, 1.27, 0.086, 0.013, "x").rotation.y = 0.54;
  } else if (id === 3) {
    for (const s of sides) {
      let x = s * 1.5;
      layer(s < 0 ? "Tee body" : "Elbow body", s * 0.5);
      cyl(milk, x + (s > 0 ? -0.46 : 0), 0, 0, 0.38, s > 0 ? 0.92 : 1.84, "x");
      oval(milk, x, 0, 0, 0.39, 0.39, 0.39);
      cyl(milk, x, -0.46, 0, 0.38, 0.93);
      layer(s < 0 ? "Tee collars" : "Elbow collars", s * 0.5);
      for (let d of s < 0 ? sides : [-1]) {
        cyl(blue, x + d * 0.95, 0, 0, 0.445, 0.15, "x");
        cyl(ink, x + d * 1.03, 0, 0, 0.235, 0.018, "x");
      }
      cyl(blue, x, -0.95, 0, 0.445, 0.15);
      cyl(ink, x, -1.03, 0, 0.235, 0.018);
      for (const m of g.children)
        m.userData.shift = m.position
          .clone()
          .sub(v(x, 0, 0))
          .multiplyScalar(0.72);
    }
  } else if (id === 4) {
    layer("Valve body");
    box(brass, 0, 0, 0, 1.42, 1.05, 1, 0.15);
    cyl(gold, 0, 0.62, 0, 0.44, 0.32, "y", 6);
    for (let s of sides) {
      layer(s < 0 ? "Inlet" : "Outlet", s * 0.92);
      cyl(brass, s * 1.04, 0, 0, 0.46, 0.68, "x", 6);
      cyl(gold, s * 1.48, 0, 0, 0.33, 0.26, "x");
      cyl(black, s * 1.62, 0, 0, 0.2, 0.04, "x");
    }
    layer("Tapered stem", 0, 1.2);
    cyl(silver, 0, 0.86, 0, 0.135, 1.32);
    cyl(silver, 0, -0.05, 0, 0.135, 0.5, "y", 24, 0.01);
    layer("Handle", 0, 1.95);
    box(red, 0, 1.63, 0, 1.72, 0.29, 0.45, 0.13);
    cyl(silver, 0, 1.79, 0, 0.13, 0.06);
  } else if (id === 5) {
    layer("Clear housing");
    cyl("glass", 0, 0, 0, 0.73, 2.15, "x");
    layer("Filter element", 0, 1.7);
    cyl(milk, 0, 0, 0, 0.52, 2, "x");
    for (let i = 0; i < 26; i++) {
      let a = (i * pi) / 13;
      box(
        brass,
        0,
        0.53 * Math.cos(a),
        0.53 * Math.sin(a),
        1.94,
        0.065,
        0.05,
        0,
      ).rotation.x = a;
    }
    for (let s of sides) {
      layer(s < 0 ? "Inlet cap" : "Outlet cap", s);
      cyl(ink, 1.14 * s, 0, 0, 0.76, 0.26, "x");
      cyl(aqua, 1.56 * s, 0, 0, 0.24, 0.6, "x");
      cyl(black, 1.87 * s, 0, 0, 0.14, 0.02, "x");
    }
  } else if (id === 6 || id === 7) {
    let w = id === 6 ? 2.35 : 4.2;
    layer("Container");
    box("glass", 0, 0, 0, w, 2.45, 2.18, 0.2);
    layer(id === 6 ? "Fresh water" : "Runoff", 0, 0.35, 3);
    box(0x64c4d5, 0, -0.38, 0, w - 0.17, 1.48, 2, 0.15);
    layer("Volume marks", 0, 0, 1);
    for (let i = 0; i < 7; i++)
      box(
        ink,
        w / 2 - 0.41,
        i * 0.27 - 0.86,
        1.1,
        i % 2 ? 0.25 : 0.46,
        0.04,
        0.022,
      );
    layer(id === 6 ? "Lid" : "Rim", 0, 1.4);
    for (let s of sides) {
      box(blue, 0, 1.23, s * 1.05, w + 0.2, 0.18, 0.22);
      box(blue, (s * w) / 2, 1.23, 0, 0.2, 0.18, 2.16);
    }
    if (id === 6) {
      box(blue, 0, 1.23, 0, w, 0.17, 2.12);
      layer("Pickup tube", 1.8, 1);
      cyl(aqua, 0.65, 0.3, 0, 0.08, 2.76);
      cyl(ink, 0.65, 1.34, 0, 0.18, 0.18);
    }
  } else if (id <= 11) {
    layer("Circuit board");
    box([ink, blue, green, 0x2358a2][id - 8], 0, 0, 0, 3.8, 2.29, 0.12);
    screws(1.71, 0.96, 0.07);
    for (let s of sides)
      for (let i = 0; i < 14; i++) {
        let x = i * 0.22 - 1.43;
        box(brass, x, s * 0.77, 0.065, 0.036, 0.35, 0.01, 0);
        if (id === 8 || (s < 0 && id === 9)) {
          box(black, x, s * 0.98, 0.16, 0.2, 0.2, 0.21);
          box(gold, x, s * 0.98, 0.12, 0.065, 0.065, 0.94, 0);
        }
      }
    function chip(x, y, w, h) {
      box(black, x, y, 0.19, w, h, 0.24);
      for (let s of sides)
        for (let i = 0; i < 8; i++)
          box(
            silver,
            x + (w * (i - 3.5)) / 9,
            y + (s * h) / 2,
            0.12,
            0.055,
            0.21,
            0.095,
            0,
          );
    }
    if (id === 8) {
      layer("Radio module", 0, 0.65, 1);
      box(silver, -0.53, 0, 0.24, 1.45, 1.35, 0.31);
      box(black, -1.52, 0, 0.14, 0.52, 1.36, 0.16);
      for (let i = 0; i < 6; i++)
        box(gold, -1.54, i * 0.18 - 0.48, 0.23, 0.39, 0.042, 0.02);
      layer("USB socket", 1.1, 0, 0.42);
      box(silver, 1.7, 0, 0.24, 0.62, 0.66, 0.34);
      box(black, 2.02, 0, 0.24, 0.02, 0.51, 0.2);
      layer("USB interface", 0, -0.6, 0.88);
      chip(0.72, 0, 0.56, 0.65);
    } else if (id === 9) {
      layer("Backup cell", 0, 0, 1.4);
      cyl(silver, 0.73, 0.04, 0.25, 0.79, 0.3, "z");
      box(ink, 0.73, 0.04, 0.41, 0.4, 0.04, 0.01);
      box(ink, 0.73, 0.04, 0.41, 0.04, 0.4, 0.01);
      layer("DS3231", -0.6, 0, 0.85);
      chip(-0.91, 0, 1.04, 0.85);
    } else {
      layer("Terminals", 0, 1.25, 0.42);
      for (let s of sides)
        for (let i of sides) {
          box(aqua, 1.47 * s, 0.38 * i, 0.41, 0.71, 0.73, 0.72);
          cyl(silver, 1.47 * s, 0.38 * i, 0.79, 0.22, 0.05, "z");
          box(ink, 1.47 * s, 0.38 * i, 0.82, 0.31, 0.045, 0.012);
        }
      if (id === 10) {
        layer("MOSFET", 0, -1, 0.75);
        chip(0, -0.26, 1, 0.68);
        layer("Heat sink", 0, 0, 1.7);
        box(ink, 0, 0.41, 0.27, 1.44, 0.69, 0.21);
        for (let i = 0; i < 8; i++)
          box(black, i * 0.18 - 0.63, 0.41, 0.68, 0.085, 0.69, 0.74, 0);
      } else {
        layer("Inductor", 0, 0, 1.5);
        cyl(ink, -0.44, 0.22, 0.39, 0.56, 0.6, "z");
        for (let i = 0; i < 7; i++)
          cyl(0xc16e35, -0.44, 0.22, 0.22 + 0.06 * i, 0.57, 0.035, "z");
        layer("Trim screw", 0.5, -1, 0.85);
        box(blue, 0.59, -0.46, 0.32, 0.74, 0.49, 0.49);
        cyl(brass, 0.74, -0.45, 0.61, 0.15, 0.1, "z");
        layer("Capacitor", 0.6, 0.6, 0.85);
        cyl(black, 0.65, 0.44, 0.46, 0.32, 0.76, "z");
        cyl(silver, 0.65, 0.44, 0.85, 0.3, 0.03, "z");
      }
    }
  } else if (id === 12) {
    for (let s of sides) {
      let x = s * 1.4;
      layer(s < 0 ? "Seconds pot" : "Sprays pot", 0, 0, -0.72);
      cyl(silver, x, 0, 0, 0.53, 0.6, "z");
      cyl(brass, x, 0, 0.53, 0.17, 0.56, "z");
      for (let i of [-1, 0, 1])
        box(gold, x + 0.24 * i, -0.57, 0, 0.1, 0.56, 0.08);
      layer(s < 0 ? "Seconds dial" : "Sprays dial", 0, 0, 1);
      cyl(ink, x, 0, 0.86, 0.61, 0.71, "z");
      for (let i = 0; i < 24; i++)
        cyl(
          black,
          x + 0.6 * Math.sin((i * pi) / 12),
          0.6 * Math.cos((i * pi) / 12),
          0.86,
          0.032,
          0.62,
          "z",
          8,
        );
      box(milk, x, 0.38, 1.22, 0.069, 0.36, 0.02);
    }
    layer("Test button", 0, -0.78);
    cyl(silver, 0, 0, 0.38, 0.45, 1, "z");
    cyl(red, 0, 0, 0.96, 0.35, 0.21, "z");
  } else if (id === 13) {
    for (let i of [-1, 0, 1]) {
      let y = i * 0.89;
      layer(["Fuse", "10 kΩ resistor", "Diode"][i + 1], 0, i * 0.62);
      if (i === -1) {
        cyl("glass", 0, y, 0, 0.32, 2.6, "x");
        cyl(silver, 0, y, 0, 0.027, 2.6, "x");
        for (let s of sides) cyl(silver, s * 1.33, y, 0, 0.35, 0.6, "x");
      } else {
        cyl(silver, 0, y, 0, 0.046, 4.2, "x");
        cyl(i ? black : 0xe4c38c, 0, y, 0, 0.28, 1.68, "x");
        if (i) cyl(silver, 0.57, y, 0, 0.29, 0.18, "x");
        else
          [0x84411e, black, 0xff7c16, gold].forEach((c, j) =>
            cyl(c, -0.57 + 0.36 * j, y, 0, 0.29, 0.116, "x"),
          );
      }
    }
    layer("Fuse holder", 0, -1.6, -0.4);
    box(ink, 0, -0.89, -0.57, 3.73, 0.74, 0.42);
    for (let s of sides) box(silver, s * 1.47, -0.89, -0.28, 0.46, 0.69, 0.31);
  } else if (id === 14) {
    layer("Sealed adapter", -0.72);
    box(ink, -0.85, 0, 0, 2.65, 1.56, 1.36, 0.18);
    box(black, -0.85, 0, 0, 2.67, 1.59, 0.12);
    for (let i = 0; i < 7; i++)
      box(black, -1.92 + i * 0.14, 0.77, 0, 0.065, 0.04, 0.94);
    for (let s of sides) box(silver, -2.54, s * 0.36, 0, 0.79, 0.17, 0.37);
    layer("DC cable", 0.45);
    pipe(
      black,
      0.08,
      [0.45, 0, 0],
      [1, 0, 0],
      [1.49, 0.85, 0],
      [2.53, 0.6, 0],
      [2.5, -0.69, 0],
      [1.55, -0.88, 0],
    );
    layer("Barrel plug", 0.2, -1);
    cyl(black, 1.38, -0.88, 0, 0.18, 0.59, "x");
    cyl(silver, 0.83, -0.88, 0, 0.117, 0.52, "x");
  } else if (id === 15) {
    layer("Enclosure", 0, 0, -1.4);
    box(ink, 0, 0, -0.68, 4.4, 2.74, 0.2);
    for (let s of sides) {
      box(ink, 2.12 * s, 0, -0.02, 0.16, 2.7, 1.31);
      box(ink, 0, 1.29 * s, -0.02, 4.2, 0.16, 1.31);
    }
    for (let i = 0; i < 4; i++)
      insert(
        8 + i,
        ((i % 2) - 0.5) * 1.96,
        i < 2 ? 0.59 : -0.59,
        -0.41,
        0.43,
        [i % 2 ? 1.65 : -1.65, i < 2 ? 1.4 : -1.4, 1.3],
        ["ESP32", "Clock", "MOSFET", "Converter"][i],
      );
    layer("Cover", 0, 0, 3.6);
    box("glass", 0, 0, 0.73, 4.4, 2.74, 0.21, 0.09);
    screws(1.98, 1.15, 0.85);
    insert(12, -0.42, 0.04, 0.81, 0.72, [0, 0, 4.85], "Controls");
    layer("Switch", 0, 0, 4.85);
    box(black, 1.51, 0, 0.87, 0.61, 1, 0.26);
    box(red, 1.51, 0, 1, 0.44, 0.76, 0.19).rotation.x = 0.24;
    layer("Cable glands", 0, -1);
    for (let s of sides) cyl(black, s, -1.55, 0, 0.24, 0.46, "y", 6);
  } else if (id === 16) {
    layer("Cork bark");
    box(wood, 0, 0, 0, 3, 3.5, 0.46, 0.15);
    for (let i = 0; i < 24; i++)
      box(
        wood,
        Math.sin(i * 7) * 1.31,
        Math.cos(i * 15) * 1.29,
        0.2,
        0.22,
        0.35 + 0.48 * Math.abs(Math.cos(i)),
        0.16,
        0.07,
      ).rotation.z = Math.sin(i) * 0.21;
    layer("Hanging loop", 0, 0.9);
    pipe(
      ink,
      0.036,
      [-0.55, 1.4, 0.31],
      [-0.56, 1.9, 0],
      [0, 2.34, 0],
      [0.56, 1.9, 0],
      [0.55, 1.4, 0.31],
    );
  } else if (id === 17) {
    layer("Aerial roots", 0, -0.93);
    for (let i = 0; i < 7; i++) {
      let x = Math.sin(i * 5);
      pipe(
        0x9dab79,
        0.047,
        [0, 0, 0],
        [x * 0.65, -0.55, i * 0.08],
        [x * 0.72, -1, 0.1],
        [x, -1.65 + i * 0.092, 0.36],
      );
    }
    layer("Leaves", 0, 0, 0.92);
    for (let s of sides)
      for (let i = 0; i < 3; i++) {
        let o = oval(
          [0x28613e, 0x459341, 0x78ac45][i],
          s * (0.85 - i * 0.15),
          -0.12 - i * 0.23,
          0.12 + i * 0.14,
          1 - i * 0.12,
          0.31,
          0.16,
        );
        o.rotation.z = -s * (0.12 + i * 0.37);
        o.rotation.x = 0.52;
      }
    layer("Spike", 0, 0.71);
    pipe(
      0x48752f,
      0.05,
      [0, 0, 0],
      [0.15, 1, 0],
      [-0.18, 1.9, 0],
      [0.6, 2.68, 0],
      [1.31, 2.77, 0],
    );
    for (let i = 0; i < 4; i++) {
      let x = [-0.89, 0.39, -0.23, 1.25][i],
        y = [1.44, 1.28, 2.53, 2.48][i];
      layer("Bloom " + (i + 1), x * 0.66, 0.9 + y * 0.22, 0.6);
      pipe(green, 0.035, [i === 3 ? 1 : 0, y + 0.22, 0], [x, y, 0.31]);
      for (let j = 0; j < 5; j++) {
        let a = j * 1.257;
        oval(
          j === 1 || j === 4 ? 0xffc4ed : 0xe681c2,
          x + 0.31 * Math.sin(a),
          y + 0.31 * Math.cos(a),
          0.35 + 0.03 * j,
          0.275,
          0.39,
          0.115,
        ).rotation.z = -a;
      }
      oval(0xb01c71, x, y - 0.12, 0.61, 0.21, 0.24, 0.16);
      oval(gold, x, y, 0.76, 0.09, 0.12, 0.07);
    }
  } else if (id === 23) {
    insert(16, 0, 0, 0, 1.24, [0, 0, -1.2], "Cork");
    insert(17, 0, -0.5, 0.5, 1, [0, 0, 1.5], "Orchid");
  } else if (id === 19) {
    layer("Cedar frame", 0, 2);
    for (let s of sides) {
      box(wood, s * 13, 0, 0, 1, 24, 1);
      box(wood, 0, s * 11.5, 0, 25, 1, 1);
    }
    layer("Mesh", 0, 0, -5);
    for (let i = -12; i <= 12; i++) box(ink, i, 0, -0.55, 0.07, 23, 0.07, 0);
    for (let i = -11; i <= 11; i++) box(ink, 0, i, -0.56, 26, 0.07, 0.07, 0);
  } else if (id === 20) {
    layer("Base", 0, -3);
    box(wood, 0, -5.2, 0, 31, 0.6, 11);
    layer("Sides", 0, 0, -2);
    for (let s of sides) box(wood, s * 15.2, 0, 0, 0.6, 10, 11);
    layer("Divider", 4, 0, 2);
    box(wood, 6, 0, 0, 0.6, 10, 11);
    layer("Top", 0, 4);
    box(wood, 0, 5.2, 0, 31, 0.6, 11);
    layer("Wet liner", -3, 0, 5);
    box(aqua, -4.6, -4.8, 0, 20.4, 0.16, 10.8);
  } else if (id === 21) {
    layer("Channel", 0, 1);
    box(silver, 0, 0, 0, 27, 0.18, 3);
    for (let s of sides) box(silver, 0, 0.66, s * 1.45, 27, 1.3, 0.14);
    layer("Drain", 0, -2);
    cyl(aqua, -9, -1, 0, 0.49, 2);
  } else if (id === 22) {
    layer("Housing", 0, 0, -1);
    for (let s of sides) {
      box(ink, s * 1.5, 0, 0, 0.2, 3, 0.72);
      box(ink, 0, s * 1.5, 0, 3.2, 0.2, 0.72);
    }
    layer("Rotor");
    cyl(ink, 0, 0, 0, 0.42, 0.58, "z");
    for (let i = 0; i < 7; i++) {
      let a = (2 * pi * i) / 7;
      let b = oval(
        blue,
        0.84 * Math.cos(a),
        0.84 * Math.sin(a),
        0,
        0.61,
        0.24,
        0.08,
      );
      b.rotation.order = "ZXY";
      b.rotation.z = a + 0.32;
      b.rotation.x = 0.51;
    }
    layer("Grille", 0, 0, 1.4);
    for (let i = -5; i <= 5; i++)
      box(ink, i * 0.27, 0, 0.44, 0.054, 3, 0.06, 0);
  } else {
    insert(19, 0, 12, -4, 1, [0, 6, -6], "Frame & mesh");
    insert(20, 0, -5.5, 0, 1, [0, -8, -6], "Base");
    insert(21, 0, 0.87, -1.6, 1, [-5, 1, 3], "Gutter").rotation.z = 0.035;
    insert(7, -9, -6, 0, 2.53, [-10, -5, 8], "Catch bin");
    insert(6, 1, -6, 0, 2.53, [-2, -6, 11], "Reservoir");
    insert(5, -0.5, -2, 4, 0.79, [-6, -1, 10], "Filter");
    insert(0, 3, -2, 4, 0.92, [5, 0, 10], "Pump");
    insert(4, 4.45, -6, 4.5, 0.6, [6, -6, 11], "Valve");
    insert(15, 10.6, -4, 1.5, 1.76, [10, 0, 7], "Timer");
    insert(14, 10.65, -8.42, 2, 1.09, [12, -6, 7], "Adapter");
    insert(22, 14.9, 20, -3, 1.27, [6, 4, 0], "Fan");
    layer("Tubing", 0, 0, 5, 2);
    pipe(
      aqua,
      0.13,
      [2.65, -1.8, 0],
      [1, -1.1, 1],
      [-2.5, -1.6, 3],
      [-2, -2, 4],
      [1, -2, 4],
      [1.72, -1, 4.44],
    );
    pipe(
      aqua,
      0.13,
      [1.72, -1, 3.56],
      [4.8, -1, 3.6],
      [14, -1, 4],
      [14, 12, 6],
      [9, 12, 6],
      [0, 12, 6],
      [-9, 12, 6],
    );
    pipe(
      aqua,
      0.13,
      [5, -1, 3.6],
      [5.5, -3, 4],
      [5.5, -6, 4.5],
      [3.4, -6, 4.5],
      [2.65, -2, 0],
    );
    layer("Push fittings", 0, 1, 5, 3);
    for (let x of [-9, 0, 9]) {
      cyl(milk, x, 12, 6, 0.35, 1, "x");
      cyl(blue, x, 12, 5.73, 0.32, 0.56, "z");
    }
    cyl(milk, 5, -1, 3.6, 0.36, 0.95, "x");
    for (let x of [-9, 0, 9]) {
      insert(1, x, 12, 4.71, 0.73, [x * 0.32, 0, 11], "Nozzle").rotation.x =
        pi / 2;
      for (let y of [6, 18]) {
        insert(16, x, y, -3, 1.97, [x * 0.38, y > 10 ? 6 : -1, 2], "Cork");
        insert(
          17,
          x,
          y - 0.84,
          -2.24,
          1.54,
          [x * 0.61, y > 10 ? 8 : -1, 10],
          "Orchid",
        );
      }
    }
  }
  function insert(index, x, y, z, scale, delta, title) {
    layer(title, ...delta, index);
    let part = model(index);
    part.position.set(x, y, z);
    part.scale.setScalar(scale);
    g.add(part);
    return part;
  }
  return root;
}

#!/usr/bin/env python3
"""Pack real brain meshes for Brain Tree.

Reads meshes from two sibling checkouts, amyleesterling/human-brain and
amyleesterling/whatisabrain, and writes one compact binary plus a manifest
per stop into brain-tree/meshes/. Nothing is invented here: geometry is
copied (the human cerebellum piece is decimated), turned to the page's axes
(+x front, +y up, z left and right) by a pure rotation, centred and scaled.

    pip install numpy DracoPy fast-simplification
    python3 brain-tree/tools/build_meshes.py ../human-brain ../whatisabrain

Binary layout, per chunk, little endian, each block padded to 4 bytes:
    int16  x 3 x verts   positions, value / 32767 = page units
    uint8  x verts       shade, 0 deep in a fold .. 255 on a crown
    uint8  x verts       area group (only when the manifest says "groups")
    uint16 x 3 x tris    triangle indices
"""
import json, struct, sys, os
import numpy as np
import DracoPy
import fast_simplification

HB, WB = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "meshes")


DONE = []


def read_glb(path):
    b = open(path, "rb").read()
    n = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n])
    binary = b[20 + n + 8:]
    prim = j["meshes"][0]["primitives"][0]
    views = j["bufferViews"]

    def view(i):
        v = views[i]
        return binary[v.get("byteOffset", 0): v.get("byteOffset", 0) + v["byteLength"]]

    ext = prim.get("extensions", {}).get("KHR_draco_mesh_compression")
    if ext:
        m = DracoPy.decode(view(ext["bufferView"]))
        return np.asarray(m.points, np.float64).reshape(-1, 3), np.asarray(m.faces, np.int64).reshape(-1, 3)
    acc = j["accessors"]
    pa, ia = acc[prim["attributes"]["POSITION"]], acc[prim["indices"]]
    pos = np.frombuffer(view(pa["bufferView"]), np.float32, pa["count"] * 3, pa.get("byteOffset", 0)).reshape(-1, 3)
    dt = {5123: np.uint16, 5125: np.uint32}[ia["componentType"]]
    idx = np.frombuffer(view(ia["bufferView"]), dt, ia["count"], ia.get("byteOffset", 0)).reshape(-1, 3)
    return pos.astype(np.float64), idx.astype(np.int64)


def shade(pos, tri):
    """How far each vertex sits above or below its neighbours: folds dark, crowns light."""
    n = len(pos)
    fn = np.cross(pos[tri[:, 1]] - pos[tri[:, 0]], pos[tri[:, 2]] - pos[tri[:, 0]])
    vn = np.zeros((n, 3))
    for k in range(3):
        np.add.at(vn, tri[:, k], fn)
    vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-12)
    acc, cnt = np.zeros((n, 3)), np.zeros(n)
    for a, b in ((0, 1), (1, 2), (2, 0)):
        np.add.at(acc, tri[:, a], pos[tri[:, b]]); np.add.at(cnt, tri[:, a], 1)
        np.add.at(acc, tri[:, b], pos[tri[:, a]]); np.add.at(cnt, tri[:, b], 1)
    h = np.einsum("ij,ij->i", pos - acc / np.maximum(cnt, 1)[:, None], vn)
    # spread it over a few rings so a fold reads as a fold, not as noise
    for _ in range(6):
        s, c = np.zeros(n), np.zeros(n)
        for a, b in ((0, 1), (1, 2), (2, 0)):
            np.add.at(s, tri[:, a], h[tri[:, b]]); np.add.at(c, tri[:, a], 1)
            np.add.at(s, tri[:, b], h[tri[:, a]]); np.add.at(c, tri[:, b], 1)
        h = 0.5 * h + 0.5 * s / np.maximum(c, 1)
    lo, hi = np.percentile(h, 3), np.percentile(h, 97)
    return np.clip((h - lo) / max(hi - lo, 1e-12) * 255, 0, 255).astype(np.uint8)


def pack(stop, chunks, rot, meta):
    rot = np.array(rot, float)
    assert abs(np.linalg.det(rot) - 1) < 1e-9, "axis change must be a rotation, never a mirror"
    for c in chunks:
        c["pos"] = c["pos"] @ rot.T
    allp = np.concatenate([c["pos"] for c in chunks])
    lo, hi = np.percentile(allp, 0.2, axis=0), np.percentile(allp, 99.8, axis=0)
    centre = (lo + hi) / 2
    # size it by how wide and tall it is from its starting view, swaying a little
    half = 1e-9
    for sway in (-0.22, 0, 0.22):
        cy, sy = np.cos(meta["view"]["yaw"] + sway), np.sin(meta["view"]["yaw"] + sway)
        cp, sp = np.cos(meta["view"]["pitch"]), np.sin(meta["view"]["pitch"])
        q = allp - centre
        xr, zr = q[:, 0] * cy + q[:, 2] * sy, -q[:, 0] * sy + q[:, 2] * cy
        yr = q[:, 1] * cp - zr * sp
        half = max(half, np.percentile(np.abs(xr), 99.8), np.percentile(np.abs(yr), 99.8) * 1.12)
    k = 0.96 / half
    blob, out = bytearray(), []

    def put(arr):
        off = len(blob)
        blob.extend(arr.tobytes())
        blob.extend(b"\0" * (-len(blob) % 4))
        return off

    for c in chunks:
        p = (c["pos"] - centre) * k
        assert len(p) < 65536, c["name"]
        q = np.clip(np.round(p * 32767 / 1.6), -32767, 32767).astype("<i2")   # +-1.6 page units of range
        rec = {key: c[key] for key in ("name", "label", "region", "struct", "inner") if c.get(key) is not None}
        # a mesh that holds a left and a right lobe is labelled on the lobe nearer the viewer,
        # not at their midpoint, which would put the label on whatever sits between them
        near = p[p[:, 2] > np.percentile(p[:, 2], 65)] if c.get("paired") else p
        rec.update(verts=len(p), tris=len(c["tri"]), pos=put(q), shade=put(shade(p, c["tri"])),
                   centre=[round(float(v), 4) for v in near.mean(axis=0)],
                   radius=round(float(np.percentile(np.abs(near - near.mean(axis=0))[:, 1], 95)), 4))
        if c.get("groups") is not None:
            rec["groups"] = put(c["groups"].astype(np.uint8))
        rec["index"] = put(c["tri"].astype("<u2"))
        out.append(rec)
        if c.get("groups") is not None and meta.get("emphasis") and p[:, 2].mean() > 0:
            sel = np.isin(c["groups"], meta["emphasis"]["groups"])
            meta["emphasis"]["centre"] = [round(float(v), 4) for v in np.percentile(p[sel], [50, 50, 80], axis=0).diagonal()]
    meta = dict(meta, scale=1.6 / 32767, chunks=out, bytes=len(blob))
    open(os.path.join(OUT, stop + ".bin"), "wb").write(blob)
    json.dump(meta, open(os.path.join(OUT, stop + ".json"), "w"), indent=1)
    print(stop, len(blob) // 1024, "KB", sum(c["verts"] for c in out), "verts")
    DONE.append(stop)


# ---------------- human: HCP group-average cortex, with the 360-area atlas ----------------
surf = json.load(open(f"{HB}/data/surface.json"))
names = json.load(open(f"{HB}/data/area-names.json"))
group_ids = {g: i + 1 for i, g in enumerate(names["groups"])}
gl = surf["sets"]["glasser"]
labels = np.frombuffer(open(f"{HB}/data/surface-labels.bin", "rb").read(), "<u2", gl["count"], gl["offset"])
chunks, at = [], 0
for hemi in ("L", "R"):
    pos, tri = read_glb(f"{HB}/meshes/cortex/{hemi}.glb")
    lab = labels[at: at + len(pos)]; at += len(pos)
    table = gl["regions"][hemi]
    area_group = np.zeros(max(int(i) for i in table) + 1, np.uint8)
    for i, roi in table.items():
        area = roi.split("_", 1)[1].rsplit("_ROI", 1)[0] if "_ROI" in roi else None
        if area in names["areas"]:
            area_group[int(i)] = group_ids[names["areas"][area]["group"]]
    chunks.append(dict(name="cortex" + hemi, label="cerebral cortex", region="neocortex", pos=pos, tri=tri,
                       groups=area_group[lab]))
pos, tri = read_glb(f"{HB}/meshes/cerebellum/rest.glb")
pos, tri = fast_simplification.simplify(pos.astype(np.float32), tri.astype(np.uint32), target_reduction=0.7)
chunks.append(dict(name="rest", label="cerebellum", region="cerebellum",
                   pos=np.asarray(pos, float), tri=np.asarray(tri, np.int64)))
deep = {"HIP": ("hippocampus", "hippocampus"), "AMY": ("amygdala", "other"), "THA": ("thalamus", "diencephalon"),
        "CAU": ("basal ganglia", "basal_ganglia"), "PUT": ("basal ganglia", "basal_ganglia"),
        "GP": ("basal ganglia", "basal_ganglia"), "NAc": ("basal ganglia", "basal_ganglia")}
for key, (label, region) in deep.items():
    for hemi in ("lh", "rh"):
        pos, tri = read_glb(f"{HB}/meshes/subcortex/{key}-{hemi}.glb")
        chunks.append(dict(name=f"{key}-{hemi}", label=label, region=region, inner=True, pos=pos, tri=tri))
G = group_ids
pack("primates-and-humans", chunks, [[0, 1, 0], [0, 0, 1], [1, 0, 0]], {   # MNI: x right, y front, z up
    "kind": "Group-average human brain", "view": {"yaw": 0.55, "pitch": 0.1},
    "groups": {str(i): g.replace("_", " ") for g, i in group_ids.items()},
    "emphasis": {"label": "prefrontal cortex", "groups": [G["Dorsolateral_Prefrontal"], G["Inferior_Frontal"],
                 G["Orbital_and_Polar_Frontal"], G["Anterior_Cingulate_and_Medial_Prefrontal"]]},
    "group_structs": {"Action-responsive motor cortex": [G["Premotor"], G["Somatosensory_and_Motor"]],
                      "Speech-sensitive parietal cortex": [G["Inferior_Parietal"]],
                      "Identity-sensitive temporal neurons": [G["Medial_Temporal"]]},
    "chunk_structs": {"Identity-sensitive temporal neurons": ["HIP-lh", "HIP-rh", "AMY-lh", "AMY-rh"]},
    "credits": [
        "Cortex: HCP S1200 group-average midthickness surface, Van Essen et al., NeuroImage 80:62 (2013), under the HCP Open Access Data Use Terms.",
        "Cortical areas: HCP-MMP1, Glasser et al., Nature 536:171 (2016), doi:10.1038/nature18933.",
        "Cerebellum and brainstem: MNI152NLin2009cAsym brain mask, Fonov et al., NeuroImage 54:313 (2011), CC BY 4.0, simplified.",
        "Deep structures: Melbourne Subcortex Atlas, Tian et al., Nat Neurosci 23:1421 (2020).",
    ],
})

# ---------------- mouse: Allen CCFv3 structure meshes ----------------
M = f"{WB}/mouse/meshes"
spec = [("isocortex", "neocortex", "neocortex", "Six-layer neocortex", False),
        ("olfactory-bulb", "smell bulb", "olfactory_bulb", None, False),
        ("olfactory-areas", "smell cortex", "pallium", None, False),
        ("cerebellum", "cerebellum", "cerebellum", None, False),
        ("midbrain", "midbrain", "midbrain_tectum", None, False),
        ("pons", "hindbrain", "hindbrain", None, False),
        ("medulla", "hindbrain", "hindbrain", None, False),
        ("hippocampal-formation", "hippocampus", "hippocampus", None, True),
        ("striatum", "basal ganglia", "basal_ganglia", None, True),
        ("thalamus", "thalamus", "diencephalon", None, True),
        ("hypothalamus", "hypothalamus", "diencephalon", None, True),
        ("regions/ccb", "corpus callosum", "other", "Corpus callosum", True),
        ("regions/ccg", "corpus callosum", "other", "Corpus callosum", True),
        ("regions/ccs", "corpus callosum", "other", "Corpus callosum", True),
        ("regions/aco", "anterior commissure", "other", "Anterior commissure", True),
        ("regions/act", "anterior commissure", "other", "Anterior commissure", True),
        ("regions/SSp-bfd", "whisker area", "neocortex", "Whisker touch area", True)]
chunks = []
for f, label, region, struct_, inner in spec:
    if not os.path.exists(f"{M}/{f}.glb"):
        print("  missing", f); continue
    pos, tri = read_glb(f"{M}/{f}.glb")
    chunks.append(dict(name=f.split("/")[-1], label=label, region=region, struct=struct_, inner=inner, pos=pos, tri=tri))
pack("early-mammals", chunks, [[-1, 0, 0], [0, -1, 0], [0, 0, 1]], {   # CCF: x back, y down, z right
    "kind": "Mouse reference brain", "view": {"yaw": 0.55, "pitch": 0.5},
    "credits": ["Allen Mouse Brain Common Coordinate Framework v3, structure meshes, decimated. Wang et al., Cell 181:936 (2020). Allen Institute terms of use."],
})

# ---------------- fruit fly: FAFB brain regions ----------------
F = f"{WB}/fly/meshes/regions"
spec = [("midbrain", "central brain", "cerebral_ganglia", None, False, False),
        ("optic", "optic lobes", "optic_lobe", "Visual lobes", False, True),
        ("mushroom-body", "mushroom body", "mushroom_body", None, True, False),
        ("central-complex", "compass", "central_complex", "Heading compass", True, False)]
chunks = []
for f, label, region, struct_, inner, paired in spec:
    pos, tri = read_glb(f"{F}/{f}.glb")
    chunks.append(dict(name=f, label=label, region=region, struct=struct_, inner=inner, paired=paired, pos=pos, tri=tri))
pack("arthropod-brains", chunks, [[0, 0, -1], [0, -1, 0], [-1, 0, 0]], {   # FAFB: x across, y down, z back
    "kind": "Fruit fly brain regions", "view": {"yaw": 1.35, "pitch": 0.08},
    "credits": ["FlyWire FAFB brain region meshes; see codex.flywire.ai for terms. Dorkenwald et al., Nature 634:124 (2024)."],
})
json.dump(DONE, open(os.path.join(OUT, "index.json"), "w"))

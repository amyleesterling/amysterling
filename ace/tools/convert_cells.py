#!/usr/bin/env python3
"""Convert a per-cell table (CSV or Parquet) into the binary set the ACE viewer loads.

Writes three files into --out:
  cells.json        manifest, format "ace-cells/1"
  positions.f32     float32 little-endian, n x 3 (x, y, z), in the table's units
  intensities.u8    uint8, n x nch, row-major

Each channel is scaled so that its --percentile value maps to 255 (values above
it clip). The scale used is recorded per channel in the manifest, so the mapping
back to source units is not lost. Rows are shuffled with a fixed seed, which the
viewer's level-of-detail drawing depends on.

Example:
  python3 convert_cells.py cells.parquet --out ../data/run1 \
      --xyz x_um y_um z_um --units um --name "1 mm section" \
      --provenance "Yin lab, received 2027-01-05, unpublished"

Channels default to every numeric column that is not a coordinate; pass
--channels to choose and order them (16 at most). Needs numpy and pandas
(plus pyarrow for Parquet).
"""
import argparse
import json
import os
import sys

import numpy as np
import pandas as pd


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("table")
    ap.add_argument("--out", required=True)
    ap.add_argument("--xyz", nargs=3, default=["x", "y", "z"], metavar=("X", "Y", "Z"))
    ap.add_argument("--units", choices=["um", "mm"], required=True, help="units of the coordinate columns")
    ap.add_argument("--channels", nargs="+", help="intensity columns, in display order")
    ap.add_argument("--percentile", type=float, default=99.9)
    ap.add_argument("--name", default=None)
    ap.add_argument("--provenance", default="provenance not stated")
    ap.add_argument("--seed", type=int, default=0)
    a = ap.parse_args()

    df = pd.read_parquet(a.table) if a.table.lower().endswith((".parquet", ".pq")) else pd.read_csv(a.table)
    missing = [c for c in a.xyz if c not in df.columns]
    if missing:
        sys.exit("Missing coordinate columns: %s. Columns found: %s" % (missing, list(df.columns)))
    channels = a.channels or [c for c in df.columns if c not in a.xyz and pd.api.types.is_numeric_dtype(df[c])]
    missing = [c for c in channels if c not in df.columns]
    if missing:
        sys.exit("Missing channel columns: %s" % missing)
    if not channels:
        sys.exit("No intensity columns found.")
    if len(channels) > 16:
        sys.exit("The viewer shows 16 channels at most; %d given. Choose with --channels." % len(channels))

    pos = df[a.xyz].to_numpy(dtype=np.float64)
    keep = np.isfinite(pos).all(axis=1)
    dropped = int((~keep).sum())
    pos = pos[keep]
    vals = df[channels].to_numpy(dtype=np.float64)[keep]
    n = len(pos)
    if n == 0:
        sys.exit("No rows with finite coordinates.")

    nan_counts = np.isnan(vals).sum(axis=0)
    vals = np.clip(np.nan_to_num(vals, nan=0.0, posinf=0.0, neginf=0.0), 0, None)
    scale = np.percentile(vals, a.percentile, axis=0)
    scale[scale <= 0] = 1.0
    u8 = np.clip(np.rint(vals / scale * 255.0), 0, 255).astype(np.uint8)

    order = np.random.default_rng(a.seed).permutation(n)
    pos32 = pos[order].astype("<f4")
    u8 = u8[order]

    os.makedirs(a.out, exist_ok=True)
    pos32.tofile(os.path.join(a.out, "positions.f32"))
    u8.tofile(os.path.join(a.out, "intensities.u8"))
    manifest = {
        "format": "ace-cells/1",
        "name": a.name or os.path.basename(a.table),
        "provenance": a.provenance,
        "n": n,
        "nch": len(channels),
        "units": a.units,
        "shuffled": True,
        "positions": "positions.f32",
        "intensities": "intensities.u8",
        "bounds": {"min": pos32.min(axis=0).tolist(), "max": pos32.max(axis=0).tolist()},
        "scaling": {"percentile": a.percentile, "note": "uint8 255 = scale_max in source units; values above clip"},
        "channels": [
            {"name": str(c), "scale_max": float(s), "missing_values": int(m)}
            for c, s, m in zip(channels, scale, nan_counts)
        ],
        "rows_dropped_nonfinite_xyz": dropped,
    }
    with open(os.path.join(a.out, "cells.json"), "w") as f:
        json.dump(manifest, f, indent=1)
    print("%d cells, %d channels -> %s" % (n, len(channels), a.out))
    if dropped:
        print("dropped %d rows with non-finite coordinates" % dropped)
    for c, m in zip(channels, nan_counts):
        if m:
            print("channel %s: %d missing values set to 0" % (c, m))


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Gör en fyrkantig bakgrundstextur 100% sömlöst repeterbar (tileable) genom
50% cirkulär offset + mjuk diamant-/korsblending över mittskarven, och exporterar
både master-PNG, optimerad WebP och ett 2x2-tiling-test för visuell kontroll.

Användning:
  python3 scripts/make_seamless.py raw.jpg art/masters/bg_zone1_tile.png public/art/bg_zone1_tile.webp [preview_2x2.png]
"""
import sys
from PIL import Image


def make_seamless(src_path: str, out_png: str, out_webp: str | None = None, preview_path: str | None = None) -> None:
    im = Image.open(src_path).convert("RGB")
    w, h = im.size
    side = min(w, h)
    # Center-crop to square if needed
    left = (w - side) // 2
    top = (h - side) // 2
    orig = im.crop((left, top, left + side, top + side))

    # Build half-shifted image so old borders move to the center cross
    shifted = Image.new("RGB", (side, side))
    hx, hy = side // 2, side // 2
    shifted.paste(orig.crop((0, 0, hx, hy)), (hx, hy))
    shifted.paste(orig.crop((hx, 0, side, hy)), (0, hy))
    shifted.paste(orig.crop((0, hy, hx, side)), (hx, 0))
    shifted.paste(orig.crop((hx, hy, side, side)), (0, 0))

    # Smooth radial/diamond mask: 1.0 in center (take from orig), 0.0 near borders (take from shifted)
    # That hides the center seam of `shifted` using the seamless interior of `orig`,
    # while keeping `shifted`'s seamless edges at the outer boundary!
    mask = Image.new("L", (side, side))
    mpx = mask.load()
    for y in range(side):
        # Normalized distance from edge [0..1]
        dy = min(y, side - 1 - y) / (side / 2.0)
        for x in range(side):
            dx = min(x, side - 1 - x) / (side / 2.0)
            # Smoothstep product -> 0 on all 4 edges, 1 in center
            t = dx * dy
            # Emphasize gentle wide blend band
            s = min(1.0, max(0.0, t * 2.2))
            s = s * s * (3.0 - 2.0 * s)
            mpx[x, y] = int(s * 255 + 0.5)

    blended = Image.composite(orig, shifted, mask)
    blended.save(out_png, optimize=True)
    print(f"Saved seamless master PNG: {out_png} ({side}x{side})")

    if out_webp:
        tile_web = blended.resize((512, 512), Image.Resampling.LANCZOS)
        tile_web.save(out_webp, format="WEBP", quality=82, method=6)
        print(f"Saved seamless WebP tile: {out_webp} (512x512)")

    if preview_path:
        p = 320
        t = blended.resize((p, p), Image.Resampling.LANCZOS)
        grid = Image.new("RGB", (p * 2, p * 2))
        for ry in range(2):
            for rx in range(2):
                grid.paste(t, (rx * p, ry * p))
        grid.save(preview_path)
        print(f"Saved 2x2 tile check preview: {preview_path}")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python3 scripts/make_seamless.py raw.jpg out.png [out.webp] [preview_2x2.png]")
        sys.exit(1)
    make_seamless(
        sys.argv[1],
        sys.argv[2],
        sys.argv[3] if len(sys.argv) > 3 else None,
        sys.argv[4] if len(sys.argv) > 4 else None,
    )

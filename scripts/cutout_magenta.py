#!/usr/bin/env python3
"""
Frilägger en sprite genererad på solid magentabakgrund (#FF00FF) till en
ren 1024x1024 RGBA alpha-PNG (med bevarad halvtransparent magiglöd utan rosa halo)
och skapar valfritt en trimmad 384x384 WebP för webbspelet.

Användning:
  python3 scripts/cutout_magenta.py input.jpg art/masters/out.png [public/art/out.webp] [--flip]
"""
import sys
from collections import deque
from PIL import Image


def remove_magenta_bg(img_path: str, out_png: str, out_webp: str | None = None, flip_h: bool = False) -> None:
    img = Image.open(img_path).convert("RGB")
    if flip_h:
        img = img.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    w, h = img.size
    data = img.tobytes()
    n = w * h

    def get_rgb(x: int, y: int) -> tuple[float, float, float]:
        i = (y * w + x) * 3
        return (data[i] / 255.0, data[i + 1] / 255.0, data[i + 2] / 255.0)

    cs = [get_rgb(2, 2), get_rgb(w - 3, 2), get_rgb(2, h - 3), get_rgb(w - 3, h - 3)]
    bg_r = sorted(c[0] for c in cs)[2]
    bg_g = sorted(c[1] for c in cs)[2]
    bg_b = sorted(c[2] for c in cs)[2]

    mask = bytearray(n)
    q: deque[int] = deque()
    for idx in range(n):
        x, y = idx % w, idx // w
        j = idx * 3
        r, g, b = data[j] / 255.0, data[j + 1] / 255.0, data[j + 2] / 255.0
        dr, dg, db = r - bg_r, g - bg_g, b - bg_b
        dist2 = dr * dr + dg * dg + db * db
        on_border = x == 0 or x == w - 1 or y == 0 or y == h - 1
        # Seed from border magenta OR pure neon-magenta interior holes (excluding violet/purple potions where b > r + 0.08)
        if (on_border and dist2 < 0.06) or (dist2 < 0.02 and (b - r) < 0.08):
            mask[idx] = 1
            q.append(idx)

    while q:
        idx = q.popleft()
        x, y = idx % w, idx // w
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not mask[nidx]:
                    j = nidx * 3
                    r, g, b = data[j] / 255.0, data[j + 1] / 255.0, data[j + 2] / 255.0
                    min_rb = r if r < b else b
                    if min_rb > 0.28 and (min_rb - g) > 0.025:
                        mask[nidx] = 1
                        q.append(nidx)

    soft = bytearray(mask)
    for _ in range(2):
        nxt = bytearray(soft)
        for y in range(h):
            row = y * w
            for x in range(w):
                idx = row + x
                if soft[idx]:
                    if x > 0: nxt[idx - 1] = 1
                    if x + 1 < w: nxt[idx + 1] = 1
                    if y > 0: nxt[idx - w] = 1
                    if y + 1 < h: nxt[idx + w] = 1
        soft = nxt

    out = bytearray(n * 4)
    inv_bg_r = 1.0 / max(bg_r, 1e-4)
    inv_bg_b = 1.0 / max(bg_b, 1e-4)
    inv_1m_g = 1.0 / max(1.0 - bg_g, 1e-4)

    for idx in range(n):
        j, k = idx * 3, idx * 4
        r, g, b = data[j] / 255.0, data[j + 1] / 255.0, data[j + 2] / 255.0
        if not soft[idx]:
            out[k], out[k + 1], out[k + 2], out[k + 3] = data[j], data[j + 1], data[j + 2], 255
            continue
        dr, dg, db = r - bg_r, g - bg_g, b - bg_b
        if dr * dr + dg * dg + db * db < 0.0036:
            continue
        a = max((bg_r - r) * inv_bg_r, (bg_b - b) * inv_bg_b, (g - bg_g) * inv_1m_g)
        if a < 0.045:
            continue
        a = min(1.0, (min(1.0, a) - 0.045) / (1.0 - 0.045))
        if a < 0.995:
            denom = max(a, 0.05)
            oma = 1.0 - a
            r = min(1.0, max(0.0, (r - oma * bg_r) / denom))
            g = min(1.0, max(0.0, (g - oma * bg_g) / denom))
            b = min(1.0, max(0.0, (b - oma * bg_b) / denom))
        if r > g + 0.14 and b > g + 0.14:
            cap = g + 0.08
            r, b = min(r, cap), min(b, cap)
        out[k] = int(r * 255 + 0.5)
        out[k + 1] = int(g * 255 + 0.5)
        out[k + 2] = int(b * 255 + 0.5)
        out[k + 3] = int(a * 255 + 0.5)

    out_img = Image.frombytes("RGBA", (w, h), bytes(out))
    out_img.save(out_png, optimize=True)
    print(f"Saved alpha PNG: {out_png}")

    if out_webp:
        bbox = out_img.getbbox()
        trimmed = out_img.crop(bbox) if bbox else out_img
        mw, mh = trimmed.size
        side = max(mw, mh)
        pad = int(side * 0.04)
        canvas = Image.new("RGBA", (side + pad * 2, side + pad * 2), (0, 0, 0, 0))
        canvas.paste(trimmed, (pad + (side - mw) // 2, pad + (side - mh) // 2), trimmed)
        canvas = canvas.resize((384, 384), Image.Resampling.LANCZOS)
        canvas.save(out_webp, format="WEBP", quality=88, method=6)
        print(f"Saved runtime WebP: {out_webp}")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--flip"]
    flip = "--flip" in sys.argv[1:]
    if len(args) < 2:
        print("Usage: python3 scripts/cutout_magenta.py input.jpg out.png [out.webp] [--flip]")
        sys.exit(1)
    remove_magenta_bg(args[0], args[1], args[2] if len(args) > 2 else None, flip_h=flip)

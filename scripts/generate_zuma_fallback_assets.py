import json
import math
import time
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT_BASE = ROOT / "public" / "assets" / "original"
LEVELS_DIR = OUT_BASE / "levels"
UI_DIR = OUT_BASE / "ui"
SPRITES_DIR = OUT_BASE / "sprites"

for d in (LEVELS_DIR, UI_DIR, SPRITES_DIR):
    d.mkdir(parents=True, exist_ok=True)


def make_ball(name: str, base_rgb: tuple, rim_rgb: tuple, size: int = 64):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    pad = 4
    # Outer shadow/rim
    d.ellipse([pad, pad, size - pad, size - pad], fill=rim_rgb + (255,))
    # Main body
    d.ellipse([pad + 2, pad + 2, size - pad - 2, size - pad - 2], fill=base_rgb + (255,))
    # Specular highlight
    d.ellipse([size * 0.25, size * 0.20, size * 0.48, size * 0.42], fill=(255, 255, 255, 175))
    # Subtle Mayan ring pattern
    d.arc([size * 0.22, size * 0.22, size * 0.78, size * 0.78], 30, 150, fill=(255, 255, 255, 90), width=2)
    im.save(SPRITES_DIR / f"{name}.png", "PNG")


def make_frog(size: int = 128):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx, cy = size // 2, size // 2
    # Golden stone base ring
    d.ellipse([cx - 50, cy - 46, cx + 50, cy + 52], fill=(90, 108, 72, 255), outline=(212, 175, 55, 255), width=4)
    # Frog body
    d.ellipse([cx - 42, cy - 34, cx + 42, cy + 44], fill=(46, 139, 87, 255), outline=(24, 80, 48, 255), width=3)
    # Eyes (facing UP = -Y)
    for ex in (-20, 20):
        d.ellipse([cx + ex - 12, cy - 36, cx + ex + 12, cy - 12], fill=(245, 230, 140, 255), outline=(20, 60, 35, 255), width=2)
        d.ellipse([cx + ex - 5, cy - 30, cx + ex + 5, cy - 18], fill=(20, 20, 20, 255))
    # Mouth / snout
    d.polygon([(cx - 16, cy - 32), (cx + 16, cy - 32), (cx + 10, cy - 52), (cx - 10, cy - 52)], fill=(36, 115, 70, 255))
    # Back stone crest (next ball slot)
    d.ellipse([cx - 14, cy + 4, cx + 14, cy + 32], fill=(30, 45, 35, 255), outline=(212, 175, 55, 255), width=2)
    im.save(SPRITES_DIR / "frog_classic.png", "PNG")


def make_skull(size: int = 96):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx, cy = size // 2, size // 2
    d.ellipse([cx - 38, cy - 38, cx + 38, cy + 34], fill=(215, 205, 180, 255), outline=(90, 75, 55, 255), width=4)
    d.rectangle([cx - 22, cy + 16, cx + 22, cy + 38], fill=(200, 190, 165, 255), outline=(90, 75, 55, 255), width=3)
    # Eyes
    d.ellipse([cx - 22, cy - 14, cx - 6, cy + 4], fill=(25, 15, 15, 255))
    d.ellipse([cx + 6, cy - 14, cx + 22, cy + 4], fill=(25, 15, 15, 255))
    # Nose
    d.polygon([(cx, cy + 2), (cx - 6, cy + 14), (cx + 6, cy + 14)], fill=(40, 25, 25, 255))
    im.save(SPRITES_DIR / "skull_goal.png", "PNG")


def make_coin(size: int = 48):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([4, 4, size - 4, size - 4], fill=(255, 205, 45, 255), outline=(185, 130, 10, 255), width=3)
    d.ellipse([12, 12, size - 12, size - 12], outline=(255, 240, 160, 255), width=2)
    im.save(SPRITES_DIR / "coin.png", "PNG")


def make_temple_bg(name: str, c1: tuple, c2: tuple, w: int = 1280, h: int = 720):
    im = Image.new("RGB", (w, h), c1)
    d = ImageDraw.Draw(im)
    for y in range(h):
        t = y / max(1, h - 1)
        r = int(c1[0] * (1 - t) + c2[0] * t)
        g = int(c1[1] * (1 - t) + c2[1] * t)
        b = int(c1[2] * (1 - t) + c2[2] * t)
        d.line([(0, y), (w, y)], fill=(r, g, b))
    # Subtle stone tile grid
    for gx in range(0, w, 160):
        d.line([(gx, 0), (gx, h)], fill=(0, 0, 0), width=1)
    for gy in range(0, h, 120):
        d.line([(0, gy), (w, gy)], fill=(0, 0, 0), width=1)
    im = im.filter(ImageFilter.GaussianBlur(radius=0.5))
    im.save(LEVELS_DIR / f"{name}.png", "PNG")


def make_ui_assets():
    # Menu background
    make_temple_bg("menu_bg", (18, 36, 28), (8, 16, 14), 1280, 720)
    (LEVELS_DIR / "menu_bg.png").replace(UI_DIR / "menu_bg.png")
    # Stone button
    btn = Image.new("RGBA", (320, 72), (0, 0, 0, 0))
    d = ImageDraw.Draw(btn)
    d.rounded_rectangle([2, 2, 318, 70], radius=16, fill=(76, 86, 72, 255), outline=(212, 175, 55, 255), width=4)
    d.rounded_rectangle([8, 8, 312, 64], radius=12, outline=(130, 142, 122, 180), width=2)
    btn.save(UI_DIR / "stone_button.png", "PNG")


def build_manifest():
    manifest = {
        "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "source_note": "Procedural fallback PNG assets (spriters-resource.com returned HTTP 403). Replace with original sheets if desired and re-run manifest.",
        "assets": [],
    }
    for fpath in sorted(OUT_BASE.rglob("*.png")):
        rel_public = "/" + str(fpath.relative_to(ROOT / "public")).replace("\\", "/")
        rel_cat = str(fpath.relative_to(OUT_BASE)).replace("\\", "/")
        category = rel_cat.split("/")[0] if "/" in rel_cat else "other"
        with Image.open(fpath) as im:
            w, h = im.size
        manifest["assets"].append({
            "name": fpath.stem,
            "category": category,
            "path": rel_public,
            "width": w,
            "height": h,
            "bytes": fpath.stat().st_size,
        })
    (OUT_BASE / "assets_manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return len(manifest["assets"])


if __name__ == "__main__":
    make_ball("ball_red", (225, 45, 45), (140, 15, 15))
    make_ball("ball_blue", (45, 115, 235), (15, 55, 145))
    make_ball("ball_green", (45, 185, 75), (15, 105, 35))
    make_ball("ball_yellow", (240, 200, 35), (160, 120, 10))
    make_ball("ball_purple", (165, 65, 215), (90, 25, 130))
    make_ball("ball_white", (230, 235, 240), (140, 150, 160))
    make_ball("ball_stone", (125, 125, 130), (65, 65, 70))
    make_ball("ball_joker", (255, 140, 210), (255, 215, 80))
    make_frog()
    make_skull()
    make_coin()
    make_temple_bg("temple_zukulkan", (26, 52, 36), (12, 24, 18))
    make_temple_bg("temple_quetzal", (48, 36, 22), (20, 14, 10))
    make_temple_bg("temple_popopoyolli", (32, 38, 56), (14, 16, 28))
    make_temple_bg("temple_secret", (46, 24, 52), (18, 10, 26))
    make_ui_assets()
    total = build_manifest()
    print(f"Generated {total} fallback PNG assets + assets_manifest.json")

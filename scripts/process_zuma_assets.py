import json
import re
import shutil
import time
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "zuma"
OUT_BASE = ROOT / "public" / "assets" / "original"
LEVELS_DIR = OUT_BASE / "levels"
UI_DIR = OUT_BASE / "ui"
SPRITES_DIR = OUT_BASE / "sprites"

# Clean previous assets so only real original assets remain
for d in (LEVELS_DIR, UI_DIR, SPRITES_DIR):
    if d.exists():
        shutil.rmtree(d)
    d.mkdir(parents=True, exist_ok=True)


def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"[^a-z0-9]+", "_", text)
    return text.strip("_") or "asset"


def crop_save(im: Image.Image, box: tuple, dest: Path, trim_white: bool = False):
    sub = im.crop(box).convert("RGBA")
    if trim_white:
        px = sub.load()
        w, h = sub.size
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if r > 248 and g > 248 and b > 248:
                    px[x, y] = (r, g, b, 0)
    sub.save(dest, "PNG")


def process_levels():
    count = 0
    prefix = "PC _ Computer - Zuma Deluxe - Levels - "
    for p in sorted(SRC_DIR.glob(f"{prefix}*.png")):
        name = slugify(p.name[len(prefix):-4])
        dest = LEVELS_DIR / f"{name}.png"
        shutil.copy2(p, dest)
        count += 1
    return count


def process_gameplay_sprites():
    # 1. Balls.png (192x1632 = 6 colors x 51 frames of 32x32)
    balls_path = SRC_DIR / "PC _ Computer - Zuma Deluxe - Gameplay - Balls.png"
    if balls_path.exists():
        balls = Image.open(balls_path).convert("RGBA")
        balls.save(SPRITES_DIR / "balls_sheet.png", "PNG")
        colors = ["blue", "green", "purple", "red", "white", "yellow"]
        for i, c in enumerate(colors):
            crop_save(balls, (i * 32, 0, (i + 1) * 32, 32), SPRITES_DIR / f"ball_{c}.png")

    # 2. Characters.png (169x280)
    char_path = SRC_DIR / "PC _ Computer - Zuma Deluxe - Gameplay - Characters.png"
    if char_path.exists():
        ch = Image.open(char_path).convert("RGBA")
        ch.save(SPRITES_DIR / "characters_sheet.png", "PNG")
        crop_save(ch, (1, 1, 109, 109), SPRITES_DIR / "frog.png")
        crop_save(ch, (111, 1, 168, 21), SPRITES_DIR / "frog_eyes_half.png")
        crop_save(ch, (111, 22, 168, 42), SPRITES_DIR / "frog_eyes_closed.png")
        crop_save(ch, (111, 44, 142, 98), SPRITES_DIR / "frog_tongue.png")
        crop_save(ch, (1, 127, 157, 267), SPRITES_DIR / "godhead.png")

    # 3. Power-Ups.png (387x388)
    pu_path = SRC_DIR / "PC _ Computer - Zuma Deluxe - Gameplay - Power-Ups.png"
    if pu_path.exists():
        pu = Image.open(pu_path).convert("RGBA")
        pu.save(SPRITES_DIR / "powerups_sheet.png", "PNG")
        # Top-left 192x128: 6 colors (blue, green, purple, red, white, yellow) x 4 powerups (accuracy, reverse, bomb, slow)
        crop_save(pu, (1, 1, 193, 129), SPRITES_DIR / "powerups_balls_grid.png")
        crop_save(pu, (194, 1, 386, 129), SPRITES_DIR / "powerups_glow_grid.png")
        crop_save(pu, (1, 156, 97, 172), SPRITES_DIR / "powerups_light.png")
        crop_save(pu, (1, 230, 91, 245), SPRITES_DIR / "powerups_dotz.png")
        pu_types = ["accuracy", "reverse", "bomb", "slow"]
        colors = ["blue", "green", "purple", "red", "white", "yellow"]
        for r, pt in enumerate(pu_types):
            for c, col in enumerate(colors):
                crop_save(pu, (1 + c * 32, 1 + r * 32, 1 + (c + 1) * 32, 1 + (r + 1) * 32), SPRITES_DIR / f"powerup_{pt}_{col}.png")

    # 4. Miscellaneous.png (294x1482)
    misc_path = SRC_DIR / "PC _ Computer - Zuma Deluxe - Gameplay - Miscellaneous.png"
    if misc_path.exists():
        misc = Image.open(misc_path).convert("RGBA")
        misc.save(SPRITES_DIR / "miscellaneous_sheet.png", "PNG")

    # 5. Sparkle.png (280x20, black bg -> luminance alpha)
    sp_path = SRC_DIR / "PC _ Computer - Zuma Deluxe - Gameplay - Sparkle.png"
    if sp_path.exists():
        sp = Image.open(sp_path).convert("RGBA")
        px = sp.load()
        for y in range(sp.height):
            for x in range(sp.width):
                r, g, b, _ = px[x, y]
                a = max(r, g, b)
                px[x, y] = (r, g, b, a if a > 12 else 0)
        sp.save(SPRITES_DIR / "sparkle_sheet.png", "PNG")


def process_ui():
    # Main Menu.png (1515x644)
    mm_path = SRC_DIR / "PC _ Computer - Zuma Deluxe - UI - Main Menu.png"
    if mm_path.exists():
        mm = Image.open(mm_path).convert("RGBA")
        mm.save(UI_DIR / "main_menu_sheet.png", "PNG")
        crop_save(mm, (1, 1, 641, 481), UI_DIR / "menu_bg.png")
        crop_save(mm, (1, 482, 513, 643), UI_DIR / "menu_sky.png")
        crop_save(mm, (1238, 1, 1325, 93), UI_DIR / "menu_sun.png", trim_white=True)
        crop_save(mm, (1090, 369, 1223, 494), UI_DIR / "menu_frog_hat.png", trim_white=True)
        crop_save(mm, (1342, 1, 1514, 502), UI_DIR / "menu_ufo_sheet.png", trim_white=True)
        # Main Menu stone buttons (normal / hover / pressed)
        crop_save(mm, (670, 1, 1152, 89), UI_DIR / "btn_adventure_strip.png")
        crop_save(mm, (670, 90, 1206, 177), UI_DIR / "btn_gauntlet_strip.png")
        crop_save(mm, (670, 178, 1267, 264), UI_DIR / "btn_options_strip.png")
        crop_save(mm, (670, 266, 1030, 392), UI_DIR / "btn_more_games_strip.png")
        crop_save(mm, (670, 393, 1030, 534), UI_DIR / "btn_quit_strip.png")

    # UI.png (1006x966)
    ui_path = SRC_DIR / "PC _ Computer - Zuma Deluxe - UI - UI.png"
    if ui_path.exists():
        ui = Image.open(ui_path).convert("RGBA")
        ui.save(UI_DIR / "ui_sheet.png", "PNG")
        crop_save(ui, (1, 1, 641, 481), UI_DIR / "sun_emblem.png")
        crop_save(ui, (1, 484, 641, 964), UI_DIR / "hud_frame.png")
        crop_save(ui, (643, 1, 886, 243), UI_DIR / "dialog_box.png")
        crop_save(ui, (782, 250, 1000, 286), UI_DIR / "zuma_bar_empty.png")
        crop_save(ui, (643, 362, 707, 381), UI_DIR / "zuma_bar_yellow.png")
        crop_save(ui, (643, 382, 707, 401), UI_DIR / "zuma_bar_green.png")
        crop_save(ui, (708, 362, 945, 388), UI_DIR / "btn_menu_strip.png")
        crop_save(ui, (708, 389, 738, 419), UI_DIR / "frog_life_icon.png")

    # Copy remaining UI reference sheets cleanly
    for extra in ("Adventure", "Gauntlet", "Instructions", "More Games", "Trial"):
        p = SRC_DIR / f"PC _ Computer - Zuma Deluxe - UI - {extra}.png"
        if p.exists():
            shutil.copy2(p, UI_DIR / f"{slugify(extra)}_sheet.png")


def build_manifest():
    manifest = {
        "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "source": "Original Zuma Deluxe assets from d:/KvízBox/zuma",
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
    lvl_cnt = process_levels()
    process_gameplay_sprites()
    process_ui()
    total = build_manifest()
    print(json.dumps({"levels_copied": lvl_cnt, "assets_manifest_total": total}, indent=2))

import json
import os
import re
import time
from io import BytesIO
from pathlib import Path
from urllib.parse import urljoin, urlparse

import requests
from bs4 import BeautifulSoup
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_BASE = ROOT / "public" / "assets" / "original"
LEVELS_DIR = OUT_BASE / "levels"
UI_DIR = OUT_BASE / "ui"
SPRITES_DIR = OUT_BASE / "sprites"
SLICED_DIR = SPRITES_DIR / "sliced"
DATA_DIR = ROOT / "public" / "zuma" / "data"

for d in (LEVELS_DIR, UI_DIR, SPRITES_DIR, SLICED_DIR, DATA_DIR):
    d.mkdir(parents=True, exist_ok=True)

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}

SESSION = requests.Session()
SESSION.headers.update(HEADERS)


def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"[^a-z0-9]+", "_", text)
    return text.strip("_") or "asset"


def categorize_sheet(title: str) -> Path:
    t = title.lower()
    if any(k in t for k in ("stage", "level", "background", "temple", "board", "map", "track")):
        return LEVELS_DIR
    if any(k in t for k in ("menu", "ui", "button", "font", "hud", "title", "cursor", "bar", "icon", "adventure", "gauntlet")):
        return UI_DIR
    return SPRITES_DIR


def fetch_spriters_resource():
    url = "https://www.spriters-resource.com/pc_computer/zumadeluxe/"
    report = {"url": url, "status": None, "downloaded": [], "errors": []}
    try:
        resp = SESSION.get(url, timeout=20)
        report["status"] = resp.status_code
        if resp.status_code != 200:
            report["errors"].append(f"HTTP {resp.status_code} on index page")
            return report
    except Exception as e:
        report["errors"].append(str(e))
        return report

    soup = BeautifulSoup(resp.text, "html.parser")
    sheet_links = []
    seen_hrefs = set()

    for a in soup.find_all("a", href=True):
        href = a["href"]
        if "/pc_computer/zumadeluxe/sheet/" in href or "/sheet/" in href:
            full = urljoin(url, href)
            if full not in seen_hrefs:
                seen_hrefs.add(full)
                title = a.get_text(" ", strip=True)
                if not title:
                    img = a.find("img")
                    if img and img.get("alt"):
                        title = img["alt"]
                if not title:
                    title = f"sheet_{href.rstrip('/').split('/')[-1]}"
                sheet_links.append((title, full))

    for title, sheet_url in sheet_links:
        try:
            m = re.search(r"/sheet/(\d+)", sheet_url)
            if not m:
                continue
            sheet_id = m.group(1)
            dl_url = f"https://www.spriters-resource.com/download/{sheet_id}/"
            r = SESSION.get(dl_url, headers={"Referer": sheet_url}, timeout=25)
            if r.status_code != 200 or not r.content:
                # Fallback: inspect sheet page for direct image
                sp = SESSION.get(sheet_url, timeout=20)
                if sp.status_code == 200:
                    sp_soup = BeautifulSoup(sp.text, "html.parser")
                    img_tag = sp_soup.select_one("#sheet-container img, .sheet-image img, img[src*='sheets']")
                    if img_tag and img_tag.get("src"):
                        r = SESSION.get(urljoin(sheet_url, img_tag["src"]), timeout=25)
                if r.status_code != 200:
                    report["errors"].append(f"{title} ({sheet_id}): HTTP {r.status_code}")
                    continue

            ctype = r.headers.get("Content-Type", "").lower()
            if "html" in ctype:
                report["errors"].append(f"{title} ({sheet_id}): returned HTML instead of image")
                continue

            dest_dir = categorize_sheet(title)
            ext = ".png"
            if "gif" in ctype:
                ext = ".gif"
            elif "jpeg" in ctype or "jpg" in ctype:
                ext = ".jpg"

            fname = f"{slugify(title)}_{sheet_id}{ext}"
            fpath = dest_dir / fname

            # Convert to PNG if GIF/JPG or save directly
            try:
                im = Image.open(BytesIO(r.content))
                if ext != ".png":
                    fpath = dest_dir / f"{slugify(title)}_{sheet_id}.png"
                im.save(fpath, "PNG")
            except Exception:
                fpath.write_bytes(r.content)

            report["downloaded"].append(str(fpath.relative_to(ROOT)).replace("\\", "/"))
            time.sleep(0.35)
        except Exception as e:
            report["errors"].append(f"{title}: {e}")

    return report


def auto_slice_sprites():
    """Slice multi-sprite sheets in sprites/ into transparent individual PNGs."""
    sliced_files = []
    for fpath in sorted(SPRITES_DIR.glob("*.png")):
        try:
            im = Image.open(fpath).convert("RGBA")
            w, h = im.size
            if w < 32 or h < 32:
                continue

            # Detect solid background color from corners if image has no transparency
            alpha_extrema = im.getchannel("A").getextrema()
            pixels = im.load()
            if alpha_extrema[0] == 255:
                # Sample top-left pixel as background key
                bg = pixels[0, 0][:3]
                # Make pixels matching bg within small tolerance transparent
                tol = 12
                for y in range(h):
                    for x in range(w):
                        r, g, b, a = pixels[x, y]
                        if abs(r - bg[0]) <= tol and abs(g - bg[1]) <= tol and abs(b - bg[2]) <= tol:
                            pixels[x, y] = (r, g, b, 0)

            # Find bounding boxes via row/col projection or simple BFS on downscaled mask
            alpha = im.getchannel("A")
            # Simple connected-component bounding boxes using 2D scan on non-empty rows/cols
            # First split by horizontal transparent bands, then vertical transparent bands
            row_has = [any(alpha.getpixel((x, y)) > 10 for x in range(w)) for y in range(h)]
            y_bands = []
            in_band = False
            start_y = 0
            for y, has in enumerate(row_has):
                if has and not in_band:
                    in_band = True
                    start_y = y
                elif not has and in_band:
                    in_band = False
                    if y - start_y >= 8:
                        y_bands.append((start_y, y))
            if in_band and h - start_y >= 8:
                y_bands.append((start_y, h))

            count = 0
            stem = fpath.stem
            for y0, y1 in y_bands:
                col_has = [any(alpha.getpixel((x, y)) > 10 for y in range(y0, y1)) for x in range(w)]
                in_col = False
                start_x = 0
                for x, has in enumerate(col_has):
                    if has and not in_col:
                        in_col = True
                        start_x = x
                    elif not has and in_col:
                        in_col = False
                        if x - start_x >= 8:
                            crop = im.crop((start_x, y0, x, y1))
                            bbox = crop.getbbox()
                            if bbox:
                                crop = crop.crop(bbox)
                                if crop.width >= 8 and crop.height >= 8 and count < 80:
                                    count += 1
                                    out = SLICED_DIR / f"{stem}_{count:02d}.png"
                                    crop.save(out, "PNG")
                                    sliced_files.append(str(out.relative_to(ROOT)).replace("\\", "/"))
                if in_col and w - start_x >= 8:
                    crop = im.crop((start_x, y0, w, y1))
                    bbox = crop.getbbox()
                    if bbox:
                        crop = crop.crop(bbox)
                        if crop.width >= 8 and crop.height >= 8 and count < 80:
                            count += 1
                            out = SLICED_DIR / f"{stem}_{count:02d}.png"
                            crop.save(out, "PNG")
                            sliced_files.append(str(out.relative_to(ROOT)).replace("\\", "/"))
        except Exception:
            pass
    return sliced_files


def fetch_strategywiki_levels():
    url = "https://strategywiki.org/wiki/Zuma_Deluxe/Levels"
    report = {"url": url, "status": None, "stages": [], "errors": []}
    try:
        resp = SESSION.get(url, timeout=20)
        report["status"] = resp.status_code
        if resp.status_code != 200:
            report["errors"].append(f"HTTP {resp.status_code}")
            return report
    except Exception as e:
        report["errors"].append(str(e))
        return report

    soup = BeautifulSoup(resp.text, "html.parser")
    content = soup.select_one("#mw-content-text .mw-parser-output") or soup

    stages = []
    current_stage = None
    for el in content.find_all(["h2", "h3", "ul", "ol", "table"]):
        if el.name in ("h2", "h3"):
            txt = el.get_text(" ", strip=True).replace("[edit]", "").strip()
            if any(k in txt.lower() for k in ("stage", "temple", "level", "space")):
                current_stage = {"stage": txt, "levels": []}
                stages.append(current_stage)
        elif el.name in ("ul", "ol") and current_stage is not None:
            for li in el.find_all("li", recursive=False):
                name = li.get_text(" ", strip=True)
                if name and len(name) < 80 and name not in current_stage["levels"]:
                    current_stage["levels"].append(name)
        elif el.name == "table" and current_stage is not None:
            for tr in el.find_all("tr"):
                cells = [c.get_text(" ", strip=True) for c in tr.find_all(["td", "th"])]
                if cells and len(cells[0]) < 60 and not cells[0].lower().startswith(("level", "stage", "#")):
                    current_stage["levels"].append(cells[0])

    # Filter out empty stages
    stages = [s for s in stages if s["levels"]]
    report["stages"] = stages
    out_path = DATA_DIR / "levels_catalog.json"
    out_path.write_text(json.dumps(stages, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return report


def build_manifest():
    manifest = {"generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "assets": []}
    for fpath in sorted(OUT_BASE.rglob("*")):
        if fpath.is_file() and fpath.suffix.lower() in (".png", ".jpg", ".jpeg", ".gif", ".webp"):
            rel_public = "/" + str(fpath.relative_to(ROOT / "public")).replace("\\", "/")
            rel_cat = str(fpath.relative_to(OUT_BASE)).replace("\\", "/")
            category = rel_cat.split("/")[0] if "/" in rel_cat else "other"
            w, h = 0, 0
            try:
                with Image.open(fpath) as im:
                    w, h = im.size
            except Exception:
                pass
            manifest["assets"].append({
                "name": fpath.stem,
                "category": category,
                "path": rel_public,
                "width": w,
                "height": h,
                "bytes": fpath.stat().st_size,
            })
    manifest_path = OUT_BASE / "assets_manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return len(manifest["assets"])


if __name__ == "__main__":
    sr = fetch_spriters_resource()
    sliced = auto_slice_sprites()
    sw = fetch_strategywiki_levels()
    total_assets = build_manifest()
    print(json.dumps({
        "spriters_resource": {
            "status": sr["status"],
            "downloaded_count": len(sr["downloaded"]),
            "errors_count": len(sr["errors"]),
            "sample_errors": sr["errors"][:5],
        },
        "sliced_sprites_count": len(sliced),
        "strategywiki": {
            "status": sw["status"],
            "stages_count": len(sw["stages"]),
            "levels_count": sum(len(s["levels"]) for s in sw["stages"]),
            "errors": sw["errors"],
        },
        "assets_manifest_total": total_assets,
    }, indent=2, ensure_ascii=False))

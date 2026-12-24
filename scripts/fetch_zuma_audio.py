import json
import re
import time
from pathlib import Path
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
AUDIO_BASE = ROOT / "public" / "assets" / "audio" / "original"
SFX_DIR = AUDIO_BASE / "sfx"
MUSIC_DIR = AUDIO_BASE / "music"

for d in (SFX_DIR, MUSIC_DIR):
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
    return text.strip("_") or "audio"


def fetch_sounds_resource():
    url = "https://www.sounds-resource.com/pc_computer/zumadeluxe/"
    report = {"url": url, "status": None, "downloaded": [], "errors": []}
    try:
        resp = SESSION.get(url, timeout=20)
        report["status"] = resp.status_code
        if resp.status_code != 200:
            report["errors"].append(f"HTTP {resp.status_code}")
            return report
    except Exception as e:
        report["errors"].append(str(e))
        return report
    return report


def fetch_khinsider():
    url = "https://downloads.khinsider.com/game-soundtracks/album/zuma-deluxe"
    report = {"url": url, "status": None, "downloaded": [], "errors": []}
    try:
        resp = SESSION.get(url, timeout=20)
        report["status"] = resp.status_code
        if resp.status_code != 200:
            report["errors"].append(f"HTTP {resp.status_code}")
            return report
        soup = BeautifulSoup(resp.text, "html.parser")
        track_pages = []
        seen = set()
        for a in soup.select("table#songlist a[href$='.mp3'], table#songlist a[href$='.ogg'], table#songlist td.clickable-row a"):
            full = urljoin(url, a["href"])
            if full not in seen:
                seen.add(full)
                track_pages.append((a.get_text(" ", strip=True), full))
        for title, turl in track_pages[:20]:
            tr = SESSION.get(turl, timeout=20)
            if tr.status_code != 200:
                continue
            tsoup = BeautifulSoup(tr.text, "html.parser")
            audio_link = tsoup.select_one("a[href$='.mp3'], a[href$='.ogg'], audio source, audio[src]")
            if audio_link:
                src = audio_link.get("href") or audio_link.get("src")
                if src:
                    dl = SESSION.get(urljoin(turl, src), timeout=30)
                    if dl.status_code == 200 and dl.content:
                        ext = ".ogg" if ".ogg" in src.lower() else ".mp3"
                        fname = f"{slugify(title)}{ext}"
                        out = MUSIC_DIR / fname
                        out.write_bytes(dl.content)
                        report["downloaded"].append(fname)
            time.sleep(0.25)
    except Exception as e:
        report["errors"].append(str(e))
    return report


def fetch_archive_org():
    # Archive.org metadata API is open and clean for sanctioned downloads
    item_id = "zuma-deluxe-soundtrack"
    meta_url = f"https://archive.org/metadata/{item_id}"
    report = {"url": meta_url, "status": None, "downloaded": [], "errors": []}
    try:
        resp = SESSION.get(meta_url, timeout=20)
        report["status"] = resp.status_code
        if resp.status_code != 200:
            report["errors"].append(f"HTTP {resp.status_code}")
            return report
        data = resp.json()
        files = data.get("files", [])
        # Prefer .mp3 or .ogg
        audio_files = [
            f for f in files
            if f.get("name", "").lower().endswith((".mp3", ".ogg"))
        ]
        # Deduplicate by stem, preferring mp3
        by_stem = {}
        for f in audio_files:
            name = f["name"]
            stem = Path(name).stem
            ext = Path(name).suffix.lower()
            if stem not in by_stem or ext == ".mp3":
                by_stem[stem] = f
        for stem, f in sorted(by_stem.items())[:25]:
            name = f["name"]
            dl_url = f"https://archive.org/download/{item_id}/{name}"
            r = SESSION.get(dl_url, timeout=40)
            if r.status_code == 200 and len(r.content) > 1000:
                clean_name = f"{slugify(stem)}{Path(name).suffix.lower()}"
                out = MUSIC_DIR / clean_name
                out.write_bytes(r.content)
                report["downloaded"].append(clean_name)
            else:
                report["errors"].append(f"{name}: HTTP {r.status_code}")
            time.sleep(0.2)
    except Exception as e:
        report["errors"].append(str(e))
    return report


def build_audio_manifest():
    manifest = {
        "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "music": [],
        "sfx": [],
        "sfx_events": [
            "shoot",
            "hit",
            "explode",
            "combo",
            "bonus_slow",
            "bonus_reverse",
            "bonus_bomb",
            "bonus_laser",
            "bonus_multiplier",
            "zuma",
            "win",
            "lose",
            "fireball",
            "chain_lightning",
            "stone_crack",
            "stone_break",
            "ability_activate"
        ],
    }
    for fpath in sorted(MUSIC_DIR.glob("*")):
        if fpath.is_file() and fpath.suffix.lower() in (".mp3", ".ogg", ".wav"):
            manifest["music"].append({
                "name": fpath.stem,
                "path": "/" + str(fpath.relative_to(ROOT / "public")).replace("\\", "/"),
                "bytes": fpath.stat().st_size,
            })
    for fpath in sorted(SFX_DIR.glob("*")):
        if fpath.is_file() and fpath.suffix.lower() in (".mp3", ".ogg", ".wav"):
            manifest["sfx"].append({
                "name": fpath.stem,
                "path": "/" + str(fpath.relative_to(ROOT / "public")).replace("\\", "/"),
                "bytes": fpath.stat().st_size,
            })
    out_path = AUDIO_BASE / "audio_manifest.json"
    out_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return manifest


if __name__ == "__main__":
    sr = fetch_sounds_resource()
    kh = fetch_khinsider()
    ao = fetch_archive_org() if not kh["downloaded"] else {"status": "skipped", "downloaded": [], "errors": []}
    manifest = build_audio_manifest()
    print(json.dumps({
        "sounds_resource": sr,
        "khinsider": {"status": kh["status"], "downloaded": len(kh["downloaded"]), "errors": kh["errors"][:3]},
        "archive_org": {"status": ao["status"], "downloaded": len(ao["downloaded"]), "errors": ao["errors"][:3]},
        "manifest_music_count": len(manifest["music"]),
        "manifest_sfx_count": len(manifest["sfx"]),
    }, indent=2, ensure_ascii=False))

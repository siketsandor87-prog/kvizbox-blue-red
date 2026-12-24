import json
import shutil
import time
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "zuma"
AUDIO_BASE = ROOT / "public" / "assets" / "audio" / "original"
SFX_DIR = AUDIO_BASE / "sfx"
MUSIC_DIR = AUDIO_BASE / "music"

for d in (SFX_DIR, MUSIC_DIR):
    if d.exists():
        shutil.rmtree(d)
    d.mkdir(parents=True, exist_ok=True)


def extract_sfx_zip():
    extracted = []
    zpath = SRC_DIR / "PC _ Computer - Zuma Deluxe - Miscellaneous - Sound Effects.zip"
    if not zpath.exists():
        return extracted
    with zipfile.ZipFile(zpath) as zf:
        for info in zf.infolist():
            if info.is_dir():
                continue
            fname = Path(info.filename).name
            if fname.lower().endswith((".ogg", ".mp3", ".wav")):
                out = SFX_DIR / fname.lower()
                out.write_bytes(zf.read(info.filename))
                extracted.append(out.name)
    return sorted(extracted)


def copy_music():
    copied = []
    for p in sorted(SRC_DIR.rglob("*")):
        if p.is_file() and p.suffix.lower() in (".mp3", ".ogg", ".wav"):
            dest = MUSIC_DIR / p.name.lower()
            shutil.copy2(p, dest)
            copied.append(dest.name)
    return copied


def build_audio_manifest():
    sfx_list = []
    for fpath in sorted(SFX_DIR.glob("*")):
        if fpath.is_file():
            sfx_list.append({
                "name": fpath.stem,
                "path": "/" + str(fpath.relative_to(ROOT / "public")).replace("\\", "/"),
                "bytes": fpath.stat().st_size,
            })
    music_list = []
    for fpath in sorted(MUSIC_DIR.glob("*")):
        if fpath.is_file():
            music_list.append({
                "name": fpath.stem,
                "path": "/" + str(fpath.relative_to(ROOT / "public")).replace("\\", "/"),
                "bytes": fpath.stat().st_size,
            })

    # Map logical game events to original Zuma Deluxe .ogg filenames
    event_map = {
        "shoot": "fireball1",
        "swap": "pop",
        "hit": "ballclick1",
        "click": "ballclick2",
        "explode": "ballsdestroyed1",
        "combo": "chain1",
        "combo2": "ballsdestroyed2",
        "combo3": "ballsdestroyed3",
        "combo4": "ballsdestroyed4",
        "combo5": "ballsdestroyed5",
        "bonus_slow": "slowdown1",
        "bonus_reverse": "reverse1",
        "bonus_bomb": "bombexplode",
        "bonus_laser": "accuracy3",
        "bonus_multiplier": "chime1",
        "coin": "coingrab",
        "coin_appear": "jewelappear",
        "coin_vanish": "gemvanishes",
        "gap_bonus": "gapbonus1",
        "zuma": "choral1",
        "win": "endoflevelpop1",
        "lose": "earthquake",
        "warning": "warning1",
        "extra_life": "extralife",
        "button": "button1",
        "button_hover": "button2",
        "rolling": "rolling",
        "chant": "chant1",
        # Zuma 2 special events (layered onto original + Web Audio synthesis)
        "fireball": "bombexplode",
        "chain_lightning": "lighttrail2",
        "stone_crack": "ballclick2",
        "stone_break": "bombexplode",
        "ability_activate": "chant8"
    }

    manifest = {
        "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "source": "Original Zuma Deluxe Sound Effects.zip (38 OGG files)",
        "music": music_list,
        "sfx": sfx_list,
        "event_map": event_map,
    }
    (AUDIO_BASE / "audio_manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return manifest


if __name__ == "__main__":
    sfx = extract_sfx_zip()
    mus = copy_music()
    m = build_audio_manifest()
    print(json.dumps({
        "sfx_extracted": len(sfx),
        "music_copied": len(mus),
        "event_map_keys": len(m["event_map"]),
    }, indent=2))

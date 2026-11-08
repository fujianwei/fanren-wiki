"""Convert reviewed CC0 source downloads. Usage: source-dir ffmpeg-path output-dir."""
import hashlib
import json
import pathlib
import subprocess
import sys

source, ffmpeg, output = pathlib.Path(sys.argv[1]), sys.argv[2], pathlib.Path(sys.argv[3])
output.mkdir(parents=True, exist_ok=True)
packs = {
    "rpg": ("Kenney", "https://opengameart.org/content/50-rpg-sound-effects"),
    "interface": ("Kenney", "https://opengameart.org/content/interface-sounds"),
    "fantasy": ("artisticdude", "https://opengameart.org/content/rpg-sound-pack"),
}
sounds = {
    "select": ("interface", "pluck_001.ogg"),
    "confirm": ("interface", "confirmation_002.ogg"),
    "page": ("rpg", "bookFlip1.ogg"),
    "transition": ("rpg", "cloth2.ogg"),
    "good": ("interface", "glass_002.ogg"),
    "beast": ("fantasy", "wolfman.wav"),
    "hit": ("rpg", "chop.ogg"),
    "sword": ("rpg", "drawKnife1.ogg"),
    "swing": ("fantasy", "swing.wav"),
    "magic": ("fantasy", "magic1.wav"),
    "breakthrough": ("fantasy", "spell.wav"),
    "fail": ("interface", "error_005.ogg"),
    "trade": ("rpg", "handleCoins.ogg"),
    "heal": ("fantasy", "bubble.wav"),
    "danger": ("fantasy", "shade5.wav"),
}
manifest = []
downloads = {
    "peace": "https://opengameart.org/sites/default/files/asianoriental2.ogg",
    "wander": "https://opengameart.org/sites/default/files/asianoriental1_0.ogg",
    "mystery": "https://opengameart.org/sites/default/files/mystery%20exploration.mp3",
    "farewell": "https://opengameart.org/sites/default/files/WhatIsLeft_0.mp3",
    "beast-battle": "https://opengameart.org/sites/default/files/battleThemeA.mp3",
    "rival-battle": "https://opengameart.org/sites/default/files/Juhani%20Junkala%20-%20Epic%20Boss%20Battle%20%5BSeamlessly%20Looping%5D.wav",
}

def convert(original, name, author, url, music=False):
    target = output / (name + (".mp3" if music else ".wav"))
    # These two source recordings are much quieter; measured peaks stay below -7 dBFS.
    gain = {"sword": 10.3, "transition": 1.3}.get(name, 0.65)
    filters = "loudnorm=I=-20:TP=-2:LRA=9" if music else f"highpass=f=65,volume={gain},alimiter=limit=0.8:level=false"
    codec = ["-c:a", "libmp3lame", "-b:a", "128k"] if music else ["-c:a", "pcm_s16le"]
    subprocess.run([ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-i", str(original), "-map_metadata", "-1", "-af", filters, "-ar", "44100" if music else "22050", "-ac", "2" if music else "1", *codec, str(target)], check=True)
    from urllib.parse import unquote
    manifest.append({"file": target.name, "original": unquote(downloads[name].rsplit("/", 1)[1]) if music else original.name, "author": author, "source": url, "download": downloads.get(name, {"rpg": "https://opengameart.org/sites/default/files/RPGsounds_Kenney.zip", "interface": "https://opengameart.org/sites/default/files/kenney_interfaceSounds.zip", "fantasy": "https://opengameart.org/sites/default/files/rpg_sound_pack.zip"}.get(original.relative_to(source).parts[0], url)), "license": "CC0-1.0", "sourceSha256": hashlib.sha256(original.read_bytes()).hexdigest(), "sha256": hashlib.sha256(target.read_bytes()).hexdigest(), "bytes": target.stat().st_size, "processing": filters + "; " + ("MP3 128 kbps stereo" if music else "PCM WAV mono 22050 Hz")})

for name, (pack, filename) in sounds.items():
    originals = [p for p in (source / pack).rglob(filename) if "__MACOSX" not in p.parts]
    if len(originals) != 1:
        raise ValueError((name, originals))
    convert(originals[0], name, *packs[pack])
convert(source / "peace.ogg", "peace", "Tozan", "https://opengameart.org/content/asianoriental2", True)
convert(source / "rival.mp3", "beast-battle", "cynicmusic", "https://opengameart.org/content/battle-theme-a", True)
convert(source / "battle.wav", "rival-battle", "Juhani Junkala / SubspaceAudio", "https://opengameart.org/content/boss-battle-music", True)
convert(source / "wander.ogg", "wander", "Tozan", "https://opengameart.org/content/asianoriental1", True)
convert(source / "mystery.mp3", "mystery", "PolygonDan", "https://opengameart.org/content/cc0-mystery", True)
convert(source / "farewell.mp3", "farewell", "SeKa", "https://opengameart.org/content/sad-scene-music-what-is-left", True)
(output / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"Prepared {len(manifest)} assets, {sum(item['bytes'] for item in manifest):,} bytes")

"""Verify that a built APK contains an independent, complete game bundle."""
import hashlib
import json
import re
import sys
import zipfile
from pathlib import Path
from urllib.parse import unquote, urlparse

apk = Path(sys.argv[1] if len(sys.argv) > 1 else "android/app/build/outputs/apk/debug/app-debug.apk")
prefix = "assets/public/"
with zipfile.ZipFile(apk) as archive:
    assert archive.testzip() is None, "Corrupt APK ZIP entry"
    entries = set(archive.namelist())
    assert "AndroidManifest.xml" in entries and "classes.dex" in entries
    assert any("ic_launcher" in entry for entry in entries), "Missing native icon"
    for route in ["", "peta/", "prestasi/", "materi/", "profil/"]:
        name = prefix + route + "index.html"
        assert name in entries, f"Missing route {route}"
        html = archive.read(name).decode()
        assert "/@oj-start/live-reload" not in html, "Development socket must not ship"
        for value in re.findall(r'(?:src|href)="(/[^"<>]+)"', html):
            path = unquote(urlparse(value.replace("&amp;", "&")).path).lstrip("/")
            if not path or path in ["peta", "prestasi", "materi", "profil"]:
                continue
            assert prefix + path in entries, f"Missing page asset {path}"
    source = Path("src/assets")
    pointers = list(source.rglob("*.asset.json"))
    assert pointers, "Missing official asset inventory"
    for pointer in pointers:
        path = json.loads(pointer.read_text())["url"].lstrip("/")
        assert prefix + path in entries, f"Missing official asset {path}"
        assert len(archive.read(prefix + path)) > 0, f"Empty official asset {path}"
    bootstrap = archive.read(prefix + "android-bootstrap.js").decode()
    for chunk in re.findall(r'"(/@oj-start/[^"<>]+\.js)"', bootstrap):
        assert prefix + chunk.lstrip("/") in entries, f"Missing lazy chunk {chunk}"
print(json.dumps({
    "apk": str(apk), "bytes": apk.stat().st_size,
    "sha256": hashlib.sha256(apk.read_bytes()).hexdigest(),
    "routes": 5, "officialAssets": len(pointers), "integrity": "passed",
}, indent=2))
"""Package a prepared extension for installation by Mymio Heart."""
from pathlib import Path
import json
import sys
from zipfile import ZipFile, ZIP_DEFLATED


ROOT = Path(__file__).resolve().parents[1]


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python scripts/package.py <built-site-directory>")
    manifest = ROOT / "mymio-extension.json"
    definition = json.loads(manifest.read_text(encoding="utf-8"))
    version = definition["version"]
    site = (ROOT / sys.argv[1]).resolve(strict=True)
    if not (site / "index.html").is_file():
        raise SystemExit("Build the extension first. index.html is missing.")
    target = ROOT / "dist" / (definition["id"] + ".zip")
    target.parent.mkdir(exist_ok=True)
    with ZipFile(target, "w", compression=ZIP_DEFLATED, compresslevel=6) as archive:
        archive.write(manifest, manifest.name)
        for entry in sorted(site.rglob("*")):
            if entry.is_symlink():
                raise SystemExit(f"Symlinks are not accepted: {entry}")
            if entry.is_file():
                archive.write(entry, (Path("site") / entry.relative_to(site)).as_posix())
    print(f"Packaged {definition['id']} {version} in {target.relative_to(ROOT)}")


if __name__ == "__main__":
    main()

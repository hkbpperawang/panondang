"""Bangun paket katalog lagu Panondang dari folder sumber lirik.

Format sumber yang didukung adalah format repo nyanyian-source:

    sumber/
      bn/1.json
      be/1.json
      kj/1.json

Setiap berkas berisi judul, judul_asli, nada_dasar, dan bait[] dengan
type/label/bait_no/baris. Hasilnya satu berkas JSON katalog yang diimpor
sekali ke Panondang, lalu dicari secara lokal dan offline.

Contoh:
    python scripts/build-lyric-pack.py ../nyanyian-source \
        --output panondang-katalog-lagu.json
"""

from __future__ import annotations

import argparse
import json
import re
from datetime import datetime, timezone
from pathlib import Path

COLLECTIONS = {
    "bn": {
        "name": "Buku Nyanyian HKBP",
        "short": "BN",
        "language": "Bahasa Indonesia",
    },
    "be": {
        "name": "Buku Ende",
        "short": "BE",
        "language": "Bahasa Batak Toba",
    },
    "kj": {
        "name": "Kidung Jemaat",
        "short": "KJ",
        "language": "Bahasa Indonesia",
    },
}

TAG_RE = re.compile(r"<[^>]+>")
TITLE_PREFIX_RE = re.compile(r"^(BN|BE|KJ)\s+([0-9]+[A-Za-z]?)\s+", re.IGNORECASE)


def clean_text(value: object) -> str:
    text = TAG_RE.sub("", str(value or ""))
    return re.sub(r"\s+", " ", text).strip()


def natural_number_key(number: str) -> tuple[int, str]:
    match = re.match(r"^(\d+)(.*)$", number)
    if not match:
        return (10**9, number)
    return (int(match.group(1)), match.group(2).lower())


def convert_song(collection_id: str, path: Path) -> dict:
    raw = json.loads(path.read_text(encoding="utf-8"))
    number = path.stem
    title = clean_text(raw.get("judul"))
    title = TITLE_PREFIX_RE.sub("", title).strip() or f"Lagu {number}"

    verses = []
    for verse in raw.get("bait") or []:
        lines = [clean_text(line) for line in verse.get("baris") or []]
        lines = [line for line in lines if line]
        if not lines:
            continue
        verses.append(
            {
                "type": clean_text(verse.get("type")) or "bait",
                "label": clean_text(verse.get("label")) or None,
                "number": clean_text(verse.get("bait_no")) or None,
                "lines": lines,
            }
        )

    if not verses:
        raise ValueError(f"{path} tidak memiliki bait yang dapat dibaca")

    return {
        "id": f"{collection_id}-{number.lower()}",
        "number": number,
        "title": title,
        "original_title": clean_text(raw.get("judul_asli")) or None,
        "key": clean_text(raw.get("nada_dasar")) or None,
        "verses": verses,
    }


def build_pack(source: Path, collection_ids: list[str]) -> dict:
    collections = []
    for collection_id in collection_ids:
        folder = source / collection_id
        if not folder.is_dir():
            raise FileNotFoundError(f"Folder koleksi tidak ditemukan: {folder}")

        songs = []
        errors = []
        for path in folder.glob("*.json"):
            try:
                songs.append(convert_song(collection_id, path))
            except Exception as error:  # laporkan semua berkas rusak sekaligus
                errors.append(f"{path}: {error}")
        if errors:
            raise ValueError("Berkas sumber bermasalah:\n" + "\n".join(errors[:20]))

        songs.sort(key=lambda song: natural_number_key(song["number"]))
        meta = COLLECTIONS[collection_id]
        collections.append(
            {
                "id": collection_id,
                "name": meta["name"],
                "short": meta["short"],
                "language": meta["language"],
                "songs": songs,
            }
        )

    return {
        "format": "panondang-catalogue",
        "version": 1,
        "name": "Katalog Lagu BN, BE, dan KJ",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source": "nyanyian-source",
        "collections": collections,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Folder nyanyian-source")
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("panondang-katalog-lagu.json"),
        help="Berkas paket katalog hasil",
    )
    parser.add_argument(
        "--collections",
        default="bn,be,kj",
        help="Koleksi yang dimasukkan, pisahkan dengan koma",
    )
    args = parser.parse_args()

    collection_ids = [item.strip().lower() for item in args.collections.split(",") if item.strip()]
    unknown = [item for item in collection_ids if item not in COLLECTIONS]
    if unknown:
        parser.error(f"Koleksi belum dikenal: {', '.join(unknown)}")

    pack = build_pack(args.source, collection_ids)
    args.output.write_text(
        json.dumps(pack, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    total = sum(len(collection["songs"]) for collection in pack["collections"])
    for collection in pack["collections"]:
        print(f"{collection['short']}: {len(collection['songs'])} lagu")
    print(f"Total: {total} lagu")
    print(f"Paket katalog: {args.output} ({args.output.stat().st_size:,} byte)")


if __name__ == "__main__":
    main()

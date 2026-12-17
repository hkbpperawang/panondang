#!/usr/bin/env python3
"""Buat latest.json untuk updater Panondang dari installer bertanda tangan."""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--version", required=True)
    parser.add_argument("--signature-file", required=True, type=Path)
    parser.add_argument("--url", required=True)
    parser.add_argument("--notes", default="")
    parser.add_argument("--output", default="latest.json", type=Path)
    args = parser.parse_args()

    signature = args.signature_file.read_text(encoding="utf-8").strip()
    if not signature:
        raise SystemExit("Berkas tanda tangan kosong")

    manifest = {
        "version": args.version.lstrip("v"),
        "notes": args.notes,
        "pub_date": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "platforms": {
            "windows-x86_64": {
                "signature": signature,
                "url": args.url,
            }
        },
    }
    args.output.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Manifest update: {args.output} (versi {manifest['version']})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

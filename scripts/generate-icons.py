"""Buat ikon aplikasi Panondang dari bentuk vektor sederhana.

Ikon biner tidak disimpan di repository. Jalankan skrip ini sebelum build
lokal; GitHub Actions menjalankannya otomatis untuk build Windows.
"""

import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src-tauri" / "icons"
OUT.mkdir(parents=True, exist_ok=True)

SIZE = 1024
image = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
draw = ImageDraw.Draw(image)
draw.rounded_rectangle([24, 24, SIZE - 24, SIZE - 24], radius=190, fill=(13, 25, 48, 255))

for index in range(9):
    y = 120 + index * 95
    draw.line([(80, y), (SIZE - 80, y - 180)], fill=(35, 58, 96, 90), width=18)

center = SIZE // 2
points = []
for index in range(8):
    angle = -math.pi / 2 + index * math.pi / 4
    radius = 330 if index % 2 == 0 else 92
    points.append((center + math.cos(angle) * radius, center + math.sin(angle) * radius))
draw.polygon(points, fill=(232, 182, 76, 255))
draw.ellipse([center - 72, center - 72, center + 72, center + 72], fill=(255, 233, 168, 255))

image.save(OUT / "icon.png")
for name, size in [("32x32.png", 32), ("128x128.png", 128), ("128x128@2x.png", 256)]:
    image.resize((size, size), Image.LANCZOS).save(OUT / name)

image.save(
    OUT / "icon.ico",
    sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
)
image.save(OUT / "icon.icns")
print(f"Ikon dibuat di {OUT}")

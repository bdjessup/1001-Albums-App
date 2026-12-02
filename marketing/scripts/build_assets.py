"""Builds the site's icons and share card from the app's own artwork.

Run from marketing/ after `bun install`:

    python3 -m pip install pillow fonttools brotli
    python3 scripts/build_assets.py

Sources:
- ../assets/images/icon.png: the app icon (record on brand orange).
- node_modules/@fontsource*: Geist and Instrument Serif, the site's own fonts,
  unpacked from WOFF2 for the share card.
"""

import io
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent.parent
REPO = HERE.parent
PUBLIC = HERE / "public"
FONTS = HERE / "node_modules"

INK = (20, 20, 20)
PAPER = (251, 247, 243)
BRAND = (242, 84, 45)
SUB = (189, 179, 171)


def font(path: str, size: int, weight: int | None = None) -> ImageFont.FreeTypeFont:
    tt = TTFont(FONTS / path)
    tt.flavor = None
    buf = io.BytesIO()
    tt.save(buf)
    buf.seek(0)
    f = ImageFont.truetype(buf, size)
    if weight is not None:
        try:
            f.set_variation_by_axes([weight])
        except OSError:
            pass
    return f


def rounded(img: Image.Image, radius_ratio: float = 0.2237) -> Image.Image:
    """Masks the square icon with an approximate iOS corner."""
    img = img.convert("RGBA")
    size = img.size[0]
    scale = 4
    mask = Image.new("L", (size * scale, size * scale), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, size * scale - 1, size * scale - 1), radius=int(size * scale * radius_ratio), fill=255
    )
    img.putalpha(mask.resize((size, size), Image.LANCZOS))
    return img


def icons() -> Image.Image:
    icon = Image.open(REPO / "assets" / "images" / "icon.png").convert("RGB")
    masked = rounded(icon)
    for size in (96, 192):
        masked.resize((size, size), Image.LANCZOS).save(PUBLIC / f"icon-{size}.webp", "WEBP", quality=90)
    masked.resize((192, 192), Image.LANCZOS).save(PUBLIC / "icon-192.png")
    masked.resize((512, 512), Image.LANCZOS).save(PUBLIC / "icon-512.png")
    # Apple touch icons are masked by the system, so they stay square.
    icon.resize((180, 180), Image.LANCZOS).save(PUBLIC / "apple-touch-icon.png")
    for size in (16, 32):
        masked.resize((size, size), Image.LANCZOS).save(PUBLIC / f"favicon-{size}.png")
    masked.resize((48, 48), Image.LANCZOS).save(PUBLIC / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    return masked


def record(size: int) -> Image.Image:
    """The icon's record, drawn large for the share card (same proportions as record.svg)."""
    s = 4
    img = Image.new("RGBA", (size * s, size * s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    c = size * s / 2
    unit = size * s / 1024 * 1.35  # the disc fills the image
    d.ellipse((c - 378.88 * unit, c - 378.88 * unit, c + 378.88 * unit, c + 378.88 * unit), fill=(5, 5, 5))
    for r in (340.992, 303.104, 265.216, 227.328):
        d.ellipse((c - r * unit, c - r * unit, c + r * unit, c + r * unit), outline=(38, 38, 38), width=int(5.3 * unit))
    r = 136.4 * unit
    d.ellipse((c - r, c - r, c + r, c + r), fill=BRAND)
    r = 18.9 * unit
    d.ellipse((c - r, c - r, c + r, c + r), fill=INK)
    return img.resize((size, size), Image.LANCZOS)


def share_card(icon: Image.Image) -> None:
    W, H = 1200, 630
    card = Image.new("RGB", (W, H), INK)
    rec = record(820)
    card.paste(rec, (W - 470, (H - 820) // 2), rec)
    d = ImageDraw.Draw(card)
    sans = "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2"
    serif = "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2"
    small = icon.resize((84, 84), Image.LANCZOS)
    card.paste(small, (80, 78), small)
    d.text((184, 98), "1001 Companion", font=font(sans, 38, 600), fill=PAPER)
    d.text((80, 236), "Today’s album,", font=font(sans, 92, 560), fill=PAPER)
    d.text((80, 336), "one tap away.", font=font(serif, 108), fill=BRAND)
    d.text(
        (80, 500),
        "An independent iPhone app for 1001 Albums Generator",
        font=font(sans, 30, 460),
        fill=SUB,
    )
    card.save(PUBLIC / "og.png", optimize=True)


if __name__ == "__main__":
    share_card(icons())

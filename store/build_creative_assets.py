"""Draws the App Store product page header and search results image.

Uses the website's fonts and record, so run `bun install` in marketing/ first:

    python3 -m pip install pillow fonttools brotli
    python3 store/build_creative_assets.py

Full-size PNGs land in store/creative/ (ignored by git) with small previews beside them.
Sizes and safe areas:
https://developer.apple.com/help/app-store-connect/reference/app-information/creative-assets-specifications
"""

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

STORE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(STORE.parent / "marketing" / "scripts"))
from build_assets import BRAND, INK, PAPER, font, record  # noqa: E402

OUT = STORE / "creative"
SANS = "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2"
SERIF = "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2"

# Canvas, then the safe area as left, top, right, bottom.
HEADER = ("product-page-header", (3840, 1646), (1097, 493, 2743, 1154))
SEARCH = ("search-results", (3840, 2560), (836, 765, 3004, 1795))


def grooves(canvas: Image.Image, center: tuple[int, int], color: tuple[int, int, int], first: int, step: int) -> None:
    """Rings like a record's grooves, spreading past the canvas."""
    scale = 2
    layer = Image.new("L", (canvas.width * scale, canvas.height * scale), 0)
    d = ImageDraw.Draw(layer)
    x, y = center[0] * scale, center[1] * scale
    for r in range(first * scale, 4200 * scale, step * scale):
        d.ellipse((x - r, y - r, x + r, y + r), outline=255, width=5 * scale)
    canvas.paste(color, (0, 0), layer.resize(canvas.size, Image.LANCZOS))


def rounded(img: Image.Image, radius: int) -> Image.Image:
    scale = 4
    mask = Image.new("L", (img.width * scale, img.height * scale), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, mask.width - 1, mask.height - 1), radius * scale, fill=255)
    img = img.convert("RGBA")
    img.putalpha(mask.resize(img.size, Image.LANCZOS))
    return img


def drop(canvas: Image.Image, img: Image.Image, x: int, y: int, blur: int = 40, dy: int = 34, strength: float = 0.4) -> None:
    """Places a cut-out with a soft shadow under it."""
    pad = blur * 3
    alpha = Image.new("L", (img.width + pad * 2, img.height + pad * 2), 0)
    alpha.paste(img.getchannel("A").point(lambda a: int(a * strength)), (pad, pad))
    canvas.paste((40, 12, 4), (x - pad, y - pad + dy), alpha.filter(ImageFilter.GaussianBlur(blur)))
    canvas.paste(img, (x, y), img)


def phone(capture: Path, width: int) -> Image.Image:
    """A plain frame around an untouched capture. The camera cutout is hardware, so it is drawn on top."""
    border = round(width * 0.021)
    screen = Image.open(capture).convert("RGB")
    sw = width - border * 2
    sh = round(sw * screen.height / screen.width)
    radius = round(width * 0.141)
    screen = rounded(screen.resize((sw, sh), Image.LANCZOS), radius - border)
    body = rounded(Image.new("RGB", (width, sh + border * 2), (62, 58, 56)), radius)
    inset = round(border * 0.3)
    bezel = rounded(Image.new("RGB", (width - inset * 2, body.height - inset * 2), (8, 8, 8)), radius - inset)
    body.alpha_composite(bezel, (inset, inset))
    body.alpha_composite(screen, (border, border))
    island = rounded(Image.new("RGB", (round(sw * 0.28), round(sh * 0.0385)), (0, 0, 0)), round(sh * 0.01925))
    body.alpha_composite(island, (border + round(sw * 0.36), border + round(sh * 0.0118)))
    return body


def words(canvas: Image.Image, safe: tuple, rows: list) -> list:
    """Draws each (text, x, baseline, font, color) row and returns the boxes it filled."""
    d = ImageDraw.Draw(canvas)
    boxes = []
    for text, x, baseline, face, color in rows:
        d.text((x, baseline), text, font=face, fill=color, anchor="ls")
        boxes.append(d.textbbox((x, baseline), text, font=face, anchor="ls"))
    return boxes


def header() -> tuple[Image.Image, list]:
    _, size, safe = HEADER
    canvas = Image.new("RGB", size, BRAND)
    side = 620
    top = safe[1] + (safe[3] - safe[1] - side) // 2
    disc = record(596)
    disc_x, disc_y = safe[2] - disc.width, top + (side - disc.height) // 2
    grooves(canvas, (disc_x + disc.width // 2, disc_y + disc.height // 2), (226, 72, 34), 430, 118)
    sleeve_x = disc_x - 300
    drop(canvas, disc, disc_x, disc_y)
    sleeve = rounded(Image.open(STORE / "capture" / "art" / "night-measure.jpg").resize((side, side), Image.LANCZOS), 10)
    drop(canvas, sleeve, sleeve_x, top)
    boxes = words(canvas, safe, [
        ("One album", safe[0], 800, font(SANS, 128, 600), INK),
        ("a day.", safe[0], 958, font(SERIF, 184), PAPER),
    ])
    return canvas, boxes + [(sleeve_x, top, safe[2], top + side)]


def search() -> tuple[Image.Image, list]:
    _, size, safe = SEARCH
    canvas = Image.new("RGB", size, PAPER)
    shots = STORE / "screenshots" / "iphone"
    today = phone(shots / "01-today.png", 1060)
    x, y = 1800, 448
    grooves(canvas, (x + 220, 2560), (244, 232, 222), 860, 150)
    drop(canvas, phone(shots / "02-history.png", 960), 2904, 690, strength=0.25)
    drop(canvas, today, x, y)
    disc = record(1480)
    drop(canvas, disc, x + 220 - 740, 2560 - 740)
    boxes = words(canvas, safe, [
        ("Today’s album,", safe[0], 1080, font(SANS, 126, 600), INK),
        ("one tap away.", safe[0], 1240, font(SERIF, 172), (201, 58, 22)),
        ("With a log of every", safe[0], 1420, font(SANS, 66, 440), (92, 85, 80)),
        ("one you’ve heard.", safe[0], 1504, font(SANS, 66, 440), (92, 85, 80)),
    ])
    # From the top of the cover to the artist's name.
    return canvas, boxes + [(x + 100, y + 319, x + 960, y + 1344)]


def main() -> None:
    (OUT / "previews").mkdir(parents=True, exist_ok=True)
    for (name, _, safe), draw in ((HEADER, header), (SEARCH, search)):
        image, boxes = draw()
        for box in boxes:
            if box[0] < safe[0] - 1 or box[1] < safe[1] or box[2] > safe[2] or box[3] > safe[3]:
                raise SystemExit(f"{name}: key art leaves the safe area {box}")
        image.save(OUT / f"{name}.png", optimize=True)
        image.resize((1600, round(1600 * image.height / image.width)), Image.LANCZOS).save(
            OUT / "previews" / f"{name}.jpg", quality=86
        )
        if "--guides" in sys.argv:
            ImageDraw.Draw(image).rectangle(safe, outline=(255, 0, 170), width=8)
            image.save(OUT / f"{name}-guides.jpg")
        print(f"Drew {name}.png")


if __name__ == "__main__":
    main()

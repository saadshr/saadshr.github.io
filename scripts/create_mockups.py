"""Wrap real screenshots in browser frames. Run: python scripts/create_mockups.py."""
from __future__ import annotations

import argparse
from collections import Counter
from pathlib import Path
from shutil import copyfile

from PIL import Image, ImageColor, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SUPPORTED = {'.png', '.jpg', '.jpeg', '.webp', '.bmp', '.tif', '.tiff'}


def render_mockup(source: Image.Image, title: str, *, scale: int = 2,
                  padding: int = 32, toolbar: int = 40,
                  start: str = '#e8eee8', end: str = '#b4cdbf') -> Image.Image:
    """Return a lossless presentation at scale × native size, without cropping."""
    if scale < 1 or padding < 16 or toolbar < 24:
        raise ValueError('Scale must be >= 1, padding >= 16 and toolbar >= 24.')
    image = ImageOps.exif_transpose(source).convert('RGBA')
    width, height = image.size
    canvas_size = ((width + 2 * padding) * scale,
                   (height + toolbar + 2 * padding) * scale)
    gradient = Image.linear_gradient('L').resize(canvas_size)
    canvas = ImageOps.colorize(gradient, ImageColor.getrgb(start),
                              ImageColor.getrgb(end)).convert('RGBA')
    x = y = padding * scale
    window_size = (width * scale, (height + toolbar) * scale)
    radius = min(12 * scale, window_size[0] // 2, window_size[1] // 2)

    # Blur only the shadow: the screenshot remains sharp and unfiltered.
    shadow_mask = Image.new('L', canvas_size)
    ImageDraw.Draw(shadow_mask).rounded_rectangle(
        (x, y + 5 * scale, x + window_size[0] - 1,
         y + window_size[1] + 5 * scale - 1), radius=radius, fill=44)
    shadow_mask = shadow_mask.filter(ImageFilter.GaussianBlur(10 * scale))
    shadow = Image.new('RGBA', canvas_size, '#102c23')
    shadow.putalpha(shadow_mask)
    canvas.alpha_composite(shadow)

    window = Image.new('RGBA', window_size, '#ffffff')
    draw = ImageDraw.Draw(window)
    bar_height = toolbar * scale
    draw.rectangle((0, 0, window_size[0], bar_height), fill='#f3f5f2')
    draw.line((0, bar_height, window_size[0], bar_height), fill='#d2dbd3', width=scale)
    dot_radius = 4 * scale
    for index, color in enumerate(('#f07870', '#e8bc59', '#73b78d')):
        center = ((17 + index * 15) * scale, bar_height // 2)
        if center[0] + dot_radius < window_size[0]:
            draw.ellipse((center[0] - dot_radius, center[1] - dot_radius,
                          center[0] + dot_radius, center[1] + dot_radius), fill=color)
    try:
        font = ImageFont.truetype(str(ROOT / 'assets/fonts/SpaceGrotesk-Variable.ttf'), 13 * scale)
    except OSError:
        font = ImageFont.load_default()
    available = window_size[0] - 100 * scale
    label = title
    while label and draw.textlength(label, font=font) > available:
        label = label[:-1]
    if label:
        draw.text((75 * scale, (bar_height - 16 * scale) // 2), label,
                  fill='#425a4d', font=font)

    scaled = image.resize((width * scale, height * scale), Image.Resampling.LANCZOS)
    window.alpha_composite(scaled, (0, bar_height))
    mask = Image.new('L', window_size)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, window_size[0] - 1, window_size[1] - 1),
                                          radius=radius, fill=255)
    canvas.paste(window, (x, y), mask)
    return canvas.convert('RGB')


def generate(input_dir: Path, output_dir: Path, *, preframed: tuple[str, ...] = (), **options) -> list[Path]:
    if not input_dir.is_dir():
        raise ValueError(f'Screenshot directory does not exist: {input_dir}')
    if input_dir.resolve() == output_dir.resolve():
        raise ValueError('Input and output directories must be different.')
    sources = sorted(path for path in input_dir.iterdir()
                     if path.is_file() and path.suffix.lower() in SUPPORTED)
    duplicates = [stem for stem, count in Counter(path.stem.casefold() for path in sources).items()
                  if count > 1]
    if duplicates:
        raise ValueError(f'Duplicate output names; rename these sources first: {duplicates}')
    missing = set(preframed) - {path.name for path in sources}
    if missing:
        raise ValueError(f'Preframed screenshots not found: {sorted(missing)}')
    output_dir.mkdir(parents=True, exist_ok=True)
    outputs = []
    for path in sources:
        with Image.open(path) as image:
            result = (ImageOps.exif_transpose(image).convert('RGB') if path.name in preframed
                      else render_mockup(image, path.stem.replace('-', ' ').replace('_', ' '), **options))
        destination = output_dir / f'{path.stem}.png'
        if path.name in preframed and path.suffix.lower() == '.png':
            copyfile(path, destination)
        else:
            result.save(destination, format='PNG', optimize=True,
                        dpi=(96 * options.get('scale', 2),) * 2)
        # Keep the full PNG available for zoom; serve a lighter HiDPI preview.
        preview = result.copy()
        preview.thumbnail((1280, 1280), Image.Resampling.LANCZOS)
        preview.save(output_dir / f'{path.stem}-preview.webp', format='WEBP',
                     quality=92, method=6)
        outputs.append(destination)
        print(f'{path.name} -> {destination.name} ({result.width} x {result.height})')
    return outputs


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', type=Path, default=ROOT / 'screenshots')
    parser.add_argument('--output', type=Path, default=ROOT / 'mockups')
    parser.add_argument('--scale', type=int, default=2)
    parser.add_argument('--padding', type=int, default=32)
    parser.add_argument('--toolbar', type=int, default=40)
    parser.add_argument('--preframed', action='append', default=[], metavar='FILENAME',
                        help='Keep an already framed screenshot without adding a second frame; repeat for multiple files')
    parser.add_argument('--start', default='#e8eee8', help='Gradient start color')
    parser.add_argument('--end', default='#b4cdbf', help='Gradient end color')
    args = parser.parse_args()
    try:
        outputs = generate(args.input, args.output, preframed=tuple(args.preframed), scale=args.scale, padding=args.padding,
                           toolbar=args.toolbar, start=args.start, end=args.end)
    except (ValueError, OSError) as error:
        parser.exit(1, f'Error: {error}\n')
    if not outputs:
        print('No supported screenshots found. Add PNG, JPEG, WebP, BMP or TIFF files.')


if __name__ == '__main__':
    main()

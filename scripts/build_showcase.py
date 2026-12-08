"""Frame a new immutable showcase run using the local high-resolution helpers."""
import argparse
from pathlib import Path

from PIL import Image
from showcase.frame import frame


def build(sources: Path, output: Path) -> None:
    jobs = [
        ('machineguard-overview-4k.png', 'machineguard-overview', (4480, 2520), 'gradient', (1920, 1080)),
        ('datacamp-certificate.png', 'datacamp-certificate', (1040, 680), 'light', (800, 800)),
    ]
    for source, name, size, style, bounds in jobs:
        destination = output / f'{name}.png'
        preview = output / f'{name}-preview.webp'
        if preview.exists():
            raise ValueError(f'Refusing overwrite: {preview}')
        frame(sources / source, destination, size, style)
        with Image.open(destination) as image:
            image.thumbnail(bounds, Image.Resampling.LANCZOS)
            with preview.open('xb') as stream:
                image.save(stream, format='WEBP', quality=92, method=6)
        print(destination)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('sources', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    build(args.sources, args.output)

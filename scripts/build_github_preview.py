"""Create a focused, non-destructive GitHub frame matching the LinkedIn preview."""
import argparse
from hashlib import sha256
import json
from pathlib import Path

from PIL import Image
from showcase.frame import frame


def build(source_directory, output_directory):
    manifest_path = source_directory / 'capture-manifest.json'
    manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
    source = source_directory / 'github-profile-4k.png'
    focused = source_directory / 'github-profile-header.png'
    output = output_directory / 'github-profile.png'
    preview = output_directory / 'github-profile-preview.webp'
    if any(file.exists() for file in [focused, output, preview]):
        raise ValueError('Refusing to overwrite showcase assets')
    if sha256(source.read_bytes()).hexdigest() != manifest['capture_sha256']:
        raise ValueError('Source capture hash mismatch')
    with Image.open(source) as image:
        if image.size != (3840, 2160):
            raise ValueError('A native 4K source is required')
        crop = image.crop(tuple(manifest['crop_pixels']))
        with focused.open('xb') as stream:
            crop.save(stream, format='PNG')
    # Twice the LinkedIn preview's 840 x 552 dimensions, with matching aspect and padding.
    metadata = frame(focused, output, (1680, 1104), 'dark')
    with Image.open(output) as image, preview.open('xb') as stream:
        image.save(stream, format='WEBP', quality=90, method=6)
    metadata['capture_source'] = source.name
    metadata['capture_sha256'] = manifest['capture_sha256']
    metadata['crop_pixels'] = manifest['crop_pixels']
    metadata['preview'] = preview.name
    metadata['preview_size'] = [1680, 1104]
    output.with_suffix('.json').write_text(json.dumps(metadata, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'output': str(output), 'scale': metadata['scale'], 'preview_bytes': preview.stat().st_size}))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source_directory', type=Path)
    parser.add_argument('output_directory', type=Path)
    arguments = parser.parse_args()
    build(arguments.source_directory, arguments.output_directory)

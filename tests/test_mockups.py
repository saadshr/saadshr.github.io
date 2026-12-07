"""Verify screenshot fidelity and safe batch rendering with Pillow."""
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from PIL import Image

from scripts.create_mockups import generate, render_mockup


class MockupTests(unittest.TestCase):
    def test_portrait_and_landscape_keep_native_content_and_two_x_dimensions(self):
        for size in [(320, 180), (180, 320)]:
            with self.subTest(size=size):
                source = Image.new('RGB', size, (30, 80, 120))
                result = render_mockup(source, 'Real screenshot')
                self.assertEqual(result.size, ((size[0] + 64) * 2, (size[1] + 104) * 2))
                # An unfiltered interior pixel must survive framing and scaling.
                self.assertEqual(result.getpixel((64 + size[0], 144 + size[1])), (30, 80, 120))

    def test_batch_preserves_input_and_writes_png_and_bounded_preview(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            source_dir = root / 'screenshots'
            source_dir.mkdir()
            source = source_dir / 'dashboard.png'
            Image.new('RGB', (800, 450), 'white').save(source)
            before = sha256(source.read_bytes()).hexdigest()
            outputs = generate(source_dir, root / 'mockups')
            self.assertEqual(len(outputs), 1)
            self.assertEqual(before, sha256(source.read_bytes()).hexdigest())
            with Image.open(outputs[0]) as image:
                self.assertEqual(image.format, 'PNG')
                self.assertEqual(image.size, (1728, 1108))
            with Image.open(root / 'mockups/dashboard-preview.webp') as image:
                self.assertLessEqual(max(image.size), 1280)

    def test_name_collisions_and_overwriting_inputs_are_rejected(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            Image.new('RGB', (10, 10)).save(root / 'duplicate.png')
            Image.new('RGB', (10, 10)).save(root / 'duplicate.jpg')
            with self.assertRaisesRegex(ValueError, 'Duplicate'):
                generate(root, root / 'output')
            with self.assertRaisesRegex(ValueError, 'different'):
                generate(root, root)

    def test_preframed_png_is_copied_without_a_second_frame(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            source_dir = root / 'screenshots'
            source_dir.mkdir()
            source = source_dir / 'framed.png'
            Image.new('RGB', (1600, 1000), 'navy').save(source)
            outputs = generate(source_dir, root / 'mockups', preframed=('framed.png',))
            self.assertEqual(source.read_bytes(), outputs[0].read_bytes())
            with Image.open(root / 'mockups/framed-preview.webp') as preview:
                self.assertEqual(preview.size, (1280, 800))
            with self.assertRaisesRegex(ValueError, 'not found'):
                generate(source_dir, root / 'mockups', preframed=('missing.png',))


if __name__ == '__main__':
    unittest.main()

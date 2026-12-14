"""Verify the LinkedIn crop provenance, non-destructive frame and real destination."""
from hashlib import sha256
from pathlib import Path
import json
import re
import unittest
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


class LinkedInShowcaseTests(unittest.TestCase):
    def test_public_crop_and_frame_provenance(self):
        source = ROOT / 'screenshots/linkedin-2026-12-14/linkedin-profile-header.png'
        capture = json.loads((source.parent / 'capture-manifest.json').read_text(encoding='utf-8'))
        self.assertEqual(capture['capture_pixels'], [3840, 2160])
        self.assertEqual(capture['source_sha256'], sha256(source.read_bytes()).hexdigest())
        with Image.open(source) as image:
            self.assertEqual(list(image.size), capture['source_pixels'])
        self.assertFalse((source.parent / '.capture-4k-private-temporary.jpg').exists())
        frame = json.loads((ROOT / 'mockups/linkedin-2026-12-14/linkedin-profile.json').read_text())
        self.assertEqual(frame['source_sha256'], capture['source_sha256'])
        self.assertEqual(frame['scale'], 1)
        self.assertTrue(frame['interior_pixels_preserved'])
        tight = json.loads((ROOT / 'mockups/linkedin-2026-12-14/linkedin-profile-tight.json').read_text())
        self.assertEqual(tight['source_sha256'], capture['source_sha256'])
        self.assertEqual(tight['scale'], 1)
        self.assertTrue(tight['interior_pixels_preserved'])
        self.assertGreater(tight['source_size'][0] / tight['output_size'][0], .94)
        with Image.open(ROOT / 'mockups/linkedin-2026-12-14/linkedin-profile-tight.png') as image:
            self.assertEqual(list(image.size), tight['output_size'])

    def test_preview_is_a_direct_profile_link_in_contact(self):
        html = (ROOT / 'index.html').read_text(encoding='utf-8')
        link = re.search(r'<a class="linkedin-preview"[\s\S]*?</a>', html).group(0)
        self.assertIn('href="https://www.linkedin.com/in/saad-sahraoui/"', link)
        self.assertIn('target="_blank"', link)
        self.assertIn('rel="noopener noreferrer"', link)
        self.assertIn('loading="lazy"', link)
        self.assertGreater(html.index(link), html.index('<section id="contact">'))
        for path in re.findall(r'(?:src|srcset)="([^"]+)"', link):
            self.assertTrue((ROOT / path).is_file(), path)

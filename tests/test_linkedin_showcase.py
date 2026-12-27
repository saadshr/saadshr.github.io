"""Verify profile capture provenance, matching frames and real destinations."""
from hashlib import sha256
from pathlib import Path
import json
import re
import unittest
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


class GitHubShowcaseTests(unittest.TestCase):
    def test_native_capture_crop_and_matching_frame(self):
        sources = ROOT / 'screenshots/github-2026-12-27'
        outputs = ROOT / 'mockups/github-2026-12-27'
        capture = json.loads((sources / 'capture-manifest.json').read_text(encoding='utf-8'))
        self.assertEqual(capture['url'], 'https://github.com/saadshr')
        self.assertEqual(capture['viewport_css'], [1920, 1080])
        self.assertEqual(capture['device_pixel_ratio'], 2)
        self.assertEqual(capture['capture_pixels'], [3840, 2160])
        self.assertEqual(capture['capture_sha256'], sha256((sources / 'github-profile-4k.png').read_bytes()).hexdigest())
        with Image.open(sources / 'github-profile-4k.png') as image, Image.open(sources / 'github-profile-header.png') as crop:
            self.assertEqual(image.size, (3840, 2160))
            self.assertEqual(image.crop(tuple(capture['crop_pixels'])).tobytes(), crop.tobytes())
        metadata = json.loads((outputs / 'github-profile.json').read_text(encoding='utf-8'))
        self.assertLessEqual(metadata['scale'], 1)
        self.assertTrue(metadata['interior_pixels_preserved'])
        self.assertEqual(metadata['source_sha256'], sha256((sources / 'github-profile-header.png').read_bytes()).hexdigest())
        with Image.open(outputs / 'github-profile.png') as github, Image.open(ROOT / 'mockups/linkedin-2026-12-14/linkedin-profile-tight.png') as linkedin:
            self.assertEqual(github.size, (linkedin.width * 2, linkedin.height * 2))
        with Image.open(outputs / 'github-profile-preview.webp') as preview:
            self.assertEqual(preview.size, (1680, 1104))

    def test_github_preview_precedes_linkedin_with_matching_markup(self):
        html = (ROOT / 'index.html').read_text(encoding='utf-8')
        github = re.search(r'<a class="github-preview profile-preview"[\s\S]*?</a>', html).group(0)
        linkedin = re.search(r'<a class="linkedin-preview profile-preview"[\s\S]*?</a>', html).group(0)
        self.assertLess(html.index(github), html.index(linkedin))
        self.assertGreater(html.index(github), html.index('<section id="contact">'))
        self.assertIn('href="https://github.com/saadshr"', github)
        self.assertIn('target="_blank"', github)
        self.assertIn('rel="noopener noreferrer"', github)
        for card in [github, linkedin]:
            self.assertIn('width="840" height="552"', card)
            self.assertIn('loading="lazy"', card)
            for resource in re.findall(r'(?:src|srcset)="([^"]+)"', card):
                self.assertTrue((ROOT / resource).is_file(), resource)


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
        link = re.search(r'<a class="linkedin-preview(?: [^"]*)?"[\s\S]*?</a>', html).group(0)
        self.assertIn('href="https://www.linkedin.com/in/saad-sahraoui/"', link)
        self.assertIn('target="_blank"', link)
        self.assertIn('rel="noopener noreferrer"', link)
        self.assertIn('loading="lazy"', link)
        self.assertGreater(html.index(link), html.index('<section id="contact">'))
        for path in re.findall(r'(?:src|srcset)="([^"]+)"', link):
            self.assertTrue((ROOT / path).is_file(), path)

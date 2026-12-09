"""The two Sentinel replacements use real native-DPR captures and intact frames."""
from hashlib import sha256
import json
from pathlib import Path
import unittest

from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
RUN='showcase-sentinel-2026-12-09'

class SentinelShowcaseTests(unittest.TestCase):
    def test_capture_dimensions_and_provenance(self):
        sources=ROOT/'screenshots'/RUN
        manifest=json.loads((sources/'capture-manifest.json').read_text())
        self.assertEqual(len(manifest),2)
        for capture in manifest:
            with self.subTest(source=capture['name']):
                source=sources/f"{capture['name']}.png"
                self.assertEqual(capture['dpr'],2)
                self.assertEqual(capture['viewport'],{'width':1920,'height':1080})
                self.assertEqual(capture['physical'],{'width':3840,'height':2160})
                self.assertEqual(sha256(source.read_bytes()).hexdigest(),capture['sha256'])
                with Image.open(source) as image: self.assertEqual(image.size,(3840,2160))

    def test_framing_preserves_source_pixels_and_web_budget(self):
        for name in ['sentinel-overview','sentinel-performance']:
            with self.subTest(name=name):
                metadata=json.loads((ROOT/'mockups'/RUN/f'{name}.json').read_text())
                self.assertEqual(metadata['scale'],1)
                self.assertTrue(metadata['interior_pixels_preserved'])
                source=ROOT/'screenshots'/RUN/metadata['source']
                self.assertEqual(sha256(source.read_bytes()).hexdigest(),metadata['source_sha256'])
                with Image.open(source) as raw, Image.open(ROOT/'mockups'/RUN/f'{name}.png') as framed:
                    self.assertEqual(framed.size,(4480,2520))
                    # A central exact-pixel crop verifies that framing did not redraw the UI.
                    self.assertEqual(raw.convert('RGB').crop((100,100,3740,2060)).tobytes(),framed.convert('RGB').crop((420,311,4060,2271)).tobytes())
                preview=ROOT/'mockups'/RUN/f'{name}-preview.webp'
                self.assertLess(preview.stat().st_size,200_000)
                with Image.open(preview) as image: self.assertEqual(image.size,(1920,1080))

    def test_the_two_portfolio_positions_use_complementary_views(self):
        html=(ROOT/'index.html').read_text(encoding='utf-8')
        fraud=html.split('<article class="case-study case-study--fraud"',1)[1].split('</article>',1)[0]
        self.assertIn(f'mockups/{RUN}/sentinel-overview-preview.webp',fraud)
        self.assertIn(f'mockups/{RUN}/sentinel-performance-preview.webp',fraud)
        self.assertNotIn('assets/fraud-streamlit.png',fraud)
        self.assertNotIn('mockups/fraud-detection.png',fraud)
        self.assertIn('https://github.com/saadshr/fraud_detection',fraud)

if __name__=='__main__': unittest.main()

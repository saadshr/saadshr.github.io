"""GLCM media remain local, optimized and isolated from the other projects."""
from pathlib import Path
import unittest
import re

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


class GlcmShowcaseTests(unittest.TestCase):
    def test_two_complementary_web_assets_are_readable_and_bounded(self):
        for name in ("glcm-research-overview", "glcm-research-matrices"):
            path = ROOT / "assets" / f"{name}.webp"
            with self.subTest(name=name), Image.open(path) as image:
                image.load()
                self.assertEqual(image.size, (1920, 1080))
                self.assertEqual(image.format, "WEBP")
                self.assertLess(path.stat().st_size, 500_000)

    def test_glcm_card_and_modal_use_both_assets_with_descriptions(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        card = html.split('id="project-glcm"', 1)[1].split("</article>", 1)[0]
        self.assertEqual(card.count('class="glcm-gallery"'), 1)
        self.assertEqual(card.count("<figcaption>"), 2)
        self.assertIn("glcm-research-matrices.webp", card)
        self.assertIn("glcm-research-overview.webp", card)
        self.assertIn("53,50 %", card)
        featured = html.split('<article class="case-study case-study--glcm"', 1)[1].split("</article>", 1)[0]
        self.assertIn('id="case-glcm"', featured)
        self.assertIn("glcm-research-matrices.webp", featured)
        self.assertIn("glcm-research-overview.webp", featured)
        outside = html.replace(card, "").replace(featured, "")
        self.assertNotIn("glcm-research-", outside)

    def test_glcm_is_the_sixth_featured_case_after_machineguard(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        cases = re.findall(r'<article class="case-study case-study--([a-z]+)"', html)
        self.assertEqual(cases, ["gripper", "bi", "saadrent", "fraud", "machineguard", "glcm"])
        self.assertIn('href="#case-glcm"', html)


if __name__ == "__main__":
    unittest.main()

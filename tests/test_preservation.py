"""Native-site preservation checks; run with python -m unittest discover -s tests."""
from collections import Counter
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import unittest
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
CONTRACT = json.loads((Path(__file__).parent / 'content-contract.json').read_text(encoding='utf-8'))
# The owner retired these three archive entries in favor of MachineGuard AI.
RETIRED = CONTRACT['projects'][6:9]
RETIRED_COPY = {fragment for project in RETIRED for fragment in [project['title'], *project['copy']]}
# The owner explicitly repositioned the hero toward Industrial AI.
HERO_COPY_UPDATES = {
    'Étudiant ingénieur en IA et data science': 'Étudiant ingénieur en IA & Data Science',
    ('De la donnée à l’application. Je développe des modèles de machine learning et des systèmes concrets, '
     'avec un intérêt particulier pour la vision par ordinateur.'):
    ('Je développe des modèles de machine learning et des applications de vision par ordinateur pour explorer '
     'des problématiques industrielles, de la détection de défaillances à l’analyse de données de maintenance.'),
}


class TextParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.words = []

    def handle_data(self, value):
        self.words.append(value)


def text(value):
    parser = TextParser()
    parser.feed(value)
    return ' '.join(' '.join(parser.words).split())


class PreservationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / 'index.html').read_text(encoding='utf-8')
        cls.copy = text(cls.html)
        cls.projects = re.findall(r'<article class="proj-card" data-category="[\s\S]*?</article>', cls.html)

    def test_all_original_information_survives(self):
        for fragment in CONTRACT['copy']:
            if fragment in RETIRED_COPY:
                continue
            with self.subTest(fragment=fragment[:80]):
                self.assertIn(HERO_COPY_UPDATES.get(fragment, fragment), self.copy)

    def test_retained_projects_keep_their_content_and_resources(self):
        self.assertEqual(len(self.projects), 9)
        for baseline in CONTRACT['projects'][:6] + CONTRACT['projects'][9:]:
            current = next(project for project in self.projects if baseline['title'] in text(project))
            with self.subTest(project=baseline['title']):
                self.assertIn(baseline['title'], text(current))
                self.assertIn(f'data-category="{baseline["category"]}"', current)
                for fragment in baseline['copy']:
                    self.assertIn(fragment, text(current))
                for href in baseline['links']:
                    self.assertIn(f'href="{href}"', current)
                # The resource icons are intentionally normalized by the refinement.
                # Compare only the original project drawing, never incidental UI icons.
                visual = re.search(r'<div class="project-visual[^\"]*"[\s\S]*?</div>', current)
                drawings = re.findall(r'<svg\b[\s\S]*?</svg>', visual.group(0)) if visual else []
                if 'id="project-bi"' in current:
                    # The BI thumbnail was explicitly replaced by an animated dashboard.
                    self.assertEqual(len(drawings), 1)
                    self.assertIn('class="bi-trend"', drawings[0])
                    self.assertIn('class="bi-bars"', drawings[0])
                else:
                    self.assertEqual(drawings, baseline['illustrations'][:1])

    def test_filter_distribution_remains_unchanged(self):
        actual = Counter(re.search(r'data-category="([^"]+)"', p).group(1) for p in self.projects)
        self.assertEqual(actual, {'ai': 5, 'data': 1, 'web': 2, 'network': 1})

    def test_machineguard_replaces_retired_projects_with_published_resources(self):
        for retired_id in ['tree', 'eda', 'iot']:
            self.assertNotIn(f'id="project-{retired_id}"', self.html)
        project = next(project for project in self.projects if 'id="project-machineguard"' in project)
        self.assertNotIn('en cours', text(project).lower())
        self.assertIn('AI4I 2020', text(project))
        expected = [
            'https://github.com/saadshr/machineguard-ai',
            'https://github.com/saadshr/machineguard-ai/blob/main/reports/latex/output/MachineGuard_AI_Rapport_Final.pdf',
            'https://github.com/saadshr/machineguard-ai/blob/main/presentation/MachineGuard_AI_Presentation_finale_Saad_Sahraoui_Hassan_Hamid.pdf',
        ]
        self.assertEqual(re.findall(r'href="([^"]+)"', project), expected)
        dossier = re.search(r'<details class="case-dossier" id="case-machineguard">(.*?)</details>', self.html, re.S).group(1)
        self.assertIn('Projet académique terminé', text(dossier))
        self.assertNotIn('en cours', text(dossier).lower())
        self.assertEqual(re.findall(r'href="([^"]+)"', dossier)[-3:], expected)

    def test_showcase_capture_provenance_and_certificate_resource(self):
        source_dir = ROOT / 'screenshots/showcase-2026-12-08'
        capture = json.loads((source_dir / 'capture-manifest.json').read_text(encoding='utf-8'))[0]
        self.assertEqual(capture['physical'], {'width': 3840, 'height': 2160})
        self.assertEqual(capture['dpr'], 2)
        self.assertEqual(capture['sha256'], sha256((source_dir / 'machineguard-overview-4k.png').read_bytes()).hexdigest())
        for name in ['machineguard-overview', 'datacamp-certificate']:
            metadata = json.loads((ROOT / f'mockups/showcase-2026-12-08/{name}.json').read_text(encoding='utf-8'))
            self.assertLessEqual(metadata['scale'], 1)
            self.assertTrue(metadata['interior_pixels_preserved'])
            self.assertEqual(metadata['source_sha256'], sha256((source_dir / metadata['source']).read_bytes()).hexdigest())
        self.assertIn('id="case-machineguard"', self.html)
        self.assertIn('assets/certifications/datacamp-supervised-learning.pdf', self.html)
        self.assertTrue((ROOT / 'assets/certifications/datacamp-supervised-learning.pdf').read_bytes().startswith(b'%PDF'))

    def test_downloads_and_original_assets_are_byte_identical(self):
        for name, digest in CONTRACT['fileHashes'].items():
            with self.subTest(path=name):
                self.assertEqual(sha256((ROOT / name).read_bytes()).hexdigest(), digest)

    def test_original_link_destinations_remain(self):
        current = Counter(urlsplit(href)._replace(query='', fragment='').geturl()
                          if href.startswith('style.css?') else href
                          for href in re.findall(r'href="([^"]+)"', self.html))
        for href, count in CONTRACT['linkCounts'].items():
            with self.subTest(href=href):
                self.assertGreaterEqual(current[href], count)

    def test_form_fields_and_provider_contract_are_unchanged(self):
        form = re.search(r'<form\b[\s\S]*?</form>', self.html).group(0)
        self.assertEqual(form, CONTRACT['form'])

    def test_internal_destinations_and_unique_ids(self):
        ids = re.findall(r'\bid="([^"]+)"', self.html)
        self.assertEqual(len(ids), len(set(ids)))
        for href in re.findall(r'href="#([^"]+)"', self.html):
            with self.subTest(anchor=href):
                self.assertIn(href, ids)


if __name__ == '__main__':
    unittest.main()

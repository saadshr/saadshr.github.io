"""Translation coverage and preservation of site resources; no network required."""
from html.parser import HTMLParser
from pathlib import Path
import json
import unittest

ROOT = Path(__file__).resolve().parents[1]


class CopyParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.values = set()
        self.skip = False

    def add(self, value):
        value = ' '.join(value.split())
        if value:
            self.values.add(value)

    def handle_starttag(self, tag, attrs):
        self.skip = tag in ('script', 'style')
        attrs = dict(attrs)
        for name in ('aria-label', 'title', 'placeholder', 'alt'):
            if attrs.get(name):
                self.add(attrs[name])
        if tag == 'meta' and (attrs.get('name') == 'description' or attrs.get('property') in ('og:title', 'og:description', 'og:image:alt')):
            self.add(attrs['content'])

    def handle_endtag(self, tag):
        if tag in ('script', 'style'):
            self.skip = False

    def handle_data(self, value):
        if not self.skip:
            self.add(value)


class TranslationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        raw = (ROOT / 'assets/i18n/en.js').read_text(encoding='utf-8')
        cls.english = json.loads(raw[raw.index('{'):raw.rindex('}') + 1])

    def test_every_text_and_accessible_label_is_translated_or_reviewed_invariant(self):
        copy = CopyParser()
        copy.feed((ROOT / 'index.html').read_text(encoding='utf-8'))
        invariant = set(json.loads((ROOT / 'tests/i18n-invariants.json').read_text(encoding='utf-8')))
        self.assertEqual(copy.values - self.english.keys() - invariant, set())
        self.assertTrue(all(isinstance(v, str) and v.strip() for v in self.english.values()))

    def test_scientific_scope_and_project_status_survive_translation(self):
        self.assertIn('without predicting failure dates or remaining useful life', self.english['Une application de détection de la panne courante sur le benchmark synthétique AI4I 2020, sans prédiction de date de panne ni de durée de vie restante.'])
        self.assertEqual(self.english['Projet académique · terminé'], 'Academic project · completed')
        self.assertIn('53.50%', self.english['Référence à huit classes : 53,50 % d’exactitude et 52,91 % de F1 macro sur les 314 images Test. L’expérience complémentaire à quatre classes reste distincte de cette référence.'])

    def test_dynamic_controls_have_english_copy(self):
        for key in ['Ouvrir le menu', 'Fermer le menu', 'Animations : actives', 'Animations : en pause', 'Mettre le fond animé en pause', 'Reprendre le fond animé']:
            self.assertIn(key, self.english)

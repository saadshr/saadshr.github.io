"""Calendar boundary and data-integrity checks; no network or token required."""
from datetime import date, timedelta
import importlib.util
import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('sync_contributions', ROOT / 'scripts/sync_contributions.py')
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)


class ContributionTests(unittest.TestCase):
    def test_three_calendar_months_clamp_short_months_and_cross_year(self):
        self.assertEqual(sync.three_months_before(date(2026, 12, 15)), date(2026, 9, 15))
        self.assertEqual(sync.three_months_before(date(2026, 5, 31)), date(2026, 2, 28))
        self.assertEqual(sync.three_months_before(date(2024, 5, 31)), date(2024, 2, 29))
        self.assertEqual(sync.three_months_before(date(2027, 1, 1)), date(2026, 10, 1))

    def payload(self):
        today = date(2026, 12, 15)
        start = sync.three_months_before(today)
        days = [{'date': (start + timedelta(days=n)).isoformat(), 'contributionCount': 0, 'contributionLevel': 'NONE'}
                for n in range((today - start).days + 1)]
        return {'data': {'user': {'contributionsCollection': {'contributionCalendar': {'weeks': [{'contributionDays': days}]}}}}}

    def test_zero_is_valid_but_missing_duplicate_negative_and_api_errors_are_rejected(self):
        payload = self.payload()
        result = sync.normalize(payload, date(2026, 12, 15))
        self.assertEqual(result['total'], 0)
        self.assertEqual(len(result['days']), 92)
        for change in ['missing', 'duplicate', 'negative', 'api']:
            payload = self.payload()
            days = payload['data']['user']['contributionsCollection']['contributionCalendar']['weeks'][0]['contributionDays']
            if change == 'missing': days.pop()
            if change == 'duplicate': days.append(days[0])
            if change == 'negative': days[0]['contributionCount'] = -1
            if change == 'api': payload['errors'] = [{'message': 'Unavailable'}]
            with self.subTest(change=change), self.assertRaises(ValueError):
                sync.normalize(payload, date(2026, 12, 15))

    def test_published_snapshot_matches_local_preview_and_exact_period(self):
        raw = (ROOT / 'assets/data/github-contributions.json').read_text(encoding='utf-8').strip()
        data = json.loads(raw)
        self.assertEqual((ROOT / 'assets/data/github-contributions.js').read_text(encoding='utf-8').strip(), 'window.PORTFOLIO_CONTRIBUTIONS = ' + raw + ';')
        self.assertEqual(data['login'], 'saadshr')
        self.assertEqual(data['from'], sync.three_months_before(date.fromisoformat(data['to'])).isoformat())
        self.assertEqual(data['total'], sum(day['count'] for day in data['days']))
        self.assertTrue(all(set(day) == {'date', 'count', 'level'} for day in data['days']))
        self.assertNotIn('token', raw.lower())


if __name__ == '__main__':
    unittest.main()

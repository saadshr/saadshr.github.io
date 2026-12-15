# Three-month contribution calendar

The compact calendar before the footer displays real daily aggregate counts for `saadshr`, from three calendar months before the snapshot date through that date (inclusive). Short months are clamped to their last valid day; future dates and the rest of the year are excluded. Dates use UTC, as does the daily synchronization. GitHub contribution levels determine the five color steps; exact counts remain available by pointer, touch or keyboard.

## Architecture and updates

- `scripts/sync_contributions.py` queries GitHub's official GraphQL `contributionCalendar`, validates a complete contiguous range and nonnegative counts, then writes matching JSON and JavaScript snapshots under `assets/data/`. No repository names, credentials or private activity details are saved.
- `.github/workflows/contributions.yml` runs at **05:23 UTC daily**, when its source changes on `main`, or manually from Actions → Refresh contribution calendar → Run workflow. It uses GitHub's short-lived `github.token`; no personal token or external service is required. Only changed data files are committed by `github-actions[bot]`.
- The browser renders the bundled JS immediately, including when `index.html` is opened as a local file. On HTTP(S), it also requests the latest JSON directly from this repository's `raw.githubusercontent.com/main` URL, without credentials. This allows daily updates without relying on a new Pages deployment after a bot commit. Raw delivery and GitHub contribution indexing may introduce a delay.
- A failed request leaves the last valid snapshot visible, with its real update date. Missing data is never replaced by fabricated zero counts. Without JavaScript, a direct profile link remains available.
- Public GitHub Actions schedules can be delayed and may be disabled after 60 days without repository activity; check the workflow status if the displayed update date stops advancing. The calendar is refreshed daily, not live.

The original theme uses the existing sage/citron palette. The optional light theme uses blues. FR/EN switching updates headings, month and weekday labels, accessible names, dates, keyboard guidance and daily details. Focus remains on the selected date after switching language. Only one date is in the Tab order: arrow keys navigate days/weeks; Home/End select the first/latest date.

## Verification

```powershell
python -B -m unittest discover -s tests
node tests/contribution-checks.cjs C:/Users/hp/Desktop/github_repos/carrental-frontend/node_modules/playwright
```

The browser check uses an already installed Chrome/Playwright, covers the two themes × two languages at widths 1440, 768, 390 and 320, and never submits a form. Temporary screenshots are written to `outputs/contribution-qa/` for visual inspection, then removed before handoff.

Official references: [GitHub contribution calendar](https://docs.github.com/en/graphql/reference/users#contributioncalendar), [workflow schedule behavior](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

Validation effectuée : 27 tests Python et 38 contrôles navigateur réussis, dont quatre scans axe ciblés et les cas de mise à jour, réponse invalide et réseau indisponible. Les réponses réseau des tests sont interceptées dans un contexte isolé ; les captures visuelles utilisent le vrai instantané GitHub. Aucun formulaire envoyé.

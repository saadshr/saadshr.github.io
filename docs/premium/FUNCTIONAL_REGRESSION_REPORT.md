# Premium portfolio — functional regression

6 December 2026. Complete visual redesign on the existing `feat/engineering-dossier` branch. The earlier factual-content and native-interaction contracts remain authoritative.

## Executed tests

- `python -B -m unittest discover -s tests -v`: **seven tests passed** after the final markup. They cover 115 original text fragments, eleven project-specific content/resource/SVG contracts, category distribution, twenty-five immutable original files, original link multiplicity, the exact native form markup and valid unique internal destinations.
- `node --check script.js` and `node --check tests/browser-checks.js`: passed.
- `git diff --check`: passed before commits.
- Existing Playwright regression function executed across six viewports in two batches: **135 assertions** for1440×900/1280×800/1024×768 and **153 assertions** for768×1024/390×844/320×700. Total **288 executed assertions**, including repeated shared form/motion/download checks in each batch. Both completed runs report zero runtime/console errors and zero failed requests. [Desktop results](regression-desktop.json), [tablet/mobile results](regression-mobile.json).

A single six-viewport call initially exceeded the connected tool's300-second deadline, so it is not reported as passed. The same checks were rerun successfully in two bounded calls. `tests/browser-checks.js` now accepts an optional viewport array as its second argument for this purpose; the default remains all six. No checks were removed to fit the tool deadline.

## Covered behavior

All eleven archive records; filters all11/ai5/data3/web2/network1; selected/pressed states and status counts; selected-case independence; original SVGs; open-content overflow; hash reveal of a filtered entry; all three dossier destinations; all seven navigation links; mobile menu close/Enter/Escape/focus; footer Contact active state; pause/reduced-motion behavior; native required/email/message validity; full privacy wording; successful PDF and LaTeX resource responses. No submit action is invoked.

After the complete interaction runs, the final presentation-only change exposed existing technology strips on the three featured summaries. Seven preservation tests were rerun, and six-size browser checks confirmed three strips and no overflow; fresh hero/project captures were produced. [Additional checks](extra-checks.json) also verify a separate320px no-JavaScript context: eleven entries, all navigation visible, retained form, operable disclosure and no overflow. The keyboard skip link reaches `#hero`.

Original project assets, PDF and LaTeX are byte-identical. New assets are the SS presentation variant, a neutral arrow SVG and the self-hosted Space Grotesk font with its licence; no original file was deleted or rebranded in place. There is no build step or new dependency installation.

## Limits

FormSubmit delivery/provider errors/CAPTCHA were not exercised because no real form submission is authorized for QA. Existing third-party visual services remain external. The separate Gripper/BI/SaadRent applications, models and data were not rebuilt. Browser coverage is the available Chromium tool, not a multi-browser or device lab. Native browser zoom, screen-reader coverage and complete accessibility conformance remain unverified. Preservation of external resource destinations does not establish the uptime of every linked third-party service.

## Release boundary

Only the existing feature branch may be updated. Keep PR #1 open as a draft, do not create another PR, do not merge, and do not publish. Main remains the production source. Read-only Pages/main/live-file checks must pass before and after pushing; those final results are recorded in the isolated implementation summary.

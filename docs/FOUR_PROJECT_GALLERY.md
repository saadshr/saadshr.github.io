# Four-project gallery and responsive sizing

Local iteration dated 6 December 2026, on `feat/engineering-dossier`.

## Result

The introduction and selected-project gallery use the available viewport height
on desktop after the 72 px navigation bar. The gallery presents Gripper Vision
AI, Smart Industrial Maintenance BI, SaadRent and Smart Fraud Detection in two
equal columns and two rows. All four actions have visible labels.

Each card separates its title/action from an image with `object-fit: contain`:
application screenshots remain uncropped. Tablets put the preview above the
title; below 704 px the gallery becomes a single column. Short tablet windows
and phones use natural document height instead of compressing their content.
The sidebar is reserved for wide, sufficiently tall desktop windows.

The existing native HTML/CSS/JavaScript architecture and color/font tokens are
retained. No framework, dependency, build step or global configuration was added.

## Full dossiers

Native `dialog.showModal()` displays the existing complete `details` element,
moving it temporarily rather than cloning content or IDs. The background stays
inert; the dialog has an accessible heading, a visible close action and Escape
support. Focus returns to the opening action. Restoring the original element
keeps the gallery dimensions stable and preserves fragment destinations.

Without JavaScript or native dialog support, the original inline disclosures
remain usable. In that fallback, expanded dossiers naturally increase page
height. The eleven archive projects, original resources, SVG illustrations, CVs
and contact form contract are retained.

## Authentic screenshot sources

The two assets are byte-identical copies of screenshots already documented in
the respective application repositories. They are not generated mockups.

- `assets/saadrent-app.jpg` comes from
  `carrental-frontend/docs/assets/home-desktop-1920.jpg` (1920 × 1080,
  275,495 bytes). It shows the local React application connected to Laravel,
  with demonstration data. SHA-256:
  `ac12bd7070da2d98dc1a5246deffa50cfaf11ba9bc6d6fe16c13e8a1ab7bc460`.
- `assets/fraud-streamlit.png` comes from
  `fraud_detection/screenshots/redesign-overview.png` (1440 × 1100,
  173,110 bytes). It shows Sentinel's actual Streamlit overview. SHA-256:
  `698294d564bb6c2d419cea36b1cac9ce893b0e068c346433641c0051d3e23811`.

The dossiers provide full-size image links. Application behavior and screenshot
metrics are not revalidated by these portfolio tests.

## Verification

- `python -B -m unittest discover -s tests -v`: seven preservation tests pass.
- `node --check script.js` and `node --check tests/browser-checks.js`: pass.
- `git diff --check`: pass.
- Connected Playwright runs `tests/browser-checks.js` against the local HTTP
  server at 1440 × 900, 1280 × 800, 1024 × 768, 768 × 1024, 390 × 844 and
  320 × 700. Two batches pass 389 assertions in total, with no runtime/console
  errors or failed requests. Splitting avoids the tool's 300-second call limit.
  They check the four-card layout, images, dimensions, modal pointer
  actions, Escape/focus restoration, filters, deep links, navigation, reduced
  motion, browser Back, form constraints and CV downloads. No form is submitted.
- Additional rendered checks at 1280 × 640, 844 × 390, 768 × 600 and 1920 × 1080
  find no document or card overflow. At 1440 × 900, both main sections are 828 px
  tall; at 1280 × 640 they are 568 px tall, excluding the navigation bar.
- Direct `file://` fragment links open the Fraud dossier at desktop and 320 px;
  keyboard traversal cannot reach background controls. JavaScript-disabled
  mobile navigation and the native SaadRent disclosure remain usable.

QA screenshots are isolated outside the repository in
`../outputs/four-project-gallery-2026-12-06/`: `hero-1440.png`,
`gallery-1440.png`, `gallery-1280.png`, `gallery-390.png`,
`gallery-320.png` and `fraud-modal-320.png`, with additional viewport captures.

These are Chromium checks, not a certification across all browsers or assistive
technologies. Real FormSubmit delivery and external applications remain outside
this verification. This iteration is committed locally; it is not published.

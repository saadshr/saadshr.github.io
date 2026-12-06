# Implementation of the five selected portfolio references

6 December 2026. Baseline: `9eef4e291b745618484e10550d2d34c32707718b`. Existing branch: `feat/engineering-dossier`; existing draft PR #1 only. This iteration replaces the earlier interpretation with the compositions explicitly selected by the owner.

## Visual result and comparison evidence

The supplied images are the design specification, rather than new concept prompts. Copies and the pre-implementation contract are isolated under `outputs/reference-match-2026-12-06/`; they are not shipped as UI. All five references and their latest browser renders were opened with `view_image` during the comparison pass. Hero was compared at its native 1586×992 size; cases, capabilities, archive and contact at 1536×1024. [Screenshot manifest](SCREENSHOTS.json) records the final evidence files, dimensions and hashes.

- **Hero hierarchy and proportions:** a heavy two-line name now occupies the left field rather than a small heading; the real portrait is rectangular, approximately 390×590 at reference size, with orbit/crop lines rather than an arch and shadow plate. Removed the visible eyebrow, enlarged role/body/actions, added circled horizontal CTA arrows and an unboxed SS presentation. Fixed an initial surname/portrait overlap. The supplied ENSAM image is copied byte-for-byte to `assets/ensam-rabat.png` and appears in the bottom affiliation strip.
- **Cases and container model:** a 240px dark profile/navigation rail sits beside the asymmetric gallery. Gripper has large title, short factual context, technology strip, action and a large annotated mechanical illustration; the BI project has a sage document plate using the authentic report image; SaadRent uses a diagonal dark/ivory split with client/API/database architecture and real repository actions. Fixed excess card height, an API SVG intrinsically overflowing its media row and a BI action initially intercepted by the technology area; the action now has reserved space and the correct stacking order.
- **Capabilities and timeline:** changed dark capability tiles into four ivory panels with sage header rails, circled disclosure arrows, large real technology marks and readable captions. The original detailed claims and project evidence remain in native disclosures. The actual internship, academic dates and certification share the right-hand timeline. The reference's mistaken people and degree text were not adopted. Fixed the long heading's 320px overflow and preserved keyboard operation of the new disclosures.
- **Archive density and interaction:** restored the three-column ruled catalogue with numbered previews, category pills and compact real resource labels. Original accessible link names, destinations, factual descriptions and all ten original SVGs remain. Backend/frontend resources are distinguished. Expanded records use the full width for the complete original narrative. Filters, live count, motion control and deep links are functional.
- **Contact scale and fields:** the large sans/italic headline, ruled contact rows, outlined icon supports, vertical ivory form, citron required labels, download and send icons now follow the chosen contact composition. The exact original form DOM, provider constraints and privacy wording are unchanged. Extra original explanatory/help text and 44px input targets make this form slightly taller than the generated reference.
- **Palette, typography and icon treatment:** midnight `#0B191E`, ivory `#F1EFE6`, sage `#A8C2B4`, citron `#D9FA72`. Heavy Arial/Helvetica display and self-hosted Space Grotesk body/UI approximate the reference's rendered lettering without adding dependencies. Neutral actions, sidebar pictograms, technical diagrams, download/mail/phone/send symbols are local SVGs. Authentic technology/logo artwork remains unchanged.

Latest actual renders:

![Hero](screenshots/native-hero-hero.png)
![Cases](screenshots/native-cases.png)
![Capabilities and career](screenshots/native-skills.png)
![Archive](screenshots/native-archive.png)
![Contact](screenshots/native-contact.png)

Previous implementation for comparison: [desktop](../premium/screenshots/after-desktop-hero.png), [capabilities](../premium/screenshots/after-desktop-skills.png), [projects](../premium/screenshots/after-desktop-projects.png).

## Content and intentional reference adaptations

All eleven original project records, their facts and resources, the 115-fragment original copy contract, twenty-five immutable original files and complete form contract are preserved. Original factual introduction, role, availability and CTA labels take priority over generated rewrites. The prior eyebrow remains available to assistive technology without being displayed above the title. No new visible hero promotional copy is introduced; the real ENSAM affiliation/logo is the requested addition.

The five images contain conflicting headers and different invented people; the implementation consistently uses the hero's shared header and the owner's real photograph. The genuine ENSAM asset is red/black and therefore receives a white support on dark backgrounds, instead of reproducing the generated white wordmark. The BI document includes the authentic chart asset rather than a fabricated factory photograph. Original animated archive schematics are retained, not replaced by invented project result images. No fake language switcher or placeholder Code/View destinations are added. The two gallery arrows open real dossiers. Original complete narratives expand into full-width entries rather than reproducing the shortened generated text.

The match was verified against the selected compositions, including scale, framing, palette, typography, panel anatomy, navigation, actual controls and mobile reflow. This is not a claim of pixel-identical raster reconstruction: actual source copy, authentic assets, coherent navigation and native interaction requirements explain the specific differences above.

## Functional and responsive verification

- Seven preservation unit tests pass against the unchanged original contract.
- `node --check script.js`, `node --check tests/browser-checks.js` and Git whitespace checks pass.
- Existing browser suite plus the initial BI-pointer regression: **141 desktop assertions + 159 tablet/mobile assertions = 300 executed assertions** across 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 320×700. Shared checks repeat in each batch. Both completed runs report zero console/runtime errors and zero failed requests. [Desktop result](regression-desktop.json), [mobile result](regression-mobile.json).
- Tests cover all filters/counts, deep links, original illustrations, expanded-content overflow, seven navigation destinations, mobile Enter/Escape/focus, native form constraints/provider/privacy, PDF/LaTeX responses, pause and reduced motion. No form is submitted.
- Targeted checks after the final visual refinements confirmed six-size reflow, separation of API artwork and action bounds at all six widths plus 1536px, native-size captures, keyboard skill/academic disclosures, the skip link and a separate 320px no-JavaScript context with eleven projects, visible navigation, retained form and operable BI disclosure. Source navigation ordering uses viewport positions because career sections now share a grid.
- One exploratory image-decode wait was interrupted after hanging; it is not counted as a test. Initial regression attempts exposed a BI hit-area obstruction and a transient click-stability timeout. The obstruction was fixed; completed runs use fresh pages, ordinary pointer clicks and unchanged checks without force-clicking or suppressing failures.
- Static captures generally use reduced-motion media and disabled screenshot animations to show settled compositions. Archive captures use normal-motion media, then disabled screenshot animations, so their real pause control remains visible. Normal-motion interactions are separately exercised by the browser suite. The isolated 320px form-focus element capture hides the sticky header and skip link only during that screenshot to avoid capture overlays.

## Architecture and release boundary

The site remains native HTML/CSS/JavaScript without a framework, dependency installation or build step. CSS tokens and section-owned rules define shared primitives and responsive compositions. Semantic native details keep full factual content accessible without a framework; no-JavaScript users retain visible dossier summaries. The 1200px mobile navigation boundary is preserved; sidebar, gallery and career layouts reflow at narrower widths. Main, the deployed site and the existing published history must remain unchanged. Only this feature branch and draft PR #1 are updated; no merge, second PR, auto-merge or deployment.

## Limits

Verification uses the previously authorized connected Playwright/Chromium environment. No real form delivery, screen-reader, physical-device, cross-browser, browser-zoom or Lighthouse/field-performance certification is claimed. Existing external badges and FormSubmit remain dependencies. Generated industrial images and people are not evidence of actual work. Release-gate results, final commits and changed-file inventory are recorded in the isolated completion report after GitHub verification.

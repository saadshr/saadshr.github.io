# Engineering Dossier — implementation review

Baseline: `70342c304a340dd640807cdd749b583dcea06a5a` on `main`. Review branch: `feat/engineering-dossier`. The redesign remains native HTML, CSS and JavaScript, without dependencies or build tooling. This branch is for a draft pull request; it must not be merged or deployed without the owner's separate approval.

## Design and architecture

The six coordinated surfaces are implemented through shared white/navy/cobalt/teal tokens, system typography and editorial rows: compact introduction, three selected dossiers, complete project archive, evidence-linked capabilities and unified contact/feedback. The original about, Eurostyle experience, education facts and certification remain. Case presentations do not add entries to the eleven-project filter count.

All original prose, project titles, metadata, technologies, resource destinations and ten archive SVG illustrations are preserved. The long Eurostyle technical narrative appears once in the Gripper dossier; employer, role, dates, duration and location remain in experience. Contact social links and the engineering-discipline strip were relocated to about to keep the introduction compact. The CV/PDF/LaTeX and every original image/icon file are byte-identical to the baseline. The entire native form markup, constraints, provider fields and privacy explanation are unchanged.

CSS is organized into tokens, foundations, navigation, introduction, selected cases, about/experience, archive, capabilities, contact, responsive rules and retained drawing styles/motion. JavaScript retains filters, live counts, mobile navigation and reading progress; it adds deep-link disclosure/reveal behavior. Active navigation follows the actual document order and returns Contact at the footer. The decorative hero canvas was removed to match the approved editorial direction; project SVG animation, pause and reduced-motion behavior remain functional.

## Before and after

These are real browser screenshots, not generated concepts. The complete local evidence package also includes tablet/small-mobile and section captures. The committed selection is intentionally bounded to review-relevant images and is not loaded by the website.

Desktop before:

![Desktop before](design/before-desktop-hero.png)

Desktop after:

![Desktop after](design/after-desktop-hero.png)

Mobile before / after:

![Mobile before](design/before-mobile-hero.png)

![Mobile after](design/after-mobile-hero.png)

Archive:

![Complete archive](design/after-desktop-archive.png)

BI dossier:

![BI case](design/after-desktop-case-bi.png)

Capabilities:

![Skills linked to evidence](design/after-desktop-skills.png)

Contact and feedback:

![Contact](design/after-desktop-contact.png)

Small-mobile form focus:

![320px keyboard focus](design/after-small-mobile-form-focus.png)

## Executed checks

- Seven standard-library Python preservation tests passed. They verify original copy, project-specific descriptions/metadata/technologies/resources/SVGs, counts, file hashes, link multiplicity, form markup and unique internal destinations. The fixture records the original main SHA.
- The existing Playwright tool passed **191 assertions**, exercising filters (11/5/3/2/1), pressed states/status counts, navigation including the footer active state, filtered-project deep links, three case destinations, all expanded archive entries, Escape/focus, pause/reduced motion, native form constraints and PDF/LaTeX resource responses at 1440×900, 768×1024, 390×844 and 320×700. There were zero browser/console errors and zero failed requests in the final run. No real form submission was performed. [Machine-readable results](browser-results.json) record every assertion.
- No page-wide overflow at those four widths, with expanded case/archive content, or at 359/360/361, 575/576/577, 767/768/769 and 1199/1200/1201 CSS pixels. Native browser zoom was not exercised; a 720×450 CSS viewport was checked as an additional reflow approximation, not a conformance claim.
- No-JavaScript context at 320px: seven navigation destinations visible, eleven archive entries visible, native disclosure operable, form retained and no horizontal overflow.
- Keyboard skip link focuses `#hero`. Menu opens with Enter, closes with Escape and restores focus. Forced-colors mode retains control borders. Focus was visually inspected at 320px.
- Measured contrast on white: body 15.16:1, secondary text 6.22:1, white on primary 7.01:1, essential input border 4.50:1, focus outline 10.08:1 and teal 4.82:1. These are sampled system combinations, not a blanket accessibility certification.
- `node --check script.js` and `git diff --check` passed. There is no production build step in this native static repository. No dependencies were installed.

## Concept fidelity ledger

The approved preparation package has six concept PNGs. Preferred images are `01-desktop-homepage.png`, `02-mobile-homepage-v2.png`, `03-featured-case-study.png`, `04-project-archive-v2.png`, `05-skills-and-evidence.png` and `06-contact.png`. Concepts and generated prompts remain outside production, in the isolated preparation outputs.

1. **Identity and palette:** compared white surfaces, navy headings, cobalt actions and teal section rails. The original logo and portrait are retained; no generated face or tint was substituted. The original eyebrow is preserved instead of introducing generated editorial claims.
2. **Intro composition and type:** compared desktop name/role/CTA/portrait balance and mobile two-line name. At 390px the hero is about 730px, versus the prior audit's approximately 1379px; both main actions are reached by about 553px from the viewport top. At 320px the hero is about 759px and both actions by about 562px. No fixed hero height or factual copy removal was used.
3. **Archive:** compared eleven editorial rows, disclosure chevrons, categories, filter controls and grouped resources. Fixed shared columns after a first render showed category drift. Mobile stacks real resource links without a fake table or invented unavailable-resource action.
4. **Cases and evidence:** compared case rails, readable metadata, source links and figure framing. The BI dossier uses the existing repository WebP report illustration and unchanged HTML KPI/chart content. The generated concept graph is never used as factual evidence. Gripper/SaadRent reuse existing schematics; unconfirmed industrial photographs, ownership claims and production screenshots are not introduced.
5. **Capabilities:** compared open three-column evidence rows and stacked mobile reading order. Original skills/icons remain. Links support actual associated work; no new NLP proof, proficiency rating or MachineGuard/DL completion claim is added.
6. **Contact and states:** compared two-column direct-contact/form layout, labels, input boundaries, native validation and focus. Secondary actions remain outlined; full privacy and fallback email text are restored rather than copying the shortened concept wording.
7. **Rhythm and responsive composition:** corrected excessive section spacing, cramped mobile chart labels and missing spaces from old line breaks. The robot illustration preserves its aspect ratio. The native desktop concept size 1487×1058 was also captured; the generated mobile canvas is not a CSS viewport specification.

The accepted concepts and final screenshots were inspected with `view_image`, alongside computed styles and actual interactions. The implemented design was checked against the approved design contract across all six surfaces. Intentional differences follow the contract's preservation ledger: complete original copy, real assets, native disclosure semantics, actual resource labels and conservative project scope take priority over generated text or pixels. No arbitrary numerical fidelity score is claimed.

## Limitations and deployment precautions

- This is a visual/interaction redesign, not a new verification of Gripper model accuracy, BI recomputation or SaadRent production adoption. Personal contributions are not expanded beyond existing copy. MachineGuard is not added.
- Existing third-party badge/icon URLs and FormSubmit remain external dependencies. Email delivery/provider-side errors were not tested; no feedback was sent. Browser checks use the available Chromium environment, not a cross-browser device lab or screen-reader audit. No Lighthouse/field Core Web Vitals score is asserted.
- The original BI graphic is an illustrative report asset already present in the repository. Its image labels do not establish predictive performance or four individual failure events; the accompanying original text specifies documented periods.
- GitHub Pages settings were read, not changed: legacy build from `main`, path `/`; only the generated `pages-build-deployment` workflow was listed and no custom repository workflow exists. Before any push, verify those settings still hold. Push only `feat/engineering-dossier`; no main push, merge, auto-merge, review approval or workflow dispatch is authorized.

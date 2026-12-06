# Nocturne / Field Notes — premium visual direction

Supersedes the earlier white/navy dossier art direction under the owner's complete visual redesign authorization, 6 December 2026. Implementation continues on `feat/engineering-dossier`, PR #1 only; main and production remain untouched.

## Audit and decision

The previous version used nearly identical ruled rows for cases, archive, skills and experience. The portrait was a small thumbnail, body copy dominated project visuals, font hierarchy was conservative and page rhythm relied on empty space. Functional tests established preservation, not visual quality.

New identity: a midnight editorial opening, oversized two-tone grotesk name, photographic portrait plate with precision guides; warm-ivory project gallery with different proportions and media compositions; a sage experience timeline; specimen-style recognizable technology logos; and an ink contact section with a tactile ivory form. This is a complete replacement of the visual system, not an appended color override.

## Tokens and typography

- Midnight `#111B20`, raised midnight `#1C2A30`.
- Warm ivory `#F1F0E8`, secondary ivory `#E6E7DD`.
- Citron `#D5EE85`, sage `#AFC3B9`, light text `#F1F0E8`.
- Body on ivory `#19262B`; secondary `#4D605B`; link on ivory `#374FC5`.
- Essential border `#61736C`; light-section focus `#374FC5`; dark-section focus `#D5EE85`.
- Display: self-hosted open-source Space Grotesk, with Arial/system fallback. Body: system UI. Monospace: Cascadia Code/Consolas. Contact's emphasized word uses Georgia italic as deliberate editorial contrast.
- Hero 104–136px desktop, 56–68px mobile; section titles 48–72px desktop, 32–40px mobile; project titles 30–46px; body 16–18px, 1.6 line-height.
- Container 1280px; desktop gutter 48–80px, tablet32px, mobile20px/16px. Spacing scale 4/8/12/16/24/32/48/64/80. Pill actions, 16px project corners, 24px contact-panel corners; hairline technical rules only where structural.

## Surface contract

Hero retains exact introductory copy and real photo. Geometry is illustrative framing, never a fake model output. Seven nav destinations and CV remain. Mobile is composed separately with two-line name, stacked actions and a compact portrait/metadata strip.

Featured work uses an asymmetrical gallery: dark Gripper with the original explanatory robot drawing, sage BI with the existing report illustration, and wide SaadRent with its original client/API/database schematic. The complete original project/experience paragraphs remain in addressable native dossiers; there are still exactly eleven archive records. No unconfirmed photograph, screenshot, metric or personal contribution is introduced.

Archive becomes a three-column indexed catalogue with original schematic previews, persistent real resources and native expandable descriptions. Skills use four specimen panels, original logo files, original capability text and evidence anchors. About/education and Eurostyle gain a date-led editorial composition. Contact retains every form field, constraint, hidden provider field and privacy sentence.

Use existing social SVGs at a consistent optical size. Add a neutral currentColor arrow sprite and a citron/ivory variant of the existing SS monogram; preserve original logo assets. Do not invent an ENSAM or employer logo. Logos sit on pale supports so their original brand colors remain recognizable.

## Motion and states

180–240ms button/icon/project transitions, subtle one-time entrance at no more than 12px translation, no pointer-chasing or heavy continuous scene. Existing SVG animation controls remain functional, offscreen work stays paused, and reduced motion removes transforms/transitions/animations. Default content is visible without JavaScript. Focus is explicit, touch targets >=44px, and native validation stays authoritative; no fake submission state.

## Concept authority and corrections

Six generated composition references are isolated in `outputs/premium-portfolio-2026-12-06/concepts/`: hero, projects, mobile, capabilities/experience, archive and contact. They are design references, not deployable project evidence. Generation inserted some wrong people, navigation labels, claims and graphics. Those are rejected. Exact source copy, the actual owner portrait, existing report/schematic files, all real URLs and the original form contract override generated text and fabricated media. No generated photo, industrial scene, ENSAM logo or chart is shipped.

The owner explicitly authorized autonomous art direction and implementation; no additional concept approval gate is inferred. Verify the rendered visual transformation against these composition references, with this correction ledger. Test six required viewports (1440×900,1280×800,1024×768,768×1024,390×844,320×700) and retain before/after screenshots under `docs/premium/screenshots/`.

# Premium portfolio — visual quality review

6 December 2026. Revision baseline: `4b923217d30c346736e6fc180573db3027a29331`. This review accompanies the complete Nocturne / Field Notes transformation on `feat/engineering-dossier`, in the existing draft PR #1. It supersedes the earlier white/navy art direction; the older review remains historical evidence.

## Visual outcome

The new rendered site changes the first-screen identity, typography, portrait composition, project gallery, experience, technology system and contact treatment. Functional preservation was treated as a separate regression requirement. The implementation is native HTML/CSS/JavaScript; no framework or build tooling was introduced.

Before — previous Engineering Dossier:

![Previous desktop](screenshots/before-desktop-hero.png)

After — actual browser render:

![Nocturne desktop](screenshots/after-desktop-hero.png)

Mobile before:

![Previous mobile](screenshots/before-mobile-hero.png)

Mobile after:

![Nocturne mobile](screenshots/after-mobile-hero.png)

## Art direction and hierarchy

1. **Brand/header:** the original SS paths receive a new citron/ivory monogram variant on ink. Original assets remain byte-identical. Navigation uses a restrained active rail, clear hover/focus, compact disclosure and an outlined CV action. GitHub/LinkedIn remain recognizable real SVG marks. No invented institutional or employer logo is used.
2. **Hero:** the previous small portrait and conservative heading are replaced by a large two-line Space Grotesk name, sage surname, citron punctuation/actions and the actual photograph in a vertical ivory plate. Local SVG orbit/crop guides reference geometry and computer vision; they do not pretend to be a model output. A first revision cropped the portrait too closely; the final plate is narrower and shows the real suit/shoulders. The original introductory paragraph, role, availability and CTA labels remain.
3. **Featured cases:** Gripper's dark robot/camera composition, BI's sage report plate and SaadRent's wide client/API/database composition have different proportions and visual identities. Visible technology strips reuse exact existing labels and logos. Original narratives remain in addressable native dossiers, without new ownership/deployment/performance claims. BI's report preview was changed to contain the entire source image after initial clipping.
4. **Archive:** eleven indexed specimen entries replace the earlier ruled text-only rows. Original technical SVGs are visible as thumbnails rather than hidden initially. Columns change from three to two to one; expanded entries use the full catalogue width. Resource labels remain the original real destinations; no dummy actions are added. Contrast and specimen size were increased after the first render.
5. **About/education and Eurostyle:** academic facts use a large editorial heading and date-led specimen blocks. The authentic technology assets become a recognizable toolbox. Eurostyle gains a sage timeline, large summer/date typography, employer/location and role treatment. All original dates, duration and academic details remain.
6. **Capabilities:** four dark specimen panels present original logos on pale, consistently sized supports, complete capability text and evidence links. Their role differs from the asymmetric project gallery and compact archive; no proficiency percentages or invented proof are introduced.
7. **Certification/contact/footer:** the certification has a clear course/date/technology hierarchy. Contact has an oversized mixed grotesk/italic heading on ink, direct channels on the left and a warm-ivory native form. Field boundaries, focus and native invalid states are deliberate. The full privacy explanation stays visible. A compact monogram colophon closes the page.

Gallery:

![Featured work](screenshots/after-desktop-projects.png)

Capabilities:

![Technology specimens](screenshots/after-desktop-skills.png)

Contact:

![Contact experience](screenshots/after-desktop-contact.png)

## Reference-to-render fidelity ledger

The six generated references are isolated in `outputs/premium-portfolio-2026-12-06/concepts/`, outside production. Exact prompts are retained alongside them. The [design specification](DESIGN_SPEC.md) records the palette, scale, layout, states and correction authority before implementation.

- **Palette/materials:** compared midnight/ivory/citron/sage rather than merely recoloring the old white page. Final hero/contact/capabilities share the ink system; catalogue/about/certification use ivory; the internship and BI use related sage tones.
- **Typography:** compared two-tone name, tight display tracking, clear role/body hierarchy and italic contact emphasis. Real Space Grotesk is self-hosted with its SIL OFL licence and a verified upstream blob. Body text remains a readable system face; metadata uses restrained monospace.
- **Portrait/media:** inspected actual face, photographic proportions, suit visibility, frame and crop guides. Generated people are never production assets. The real existing BI WebP and original robot/API/archival diagrams replace invented generated industrial imagery.
- **Composition/container model:** compared asymmetric featured work, technology specimens, catalogue and contrasting contact panel. A generated sidebar, translation dropdown, fake carousel controls and extra project claims were rejected because they lacked a required behavior or source. All seven original navigation destinations remain.
- **Actions/icons/states:** compared outlined/filled pill actions, consistent arrow and social icons, focus boundaries and tactile fields. The form DOM is unchanged; arrows on form actions are CSS masks, not modifications to submission semantics. Hover/entrance effects do not control content availability.
- **Responsive behavior:** inspected all six required dimensions and open content. Mobile uses its own portrait/metadata strip, stacked actions, one-column gallery/catalogue and single-column form fields. It does not scale the desktop canvas down. The generated mobile canvas is not a CSS-pixel specification.
- **Copy:** above-the-fold factual text is retained. Generated rewrites, fabricated projects, wrong people, institutional logos, metrics and labels were not transcribed. Existing technical descriptions and real resource labels take priority over generated typography pixels.

The accepted art-direction references and the latest section screenshots were inspected with `view_image`. Native reference dimensions were also rendered: hero 1586×992 and downstream projects/skills/contact at 1536×1024, in addition to the six required CSS viewports. The references contain known generation errors; fidelity is assessed against the documented visual specification and factual correction ledger, not those errors. No arbitrary “10/10” score is claimed.

## Motion review

Subtle hero entrance, short case-media hover lift, BI plate settling, arrow movement and one-time specimen reveals establish motion without a persistent background scene. Reveal animations run once on intersection, use at most 10px translation and are cancelled when reduced motion is requested. Default content stays visible without JS. Existing project SVG animation still pauses offscreen/when hidden and responds to the existing motion control. CSS and JavaScript both respect reduced motion.

## Responsive review

Captured desktop1440×900, laptop1280×800, small desktop1024×768, tablet768×1024, smartphone390×844 and small smartphone320×700. Every major section has a six-size after capture; each size also has a before hero and focused-form capture. Both open and closed case/archive presentations were checked for overflow. Native reference-size images provide an additional direct composition check. [Screenshot manifest](SCREENSHOTS.json) records exact dimensions, sizes and hashes.

The most visible repaired issues were an excessively close portrait crop, clipped BI preview, undersized archive specimens, weak drawing strokes and technology context hidden too deeply in dossiers. The final visible technology strips were followed by fresh six-viewport presentation checks and screenshots; [extra checks](extra-checks.json) record no overflow and all three strips present. Final static review captures use reduced-motion media and disabled screenshot animations to show settled compositions, rather than a partially faded entrance. Normal-motion interactions were exercised separately by the regression runs.

## Accessibility and practical limits

Calculated palette contrast: body on ivory13.57:1; secondary on ivory5.85:1; ivory on ink15.29:1; dark muted copy10.37:1; ink on citron13.65:1; BI secondary on sage5.07:1; skill text on its surface8.53:1; essential field border4.68:1; placeholder5.27:1. These cover principal combinations, not every pixel or complete WCAG certification. Focus was inspected at 320px; no real form was sent.

Testing uses the existing Playwright tool at the owner's explicit request, against a local static server. Font loading was checked in the browser. No Lighthouse, field Core Web Vitals, physical-device, cross-browser, screen-reader or native browser-zoom certification is asserted. Existing external badges/icons and FormSubmit remain dependencies. No generated concept is shipped as a project screenshot, result or owner photograph.

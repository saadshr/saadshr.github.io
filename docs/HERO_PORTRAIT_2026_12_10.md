# Portrait encadré — accueil du portfolio

Le portrait prend davantage de place dans la grille et se rapproche du texte. Le cadre mat CSS conserve la palette existante ; les repères SVG et un trait de contour animé remplacent les anciennes ellipses. Le mouvement reste décoratif, sans interaction JavaScript, et disparaît avec `prefers-reduced-motion: reduce`.

Fichiers de production : `index.html` et `style.css`. La photo, les textes, liens, projets, formulaires et CV restent inchangés. Les largeurs de la photo s'adaptent à la hauteur disponible et aux petits écrans ; le cache de la feuille CSS est actualisé.

## Vérifications

- 9 tests de conservation réussis avec `python -B -m unittest discover -s tests -p test_preservation.py`.
- Chrome isolé : 1920, 1440, 1024, 768, 390 et 320 px ; aucun débordement de page ou de titre, portrait chargé sur chaque format.
- Animation `portrait-perimeter` active en préférence normale et `none` en réduction des mouvements.
- Rendus ordinateur et mobile inspectés visuellement ; aucune dépendance installée.
- `git diff --check` réussi.

## Capture haute résolution et mockup

Capture locale de l'interface stabilisée : [PNG 3840 × 2160](../screenshots/hero-2026-12-10/hero-desktop-4k.png), viewport 1920 × 1080 à DPR 2. Polices chargées, photo décodée et animation d'entrée terminée avant capture. La provenance est dans [capture.json](../screenshots/hero-2026-12-10/capture.json).

Le [mockup 4480 × 2520](../mockups/hero-2026-12-10/hero-desktop.png) provient du script `frame.py` du skill `high-resolution-showcase`, style `dark`, échelle 1 et pixels intérieurs préservés, selon son [manifeste](../mockups/hero-2026-12-10/hero-desktop.json). Ce mockup est un livrable de présentation ; le site utilise le cadre CSS/SVG, sans charger ces grandes captures.

La capture de l'interface est native 4K. Le portrait source reste à sa résolution originale 832 × 1248 : aucune nouvelle précision photographique n'est inventée. Le skill `frontend-design-intelligence` guide la composition et les vérifications responsive ; ses principes locaux sont utilisés, la source externe épinglée restant indisponible dans cet environnement.

# Raffinement du portfolio et page Parcours & Expérience

> Historique de la première itération locale : la [correction suivante](SCREENSHOT_MOCKUPS.md) intègre le parcours dans `index.html#parcours` et agrandit les captures. La page indépendante décrite ci-dessous est remplacée par une redirection.

Évolution locale du 7 décembre 2026, directement sur `main`, à partir de
`2316b1b`. Aucun changement d’identité, de framework ou de dépendance.

## Interface

- Accueil : texte plus présent, portrait recentré dans sa colonne, largeur
  du portrait bornée par la hauteur disponible. Le titre, la description,
  les actions et les profils professionnels suivent le même alignement.
- ENSAM et UM5 apparaissent ensemble dans la bande académique de l’accueil
  et dans la présentation de la formation. Eurostyle possède une plaque de
  logo claire auprès du nom de l’entreprise.
- Les quatre projets conservent leurs images réelles et leur grille 2 × 2.
  Les cadres utilisent une bordure fine, un rayon commun, une ombre discrète
  et une légende. `object-fit: contain` conserve les images entières.
- Les quinze liens de ressources des onze projets utilisent des icônes
  Code/GitHub, rapport, présentation ou site, avec un libellé visible et un nom
  accessible contextualisé. Aucun lien n’a été inventé pour les trois projets
  dépourvus de ressources externes.
- Kaggle rejoint les profils professionnels, dans l’accueil et le contact.
  Les profils externes s’ouvrent avec `noopener noreferrer`.

## Page indépendante

`parcours.html` présente la formation INDIA 2025–2028 à l’ENSAM Rabat,
les logos ENSAM/UM5, sept domaines d’apprentissage, puis le stage d’initiation
Eurostyle Systems à Tanger pendant l’été 2026.

Le cas décrit le contexte, le problème de sélection des préhenseurs, les cinq
familles étudiées, sept étapes techniques, les technologies et le livrable.
Il qualifie explicitement celui-ci de prototype de démonstration, sans résultat
chiffré inventé ni revendication de déploiement industriel.

La composition associe un repère chronologique, des sections éditoriales,
des lignes de domaines et un pipeline ordonné. Elle réutilise les tokens,
la typographie, les liens, la navigation, les boutons et l’illustration du site.

## Architecture et mouvements

- HTML/CSS/JavaScript natifs ; aucune compilation nécessaire.
- `style.css` contient les composants communs et l’accueil ; `parcours.css`
  ne contient que la composition de la nouvelle page.
- `script.js` reste partagé. Les filtres et les animations d’illustrations ne
  sont initialisés que lorsque leurs éléments existent. La navigation distingue
  les ancres de la page courante des liens vers l’autre page.
- La navigation HTML est présente dans les deux documents pour fonctionner
  sans JavaScript et en ouverture directe. Toute évolution de ses destinations
  doit rester synchronisée dans les deux fichiers.
- Les apparitions au défilement sont jouées une seule fois par élément :
  déplacement de 6 à 10 px, opacité initiale 0,65, durée 440 ms. Le contenu reste
  présent et lisible avant l’animation et sans JavaScript.
- Au survol précis : élévation de 2 px des projets, ombre/bordure du cadre,
  contraste d’image très léger, déplacement de 2 px des liens. Les boutons
  répondent à l’appui avec 1 px de déplacement. Aucun effet de rebond.
- `prefers-reduced-motion` retire les effets CSS et annule les animations
  Web Animations en cours. Les anciennes illustrations conservent leur pause.

## Assets ajoutés

- `assets/brands/um5.png` : copie exacte de `um5logo.png`, 6 613 octets.
- `assets/brands/eurostyle.png` : copie exacte de
  `eurostyle_systems_logo-1.png`, 36 695 octets.
- `assets/icons/{github,external,report,presentation,kaggle,mail}.svg` :
  sources des pictogrammes. La marque GitHub reprend le tracé déjà présent ;
  les pictogrammes de documents partagent un trait de 1,75 et un viewBox de 24.
  Le signe Kaggle est un K de repérage, pas un nouveau logo institutionnel.

Les masques CSS embarquent les mêmes sources SVG en URI de données pour
fonctionner aussi en `file://`, sans chargement d’une bibliothèque d’icônes.
Pour modifier un pictogramme, synchroniser son SVG source et son URI CSS.
Les captures SaadRent/Streamlit, le portrait, le logo ENSAM, les illustrations,
la police auto-hébergée et les CV existants sont conservés.

## Vérification

- Sept tests Python de conservation : textes, onze projets, ressources, fichiers
  immuables, formulaire, identifiants et destinations. La comparaison SVG cible
  désormais les dessins de projets ; elle autorise la normalisation demandée
  des anciens pictogrammes de ressources. Les dix dessins restent identiques.
- `node --check script.js`, `node --check tests/refinement-checks.js` et
  `git diff --check`.
- `tests/browser-checks.js` conserve les contrôles de filtres, dossiers,
  navigation, formulaire, mouvement et téléchargements.
- `tests/refinement-checks.js` ajoute les contrôles des quinze ressources,
  des logos, de la nouvelle page, des liens croisés, du clavier, des apparitions
  réelles et de leur arrêt avec réduction des mouvements.
- Matrice principale : 1440×900, 1280×800, 1024×768, 768×1024, 390×844 et
  375×812. Contrôles supplémentaires à 320×700, 1280×640, 720×450 et 844×390,
  ainsi qu’aux limites des breakpoints. Aucun débordement horizontal observé.
- Vérifications sans JavaScript sur les deux pages, comparaison des logos aux
  fichiers sources, tests HTTP des ressources et mesures ciblées de contraste.

Les suites navigateur s’exécutent avec un outil Playwright déjà disponible et
un serveur local ; aucune installation n’est requise :

```powershell
python -m http.server 8012 --bind 127.0.0.1
python -B -m unittest discover -s tests -v
node --check script.js
node --check tests/refinement-checks.js
```

Les fonctions Playwright acceptent en second argument une liste de dimensions
pour répartir les contrôles en lots.

Les preuves, captures avant/après, inventaires et le rapport détaillé sont isolés
dans `../outputs/portfolio-refinement-2026-12-07/`.

## Limites

Vérification Chromium, sans certification WCAG, lecteur d’écran, tests Safari/
Firefox ou audit Lighthouse complet. Les paires de texte mesurées dépassent
4,5:1 ; cela ne constitue pas un audit de tous les états du site.
LinkedIn limite la consultation automatisée de son profil ; son URL existante
est conservée. Kaggle répond correctement à une navigation GET, malgré une
réponse HEAD trompeuse. Aucun formulaire n’a été envoyé.

Le wrapper de références UI/UX Pro Max n’a pas pu vérifier son checkout à cause
des permissions de lecture. Aucun contournement, téléchargement ni changement
de configuration globale n’a été effectué ; les principes du skill et les
observations du navigateur ont guidé cette évolution.

Cette itération reste non commitée pour inspection locale. Aucune nouvelle
branche, fusion, publication ou commande de push n’est nécessaire à sa revue.

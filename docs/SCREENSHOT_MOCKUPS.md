# Captures agrandies et parcours intégré

Cette correction locale du 7 décembre 2026 remplace la page parcours indépendante
de l’itération précédente. Le contenu complet est désormais dans `index.html`,
section `#parcours`, sur la branche `main`. L’ancien chemin `parcours.html`
redirige vers cette section pour conserver les liens locaux déjà ouverts.

## Lisibilité des projets

La hauteur de la galerie dépend maintenant de son contenu. Elle n’est plus
forcée à tenir dans une fenêtre : les images ne sont plus comprimées dans des
bandeaux. La grille conserve deux colonnes sur ordinateur et une sur mobile.
Les aperçus BI et Gripper conservent leur cadrage. Les deux fenêtres de la
seconde rangée utilisent un rapport 5:4 commun : les captures sont affichées
sans déformation, à pleine largeur, depuis le haut. Le bas de la capture
complète de SaadRent reste disponible dans l’agrandissement, sans supprimer
les côtés de l’interface. Les légendes, titres et boutons sont ainsi alignés.
Un clic ouvre le PNG haute résolution. Le schéma Gripper est conservé comme
schéma technique, avec un cadre plus grand ; il n’est pas présenté comme une
capture d’application inventée.

Dans l’archive des onze projets, l’ancienne miniature BI est remplacée par un
dashboard SVG illustratif : indicateurs, courbe de capteurs et quatre barres
d’incidents. Son mouvement léger suit le contrôle global de pause, s’arrête
hors écran et disparaît avec `prefers-reduced-motion`. Les chiffres complets
restent dans la fiche dépliable ; ce dessin n’est pas un tableau de bord en direct.

Dans les quatre dossiers, les captures et les schémas SVG ont une hauteur
automatique calculée selon leurs proportions natives. La limite `65svh` des
captures et les hauteurs fixes des schémas ont été supprimées : le cadre suit
le contenu, au lieu de créer des bandes vides autour d’une image réduite.
Les captures complètes restent accessibles dans le défilement du dossier.
`tests/case-media-checks.js` vérifie les proportions réelles, l’absence de
débordement et le retour du focus à six tailles, de 320 à 1440 pixels.

## Générateur Pillow

Depuis la racine du dépôt :

```powershell
python scripts/create_mockups.py --preframed maintenance-bi.png
```

Le script traite les PNG, JPEG, WebP, BMP et TIFF de `./screenshots/` et écrit
les fichiers dans `./mockups/`. Les sources SaadRent et Sentinel/Streamlit proviennent des captures réelles des
applications. `screenshots/saadrent.jpg` reprend la capture complète
`carrental-frontend/docs/assets/home-full-desktop-1600.jpg` (1585 × 1931),
au lieu de l’ancien aperçu 1920 × 1080 ; son PNG encadré mesure 3298 × 4070.
La source `screenshots/maintenance-bi.png` est une copie exacte de
`smart-industrial-maintenance-bi/mockups/01-executive-overview.png` : elle possède
déjà un cadre. `--preframed maintenance-bi.png` conserve donc le PNG fourni sans
ajouter un deuxième cadre ni modifier ses pixels (4032 × 2408). Cette option
peut être répétée pour plusieurs sources ; un nom absent est refusé.

La capture BI a été renouvelée avec la version française « Vue d’ensemble »
du 8 décembre 2026. La galerie et le dossier utilisent le même aperçu WebP et
ouvrent le même PNG complet, ce qui évite de montrer l’ancienne interface
dans la fenêtre du dossier. Les anciens fichiers sources restent conservés.

Chaque nouvelle capture non encadrée reçoit un cadre de fenêtre arrondi, une barre neutre, une ombre
discrète et un dégradé sauge. La marge est toujours de 32 pixels logiques et la
barre de 40 pixels ; le contenu garde ses dimensions naturelles. À l’échelle
par défaut 2, la taille du PNG est donc :

`2 × (largeur source + 64)` par `2 × (hauteur source + 104)`.

Les photos orientées par EXIF sont redressées avant la mise en page. Les noms
de sortie en collision et l’utilisation du même dossier en entrée/sortie sont
refusés. La police du portfolio est réutilisée, avec un repli Pillow.

Le PNG complet reste disponible au clic. Une version WebP, limitée à 1280 px,
est également générée pour l’aperçu du site ; le PNG sert de repli au navigateur.
Cela évite de télécharger les grands PNG 2× pendant la simple lecture de la
galerie. L’agrandissement 2× n’invente pas de détails absents des captures sources.

Options :

```powershell
python scripts/create_mockups.py --preframed maintenance-bi.png --input screenshots --output mockups --scale 2 --padding 32
python scripts/create_mockups.py --preframed maintenance-bi.png --start "#e8eee8" --end "#b4cdbf"
```

Pillow 12.1.1 est déjà installé dans l’environnement utilisé. La version testée
est indiquée dans `scripts/requirements-mockups.txt`. Aucune installation n’a
été exécutée pendant cette correction.

## Vérification

`python -B -m unittest discover -s tests -v` vérifie la conservation des contenus
et ressources du portfolio ainsi que le générateur : tailles 2×, contenu non
altéré, sortie PNG, aperçu borné et protection des fichiers d’entrée.

Les tests Playwright ont été adaptés au parcours intégré et à la nouvelle
exigence de lisibilité. Ils vérifient la taille réelle des aperçus plutôt que
d’exiger que quatre captures complètes tiennent dans la hauteur d’un écran.

Les preuves de cette correction restent isolées dans
`../outputs/portfolio-mockups-2026-12-07/`. Les anciens rapports documentent les
itérations précédentes. Aucun commit, push ou déploiement n’est nécessaire à
l’inspection locale.

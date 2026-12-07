# Captures agrandies et parcours intégré

Cette correction locale du 7 décembre 2026 remplace la page parcours indépendante
de l’itération précédente. Le contenu complet est désormais dans `index.html`,
section `#parcours`, sur la branche `main`. L’ancien chemin `parcours.html`
redirige vers cette section pour conserver les liens locaux déjà ouverts.

## Lisibilité des projets

La hauteur de la galerie dépend maintenant de son contenu. Elle n’est plus
forcée à tenir dans une fenêtre : les images ne sont plus comprimées dans des
bandeaux. La grille conserve deux colonnes sur ordinateur et une sur mobile.
Les captures sont affichées intégralement, à leur rapport de dimensions naturel.
Un clic ouvre le PNG haute résolution. Le schéma Gripper est conservé comme
schéma technique, avec un cadre plus grand ; il n’est pas présenté comme une
capture d’application inventée.

## Générateur Pillow

Depuis la racine du dépôt :

```powershell
python scripts/create_mockups.py
```

Le script traite les PNG, JPEG, WebP, BMP et TIFF de `./screenshots/` et écrit
les fichiers dans `./mockups/`. Les sources existantes sont des copies exactes
des captures déjà présentes dans `assets/` : SaadRent, Sentinel/Streamlit et
MetroPT-3/Power BI. Il ne modifie pas ces sources.

Chaque sortie comporte un cadre de fenêtre arrondi, une barre neutre, une ombre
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
python scripts/create_mockups.py --input screenshots --output mockups --scale 2 --padding 32
python scripts/create_mockups.py --start "#e8eee8" --end "#b4cdbf"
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

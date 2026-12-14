# Portfolio bilingue et fond animé

## Comportement

Le sélecteur FR / EN est placé au-dessus du nom dans l’accueil. Sa capsule reprend les couleurs marine, sauge et citron existantes ; la langue sélectionnée est indiquée visuellement et par `aria-pressed`.

Le français reste le document source et la langue par défaut. Le choix explicite est mémorisé dans `localStorage` sous `portfolio-language`. Si le stockage est désactivé, le changement fonctionne pour la page courante. Sans JavaScript, le site reste lisible en français et les commandes nécessitant JavaScript sont masquées.

La traduction concerne les textes de toutes les sections, les dossiers, les libellés des graphiques HTML/SVG intégrés, les formulaires, les noms accessibles, les alternatives textuelles, le titre et les descriptions de la page. Les noms propres, technologies et valeurs restent identiques lorsque leur traduction n’est pas nécessaire. Les images et captures, leurs fichiers et les documents PDF téléchargeables restent dans leur langue d’origine.

Le changement ne remplace aucun conteneur HTML : liens, images, saisies et nœuds des dossiers restent en place. Le filtre actif et les valeurs du formulaire sont conservés. Compteurs, commande d’animation des projets, menu mobile et titre du dossier sont resynchronisés dans la langue active.

## Organisation

- `assets/i18n/en.js` : 317 entrées anglaises relues, servies localement, sans service de traduction ni requête API.
- `i18n.js` : traduction des nœuds texte et attributs autorisés, conservation des sources françaises dans des `WeakMap`, sélection et mémorisation.
- `script.js` : libellés dynamiques et événements `portfolio:languagechange`.
- `tests/i18n-invariants.json` : noms, technologies et libellés communs aux deux langues, revus explicitement.

Pour ajouter du contenu, conserver le texte français dans le HTML puis ajouter sa traduction anglaise. Le test de couverture signale les textes sans traduction ni exemption explicite. Le titre « Compétences techniques » utilise une surcharge contextuelle pour obtenir « Technical skills », tandis que la navigation reste « Skills ».

Le texte du site n’est jamais envoyé à un prestataire. L’action FormSubmit et tous les liens existants sont conservés. Il n’y a ni framework supplémentaire, ni dépendance applicative, ni étape de compilation.

## Animation

Un SVG décoratif de lignes de données occupe le fond de la zone du portrait, sans capter les clics ni modifier le cadrage du portrait. Les lignes utilisent les couleurs existantes et une animation CSS lente ; aucun canvas, moteur 3D ou système de particules n’est chargé.

La commande « Fond animé » permet de mettre ce nouveau fond en pause. Il s’arrête aussi hors écran et dans un onglet masqué. Avec `prefers-reduced-motion: reduce`, ou sans JavaScript, le nouveau fond est statique. Les animations précédentes conservent leurs contrôles et règles existants.

## Vérifications du 14 décembre 2026

- 22 tests Python réussis : préservation du contenu et des ressources, couverture de traduction et limites scientifiques.
- 55 contrôles navigateur réussis avec Chrome installé et le module Playwright existant.
- Affichage FR et EN sans débordement global ni du menu à 1920, 1440, 1280, 1024, 768, 390 et 320 px.
- Six dossiers ouverts en anglais, changement d’un dossier ouvert, filtrage et compteurs, navigation clavier et menu mobile.
- Retour intégral du contenu au français, mémorisation après rechargement, fonctionnement sans stockage et repli sans JavaScript.
- Saisies conservées, liens et sources des images identiques ; aucun formulaire envoyé.
- Pause CSS effective, pause hors écran et réduction des mouvements vérifiées.
- Axe-core : aucune violation détectée dans les quatre scans FR/EN × desktop/mobile. Ces scans automatisés ne constituent pas une certification WCAG.
- Captures avant/après inspectées : palette, typographie, portrait, actions et navigation conservés ; seuls les contrôles et le fond demandés ont été ajoutés. Captures temporaires supprimées après contrôle.

```powershell
python -B -m unittest discover -s tests -v
node --check assets/i18n/en.js
node --check i18n.js
node --check script.js
node tests/i18n-checks.cjs <module-playwright-existant> outputs/i18n-qa
```

Le contrôle navigateur nécessite Chrome et axe-core déjà disponibles. Il démarre un serveur local en lecture seule et ne les installe pas. Les captures sont enregistrées dans le répertoire de sortie fourni, à nettoyer après inspection.

## Limites

Il s’agit d’une sélection de langue côté client sur la même URL, sans pages anglaises distinctes pour l’indexation. Les fenêtres du navigateur, les messages de validation natifs et les sites externes suivent leurs propres langues. Les PDF et les captures ne sont pas régénérés. Aucun envoi FormSubmit ni contrôle Safari/Firefox ou lecteur d’écran n’est revendiqué.

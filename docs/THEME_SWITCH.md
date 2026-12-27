# Thème clair bleu optionnel

## Choix visuel

Le thème original reste le thème principal : aucune règle de sa palette n’est remplacée. Un bouton soleil/lune est ajouté dans l’accueil à côté du sélecteur FR/EN, avec un nom accessible, un état `aria-pressed`, une cible d’au moins 44 px et une utilisation au clavier.

Le thème clair reprend la palette réellement utilisée par `github_readme/scripts/profile_design.py` : bleu `#2563EB`, texte marine `#172554`, texte secondaire `#475569`, surfaces très claires `#F4F8FF` et bordures bleutées. La typographie, les proportions, les sections et le contenu restent identiques.

Les surfaces de navigation, l’accueil, les projets, les compétences, le parcours, le contact et les dossiers sont adaptés. Les dessins techniques avec traits blancs conservent un fond sombre pour rester lisibles ; les images et captures ne sont pas recolorées. Les monogrammes et les deux pictogrammes de contact sont rendus plus foncés sur fond clair.

## Interaction et organisation

- `theme.js` : état local de la page et synchronisation du bouton FR/EN et de la couleur de l’interface du navigateur.
- `theme.css` : règles du bouton et palette claire strictement limitée à `html[data-theme="light"]`.
- `assets/i18n/en.js` : quatre nouveaux libellés de thème, soit 325 traductions au total.
- `tests/theme-checks.cjs` : vérifications de la combinaison des thèmes et langues.

Chaque chargement commence en sombre, y compris si le système préfère un thème clair ou si le visiteur a utilisé le clair précédemment. Le clair exige donc un clic à chaque nouvelle ouverture. Aucune préférence de thème n’est stockée ; la mémorisation de la langue reste indépendante. Sans JavaScript, le bouton est masqué et le thème original reste utilisable.

Changer de thème ne reconstruit pas le HTML : saisies, filtre actif, liens et images sont conservés. Changer de langue conserve le thème actif et traduit l’action du bouton. Le retour au sombre retire l’attribut de thème et rétablit les règles originales.

## Aperçu LinkedIn

Le nouveau cadre resserré mesure 840 × 552 ; le profil natif occupe 94,2 % de la largeur, contre 82,4 % dans le cadre précédent. Il est donc environ 14 % plus grand à largeur de carte identique, sans agrandissement des pixels source. Les détails de provenance restent dans [LINKEDIN_SHOWCASE.md](LINKEDIN_SHOWCASE.md).

## Validation du 14 décembre 2026

- 24 tests Python réussis, incluant le contenu, le formulaire original, les traductions et la conservation des pixels du nouveau cadre.
- 71 contrôles Chrome/Playwright réussis : deux thèmes × deux langues × sept largeurs (1920, 1440, 1280, 1024, 768, 390 et 320 px).
- Contrôle explicite du sombre par défaut même avec une préférence système claire, activation au clic, retour au sombre et réinitialisation au rechargement.
- État sélectionné, intitulé traduit, action au clavier, couleur du navigateur, formulaire et filtre conservés.
- Dossier MachineGuard ouvert en clair ; destinations, sources des images et action du formulaire inchangées.
- Quatre scans axe-core, sombre/clair × desktop/mobile : aucune violation détectée après correction des contrastes spécifiques au clair. Ces scans ne certifient pas l’accessibilité complète.
- Captures inspectées : accueil desktop et mobile, galerie, compétences, parcours et contact. Les captures de QA sont temporaires et supprimées après inspection.

```powershell
python -B -m unittest discover -s tests -v
node --check theme.js
node tests/theme-checks.cjs <module-playwright-existant> outputs/theme-qa
```

Le test navigateur nécessite Chrome, Playwright et axe-core déjà disponibles ; il ne les installe pas et n’envoie aucun formulaire. Aucun réentraînement, backend, changement de thème du profil GitHub ou modification des projets liés n’est effectué. Safari/Firefox et lecteur d’écran ne sont pas revendiqués comme vérifiés.

## Bloc de disponibilité sous le formulaire

Le bloc `.availability-note` présente la disponibilité pour un stage PFA de deux mois en IA/Data Science, les domaines Machine Learning / Computer Vision / Data Science, et une petite signature SS. Il suit la fermeture du formulaire : les champs, l’action FormSubmit et la validation existante restent inchangés. Les accents sont verts dans la présentation originale, bleus dans le thème clair ; les libellés et le nom accessible du groupe de domaines sont traduits.

Validation ciblée : 35 contrôles navigateur réussis (FR/EN, sombre/clair, 1440/768/390/320 px), quatre scans axe-core de la section formulaire sans violation détectée, saisie conservée et aucun envoi. Les 24 tests Python de préservation et de traduction passent. Les captures desktop/mobile ont été inspectées puis supprimées.

Les textes du bloc ont été agrandis : titre fluide de 16 à 18 px, description et nom de 16 px, rôle de 14 px et domaines de 12 px. Le monogramme mesure 44 px ; les espacements verticaux sont ajustés pour mieux utiliser le bas du panneau. La durée de deux mois et la mention PFA figurent dans les deux langues.


## Schéma de la démarche industrielle

Sous la signature, une liste ordonnée présente cinq étapes, des données de capteurs et images au prototype Streamlit. Le tracé utilise les couleurs sauge du thème original et les bleus du thème clair. Les titres, descriptions et actions de pause sont traduits par le dictionnaire FR/EN existant.

Le schéma suit la largeur du panneau avec une container query. Il est horizontal à partir de 512 px disponibles et vertical sur les panneaux étroits. Le signal lumineux avance sur les connexions en huit secondes, avec un bouton de pause accessible au clavier. La préférence de réduction des mouvements désactive le signal et masque ce bouton. Le signal est également mis en pause hors écran et dans un onglet en arrière-plan. Le schéma reste lisible en français lorsque JavaScript est désactivé.

Le contrôle navigateur réutilisable `tests/workflow-checks.js` couvre ces comportements, les deux thèmes, FR/EN et les largeurs 1440, 1024, 768, 390 et 320 px. Il se charge comme les autres contrôles fonctionnels du dépôt, dans une page Playwright déjà ouverte sur le portfolio. Le formulaire reste extérieur au schéma.

Les cadres des icônes du schéma mesurent 52 px, avec des dessins de 28 px, des titres de 16 px et des descriptions de 14 px. Le panneau, le bloc de disponibilité et le schéma partagent une disposition flex pour placer les étapes au bas de la zone disponible sur ordinateur, en conservant la marge intérieure du panneau. Les coordonnées du tracé et du signal suivent les dimensions des icônes.

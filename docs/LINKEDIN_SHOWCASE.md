# Aperçu LinkedIn — 14 décembre 2026

## Intégration

La ligne LinkedIn de la section Contact devient un aperçu cliquable de taille moyenne, près de l’e-mail, du téléphone, de GitHub et de Kaggle. Le lien conserve sa destination `https://www.linkedin.com/in/saad-sahraoui/` et ouvre un nouvel onglet avec `noopener noreferrer`.

Le composant mesure au maximum 384 px de large et se réduit à l’espace disponible sur mobile. Un cadre de navigateur sombre, une bordure sauge et une flèche citron reprennent la palette du site. La légende et le nom accessible sont traduits en anglais ; les pixels de la capture restent identiques dans les deux langues.

## Capture et dimensions réelles

La page publique redirigeait le navigateur isolé vers la connexion. La capture a donc été réalisée dans la session Chrome connectée du propriétaire, sans modifier son profil ni exporter ses cookies.

- Capture du viewport : **3840 × 2160 pixels**, viewport CSS identique et DPR mesuré à environ 1.
- Recadrage public conservé : **791 × 487 pixels**, bannière, portrait, présentation et commandes du profil.
- Mockup : **960 × 640 pixels**. Il ne constitue pas une image de profil détaillée en 4K : c’est une composition du recadrage natif issu du viewport 4K.
- Aucun agrandissement, redessin génératif, changement de texte ou retouche des pixels de l’interface.
- La capture complète contenant aussi des statistiques privées n’est ni publiée ni conservée. Elle a été supprimée après extraction du seul en-tête. Les réglages temporaires du viewport ont été réinitialisés et l’onglet temporaire fermé.

Le manifeste `screenshots/linkedin-2026-12-14/capture-manifest.json` conserve les dimensions, le rectangle de recadrage et les empreintes SHA-256. Le PNG public reste dans le même dossier ; le PNG encadré, sa version WebP de 61 Ko environ et les paramètres de finition sont dans `mockups/linkedin-2026-12-14/`.

## Finition reproductible

Le helper local `scripts/showcase/frame.py` vérifie l’empreinte source et la conservation des pixels intérieurs. Le facteur d’échelle utilisé est exactement 1.

```powershell
python -B scripts/showcase/frame.py screenshots/linkedin-2026-12-14/linkedin-profile-header.png mockups/linkedin-2026-12-14/linkedin-profile.png --size 960 640 --style dark
```

Le helper refuse d’écraser une sortie existante : utiliser un nouveau dossier daté pour une future capture. Le profil affiché est une image statique datée ; le clic ouvre toujours le profil LinkedIn actuel. Il n’y a ni iframe LinkedIn, ni script de suivi tiers, ni chargement de la page LinkedIn avant le clic.

## Validation

- Source réelle et mockup inspectés, y compris un aperçu à 360 px de large.
- Capture du composant dans le portfolio vérifiée sur ordinateur et mobile.
- 24 tests Python réussis : contenu préservé, traductions, fichiers, provenance et lien réel.
- 71 contrôles Chrome/Playwright réussis : FR/EN sur sept largeurs de 320 à 1920 px, aperçu décodé, largeur bornée, destination et traduction correctes, interactions existantes conservées.
- Quatre scans axe-core FR/EN × desktop/mobile sans violation détectée ; ce n’est pas une certification d’accessibilité.
- Aucun formulaire envoyé. Captures de QA et aperçu de contrôle temporaires supprimés ; seules les ressources publiques nécessaires sont versionnées.

Le formulaire, les images des projets, les CV et les autres destinations sont conservés. Les nouveaux fichiers sont servis localement, avec chargement différé et dimensions réservées pour éviter un saut de mise en page.

## Cadre resserré

La version active utilise désormais `linkedin-profile-tight.png` et sa variante WebP. Le cadre original 960 × 640 est recadré à **840 × 552**, sans rééchantillonnage. La capture native de 791 px occupe ainsi **94,2 %** de la largeur, contre 82,4 % auparavant : elle paraît environ 14 % plus grande à largeur de carte identique. La taille maximale de la carte reste 384 px.

`linkedin-profile-tight.json` conserve le rectangle de recadrage, les empreintes et la vérification des pixels intérieurs. Le cadre original est conservé pour la traçabilité ; aucune partie du profil n’est retirée par ce resserrement.


## Aperçu GitHub assorti — 27 décembre 2026

La section Contact affiche désormais le profil GitHub au-dessus du profil LinkedIn. Les deux liens utilisent les styles partagés `.profile-preview`, la même largeur maximale de 384 px, le rapport 840 × 552 et une légende de même hauteur. Le lien GitHub ouvre `https://github.com/saadshr` dans un nouvel onglet. Les légendes, noms accessibles et textes alternatifs suivent FR/EN et les deux thèmes.

La capture GitHub provient du profil public, dans un contexte Chrome isolé. Le viewport CSS de 1920 × 1080 avec DPR 2 produit un PNG natif de 3840 × 2160. La source complète et son recadrage géométrique sont conservés dans `screenshots/github-2026-12-27/`, avec leur manifeste et les empreintes SHA-256. Le mockup sombre mesure 1680 × 1104, soit deux fois les dimensions du cadre LinkedIn actif. Le helper existant réduit le recadrage avec un facteur de 0,642 environ et vérifie les pixels intérieurs. La variante WebP servie en priorité pèse environ 128 Kio. Le clic conduit toujours au profil actuel, tandis que l’aperçu est une capture datée.

Pour une nouvelle capture, choisir de nouveaux dossiers et fournir le chemin du module Playwright déjà installé.

```powershell
node scripts/capture_github_profile.cjs <chemin-du-module-playwright> screenshots/<nouvelle-capture>
python -B scripts/build_github_preview.py screenshots/<nouvelle-capture> mockups/<nouvelle-capture>
```

Validation de cet ajout effectuée avec 29 tests Python et 49 contrôles Chrome/Playwright. Le navigateur vérifie les deux thèmes × FR/EN aux largeurs 1440, 768, 390 et 320 px, l’égalité des dimensions des cartes, les traductions, le focus au clavier, quatre scans axe ciblés et l’ouverture réelle de GitHub. Les saisies du formulaire sont conservées lors des changements de langue et de thème. Les captures temporaires de contrôle sont supprimées après inspection.

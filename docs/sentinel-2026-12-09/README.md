# Sentinel — nouveaux visuels du portfolio

9 décembre 2026. Travail sur `main`, indépendant du dépôt Fraud Detection.

La carte Smart Fraud Detection affiche le mockup de la vue générale. Le dossier
montre une seconde vue complémentaire : les performances du modèle. Les deux
emplacements utilisent un `<picture>` WebP avec PNG de repli ; le clic ouvre le
PNG complet. La description, les technologies et le lien GitHub du projet sont
inchangés. MachineGuard et le reste du portfolio sont conservés.

## Sources et cadres

- Originaux et manifeste : `screenshots/showcase-sentinel-2026-12-09/`.
- Cadres, JSON et aperçus : `mockups/showcase-sentinel-2026-12-09/`.
- Sources réelles 3840 × 2160 ; viewport 1920 × 1080 ; DPR mesuré 2.
- Cadres 4480 × 2520 ; contenu à l’échelle 1 ; pixels intérieurs conservés.
- WebP 1920 × 1080 : 86 360 et 85 840 octets.
- Les aperçus Fraud Detection et SaadRent partagent un cadre horizontal 16:9
  de même taille, aligné sur desktop. Sentinel est affiché intégralement, sans
  déformation ni marges ajoutées. L’aperçu SaadRent est recadré en haut de page
  pour remplir le cadre. Le clic et le dossier conservent son image complète.
  Un agrandissement de 13 % de l’aperçu Sentinel réduit le cadre extérieur du
  mockup ; la capture 3840 × 2160 reste intégralement dans la zone visible.

Le workflow installé high-resolution-showcase et les helpers existants ont été
réutilisés. Aucun module, navigateur ou service d’images n’a été installé. Les
sources, manifestes et cadres sont identiques à ceux du dépôt Fraud Detection.
Les anciens assets sont conservés, mais ne sont plus référencés à ces deux
emplacements. Le cadre ne reconstruit, n’accentue et n’agrandit pas l’interface.

## Contrôles exécutés

- 16 tests Python : contenu, ressources, fichiers d’origine, provenance 4K,
  contrôle réel des pixels et budget WebP.
- 126 assertions médias et dossiers à six tailles, de 320 à 1440 px.
- 388 assertions fonctionnelles : navigation, filtres, dossiers, liens, focus,
  ressources et validation du formulaire sans envoi.
- Contrôles ciblés à 1440, 390 et 320 px : chargement des nouvelles images,
  cadres Sentinel/SaadRent de même taille, alignement desktop, WebP, ouverture
  du PNG complet et retour du focus.
- L’assertion de largeur compare désormais chaque image à `.case-preview`,
  plutôt qu’à toute la carte, pour respecter la carte MachineGuard existante à
  deux colonnes. La hauteur minimale lisible reste contrôlée.

Les preuves sont dans `browser-results.json`. Les captures de QA temporaires ne
sont pas publiées. Aucun formulaire n’a été soumis ; aucune livraison d’e-mail
n’est revendiquée.

```powershell
python -m unittest discover -s tests -v
python -m http.server 8761 --bind 127.0.0.1
# Playwright et navigateur existants, chemins fournis explicitement :
node scripts/verify_sentinel.cjs $NodeModules $BrowserExe http://127.0.0.1:8761 docs/sentinel-2026-12-09/browser-results.json $TemporaryEvidence
```

Les captures montrent un viewport, pas toute la page. Le second visuel présente
les métriques, les courbes et le début de la matrice ; le rapport détaillé se
consulte dans l’application. Les vues générales présentent le produit ; les
liens PNG permettent d’examiner les détails.

# Visuels GLCM — Scientific Research Lab

Deux images complémentaires intégrées uniquement au projet GLCM :

- `assets/glcm-research-overview.webp` : vue générale du laboratoire.
- `assets/glcm-research-matrices.webp` : image synthétique et GLCM normalisée.

Sources : captures réelles Playwright à 1920 × 1080, DPR 2, soit 3840 × 2160 pixels natifs. Les masters PNG encadrés mesurent 4480 × 2520, sans agrandir ni retoucher les pixels intérieurs de l’interface. Les WebP sont réduits à 1920 × 1080, qualité 92, pour le web.

Les sources, leurs SHA-256 et les preuves de conservation des pixels sont conservées dans le [dépôt GLCM](https://github.com/saadshr/glcm-texture-classification/tree/main/docs/mockups/10_research_lab). La génération utilise le workflow personnel `high-resolution-showcase` déjà installé. Les huit captures complètes du viewport et leur manifeste sont dans `docs/screenshots/10_research_lab/` du même dépôt.

La miniature de la rubrique Tous les projets utilise une illustration SVG générique : texture, flèche et matrice de cooccurrence. Le balayage animé réutilise le mécanisme commun aux autres projets, avec pause manuelle, suspension hors écran et respect de la préférence de réduction des animations. Les captures réelles restent dans les dossiers détaillés et dans la carte principale. Aucun autre projet ni fichier image existant n’est remplacé.

Vérifications : 19 tests `python -m unittest discover -s tests`, syntaxe JavaScript, contrôle Playwright aux largeurs 1440 et 390 pixels : deux images chargées, proportions 16:9, aucun débordement du modal, fermeture par Échap et autre dossier MachineGuard toujours fonctionnel. Le scénario réutilisable est `tests/glcm-showcase-checks.js`, à exécuter dans un contexte Playwright neuf sur le portfolio servi localement.

Les résultats affichés proviennent des rapports historiques ; aucune expérience scientifique n’a été relancée pour ces visuels.

## Projet principal

GLCM est également le sixième projet de la section Études de cas, immédiatement après MachineGuard AI. Sur ordinateur, ces deux cartes forment la troisième ligne de la grille à deux colonnes, avec le même format que les quatre premières. Sur mobile, elles s’empilent. Le dossier principal réutilise le visuel des matrices, le lecteur modal et les liens GitHub, rapport et présentation existants, sans copie supplémentaire des images. La rubrique des neuf projets reste disponible.

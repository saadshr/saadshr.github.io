# Ajustement des tailles et clarification des actions

6 décembre 2026 — correction de la version `1e5cb42` sur `feat/engineering-dossier`.

Les titres et illustrations étaient dimensionnés trop largement, surtout dans une fenêtre d’ordinateur portable. La largeur du contenu est désormais plafonnée à 82rem, le nom à 128px et le portrait est réduit. Les titres de sections, de projets, du contact et de la frise sont plafonnés ; un réglage spécifique aux fenêtres basses complète les adaptations responsive. Le corps du texte reste lisible, sans appliquer de zoom CSS global.

Les deux flèches redondantes au-dessus des dossiers sont supprimées. Les actions BI et SaadRent affichent « Voir le dossier » ; les compétences affichent « Domaines & projets associés ». Les libellés restent visibles indépendamment du chargement d’une icône. Les masques SVG simples sont intégrés au CSS sous forme de données locales : ils ne dépendent plus d’un chargement de masque externe depuis une page ouverte en `file://`.

Validation :

- Sept tests de préservation réussis, sans modification du contrat initial, des onze projets, des ressources ou du formulaire.
- 297 assertions de la suite Playwright réussies en un lot sur six formats : 1440×900, 1280×800, 1024×768, 768×1024, 390×844 et 320×700 ; aucune erreur console/runtime ou requête échouée. Aucun formulaire envoyé.
- Nouvelles assertions : libellés visibles des dossiers et accueil contenu dans la hauteur des fenêtres de bureau testées.
- Contrôles supplémentaires en ouverture directe `file://` : 1918×960, 1440×900, 1280×640, 1024×768, 768×1024, 390×844 et 320×700. Aucun débordement horizontal ; ouverture BI/SaadRent et disclosure des compétences au clavier vérifiées à chaque taille. À 1280×640, l’accueil se termine vers 523px, navigation comprise.
- Syntaxe JavaScript et contrôles d’espaces Git valides. Captures de revue isolées dans `outputs/portfolio-sizing-fix-2026-12-06/`, notamment accueil, projets et compétences ; inspection visuelle des rendus réels.

L’inspection CSSOM d’une feuille locale est restreinte par le navigateur ; le contrôle `file://` utilise donc le style calculé et les interactions réelles. La couverture est celle du Chromium disponible, sans certification multi-navigateurs ni test de livraison FormSubmit. Cette étape reste locale, sans push, fusion ni publication.

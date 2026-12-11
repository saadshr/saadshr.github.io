# Audit du portfolio — 11 décembre 2026

## Conclusion

Le portfolio conserve une identité cohérente : fond sombre, ivoire, sauge et accent citron, typographie expressive, dossiers techniques et captures réelles. Les parcours testés fonctionnent. Les corrections portent sur la fiabilité et la présence des logos, leur alignement, et deux contrastes. Aucun redesign ni changement des textes, projets, CV ou du fonctionnement du formulaire n’a été effectué.

La réserve principale reste la densité verticale : l’accueil avec le portrait récemment agrandi dépasse la hauteur disponible sur certains écrans. Le défilement reste utilisable, sans débordement horizontal. Cette composition validée par le propriétaire a été conservée.

## Périmètre et méthode

- Dépôt `saadshr/saadshr.github.io`, branche `main`, référence initiale `fca93b5`.
- HTML statique, CSS et JavaScript natif ; aucun React, Tailwind, serveur applicatif ou build npm.
- Inspection du code, des ressources et de la version déployée, puis contrôle de la version locale corrigée avec Chrome via Playwright déjà installé. Aucune dépendance installée.
- Référentiels : `frontend-design-intelligence` et `frontend-integration-quality`.
- Affichages : 1440×900, 1280×800, 1024×768, 768×1024, 390×844, 320×700 ; navigation des domaines de l’accueil également vérifiée à 1920 px.

## Analyse visuelle et UX

**Identité et accueil.** Le portrait encadré et les liens vers les trois domaines rendent le profil identifiable. La hiérarchie nom / spécialité / actions est claire. Les deux actions CV distinguent consultation et téléchargement. La hauteur de l’ensemble impose toutefois un défilement, surtout sur mobile ; éviter d’ajouter davantage de décor ou de boutons dans cette zone.

**Typographie et couleurs.** Les grandes tailles servent les titres ; les petits libellés techniques utilisent une hiérarchie plus discrète. Les polices sont locales. Deux contrastes insuffisants ont été corrigés dans la palette existante : légende de la carte BI et année du parcours. Les contours et séparateurs structurent les sections sans empilement de surfaces vitrées.

**Projets.** Les six projets principaux donnent accès à des dossiers dans une boîte de dialogue. Les neuf entrées d’archive disposent de filtres et de descriptions dépliables. Les captures et schémas apportent une preuve concrète ; la répétition des cartes sert ici la comparaison. La galerie reste dense : préférer à l’avenir des descriptions synthétiques et des captures légendées plutôt que de multiplier les badges.

**Compétences, formation et stage.** Le regroupement par domaine facilite la lecture. Les logos accompagnent les noms, sans remplacer les textes. La chronologie et la certification sont lisibles ; les sections longues de parcours demandent du défilement. Leur contenu technique a été conservé.

**Navigation, mobile et interactions.** Aucun débordement horizontal du document ou de la navigation sur les six formats. Menu mobile utilisable avec Entrée et Échap, retour du focus vérifié. Les liens des domaines de l’accueil ouvrent le bon dossier au clavier ; le mode de réduction des mouvements a été contrôlé. Le défilement vertical n’est pas considéré à lui seul comme une erreur responsive.

## Corrections apportées

1. Suppression des dépendances réseau des images de logos : Power BI, C, LaTeX et badge DataCamp sont désormais servis localement. La requête HTTP automatisée vers Wikimedia Power BI renvoyait 403, alors que Chrome décodait bien les huit images externes de la version publiée avant correction : il s’agissait d’une dépendance fragile, pas d’une panne visuelle systématique démontrée.
2. Complément des logos dans les listes des dossiers, de l’archive et du stage : notamment Laravel, PHP, MySQL, FastAPI, Keras, PowerShell, scikit-image et XGBoost, avec réutilisation des logos existants pour Python, pandas, NumPy, OpenCV, scikit-learn et Streamlit.
3. Logos scikit-image et XGBoost récupérés auprès des projets officiels. Les douze nouveaux fichiers sont référencés dans [`sources-2026-12-11.json`](../../assets/tech/sources-2026-12-11.json), avec origine et SHA-256. Les marques restent la propriété de leurs titulaires.
4. Alignement des icônes avec les libellés du stage ; conservation du format horizontal du mot-symbole XGBoost. Les concepts ou protocoles sans logo propre restent textuels : DAX, JWT, TCP/FTP, etc.
5. Assombrissement discret des deux textes ayant un contraste insuffisant. Actualisation des versions des feuilles CSS pour leur rechargement.

## Résultats vérifiés

- **19 tests Python : réussis.** Contrat de contenu, ressources et génération de mockups existante.
- **42 contrôles navigateur : réussis**, aucune erreur JavaScript ni requête locale échouée observée ; 139 éléments image décodés, y compris les médias différés des dossiers.
- Six dossiers principaux, neuf descriptions d’archive, cinq filtres, menu mobile, navigation clavier et focus vérifiés.
- Consultation du PDF : réponse 200 et type PDF. Téléchargement réel : nom attendu, téléchargement terminé puis fichier de test supprimé.
- Formulaire : champs obligatoires et format e-mail contrôlés avec données fictives, sans envoi.
- axe-core : **0 violation détectée**, 28 règles satisfaites, 2 contrôles nécessitant une revue dans l’état scanné. Cela ne constitue pas une certification WCAG du site entier.
- Liens externes : **20 réponses 200 sur 21**. LinkedIn renvoie 999 au client automatisé ; cette restriction ne prouve pas que le profil est cassé. Résultats dans [`links.json`](links.json).
- Observation de performance locale, sans limitation réseau : voir les durées exactes dans [`browser-audit.json`](browser-audit.json). Ces mesures ne représentent ni les Core Web Vitals réels ni une mesure mobile en réseau lent.

### Vérification distincte : ancien test de hauteur de l’accueil

`tests/cv-checks.js` contient encore une exigence selon laquelle tout l’accueil doit tenir dans le premier écran à 1440 px. Elle échoue avec le portrait agrandi : résultat conservé sous `legacyCvFailure`. Le test existant n’a pas été affaibli. Les deux contrôles réels du PDF sont exécutés séparément et passent. Une future réduction de hauteur devra être une décision de mise en page, pas une correction du lien CV.

## Preuves et reproduction

- [Accueil desktop](hero-1440.png)
- [Accueil mobile](hero-390.png)
- [Compétences et chronologie](skills-1440.png)
- [Résultats navigateur détaillés](browser-audit.json)

Ces trois PNG sont des preuves versionnées dans ce dossier, pas des caches temporaires. Leur volume total est inférieur à 1 Mo.

```powershell
python -B -m unittest discover -s tests -v
node --check scripts/audit_portfolio.cjs
node scripts/audit_portfolio.cjs <chemin-vers-un-module-playwright-existant> docs/audit-2026-12-11
```

Le script utilise Chrome installé, démarre un serveur local en lecture seule et ferme navigateur et serveur en fin de contrôle. Le scan axe-core utilise uniquement un module déjà disponible ; son absence est signalée. Aucun formulaire n’est soumis.

## Limites et suite recommandée

L’audit ne valide pas la livraison FormSubmit, les applications hébergées dans les autres dépôts, Safari/Firefox, ni l’expérience avec un lecteur d’écran. Les vérifications automatisées d’accessibilité couvrent un état du document, pas toutes les combinaisons de dialogues et de défilement. La redirection `parcours.html` vers la section intégrée est intentionnelle.

Priorités futures : décider si l’accueil doit tenir sur un écran desktop ; tester les sections longues sur de vrais appareils ; compléter la revue au lecteur d’écran et mesurer les performances déployées en réseau limité. Ces améliorations n’impliquent pas de refaire le design actuel.

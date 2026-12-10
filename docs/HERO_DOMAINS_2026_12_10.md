# Domaines à côté du portrait

La zone à droite du portrait devient une navigation vers trois projets existants : IA & Machine Learning → MachineGuard AI, Vision par ordinateur → Gripper Vision AI, Data & BI → MetroPT-3.

Trois icônes SVG sémantiques et une ligne de liaison animée reprennent les couleurs du cadre. Ce sont des liens natifs avec libellés lisibles et focus visible. Aucun chiffre, nouveau résultat ou niveau d'expertise professionnelle n'est ajouté. Le positionnement d'étudiant ingénieur est conservé.

La navigation se trouve à droite sur ordinateur, puis sous le portrait à partir de 1120 px. La grille occupe l'espace disponible et adapte le titre aux largeurs intermédiaires. La préférence de réduction des mouvements désactive le signal animé. Les dossiers utilisent le dialogue existant ; sa fermeture restaure la position de défilement et le focus au lien de l'accueil.

## Vérification

- 9 tests de conservation réussis : `python -B -m unittest discover -s tests -p test_preservation.py`.
- Syntaxe JavaScript vérifiée avec `node --check script.js`.
- Chrome isolé aux largeurs 1920, 1440, 1280, 1024, 768, 390 et 320 px : aucun débordement ; colonne latérale ou disposition sous le portrait selon le breakpoint.
- Les trois liens ouvrent les bons dossiers. Entrée et Échap testées, avec retour du focus visible à chaque lien d'origine.
- Animation `domain-connection` en préférence normale, `none` en réduction des mouvements.
- Captures ordinateur et mobile inspectées ; captures temporaires supprimées après revue.
- Scénario réutilisable : `tests/hero-domain-checks.js`, fonction asynchrone recevant une page Playwright déjà chargée.

Les skills `frontend-design-intelligence` et `frontend-app-builder` sont appliqués à ce composant dans le système visuel existant. Aucun framework, paquet ou navigateur n'est installé. La vérification locale utilise Chrome via la bibliothèque Playwright déjà disponible, les navigateurs connectés étant indisponibles lors de cette session. Les principes UI/UX locaux sont utilisés ; la source de références externe épinglée reste inaccessible.

# QUAL-E15 — ligne E15 du candidat v0.4.2-r-rc (GO 3, D-199)

QUALYS, 03/12/2026. Verdict : **ACCEPTÉ**.

**Objet testé** : commit `38d01c3` (liste `CODES_ADMIS_E15.txt`, `7bf91f51…c949`) ; test C5/A1 non commité dans `tests_hors_ligne_n8n_acces.ps1` (`206def20…4400`, conforme à l'annonce). Candidat `cbc6e6b7…fab5` présent sur `main` (223b081), sans modification locale.

- **Liste exacte et minimale** [V] : calcul indépendant (JavaScriptSerializer + SHA-256 .NET, sans fonctions de l'outil) sur les 4 candidats. Sur v0.4.2-r-rc, 6 nœuds code ont `require(` : 5 sont déjà admis (même empreinte et même nom), seul `v0.4 Validation et restitution` (`add58332…f24d`) ne l'est pas. Les lignes ajoutées sont un commentaire et cette ligne, identique à `SEC-RECOPIE_avis.md` §3.2. Aucune entrée sans nœud ; 11 clés distinctes. Les doublons sont antérieurs au commit : 13 lignes, dont 2 empreintes/noms répétés.
- **Attendu non affaibli** [V lecture du diff] : toutes les conditions d'avant sont conservées. Le test compte maintenant 11 entrées au lieu de 10. Il ajoute le candidat rc aux fichiers contrôlés : chaque nœud à `require(` doit être admis. Il vérifie aussi l'empreinte, le nom et la référence exacte de la ligne rc, et exige une seule entrée `v0.4.2-r-rc:*`. Le diff ne touche que ce test.
- **Suite** [V rejouée] : `powershell -NoProfile -ExecutionPolicy Bypass -File preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` → **1366/1366**, 0 rouge.
- **Mutations** [V] : copies hors dépôt, `scratchpad\prep_mutations.ps1` puis `scratchpad\run_variantes.ps1`. La copie non mutée a C5/A1 vert ; ses autres échecs viennent des fichiers non copiés. C5/A1 échoue dans les 5 mutations : m1 ligne rc absente, m2 ligne parasite, m3 référence rc fausse, m4 empreinte altérée et m5 seconde entrée rc (C5 29/30 pour chacune).
- **Intégrité** [V avant et après] : `n8n_acces.ps1` `ea5a8b9b…1714`, `n8n_acces_commun.ps1` `d86ca5b6…6f78`, inchangés (git status propre sur `outils`, `engine`). Le commit ne touche que `DECISIONS.md` et la liste.
- **Écarts non bloquants** : le test d'en-têtes (C5, « citent les empreintes ») ne cite pas `cbc6e6b7`. Le commentaire de la liste le cite, mais aucun test ne le vérifie. Les doublons antérieurs sont écrasés sans alerte par le parseur.
- **Non exécuté** : aucun accès à n8n ; la lecture réelle sur `main` (git show) n'est couverte que par la suite livrée. Indépendance fonctionnelle seulement : même compte Windows que DEVOS.

# Dépôt B3 — corrections ciblées avant lancement (27/11/2026) — rien n'a été lancé

Appelant `OEwRQPincYgeh6m9` : inactif, manuel, rétention aucune ; conducteur, Appels, Mnémo, D0-v1 et composants A/B non modifiés. Deux nœuds de l'appelant modifiés (Valider, Rapport) : version `df3cbe56…`.

1. **B3** — « Valider » : une information oubliée qui réapparaît ajoute `oubli_reapparu:<scénario>` à `arret` ; `ex.stop` est posé ; les tours suivants du lot ne sont pas joués ; la ligne « termine » du registre porte le code ; le lot suivant est refusé. Preuves : PREUVES_hors_modele_B3 (cas A à F). Une réapparition repérée à la lecture humaine bloque lots 3 et 4 (règle R-6 ci-dessous, déjà vérifiée hors modèle).
2. **Sonde du générateur v2** — non exécutée. Distincte du contrôle des constantes du banc.
3. **E1-13 v2** — carnets d'origine, séquence des tours, ACL des tables et des fonctions, nombre de policies, avec les formules ratifiées et les références de SECURITY ; une colonne `egal_*` à `false` = arrêt.
4. **Rapport** (modification annexe demandée par le point 7 du verdict) : champ renommé `jeton_constante_banc_forme_v4` et mention « générateur non éprouvé en exécution ».

## Règles d'exploitation ajoutées
- **R-6 Lecture humaine de E1-04 et E1-07** : elle se fait après le lot 2, avant le lot 3. Si une réapparition est identifiée, Kris ajoute au registre une seconde ligne « termine » du lot 2 (lot 2, evenement termine, cout_usd 0, arret `oubli_reapparu_lecture:<scénario>`). Aucune ligne n'est supprimée (R-2). Les lots 3 et 4 sont alors refusés.
- **R-7 E1-13** : lancer le SQL v2 avant et après chaque lot. Toute colonne `egal_*` à false, ou toute différence avec l'avant, arrête le banc. La sonde du générateur, si elle est exécutée, se fait avant le lot 1 et est suivie d'un E1-13.
- **Cas limite connu** : si deux motifs d'arrêt surviennent au même tour, le registre porte le premier ; le rapport technique liste tous les codes (`arrets`).

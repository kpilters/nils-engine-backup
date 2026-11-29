# NOTE DE DÉPÔT — M2_01 fixtures SYNTH-E1 — fichier d'exécution (CORE, 2026-11-27)

Statut : PRÊT, NON EXÉCUTÉ. En attente de la confirmation écrite de SECURITY sur le diff.

## Fichier
- Source figée : M2_01_fixtures_SYNTH-E1_PROPOSITION_NON_EXECUTEE.sql
  SHA-256 03bd67c6894f9201bf587054d03a4f89d25b26c20d15cc0eec8ef420b23bdd48 — 15 565 octets
- Exécution : M2_01_fixtures_SYNTH-E1_EXECUTION_v_test_false.sql
  SHA-256 b68dd07c6e24e6d9edba5a1aedcc861dde9d56e371b91bc678865a8b0fb57406 — 15 566 octets (attendu : 15 566 ✔)
- UTF-8 valide, 0 CR, saut de ligne final conservé.

## Diff (1 ligne)
9c9
<  v_test boolean := true;
---
>  v_test boolean := false;

## Exclusion des fixtures (constat CORE, lecture seule)
- Identifiants sans ambiguïté : membres SYNTH-E1-A / SYNTH-E1-B ; sessions s-e1-* ; tours 9100001–9100018 ; fiches e1a1…/e1b1….
- pg_cron : aucune tâche planifiée (cron.job vide).
- n8n : aucun workflow dont le nom contient mnemo, carnet ou consolid. La recherche porte sur les noms, non sur le contenu des nœuds : ce n'est pas une preuve d'absence.
- Fonctions SQL lisant nils_orch_tours / carnet_joueur : aucune ne filtre SYNTH ou 9100xxx (attendu : elles ne sont pas appelées par un planificateur en base).
- Conclusion : aucune nuit Mnémo n'est planifiée en base. Garantie opérationnelle = interdiction de lancer une nuit Mnémo sur SYNTH-E1 (consigne de Kris), pas un filtre technique.
- À diffuser aux agents de supervision : exclure membre_id 'SYNTH-E1-%' et tours 9100001–9100099 des statistiques d'usage.
- Réserve ouverte (CORE) : vérifier le contenu des nœuds des workflows n8n actifs (lecture de carnet_joueur / nils_orch_tours) avant la nuit Mnémo E1 ; non requis pour l'installation M2.

## Méthode d'exécution (après confirmation SECURITY et GO déjà donné par Kris)
Bloc de transport ratifié (garde SHA-256 côté PostgreSQL), une requête, une tentative, arrêt sur toute divergence.
Résultat attendu : exécution sans erreur, aucune ligne renvoyée (le bloc DO ne lève plus l'exception TEST_ANNULE quand v_test=false). Toute exception = arrêt. La réussite est établie par le relevé après installation.
Contrôles : 5 carnets, 1 oubli, 1 clé, 9 sessions, 15 tours SYNTH-E1 ; séquence tours = 88 ; M1, R2, R2G, journal, registre, événements, qualifications, attentes inchangés.

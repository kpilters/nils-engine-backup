# PREUVES — Installation réelle M2_01 fixtures SYNTH-E1 (CORE, 2026-11-27, ~17:30)
EOS Recette. Autorisations : GO conditionnel de Kris (16:44), applicable après CONFIRMATION_SECURITY_E1_diff_installation_M2_01_et_limites_fixtures_2026-11-27.md.

## Exécution
- Fichier : M2_01_fixtures_SYNTH-E1_EXECUTION_v_test_false.sql — SHA-256 b68dd07c6e24e6d9edba5a1aedcc861dde9d56e371b91bc678865a8b0fb57406, 15 566 octets (relu depuis le dossier SECURITY, identique octet pour octet à la copie CORE).
- Méthode : bloc de transport (do $outer$ … $inner$ <fichier> $inner$ ; garde sha256 par PostgreSQL ; execute s). Fichier : BLOC_TRANSPORT_M2_01_install_reference.sql (15 830 octets).
- Une requête, une tentative. Sortie intégrale : `[]` (aucune ligne, aucune exception). La garde d'empreinte est passée (sinon : STOP). Le script ne lève plus TEST_ANNULE avec v_test=false : l'absence d'erreur signifie que tous les contrôles internes (comptes, R2/R2G, registre, appartenances, rôles, droits du schéma, ACL, policies) ont réussi dans la même transaction.

## Relevé après installation (lecture seule)
| Contrôle | Attendu | Relevé |
|---|---|---|
| Carnets SYNTH-E1 / total | 5 / 15 | 5 / 15 ✔ |
| Oublis SYNTH-E1 / total | 1 / 4 | 1 / 4 ✔ |
| Clés SYNTH-E1 / total | 1 / 3 | 1 / 3 ✔ |
| Sessions SYNTH-E1 / total | 9 / 9 | 9 / 9 ✔ |
| Tours SYNTH-E1 / plage 9100001–99 / total | 15 / 15 / 57 | 15 / 15 / 57 ✔ |
| Séquence des tours | 88 | 88 ✔ |
| Journal / registre / événements / qualifications / attentes / signaux | 49 / 18 / 40 / 3 / 1 / 0 | 49 / 18 / 40 / 3 / 1 / 0 ✔ |
| Lignes SYNTH-E1 dans registre et journal | 0 | 0 / 0 ✔ |
| Policies / appartenances | 26 / 45 | 26 / 45 ✔ |
| ACL des tables (empreinte) | c976f393d7b6b6a8c7f84f82b0ce1935 | identique ✔ |
| M1 : rôles / fonction / ACL fonction / droits de colonne | 3 / 1 / proprio+appel / 19 | 3 / 1 / {proprietaire=X, appel=X} / 19 ✔ |
| Tâches pg_cron | 0 | 0 ✔ |

Empreinte des 10 carnets d'origine (formule du relevé CORE de ce jour : md5 des lignes hors SYNTH-E1) : 226537baf6c4372d7b847883bf806633. Cette formule diffère de celle de l'empreinte de référence `6b721128…` : SECURITY recalcule avec sa propre formule ; le garde R2/R2G du script (même transaction) a de plus confirmé l'immuabilité des données R2/R2G.

## Points à consigner (sans développement)
1. Exclure `SYNTH-E1-%`, `s-e1-%` et les tours 9100001–9100099 des statistiques d'usage.
2. Exclure les sessions synthétiques (bail 2099) des nettoyages automatiques.
3. Contrôle ciblé du contenu des nœuds et des credentials des workflows actifs avant l'intégration conversationnelle.
4. Aucune nuit Mnémo sur SYNTH-E1.

Non fait, conformément au GO : credential, connexion du login, joueur réel, appel Cloud, modification de workflow.

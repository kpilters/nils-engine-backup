> **COPIE EXPURGÉE** (GR-01 bis, 03/12/2026) : références de projets, identifiant de workflow et identifiants Drive remplacés par des repères. Ce n'est plus le texte original.

# Passation GraphRAG EOS → NILS FACTORY (v1 — 03/12/2026)

Destinataires : ZEUS (direction FACTORY), ATHÉNA (architecture). Demandeur : Kris.
Nature : **transmission de l'existant, en lecture seule**. Aucun développement golfique, aucune conception nouvelle du GraphRAG, aucune modification ni installation sur EOS prod, EOS Recette, FanZone ou n8n.
Sans secret ni donnée personnelle (identifiants de comptes de test retirés, embeddings exclus, aucune donnée joueur). Les corpus B et C de Golf Intelligence ne sont pas concernés.

## Ce qu'il faut savoir en 30 secondes
1. Le « GraphRAG » d'EOS est un graphe de connaissance relationnel (`public.kg_*`, Postgres + pgvector) servi par **une seule fonction** : `kg_consulter(...)`. Ce n'est **pas** une recherche vectorielle : la recherche d'EOS (fiches `referentiel_nils_fiches` + vidéos `match_coach_chunks_hybrid`) est faite dans le nœud n8n « Contenus », et le graphe ne fait que diagnostiquer (symptôme → causes → question → leviers → exercice).
2. **Le graphe est ACTIF et OUVERT à tous les joueurs en production** pour les secteurs `putting` et `petit_jeu` depuis le 19/11/2026 10:51 UTC. Les documents 00, 08 et 14 le disent « débranché » : ils sont périmés sur ce point.
3. État déployé (EOS prod `<REF_EOS_PROD>`, 03/12) : 224 nœuds, 707 liens valides (+3 retirés), 83 exercices, tout en statut `valide`, ontologie v1 inchangée. Aucun essai, usage ni déclaration enregistrés (tables vides) ; 2 757 lignes de journal d'intention « à blanc ».
4. **EOS Recette (`<REF_EOS_RECETTE>`) ne contient aucun graphe** : tables `kg_noeud`, `kg_ontologie`, `kg_reglage` présentes (vides sauf 1 ligne d'ontologie et 1 de réglage), aucune fonction `kg_*`, absence de `nils_reglages`, `conseil_fiches`, `conseil_leviers`, `conseil_passages`, `referentiel_nils_fiches`, `videos`, `video_chunks` (le workflow utilise en réalité `referentiel_nils_fiches`, `videos_chunks_coach`, `videos_metadata` et `match_coach_chunks_hybrid` : non vérifiés dans Recette) (présents : `conseil_secteurs`, `nils_orch_etat`, `nils_comprehension_obs`). C'est la raison pour laquelle la recherche n'y est pas disponible.
5. Une partie des sources SQL n'existe **que** dans l'historique de migrations de la prod (petit jeu, apparier, élite, banc). Elles sont exportées ici sous `sql_deployes_eos/`.

## Contenu du dossier
| Fichier / dossier | Contenu |
|---|---|
| `01_INVENTAIRE_ET_STATUTS.md` | Tout l'existant, étiqueté ACTIF / HISTORIQUE / OBSOLÈTE / NON VALIDÉ, avec emplacements Drive |
| `02_ORDRE_INSTALLATION_ET_DEPENDANCES.md` | Ordre de rejeu, prérequis, rollback |
| `03_FONCTIONS_ET_CONTRATS.md` | Fonctions de recherche/exploitation, entrées-sorties, branchement n8n |
| `04_BANCS_DE_TEST.md` | Bancs existants, ce qu'ils couvrent et ne couvrent pas |
| `05_ECARTS_DOCUMENTE_VS_DEPLOYE.md` | Écarts constatés |
| `06_INTROUVABLES.md` | Éléments non retrouvés, précisément |
| `sql_deployes_eos/migrations/` | 26 migrations exportées de la prod (texte exact des statements) |
| `sql_deployes_eos/fonctions/` | 19 définitions de fonctions `kg_*` (pg_get_functiondef) |
| `graphes_valides_eos/` | Graphe validé en JSON : nœuds, liens, exercices, ontologie, secteurs, réglages (expurgés) |
| `noeuds_n8n_conseil_de_jeu_v0_23_6.json` | Code des 6 nœuds n8n qui appellent le graphe (workflow `<ID_WORKFLOW_CONSEIL_DE_JEU>`) |

## Sources documentaires historiques (non copiées, conformément à « ne pas déplacer »)
Dossier Drive `GraphRAG` : id `<ID_DRIVE_01>` (docs 00 à 24, SQL 01 à 21, JSON `putting_graphe`, sous-dossier `outils` id `<ID_DRIVE_02>`). Les identifiants fichier par fichier sont dans `01_INVENTAIRE_ET_STATUTS.md`.

## Réserves
- Les empreintes md5 de `14_PUTTING_etat_v3_3.md` ne sont pas rejouables : méthode de calcul non documentée. Comparaison faite autrement (voir 05).
- Rien n'a été exécuté en écriture. Les « statuts » ACTIF/HISTORIQUE… sont établis par comparaison documents ↔ base déployée au 03/12/2026.

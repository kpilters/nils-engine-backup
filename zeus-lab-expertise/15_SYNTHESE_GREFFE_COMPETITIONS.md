# 15 — Synthèse de la greffe Compétitions (état au 07/12/2026)

Pour Kris. Lecture seule, rien n'est poussé, déployé ni publié. Détail : `14_AVIS_GREFFE_L1.md`.

## Objectif
Un seul moteur de compétitions : celui de competitions.nils.golf (fonction Supabase `competitions-api`) comprend aussi les phrases Calendrier du compagnon NILS ENGINE, avec repli sur la recherche actuelle.

## Où on en est
| Lot | Contenu | État | Preuve |
|---|---|---|---|
| Base | Déployé v24 = GitHub main (6 fichiers) | Fait | Vérifié par moi (comparaison exacte) |
| L0 | État de départ | Fait | Lu |
| L1 | `comprendre()` extrait de `/v1/recherche` | Fait, branche locale | Diff du bloc identique ligne à ligne ; tests 23/23 ; deno check 0 erreur |
| L2 | Route `POST /v1/interne/comprendre` (en-tête `x-nils-interne`, moteur « 7i », suite, passé, catégorie GP, « autour de moi », mode dégradé couche 1 seule) | Fait, branche locale `feat/l2-route-interne` (8bd1bc8) | Tests relancés ; widget (`/v1/recherche`) inchangé ; fichiers gelés intacts |
| L4 étape 1 (ZEUS) | Candidats hors ligne Calendrier et Conducteur RAC (`MOTEUR_PARTAGE=false`, repli OpenAI, position inerte) | Fait, commit 465a1f7 | 11/11 tests relancés ; 0b0ccef intact ; GUARDIAN déclaré valide |
| L3 | Secret `COMPAGNON_INTERNE_KEY` + déploiement | **Non fait, à vous, après la fin du projet** | Page `deploiement_L3.md` prête |
| L5, L6, L7, L8 | Exclusions SQL ; banc comparatif QUALYS ; bout en bout ; adoption | Non commencés | — |

## Vos décisions déjà prises
- Pas de mise en ligne ni de test réel avant la fin du projet ; le déploiement est votre action.
- « Autour de moi » : position du téléphone si envoyée, sinon une question de ville ; tournures de proximité reconnues dans la route seulement.
- Passé sans dates : 30 derniers jours côté `nils_calendrier`. « Aussi en X » remplace.
- Conducteur RAC modifié en candidat hors ligne (`calendrier_precedent` et purge à l'oubli), sans publication.
- ZEUS : étape 1 hors ligne seulement.

## Ce qui n'est pas prouvé
1. Banc v3 réel avant et après (Jev, LLM, base) : le widget n'est garanti identique que par lecture du code et par un test sur la couche 1.
2. Corpus indépendant (QUALYS) : le banc de 52 phrases est écrit par l'auteur du code.
3. Latence et coût réels : estimations de ZEUS, non mesurées.
4. Compatibilité de `corps_nils` avec `nils_calendrier`, et comportement mobile réel.
5. Le mode dégradé perd un critère si la question précédente exigeait Jev ou le LLM (cible : conserver `calendrier_precedent`).

## Risques à garder en tête
- Le déploiement L3 modifie la fonction qui sert le widget (impact faible, mais réel).
- Dépôt GitHub public temporairement (à repasser en privé) ; `.secrets` hors `.gitignore` ; dossier `backup-prod-nils-golf-2026-11-11` non vérifié.
- Le conducteur RAC (gelé 60c116d2) est modifié en candidat : à publier seulement sur votre GO.

## Prochaines étapes (toutes après décision de Kris)
1. Banc v3 réel avant/après et corpus QUALYS.
2. Revue finale des candidats ZEUS, puis publication sur l'instance de test sur votre GO.
3. L3 : `deno check` (déjà OK), secret, déploiement, vérifications, retour arrière (page prête).

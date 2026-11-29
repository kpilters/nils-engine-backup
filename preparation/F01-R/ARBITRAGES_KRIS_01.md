# Arbitrages demandés à Kris — lot 01 (29/11/2026)

Préparé par ZEUS. Sources : EX-01 (ATHÉNA), ETUDE.md et consultations Q-S1, Q-D1, Q-Q1 (ATLAS-E01), SEC-NE-08, D-042, D-043.
Chaque point indique ce qui en dépend et la recommandation de ZEUS. Réponse attendue : un mot par point (« oui », « non », « A », « plus tard »…).

## Urgent (indépendant de la P4)

| # | Objet | Recommandation de ZEUS | Ce qui en dépend |
|---|---|---|---|
| U1 | **Alerte `club.mes_golfs(text)`** : appelable par `anon`, renvoie les clubs d'une licence [D 25/11, non testé] | GO pour un relevé du catalogue en lecture seule par SECURITY, sans appel de la fonction, ou une vérification par Kris lui-même ; correctif ensuite, après identification des appelants par CORE | Exposition possible en production |
| U2 | **Secrets annoncés dans G:** (7 exports de LEGACY, note « secrets en clair n8n », procédures de credentials) | Vérification par Kris, et rotation si des valeurs sont en clair. Les agents ne les ouvrent pas | Dossier synchronisé, lisible par toutes les sessions |
| U3 | **Poursuite des lectures de G:** sous RC-DP (D-042) | **Oui**. Option : règles Read techniques sur les fichiers à secrets, par un cycle D-011 | F01-R-1b, Q-A1, passe 2 d'ATLAS, vérification de `nils_calendrier` |
| U4 | Données personnelles de `05_SKILLS` (3 emplacements, SEC-NE-08) | Nettoyage par le chantier SKILLS, ajouté à sa demande de passation | — |
| U5 | Transcriptions des sessions d'ATLAS et d'ATHÉNA (elles contiennent les données lues) | Décision de conservation ou de purge par Kris | — |

## Chemin de l'Alpha (P0 → P2)

| # | Objet | Recommandation de ZEUS | Ce qui en dépend |
|---|---|---|---|
| A1 | **Envoi des passations** (`ENVOI_PASSATIONS.md`) | Envoyer aujourd'hui, en commençant par CORE, MEMORY et JEV | Toutes les fiches « prêt » ; GO 2 |
| A2 | Périmètre de l'Alpha (Q-K1) | **Confirmer A1 du plan v3.2** (socle, sans `calendrier`, `recherche`, `merite`, `regles`) | La P4 reste sur B1 |
| A3 | Gel du contrat R4/AIG v2 (`41dc385e…`) : date et trace | Kris indique la date ; ZEUS la consigne | Qualification JEV, R4 et AIG |
| A4 | Écarts E-1 et E-2 au contrat v0.4 gelé | Attendre la proposition de CORE (passation), puis trancher | Qualification de v0.4 ; condition d'arrêt §7 si le contrat devait changer |
| A5 | Import manuel, inactif, du conducteur v0.4.0-cand dans n8n de recette (C-2) | **Pas avant** la passation de CORE et le statut des entrées R3 v1.1 (C-7, JEV) : B9 et A5 de DECISIONS v4 conditionnent l'import | P2 en recette |
| A6 | `INTEGRATION_MNEMO_E1` : copie de référence (A4 de DECISIONS v4) | Remplacer « celle de CORE » par une référence **par sous-dossier** (sources = A, verdicts et dépôts MEMORY = B), à confirmer par CORE et la sécurité du chantier. Manifeste SHA-256 complet produit par Kris, hors Claude | GO 2 (I1) |
| A7 | GO L0′ ; nom du fichier de `profiles\.deleted` (réserve R-1 de MEMORY) | Réponse factuelle de Kris | Fiche MEMORY |

## P4 (vers B1) — peut attendre la passe 2 d'ATLAS

| # | Objet | Recommandation de ZEUS |
|---|---|---|
| P1 | Version de référence de Règles v1.2 : publiée `23aa54fe` ou brouillon `3b42059f` (Q-K2) | Sur avis de CORE |
| P2 | Fournisseur LLM de Règles et du Calendrier en recette (B-6, G5 du plan SKILLS) | Option B (OpenAI de recette dans la compétence) ; requalification complète de Règles (Q-D1, Q-Q1) |
| P3 | Mérite : objectif du mode sans écriture (état tenu par CORE, ou isolement de recette) (Q-D1) | Isolement de recette d'abord, conformément à l'avis BLOQUÉ de SECURITY sur `interroger` |
| P4 | Report de `departs.rechercher` après B1 (Q-K3) | Oui |
| P5 | EOS Recette : option A ou B pour S-1 ; GO-S3 ; correctif H2 ; vérification de H4 ; purge des journaux Mérite (D-043) | Grouper avec la passe 2 ; H4 en premier, car il conditionne toute la P4 |

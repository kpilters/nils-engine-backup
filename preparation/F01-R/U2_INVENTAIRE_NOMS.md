# U2-INV : inventaire par les noms des fichiers susceptibles de contenir des secrets

- **Mission** : U2-INV, GO 0. Délégation de ZEUS à ATHÉNA, 29/11/2026. Version 1.
- **Objet** : donner à Kris les chemins exacts des fichiers à vérifier (D-044, U2).
- **Méthode** : Glob seulement, sur `G:\Mon Drive\NILS SHARED` (S) et `G:\Mon Drive\NILS LEGACY` (L). **Aucun fichier ouvert**, aucun Read ni Grep sur G:. Rien n'a été écrit dans G:.
- **Statut des lignes** : existence établie par Glob [V]. Contenu inconnu [I]. Un nom évocateur ne prouve pas la présence d'un secret, et un nom neutre ne prouve pas son absence.
- **Limites** : Glob est sensible à la casse et ne donne ni taille ni date. Aucune liste n'a été tronquée. L'inventaire ne couvre que les motifs listés ci-dessous.
- **Copies de `INTEGRATION_MNEMO_E1`** : A = `S\01_CORE\INTEGRATION_MNEMO_E1\` (CORE) ; B = `S\06_SECURITY\INTEGRATION_MNEMO_E1\` (SECURITY). Voir EX-01 §3.

## 1. Fichiers de la liste EX-00 §5

| # | Chemin complet | Source | Indice tiré du nom |
|---|---|---|---|
| 1 | `G:\Mon Drive\NILS SHARED\06_SECURITY\PROCEDURE_KRIS_credentials_recette_2026-11-26.md` | EX-00 §5 | Procédure : identifiants de recette |
| 2 | `G:\Mon Drive\NILS SHARED\01_CORE\INTEGRATION_MNEMO_E1\v2\PROCEDURES_INSTALLATION_ET_CREDENTIAL_E1_2026-11-27.md` | EX-00 §5 (copie A) | Procédure : installation et identifiant E1 |
| 3 | `G:\Mon Drive\NILS SHARED\06_SECURITY\INTEGRATION_MNEMO_E1\v2\PROCEDURES_INSTALLATION_ET_CREDENTIAL_E1_2026-11-27.md` | EX-00 §5 (copie B) | Procédure : installation et identifiant E1 |
| 4 | `G:\Mon Drive\NILS SHARED\01_CORE\INTEGRATION_MNEMO_E1\v2\calcul_verificateur_scram_LOCAL.py` | EX-00 §5 (copie A) | Script : calcul de vérificateur SCRAM (mot de passe de base) |
| 5 | `G:\Mon Drive\NILS SHARED\06_SECURITY\INTEGRATION_MNEMO_E1\v2\calcul_verificateur_scram_LOCAL.py` | EX-00 §5 (copie B) | Script : calcul de vérificateur SCRAM |
| 6 | `G:\Mon Drive\NILS SHARED\01_CORE\INTEGRATION_MNEMO_E1\v2\M4\diffs\NOEUDS_et_CREDENTIALS_conducteur_v0.3.2-mem.md` | EX-00 §5 (copie A, sous `diffs\`) | Note : nœuds et identifiants du conducteur |
| 7 | `G:\Mon Drive\NILS SHARED\06_SECURITY\INTEGRATION_MNEMO_E1\v2\M4\NOEUDS_et_CREDENTIALS_conducteur_v0.3.2-mem.md` | EX-00 §5 (copie B, racine de `M4\`) | Note : nœuds et identifiants du conducteur |
| 8 | `G:\Mon Drive\NILS SHARED\06_SECURITY\INTEGRATION_MNEMO_E1\v2\E2_2\C4_C5\NOTE_SECURITY_secrets_en_clair_n8n_28-11.md` | EX-00 §5 (copie B seulement, absent de A) | Note : secrets en clair dans n8n |
| 9 | `G:\Mon Drive\NILS SHARED\03_MEMORY_PROGRESSION\PROCEDURE_secret_W3_mnemo_nuit_2026-11-26.md` | EX-00 §5 | Procédure : secret Mnémo sur W3 |
| 10 | `G:\Mon Drive\NILS SHARED\05_SKILLS\INTEGRATION_CORE_v1\05_DEPENDANCES\CREDENTIALS_ET_DEPENDANCES_v1.md` | EX-00 §5 | Note : identifiants et dépendances |
| 11 | `G:\Mon Drive\NILS LEGACY\02_EXPORTS_JSON\5RztyH8H5o2nXvSs_Agent_v1.9.79_BROUILLON_NON_PUBLIE_26c4315e.json` | EX-00 §5 (`L\02_EXPORTS_JSON\*.json`) | Export n8n : Agent, brouillon (secrets en dur signalés, B6) |
| 12 | `G:\Mon Drive\NILS LEGACY\02_EXPORTS_JSON\5RztyH8H5o2nXvSs_Agent_v1.9.79_PUBLIEE_15c8cb5e.json` | EX-00 §5 | Export n8n : Agent, publié |
| 13 | `G:\Mon Drive\NILS LEGACY\02_EXPORTS_JSON\6cRjaH8zYEQOziU7_Observateur_comprehension_v1.5.4_PROD_e5a429dd.json` | EX-00 §5 | Export n8n : Observateur |
| 14 | `G:\Mon Drive\NILS LEGACY\02_EXPORTS_JSON\ubNscWt0gXpSpF6x_Compagnon_v2.0.3_PROD_075133bc.json` | EX-00 §5 | Export n8n : Compagnon |
| 15 | `G:\Mon Drive\NILS LEGACY\02_EXPORTS_JSON\v2SkjsYXoFsN9aAw_Conseil_de_jeu_v0.23.6_PROD_cebec8a0.json` | EX-00 §5 | Export n8n : Conseil de jeu |
| 16 | `G:\Mon Drive\NILS LEGACY\02_EXPORTS_JSON\PPrM2XhXmlwYd4Qk_Orchestrateur_v2.9.56_PROD_f9eb6d1d.json` | EX-00 §5 | Export n8n : Orchestrateur |
| 17 | `G:\Mon Drive\NILS LEGACY\02_EXPORTS_JSON\23aa54fe_Regles_v1.2_PUBLIEE_RECONSTITUE_23aa54fe.json` | EX-00 §5 | Export n8n : Règles, reconstitué |

## 2. Fichiers nouveaux (absents de EX-00 §5)

| # | Chemin complet | Motif | Indice tiré du nom |
|---|---|---|---|
| 18 | `G:\Mon Drive\NILS SHARED\06_SECURITY\TRANSMISSION_CORE_rattachement_credentials_recette_2026-11-26.md` | `credential` | Note : rattachement des identifiants de recette |
| 19 | `G:\Mon Drive\NILS SHARED\01_CORE\INTEGRATION_MNEMO_E1\v2\essai_annule_M1_01_v2\PROCEDURES_INSTALLATION_ET_CREDENTIAL_E1_v1_1_errata_2026-11-27.md` | `credential` (copie A) | Procédure : errata v1.1 de la n° 2 |
| 20 | `G:\Mon Drive\NILS SHARED\06_SECURITY\INTEGRATION_MNEMO_E1\v2\essai_annule_M1_01_v2\PROCEDURES_INSTALLATION_ET_CREDENTIAL_E1_v1_1_errata_2026-11-27.md` | `credential` (copie B) | Procédure : errata v1.1 de la n° 3 |
| 21 | `G:\Mon Drive\NILS SHARED\03_MEMORY_PROGRESSION\C5_run\Configurer_secret_mnemo.ps1` | `secret` | Script PowerShell : configuration du secret Mnémo |
| 22 | `G:\Mon Drive\NILS SHARED\02_GOLF_INTELLIGENCE\variante_E2_max_tokens_900_v1.json` | `token` | Configuration de variante. Le nom évoque le paramètre `max_tokens` d'un modèle, pas un jeton d'accès : **faux positif probable**, [I] |

## 3. Motifs sans résultat

| Motif | S | L |
|---|---|---|
| `**/*.env` et `**/.env*` | 0 | 0 |
| `**/*[Cc][Ll][EeÉé][Ss]_*` | 0 | 0 |
| `**/*[Pp][Aa][Ss][Ss][Ww][Oo][Rr][Dd]*` | 0 | 0 |
| `**/*[Mm][Oo][Tt]*[Pp][Aa][Ss][Ss][Ee]*` | 0 | 0 |
| `credential`, `secret`, `scram`, `token` | voir §1 et §2 | 0 |

`S\06_SECURITY\rapports_detailles\` : 0 fichier au nom évocateur selon ces motifs. Le dossier lui-même n'a été ni listé ni ouvert.

## 4. Décompte

- EX-00 §5 : 17 fichiers (10 dans S, dont 3 paires A/B et 1 fichier de B seul ; 7 dans L).
- Nouveaux : 5 fichiers, tous dans S (dont 1 paire A/B et 1 faux positif probable).
- Total : 22 fichiers. Troncature : aucune.

## 5. Complément ZEUS (29/11, D-045)

| Chemin | Source | Indice |
|---|---|---|
| `G:\Mon Drive\NILS SHARED\04_JEV\PASSATION_JEV_Q17.md` | EX-1C AL-4 (comptage par Grep, mot-clé seul) | motif `API_KEY` à la l. 8 ; fichier non lu |

| `G:\Mon Drive\NILS SHARED\05_SKILLS\ETAT_CHANTIER_SKILLS.md`, **l. 14** | EX-1E AL-E1 (mot-clé seul) | « mot de passe » et `service_role` ; valeur non vue ; ligne non lue |
| `G:\Mon Drive\NILS SHARED\…\ARBITRAGE_CORE_ordre_commun…` (chemin exact dans EX-1E) | EX-1E (comptage) | motifs de secret aux l. 29, 37, 38 ; fichier non lu |

Total après complément : 23 fichiers exclus, plus 2 emplacements à vérifier par Kris.

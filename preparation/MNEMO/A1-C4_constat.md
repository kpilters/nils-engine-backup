# A1-C4 : constat de l'appelant de campagne sur la recette (GO GR-A, D-264, D-266)

03/12/2026. HEPHAISTOS, lecture seule. Condition C-4 de `SEC-A1_avis.md`. [V] vérifié ; [NV] non vérifié. Ce constat n'est ni une recette ni une ouverture de fenêtre.

## Résultat

- [V] L'appelant `4U4zWJNCNq1GNvk3` **correspond à la référence APP-3 de `main`** au sens du contrôle E19 / C3 du script (code et structure) : CONFORME.
- [V] Il est **inactif** : `active` booléen à `false` (`lire` et `lister`), `activeVersionId` nul, non archivé.

## Empreintes (recalculées, égales au mandat) [V]

- `outils\n8n_acces.ps1` : `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714`
- `outils\n8n_acces_commun.ps1` : `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78`
- Référence `preparation\K2\campagnes\workflow_appelant_campagne.json`, copie de travail et lecture sur `refs/heads/main` : `132ea86652c3b80f31d66c76fd55e7760ae3c9a2c4cb1ae022ec95fe186e768d`
- Sortie de `lire` (fichier de session) : `65737bade4abe0471e8141d7a3c04fa9b25ca7566048bf39052dd33788ef3e28`

## Opérations n8n (`-Agent HEPHAISTOS`, codes de sortie 0)

1. `lister` : 5 workflows dans le périmètre, **tous inactifs**.

| Identifiant | Nom (sans le préfixe `NILS ENGINE`) | Mis à jour (UTC) |
|---|---|---|
| `4U4zWJNCNq1GNvk3` | Appelant de campagne candidat v0.4.1 (inactif, non exécuté) | 2026-12-03T08:56:50.453Z |
| `7DOJzipKe6FNqAPJ` | Conducteur emplacement stable | 2026-12-03T08:39:34.834Z |
| `YyaAmB39959DcXtH` | Conducteur v0.4.2-r | 2026-12-02T20:54:47.880Z |
| `fgMUFyq8iDMgbmjS` | Conducteur v0.4.1 | 2026-12-02T20:54:45.430Z |
| `tldnCqO3wxXzB1Nx` | Conducteur v0.4.2 | 2026-12-02T20:54:42.937Z |

2. `lire` de `4U4zWJNCNq1GNvk3`, sortie enregistrée dans le dossier temporaire de session, sans ligne d'avertissement d'expurgation.

## Comparaison à la référence [V]

Faite hors réseau, par un script de session qui charge les fonctions de `n8n_acces_commun.ps1` (référence et empreintes lues sur `main`).

| Point | Résultat |
|---|---|
| Nœuds | 14 et 14, noms uniques, aucun absent d'un côté |
| Signature C3 par nœud | 0 écart |
| Code des 4 nœuds de code hors `Paramètres` | 4 / 4 identiques |
| Connexions | identiques |
| `Test-N8nGardeAppelant` (E19 et C3) | CONFORME |
| `pinData`, `staticData` | vides ou nuls |
| `campagnes_ouvertes` | identique à la référence, liste vide |
| `ouvert_jusqu_au` | identique à la référence, nul |
| `enveloppes_usd`, `campagne_enveloppe`, `fenetre_requete_usd`, `bornes_jetons` | identiques |

## Écarts hors contrôle E19 / C3, tous de nature attendue

- `Paramètres` : `conducteur_id`, `table_registre_id` et `tarif_embedding_usd_par_million` sont à compléter ou nuls dans la référence et renseignés sur l'instance. Le texte complet du nœud diffère donc ; les six autres valeurs sont égales.
- `conducteur_id` vise `tldnCqO3wxXzB1Nx` (Conducteur v0.4.2, inactif).
- 2 credentials (webhook, lecture des tarifs) et le chemin du webhook : marqueurs dans la référence, renseignés sur l'instance ; types et noms des credentials égaux.
- Réglages : `binaryMode`, `timeSavedMode`, `callerPolicy` et `saveExecutionProgress` présents sur l'instance seulement (ajouts déjà relevés dans `CONVERGENCE_V2\E0-H1_appels_EOS.md`) ; `callerPolicy` a la valeur qui y est consignée ; `availableInMCP` absent ou faux ; pas d'`errorWorkflow`. Les autres réglages sont identiques.

## Non vérifié

- [NV] Identifiants des credentials et du registre, valeur du tarif et chemin du webhook face à la politique ou à une source de confiance : politique et dossier restreint non lus.
- [NV] Origine des mises à jour du 03/12 (08:39 et 08:56 UTC) : journal du script et exécutions non lus.
- [NV] Contenu des quatre conducteurs : non lus.
- Le contrôle complet de `publier` (E9 à E20) n'a pas été rejoué.

## Limites et état

- Aucune écriture, publication, dépublication, campagne ni fenêtre. Aucun refus d'outil.
- Aucune clé, URL ni valeur de credential ou de chemin affichée. La sortie brute de `lire` contient des valeurs de l'instance : elle reste hors du dépôt, dans `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\appelant_lu.json`.
- Constat non commité. Il vaut pour l'instant de la lecture : tout changement ultérieur de l'appelant ou de `main` le périme.

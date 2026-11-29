# E2P-00 — Pilote v2.4.1 : corrections R-M1 à R-M4 de SECURITY (28/11/2026)

**Conclusion** : la version 2.4.1 applique les quatre réserves du verdict BLOC2 et rien d'autre dans le pilote ; banc **202/202** (hors base, hors modèle). Aucune commande `nuit` ni `oubli` n'est utilisable avant la ratification de cette version par SECURITY (lecture du diff). Aucune installation, aucune modification de base EOS, aucune nuit, aucun appel Cloud. Moteur `mnemo_v0_2_3_candidat.py` (`06ec31b7…`), D0-v1 et **vérificateur (`822e2181…`, inchangé, déjà ratifié R-V1)** inchangés. **Rien n'est ratifié à ce jour pour la 2.4.1.**

## Les quatre réserves
| Réserve | Correction | Tests |
|---|---|---|
| **R-M1** empreinte de fenêtre obligatoire | `nuit` et `oubli` exigent `--fenetre-sha256` (64 hex minuscules) **avant toute connexion** ; absente, invalide ou différente de la fenêtre résolue : refus, aucune écriture, aucun appel modèle, aucun rapport. `controle` peut s'en passer et affiche l'empreinte. **L'empreinte intègre, pour chaque tour, l'id et son contexte exact compte/fiche/session** (recommandation SECURITY retenue) : à ids identiques, un tour d'une autre session ou d'un autre compte/fiche change l'empreinte. | H1, H1a, H2, H2a, H3–H3c, I1–I2b |
| **R-M2** ordre des nuits | Précondition avant écriture pour toute nuit k > 1 : pour chaque carnet visé, curseur ≥ dernier tour **de ce carnet** dans les fenêtres N1..N(k−1), ou aucun tour du carnet dans ces fenêtres ; sinon arrêt (« lancer d'abord N(k−1) »). | H4–H4f, I6, I6a |
| **R-M3** go_ref et exécution | `--go-ref GO_E2_<AAAAMMJJ>_<NN>` obligatoire pour `nuit` (date valide, motif vérifié avant connexion). Chaque tentative ou reprise crée un **nouveau rapport** `…_<go_ref>_<execution_id>.json` (jamais d'écrasement) avec `go_ref`, `execution_id` (horodatage UTC + 8 hex), `statut` (`en_cours`, `termine`, `termine_avec_ecarts`, `interrompu`). Le rapport est écrit dès le départ et après chaque carnet : une interruption laisse un rapport partiel rattaché au go_ref. | I3, I4, I4a, I5, I5a, I5b |
| **R-M4** motif de session commun | Le pilote reprend **à l'identique** le motif de la note CORE du 28/11 : `^s-e2-[a-d]-([0-9a-f]{2}|compte)(-s([2-9]|[1-9][0-9]+))?$`. Vecteurs communs : acceptés `01`, `0a`, `f1`, `-s2`, `-s9`, `-s10`, `-s19`, `-s100`, `compte-s12` ; refusés `-s1`, `-s0`, `-s02`, `-n2`, `-s` seul, lettre hors a–d, fiche à un chiffre. **Changement de comportement** : `f10` (accepté en 2.4) est désormais refusé. | H5, H5a, H5b |

## Reprise après interruption (demandé)
Prouvée par H4f, I5, I5a, I5b : le curseur de chaque carnet n'avance que sur les tours lus ; après une coupure au 3ᵉ carnet, la reprise (même `go_ref`, nouvel `execution_id`) laisse les deux carnets déjà traités à **0 appel modèle** et consolide les trois restants : 5 appels au total, jamais plus d'un par carnet.

## Contrôles de chaque nuit
Le scénario E2a porte désormais au moins un cas de contrôle **par nuit** : E2a-N1 (nuit 1), E2a-1 (nuit 2, complété), E2a-N3 (nuit 3), E2a-4a (nuit 4) ; test H6. Contenu = **proposition** à figer avec CORE (les états attendus dépendent des fixtures et de leurs empreintes).

## Précisions d'interprétation à faire valider par SECURITY
1. R-M2 : « curseur ≥ plafond de N(k−1) » est appliqué **par carnet** : curseur ≥ dernier tour *de ce carnet* dans les fenêtres antérieures (le curseur d'un carnet n'atteint pas le plafond global de la nuit si le carnet n'a pas de tour à la fin de la fenêtre).
2. R-M3 : `oubli` n'exige pas de `go_ref` (hors réserve) ; seule la nuit le porte.
3. Les fenêtres N1..N4 de `scenario_E2a.json` restent une proposition ; statut `en_attente_GO` inchangé.

## Empreintes SHA-256 (fichiers de cette livraison)
| Fichier | SHA-256 |
|---|---|
| `qualification_integree_e2.py` (2.4.1) | `9ee0ec9d07c3212c48abd25b4b1d40d4fcae6f085b03d5f88c7a3b2a9677dc13` |
| `verifier_connexion_mnemo_e2.py` (inchangé) | `822e2181f47cf4de226a4be869da74303dd74d11c4fe63447dccc98b45853640` |
| `scenario_E2a.json` | `13f900569e364440d641611ef1bf4281b4a0dbe70fc6ebcf27f7d79caa058642` |
| `scenario_R2G.json` (archivé, inchangé) | `8ee20b69c4122f87f5dab04cff9ffd2ecb21348348f9c5a69509d34dff96e227` |
| `REFERENCE_SHA256_E2.txt` (20 lignes) | `a95382756ae9eb6d071ff01696b3528b62b2f3468ba93a430c7ea0673f5bf7a0` |
| `banc_non_regression_v2_4.py` | `d14bce4a821943bea200df3e0ee5336c6fa6761543e48570931ac453d6948ce0` |
**Obsolètes** (version 2.4 ratifiée sous réserves) : pilote `4d993801…`, scénario `6eae18bc…`, manifeste `7b0ca2ba…`, banc `4bb18eb9…`. Diffs fournis : `diff_pilote_v24_v2401.diff` (seule pièce de code à relire), `diff_scenario_v24_v2401.diff`, `diff_banc_v24_v2401.diff`.

## Documents de cette livraison
E2P_02 (ordre définitif SECURITY, corrigé), E2P_03 (soumission), **E2P_04** (scénarios engagement dépendants de 2c), **E2P_05** (contrat d'autorisation par fiche, proposition pour CORE). Fichier de scénarios engagement : `scenarios_a_venir\scenarios_engagements_E2_DEPENDANT_2c.json` (hors pilote, hors manifeste, non exécutable).

## Numérotation des lots
Officielle depuis la note CORE du 28/11 : **2a = C-9, 2b = C-6/N-1, 2c = C-8, 2d = N-2**. L'écart de libellé est levé.

## Conditions avant la première nuit E2 (ordre définitif SECURITY : voir E2P_02)
Pilote 2.4.1 ratifié ; lots 2a, 2b, 2d, 1 bis appliqués et prouvés ; preuve 40 → 0 ; T8c ; fixtures persistantes avec empreinte de fenêtre ; scénario gelé (`pret`, nouveau SHA) et ratifié ; nouvelle base E1-13 SYNTH-E2 ; prérequis restants de SECURITY (C3, R2-1, R2-15, R2-16 à R2-19, sonde v3) ; un GO de Kris par nuit et par appel Cloud.

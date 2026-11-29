# E2P-02 — Dépendances CORE et lot 1 bis (ordre définitif SECURITY, 28/11/2026)

## État de la vue `mnemo_v_tours`
Lot 1 appliqué et clôturé. Vue : **40 tours** (16 R2G + 16 R2 + 8 FICHE-CORE, ids 41–56, 73–88, 9000001–9000008, md5 `28b9f1eca875db86f8a3c26d876c6c7e`). Preuve sous le vrai login `mnemo_nuit` : faite le 28/11. Aucun tour réel n'existe en base (57 tours, tous dans les plages exclues).

## Responsabilités
SECURITY ratifie et prononce l'ordre ; Kris donne le GO par correctif et par nuit ; CORE applique les correctifs SQL autorisés et dépose les fixtures ; MEMORY ne modifie pas la base (vérificateur lecture seule, pilote, commandes de preuve).

## Lot 1 bis — rectification du prérequis (verdict BLOCS 3-4, § 3.3)
**Correction** : la version précédente de ce document donnait « fixtures SYNTH-E2 déposées » comme prérequis du lot 1 bis. C'est **faux** : insérer les fixtures avant ferait passer la vue à 40 + N et **perdrait la preuve 40 → 0**. Retenu : le lot 1 bis (40 → 0) s'applique et se prouve **avant** toute insertion persistante de tour SYNTH-E2. Le pilote 2.4.1 n'est **pas** un prérequis du lot 1 bis ; il l'est de la première nuit.
Preuve attendue après : `n = 0` et `md5 = NULL` (`md5(string_agg(...))` sur 0 ligne vaut NULL) selon `LOT1BIS_preuves_LECTURE_SEULE.sql` ; le vérificateur (`--vue lot1bis`) calcule `md5(coalesce(...,''))` et affiche donc `d41d8cd9…` pour 0 ligne : même état, deux représentations ; ce sont le nombre 0 et les compteurs R2 = R2G = CORE = 0 qui font foi.

## Ordre définitif des opérations (SECURITY, verdict BLOCS 3-4, § 3.6)
0. **Corrections sans base** : CORE (2a application atomique avec contrôle ; 2b et 2d `OVERRIDING SYSTEM VALUE` ; 2d `lock_timeout` ; 1 bis en-tête, dossier, liste SHA) ; MEMORY (pilote 2.4.1 R-M1 à R-M4 ; E2P_02). Relectures SECURITY sur les diffs.
1. **Essais annulés**, chacun sur GO de Kris : 2a, 2b, 2d, 1 bis (indépendants). Aucun ne persiste.
2. **Applications persistantes**, chacune sur GO de Kris, ratification préalable, preuve et E1-13 après chacune : **2a, puis 2b, puis 2d, puis 1 bis** (2d avant toute qualification E2 ; 1 bis en dernier de la série).
3. **Preuve 40 → 0** : comptage = 0 sous `mnemo_lecture` et `mnemo_ecriture` ; **vrai login `mnemo_nuit` sur W3** (`verifier_connexion_mnemo_e2.py apres --c9 apres --vue lot1bis`) ; données intactes (57 tours, séquence 88, 3 qualifications) ; E1-13 : dix indicateurs inchangés ; définition de la vue ajoutée à E1-13.
4. **Preuve T8c** (appel réel de `carnet_oublier_ligne` sous `mnemo_nuit`) : après 2b et 1 bis, jamais avant ; fixtures `SYNTH-E2-T` retirées ensuite par la procédure d'effacement, comptages revenus à l'état antérieur.
5. **Dépôt persistant des fixtures SYNTH-E2 par CORE**, ids explicites dans l'ordre des nuits (tous les ids de la nuit k > ceux de la nuit k−1), puis **qualifications** par CORE ; CORE communique à MEMORY et SECURITY les ids et l'**empreinte de fenêtre** (calculée par `controle`, incluant compte/fiche/session).
6. **Gel du scénario** par MEMORY (statut `pret`, nouveau SHA-256), nouvelle base E1-13 SYNTH-E2, ratification SECURITY du scénario.
7. Prérequis restants (C3, R2-1, R2-15, R2-16 à R2-19, sonde v3), puis **un GO par nuit et par appel Cloud**.
Lots : **2a = C-9, 2b = C-6/N-1, 2c = C-8, 2d = N-2**. Le lot 2c (C-8) conditionne les nuits « engagement » (E2P_04), puis 2c-bis (REVOKE) avant de déclarer l'E2 complet.

## Nommage et conventions (CORE, validées)
Comptes `SYNTH-E2-<A..D>`, fiches `e2<lettre>10000-0000-4000-8000-0000000000NN`, `go_ref` `GO_E2_<AAAAMMJJ>_<NN>`, plage 9100001–9100099 exclue. Sessions : motif commun CORE/MEMORY `^s-e2-[a-d]-([0-9a-f]{2}|compte)(-s([2-9]|[1-9][0-9]+))?$` (R-M4), sans nuit. F1 = moi (A, B, D), F2 = enfant (D). Consolidation repérée par une fenêtre figée de tours autorisés par nuit.

## C-9 (lot 2a)
Le scan W3 ciblé est jugé suffisant par SECURITY ; reste la confirmation de CORE (lecture seule n8n) qu'aucun credential n'authentifie `mnemo_nuit` et qu'aucun workflow n'appelle `carnet_oublier`.

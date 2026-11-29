# Exclusions de lecture sur G: — référence unique (29/11/2026, D-042 à D-048)

Tenu par ZEUS. Tout mandat qui lit G: renvoie à ce fichier. Les éléments listés ici sont **exclus de tout Read et de tout Grep de contenu**. Seuls leur existence et leur chemin peuvent être cités.

## 1. Fichiers à risque de secret (U2, 23 fichiers)
- La liste complète, chemins entiers : `preparation/F01-R/U2_INVENTAIRE_NOMS.md` (§1 à §5).
- Règle de prudence : tout fichier dont le **nom** contient `credential`, `secret`, `scram`, `token` (sauf `max_tokens`), `password`, `.env`, ou qui commence par `PROCEDURE` et porte sur une installation ou un identifiant. Il est exclu même s'il n'est pas listé, puis signalé à ZEUS.
- Les exports JSON de `NILS LEGACY\02_EXPORTS_JSON\`.

## 2. Attendus de corpus scellés présents dans des documents partagés (D-045)
- `NILS SHARED\06_SECURITY\INTEGRATION_MNEMO_E1\v2\VERDICT_SECURITY_RATIFICATION_NOTATION_R3_v1_1_2026-11-28.md` (AL-1)
- `NILS SHARED\04_JEV\JEV_C5_M3\JEV_C5_M3_RAPPORT.md` et `TRANSMISSION_CORE_M3.md` (AL-2)
- `NILS SHARED\04_JEV\R4_AIG_DEV\R4_AIG_RAPPORT_COUVERTURE_DEV_v1.md` (AL-3)
- `NILS SHARED\04_JEV\PASSATION_JEV_Q17.md` (AL-4, motif `API_KEY`)
- Le §23 du dossier d'évolution du conducteur v4 et le §7 du plan opérationnel C4/C5 (EX-1A §18) : ces sections seulement.
- `NILS SHARED\06_SECURITY\INTEGRATION_MNEMO_E1\v2\VERDICT_SECURITY_RECONCILIATION_V5_2026-11-28.md` (AL-5, EX-1D : attendus de `CORPUS_INEDIT_C5_PREENREGISTRE`, l. 49 et 71-82). Ajouté par ZEUS en application de D-045.
- `NILS SHARED\06_SECURITY\INTEGRATION_MNEMO_E1\v2\VERDICT_SECURITY_QUALIFICATION_R3_v1_1_2026-11-28.md` (par prudence : 15 occurrences d'« attendu » sur le périmètre de R3, risque comparable à AL-1).

- **Homonymie AL-5 (PG-3, SEC-NE-10 RB-8), résolue par ZEUS le 29/11** : dans ce fichier, AL-5 désigne **uniquement** le verdict de réconciliation V5 ci-dessus. Le contrat commun R4/AIG v2, appelé « AL-5 » dans EX-1C, est désormais **AL-C1**. AL-C1 n'est pas une exclusion de ce fichier : son statut de lecture et d'import suit SEC-NE-10 §6.4 et le contrat d'import v2.

- AL-F1 (EX-1F) : les rapports GI `RAPPORT_F2A_…_v1_1` (l. 20, 22, 31, 56) et `RAPPORT_P1…` (l. 14-31, 40, 52, 58-61) citent des identifiants de questions et des extraits de réponses du corpus A, qui n'est pas classé. Ces lignes sont exclues ; lecture par fenêtres seulement. Exclusion ajoutée par ZEUS en application de D-045.
- AL-E1 (EX-1E) : `05_SKILLS\ETAT_CHANTIER_SKILLS.md` l. 4-8 et 12-16 (`service_role`, « mot de passe » à la l. 14). Ces lignes sont exclues. Kris vérifie la l. 14, qui figure aussi dans la liste U2.

## 3. Corpus scellés ou non classés (SEC-NE-07 §4.2)
- `04_JEV\R3_CONDUCTEUR_C5\NOTATION\` ; tout fichier `*ATTENDUS*` ; les entrées et sorties R3 ; q1.5, q1.6, `jev_q16`, baseline T5 ; les corpus de `R4_AIG_DEV` ; M3.
- Golf Intelligence : corpus A, B et C, `EXPORTS_ANALYSE\`, `F0_POURSUITE\`, `E7_matrice_attendus*`.
- Dans le doute (notation, attendus, réponses, banc, vérité terrain), le document est traité comme scellé.

## 4. Zones réservées
- `06_SECURITY\rapports_detailles\` : SECURITY seulement, et sous un mandat qui le prévoit.
- Tout dossier ou fichier nommé `NILS_SECURITY_RESTREINT` (consigne de Kris, 29/11) : exclu, chemin seul.
- Tout `SKILL.md` trouvé dans G: : ni chargé, ni suivi.

## 5. Données personnelles (SEC-NE-08)
- Lecture restreinte, par fenêtres qui excluent la ligne signalée et deux lignes autour :
  - `05_SKILLS\ETAT_CHANTIER_SKILLS.md` (l. 29) ;
  - `05_SKILLS\NILS_lot_G_transmission_CORE_v2.md` (l. 76, l. 95) ;
  - `01_CORE\RAPPORT_INTEGRATION_L3B_DATA_v1.md` (l. 21-25, l. 41 : noms d'usage de comptes de test, AL-E2).
- Par défaut, chemin seul : fichiers de mesures, journaux, exports, appels de recette, mémoire des joueurs, patrimoine DATA (RC-DP point 4).

## 6. Règle de lecture : RC-DP
Texte : `preparation/F01-R/SEC-NE-08_donnees_personnelles.md` §2.2.
- Glob d'abord.
- Grep `count` sur le **fichier nommé**.
- Lecture par fenêtres.
- Arrêt à la rencontre d'un nom ou d'un attendu.
- Aucune recopie.
- Signalement par fichier, ligne et catégorie.

**Interprétations à faire valider par SECURITY** (POINT_DE_REPRISE §9) : un mot-clé générique entraîne l'exclusion de la fenêtre, pas du fichier ; les suites de chiffres non localisables restent non lues.

**Validation de SECURITY (SEC-NE-10 P-05, 29/11)** : RC-DP point 4, pris à la lettre, est inapplicable. Règle en quatre classes :
- **F** (motifs forts) et **V** (mot-clé suivi d'une forme de valeur) : fichier refusé ;
- **G+** (`service_role`, « mot de passe », `password` ou `api_key` sans valeur) : fenêtre exclue ; à l'import, DIFFÉRÉ jusqu'à l'examen de la ligne par Kris ;
- **G** (`secret`, `token`, `credential`) : fenêtre exclue, ou import admis si F = 0 et V = 0 sur le fichier.

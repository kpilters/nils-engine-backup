# Arbitrage CORE → MEMORY — pilote v2.4 : sessions, isolation, fiches « moi » (28/11/2026)

Statut : conventions de nommage et de scénario. Aucune insertion, aucune nuit, aucun appel Cloud, aucune modification de base. Décision de Kris : la **session conversationnelle** est dissociée de la **nuit de consolidation**.

## 1. Conclusion
1. **Suffixe de nuit `-n<k>` : refusé.** La nuit n'est pas une propriété de la session. Une session peut traverser plusieurs nuits ; une nuit consolide les tours de plusieurs sessions.
2. **Isolation A/F2 reportée sur D/F1–D/F2 : acceptée**, avec trois compensations (§3).
3. **Fiches « moi » : `F1` = fiche « moi » de chaque compte (A, B, D) ; `F2` = fiche enfant de D** (UUID `…0001`, `…0002`).
Le contrat de nommage CORE du 27/11 est étendu, pas remplacé (§2).

## 2. Convention de session (extension du contrat CORE)
`s-e2-<lettre>-<fiche courte>[-s<j>]` ; compte sans fiche : `s-e2-<lettre>-compte[-s<j>]`.
- **Sans suffixe = première session** de ce compte sur cette fiche. `-s<j>` (j ≥ 2) = j-ième session **conversationnelle** sur cette même fiche. Le rang est un compteur de conversations, jamais un numéro de nuit.
- **Une session est liée à une seule fiche** : changer de fiche = changer de session (fiche figée sur le tour, lot 3).
- **La nuit n'apparaît nulle part dans `session_id`.** Le pilote ne doit plus déduire la nuit du motif de session (`s-e2-%-{nuit}` du scénario E2a est à supprimer) : la nuit est un paramètre du pilote et des cas (`"nuit": k`), le périmètre d'une nuit se définit par les tours non encore consolidés (curseur de lecture) ou par la liste explicite de tours du cas, pas par un suffixe. Le plafond « par session » du pilote reste une requête paramétrée sur la session exacte.
- Contrôles du nommage (P-7) : motif `^s-e2-[a-d]-([0-9a-f]{2}|compte)(-s[2-9][0-9]*)?$` ; refus de `s-e1-…`, `synth-e1-…`. (`<fiche courte>` : conserver la forme `f1`, `f2` du contrat.)
- Compatibilité : la vue (lot 1 et lot 1 bis) n'exclut aucun de ces noms ; `nils_ordre_appliquer` ne vérifie que l'égalité session du tour ↔ session de l'appel ; le registre d'ordre est indexé par tour, pas par session ni par nuit.

## 3. Isolation : D/F1–D/F2 à la place de A/F2
Le compte A n'a qu'une fiche : l'isolation entre fiches d'un même compte se prouve sur **D** (F1 « moi », F2 enfant). Le cas ne perd rien à condition que :
1. **Même texte, deux fiches** : D/F1 et D/F2 portent la même ligne (même empreinte). L'oubli de cette ligne sur D/F1 ne doit changer ni la ligne, ni le registre, ni `carnet_oublis` de D/F2 (l'oubli est indexé (compte, fiche, empreinte)).
2. **Isolation entre comptes** : A/F1 et B/F1 portent le même texte ; oubli sur A/F1 sans effet sur B/F1.
3. **Niveau compte** : `A/_compte` reste testé contre `A/F1` : portée exacte, aucun élargissement automatique de l'oubli de `_compte` vers les fiches, ni l'inverse.

## 4. Fiches « moi »
`F1` = « moi » pour A, B et D ; `F2` = enfant de D uniquement. UUID `e2a10000-0000-4000-8000-000000000001`, `e2b1…0001`, `e2d1…0001`, `e2d1…0002`. Le libellé « moi »/« enfant » est une donnée du scénario, jamais déduit de l'UUID par le pilote. Le compte C (sans fiche) reste réservé au lot 3 (fiche absente légitime) : hors E2a.

## 5. Scénario de sessions à tester (sans nuit systématique)
| Cas | Compte/fiche | Session | Tours (ordre) | Nuits | Ce qu'il prouve |
|---|---|---|---|---|---|
| S-a | A/F1 | `s-e2-a-f1` | T1, T2 (jour 1) · T3 (jour 2) · T4 (jour 3) | N1 après T2 ; N2 après T3 ; N3 après T4 | une même session poursuivie sur plusieurs jours ; une nuit sans nouvelle session |
| S-b | A/F1 | `s-e2-a-f1-s2` | T5 (après N2) | N3 | nouvelle session sur la même fiche ; consolidation sur deux sessions à la fois |
| S-c | D/F1 puis D/F2 | `s-e2-d-f1`, `s-e2-d-f2` | U1 (F1), U2 (F2), U3 (F1) | N1, N2 | changement de fiche = changement de session ; isolation D/F1–D/F2 (§3.1) |
| S-d | A/F1 | `s-e2-a-f1` | T6 après N2 (reprise après consolidation) | N3 | une conversation reprise dans la même session après consolidation ; ordre (tour > frontière d'oubli) |
| S-e | A/_compte, A/F1 | `s-e2-a-compte`, `s-e2-a-f1` | V1, V2 | N2 | portée exacte compte vs fiche (§3.3) |
Règle : **aucune session ne change de nom d'une nuit à l'autre**, et aucune nuit n'oblige à une nouvelle session. Le nombre de nuits et leur déroulement restent définis par le dossier de cas E2M0-01 ; ce tableau fixe seulement la forme des sessions.

## 6. À faire par MEMORY (pas par CORE)
Mettre à jour `scenario_E2a.json` (modèle de session, motif de nuit supprimé, cibles D/F1–D/F2, cas S-a…S-e), le contrôle de nommage P-7 et ses tests F (refus de `-n<k>`, acceptation de `-s2`), puis nouveau SHA-256 du scénario et du manifeste, nouvelle ratification SECURITY. Aucune donnée n'est insérée avant dépôt des fixtures par CORE sous GO.

## 7. Autres informations prises en compte
- Preuve sous le vrai login `mnemo_nuit` obtenue sur W3 : `current_user = session_user = mnemo_nuit`, 40 tours visibles, md5 `28b9f1eca875db86f8a3c26d876c6c7e` : **conforme à l'attendu du lot 1.** Le prérequis restant du lot 1 est levé.
- Numérotation : dans les dossiers CORE/SECURITY, **2a = C-6/N-1 (frontière), 2b = C-9 (retrait `carnet_oublier`)**, 2c = C-8, 2d = N-2. MEMORY désigne le retrait C-9 « lot 2a » (E2P_00, E2P_02, E2P_03) : à aligner sur **2b**.
- Valeurs de référence C-9 de MEMORY (`8325ba70…` avant, `dc43dfd1…` après) : **concordent** avec le calcul CORE du 27/11.
- Lot 1 bis : préparé par CORE (`LOT1BIS_preparation`), non appliqué. Sa vue attendue : 40 → 0 ; mode `--vue lot1bis` du vérificateur à comparer à `LOT1BIS_preuves_LECTURE_SEULE.sql`.

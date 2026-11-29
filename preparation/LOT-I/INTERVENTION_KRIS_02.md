# Intervention de Kris n° 2 : examen des cas signalés du lot I

Préparée par ZEUS le 29/11/2026. Une seule séance, **hors de Claude**, dans une fenêtre PowerShell ordinaire. Durée estimée : 10 à 15 minutes.

**Condition R2 de SECURITY (SEC-NE-12, SEC-NE-13)** : l'application Claude est fermée pendant toute la séance, et aucun enregistrement de la fenêtre (`Start-Transcript`) n'est actif. Ne recopiez à ZEUS **aucune ligne lue**. Répondez seulement avec les codes demandés.

## 1. Les cinq empreintes des manifestes à comparer à vos notes

Comparez chaque valeur à celle que vous avez notée hors du W3 à la fin de l'intervention n° 1. Elles ont été recalculées par ZEUS sur la quarantaine [V Get-FileHash] et sont identiques à celles relevées par DEVOS.

| Lot | SHA-256 du manifeste source |
|---|---|
| I0-integrite | `6d4ffeb7d392c4d5d84fe519b155c20b401aa97202f91a7ef853b8e9b3c4d588` |
| I1-A | `b5e8ad434d4e55457fb1fe912d424bb71ae130a36c5d054e7456f07dec12f920` |
| I1-B | `a2941398a4f16058a252afc47040d1a9ccb216f8d7b528bea1fa392cfa156b8a` |
| I1-MEM | `9fbf56ec6890846391c759c27d9c890aad8bf8536f38290a5953de02e7b8af57` |
| I3 | `c417a66e5087fdeacfe931a83555aa63fbe4174316a80a55e197d4be5c99dc69` |

Réponse attendue : « empreintes : identiques », ou le nom du lot qui diffère.

## 2. QR-C1 : contrat commun R4/AIG v2, lignes 83 et 392

```powershell
(Get-Content -LiteralPath 'G:\Mon Drive\NILS SHARED\08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md' -Encoding UTF8)[82,391]
```

Réponse attendue : « QR-C1 : aucune donnée d'une personne réelle : oui » ou « … : non ».

## 3. Les cas signalés

**Mise à jour du 30/11 (D-059)** : **P2, P3 et P4 sont sortis de la séance.** La règle R4 de SECURITY les a classés (aucune date de naissance), et ils sont importés. Le script les affiche encore : ignorez-les. Restent **24 cas** : S1 à S5, P1, P5, G1 à G17.

Il y a **les neuf cas annoncés** (S1 à S5 : secrets possibles ; P1 à P4 : données personnelles possibles). SECURITY (SEC-NE-13) y ajoute **18 cas courts** :
- P5, un courriel ;
- G1 à G17 : 25 lignes qui contiennent « mot de passe » ou `password` dans des scripts et des procédures de connexion.

Ces 18 cas ne peuvent pas être classés par une règle automatique. Ils sont dans la même séance pour ne pas vous solliciter deux fois.

Commande d'affichage, en lecture seule (elle lit les copies de la quarantaine et n'affiche que les lignes visées) :

```powershell
& "C:\WINDOWS\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "C:\NILS\nils-engine\preparation\LOT-I\afficher_cas_kris_02.ps1"
```

Répondez, pour chaque identifiant, par **un code** :
- **FP**, faux positif : pas de valeur réelle, pas de personne réelle. Le fichier pourra être importé ;
- **VR**, valeur réelle ou plausible : le refus est maintenu, et ZEUS signale le fichier et la ligne (jamais la valeur) à NILS SECURITY. La rotation reste à votre décision ;
- **DP**, donnée personnelle réelle : le fichier reste `DIFFERE`, puis `EXCLU` si aucune version anonymisée n'est produite.

En cas de doute, répondez **VR**.

| Id | Fichier (lot) | Lignes | Nature du signal |
|---|---|---|---|
| S1 | `v2/E2_0/REPONSE_FANZONE_E2-0_contrat_identite_Fanzone_vers_EOS_2026-11-27.md` (I1-A) | 32, 44, 92 | motif fort F11 |
| S2 | `v2/E2_1/LOT1_final/LOT1_preuves_LECTURE_SEULE.sql` (I1-A) | 21 | forme de valeur V01 |
| S3 | `v2/E2_2/LOT2a_C9/LOT2a_DOSSIER_QUALIFICATION_SECURITY.md` (I1-A) | 25 | V01 |
| S4 | `v2/E2_2/ESSAIS_2026-11-28/ESSAI_2a_resultat.md` (I1-A) | 5 | V01 |
| S5 | `v2/E2_2/C4_C5/C4_synthese_appelants_et_non_resolus_28-11.md` (I1-A) | 21 | V01 |
| P1 | `00_CONTRATS_COMMUNS/GOUVERNANCE_IDENTITES_P1_v1_1.md` (I3) | 3, 36, 69 | courriel |
| P2 | `v2/E2_2/P2A_28-11/appelant_p2a_sdk.js` (I1-A) | 12 | « naissance » |
| P3 | `v2/E2_2/P2A_28-11/codes_noeuds_p2a.json` (I1-A) | 1 (fichier sur une ligne : extrait autour du mot) | « naissance » |
| P4 | `v2/E2_2/P2A_28-11/plan_87_tours.json` (I1-A) | 1 (idem) | « naissance » |
| P5 | `pilote_v2_4/E2P_01_commandes_W3.md` (I1-MEM) | 118 | courriel |
| G1 | `M1_01_lecture_carnet_conducteur_PROPOSITION_NON_EXECUTEE.sql` (I1-A) | 2 | « mot de passe » |
| G2 | `M1_02_controle_isolation_E1-03_LECTURE_SEULE_NON_EXECUTE.sql` (I1-A) | 3 | idem |
| G3 | `PIECES_E1_M1_M2_LISEZMOI_CORE_2026-11-27.md` (I1-A) | 2, 34, 36 | « mot de passe », `password` |
| G4 | `v2/DIFF_M1_02_v1_v2.txt` (I1-A) | 7 | « mot de passe » |
| G5 | `v2/E2_2/ESSAIS_PREPARES_28-11/00_RELEVE_COMMUN_avant_apres_LECTURE_SEULE.sql` (I1-A) | 26 | idem |
| G6 | `v2/E2_2/ESSAIS_PREPARES_28-11/DOSSIERS_ESSAIS_ANNULES_28-11.md` (I1-A) | 50 | idem |
| G7 | `…/DOSSIERS_ESSAIS_ANNULES_28-11_r2.md` (I1-A) | 50 | idem |
| G8 | `…/DOSSIERS_ESSAIS_ANNULES_28-11_r3.md` (I1-A) | 52 | idem |
| G9 | `…/DOSSIERS_ESSAIS_ANNULES_28-11_r4.md` (I1-A) | 54 | idem |
| G10 | `v2/M1_01_lecture_carnet_conducteur_v2_PROPOSITION_NON_EXECUTEE.sql` (I1-A) | 2 | idem |
| G11 | `v2/M1_02_controle_isolation_E1-03_v2_LECTURE_SEULE_NON_EXECUTE.sql` (I1-A) | 3 | idem |
| G12 | `v2/installation_M1_01_v2/BLOC_TRANSPORT_M1_01_v2_reference.sql` (I1-A) | 4 | idem |
| G13 | `v2/installation_M1_01_v2/M1_01_lecture_carnet_conducteur_v2_EXECUTION_v_test_false.sql` (I1-A) | 2 | idem |
| G14 | `C4_C5_finalisation/Scan_C4_w3_v3_cible.ps1` (I1-MEM) | 320 | `password` |
| G15 | `pilote_v2_4/E2P_01_commandes_W3.md` (I1-MEM) | 19, 20, 108 | « mot de passe » |
| G16 | `pilote_v2_4/pilote_v2_4/diff_verificateur_r2v34_v24.diff` (I1-MEM) | 6 | idem |
| G17 | `pilote_v2_4/pilote_v2_4/verifier_connexion_mnemo_e2.py` (I1-MEM) | 18, 53 | « mot de passe », `password` |

Format de réponse, une ligne par identifiant : `S1 ; FP`, `S2 ; VR`, … Si tout un groupe a la même réponse, une seule ligne suffit, par exemple « G1 à G17 : FP ».

## 4. Après la séance
Fermez la fenêtre PowerShell, rouvrez Claude et envoyez à ZEUS :
1. le résultat de la comparaison des empreintes ;
2. la réponse à QR-C1 ;
3. les codes des 27 cas.

ZEUS les inscrit dans `DECISIONS.md` (condition RB-13.3), puis DEVOS importe les fichiers levés.

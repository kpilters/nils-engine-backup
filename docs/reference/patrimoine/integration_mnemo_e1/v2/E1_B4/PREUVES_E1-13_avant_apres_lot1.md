# E1-13 v2 — empreintes avant / après le lot 1 (27/11/2026, lecture seule)

Requête : SQL_E1-13_empreintes_avant_apres_lot_LECTURE_SEULE_v2.sql (dépôt E1_B3), exécutée en `begin read only … rollback`.

| indicateur | référence SECURITY | avant le lot | après le lot |
|---|---|---|---|
| e1_carnet_joueur | 3cb3d64717fa294d5df598b272d17821 | égal | égal |
| e1_oublis | 5900550bb1db68c328cdd807f11c7d3b | égal | égal |
| e1_cles | 2762ec2fa48105252d704528d386045c | égal | égal |
| e1_tours | 04bb5dd81bff76206ba8f58df43f1349 | égal | égal |
| e1_etat | c0a49bb2361739823ca804c8ea442360 | égal | égal |
| origine_carnets | 226537baf6c4372d7b847883bf806633 | égal | égal |
| acl_tables | c976f393d7b6b6a8c7f84f82b0ce1935 | égal | égal |
| acl_fonctions + 26 policies | 8325ba702a392ea3416bc26e5d75768b | égal | égal |
| séquence nils_orch_tours_id_seq | 88, appelée | égal | égal |
| comptes annexes journal / registre / signaux | 49 / 18 / 0 | égal | égal |

Les dix colonnes `egal_*` valent `true` avant et après. Aucune valeur de jeton retournée. Conclusion : aucune écriture durable côté base pendant le lot 1 (R-5, R-7 respectées).

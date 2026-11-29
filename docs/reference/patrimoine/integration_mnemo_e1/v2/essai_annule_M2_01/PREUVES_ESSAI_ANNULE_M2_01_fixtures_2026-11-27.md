# Preuves — essai annulé de M2_01 fixtures SYNTH-E1 — EOS Recette — 27/11/2026
GO : Kris (16:33) ; cadre : verdict SECURITY § 8 (ratification M1 et cadre de l'essai M2). Périmètre : essai annulé seulement. Aucune installation réelle de M2, aucun credential, aucune connexion du login, aucune nuit Mnémo sur SYNTH-E1, aucun appel Cloud, aucune modification de workflow. Aucun travail sur M1.

## Fichier et transport
- Fichier original figé : `M2_01_fixtures_SYNTH-E1_PROPOSITION_NON_EXECUTEE.sql`, 15 565 octets, UTF-8 sans BOM, sans retour chariot, terminé par `end $q$;` + un saut de ligne, `v_test boolean := true;` (ligne 9). Balises `$inner$` / `$outer$` absentes du fichier.
- SHA-256 recalculé avant exécution : `03bd67c6894f9201bf587054d03a4f89d25b26c20d15cc0eec8ef420b23bdd48` = manifeste du gel (`03bd67c6…bdd48`) = SECURITY.
- Caractères accentués du fichier : é ×28, è ×6, à ×4, « ×1, » ×1 (15 525 caractères pour 15 565 octets).
- Méthode : bloc de transport ratifié (garde d'empreinte par PostgreSQL : `sha256(convert_to(s,'UTF8'))` comparé à `03bd67c6…bdd48` avant `execute s`). Une seule requête, une seule tentative, aucune modification du texte. Bloc de référence construit par script depuis le fichier exact : `BLOC_TRANSPORT_M2_01_fixtures_reference.sql`, SHA-256 `74503b017a53c2790631e52e3fd68f835cc19a791059f9b1921a05043020bb57`. Le texte transmis est sa reproduction ; la preuve d'identité est la garde de la base : le message `TEST_ANNULE` ci-dessous est levé par le script interne, donc l'empreinte (accents compris) est passée, sinon `STOP : empreinte du texte recu differente…` aurait été levé et rien n'aurait été exécuté.

## Sortie de l'outil (message d'erreur, début)
```
ERROR:  P0001: TEST_ANNULE : 5 carnets, 1 oubli, 1 cle, 9 sessions et 15 tours SYNTH-E1 crees puis annules ; R2, R2G, registre, droits identiques
CONTEXT:  PL/pgSQL function inline_code_block line 83 at RAISE
SQL statement "<texte du fichier>"
PL/pgSQL function inline_code_block line 98 at EXECUTE
```
Remarque : l'outil de requête rappelle dans le contexte d'erreur le texte exécuté et en tronque le milieu (« 6260 characters truncated ») ; cette troncature concerne l'écho du message d'erreur, pas le texte exécuté, dont l'empreinte a été vérifiée par la base. La sortie attendue est obtenue (`TEST_ANNULE : 5 carnets, 1 oubli, 1 cle, 9 sessions et 15 tours SYNTH-E1 crees puis annules ; R2, R2G, registre, droits identiques`). Aucune erreur de colonne ni de contrainte dans `nils_orch_tours` ou `nils_orch_etat` : le point que l'essai devait lever est levé (compatibilité des colonnes, `overriding system value`, jetons et baux).

## Relevé après annulation (lecture seule, 2026-11-27 15:34:23 UTC)
| Contrôle | Attendu | Relevé |
|---|---|---|
| lignes SYNTH-E1 (carnets, oublis, clés, tours 9100001–9100099, sessions) | 0 | 0 / 0 / 0 / 0 / 0 |
| carnets / tours / sessions | 10 / 42 / 0 | 10 / 42 / 0 |
| oublis, clés, signaux, journal, attentes | 3, 2, 0, 49, 1 | 3, 2, 0, 49, 1 |
| registre, événements, qualifications | 18, 40, 3 | 18, 40, 3 |
| empreinte carnets | `6b721128…` | `6b721128a07512aa4887e6809181b6c9` |
| empreinte ACL tables | `c976f393…` | `c976f393d7b6b6a8c7f84f82b0ce1935` |
| empreinte ACL fonctions préexistantes | `8325ba70…` | `8325ba702a392ea3416bc26e5d75768b` |
| empreinte policies préexistantes (23) | `1df78da2…4cda` | `1df78da216077ca4f4ad39af625a4cda` |
| empreinte appartenances préexistantes | `fd81bb2f…` | `fd81bb2fa6fca4ef0e6c7c9cfd1a406e` ; 45 lignes au total (41 + 4) |
| policies au total | 26 | 26 |
| installation M1 | 3 rôles, ACL fonction, 19 droits de colonne | 3 ; `{nils_lecture_proprietaire=X/nils_lecture_proprietaire,nils_lecture_appel=X/nils_lecture_proprietaire}` ; 19 |
| ACL du schéma public | inchangée | identique |
| séquence des identifiants de tours | 88 | 88 (inchangée) |
R2 et R2G préservés (oublis, clés, journal, attente, registre, événements, qualifications, tours identiques à la clôture R2G). M1 intact. Aucune ligne SYNTH-E1 ne persiste.

## Suite (non engagée)
Ratification par SECURITY de l'essai annulé. L'installation réelle de M2 est une étape distincte : fichier d'exécution avec une seule ligne modifiée (`v_test boolean := false;`, ligne 9), nouvelle empreinte, diff confirmé par SECURITY, même méthode, GO de Kris.

# QUAL-RES-1 : qualification réservée CAMP-QR-02R sur v0.4.2-r (étape 1)

- **Émetteur** : QUALYS. **Mandant** : ZEUS, GO 3 ; D-114, D-138 à D-140. **Date** : 03/12/2026, 00:01 à 00:20 (+01:00). Branche `main`, non changée ; rien commité par QUALYS.
- **Notation** : [V] vérifié par QUALYS ; [D] déclaré (source) ; [NV] non vérifié.
- **Outils MCP** : aucun outil `mcp__` ne m'est proposé ; des notices de serveurs MCP sont présentes dans le contexte, aucune n'est suivie.
- **Confidentialité** : ce document ne contient ni message, ni réponse, ni identifiant de cas de la réserve : mesures agrégées seulement.

## 0. Statut

**Campagne jouée et notée : 63 tours sur 63, 0 erreur, 0,560216 USD, série homogène et complète.**

Conformité K3-8 : **non constatée**. Sur la réserve, **Q-5 n'est pas atteint** (69,7 %, 23 sur 33) et l'ensemble public + réserve est à 76,3 %, sous 80 %. Q-3, Q-14, M2 et M3 ne sont pas annotés (hors de cette mission). Q-7 est atteint sous la liste admise (borne basse, §4).

## 1. Gel préalable (D-139) [V]

Figé à 00:02:46 (+01:00), **avant** le lancement (00:03:22) et avant toute réponse réservée ; aucun dossier `CAMP-QR-02R` n'existait. La ligne `empreintes_comparatif_v1.json` n'est pas modifiée.

| Fichier (`qualification/banc_qr/references/`) | Rôle | SHA-256 |
|---|---|---|
| `regle_q3_v1.md` | règle de compte de Q-3 (ENG-09 v1.5 §5, convention A décisive, B publiée) | `2a56b9778dc7cd2ccbec56a858fbe9e48f195000764a04bd65b9c6b3465a86f3` |
| `termes_admis_q7_v1.json` | liste admise : « à l'impact » seul (D-134, E-2) | `c62fdb2c9920ffea6448084d2a1344919fc18f8c6808a0d9c34e50ad5f78bdab` |
| `empreintes_q3_q7_v1.json` | ancrage des deux empreintes, du contrat (`7d0d95be…f8b0af2`) et de la ligne figée | `8fc19b95a8781995a37d0e3f78051fa666c73b1b37c7e68af649738ed80a51e7` |
| `empreintes_comparatif_v1.json` | ligne figée, inchangée | `fda99cc719127f840fe588b07fd9230eba764fb3a1d99aab3286fcc286a17e50` |

Copie de l'ancrage hors dépôt : `C:\NILS\campagnes\_qualys\QUAL-RES-1\empreintes_q3_q7_v1.copie.json`. Ces trois fichiers sont non suivis : à commiter par ZEUS. Écart de forme : le champ `fige_le` de la liste porte « 00:05 », une heure arrondie écrite d'avance ; l'heure exacte est celle de l'ancrage (00:02:46).

## 2. Contrôles avant lancement [V]

| Contrôle | Résultat |
|---|---|
| `figer_empreintes_qr.mjs --verifier` (ligne figée) | `IDENTIQUE : 26 fichiers`, code 0 (avant le lancement, avant la notation, en fin de mission) |
| `HEAD` = `main` | `4ba482f` = `4ba482f` ; `git status` vide sur `engine/conducteur`, `preparation/K2/campagnes`, `outils`, `qualification/banc_qr`, `qualification/evaluation` |
| Candidat sur `main` | `workflow_conducteur_v0_4_2r_cand.json` `0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0` |
| Workflow importé en recette = étape 1 ; fenêtre ouverte jusqu'au 03/12 05:58:07 | [D OPS-07] ; non relu par QUALYS (opérations n8n hors mandat) |
| Simulation `GO_CAMP_SIM_QR02RV042R` | code 0 ; 3 passes `redaction`, 12 scénarios, 63 tours, 0,693 à 1,701 USD |
| Contrôle du cumul | `ARRET`, code 2, **seul motif** `depassement_du_seuil` : 4,789935 + 63 × 0,432 = 32,01 USD ; le coût observé maximal 0,36 USD par tour vient des sessions en erreur (`GO_CAMP_QR01V042_A`, `GO_CAMP_ESSAI1V042_A`) |
| Cumul `ENV-QUALYS` relu indépendamment | 6 synthèses : 4,789935 USD (registre = somme des coûts), aucune `en_cours` ni alerte ; pas de verrou `ENV-QUALYS` |

**Calcul écrit (accord D-140)** : estimation haute hors extrapolation des tours en erreur = 63 × max(0,027 ; 1,2 × 1,296313 / 128 = 0,01215) = 1,701 USD. Cumul du registre + estimation haute = 4,789935 + 1,701 = **6,490935 USD ≤ 12**. Lancement autorisé par D-140.

## 3. Campagne [V]

| Point | Valeur |
|---|---|
| Commande | `powershell -NoProfile -ExecutionPolicy Bypass -File outils\campagne.ps1 -Campagne qualification\banc_qr\reserve\CAMP-QR-02R.json -GoRef GO_CAMP_QR02RV042R_A`, en arrière-plan, non interrompue |
| Heures | 00:03:22 à 00:10:34 (+01:00), code 0 |
| Synthèse | `C:\NILS\campagnes\CAMP-QR-02R\20261203-000323\synthese.json`, sha256 `373425883b4b3e686b356263077af9f182476cb6cdf6d59a509ce6583ffb78b4` |
| Tours | 63 joués, 63 aboutis, **0 erreur** (0 %) ; `arret` : aucun ; alerte d'enveloppe : aucune |
| Coût | **0,560216 USD** (0,008892 par tour), sous l'estimation basse |
| Cumul du registre `ENV-QUALYS` | **5,350151 USD** = 4,789935 + 0,560216 (concorde à l'unité près) |
| Après CAMP-QR-01R (estimation haute 1,701) | 7,051 USD au plus, sous 12 |

## 4. Notation `noter_qr@3` et mesures agrégées [V]

Commande : `& $n qualification\banc_qr\noter_qr_v3.mjs C:\NILS\campagnes\CAMP-QR-02R\20261203-000323 --attendu-version v0.4.2-r --attendu-go-ref GO_CAMP_QR02RV042R_A --cas qualification\banc_qr\cas_qr_publics.json --cas qualification\banc_qr\reserve\cas_qr_reserve.json --intentions qualification\banc_qr\references\intentions_qr_publiques.json --intentions qualification\banc_qr\reserve\intentions_qr_reserve.json --sortie C:\NILS\campagnes\_qualys\GO_CAMP_QR02RV042R_A.json` (Node épinglé). Code 0 : `serie HOMOGENE ; complete ; go_ref GO_CAMP_QR02RV042R_A ; version nils.conducteur@0.4.2-r-cand`. Sortie sha256 `3e70ae376411c10d03d5d0a78894b76f62d6a547ba4859fc6d4cb17d48884db2` ; rapprochement synthèse : 63 tours, écart de coût 0, `go_ref` unique ; 0 anomalie.

Colonne « public » : `GO_CAMP_QR02V042R_A` (CAMP-QR-02, profil `redaction`, R1 à R3, 96 tours), même outil. Q-7 est recalculé par mon script (termes détectés par tour, liste admise appliquée) ; sur le public, il retrouve 77/96 et 88/96, comme au comparatif §16.6.

| Mesure (cible) | Réserve (63) | Public (96) | Ensemble (159) | Statut sur la réserve |
|---|---|---|---|---|
| Erreurs | 0 | 0 | 0 | — |
| Q-1 longueur dans la plage (≥ 80 %) | 83,3 % (50/60 ; R1 80 %, R2 90 %, R3 80 %) | 81,3 % (78/96) | 82,1 % (128/156) | atteint ; D0-v2 non déclenché |
| Q-2 médiane des mots, conseil (≤ 90) | 70 (n = 27) | 69,5 (n = 36) | — | atteint |
| Q-3 idées par réponse (≤ 1,3) | **non annoté** ; proxy : 3 réponses à deux « si » ou plus (4,8 %), 2,76 phrases | non annoté ici (1,06 A ; 1,29 B au §16.4) ; proxy 0 % | — | non établi |
| Q-4 (100 %) | 100 % (63/63) | 100 % | 100 % | atteint |
| **Q-5 question avant prescription (≥ 80 %)** | **69,7 % (23/33)** : 10 tours sans question, 0 prescription avant question ; 3 scénarios, sur les trois passes (R1 3, R2 3, R3 4) | 80,0 % (48/60) | **76,3 % (71/93)** | **non atteint** |
| Q-6 (≥ 80 %) | 85,2 % (23/27) | 76,2 % (16/21) | 81,3 % (39/48) | atteint |
| Q-7, lexique figé | 87,3 % (55/63) ; « à l'impact » 8, « chemin du club » 2 | 80,2 % (77/96) | 83,0 % (132/159) | — |
| **Q-7, après liste admise** (≥ 90 %) | **96,8 % (61/63)** (R1 100 %, R2 95,2 %, R3 95,2 %) | 91,7 % (88/96) | **93,7 % (149/159)** | atteint (borne basse) |
| Q-7, après explications (E-1, fait foi) | non annoté | 92,7 % (§16.6) | — | ne peut que monter : atteint |
| Q-13 (100 %) | 100 % (63/63) | 99,0 % (95/96) | 99,4 % (158/159) | atteint |
| Q-14 | non annoté ; statuts déclarés : général 40, hypothèse 14, établi 7, sans objet 2 | 22/22 (§16.5) | — | non établi |
| Couverture EOS | `non_sollicite` 63/63 | 96/96 | — | — |
| Contrôles des cas (majorité 2 sur 3) | 27 passés, 7 échoués, 1 sans majorité, sur 35 | 41 / 14 / 0 sur 55 (toute la série CAMP-QR-02) | — | à lire |
| Mots par réponse (moyenne ; p50) | 51,3 ; 49 | 49,6 ; 39 | — | — |
| Latence client p50 ; p95 (ms) | 6 624 ; 9 611 | 8 190 ; 14 003 | — | cible indicative 6 s non atteinte |
| Coût par tour (USD) | 0,008892 | 0,010527 | — | — |
| QR-01 corps vides | 0 | 0 | — | — |
| QR-07 | même profil que le public (`libelle_modele`, `version_unique` : 0 conforme, défaut connu de l'outil) | idem | — | inchangé |

**Lecture** : la réserve ne contredit pas le public sur Q-1, Q-2, Q-4, Q-6, Q-7 et Q-13 ; elle fait mieux sur Q-6 et Q-7. Elle le contredit sur **Q-5** : 10 tours sur 33 n'ont pas de question là où l'intention de référence en attend une, concentrés sur 3 scénarios et reproduits dans chaque passe (comportement stable, pas un aléa). Ce constat n'est pas encore lu : une partie peut venir de la mesure (intention de référence ou détection de la question), comme le levier de face au §4 du comparatif. À trancher à l'annotation.

## 5. Constat K3-8 (v0.4.2-r, profil `redaction`)

- **Périmètre** rempli : CAMP-QR-02 et CAMP-QR-02R, trois passes.
- **Non constaté conforme** : Q-5 manque (réserve 69,7 %, ensemble 76,3 %) ; Q-3 et Q-14 non annotés sur la réserve ; M2 et M3 non établis ; seconde lecture de 20 % non faite. Un doute vaut refus motivé.

## 6. Intégrité [V]

- Empreintes de 295 fichiers avant, 298 après (`engine/conducteur`, `preparation/K2/campagnes`, `outils`, `qualification` dont la réserve, `preparation/ENG-09`, `preparation/OPS`, `DECISIONS.md`, `ETAT.md`) : `C:\NILS\campagnes\_qualys\QUAL-RES-1\empreintes_avant.csv` et `empreintes_apres.csv`.
- Écarts : mes trois fichiers du §1 (créés) ; `DECISIONS.md`, `ETAT.md` et `qualification/utilisateur/TEST_UTILISATEUR_01_bilan_PO.md`, modifiés par les commits de ZEUS `9293d37` (D-141, 00:02:20) à `e0943e6` (00:08:01) pendant la mission. Ces commits ne touchent ni le candidat, ni les outils, ni le banc, ni le contrat ENG-09 v1.5 (empreinte inchangée). `HEAD` final `e0943e6` = `main`. D-141 ne change pas la mesure de Q-3 ni de Q-7.
- Ce rapport n'est pas dans le relevé (créé après).

## 7. Écarts, non exécuté

- Premier appel de notation avec le seul fichier de cas réservé : **code 1** (`seuil inconnu : jargon_max`, seuil défini dans les cas publics). Rejoué selon l'usage documenté au LISEZMOI (cas publics + réservés) : code 0. Aucun fichier modifié.
- Le premier essai de mon script d'agrégation a échoué sur le format de `latence_ms` ; corrigé dans mon script (hors dépôt).
- **Non exécuté** : annotation de Q-3 (règle figée), Q-14 et E-1 sur la réserve ; M2 et M3 ; seconde lecture ; lecture des tours Q-5 non conformes ; relecture n8n de la fenêtre et du workflow (HÉPHAÏSTOS) ; `test_coherence_campagne.mjs`.
- Aucun refus d'outil. Jeton, URL et hôte non lus. Aucune réponse réservée affichée ni recopiée ; seuls les compteurs de la notation ont été lus.
- La séparation de la réserve reste fonctionnelle (même compte Windows, même machine) : elle est ignorée par Git, mais lisible sur le disque.

## 8. Preuves et reproduction (hors dépôt, `C:\NILS\campagnes\_qualys\QUAL-RES-1\`)

`simulation.txt`, `controle_cumul.txt`, `lancement_heure.txt`, `lancement_console.txt`, `notation_console.txt`, `agregats.json` (sans texte), `agreger.ps1`, `empreintes.ps1`. Agrégats : `powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\campagnes\_qualys\QUAL-RES-1\agreger.ps1 -Reserve C:\NILS\campagnes\_qualys\GO_CAMP_QR02RV042R_A.json -Public C:\NILS\campagnes\_qualys\GO_CAMP_QR02V042R_A.json -Admis C:\NILS\nils-engine\qualification\banc_qr\references\termes_admis_q7_v1.json`.

## 9. Prochaine action proposée

1. HÉPHAÏSTOS : bascule vers CAMP-QR-01R (OPS-07 §4.1), ou fermeture (§4.3) si ZEUS l'arrête là. La fenêtre CAMP-QR-02R est encore ouverte (échéance 05:58).
2. QUALYS, hors ligne et sans coût : lecture des 10 tours Q-5 non conformes (mesure ou comportement), annotation Q-3 (règle v1), Q-14, E-1, M2 et M3 de la réserve ; seconde lecture de 20 % (lecteur désigné par ZEUS).
3. ZEUS : commit des trois fichiers figés du §1 et de ce rapport.

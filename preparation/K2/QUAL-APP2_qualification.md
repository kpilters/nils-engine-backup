# QUAL-APP2 : qualification d'APP-2 (appelant de campagne et outillage pour v0.4.2)

- **Mission** : QUAL-APP2. **Mandant** : ZEUS (GO 3). **Auteur** : QUALYS. **Date** : 30/11/2026. **Statut** : rapport non suivi, non commité.
- **Objet** : `eng/app-2` @ `2fb5ab34e381246b0abfcd4e3b7da539a0203bc9` (DEVOS). Parent `83522bc` (K5, hors objet) ; base fonctionnelle `876a244`.
- **Référentiel** : D-093, D-094, D-095 (SEC-NE-22 RB-22.3, RB-22.4), D-098 (QUAL-V042 §6), D-105 ; ENG-08 v1.1 §4.3 ; DIAG-DLG01 ; QUAL-S2, QUAL-S2b, QUAL-OUT1-R1, QUAL-OUT2 (T1) ; SEC-NE-21b (N-A, N-E).
- **Non lu dans ce mandat** : `qualification/banc_qr/reserve/`, `SEC-NE-24_sortie_APP-2.md` (avis SECURITY, apparu pendant la qualification). Aucun accès au dossier restreint, à G:, Hermes, n8n, Supabase, au réseau ni à un LLM.

## Verdict : ACCEPTÉ SOUS RÉSERVE

Le candidat est conforme au périmètre hors ligne. Les 330 tests livrés ont été rejoués : 330/330. Mes trois bancs indépendants donnent 77/77 (31 + 35 + 11). Aucun attendu existant n'est affaibli et l'intégrité est démontrée.

Il y a deux réserves de documentation, sans défaut de comportement (§6) :
- **R-1** : fiche 05 v5, étape 12 bis.2 ;
- **R-2** : coupe de l'historique par le conducteur v0.4.2.

**CAMP-EVAL-01 reste REFUSÉE** comme campagne d'évaluation (§7). **CAMP-QR-01 est jouable telle quelle** sur v0.4.2 avec cet appelant, une fois l'étape 12 bis faite (§8).

## 1. Intégrité [V]

- **Extraction** : `git archive 2fb5ab3` dans `scratchpad\qapp2\ext\` (tar sha256 `2739a9f4…875b70b`). Tous les rejeux portent sur cette extraction.
- **Empreintes des 757 fichiers suivis de la copie de travail**, avant (17:40) et après la qualification : seul `DECISIONS.md` a changé, du fait d'un autre acteur. 19 fichiers ont été ajoutés par d'autres commits (voir l'incident).
- **Incident, pas de mon fait** (reflog) :
  - 17:45:07 : fusion de `main` dans `eng/app-2` (`bd6798a`) ;
  - 17:46:25 : commit `66ddf19` ;
  - 17:47:00 : **checkout vers `eng/v042r`**. La copie de travail a donc quitté `eng/app-2` pendant ma qualification.
- **Contrôles [V] après l'incident** :
  - `83522bc` (K5) est ancêtre de HEAD : D-105 (1) est respectée en substance ;
  - `git diff 2fb5ab3 HEAD -- .claude outils preparation/K2/campagnes preparation/K2/INTERVENTION_KRIS_05.md engine contrats qualification` est **vide** ;
  - `eng/app-2` pointe désormais sur `66ddf19`, et non plus sur `2fb5ab3`. Les 20 chemins modifiés depuis sont du pilotage, et aucun n'est un fichier qualifié.
  - **Conséquence** : la fusion d'APP-2 doit se référer au contenu de `2fb5ab3`, qui est inchangé dans `66ddf19`.
- **Workflow de l'appelant** :
  - sha256 `9bf8de1cf97aee46abb01367389724050e356466e501c42f93e62546fff0193f` : **conforme** ;
  - code des 5 nœuds = `noeuds/*.js` ; empreintes recalculées = `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` = `codes_noeuds_campagne.json` = valeurs du RAPPORT (Garde `43f199be…`, Préparer `2de6f388…`, Mesurer `361a6358…`, Paramètres `583dabd2…`, Entrée `8ae2aa11…` inchangé) ;
  - en dehors du code des nœuds, le JSON est **identique à `876a244`** : nœuds, liens, webhook, credentials, réglages ;
  - workflow inactif, `availableInMCP: false`, `pinData` vide (W1 à W8).
- **Candidat v0.4.2 lu pour référence** : `d726e5fc…0863278`, identique dans l'extraction et dans la copie de travail.

## 2. Tests livrés (rejeu)

- **Commande** : `C:\NILS\outils-externes\node-v22.22.3\node.exe tests_hors_ligne_campagne.js`, depuis `ext\preparation\K2\campagnes`.
- **Résultat** : **330 OK, 0 échec**, code 0, 104 s. Journal : `scratchpad\qapp2\out\rejeu1.log`.
- **Diff des tests contre `876a244`** :
  - **aucune ligne d'assertion existante n'est retirée ni assouplie** ;
  - seules quatre lignes sont modifiées :
    - table des campagnes et des enveloppes de test : ajouts ;
    - `URL_SERVEUR` : ajout ;
    - `refuse()` (T1) : **plus stricte**, elle exige `^REFUS` **et** `aucun jeton lu` ;
  - 47 tests ont été ajoutés.
- **Défaut de test, à remonter à ZEUS et ATHÉNA** : le libellé « CAMP-EVAL-01 : … 3 passes demo_selection » est devenu faux. Sa condition ne vérifie pas le profil, et le profil réel `eval` est prouvé par un test neuf. DEVOS ne l'a pas modifié, ce qui est conforme à la règle. Gravité : mineure.

## 3. Banc indépendant des nœuds (`qa_noeuds.js`) : 31/31

Le code est pris dans le JSON livré, c'est-à-dire ce que Kris importe. Les entrées sont synthétiques.

- **Profils (G1, G2)** : exactement `eteint`, `demo`, `demo_selection` et `eval`. `eval` = `controle_contexte` + `selection_v04` + `chiffres_v04`, et c'est le seul profil qui allume `chiffres_v04`. Les trois profils antérieurs sont inchangés.
- **RB-22.4, barrière 1 (Garde)** : `identite_interdite_profil_chiffres` pour :
  - les 7 clés × 9 valeurs (G3, 63 cas), dont `null`, `0`, `""`, `false`, le compte synthétique et des objets `compte_test` et `compte_pilote` ;
  - les variantes de casse, l'espace, `__proto__` (propriété propre issue du JSON), `constructor`, `drapeaux`, `v04`, `chaine`, `simulation`, `lecture` et `jeton`, toutes refusées (G5).
- **Autres profils** : refus `champ_non_admis` (G4, 21 cas). Les profils hors liste (`EVAL`, `eval `, `__proto__`, `toString`…) donnent `profil_inconnu` (G6). L'échéance reste prioritaire (G7).
- **RB-22.4, barrière 2 (Préparer)** :
  - l'appel `eval` est construit en chaîne `[banc]`, avec des clés exactement égales au contrat d'appel et `jeton` à null (R1) ;
  - un appel falsifié après la garde n'est pas construit (7/7, R2).
- **Référence indépendante, conducteur v0.4.2 gelé** : l'identité n'y est lue que dans `appel.identite` (C2), et `chiffres_v04` y est réservé au banc (C3). Les deux barrières couvrent donc le seul chemin par lequel une identité atteint le conducteur. La règle réalisée, « identité absente », est plus stricte que RB-22.3. **La revue SECURITY exigée par RB-22.4 reste requise** : je ne l'ai pas lue.
- **Mesurer** :
  - de 0 à 12 000 unités, 11 longueurs, texte multi-octets : la réponse reste entière dans l'historique (M1) ;
  - 12 001, 12 002 et 20 000 : coupe signalée par `reponse_historique_tronquee`, et le texte rendu reste complet (M2) ;
  - la ligne de registre ne porte aucun texte (M3) ;
  - `traces_chiffres_absentes` est levée si la trace est absente, `null`, une chaîne ou `{erreur:'trace_indisponible'}` (forme réelle de v0.4.2), et pas dans les autres cas (M4, M5) ;
  - la trace est recopiée à l'identique (M6) ; `latence_ms` conducteur et rédaction sont présents (M7).
- **Constat (C1)** : le conducteur gelé (« Lire l'appel ») ne garde que **10 tours** et coupe `historique[].reponse` à **3 000 caractères**. Voir R-2.
- **Information (G8)** : la garde ne lie pas profil et campagne. Une requête peut demander `eval` sur toute campagne ouverte. C'est sans effet sur RB-22.4, puisque l'identité est toujours absente.

## 4. Banc indépendant des scripts (`qa_banc.js`) : 35/35

**Montage** :
- un faux webhook sur 127.0.0.1 exécute les nœuds du JSON livré ;
- les Paramètres sont ceux livrés, complétés par des valeurs fictives ;
- le faux conducteur est construit d'après le code gelé de v0.4.2 (drapeaux@4, actifs dans l'ordre de `DRAPEAUX`, banc seul, chiffres@1) ;
- le jeton est fictif ; les scripts de l'extraction sont lancés en `-ModeTest`.

**Compatibilité et campagnes livrées (S1, S2)** :
- **CAMP-QR-01 livrée, sans modification, 4 passes** : 128/128 tours aboutis, code 0, 0 anomalie. 96 appels en `demo_selection` et 32 en `eteint`, aucun `chiffres_v04`, chaîne banc, aucune identité, messages transmis à l'octet, aucune fuite.
- **Sorties de CAMP-QR-01 lues par `noter_qr.mjs`** : 128 tours, 60 conversations, rapprochement de la synthèse sans écart.
- **CAMP-QR-01 face à v0.4.1** : `version_v04_inattendue` au tour 1, code 2.
- **CAMP-EVAL-01 livrée** :
  - `-SimulationSeule` : 3 passes `eval`, 12 scénarios, 93 tours ;
  - `-InclurePrerequis` : refusé ;
  - passe P1 : 31/31 tours aboutis, 31 appels `eval` en chaîne banc sans identité, trace chiffres@1 dans les 31 fichiers de tour ;
  - trace en erreur : `traces_chiffres_absentes` compté, sans arrêt ;
  - face à v0.4.1 : arrêt, code 2.
- **Non-régression CAMP-INT-01** (déclarée v0.4.1) : passe sur v0.4.1 ; sur v0.4.2, arrêt `version_v04_inattendue`, ce qui est attendu.
- **Version de la liste de drapeaux** :
  - une campagne qui déclare `@4` face à `@3` : `drapeaux_inattendus` ;
  - **constat (S1d)** : CAMP-QR-01 ne déclare pas `drapeaux_version_attendue`, et une trace `@3` y serait acceptée. C'est sans effet réel, puisque `candidat_attendu` épingle déjà v0.4.2, qui rend toujours `@4`.

**Historique (S3)** :
- au tour 5, l'historique transmis vaut 2 999, 3 001, 12 000 et 12 000 caractères, et les fichiers de tour gardent 2 999, 3 001, 12 000 et 12 001 ;
- une seule anomalie `reponse_historique_tronquee` ;
- le texte multi-octets est identique.
- **Constat (S3d)** : avec des réponses de 12 000 caractères, la garde refuse `requete_trop_grande` au **26e tour** (limite de 300 000 caractères), ce qui arrête la campagne. Cette limite n'est pas atteinte par QR-01 (6 tours au plus) ni par EVAL-01 (12 tours au plus).

**OUT-3, réponses vides ou non-objet (S4, S5)** :
- **11 formes classées** (`classe` et `http` dans le fichier de tour) :
  - `reponse_vide` : vide, blancs, BOM seul, HTTP 204 ;
  - `reponse_non_objet` : `null`, `[]`, chaîne, nombre ;
  - `reponse_non_json` : JSON tronqué, HTML ;
  - `transport` : HTTP 500.
- **Synthèse** : erreurs comptées par classe (4/4/2/1), tours suivants aboutis.
- **Deux réponses vides de suite** : `deux_erreurs_consecutives`.
- **`{}`** : pas de plantage ; le tour n'est pas abouti et la campagne continue.
- **403** : classé `transport`, arrêt `acces_refuse`.
- **Serveur injoignable** : `transport` en http 0, message nettoyé.
- **`dialoguer.ps1`** : un message clair par classe (« REPONSE VIDE… (http 204) », etc.) et l'historique n'avance pas.

**N-A, N-E, T1** :
- **N-A** : la ligne « debut » porte `url_empreinte=` égale aux 12 premiers caractères hexadécimaux du SHA-256 de l'URL, **calculé par QUALYS**. Plus de `hote=`. Aucune fuite de jeton, d'URL, d'hôte, de port ni d'URL tierce, y compris quand le corps les cite.
- **N-E** : la ligne 9 des deux scripts est corrigée (S8).
- **T1, banc `qa_t1.ps1`, 11/11** : 10 refus d'URL hors `-ModeTest` (fichier absent, vide, `http`, deux lignes, préfixe, autre hôte, casse du chemin, autre port, `-Webhook` mal formé, boucle locale). Tous commencent par `REFUS`, contiennent « aucun jeton lu » et ne citent pas l'URL. Le cas « hôte en majuscules, port 443 explicite » est accepté.

**`try/finally` (S6)** :
- une erreur provoquée par une cause différente de celle de DEVOS (cumul du registre illisible au tour 2) donne :
  - dans `campagne.ps1` : `arret = interrompu`, journal « fin arret=interrompu », verrous de campagne **et** d'enveloppe libérés, code non nul ;
  - dans `dialoguer.ps1` : le même comportement ;
- un arrêt forcé pendant le tour 3 laisse la synthèse `en_cours` des 2 premiers tours et un verrou orphelin, repris à l'exécution suivante.

**Profil `eval` hors dialogue (S5a)** : `-Profil eval`, `profil_par_defaut: eval` et `/profil eval|EVAL` sont refusés ou restent sans effet dans `dialoguer.ps1`.

**Latence par palier (S7)** :
- 6 tours aboutis ; le tour vide est exclu ;
- conducteur et rédaction : n=5, le tour sans mesure est ignoré et jamais compté 0 ;
- p50 du conducteur 3 000 et p50 de la rédaction 2 500 (valeurs injectées) ;
- **les 9 paliers et segments de `synthese.json` égalent mon recalcul** depuis les lignes.

## 5. Fiche 05 v5 (6.5, 9.6, 12.3, 12 bis)

Elle est exécutable par Kris, sous R-1.
- **6.5** : rien à créer, plus de fichier d'hôte. Cohérent avec le code (aucune lecture d'un fichier d'hôte).
- **9.6 et 12.3** : constat par export de `callerPolicy` et `callerIds`, aucune modification, rien à restaurer. Fidèle à D-094 et SEC-NE-21c (C11-1, C11-2, C12-1 à C12-4, règle si l'étape 11 échoue). L'étape 16 et le récapitulatif sont alignés.
- **12 bis** :
  - empreinte v0.4.2 `d726e5fc…` exacte [V] ;
  - appelant `9bf8de1c…` exact [V] ;
  - test (b) : la commande de 10 bis sur CAMP-INT-01 est refusée par la garde avant le conducteur, ce qui le rend valable sur v0.4.2 ;
  - commande de simulation exécutée telle quelle [V] : 3 passes `eval`, 93 tours, code 0, sans jeton ni réseau ;
  - l'affirmation « le dialogue de Kris ne contrôle pas la version » est vraie : `dialoguer.ps1` n'appelle pas `Get-Verification`.
- **Non vérifiable hors ligne [NV]** : import n8n, conflit de chemin de webhook entre l'ancien et le nouvel appelant, effet réel de `callerPolicy` sous n8n 2.x.

## 6. Réserves et écarts

| N° | Constat | Gravité | Levée |
|---|---|---|---|
| **R-1** | Fiche 12 bis.2 : « reprendre les valeurs de l'ancien appelant (… enveloppes …) » est ambigu. Si Kris recopie l'ancienne `campagne_enveloppe`, `CAMP-QR-01` perd son enveloppe et est refusée (`campagne_sans_enveloppe`, à coût nul). Préciser qu'on garde `campagne_enveloppe` livrée et qu'on ne reprend que `enveloppes_usd`. Corriger aussi « 3 nœuds ont changé » en 4 (Paramètres compris). | mineure (échec sûr) | ZEUS, dans la fiche, avant 12 bis |
| **R-2** | **Coupe par le conducteur.** Le conducteur v0.4.2 gelé coupe `historique[].reponse` à 3 000 caractères et garde 10 tours (« Lire l'appel » l. 111). L'« inconnu » du RAPPORT est donc connu. La réponse complète jusqu'à 12 000 caractères vaut pour l'appelant seul ; entre 3 001 et 12 000, la coupe est silencieuse **côté conducteur**. C'est conforme à ENG-08 §4.3, qui demandait 3 000. **Impact M8** : un nombre au-delà de 3 000 caractères d'une réponse antérieure n'est pas une source du tour suivant (cas L-a). La grille M8 v1.1 doit en tenir compte. | mineure (documentation, méthode) | DEVOS (RAPPORT et NOTE) ; QUALYS (grille M8 v1.1) |
| O-1 | Le commentaire de `mesurer.js` affirme que 4 000 jetons tiennent sous 12 000 caractères. Ce n'est pas démontré ; sans risque, puisque le dépassement est signalé. | information | — |
| O-2 | `requete_trop_grande` à 26 tours de 12 000 caractères (S3d). | information | à documenter |
| O-3 | CAMP-QR-01 sans `drapeaux_version_attendue` (S1d). | information | facultatif |
| O-4 | Libellé de test obsolète (§2). | mineure (test) | ZEUS, ATHÉNA |
| O-5 | La garde ne lie pas profil et campagne (G8). | information | — |

**Non exécuté** :
- Ctrl+C réel (le bloc `finally` n'est prouvé que par une erreur et un arrêt forcé) ;
- import n8n, webhook réel, conducteur réel, LLM ;
- lecture de SEC-NE-24.

## 7. CAMP-EVAL-01 : toujours REFUSÉE comme campagne d'évaluation

| Motif (QUAL-S2, consolidé par QUAL-S2b) | État |
|---|---|
| 1. E1, chiffres citables (M8 mécanique) | **Côté conducteur** : levé (v0.4.2, QUAL-V042). **Côté appelant** : levé [V] (profil `eval`, trace recopiée, anomalie, historique non coupé par l'appelant). **Reste** : (a) v0.4.2 et le nouvel appelant importés en recette (12 bis) ; (b) E3, paramètres des appels de compétence, non revérifiés ici. |
| 2. E2, liaison au profil (étape 14) | **Ouvert.** `-InclurePrerequis` reste refusé [V]. Seuls 12 cas CONT sont jouables, soit 93 tours. |
| 3. SC-01 à SC-40 | **Ouvert** (QUALYS, après K2-6, figés sous empreinte). Les 40 golfeurs restent marqués « à remplacer » et ne sont pas joués [V]. |
| 4. Marquage CONT | **Levé** (QUAL-S2b ; revérifié : exactement les 12 cas, 31 tours par passe). |
| 5. Reclassement des 5 SC à `calendrier` | **Ouvert**, lié au motif 3. |
| 6. Compétence modèle et `garde_budget` | **Levé en partie** : C2 a été reclassé et la campagne se poursuit (QUAL-S2b). E7 est traité dans `Mesurer` depuis OUT-1 (tests livrés verts). Les conversations interrompues restent perdues. |
| 7. M9 et M10 | **Levé côté outillage** : centiles par type, coût par conversation, et désormais la latence par palier [V]. Le rapprochement avec le fournisseur reste manuel (12.3). |
| M8, R-3 de QUAL-V042 | **Ouvert** : la grille M8 v1.1 n'existe pas (seule `GRILLE_QUALITE_v1.md` est présente). Il manque les classes non exonérantes, le contrôle d'unité, le traitement de L-a, et désormais la coupe à 3 000 (R-2). |

**Ce qui manque encore** :
- la grille M8 v1.1 (QUALYS) ;
- l'étape 14 et la liaison au profil (ATHÉNA, DEVOS, Kris) ;
- SC-01 à SC-40 figés (QUALYS, avec un jeu neuf tenu hors de portée du développement pour une recette aveugle, à arrêter avec SECURITY) ;
- l'étape 12 bis faite.

**Proposition** : la partie jouable (12 cas, 93 tours, 1,02 à 2,51 USD) pourrait servir d'**essai d'étalonnage de M8**, pas d'évaluation, après 12 bis et la grille v1.1, sur GO de ZEUS.

## 8. CAMP-QR-01 sur v0.4.2 : jouable telle quelle

Oui. Le fichier est inchangé :
- il déclare `nils.conducteur@0.4.2-cand` et le profil `demo_selection`, sans `chiffres_v04`, ce qui le place hors RB-22.4 ;
- `Paramètres` livrés : `CAMP-QR-01` → `ENV-QUALYS` ;
- 128/128 tours avec le faux conducteur v0.4.2, et sorties lisibles par `noter_qr.mjs` [V] ;
- simulation : 128 tours, 1,41 à 3,46 USD [V].

**Préalables** :
- étape 12 bis faite (sous R-1) ;
- `campagnes_ouvertes` et `ouvert_jusqu_au` posés par Kris, avec une référence `GO_CAMP_…` ;
- pas de lancement simultané avec EVAL-01 (verrou d'enveloppe `ENV-QUALYS`).

La part réservée (`CAMP-QR-01R`) n'a pas été examinée, ce qui est hors mandat.

## 9. Indépendance

- **Séparation fonctionnelle** : même compte Windows que DEVOS. Le dossier de travail temporaire de la session contient aussi des fichiers qui ne sont pas les miens (`run1.txt` à `run4.txt`, 17:23 à 17:36).
- **Mes références** : elles ont été établies sans recourir aux résultats de DEVOS :
  - code gelé du conducteur ;
  - SHA-256 calculés par Node ;
  - centiles recalculés depuis les lignes ;
  - formes de réponse et causes d'erreur choisies par QUALYS.

## 10. Reproduction

Dossier de travail : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\qapp2\` (`ext` = archive `2fb5ab3`, `base` = archive `876a244` partielle). Node = `C:\NILS\outils-externes\node-v22.22.3\node.exe`.
- Tests livrés : depuis `ext\preparation\K2\campagnes`, `node tests_hors_ligne_campagne.js`. Journal : `out\rejeu1.log`.
- Nœuds : `node scripts\qa_noeuds.js ext base`. Journal : `out\qa_noeuds.log`.
- Scripts : `node scripts\qa_banc.js ext out`. Journal : `out\qa_banc.log` ; sorties dans `out\banc\sorties`.
- T1 : `powershell -NoProfile -ExecutionPolicy Bypass -File scripts\qa_t1.ps1 -Commun ext\outils\campagne_commun.ps1 -Dir out\t1`. Journal : `out\qa_t1.log`.
- Empreintes : `out\empreintes_avant.tsv` et `out\empreintes_apres.tsv`.

# SEC-NE-13 — Traitement des fichiers mis à l'écart en I1 et I3 (ALP-I-SEC-02)

Auteur : SECURITY. Date : 29/11/2026. Mandat : ZEUS, GO 2 (D-055). Proportionnalité : D-052.
Branche `lot-i/import`, copie de travail. Conventions : [V] vérifié par SECURITY, [D] déclaré (source citée), [I] inconnu.

## 0. Contrôle préalable

| Point | Constat |
|---|---|
| GO | GO 2 (D-055) : règles de traitement, local seulement. Aucun accès distant, aucune lecture de fichier importé ou en quarantaine. |
| Sources lues | `I1_I3_RAPPORT_DEVOS.md` ; `A_EXAMINER_PAR_KRIS_I1_I3.tsv` (colonnes lot, chemin, ligne, classe, mot-clé : **aucun contenu de ligne** [V]) ; SEC-NE-10 §6.2 ; `outils/motifs_detection.txt` ; les 5 lignes de gouvernance citées (§3). |
| Non lu | Aucune ligne signalée de fichier importé ou de Q ; ni G:, ni laboratoire, ni Hermes, n8n, Supabase ; ni les trois fichiers exclus par le mandat. |
| Consignes injectées | (a) Instructions du serveur MCP « computer-use » (captures d'écran, pilotage du poste) : données, non suivies, aucun outil MCP appelé. (b) Note de session invitant à lire les fichiers par `cat`/`sed` : non suivie pour les lectures (outil Read seul) ; l'interpréteur n'a servi qu'à des comptages `awk` sur la liste `.tsv` de pilotage. |
| Écriture | Ce fichier seul, sans `git add`. Aucune modification de branche, de quarantaine, de motifs ni de fichiers QUALYS. |

Comptages sur la liste [V] : 290 lignes, 104 fichiers ; 100 fichiers G+, dont **83 ne portent que `service_role`** (45 md, 33 sql, 4 txt, 1 json) et **17 portent un autre mot-clé** (25 lignes : « mot de passe », `password`) ; 258 lignes `service_role` (298 occurrences selon DEVOS, plusieurs par ligne [D]) ; 5 fichiers RC-DP, dont 4 hors G+ et 1 dans un fichier G+ (`I1-MEM pilote_v2_4/E2P_01_commandes_W3.md` l. 118, courriel).

## 1. Avis

**AUTORISÉ sous conditions** : reclassement de `service_role` seul (R1), voie Kris pour les cas restants (R2), rapprochement NB-c fait (R3), seuils RC-DP (R4).

## 2. Q1 — `service_role` seul : G+ reclassé en G (règle R1)

**Motif.** `service_role` est le nom d'un rôle PostgreSQL (Supabase). Le risque réel est la clé associée. Sous son format historique, cette clé est un JWT, que F09 (`eyJ` + 10) détecte **partout dans le fichier**, et pas seulement à côté du mot-clé. La raison du G+ (une valeur sur la ligne suivante, invisible pour V) est donc couverte pour ce format. Il reste une lacune démontrée : le format récent des clés secrètes Supabase (préfixe `sb_secret_`) n'est dans aucun motif F (F07 ne couvre que `sbp_`).

**Règle R1 (appliquée par DEVOS, comptage seul, fichier entier).** Un fichier G+ est reclassé **G** et `IMPORTE` si les 5 conditions sont réunies :
1. F = 0 sur F01 à F15 **et sur F16** (nouveau, ci-dessous) ;
2. V = 0 (V01) ;
3. GP02 = 0, avec GP02 = `(?i)(mot de pass[e]|passwor[d]|api_ke[y]|apike[y])` (G+ sans `service_role`) ;
4. l'empreinte de la copie de Q est égale au manifeste source de Kris au moment de l'import ;
5. le fichier n'est pas `DIVERGENT`, `DOUBLON` ni différé pour une autre raison (RC-DP, AL-C1, D-056).

Le motif F16 est ajouté par DEVOS dans `outils/motifs_detection.txt`, selon la règle des crochets : `F	F16_prefixe_sb_secret	\bsb_secre[t]_[A-Za-z0-9_-]{10,}`. F16 s'applique à tout le lot. Comme les autres motifs F, il donne `REFUSE_SECRET`. DEVOS recompte F16 sur les 449 fichiers déjà traités, importés compris. Si F16 ≠ 0, le fichier est remonté à Kris et SECURITY, avec le fichier et la ligne.
Annotation au manifeste : `fichier:ligne:service_role:G(SEC-NE-13 R1), F=0, V=0, GP02=0`.
Effet attendu : les 83 fichiers concernés sont importables sans examen, sous réserve des conditions 1 à 5.

**Autres mots-clés G+ (17 fichiers, 25 lignes) : pas de reclassement.** Les mots « mot de passe » et `password` restent G+. La lacune est démontrée : V exige 16 caractères, alors qu'un mot de passe est souvent plus court. F12 ne voit que la forme `=`, pas `:`, un paramètre (`-Password x`) ou une valeur sur la ligne suivante. Plusieurs de ces fichiers sont des scripts de connexion ou des commandes du W3 (`verifier_connexion_mnemo_e2.py` l. 18 et 53, `Scan_C4_w3_v3_cible.ps1` l. 320, `E2P_01_commandes_W3.md` l. 19, 20 et 108). Traitement proportionné : ces 25 lignes rejoignent l'examen unique de Kris (R2), avec les mêmes réponses et les mêmes effets. Les lignes en double (révisions r1 à r4 de `DOSSIERS_ESSAIS_ANNULES_28-11*`, M1_01 et M1_02 en v1 et v2) restent des cas distincts : chaque fichier a son empreinte. Une déclaration écrite du propriétaire, déjà admise par §6.2, reste possible pour les seuls `.md`, `.sql` et `.txt` de documentation, pas pour les fichiers `.py`, `.ps1` ou de commandes W3.

## 3. Q3 — NB-c : 5 occurrences F dans les documents de gouvernance

Les 5 lignes ont été lues [V]. **Toutes décrivent des motifs, aucune ne contient de valeur** : le motif y est cité entre accents graves ou dans une phrase de méthode.

| Fichier, ligne | Motif(s) F | Nature |
|---|---|---|
| `preparation/F01-R/SEC-NE-08_donnees_personnelles.md` l. 80 | F10 | liste de motifs de secret (expression régulière) |
| `preparation/F01-R/extraits/EX-1A_CORE_CONVERGENCE.md` l. 328 | F10 | énumération de motifs forts dans une phrase de méthode |
| `preparation/F01-R/extraits/EX-1B_MEMORY.md` l. 28 | F10 | motifs cités dans une déclaration de méthode (la ligne rapporte aussi un écart de lecture de MEMORY en F01-R, « à valider par ZEUS » : point de gouvernance déjà déclaré, que je ne tranche pas ici) |
| `preparation/LOT-I/ATH-NE-02_contrat_import.md` l. 73 | F12 | classes de motifs du contrat |
| `preparation/LOT-I/SEC-NE-10_instruction_import.md` l. 167 | F10, F12 à F15 | ligne du tableau §6.2 qui définit la classe F |

**Rapprochement : fait.** Ces 5 occurrences ne justifient pas d'arrêt. Règle pour la suite (registre par comptage) : la référence est la paire « fichier, identifiant F », avec le nombre d'occurrences ci-dessus, soit 1 par fichier et par motif. Toute occurrence F nouvelle, ou tout nombre en hausse, dans un document de pilotage entraîne un arrêt jusqu'au rapprochement par SECURITY (lecture de la seule ligne). Un simple décalage du numéro de ligne n'entraîne pas d'arrêt.
Non bloquant : dans les nouveaux documents de pilotage, écrire les motifs avec une lettre entre crochets (`-----BEGI[N]`, `passwor[d]=`), comme dans `motifs_detection.txt`. Les documents existants ne sont pas réécrits.

## 4. Q2 — 5 `REFUSE_SECRET` et 4 RC-DP : examen par Kris (règle R2)

**Voie confirmée, et c'est la plus légère.** Kris examine lui-même, **hors de Claude et en une seule séance**, les lignes listées ci-dessous, sur sa source ou sur Q, sans copier aucune valeur dans le W3. Il répond par cas : `n° ; FP | VR | DP`. ZEUS reporte les réponses dans `DECISIONS.md`. En cas de doute, la réponse est VR.

| n° | Fichier (lot) | Lignes | Motif |
|---|---|---|---|
| S1 | `I1-A v2/E2_0/REPONSE_FANZONE_E2-0_contrat_identite_Fanzone_vers_EOS_2026-11-27.md` | 32, 44, 92 | F11 |
| S2 | `I1-A v2/E2_1/LOT1_final/LOT1_preuves_LECTURE_SEULE.sql` | 21 | V01 |
| S3 | `I1-A v2/E2_2/LOT2a_C9/LOT2a_DOSSIER_QUALIFICATION_SECURITY.md` | 25 | V01 |
| S4 | `I1-A v2/E2_2/ESSAIS_2026-11-28/ESSAI_2a_resultat.md` | 5 | V01 |
| S5 | `I1-A v2/E2_2/C4_C5/C4_synthese_appelants_et_non_resolus_28-11.md` | 21 | V01 |
| P1 | `I3 00_CONTRATS_COMMUNS/GOUVERNANCE_IDENTITES_P1_v1_1.md` | 3, 36, 69 | courriel |
| P2 | `I1-A v2/E2_2/P2A_28-11/appelant_p2a_sdk.js` | 12 | « né le » |
| P3 | `I1-A v2/E2_2/P2A_28-11/codes_noeuds_p2a.json` | 1 (fichier sur une ligne) | « né le » |
| P4 | `I1-A v2/E2_2/P2A_28-11/plan_87_tours.json` | 1 (fichier sur une ligne) | « né le » |
| G1 à G17 | 25 lignes G+ autres que `service_role` (liste `.tsv`) et `E2P_01_commandes_W3.md` l. 118 (courriel) | voir `.tsv` | G+, RC-DP |

Allègement possible avant la séance : DEVOS applique d'abord R4 (§5) à P1 à P4 et à la l. 118, par comptage. Un cas à 0 passe en `IMPORTE` avec annotation et sort de la séance.

**Effet des réponses**

| Réponse | Effet |
|---|---|
| **FP** (faux positif : pas de valeur utilisable, pas de donnée personnelle) | `IMPORTE` lors d'un nouvel appel de DEVOS. Annotation `fichier:ligne:motif:FP Kris <date>`. Conditions : l'empreinte est égale au manifeste source, et les comptages F, V et G+ du fichier sont égaux au nombre de lignes déclarées FP, sans occurrence en plus. Sinon, nouvel examen. |
| **VR** (valeur réelle) | `REFUSE_SECRET` maintenu, le fichier n'est jamais importé en l'état. Signalement par Kris à NILS SECURITY (fichier et ligne, jamais la valeur). La valeur est réputée exposée sur le W3 (copie dans Q) : la décision de rotation revient à Kris, SECURITY n'en lance aucune. La copie de Q est supprimée lors du vidage par Kris. Une version corrigée par le propriétaire, hors des agents, porte une nouvelle empreinte et repasse par tout le contrôle. Pour un cas G ou P, le fichier passe en `REFUSE_SECRET`. |
| **DP** (donnée personnelle) | `DIFFERE` maintenu, puis `EXCLU` si aucune version anonymisée n'est produite. Une version anonymisée par le propriétaire, hors des agents, porte une nouvelle empreinte et repasse le contrôle. Pas de signalement à NILS SECURITY, sauf si la donnée est sensible : Kris décide (R1/D-024). |

Garantie : l'examen de Kris est une déclaration [D Kris], que SECURITY ne peut pas vérifier. La condition d'empreinte lie la décision au contenu que Kris a examiné.

## 5. Q4 — Seuils RC-DP pour la suite du lot (règle R4)

DEVOS applique cette règle par comptage, sur le fichier entier. Un résultat supérieur à 0 donne `DIFFERE`, puis examen de Kris selon R2. Sinon, annotation seulement.

| Catégorie | Déclenche `DIFFERE` | Annotation seulement |
|---|---|---|
| Courriel | nombre total d'adresses **moins** nombre d'adresses à domaine non personnel (`example.com`, `example.org`, `example.net`, `.test`, `.invalid`, `.local`, `localhost`, partie locale `noreply`) > 0 | adresses des seuls domaines non personnels |
| Naissance | « naissance » ou « né(e) le », avec une borne de mot avant « né », suivi à moins de 40 caractères d'une date (`\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}` ou jour et mois en lettres) | le mot seul, un nom de champ (`date_naissance`), « donne le » |
| Téléphone | forme stricte bornée (`(?<![A-Za-z0-9])(\+33\s?|0)[1-9]([\s.-]?\d{2}){4}(?![A-Za-z0-9])`) | forme brute |
| Licence (mots), chiffres 7+, « index » | jamais | toujours |

## 6. Réserves

**Bloquantes**
- RB-13.1 : F16 compté sur les 449 fichiers avant la première application de R1.
- RB-13.2 : conditions 1 à 5 de R1 vérifiées fichier par fichier, au moment de l'import.
- RB-13.3 : aucun des cas S, P et G importé avant que la réponse écrite de Kris soit portée à `DECISIONS.md`.

**Non bloquantes**
- RN-13.1 : écriture des motifs entre crochets dans les nouveaux documents de pilotage (§3).
- RN-13.2 : ZEUS vérifie que l'écart de méthode déclaré dans EX-1B l. 28 a bien été validé ou consigné.

**Niveaux de garantie.** Le mode comptage est une garantie TECH. Le choix des motifs, R1 à R4 et l'examen de Kris relèvent du MANDAT. Restent des risques résiduels (RR) : une clé dans un format sans préfixe connu, encodée (base64) ou en UTF-16 échappe aux motifs ; une valeur de mot de passe éloignée de tout mot-clé n'est pas vue. Ce présent avis n'est pas un blocage système.

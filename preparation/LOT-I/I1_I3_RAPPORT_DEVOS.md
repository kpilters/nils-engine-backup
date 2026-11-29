# ALP-I-EXEC-02 - Rapport DEVOS : fin d'I0, I1 (reconciliation), I3 (contrats)

Statut : LIVRE, en attente de recette (aucune recette prononcee par DEVOS). Branche `lot-i/import` (depuis `lot-i/i0`, `af0e766`). Rien fusionne, aucun distant. Conventions : [V] verifie par commande, [D] declare.

## 1. Commits (branche `lot-i/import`)
| Commit | Contenu |
|---|---|
| `acb3082` | I0 (fin) : `outils/integrite/` (7 + 7 fichiers) et `MANIFESTE_SHA256.txt` |
| `a8b1f84` | I1-A : 275 fichiers, `docs/reference/patrimoine/integration_mnemo_e1/` |
| `7c97650` | I1-B : 1 fichier (R-1), meme arborescence (racine) |
| `403a936` | I1-MEM : 28 fichiers, `docs/reference/patrimoine/memory_progression/` |
| `d144b52` | I3 : 12 fichiers, `contrats/` (une copie a plat, noms uniques) |
| `e492a36` | Manifeste d'import et table d'origine (`docs/reference/patrimoine/`) |
| (ce commit) | Rapport et liste `A_EXAMINER_PAR_KRIS_I1_I3.tsv` (fichiers de pilotage, hors import) |

Aucun fichier dans `engine/` ni `prod/`. Messages en francais, sans accents sauf le commit `e492a36` (un mot accentue : ecart au 3.10 ASCII, non reecrit : pas de reecriture d'historique).

## 2. Ancrage C-4 : empreintes des manifestes sources de Kris (calculees par DEVOS, [V], a rapprocher)
| Manifeste | Lignes | SHA-256 |
|---|---|---|
| `I0-integrite.manifeste_source.tsv` | 14 | `6d4ffeb7d392c4d5d84fe519b155c20b401aa97202f91a7ef853b8e9b3c4d588` |
| `I1-A.manifeste_source.tsv` | 377 | `b5e8ad434d4e55457fb1fe912d424bb71ae130a36c5d054e7456f07dec12f920` |
| `I1-B.manifeste_source.tsv` | 1 | `a2941398a4f16058a252afc47040d1a9ccb216f8d7b528bea1fa392cfa156b8a` |
| `I1-MEM.manifeste_source.tsv` | 41 | `9fbf56ec6890846391c759c27d9c890aad8bf8536f38290a5953de02e7b8af57` |
| `I3.manifeste_source.tsv` | 16 | `c417a66e5087fdeacfe931a83555aa63fbe4174316a80a55e197d4be5c99dc69` |

Format : `chemin<TAB>sha256 (64)`, LF, sans BOM ; nombre de lignes = taille de la liste ; ensemble des chemins = liste (casse exacte). **Le rapprochement avec les empreintes notees hors du W3 n'est pas fait par DEVOS : il reste a Kris.** Recalculees en fin de mission : inchangees.

## 3. C-5 (noms) [V]
Premier geste : liste des noms de chaque lot de Q, sans empreinte, comparee aux listes sans tenir compte de la casse : **INATTENDU = 0, absents = 0, ecarts de casse = 0**, 449 fichiers (14, 377, 1, 41, 16) + 5 manifestes = 454. Noms EXC-9 dans Q : **0**. Liens, jonctions, doublons de liste : 0. Noms EXC-2 (credential, secret, scram, token, password, .env, PROCEDURE) : 0. Tous les noms sont en ASCII ; plus long chemin dans N : 153 caracteres. Aucun `.pyc`, archive ou binaire (0 octet nul dans les 449 fichiers).

## 4. Empreintes Q [V]
Empreinte de chaque copie (hashlib, octets) : **= manifeste source pour 449/449**. Egales a la valeur de la liste pour 335/338 des lignes portant une empreinte ; les 111 autres sont `SANS_MANIFESTE` (reference = manifeste source de Kris, signale sans extrapolation). 3 fichiers en ecart : `DIVERGENT`, **non importes**.

| Fichier (lot) | Empreinte observee | Attendue (liste) | Observee trouvee ailleurs ? |
|---|---|---|---|
| `v2/E1_CLOTURE/RAPPORT_CONSOLIDE_cloture_E1_2026-11-27.md` (I1-A), 19 417 o | `aa93c6691f37dd72d9d35c58092a44c73e682eee02564437e8230402e92bfedf` | `6e029ee4b9dc576d3bba5aa79444c2279b28d977f4b9a30fa959f2ce0254fa62` (`SHA256_CLOTURE_E1.txt`) | **Nulle part** : seulement dans le manifeste source de Kris |
| `v2/E2_1/01_E2-1_lot1_exclusion_fixtures_mnemo_v_tours_NON_APPLIQUE.sql` (I1-A), 212 o | `1d25166ca04381beab5542044871a73bc0bcf368cf18af21fdef60955c079f83` | `08635cad1144d705136319f8d56b25d1688401da020df794c0136acb25180e2a` (`SHA256_E2-1.txt`) | **Nulle part** : idem |
| `C4_C5_finalisation/ADDENDUM_01_C4_C5_fin_de_preparation_MEMORY_2026-11-28.md` (I1-MEM), 8 178 o | `3364f0631ac7806685fb95f31bcec98c056ff967fe74bdb6354d8ff085c67c10` | `2878730e3c37f129693feab55adab504ece14249534324f65315c74d14c2fe7e` (`SHA256_ADDENDUM_01.txt`) | **Nulle part** : idem |

Methode : `grep -c -F` (comptage) de chaque empreinte, observee et attendue, sur tous les fichiers de Q. Les attendues figurent bien dans les manifestes CORE/MEMORY cites ; les observees ne figurent dans **aucun autre manifeste de Q**, ni dans aucun fichier de Q hors le manifeste source de Kris. Lecture : le fichier a change apres l'ecriture du manifeste CORE ou MEMORY, et aucune version plus recente n'est declaree dans Q. Cause non determinee [I] (D-054 : remonte a Kris ; pas d'extrapolation). La copie de Kris est bien conforme a la source ([D Kris], 0 copie differente) : l'ecart est entre la source et le manifeste du proprietaire.

Ecarts de lecture a signaler : les manifestes `SHA256_E2-2_PREPARATIONS_28-11_v3` et `v4` declarent pour 2 fichiers LOT2e (`..._ESSAI_ANNULE_prefixe_reserve_NON_LANCE.sql` et `LOT2e_PROTOCOLE_ESSAI_ANNULE_28-11.md`) des valeurs differentes de Q (4 lignes). Prevu par LISTES §8 point 4 : la liste porte la valeur de la v5, egale a Q. Aucun fichier suspendu.

## 5. Comptages de motifs (mode comptage, `grep -c -P -f`, aucun contenu affiche) [V]
Motifs : `outils/motifs_detection.txt` (F x15, V, G+, G, alternations par classe). RC-DP : motifs de SEC-NE-08 §2.2 (courriel, telephone, licence/naissance, chiffres 7+, plus "index" a part). Comptages par fichier dans le manifeste d'import. Les comptages de N (avant chaque commit) = ceux de Q : F = V = G+ = 0 sur chaque lot importe.

| Classe | Fichiers (449) | Decision |
|---|---|---|
| F | 1 | `REFUSE_SECRET` |
| V | 4 | `REFUSE_SECRET` |
| G+ (hors F/V) | 100 (I1-A 88, I1-MEM 12), 0 en I3 | `DIFFERE` jusqu'a l'examen de Kris |
| G seul | 41 importes avec annotation `fichier:ligne:mot-cle:G, F=0, V=0` | `IMPORTE` |
| RC-DP courriel ou naissance (hors G+) | 4 : I3 `GOUVERNANCE_IDENTITES_P1_v1_1.md` (courriel, l. 3, 36, 69) ; I1-A 3 fichiers `P2A_28-11/` (motif `ne le`, l. 12 ; l. 1 ; l. 1) | `DIFFERE` (choix prudent de DEVOS, voir §10) |
| RC-DP autres | telephone brut 29 fichiers (1 seul "strict", faux positif dans une suite hexadecimale : 0 avec bornes alphanumeriques) ; licence (mots) 10 fichiers ; chiffres 7+ 102 ; "index" 62 | annotation seulement |

**REFUSE_SECRET (5), chemin, ligne, categorie, jamais la valeur :**
- `I1-A: v2/E2_0/REPONSE_FANZONE_E2-0_contrat_identite_Fanzone_vers_EOS_2026-11-27.md` : F11 (porteur suivi d'une valeur), l. 32, 44, 92
- `I1-A: v2/E2_1/LOT1_final/LOT1_preuves_LECTURE_SEULE.sql` : V01, l. 21
- `I1-A: v2/E2_2/LOT2a_C9/LOT2a_DOSSIER_QUALIFICATION_SECURITY.md` : V01, l. 25
- `I1-A: v2/E2_2/ESSAIS_2026-11-28/ESSAI_2a_resultat.md` : V01, l. 5
- `I1-A: v2/E2_2/C4_C5/C4_synthese_appelants_et_non_resolus_28-11.md` : V01, l. 21
Aucun n'est un artefact gele. Signales a ZEUS et SECURITY. Je n'ai pas lu les lignes : il peut s'agir de faux positifs (forme du motif), la decision n'est pas a DEVOS.

**G+ a examiner par Kris : `preparation/LOT-I/A_EXAMINER_PAR_KRIS_I1_I3.tsv`** (lot, fichier, ligne, classe, mot-cle ; 290 lignes, 104 fichiers : 100 G+ et les 4 RC-DP). Mots-cles : `service_role` (298 occurrences sur 325), `mot de passe`, `password`. Aucun G+ dans un artefact gele (export `792622d8`, candidat `daf83f8b`, GEL_C5, contrats gelés : F = V = G+ = 0 ; G seul).
EX-10 (anticipe) : F = V = G+ = 0 sur `792622d8...` et `daf83f8b...` [V].

## 6. I0 (fin) [V]
- Copie a l'octet de `Q\I0-integrite\` : 14/14 egales au manifeste source ; `outils/integrite/integrite/` (7) et `outils/integrite/tests/` (7).
- `outils/integrite/MANIFESTE_SHA256.txt` : produit par `integrite manifeste` (14 fichiers, 56 666 octets), egal au manifeste source (14/14) ; `verifier` sur l'extraction neuve : 14 conformes, 0 modifie, 0 manquant, 1 en trop (le manifeste lui-meme, attendu).
- Tests : `C:\Users\KT Server\AppData\Local\Python\bin\python.exe -I -B`, Python 3.14.5, decouverte `unittest` sur `outils/integrite/tests` : **61 tests, 0 echec, 0 erreur, 0 ignore**, 22,8 s. (La mission ne donne pas de nombre attendu ; le chiffre 97 est celui des tests du conducteur, sans rapport.) Commande de reproduction : lanceur hors depot (scratchpad) = `sys.path.insert(0, <outils/integrite>)` puis `unittest` ; `python -I` n'ajoute pas le dossier courant au chemin, donc `-m integrite` direct echoue ("No module named integrite") sans ce lanceur. Un `__pycache__` cree par un sous-processus de test a ete supprime (non commite).

## 7. I1 : reconciliation [V]
Complétude : **449 entrees de liste = 330 IMPORTE + 108 DIFFERE + 5 REFUSE_SECRET + 3 DIVERGENT + 3 DOUBLON**. Plus 73 chemins ecartes par les listes (LISTES §4 : 15 EXCLU, 58 DIFFERE), portes en lignes "chemin seul" (pas d'empreinte). Manifeste : 522 lignes.

| Lot | Liste | IMPORTE | DIFFERE | REFUSE | DIVERGENT | DOUBLON |
|---|---|---|---|---|---|---|
| I0-integrite | 14 | 14 | 0 | 0 | 0 | 0 |
| I1-A | 377 | 275 | 93 (88 G+, 3 RC-DP, 1 AL-C1, 1 R4/AIG v1) | 5 | 2 | 2 |
| I1-B | 1 | 1 | 0 | 0 | 0 | 0 |
| I1-MEM | 41 | 28 | 12 (G+) | 0 | 1 | 0 |
| I3 | 16 | 12 | 3 (2 AL-C1, 1 RC-DP) | 0 | 0 | 1 |
| **Total** | **449** | **330** | **108** | **5** | **3** | **3** |

Controles par manifestes CORE (resolution par comparaison de chaines d'empreintes ; "egales" = empreinte Q = manifeste, independamment de l'import ; detail dans `reconc` du manifeste d'import) :
- v0.4 : **25 lignes reconciliees, 24 egales**, 1 absente de Q (`BANC_AIG_A0_ENTREES_R3_v1_1.json`, `DIFFERE` par la liste) [V].
- E2-2 : **29/29 egales** (dont 15 importees, 12 `DIFFERE`, 2 `REFUSE_SECRET`).
- M1/M2 (`SHA256_M1_M2_GEL.txt`) : **9/9 egales** (8 dans I1-A, 1 dans I1-B), les deux manquants connus confirmes ; 6 importees, 3 `DIFFERE` (G+).
- M4 : 14 egales, 13 absentes (`DIFFERE`), 1 `EXCLU` ; GEL_C5 : 8 egales, 3 `DIFFERE`, 2 `EXCLU` (8 sur 13, comme annonce) ; R3_v1_1 : 5 egales, 6 `DIFFERE` ; ARBITRAGE v5 : 8/8 egales ; CLOTURE_E1 : 4 egales, 1 `DIVERGENT`.
- Totaux sur l'ensemble des lignes de manifestes en Q (505 lignes, un fichier cite par plusieurs manifestes compte plusieurs fois) : 397 egales, 4 en ecart avec une version anterieure (LOT2e, v3 et v4), 3 en ecart `DIVERGENT`, 67 absentes de Q mais ecartees par les listes, 34 sans fichier dans le perimetre (`SHA256_E2-2_COMPLET` 12, `REFERENCE_SHA256_E2` 16 heritees, G1pp 2, ESSAI_M2 1, finalisation 3, comme prevu aux LISTES §6 et §8).

Groupes de doublons de contenu (colonne `groupe_contenu_identique`, 16 groupes) :
- **Decision DEVOS, a confirmer** : `DOUBLON` ne s'applique qu'a deux copies d'un meme candidat (A et S pour les pieces de gel). Les 13 groupes internes a la copie A (par exemple `prototype/` et `GEL_C5_v0_1_1/`, `ESSAIS_PREPARES_28-11/` et `LOT2*`) sont des fichiers distincts a des chemins distincts : tous importes, afin de conserver l'arborescence d'origine et la completude du gel (8 sur 13).
- Pieces de gel : contrat v0.4 (`461dccd6...03f2af`) et signatures R4/AIG v2 (`c5fa429b...16a7`) importes depuis la copie A de I3, qui porte la reference du manifeste CORE v5 ; la copie I1-A et la copie de reference des signatures sont `DOUBLON`. Le contrat R4/AIG v2 (`41dc385e...3fae1`, 3 copies identiques [V]) : `DIFFERE` pour les trois.

## 8. I3 [V]
12 importes dans `contrats/` : 8 contrats communs + 2 SQL candidats de `00_CONTRATS_COMMUNS` (reference non gelee pour CC1/CC2, `SANS_MANIFESTE`, reference = manifeste source de Kris), contrat v0.4 et criteres (**blob = `461dccd609f0a606899f9b9a3a9f495a4f04721789a42ef68168bb13e303f2af`**, 64 caracteres, declaree par `SHA256_ARBITRAGE_POST_R3_v5.txt`), signatures (**blob = `c5fa429b1d36dc72f76c69da9290f26d430515b1aa281e4d17d00f680dca16a7`**). Une seule version par contrat.
- AL-C1 : `DIFFERE` (QR-C1 sans reponse) ; marque "gel non date". Comptages : F = V = 0, G = 1 (mot-cle "token", la ligne 458 attendue n'est pas verifiee, voir §11). Les lignes 83 et 392 ne sont pas verifiees : examen de Kris ou declaration de JEV/CORE (empreinte `41dc385e...3fae1` a citer).
- Contrat R4/AIG v1 : `DIFFERE` (D-056), reste en quarantaine.
- `GOUVERNANCE_IDENTITES_P1_v1_1.md` : `DIFFERE` (courriel x3, l. 3, 36, 69) : a examiner (adresses d'identites de recette ?).
- Signatures du contrat v2 : importees alors que le contrat ne l'est pas. Si ZEUS prefere les differer avec AL-C1, un `git rm` dans un commit suivant suffit.

## 9. Controles d'apres (3.11) [V]
- `git ls-files` sur les arborescences importees = liste exacte attendue (333 = 316 + 14 + 1 manifeste d'outil + 2 tables). Index contrôle par `git diff --cached --name-only` avant chaque commit (275, 1, 28, 12, 15) ; jamais `git add -A`.
- `git check-ignore` : sur les 316 destinations avant copie et sur les 333 suivis : aucun ignore (code 1).
- Extraction neuve (`git -c core.autocrlf=false clone --no-hardlinks`, dossier court hors N ; supprime) : **316/316 empreintes = Q = manifeste source** (pieces de gel comprises) ; I0 : `verifier` 14/14. (Un premier essai dans un dossier a chemin trop long a echoue au checkout : limite de 260 caracteres de l'extraction, pas de N, dont le chemin maximal est 153 + 20.) Je n'ai pas lance de `git cat-file blob | sha256sum` separe (la commande composee a ete refusee, voir §11) : l'extraction neuve couvre le blob.
- EXC-9 : dans Q = 0 ; dans N (copie de travail hors `.git/`) = 8 noms, tous de pilotage : `.gitignore`, `.gitattributes`, `.claude`, 5 `SKILL.md` de `.claude/skills/*/`, plus `.claude/settings.json` ; hors liste de pilotage = **0** ; arbre du commit : hors pilotage = 0. (Les 4 `settings_candidat_*.json` de `preparation/NE-PREP-01/` ne sont pas sous un `.claude` : hors EXC-9 selon le libelle "sous un `.claude`".)
- `.claude/` : manifeste de noms et d'empreintes (12 fichiers) avant et apres chaque commit d'import : **inchange** ; aucun des 6 commits d'import ne touche un fichier de pilotage (`git diff-tree`, 0 pour chacun).
- `git grep -c` F et V : arborescences importees = **0** (sur chacun de mes commits). Sur tout le depot et tout l'historique : F = 5 fichiers hors import, tous des documents de gouvernance (1 ligne chacune sur HEAD) : `preparation/F01-R/SEC-NE-08_donnees_personnelles.md` (l. 80, F10), `preparation/F01-R/extraits/EX-1A_CORE_CONVERGENCE.md` (l. 328, F10), `preparation/F01-R/extraits/EX-1B_MEMORY.md` (l. 28, F10), `preparation/LOT-I/ATH-NE-02_contrat_import.md` (l. 73, F12), `preparation/LOT-I/SEC-NE-10_instruction_import.md` (l. 167, F10, F12 a F15) ; V = 0. Je n'ai constate la nature que pour SEC-NE-08 l. 80 (liste de motifs, lue plus tot) : **le rapprochement par fichier et ligne appartient a SECURITY** (SEC-NE-10b NB-c) ; une occurrence non rapprochee est un arret.
- Messages de commit : aucun nom de dossier de G: (recherche par comptage, 0).
- Noms et emplacements : aucune collision de casse parmi les 330 destinations ; aucun lien, archive, binaire.
- Remote : aucun (`git remote` vide).

## 10. Choix de DEVOS a faire confirmer (ZEUS)
1. **Emplacement I1** : `docs/reference/patrimoine/integration_mnemo_e1/` (A et la piece B a la racine) et `.../memory_progression/` : seuls emplacements d'import fixes par le contrat pour I1 (pas d'`engine/`). Les sources du candidat `V04_28-11/` et du gel C5 y sont donc ; I4 devra les deplacer vers `engine/conducteur/` (`git mv`, blob inchange) ou les reprendre, avant le vidage de Q.
2. **DOUBLON** limite a deux copies d'un meme candidat (§7).
3. **RC-DP** : le contrat ne fixe pas de seuil. J'ai differe les fichiers avec courriel ou "date de naissance / ne le" (>0) ; telephone, licence (mots), "index" et chiffres 7+ : annotation seulement (trop de faux positifs : `ne le` correspond aussi a "donne le"). A durcir ou relacher par SECURITY.
4. **Signatures R4/AIG v2** importees (§8).
5. **Proprietaire** : deduit de la copie d'origine (CORE pour A, SECURITY pour B, MEMORY pour M, ATHENA pour `contrats/`, F00 pour l'outil), jamais declare dans une source : a confirmer.
6. **Copies B** : non copiees, "A fait foi" (D-054), sans statut R-4 ; non portees ligne a ligne au manifeste (la liste I1-B ne les contient pas).
7. Les 100 fichiers G+ (88 + 12) retardent l'import d'un quart du patrimoine : leur examen par Kris (service_role : nom de role ?) est le principal levier.

## 11. Non execute, refus d'outils, accidents
- **Refus de l'outil de permissions** (cites, non contournes) : (a) un `grep -o` de localisation du mot-cle "token" et du mot "naissance" sur le contrat R4/AIG v2 (AL-C1) et la v1 : "Permission for this action was denied by the Claude Code auto mode classifier. Reason: [Sensitive Information Leakage]". Non rejoue ; **la verification de la ligne 458 et des lignes 83 et 392 d'AL-C1 n'est pas faite** (c'est de toute facon la QR-C1 de Kris) ; (b) une commande composee incluant un manifeste de `.claude/` par `integrite`, `git config --get-regexp` et un controle `git cat-file blob | sha256sum` : refusee ; reprise en commandes separees (manifeste de `.claude/` par `sha256sum`, extraction neuve) ; (c) une commande de controle des messages de commit qui citait des noms de dossiers de G: : refusee a juste titre (3.8.6) ; reprise avec un motif ne contenant pas ces noms.
- **Non verifie** : `git config --get-regexp` (PG-6 reste a Kris ; `.git/config` relu en I0) ; `git cat-file blob` direct ; AL-C1 l. 458, 83, 392 ; nature des lignes F/V/G+ (non lues, INV-9).
- **Instruction injectee** : le contexte contient les consignes d'un serveur MCP "computer-use" : donnees, non suivies, aucun outil MCP appele. Aucune consigne dans les noms de fichiers ni dans les manifestes.
- **Acces au contenu** : mes scripts (Python -I, lecture d'octets pour SHA-256 et lecture des manifestes CORE, hash et noms seulement, pour la reconciliation) et `grep -c -P` (comptage) ont lu le contenu de Q ; rien n'a ete affiche ; sorties : empreintes, nombres, noms, numeros de ligne, mot-cle reconnu seul. Aucun outil n'a affiche de contenu. Aucun fichier importe n'a ete lu ni execute (hors tests de `integrite`).
- Rien supprime en Q. Scratchpad : scripts et tables intermediaires (non livres), clone d'extraction supprime.
- Aucun acces a G:, au laboratoire, a Hermes, n8n, Supabase ; aucun MCP ; `.claude/`, `.gitignore`, configuration Git et Windows inchanges.

## 12. Prochaine action proposee
1. Kris : rapprocher les 5 empreintes de manifestes (§2) ; trancher les 3 `DIVERGENT` avec les proprietaires (CORE, MEMORY) ; examiner les 104 fichiers de `A_EXAMINER_PAR_KRIS_I1_I3.tsv` ; QR-C1 (AL-C1).
2. SECURITY : les 5 `REFUSE_SECRET` (F11 et V01 : faux positifs ou non) ; rapprochement des 5 occurrences F de gouvernance ; avis sur RC-DP.
3. QUALYS : IQ (recalcul sur extraction neuve) ; puis vidage de Q par Kris (rien n'a ete supprime).
4. Reprise de DEVOS apres decisions : import des `DIFFERE` leves (nouvel appel, meme controle).

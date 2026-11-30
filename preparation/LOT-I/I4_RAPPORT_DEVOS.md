# ALP-I4-IMPORT - Rapport DEVOS : complements I1/I3 (D-060) et import des fichiers du conducteur (I4, 5.5.1)

Statut : LIVRE, en attente de recette (aucune recette prononcee par DEVOS). Branche `lot-i/i4` depuis `main` `10cb893`. Rien fusionne, aucun distant (`git remote` vide). L'execution de l'assemblage et des 97 tests (5.5.2) n'est pas lancee : ni `node`, ni assemblage, ni test du conducteur. Conventions : [V] verifie par commande, [D] declare.

## 1. Commits
| Commit | Contenu |
|---|---|
| `3892159` | 17 fichiers classes FP par Kris (S1-S5, G1-G5, G10-G14, G16, G17), emplacements de l'I1 |
| `c67fe36` | AL-C1 (contrat R4/AIG v2), `contrats/` |
| `6df2d6e` | Manifeste et table : complements, VR, DP, RN-14.1 |
| `e566ec3` | I4 : 34 `git mv` vers `engine/conducteur/` (68 chemins dans l'index : 34 A + 34 D, empreintes inchangees) |
| `1f5ef39` | Manifeste et table : nouvel emplacement, banc AIG A0 marque BLOQUE RB-9 |
| (ce commit) | Ce rapport |

Messages en ASCII [V]. Chaque message se termine par la ligne demandee par le mandat (`Claude Opus 5.5`) et par la ligne d'attribution du harnais (`Claude Sonnet 5.5`) : deux lignes, ecart a arbitrer par ZEUS. Aucun des 5 commits d'import ne touche `.claude/`, `.gitignore`, `.gitattributes` ni `DECISIONS.md` [V `git diff-tree`, 0 chacun].

## 2. Complements D-060
Ancrage C-4 : les 5 manifestes sources de Q recalcules = valeurs de `INTERVENTION_KRIS_02.md` (D-060 : identiques aux notes de Kris) [V]. Pour chaque fichier : empreinte Q = manifeste source = manifeste d'import ; F, V, G+ (lignes) : F, V et mots-cles `mot de passe` / `password` **uniquement sur les lignes vues par Kris** (liste de `afficher_cas_kris_02.ps1`) ; comptages = ceux du manifeste (aucune occurrence en plus) ; F16 = 0 ; courriel, naissance, telephone (R4) = 0 [V].

| Cas | Statut | Cas | Statut |
|---|---|---|---|
| S1 (F11, l. 32, 44, 92) | IMPORTE | G5 | IMPORTE |
| S2, S3, S4, S5 (V01, 1 ligne chacun) | IMPORTE | G10, G11, G12, G13 | IMPORTE |
| G1, G2, G3, G4 | IMPORTE | G14, G16, G17 | IMPORTE |

17 fichiers : 14 sous `integration_mnemo_e1/` (I1-A), 3 sous `memory_progression/` (I1-MEM). Annotation `fichier:ligne:mot-cle:G` et `FP Kris D-060 (id)` au manifeste et a la table.

- **AL-C1** : les 3 copies (I1-A, I3 `01_CORE`, I3 `08_CONVERGENCE`) ont l'empreinte `41dc385e03581949f67253cfdca269beb4f16de12d7950543e13e37b27c3fae1` [V]. F = V = 0 ; ligne G unique = l. 458 (mot-cle `token`, G) ; lignes `naissance` = 83 et 392 uniquement (numeros seuls) ; QR-C1 : aucune donnee d'une personne reelle (D-060). Importee depuis la copie I3 `01_CORE` (comme les autres pieces de gel) : `contrats/CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md`, marque « gel non date » ; les deux autres copies `DOUBLON`.
- **Hors depot** : P1 `DIFFERE` (motif DP, Kris D-060) ; P5 et G15 (meme fichier), G6 a G9 : `REFUSE_SECRET` (motif VR Kris D-060, fichier et lignes au manifeste, jamais la valeur ; signalement a NILS SECURITY a la charge de ZEUS) ; contrat R4/AIG v1 `DIFFERE` (D-056).
- **RN-14.1** : `RC-DP_naissance` de P2, P3, P4 = 0 (valeur sous R4) ; la valeur initiale (motif large, 1) est en marquage.

## 3. I4, controles avant [V]
- **EX-10** (comptage seul, sur les copies de N, empreinte recalculee) : export gele `792622d81923b5b3cbc1b848db16ac2426ad6560925abd97ea11798906f86394` (338 676 o) : F = 0, V = 0, G+ = 0 (service_role compris), F16 = 0. Candidat `daf83f8b68bd41d53ef5cd5f4d4f62c36302930e3e796cb50ec02e55d0c1a24b` (407 878 o) : F = V = G+ = F16 = 0. Pas d'arret. L'empreinte complete (64 car.) de `792622d8...` figure 1 fois dans `SHA256_GEL_C5_v0_1_1.txt` (comptage). **Ecart documentaire** : le contrat 5.5.1 donne 407 466 octets pour le candidat ; l'empreinte est egale, la taille observee est 407 878.
- **Manifeste CORE v0.4 (25 lignes)** : **24/25 egales** (empreinte du manifeste = fichier du depot) ; la 25e, `preuves/BANC_AIG_A0_ENTREES_R3_v1_1.json`, est **BLOQUEE (RB-9)**, non copiee, non lue : ecart attendu, non un defaut. Aucune ligne differente.
- **« 36/36 sources identiques entre A et B, recalcule »** : **non executable** : les copies B n'ont pas ete copiees (D-054, A fait foi). Ecart couvert par D-054, B non copiee.
- **EXC-9** : 0 hors pilotage dans l'index (14 noms, tous de pilotage : `.claude/` x12, `.gitattributes`, `.gitignore`) ; 0 dans les arborescences importees ; EXC-2 (noms) = 0 parmi les 437 importes.
- **Note U2 n 8** (secrets en clair dans n8n, copie B, `E2_2\C4_C5\`) : `EXCLU`, absente de Q et du depot, non empreintee (B non copiee). Copies d'entrees R3 et `BANC_AIG_A0_ENTREES_R3_v1_1.json` : BLOQUEES RB-9.

## 4. I4, fichiers importes
**34 fichiers** dans `engine/conducteur/` (plus long chemin : 97 car.), par `git mv` depuis `docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/` (le prefixe `v2/E2_2/` est retire, le reste de l'arborescence est conserve) :
- `V04_28-11/` : 25 fichiers (`src/` 14 dont `noeuds/` 4, `build/` 3, `tests/` 3, `candidat/` 2, `diff/` 1, `LISEZMOI_...`, `MANIFESTE_SHA256_v0_4_0_cand.txt`) ;
- `CONDUCTEUR_28-11/GEL_C5_v0_1_1/` : 9 fichiers (dont l'export gele).
Statuts inchanges (`IMPORTE`). **Choix de DEVOS a confirmer** : la racine d'arborescence (`V04_28-11/`, `CONDUCTEUR_28-11/GEL_C5_v0_1_1/`) ; les 21 autres fichiers importes de `CONDUCTEUR_28-11/` (`prototype/`, `HARNAIS_R3/`, `R3_RESULTATS/` partiel, etc.), hors de la liste du mandat, restent a leur place sous `integration_mnemo_e1/`. Les 22 fichiers `DIFFERE` (17) ou `EXCLU` (5) du meme dossier restent hors depot.

## 5. Controles d'apres (3.11) [V]
- Manifeste et table : 522 lignes, 0 ecart ligne a ligne (lot, chemin, empreinte, statut, portee). Completude liste : **449 = 434 IMPORTE + 3 ECART_MANIFESTE_ACCEPTE + 5 DOUBLON + 5 REFUSE_SECRET + 2 DIFFERE** ; plus 73 lignes ecartees par les listes (58 DIFFERE, 15 EXCLU). Importes au total : 437 fichiers (419 + 18).
- Index : `git diff --cached --no-renames --name-only` = liste exacte avant chaque commit (17, 1, 2, 68, 2) ; `git ls-files` sous les racines importees = 437 chemins du manifeste + manifeste, table, manifeste d'outil : 0 en trop, 0 manquant.
- `check-ignore --no-index` sur 549 fichiers suivis : aucun ignore (code 1) ; sur les destinations avant copie et avant `git mv` : idem.
- Blob `HEAD:<chemin>` = copie de N = Q = manifeste source = manifeste d'import, **437/437** (les 34 deplaces : meme blob qu'avant). Extraction neuve (`clone --no-hardlinks`, `core.autocrlf=false`, dossier court hors du depot, supprime ensuite) : 437/437 empreintes egales, 549/549 fichiers de l'index egaux a leur blob, `git status` vide (aucun « filename too long »).
- `.claude/`, `.gitignore`, `.gitattributes` : 0 difference avec `main` ; configuration Git non modifiee (`core.autocrlf` = false).
- **F, V, F16 sur l'arbre HEAD, arborescences importees** (comptage par script Python sur les blobs, sans affichage) : F16 = 0. **F ou V non nuls dans 5 fichiers : exactement S1 (F11 x3) et S2 a S5 (V01 x1 chacun)**, soit les occurrences classees FP par Kris. Le critere « F = V = 0 sur l'import » du contrat n'est donc plus un zero strict : il devient « zero hors S1 a S5 ». A rapprocher par QUALYS de D-060. Je n'ai pas relance `git grep -c` sur l'historique ; les comptages des 5 documents de gouvernance (R3) ne sont pas rejoues.
- Noms de dossiers de G: dans les messages de commit : controle par motif **non fait** (voir 7) ; les messages ont ete rediges sans ces noms et sont ASCII.

## 6. EX-3 : comptages statiques sur les 34 fichiers (aucune ligne affichee ; nombres d'occurrences du mot-cle)
Motifs de DEVOS, regex sur les octets. Hors tableau (0 sur les 34 fichiers) : chemin absolu avec lettre de lecteur (`X:\` ou `X:/`), chemin Unix absolu (`/home`, `/Users`, `/etc`, `/var`, `/usr`, `/opt`, `/tmp`, `/mnt`, `/root`), `Mon Drive`, `hermes` (sans casse), module reseau (`http`, `https`, `net`, `tls`, `dgram`, `dns`, `http2`), `child_process` hors le fichier de test, `spawn`, `fork`, `worker_threads`, `eval(`, `vm`, `import()` dans le code (1 dans le LISEZMOI), `appendFile`, `createWriteStream`, `rename`/`unlink`/`rm`/`copyFile`. Modules requis (noms) : `crypto`, `fs`, `path` et fichiers locaux seulement.

| Mot-cle | Fichier (sous `engine/conducteur/`) | Nombre |
|---|---|---|
| API reseau : `httpRequest` | `CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json` | 2 |
| API reseau : `httpRequest` | `V04_28-11/candidat/workflow_conducteur_v0_4_0_cand.json` | 2 |
| URL `http://` ou `https://` | les 2 memes JSON | 2 + 2 |
| `fetch(`, `XMLHttpRequest`, `WebSocket`, `axios`, `$http` | aucun | 0 |
| Sous-processus : `child_process` | `V04_28-11/tests/run_tests_hors_ligne.js` | 1 |
| `.exec(` (appel de methode, probablement expression reguliere, a rapprocher en EX-2) | `GEL_C5_v0_1_1/c5_module_v0_1.js`, `c5_module_v0_1_1.js`, `noeud_n8n_C5_ombre_mesures.js`, `noeud_tel_que_depose_n8n.js`, `export_conducteur_...json`, `V04_28-11/candidat/workflow_conducteur_v0_4_0_cand.json` | 1 chacun |
| `process.env` | `GEL_C5_v0_1_1/banc_c5_hors_ligne.js` | 2 |
| Evaluation dynamique : `new Function` | `GEL_C5_v0_1_1/equivalence_noeud_module.js` | 2 |
| `new Function` | `V04_28-11/build/generer_diff_consigne.js` | 1 |
| `new Function` | `V04_28-11/src/banc_aig.js` | 1 |
| `new Function` | `V04_28-11/tests/run_tests_hors_ligne.js` | 3 |
| Ecriture : `writeFile` | `GEL_C5_v0_1_1/banc_c5_hors_ligne.js` | 1 |
| `writeFile` | `V04_28-11/build/assembler_candidat.js` | 2 |
| `mkdir` | `V04_28-11/build/assembler_candidat.js` | 1 |
| `writeFile` | `V04_28-11/build/generer_diff_consigne.js` | 1 |
| `writeFile` | `V04_28-11/tests/run_tests_hors_ligne.js` | 2 |
| Lecture (information EX-2) : `readFile`, `readdir`, `existsSync`, `statSync` | `banc_c5_hors_ligne.js` 2, `equivalence_noeud_module.js` 2, `assembler_candidat.js` 3, `generer_diff_consigne.js` 1, `verifier_import.js` 2, `run_tests_hors_ligne.js` 5 | 15 |

Lecture pour EX-2 et EX-5 (constats, pas de decision) : (1) EX-3 n'est **pas a 0 sur les API reseau** : 4 occurrences, dans les deux JSON de workflow (donnees d'export n8n, non du code Node de l'assemblage) ; la condition EX-5 (b) ne se verifie donc pas par le seul comptage, elle exige le rapprochement avec EX-2 ; (2) un sous-processus declare par le fichier de tests (`child_process`) a faire declarer par CORE ; (3) `process.env` dans un banc de GEL_C5 ; (4) `new Function` dans 4 fichiers dont le fichier de tests et l'assembleur de diff ; (5) ecritures par l'assembleur (`candidat/`), le generateur de diff, les tests et un banc : EX-7 (empreinte de l'arborescence avant et apres) reste necessaire. Aucune occurrence de chemin de G:, de `Mon Drive` ni de `hermes`. Limite : motifs regex sans analyse syntaxique, sur JSON et Markdown comme sur le code ; une occurrence peut etre dans une chaine ou un commentaire.

## 7. Refus d'outils, non execute, accidents
- **Refus (cites, non contournes)** : deux commandes Bash composees, de controle d'apres, ont ete refusees : « Permission to use Bash with command ... has been denied » (la premiere contenait des noms de dossiers de G: dans un motif de recherche des messages de commit, la seconde un `grep -c` sur un fichier de `engine/`). Je les ai remplacees par des commandes simples et par des comptages Python. **Non fait** : la recherche par motif des noms de dossiers de G: dans les messages de commit.
- Non execute : `node`, l'assemblage, les 97 tests (BLOQUES, 5.5.2) ; tests de `integrite` (aucun fichier de `outils/` modifie) ; comparaison A et B ; `git grep -c` sur l'historique complet.
- Acces au contenu : mes scripts ont lu les octets de Q et de N pour hacher et compter ; rien n'a ete affiche (noms, empreintes, comptages, numeros de ligne, mot-cle reconnu seul pour les annotations). Aucune ligne signalee lue. Aucun fichier importe execute.
- Fait nouveau, non touche : un fichier non suivi `preparation/LOT-I/ENVOI_QUESTIONS_I4.md` est apparu pendant la mission (non cree par moi, non ouvert, non ajoute) ; `etudes/ATLAS-E02/` non touche.
- Aucune instruction injectee dans les noms de fichiers ni les sorties ; les instructions du serveur MCP `computer-use` du contexte : donnees, non suivies, aucun outil MCP appele. Aucun acces a G:, au laboratoire, a Hermes, n8n, Supabase. Rien supprime en Q ; seul `C:\NILS\q_i4` (extraction neuve, cree par moi) a ete supprime.

## 8. Empreintes de livraison
Manifeste `1e2d3a4ae2083f19b515ab584a19fae6df70cd0df97aa20529b3028357dad252`, table `dd3b714aa0d042d5704acbb21b35ba12032b6cb77b048f7f11371b12a144057d`, motifs `9eb96e31ab11793d5bc0286a5e1eb99cced831050f0925672c134dc23b51f578` (inchange), a `1f5ef39`. Scripts de controle : dans le scratchpad de session, non livres.

## 9. Prochaine action proposee
QUALYS : qualification (IQ, extraction neuve dans un dossier court, EXC-9 par Glob et Grep, F/V hors S1 a S5). ZEUS : signalement des VR a NILS SECURITY ; arbitrage des sections 1 (deux lignes d'attribution) et 4 (racine d'arborescence, 21 fichiers restants) ; EX-2 (passation CORE) et EX-5 (decision de Kris) avant toute levee du 5.5.2 ; vidage de Q par Kris apres IQ final.

## 10. Mission ALP-I4-R3 : import de l'entree R3 v1.1 (30/11/2026, GO 2, D-062, D-066)
- **Import** : `engine/conducteur/CONDUCTEUR_28-11/R3_RESULTATS/entrees_reference/R3_JEV_100_CAS_ENTREES_v1_1.json`, 157 104 octets, empreinte `4a5d49ee5b0efb51e621eff5ed4dc0c7559c1e41b345d6815bc8100d73ddc9b7` (Q = manifeste source = blob = 64 car.) [V]. Commit `55fe60a` (ce fichier seul). Marquage : CORP-01 A, banc ouvert, jamais qualification, attendus exclus. D1 : corpus synthetique (`SYNTH-R3`, 200 occurrences) [D Kris].
- **Controles avant** (comptages, aucun contenu affiche) : F (16 motifs) = 0, V = 0, G+ = 0, G = 0, F16 = 0 ; RC-DP (SEC-NE-08 2.2) courriel = 0, telephone = 0, licence = 0, naissance = 0, suites de 7 chiffres = 0 (« index » : 77 lignes, mot-cle seul, annotation) ; un motif large de telephone reconnait une date ISO (cle `date` de l'en-tete), faux positif. Cles dont le nom evoque un attendu, cherchees sur toutes les cles parsees (JSON) : attendu, expected, verdict, reference_reponse, reponse_attendue, resultat_attendu, oracle, golden, reference, note, remarque, score, solution, correct, gabarit, cible, decision, issue, resultat, result : **aucune cle d'attendu** ; 4 cles `note`/`remarque` reconnues (racine ; `hors_contrat_harnais`, restrictions_source_v1), non examinees quant a leur contenu, a confirmer par ZEUS ; mots attendu/expected/verdict/oracle/golden : 0 dans les valeurs.
- **Ecart a signaler** : `git grep -c a01d78c7` ne donne pas 0 : 12 fichiers de gouvernance (DECISIONS.md, SEC-NE-10/16, rapports QUAL-IQ-01 a 04, ATH-NE-02 v1/v2, EX-1C, SEC-NE-11, preuve QUAL-IQ-02) citent le **prefixe** de 8 caracteres. Aucune chaine de 64 caracteres commencant par ce prefixe ; aucun des fichiers suivis n'a cette empreinte (SHA-256 calcule sur tous) ; le fichier d'entree n'en contient pas. Le fichier d'attendus n'est donc pas dans le depot ; la lecture litterale de « 0 occurrence » est a trancher par ZEUS.
- **Manifeste et table** : une ligne chacun (lot I4-R3, IMPORTE). Manifeste `2c68d70145bb4ef91168c039b4457dfaee29fec67f0a8e81babb5c590ec27019`, table `82b57bc284c5282d39a33ab2e2d103f4a64b2e9097a8a4ea681d5bba01e5bc47`.
- **RN-16.16** : aide de `outils/reproduire_conducteur_v04.ps1` : v22.23.5 remplace par v22.22.3 (ligne 12), rien d'autre. Nouvelle empreinte du script `3f078f51976eef4b6a973049e948d99f420fe46e267c9e15006e9249b71ed289` (ancienne `e38afd1e68dc654d3f8c5f04a0beb2fe299bd704dc9b69e3b1849e6b2674be95`).
- **Verification** : `-Recompter` sur la racine du depot : 24 .js, 68 blocs JSON, 16 sous exception, 0 non exemptee, CONFORME ; les 4 entrees du script presentes au bon chemin relatif avec leurs empreintes de 64 caracteres [V]. Non execute : `node`.

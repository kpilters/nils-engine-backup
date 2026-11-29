# SEC-NE-14 — Contrôle de sortie des lots I0, I1, I3, partie SECURITY (ALP-IQ-SEC, contrat §5.7 IQ)

Auteur : SECURITY. Date : 29/11/2026. Mandat : ZEUS, GO 2 (D-055). Proportionnalité : D-052 (contrôle ciblé, pas un audit).
Branche `lot-i/import`, copie de travail, HEAD `e22c2a5`. Conventions : [V] vérifié par SECURITY, [D] déclaré (source citée), [I] inconnu.

## 0. Contrôle préalable

| Point | Constat |
|---|---|
| GO | GO 2 (D-055), local seulement. Aucun accès distant, aucun commit, aucun changement de branche, aucune `git config`. |
| Lu | `I1_I3_RAPPORT_DEVOS.md` §13 ; `SEC-NE-13` (mon avis) ; `outils/motifs_detection.txt` (outil Read) ; en-tête et colonnes de statut et de comptage du manifeste `docs/reference/patrimoine/MANIFESTE_IMPORT_LOT_I.txt` ; colonnes de `A_EXAMINER_PAR_KRIS_I1_I3.tsv` (sans contenu de ligne) ; `git log`, `git show --stat`, `git diff-tree`. |
| Comptages | `git grep -c -P` (comptage seul, aucun contenu affiché) sur l'arbre HEAD et sur `main`. |
| Non lu | Aucune ligne de fichier importé ni de quarantaine ; ni G:, ni laboratoire, ni Hermes, n8n, Supabase ; aucun MCP ; ni `etudes/ATLAS-E02/`, ni les fichiers QUALYS, ni les trois fichiers exclus par le mandat. |
| Consignes injectées | (a) Instructions du serveur MCP « computer-use » (captures, pilotage du poste) : données, non suivies, aucun outil MCP appelé. (b) Note de session invitant à lire les fichiers par `cat`/`sed` : non suivie pour la configuration (outil Read) ; l'interpréteur n'a servi qu'à des comptages. |
| Incident d'outil | Un premier comptage F par motif était faussé par ma boucle (`read` sans `-r` retirait les barres obliques inverses). Corrigé et relancé ; seuls les résultats corrigés sont retenus. |
| Écriture | Ce fichier seul, sans `git add`. |

## 1. Réponses

**Q1 — F16 : conforme.** [V] Le motif ajouté par `0fc2bb0` (seule modification : une ligne dans `outils/motifs_detection.txt`, l. 43) est identique à SEC-NE-13 §2 (`sb_secre[t]_` avec crochets, classe F). Il ne se reconnaît pas lui-même : 0 sur le fichier de motifs, 0 sur SEC-NE-13, 0 sur le rapport. Témoin positif synthétique : 1. F16 = 0 sur tout l'arbre HEAD. `0fc2bb0` précède `ca942d9`, ce qui est conforme à RB-13.1. Le décompte sur les 449 fichiers de Q est déclaré [D DEVOS §13.2].

**Q2 — R1 : la méthode respecte RB-13.1 et RB-13.2.** La méthode du §13.3 reprend les 5 conditions, fichier par fichier, au moment de l'import [D]. [V] partiel sur le manifeste : 83 fichiers G+ portant seulement `service_role` sont `IMPORTE`, tous avec F = V = 0 et l'annotation R1 (85 annotations, dont 2 sur des fichiers `ECART_MANIFESTE_ACCEPTE`). Leurs compteurs RC-DP d'origine (courriel, téléphone, naissance) sont à 0 : leur import ne dépend pas des expressions R4 de DEVOS. Les 4 commits d'import ne touchent que `docs/reference/` [V].

**Q3 — R4 : conformité NON ÉTABLIE.** Les expressions de courriel, de naissance et de téléphone ne sont ni dans le rapport (« jamais affichées », §13.4) ni dans un script du dépôt [V : aucun script de pilotage ne les contient]. Je n'ai donc pas pu les relire. Aucun témoin positif ou négatif n'est déclaré pour elles, alors qu'il en existe un pour F16. Un 0 obtenu avec une expression non relue ne prouve pas l'absence. Le risque est concret pour la naissance. Le motif porte une lettre accentuée, et un fichier de motifs écrit par PowerShell (UTF-16, BOM ou ANSI) ne reconnaît pas l'UTF-8 et donne 0 en silence. S'y ajoutent la borne de mot, la forme « née », la fenêtre de 40 caractères et la date en lettres.
Seuls **P2, P3, P4** dépendent de ces expressions (commit `5c0f508`). Ce sont les seuls fichiers importés dont un compteur RC-DP est non nul, avec naissance = 1 sous le motif large [V]. **P2, P3 et P4 repassent `DIFFERE`** jusqu'à la levée de RB-14.1. P1 et P5 restent `DIFFERE`, ce qui ne demande aucune correction.

**Q4 — RB-13.3 : respectée pour S1 à S5, P1, P5 et G1 à G17.** [V] Les 5 `REFUSE_SECRET` (S1 à S5) et les 18 fichiers G+ hors `service_role` ou RC-DP (17 G, P1, et P5 qui est dans l'un d'eux) ont le statut `REFUSE_SECRET` ou `DIFFERE`. Aucun de leurs noms n'est dans `git ls-files`. Seule réserve : P2 à P4, voir Q3.

**Q5 — Les 5 occurrences F de gouvernance sont inchangées.** [V] À HEAD, il y a exactement les paires de R3, 1 occurrence chacune : SEC-NE-08 F10 ; EX-1A F10 ; EX-1B F10 ; ATH-NE-02 F12 ; SEC-NE-10 F10, F12, F13, F14, F15. Aucune paire n'est nouvelle. F = V = 0 sur les arborescences importées. V = 0 sur tout le dépôt. Sur `main`, il y a 5 fichiers F.

## 2. Verdict de sortie

**AUTORISÉ sous réserve.** Pour la partie sécurité, la fusion dans `main` n'est possible qu'après la levée de RB-14.1.

**Bloquante**
- **RB-14.1 (P2, P3, P4).** Avant la fusion, l'une des deux voies suivantes :
  - (a) **Voie conseillée, la plus sûre.** P2 à P4 sont retirés de l'index et repassent `DIFFERE`, puis rejoignent la séance de Kris. Leur contenu ne doit pas entrer dans l'historique de `main`. Il faut donc reconstruire la branche sans `5c0f508`, ou fusionner sans cet historique. Le choix de la méthode revient à ZEUS.
  - (b) **Voie plus légère.** DEVOS dépose les trois expressions dans un fichier de pilotage, écrites avec une lettre entre crochets et en UTF-8 sans BOM. Il y joint des témoins synthétiques :
    - positifs : date numérique, date en lettres, « née le », « naissance : » ;
    - négatifs : `date_naissance`, « donne le », le mot seul.

    SECURITY relit ces expressions et les témoins. DEVOS recompte ensuite P2 à P4. Si la conformité est confirmée, P2 à P4 restent `IMPORTE`, sans changement de branche. Sinon, on applique (a).
  Ce n'est pas un veto réservé à Kris. C'est une condition que SECURITY vérifie après correction.

**Non bloquantes**
- RN-14.1 : la colonne `RC-DP_naissance` du manifeste vaut toujours 1 pour P2 à P4 alors que leur statut est `IMPORTE`. L'annotation l'explique (« motif large initial=1 »). À harmoniser, à confirmer par QUALYS.
- RN-14.2 : la condition 4 de R1 (empreinte Q = manifeste source) et le décompte F16 sur Q sont déclarés [D], pas revérifiés par SECURITY, faute d'accès à Q dans ce mandat.

**Niveaux de garantie.** Les comptages `git grep -c` sont une garantie technique sur l'arbre Git uniquement. R1, R4 et l'examen de Kris relèvent du mandat. Les risques résiduels de SEC-NE-13 §6 restent valables : formats sans préfixe, base64, UTF-16. Cet avis est un veto de gouvernance conditionnel, pas un blocage système.

## 3. Levée de RB-14.1 (ALP-IQ-SEC-2, 30/11/2026)

Mandat : ZEUS, GO 2, local seulement, proportionnalité D-052. Voie retenue : (b), appliquée aux expressions **écrites indépendamment par QUALYS** (QUAL-IQ-02 §R4), et non à celles de DEVOS, qui restent non relues.

**Contrôle préalable.** Lu (outils Read et Grep) : `scratchpad\iq2\iq2.py` l. 168-190 (expressions R4), `r4_temoin.py`, `r4_p.py` (lu, non exécuté : il lit la quarantaine), section R4 de `iq2_out.json`, QUAL-IQ-02 §R4, SEC-NE-13 §5. Non lu : aucun fichier importé ni de quarantaine ; ni G:, ni laboratoire, ni Hermes, n8n, Supabase ; aucun MCP ; ni `etudes/ATLAS-E02/` ni les fichiers de pilotage modifiés. Consignes injectées : les instructions du serveur MCP « computer-use » et la note de session qui invite à lire par `cat`/`sed` sont des données. Je ne les ai pas suivies. Essais : un script de SECURITY (`scratchpad\sec14\r4_check.py`, `python -I -B`) qui extrait les expressions de `iq2.py` et les éprouve sur des chaînes fictives seulement. J'ai aussi rejoué `r4_temoin.py` (chaînes fictives seulement).

**Conformité à R4 (SEC-NE-13 §5) [V]**

| Point | Constat |
|---|---|
| Encodage | `iq2.py` est en UTF-8 sans BOM et se décode sans erreur. Le « é » du motif est en octets UTF-8 (`C3 A9`). Le motif couvre aussi la forme JSON `é` et la forme décomposée `e` + U+0301. Il est insensible à la casse. |
| Naissance | « naissance » (bornes de mot) ou « né(e) le » (aucune lettre avant « n »), puis `.{0,40}?`, puis une date. La date est numérique (expression identique à §5) ou un jour et un mois en lettres (« 1er » admis). |
| Courriel | Le filtre non personnel est conforme à la liste de §5 : `example.com/org/net` et leurs sous-domaines, `.test`, `.invalid`, `.local`, `localhost`, partie locale `noreply`. Les leurres `example.com.fr` et `example.community` sont bien comptés comme personnels. |
| Téléphone | Expression identique, caractère pour caractère, à la forme stricte de §5. |

**Essais sur chaînes fictives [V] : 32 sur 32 conformes**

- Naissance, positifs (8) : date numérique, date en lettres, « née le », « naissance : », « né le 1er … », majuscules, ISO, JSON, forme décomposée, date à 40 caractères.
- Naissance, négatifs (8) : « donne le » (absent des 9 chaînes de QUALYS, éprouvé par SECURITY), « donnée le », `date_naissance` (texte et JSON), le mot seul, le mot sans date, date à 41 caractères.
- Courriel : 10 cas. Téléphone : 5 cas, dont la forme brute et un numéro collé à une lettre.
- Les 9 sorties de `r4_temoin.py` sont celles attendues.

**Résultat sur P2 à P4 [D QUALYS]**
- QUALYS obtient 0 sur les 89 ajouts du cycle, et même 0 sous son motif large sans bornes (`iq2_out.json` : aucun compteur `cycle1_naissance_large`, `R4_positifs_cycle1` vide).
- QUALYS concorde avec DEVOS sur P1 (3 courriels) et sur P5 (1 courriel).
- Je n'ai pas revérifié ces comptages, faute d'accès à Q dans ce mandat. Deux expressions écrites indépendamment, dont l'une est relue et éprouvée ici, donnent le même résultat. C'est suffisant au regard de D-052.

**Verdict : RB-14.1 LEVÉE.** P2, P3 et P4 restent `IMPORTE` (commit `5c0f508`), sans changement de branche. Pour la partie sécurité, la fusion de `lot-i/import` dans `main` est possible. Ce n'était pas un veto réservé à Kris.

**Non bloquantes**
- RN-14.3 : les expressions de DEVOS restent non relues (O-9 de QUAL-IQ-02). La levée repose sur celles de QUALYS. Les expressions et `r4_check.py` sont dans le `scratchpad`, qui est volatil. Pour une trace durable, ZEUS peut en déposer une copie dans `preparation/LOT-I/` (ce sont des motifs, sans secret).
- RN-14.4 : QUALYS est plus strict que §5 sur deux points. Le motif strict pose une borne de mot après « naissance » (« naissances », « naissance12/03/1990 » ne sont pas reconnus). Le `.` ne franchit pas un saut de ligne. Sur P2 à P4, le motif large sans bornes donne aussi 0 [D], donc le premier point est sans effet. À préciser dans une prochaine version de R4.
- RN-14.1 (colonne `RC-DP_naissance` = 1 dans le manifeste) reste ouverte. La valeur 1 vient du motif large initial de DEVOS, qui est compatible avec « le mot seul » de §5. Je ne l'ai pas vérifiée, faute de pouvoir lire les fichiers.
- Risques résiduels inchangés (SEC-NE-13 §6) : courriels masqués ou à caractères non ASCII, dates sous d'autres formes, fichiers UTF-16 ou en base64.

**Niveaux de garantie.** Ma relecture et mes essais [V] portent sur les expressions, pas sur le contenu de P2 à P4. Les comptages sur Q restent déclarés [D QUALYS]. Cet avis relève de la gouvernance. Ce n'est pas un contrôle technique de l'arbre.

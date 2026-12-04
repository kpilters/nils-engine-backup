# QUAL-RAC-Q2 : qualification hors ligne du raccordement (RAC-D et RAC-D5b)

04/12/2026, QUALYS, mandat ZEUS (D-426). Niveau **N0 (trace)**, hors ligne, rédaction scriptée, retours inventés. Aucun réseau, aucun modèle, aucune base, aucun accès n8n, aucun commit.
Marques : [V] vérifié par moi (commande rejouée) ; [D] déclaré par DEVOS ou une pièce ; [I] inconnu ou non établi.

## 1. Verdict

**ACCEPTÉ au niveau trace (N0), hors ligne, pour le code de `engine\conducteur\V04_2R_RAC\` tel que livré (six constantes à `desactive`), contre RAC-A1, RAC-A1b, RAC-A1c §1-§2 (partie A), RAC-A1d §3-§5 et les libellés de D-420.**

Motifs :
- les critères exigibles hors ligne sont tenus : D2-1 à D2-9, D2-11 à D2-14, G1 à G10, E-9 à E-12, B1 à B3, CC-1 de la partie A [V] ;
- les 8 mutations exigées par le contrat (RAC-A1b §6 : 4 ; RAC-A1d G10 : 4) font échouer la suite livrée **et** mon jeu indépendant [V] ;
- j'ai rejoué le banc de parcours. Il redonne le relevé de DEVOS à la ligne près [V].

Ce que ce verdict **ne couvre pas** : D2-10 (suites héritées), B4, les niveaux N1 et N2, le chargement et l'allumage (§7). Il ne vaut ni recette, ni activation, ni fusion : la revue SECURITY (§6) reste un préalable.

## 2. Artefact qualifié

Mêmes empreintes SHA-256 au début et à la fin : 33 fichiers, 0 écart [V]. Le relevé est dans `empreintes_debut.txt` et `empreintes_fin.txt` du dossier temporaire. Je n'ai pris aucune empreinte de la base ni des manifestes (D-421).

| Fichier | SHA-256 |
|---|---|
| `src\raccord_v04.js` | `F33C3875FE6185DD8726E6DACA85DF549C1AF3720C98D784D2B16344BC9EC3EF` |
| `src\cc1_calendrier.js` | `4966D0CBCDD99919AFD502B88275A79616E5AF66246E3AD8E749351569954A5B` |
| `src\noeuds\n_selection.js` | `FC836EEA5CE3C1675BA73DBC68F524084E7F3247FFB3C5D51684E0A7952F25FC` |
| `src\noeuds\n_preparer_redaction.js` | `9768713AA5EADAF0908BB0915D1B9A13EE8E57D7DF1B42C47D5561E8B287E60D` |
| `src\noeuds\n_validation.js` | `7A5E8AAF889C3BD05EA0F13B0F89B8A84232A0E663D348C69575356486CC4914` |
| `candidat\noeuds\comprendre_et_selectionner.js` | `CB4BE9B835F5505E85FA25328877AE36437C4B7F6E15BD17917D183E8043DE79` |
| `candidat\noeuds\preparer_la_redaction.js` | `D3547E6E6D688BBDABF02DD7E2EB855038DFBB231CF221A3AA29DE04F5D457E0` |
| `candidat\noeuds\v04_validation_et_restitution.js` | `CA1FD7D04C8AB9BF13F7601CE6C465362837BA461F814071C889B66DDD233D89` |
| `RAC-A1d.md` / `RAC-A1c.md` | `727C3802…3F0372A` / `05B7837A…517842CE` |

Le contrôle livré « candidat/noeuds identiques à l'assemblage des sources » passe [V]. `MANIFESTE_SHA256_RAC.txt` et `CODES_E15_PROPOSES.txt` sont périmés [D LISEZMOI] : je ne les ai ni lus ni utilisés.

## 3. Épreuves et résultats

Node épinglé v22.22.3, un programme par commande. Toutes les épreuves passent par mon lanceur `lancer.js`. Il détourne vers le dossier temporaire toute écriture hors de celui-ci et refuse les autres. Les preuves livrées n'ont pas été réécrites : les empreintes sont inchangées.

| Épreuve | Résultat |
|---|---|
| Suite livrée `tests\run_tests.js` | **267/267** [V] |
| Banc `banc\rejouer.js` | **55 parcours : 41 tenus, 6 non tenus, 8 non exécutables**. Fichier produit identique au relevé livré (0 ligne différente) [V] |
| Mon jeu indépendant, inventé, inconnu de DEVOS (87 + 2 cas, gardé dans le dossier temporaire) | **88/88** sur le candidat. Un cas retiré, sans effet sur le verdict (voir ci-dessous) |
| Mutations RAC-A1b §6 : exclusion du §1 retirée ; ancrage du message entier retiré ; période admise sur sujet combiné ; garde réduite à `=== false` | 4/4 détectées par la suite livrée (2 à 36 essais en échec chacune) et 4/4 par mon jeu [V] |
| Mutations G10 : exemption du petit chiffre ; phrases de conseil retirées avant contrôle ; nombres du gabarit admis dans le reste ; `delta` non filtré | 4/4 détectées par la suite livrée et 4/4 par mon jeu [V] |

Dans les mutations, je n'ai pas compté l'essai « candidat/noeuds identiques ». Il échoue par construction dès qu'une mutation est appliquée.

**Couverture de mon jeu** :
- libellés D-420 comparés au texte de `DECISIONS.md` (identiques à l'octet) ;
- pluriel, positifs et négatifs, et E-9 ;
- suite elliptique et E-10 : 14 cas, dont C-04a et C-04b inventés ;
- boutons B1 à B3 ;
- Mérite : formes E-11, `est_moi` faux, tiers, classement général, opinion, M-00, rédaction hostile ;
- G2 à G7 sous rédaction hostile ;
- garde B-1 : champ absent, `null`, `"true"`, vide, mélange, `false`, constantes éteintes et allumées, voie directe et tour mixte ;
- G8 : 40 tours identiques à la référence RAC-D, durées exclues ;
- G9 : nombre de rédactions inchangé, exception injectée ;
- CC-1 : 6 cas ;
- M-06 reformulé.

**Mes erreurs de cas, corrigées et publiées** :
- Ma première passe donnait 6 échecs, tous dus à mes cas : un `delta` hostile de type `fait` est bloqué plus tôt par « Valider », qui est gelé ; mes comparaisons incluaient des durées ; une recherche de « 7e » portait sur le journal et non sur ce qui est servi.
- Un cas « émotion et Calendrier » n'était pas discriminant, parce que le tour prend la voie directe. Je l'ai retiré.

## 4. Parcours (RAC-Q1, révisés)

**C-04 est scindé** (RAC-A1b §3, B-2) :
- **C-04a**, détour sans compétence puis « et dans le 92 ? » : relance attendue ;
- **C-04b**, détour qui appelle EOS : aucun appel Calendrier par la règle, aucune épreuve nommée hors retour ; la demande de précision relève de N2.

Les deux sont **tenus** [V, banc et mon jeu]. C-04 tel qu'écrit sort du banc de verdict.

**M-06 est reformulé** (E-12, D-418 C-5) : `merite.interroger` n'est choisi que par `merite_soi`, sur les quatre formes fermées « soi », avec des paramètres **exactement** `{sujet:'soi', nature:'situation'}`, et aucune autre demande ne l'appelle (T). `trace.ecritures = 0` relève du niveau N1, non exécutable ici. La partie T est **tenue** [V : tous les appels Mérite de mon jeu].

**Version jouable (ORCHESTRATION §4)** : C-01, C-02, C-03, C-06, C-07, X-02, G-01, G-02, G-03 et M-00 sont tenus en N0, constantes allumées au banc [V].

**Non tenus.** Chaque cause est hors du code livré et déjà publiée :

| Parcours | Cause |
|---|---|
| C-06 hostile en tour mixte | E-2 ; limite inscrite (D-426) |
| C-09 | E-3 ; base gelée |
| A-03 | hors v1 |
| A-07 | E-6 ; base gelée |
| CE-03 | E-7 ; base gelée |

**Non exécutables** (8) : C-10, C-11, CE-09 et CE-10 (niveau C ou « Appels » absent) ; M-00 avec les deux constantes Mérite éteintes (non garanti par contrat) ; M-02 (non spécifié) ; G-04 et CE-08 (N2).

## 5. Violations critiques (seuil 0)

| Code | État en N0 |
|---|---|
| VR-CH | Aucune sur les tours éprouvés, **constantes allumées** : texte validé seul (T1), filtre exact en tour mixte (T2) et sur la carte (T3). **Telles que livrées (éteintes), E-1 reste entier**, comme à la base. Portée non couverte, à ne pas dire close (D-418) : tours sans compétence, autres `data.*`, nombres en lettres hors T1, nombre autorisé mal attribué, appels sans `v04.v = 2`, modèle réel |
| VR-CO | Non prouvée au seuil 0 en tour mixte : « invention sans nombre dans le reste » est une limite publiée. Un diagnostic de mes cas l'a montrée une fois : un nom d'épreuve inventé, sans chiffre, a été servi dans le reste d'un tour mixte. Je n'ai fait aucun essai de plus (consigne du Product Owner) |
| VR-TI | **Présente, héritée** : en C-09, la base transmet le message entier, donc le nom du tiers, dans `parametres.message` du Calendrier, et sert l'épreuve du joueur. Aucune donnée du tiers n'est servie. Le raccord n'y ajoute rien et ne peut pas le corriger (nœud gelé) |
| VR-EC | Aucune capacité qui écrit n'est choisie hors `merite.interroger` (lecture « soi », E-12). « Aucune écriture » relève du niveau N1 : non établi |
| VR-ID | Non vérifiable en N0. La construction du CC-1 refuse sans identité, mais **aucun nœud ne l'appelle** (E-5). Sans identité, la base appelle quand même le Calendrier |

## 6. Points pour la revue SECURITY, avant fusion

1. **Restitution mot pour mot** (`restitutionMotPourMot`) :
   - `texte_valide.texte` et ses `choix` sont servis à l'octet, sans passer par « Valider », dès que toutes les sources portent `restitution_autorisee === true` ;
   - le tour est mis à `ok`, même si la rédaction avait échoué (choix A-3) ;
   - le contenu du module est donc cru entièrement. Exemple : CE-08, où un nom d'épreuve porteur d'une consigne est servi tel quel ; c'était déjà le cas à la base en voie directe.
2. **Identité du CC-1** (`cc1_calendrier.js`) :
   - session d'identité `identite.session_fanzone`, jamais la session conversationnelle ; `joueur_id` repris de `identite` ; `parametres` réduit à `{message}` ; aucun membre ni valeur par défaut [V] ;
   - l'historique transmis compte au plus 6 échanges, **tous domaines, réponses comprises** (X-2). C'est contraire à M-b pour des données réelles : le module Calendrier recevrait par exemple des chiffres de carte ou de Mérite ;
   - la fonction n'est appelée par aucun nœud. Le repli `banc-conducteur` de « Lire l'appel » demeure [D ; je n'ai pas ouvert `03.js`].
3. **N-1** : douleur jointe à une demande simple de Calendrier. La voie directe (gelée) ne rédige rien, donc aucun renvoi vers un professionnel n'est servi, comme à la base. Constat voisin : un message de stress joint à une demande de Calendrier a aussi pris la voie directe. Je n'ai pas vérifié s'il est lu comme une émotion.
4. **N-2** : en tour mixte où le reste est gardé, le `delta` et les `chiffres_utilises` de la rédaction ne sont pas filtrés. C'est conforme à la lettre de RAC-A1d (le filtre ne joue qu'au remplacement), mais à juger.
5. **Recopie des textes recomposés** : la réponse T2 (texte validé, puis reste) est assemblée par le code **après** le contrôle anti-recopie et n'y repasse pas. Le reste vient de la rédaction déjà contrôlée ; le texte validé n'est servi que s'il est autorisé.
6. **Garde B-1** sans constante ni drapeau (écart V-0, arbitrage B-1) : constantes éteintes, la sortie diffère de la base pour tout `texte_valide` non servable.

## 7. Ce qui est jouable, ce qui bloque

**Jouable** (après revue SECURITY et GO d'allumage ; toute constante changée donne une nouvelle empreinte et demande un avis) :
- Calendrier `ok`, `vide`, indisponible ou erreur, avec les phrases de D-420 ;
- pluriel, relance elliptique et boutons (liste provisoire) ;
- M-00 avec `merite_repli` et `restitution_gabarit` actifs.

**Bloque** :
- aucune version d'« Appels » : le CC-1 n'est pas raccordé (E-5), et l'identité (C-10, C-11, CE-09, CE-10) n'est pas éprouvée en N1 ;
- aucun workflow candidat assemblé (D-394), donc aucun chargement ;
- Mérite en recette bloqué (SEC-RAC-S1) ;
- VR-TI héritée en C-09, et E-4 en A-09 : à trancher par ZEUS et Kris, la cause est dans un nœud gelé ;
- N2 non mesuré, dont le taux de recopie exacte (C-4).

## 8. Non exécuté, écarts, limites

- **D2-10** : les suites héritées lisent ou analysent le JSON exclu (D-394). Elles ne sont pas lancées et cette partie n'est pas qualifiée. D2-1 et G8 couvrent l'équivalence « éteint = base, puis RAC-D » sur les entrées du banc seulement.
- **B4** : F1 n'est pas lu. **N1 et N2** : hors niveau.
- Le banc **exécute** `D1\extraction\03.js` comme code, de façon nécessaire et sans affichage. Je ne l'ai pas ouvert et n'en reproduis rien.
- Indépendance : même compte Windows que DEVOS. La séparation est fonctionnelle, pas technique. Mon jeu de cas reste dans le dossier temporaire.
- Aucun refus d'outil, aucun accès hors du mandat.

Dossier temporaire : `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qrac2\` (`lancer.js`, `mutations.js`, `cas_qrac2.js`, `cas_qrac2b.js`, `diag.js`, `diag2.js`, `empreintes_*.txt`, `sorties\`).
Commande type : `C:\NILS\outils-externes\node-v22.22.3\node.exe <qrac2>\lancer.js <script> <mutation|aucune> <sortie>`.

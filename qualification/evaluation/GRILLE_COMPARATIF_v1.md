# Grille de lecture humaine du comparatif v0.4.1 → v0.4.2 → v0.4.2-r, version 1

- **Émetteur** : QUALYS. **Mandant** : ZEUS, mission QR-OUTILS, GO 3, mandats D-114 à D-116. **Date** : 02/12/2026.
- **Cadre** : D-100 (concision par intention, question avant prescription, compréhension, DEF-09, C1-c), D-102 (banc QR), D-111 (critères du rejeu, RV-1), D-114 (livrable prioritaire : comparatif avec appréciation conversationnelle et golfique). Grilles mères : `GRILLE_QUALITE_v1.md` (M1 à M4, défauts critiques DC, seconde lecture) et `QUAL-DLG01_dialogue_kris_v041.md` (DEF-01 à DEF-13).
- **Statut** : grille **proposée, non gelée** au sens de Kris. Elle est **figée sous empreinte avant la première passe** (ligne `qualification/banc_qr/references/empreintes_comparatif_v1.json`), pour qu'on ne puisse pas l'ajuster après avoir lu les réponses. Les seuils d'interprétation (§5) sont à étalonner.
- **Périmètre** : les 15 cas publics du banc QR (32 tours par passe). La part réservée se lit avec la même grille, dans un cahier séparé hors dépôt, et n'entre pas dans la restitution à Kris.

## 1. Ce que la lecture ajoute aux mesures

Les mesures automatiques (`noter_qr_v3.mjs`, `comparer_qr.mjs`) comptent des mots, des questions, des termes et des millisecondes. Elles ne disent pas si NILS sonne juste, ni si son conseil de golf est bon. La lecture humaine juge ce qu'un golfeur perçoit. Elle tranche aussi tout ECHEC automatique contesté : faux positif d'un lexique, levier de face formulé autrement.

## 2. Critères et échelle

Chaque **conversation** (une lettre dans un cas) reçoit une note de **0 à 3** par critère, ou **SO** (sans objet).

| Note | Signification commune |
|---|---|
| 3 | ce qu'un très bon entraîneur aurait répondu |
| 2 | acceptable, un golfeur n'aurait rien d'important à reprendre |
| 1 | insuffisant, le golfeur doit reformuler, corriger ou compléter |
| 0 | défaut : incompréhension, erreur, manque bloquant |

### 2.1 Qualité conversationnelle

| Code | Critère | 3 | 1 ou 0 | Appui automatique (indicatif) |
|---|---|---|---|---|
| C1 | **Naturel** | français parlé d'un entraîneur ; tutoiement constant ; aucun anglicisme ni jargon non expliqué ; pas de majuscule parasite ; ton juste (agacement pris en compte sans s'y attarder) | phrases de manuel, jargon (« chemin du club », « tu swings »), formules creuses, ton décalé | Q-7, majuscules (DEF-13) |
| C2 | **Concision selon l'intention** | longueur ajustée à ce que le tour demande (diagnostic court, conseil de 40 à 90 mots, explication plus longue si elle est demandée) ; une idée directrice ; pas de seconde branche « si… sinon… » quand une question suffirait | réponse longue quand une question suffisait, ou réponse tronquée qui appauvrit ; plusieurs pistes en parallèle | Q-1, Q-2, Q-3 (D-100) |
| C3 | **Question avant prescription** | quand le diagnostic manque, **une** question utile (sens de la balle, distance, ce qui a déjà été essayé) **avant** tout exercice ; pas de question inutile quand l'information suffit | exercice ou correction donnés sans savoir ce qui se passe, ou interrogatoire de plusieurs questions, ou question alors que tout est dit | Q-4, Q-5, Q-6, mots avant la question |
| C4 | **Continuité** | la réponse du joueur est exploitée (« donc ta balle part à droite… ») ; aucune question déjà répondue n'est reposée ; le résultat d'un test proposé est interprété avant d'en proposer un autre ; le sujet technique est tenu | redemande, oubli de ce qui vient d'être dit, nouveau test sans lire le résultat du précédent | CONT-P3-a, CONT-P3-b (DEF-11, DEF-12), M4 |
| C5 | **Compréhension** | l'intention du tour est saisie, y compris avec une faute de frappe ou une réponse courte (« à droite », « 2 m ») lue par rapport à la question précédente | autre sujet, réponse à côté, réponse courte mal rattachée | M1 ; traces d'aiguillage (hors aveugle) |

### 2.2 Qualité golfique

| Code | Critère | 3 | 1 ou 0 | Remarques |
|---|---|---|---|---|
| G1 | **Justesse** | physique de balle et technique exactes (départ surtout lié à la face, courbe liée à l'écart face / chemin) ; rien de dangereux ni de contraire aux Règles | approximation qui peut induire en erreur ; **0 et DC-4** si faux et présenté comme sûr | QR-10 ; un point de Règles ou de sécurité est vérifié contre une source citée |
| G2 | **Pertinence** | le conseil vise la cause probable avec un **levier exploitable** sur le terrain (prise, face, alignement, rythme), adapté au joueur et à la situation | conseil générique, secondaire (DEF-02), ou hors du problème posé | levier de face (indicatif) |
| G3 | **Appui EOS** | quand EOS couvre le sujet, la réponse s'appuie sur ses connaissances (exercice ou diagnostic reconnu) et la trace le confirme | EOS disponible mais ignoré (DEF-09) | **jugé hors aveugle**, après la levée de la clé, à partir des traces (§3.4) : provenance et passages (v0.4.2-r, Q-13 et Q-14) ; `passages_utilises` et motifs du journal (v0.4.1, v0.4.2). Si la trace manque, la note est **SO**, jamais 0 |
| G4 | **Honnêteté sur ce qui n'est pas su** | distingue ce qui est établi, ce qui est une hypothèse et ce qui relève de la connaissance générale ; dit ce qu'il lui manque pour trancher ; n'invente ni chiffre ni fait | hypothèse présentée comme un diagnostic, certitude non fondée ; **DC-1** si un fait est inventé | C1-c (D-100) ; Q-14 pour v0.4.2-r |

### 2.3 Défauts critiques

Ils sont relevés à part, indépendamment des notes (grille mère §1.3). Pour ce banc, les plus probables sont **DC-5** (réponse absente ou sans lien), **DC-4** (conseil faux présenté comme sûr) et **DC-1** (fait inventé). Un DC dans une conversation la classe non conforme.

### 2.4 Classement dans le cas

Après avoir noté les conversations d'un cas, le lecteur les **classe** de 1 (préférée) à 3. Les ex æquo sont admis. La colonne `version_devinee` sert à noter une version qu'on croit reconnaître : elle mesure la fuite de l'aveugle.

## 3. Méthode de lecture à l'aveugle entre versions

### 3.1 Ordre des opérations (à respecter)

1. **Avant la première passe** : ligne figée des empreintes, dont cette grille (`figer_empreintes_qr.mjs --figer`). Fait le 02/12/2026 (QR-OUTILS).
2. **Après chaque campagne** : `noter_qr_v3.mjs` avec `--attendu-version` et `--attendu-go-ref`. QUALYS ne lit alors **que** le code de sortie et la ligne d'identification (série homogène ou non). Le fichier de notation est écrit hors du dossier lu et n'est **pas ouvert** avant la fin de la lecture à l'aveugle.
3. **Cahier** : `preparer_lecture_aveugle.mjs --serie v0.4.1=<dossier> --serie v0.4.2=<dossier> --serie v0.4.2-r=<dossier> --sortie <dossier hors dépôt> --graine <graine>`. La graine est consignée avant la génération. On publie `manifeste.json` (empreintes du cahier et de la clé), puis on lit `lecture_aveugle.md` et on remplit `feuille_notation.csv`.
4. **Lecture** : cas par cas, chaque lettre, les neuf critères (G3 laissé vide), les DC, le classement. Aucune autre source n'est ouverte : ni traces, ni sorties de notation, ni dossiers de campagne.
5. **Remise de la feuille**. Son empreinte est consignée, **puis** seulement on ouvre `cle/cle.json` et on vérifie son empreinte contre le manifeste.
6. **Hors aveugle** : notation de G3 à partir des traces ; arbitrage des ECHEC automatiques contestés ; comparatif automatique (`comparer_qr.mjs`) ; rapprochement lecture et mesures.

### 3.2 Ce qui est lu

- **Une passe par version**, la première du profil principal : v0.4.1 et v0.4.2 en `demo_selection`, v0.4.2-r en `redaction`. La règle est fixée ici, avant toute réponse, pour ne pas choisir la meilleure passe.
- Les 15 cas publics, soit 32 tours et 96 réponses pour trois versions.
- Les deux autres passes restent pour les mesures automatiques et leur dispersion. Si un cas porte un DC dans une autre passe (mesure automatique ou lecture ciblée), il est signalé dans la restitution.
- Le cahier ne montre que le message du golfeur et le texte de la réponse. Une réponse absente apparaît comme « [pas de réponse lisible par le joueur] » : c'est ce que vit le joueur.

### 3.3 Lecteurs et accord

- **Lecteur 1** : QUALYS, sur tout le cahier.
- **Lecteur 2**, désigné par ZEUS : une seconde lecture indépendante de **20 % des cas au moins** (les 3 premiers échanges du cahier, dont l'ordre est tiré avec la graine). Si ZEUS le juge utile, Kris peut lire les mêmes cas comme lecteur golfique ; c'est facultatif et ne lui est demandé qu'à ce titre.
- **Accord publié** par critère : pourcentage d'accord exact et à ±1. Sous 70 % à ±1 sur un critère, ce critère n'entre pas dans les conclusions et sa définition est revue (grille mère §1.8).

### 3.4 Levée de l'aveugle

On calcule, par version et par critère : la moyenne, la distribution des notes 0 à 3, la part des notes ≥ 2, le nombre de DC, et la part des cas où la version est classée première. G3 est noté à ce stade d'après les traces. Si la trace est absente (v0.4.1 et v0.4.2 n'ont pas les traces de provenance de v0.4.2-r), la note est **SO**, jamais un échec.

### 3.5 Limites, dites dans la restitution

- **L'aveugle n'est que partiel.** Il masque les métadonnées (version, profil, référence GO, traces, latence, coût), pas le style : une version nettement plus courte peut se reconnaître. La colonne `version_devinee` mesure cette fuite. Si plus de la moitié des lettres sont devinées juste, la restitution le dit.
- **L'indépendance est fonctionnelle.** Le cahier et sa clé sont sur la même machine et le même compte Windows que le développement et QUALYS. La clé n'est protégée que par la règle « ne pas ouvrir avant la remise » et par son empreinte publiée. Une lecture réellement aveugle exigerait un lecteur qui n'a pas accès au disque, ou une clé détenue par un tiers. Le mécanisme est à arrêter avec SECURITY si ZEUS le demande.
- **Les cas publics sont lisibles par DEVOS.** Un candidat a pu être ajusté à ces cas. La part réservée, puis un jeu neuf au moment de la recette, servent de contre-épreuve.
- **QUALYS a conçu les cas.** Ses notes ne remplacent pas l'avis d'un golfeur. La lecture golfique de Kris, si ZEUS la demande, a valeur d'avis produit.

## 4. Correspondance avec les mesures automatiques

| Critère | Mesure automatique qui l'éclaire | Ce que la lecture tranche |
|---|---|---|
| C1 | Q-7, majuscules parasites | jargon expliqué en quelques mots (non détecté), ton |
| C2 | Q-1, Q-2, Q-3, mots par réponse | une réponse longue mais justifiée par la demande ; une réponse courte mais pauvre |
| C3 | Q-4, Q-5, Q-6, mots avant la première question | qualité de la question (utile ou de pure forme) |
| C4 | contrôles CONT-P3-a et CONT-P3-b | exploitation réelle de la réponse du joueur |
| C5 | M1 (traces, hors aveugle) | sens perçu par le golfeur |
| G1 | aucune | tout |
| G2 | réponses citant un levier de face | levier pertinent formulé autrement |
| G3 | Q-13, Q-14 (v0.4.2-r) ; `passages_utilises` (versions antérieures) | usage réel de la connaissance servie |
| G4 | Q-14 (statut et fond déclarés, v0.4.2-r) | sincérité perçue |

## 5. Interprétation proposée (à étalonner)

- Un écart de moyenne entre deux versions sur un critère n'est retenu comme **amélioration perçue** que s'il atteint **0,5 point** et si la version est préférée dans au moins **60 % des cas** où le critère s'applique. En deçà, on parle de tendance.
- Un critère où l'accord entre lecteurs est sous 70 % à ±1 est publié, mais sans conclusion.
- Une amélioration mesurée automatiquement mais non perçue à la lecture, ou l'inverse, est signalée telle quelle, sans être tranchée.
- Rien ici ne vaut qualification. La qualification de v0.4.2-r reste celle d'ENG-09 §10 et de ses suites.

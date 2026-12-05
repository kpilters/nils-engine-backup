# QUAL-F1 : contrôle ciblé du point F-1 (D-486) contre PROC-UNIQUE (D-499, 04/12/2026)

QUALYS, mandat F1-LEC de ZEUS. **Lecture seule** : Read, Grep, Glob, et l'écriture de ce fichier, sans plus. Aucune commande, aucun script, aucune empreinte. Indépendance **fonctionnelle seulement** : même compte Windows que DEVOS.

Pièces lues : `preparation\SOURCES\PROC-UNIQUE.md` (en entier) ; `preparation\SOURCES\QUAL-INT.md` §16 à §22 ; `engine\releve_prod\sql\01_fanzone_verif_ma_fiche.sql` ; `preparation\SOURCES\AVIS-UNIQUE-2.md` §A.5 à §A.7 ; `engine\mise_en_service\FICHE_SAISIE_PO.md` §0, §0.A, §3, §7.3 à §10.3.

## Verdict

**REFUSÉ en l'état, sur trois phrases manquantes. ACCEPTÉ dès que les trois textes ci-dessous sont reportés mot pour mot dans PROC-UNIQUE**, sans autre changement aux gestes 1 et 5. Pour constater ce report, une simple lecture suffit (comparaison du texte, sans requalification).

## Ce qui est tenu (constaté à la lecture)

| Exigence (Kris, D-486 et D-499) | PROC-UNIQUE | Tenu |
|---|---|---|
| Étape numérotée et bloquante | geste 1, intitulé « ÉTAPE BLOQUANTE » ; rappelé « (bloquant) » dans « Ce que Kris devra faire » §4 | oui |
| Première lecture de la séance, avant toute migration | le geste 0 se fait sur le poste, sans base ; le geste 1 est la première requête, avant le geste 2 (migrations) ; en-tête du fichier `01` : « avant la toute première lecture par la chaîne » | oui, par l'ordre. Ce n'est **pas écrit** comme règle : voir T1 |
| Avant tout appel à la porte et toute saisie de `<FICHE>` | porte aux gestes 5 (`07`) et 11 (`09`) ; `<FICHE>` défini au geste 5 et saisi au geste 9 | oui, par l'ordre. Ce n'est **pas écrit** comme interdit : voir T1 |
| Attributs reconnaissables par Kris seul | prénom, nom, licence, ligue ; lus dans l'éditeur, résultat lu par Kris seul, renvoi sans valeur | oui |
| Attendu « c'est moi », sinon arrêt | une seule ligne, `fiches_trouvees` = 1, attributs à vous ; « Arrêt : aucune ligne, plusieurs, ou un seul élément qui n'est pas le vôtre. Rien d'autre n'est fait » | oui pour zéro ligne, plusieurs lignes ou fiche étrangère |
| Arrêt si la requête est en échec | couvert seulement en général (« Arrêt au premier écart », règles de séance) ; pas dans la liste d'arrêt du geste 1 | **non explicite** : voir T1 |
| Lien entre geste 1 et porte | geste 5 : `resultat.joueur_id` **égal à l'identifiant noté au geste 1**, sinon arrêt et coupure ; `08` seulement après | oui. Cela corrige le défaut F-1 (a) : `est_moi` ne suffit plus |
| Lecture de données seulement après | geste 5 : « Alors seulement, première lecture de données » (`08`) | oui |
| Fichier `01` admis par SECURITY | AVIS-UNIQUE-2 §A.5 : « admissible ; lecture seule » | déclaré par SECURITY ; empreinte non revérifiée (interdit) |
| La fiche ne permet pas de passer outre | §E, ligne « fiche §3 » : seule la porte EOS est déclarée périmée, et la ligne ajoute « gestes 1 et 5 ajoutés » | **insuffisant** : voir T2 et T3 |
| La prévalence est écrite sans ambiguïté | « Là où ce document diffère, il prévaut (§E) » | **ambigu** : la mention « (§E) » peut se lire comme une prévalence limitée aux lignes du §E. Voir T2 |

## Motifs du refus en l'état

1. **Échec de la requête.** La liste d'arrêt du geste 1 ne cite pas l'erreur. Kris l'exige pourtant en toutes lettres.
2. **Passages de la fiche encore en vigueur faute d'être déclarés périmés.**
   - Fiche §0.A, ligne `<FICHE>` : « uuid de la fiche rendue par la porte `identite` (§3) ». Or PROC-UNIQUE renvoie à « fiche §0.A » pour les valeurs à préparer.
   - Fiche §3 : l'appel à la porte avec le seul constat subjectif « constatez que c'est bien la vôtre », puis `index_joue`, qui se lit **sans condition**.
   - Fiche §7.3 : « égale au `joueur_id` du §3 ». Or PROC-UNIQUE renvoie à cette section au geste 9.

   Le §E ne déclare périmé, pour le §3, que la porte EOS. Par ces renvois, on peut encore poser `<FICHE>` sans passer par le geste 1.
3. **Prévalence.** Le texte « (§E) » rend la portée de la prévalence discutable. Or Kris exige qu'elle soit sans ambiguïté.

## Textes exacts à ajouter (DEVOS, mot pour mot)

**T1.** Au geste 1, juste après la ligne commençant par « **Arrêt** : aucune ligne, plusieurs… » :

> **Arrêt aussi** si la requête est en échec (erreur, ou repère `<MON_COMPTE>` non remplacé). Ce geste est la première requête de la séance sur une base. Tant qu'il n'a pas rendu « c'est moi », ne faites aucune autre requête, aucune migration, aucun appel de la porte et aucune saisie de `<FICHE>`.

**T2.** Au §A, juste après le paragraphe « **Fiches de saisie** : … » :

> **Prévalence.** Ce document prévaut sur les deux fiches en tout point, que le passage figure ou non au §E. Des fiches, on ne suit que les passages auxquels un geste renvoie. Aucun passage d'une fiche ne dispense des gestes 1 et 5, n'en change l'ordre ni ne permet de saisir `<FICHE>` autrement qu'au geste 5.

**T3.** Au §E, une ligne de tableau à ajouter :

> | fiche §0.A ligne `<FICHE>` ; §3 porte `identite` et `index_joue` ; §7.3 « égale au `joueur_id` du §3 » | constat « c'est bien la vôtre » sans attributs ; lecture `index_joue` sans condition | gestes 1 et 5 : `<FICHE>` = identifiant noté au geste 1, rendu égal par la porte (`07`) ; `08` seulement après `07` conforme |

**Mon acceptation de F-1 est acquise sous réserve du report de T1, T2 et T3 mot pour mot**, sans autre modification des gestes 1 et 5, du §A ni du §E. Elle cesse si l'un de ces passages diffère du texte ci-dessus.

## Conditions qui restent (hors F-1, rappel sans requalification)

- Les autres conditions de QUAL-INT §19 restent en vigueur. Exemple : `fiche_pilote` = la fiche reconnue au geste 1.
- Le fichier `01` n'a jamais été essayé : sa première exécution a lieu en séance, avec arrêt au premier écart.
- La fiche de saisie reste celle que QUAL-INT §20 a refusée sur F-1 (`4798f2bc…`). Elle n'est désormais utilisable que **sous** PROC-UNIQUE, comme le prévoient T2 et T3. Par décision de Kris, elle n'est pas modifiée.

## Non fait

- Aucune empreinte calculée. Ni le candidat, ni la fiche, ni `01`, ni PROC-UNIQUE n'ont été revérifiés. L'intégrité des pièces lues n'est donc **pas démontrée par moi** : elle est déclarée par SECURITY (§A.5) et par Kris (« fiche non modifiée »).
- Pas de nouvel essai de `engine\mise_en_service\build\empreintes.js --verif` ni de `engine\mise_en_service\tests\essais_mise_en_service.js` (deux commandes refusées) : **non faits par les agents**. Leur résultat n'a pas été obtenu par un autre moyen.
- Ni les colonnes, ni les tables, ni la jointure de `01`, ni le corps de `analytics.mon_joueur_id()` n'ont été vérifiés : contrôle refusé antérieurement, **non fait**. Je juge le geste, pas la justesse de la requête.
- Aucun accès à `core\02`. Aucun SQL exécuté. Rien d'autre n'a été requalifié.

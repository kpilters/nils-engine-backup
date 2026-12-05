# QUAL-F1b : constat du report de T1 à T3 et des « Précisions de lecture (D-502) » (04/12/2026)

QUALYS, mission F1-CONSTAT (ZEUS, D-502). **Lecture seule** (Read, Grep, Glob ; écriture de ce seul fichier). Aucune commande, aucune empreinte, aucune requalification. Indépendance fonctionnelle seulement (même compte Windows que DEVOS).
Pièces lues : `preparation\SOURCES\PROC-UNIQUE.md` (en entier), `preparation\SOURCES\QUAL-F1.md` (en entier), `preparation\SOURCES\AVIS-UNIQUE-2B.md` (titres, §4, §5, §6.1, début §6.2).

## Verdict F-1 : REFUSÉ, sur le seul point 6 des Précisions. ACCEPTÉ dès que la phrase du §3 ci-dessous y est ajoutée mot pour mot (constat par lecture, sans requalification).

## 1. Report de T1, T2, T3

| Texte | Emplacement exigé | Constat |
|---|---|---|
| T1 | geste 1, après « **Arrêt** : aucune ligne, plusieurs… » | présent ligne 71, identique mot pour mot, bien placé |
| T2 | §A, après « **Fiches de saisie** : … » | présent ligne 46, identique, bien placé |
| T3 | ligne du tableau du §E | présente ligne 195, identique |

**Ce que la lecture établit** : les trois textes sont reportés à l'identique et à leur place ; les éléments des gestes 1 et 5 décrits dans QUAL-F1 (bloquant, ordre, attributs, arrêts, égalité `joueur_id` = identifiant du geste 1, `08` après `07`) sont présents ; la ligne §E « fiche §3 » et la phrase « Là où ce document diffère, il prévaut (§E) » sont toujours là ; aucun des titres R1 à R9 d'AVIS-UNIQUE-2B §6.2 ne vise les gestes 1 et 5, le §A ou le §E.
**Ce qu'elle n'établit pas** : l'absence de toute autre modification aux gestes 1 et 5, au §A et au §E (pas de version antérieure comparée, pas de diff) ; l'intégrité du fichier (aucune empreinte : le geste 0 annonce d'ailleurs un écart attendu sur PROC-UNIQUE) ; la justesse de `sql\01` ; les deux commandes refusées (non faites, résultat non obtenu autrement).
Constat annexe : le §A est désormais **modifié en substance** par les Précisions (point 5 : paragraphe INC-DROITS ; point 6 : portée de T2), sans changement de son texte.

## 2. Précisions de lecture (D-502)

- **Point 1** : renforce T1 (« avant toute requête, à chaque fenêtre ») ; `en_retard` jamais avant le geste 1. Pas de contradiction.
- **Points 2 à 5** : hors F-1. Le point 4 garde `sql\01` parmi les fichiers joués (AVIS-UNIQUE-2 §A.5). Pas d'effet sur les gestes 1 et 5.
- **Point 6, première phrase** : élargit T2. T2 ne fait suivre que les passages « auxquels un geste renvoie » ; le point 6 y ajoute les renvois du §A (utile : « Valeurs à préparer : fiche §0.A » n'était pas un renvoi de geste) **et, par transitivité, les passages que le passage renvoyé désigne**. Or la fiche §0.A (ligne `<FICHE>`) et la fiche §7.3 (renvoyée par le geste 9) désignent toutes deux la fiche §3 : porte `identite` avec le seul constat « c'est bien la vôtre », puis `index_joue`. Le titre dit que les Précisions « priment sur les passages qu'elles nomment » ; le point 6 nomme le §A (où est T2), mais pas le §E (où T3 déclare ces passages périmés). Il ne reprend pas non plus « n'en change l'ordre ». Un lecteur peut donc tenir la fiche §3 pour un renvoi valide, qui prime, et rejouer une porte ou une lecture hors des gestes 5 et 8, voire entre les gestes 1 et 5.
- **Point 6, deuxième et troisième phrases** : conformes (« `<FICHE>` n'est établie qu'au geste 5 », saisie au geste 9 de cette même valeur ; cela clarifie T2 sans l'affaiblir).

Conclusion : T1 n'est pas affaibli. T2 l'est par le point 6, qui crée un conflit non tranché avec T3 (§E). Le risque est un mauvais geste possible, même s'il est borné par T1 et par le geste 5.

## 3. Correction exacte (ZEUS ou DEVOS, mot pour mot, à la fin du point 6)

> Un passage déclaré périmé au §E ne se suit jamais, même désigné par un renvoi. Ce point ne retire rien au paragraphe « Prévalence » du §A : aucun passage d'une fiche n'en change l'ordre des gestes 1 et 5, et la fiche §3 ne se joue pas.

Rien d'autre à changer pour F-1. L'acceptation cesse si T1, T2, T3 ou cette phrase diffèrent du texte donné.

## Non fait
Aucune empreinte, aucun diff, aucune commande ; `empreintes.js --verif`, `essais_mise_en_service.js` et le contrôle des colonnes de `sql\01` restent **non faits** par les agents. Aucun accès à `core\02` ni aux chemins exclus.

# AVIS UNIQUE 2, partie C : constat de report

SECURITY, mission SEC-CONSTAT, mandat ZEUS, 04/12/2026 (D-502). Lecture seule (Read, Grep, Glob) et écriture de ce seul fichier. Aucune commande, aucune empreinte. Ce constat n'est pas un nouvel avis et ne donne aucun GO. `AVIS-UNIQUE-2B` reste inchangé. Grille D-491 : seul le Critique bloque.

## Résultat

- **Condition bloquante 2 d'`AVIS-UNIQUE-2B` §0 : RÉUNIE.**
- **Aucun constat Critique** relevé dans `PROC-UNIQUE` telle qu'écrite. Aucun texte de correction exigé.
- Condition 1 (F-1) : non jugée ici, elle relève de QUALYS (`QUAL-F1b.md`, non lu). Condition 3 (phrase dite par Kris) : à venir.

## 1. Report du §6.2 et phrase

| Texte | Emplacement dans `PROC-UNIQUE` (lignes) | Constat |
|---|---|---|
| R1 | 3 à 7 | reporté |
| R2 | 11 à 21 | reporté |
| R3 | 56 à 62 | reporté |
| R4 | 75 à 84 | reporté |
| R5 | 122 | reporté |
| R6 | 152 | reporté ; la phrase sur la relecture d'« Appels » est conservée |
| R7 | 154 et 155 | reporté |
| R8 | 170 et 171 | reporté |
| R9 | 198 | reporté |

R1 à R9 : comparaison par lecture. Phrase du §C : la ligne entière du §6.1, cherchée en motif ancré (début et fin), est trouvée à l'identique dans `AVIS-UNIQUE-2B` l. 126 et `PROC-UNIQUE` l. 155.

## 2. « Précisions de lecture (D-502) »

| Point | Constat |
|---|---|
| 1 (ordre à chaque fenêtre) | compatible avec l'avis, et plus strict : la fiche est vérifiée avant toute requête ; `en_retard` n'est jouable qu'une fois la table et la purge en place |
| 2 (retour `01c` après B) | **exact**. Il couvre le cas où la `01c` de CORE a été jouée puis B fait ensuite, alors que la ligne « a, si B non fait » du geste 2 nomme encore le `01c_RETOUR` de CORE. Conforme à la condition en séance du §0 et au §3 |
| 3 (retour sur régression ou écart) | conforme ; il ôte la lecture possible de « et son retour » (l. 17) comme un geste à enchaîner |
| 4 (préalable A3) | **exact vis-à-vis de mon avis** : le §7 d'`AVIS-UNIQUE-2B` nomme les fichiers, `02d` et son retour avec leurs empreintes (reprises de `AVIS-UNIQUE-2` §A.3), et renvoie au tableau §A.5 pour les 11 fichiers `sql\` ; les variantes sont au §3. Aucun addendum n'est attendu. L'empreinte de `PROC-UNIQUE` n'y figure pas |
| 5 (paragraphe INC-DROITS du §A) | conforme à R2 et au §3 : aucun nouveau relevé ni addendum exigé pour ENGINE. Les gestes et vérifications propres à `INC-DROITS_plan` ne sont pas touchés par cette précision |
| 6 (fiches) | aucun retour ni donnée erronés : `<FICHE>` ne vient que du geste 5, et les gestes 1 et 5 ne sont pas dispensés. Son effet sur F-1 n'est pas jugé ici |

Réserve **non bloquante** sur le point 4 : « Seuls les fichiers qu'il nomme se jouent » ne vise pas les deux scripts de contrôle du geste 0, absents du §7 mais prévus par ce geste, que le §0 exige conforme. Une lecture stricte conduirait à un arrêt, non à un mauvais retour. Aucune correction demandée.

## 3. Recherche d'un constat Critique

Relus sous cet angle : choix de la ligne « a » du geste 2, retours du §D, réouverture du geste 13, origine et saisie de `<FICHE>` (gestes 1, 5, 9, 12). Le choix du bon retour `01c`, la fiche vérifiée avant les données et le contrôle C avant tout mot de passe sont écrits. Ces points restent des **règles de mandat** appliquées par Kris, pas des blocages imposés par un outil.

## 4. Limites

- Non vérifié : que les gestes 1 et 5, le §A et le §E soient inchangés par rapport à la version antérieure (aucun diff) ; intégrité de tout fichier ; état Git et périmètre ; traces ; tout SQL et tout comportement de n8n.
- Les contrôles « non faits » d'`AVIS-UNIQUE-2B` §5 le restent ; leur résultat n'a pas été cherché autrement.
- Lu : `AVIS-UNIQUE-2B`, `PROC-UNIQUE`, `AVIS-UNIQUE-2` §A.2 à §A.6, doctrine §8 (recherche), fiche de saisie (recherche ciblée).
- Aucun accès aux espaces interdits par le mandat. Aucun refus d'outil. Aucun secret recopié.
- Connecteurs injectant des consignes : `claude-artifacts` (publier sans demande) et `computer-use` (piloter le poste) : hors mandat, ignorées.

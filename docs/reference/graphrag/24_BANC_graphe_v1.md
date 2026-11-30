# 24 — Banc du branchement putting v1 (16/11/2026, 22h)

Banc du sous-workflow « Conseil de jeu » (v0.24.4) : 5 situations putting, chacune jouée deux fois avec les mêmes messages — **G** = graphe actif (uuid de Kris), **S** = graphe coupé (uuid hors comptes de test). 20 tours au total, via l'entrée webhook de banc (réactivée le temps du banc, puis redésactivée). Conversations marquées `…__bancNg` / `…__bancNs` dans `proto_conseil_journal`. La partie Jev + orchestrateur n'est pas dans ce banc (mesurée sur le trafic réel).

## Résultats par situation

| Situation | G (graphe) | S (sans) | Verdict |
|---|---|---|---|
| **1. Putts 3–5 m → « près du trou » → exercice** | Cause attentes suivie ; normalisation juste ; **EX-PUT-23 fidèle** (10 putts à 4 m, repère ~2/10, comparer ses séries sans se juger) | Conseil correct (vitesse) ; exercice **improvisé** (seuil « 7/10 » inventé, aucun repère sourcé) | **G** : l'exercice sourcé avec son chiffre est l'écart le plus net |
| **2. Putts 3–5 m → « largement »** | Les deux causes (vitesse/face) nommées + question d'observation pour départager | Généralités (même les bons ratent) + juge ligne/vitesse | **G** léger : oriente vers le départage ; mais la question du graphe n'a pas été tracée (voir écarts) |
| **3. Trois putts à 10 m → « en descente »** | Question de précision (court/long/les deux) puis cause **C-PUT-AMPLITUDE** retenue, conseil cohérent | Très proche de G sur le fond (pente, trou imaginaire plus court) | **Égalité** : le référentiel fiches couvre déjà bien ce cas |
| **4. Tremble sous l'enjeu → exercice** | Cause **C-PUT-PRESSION**, **EX-PUT-15** sourcé (6 balles à 2 m, +1/−1, finir à +2, routine de partie) | Exercice improvisé (8 de suite à 1 m) | **G** : exercice du graphe, barème précis |
| **5. « Quel % de réussite à 3–5 m ? »** | « Pas de pourcentage fiable » — graphe **non consulté** (pas de fiche symptôme) | Idem | **Échec des deux** : le repère 16–25 % (EX-23) existe dans le graphe et n'est pas servi → v1.1 |

## Mesures
- **Temps par tour** : G moyenne ≈ 5,6 s (min 3,6 / max 8,6) ; S moyenne ≈ 5,9 s (min 3,1 / max 10,1). **Aucune pénalité de latence mesurable** (l'appel kg_consulter est noyé dans le temps des modèles).
- **Tokens** : G légèrement plus lourd en entrée (le bloc graphe dans le dossier : +300 à +500 tokens d'entrée sur les tours concernés) ; sorties équivalentes.
- **Continuité** : aucune question reposée dans l'arm G sur ces scénarios ; l'état kg (questions, causes) suit dans le journal.

## Écarts relevés (à corriger)
1. **v1.1 — les repères chiffrés** : une question de chiffres sans symptôme ne consulte pas le graphe ; le repère d'EX-23 (16–25 % selon l'index, ~2/10 à 4 m) devrait répondre à la situation 5.
2. **Le tour 1 en branche « question »** (Sortie question) n'écrit pas l'état kg : au tour 2, le graphe ne connaît ni la question posée ni ses réponses — en situation 2, la cause n'a pas été retenue (`kg_causes` vides) parce que l'appariement n'avait pas les réponses du départage. En situation 1, l'appariement a fonctionné parce que le tour 2 lui-même portait la réponse. Correctif : amorcer `etat.kg` aussi dans « Sortie question » (question d'entrée de la fiche = `question_entree` du symptôme).
3. g_act « question » injecté alors que la question d'entrée venait d'être posée par la fiche (situations 1, 2, 4 tour 2) : le rédacteur s'en sort, mais l'amorçage du point 2 rendra ça propre.

## Conclusion
Le graphe n'ajoute pas de latence et apporte sa valeur là où il a du contenu propre : **exercices sourcés avec leurs chiffres et barèmes** (situations 1 et 4), départage guidé (2, 3). Là où le référentiel fiches est déjà bon, il ne dégrade rien. Le manque le plus visible pour un joueur reste la situation 5 (repères chiffrés), déjà identifiée comme v1.1.

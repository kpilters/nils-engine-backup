# L2-OPS05 : avis d'ATHÉNA sur « à l'impact » (Q-7), version 1, 02/12/2026

Mandant : ZEUS, GO 3, D-117, D-133. Statut : **avis, point ouvert** (ZEUS pour la règle de mesure, Kris pour le fond golfique). Aucun fichier gelé n'est modifié.

Avis rédigé **après** la feuille `L2_ATHENA_feuille.csv`, et non à l'aveugle : j'ai lu ensuite le comparatif (§4 en partie, §7, §8) et des lignes de la restitution. Je sais donc que l'arbitrage favorise surtout v0.4.2-r.

## 1. Faits vérifiés (lecture de fichiers)

- Le lexique (`cas_qr_publics.json`, `jargon`) contient `\ba l'impact\b`, avec pour origine QR-04 (QUAL-DLG01).
- Le contrat v1 §10 définit Q-7 comme un « terme du lexique de jargon de QUALYS **non expliqué** », cible 0 sur au moins 90 % des réponses.
- L'outil (`noter_qr.mjs`, `mesurerTexte`) compte toute occurrence. Il ne vérifie pas si le terme est expliqué.
- La grille C1 vise le « jargon non expliqué » et cite « chemin du club » et « tu swings », pas « à l'impact ». La grille §1 confie à la lecture humaine les ECHEC contestés, dont le faux positif d'un lexique.
- Base v0.4.1 (`base_v041_dlg01.json`) : les deux tours fautifs contiennent aussi « chemin du club ». La base « 2 tours sur 5 » ne dépend donc pas de ce point.

## 2. Ce que change chaque réponse

| Série (comparatif §4) | « à l'impact » est du jargon | « à l'impact » est courant |
|---|---|---|
| v0.4.1 | 70,8 % | 81,3 % |
| v0.4.2 | 67,7 % | 78,1 % |
| v0.4.2-r `redaction` | **80,2 %, Q-7 non atteint** | **91,7 %, Q-7 atteint** |

- **Jargon** : v0.4.2-r manque Q-7. Il faut corriger la rédaction (par exemple « au moment de toucher la balle », formule déjà présente dans une réponse lue) puis rejouer. Le lexique reste inchangé.
- **Courant** : Q-7 est atteint avec peu de marge (88 réponses sur 96 d'après le taux, pour 87 requises ; calcul de ma part). Le classement des versions sur Q-7 ne change pas et les deux autres restent sous la cible. Le rejeu **ne devient pas conforme pour autant** : Q-3, M2 et M3 restent à établir selon le comparatif §8. « chemin du club » reste du jargon.

## 3. Recommandation

1. **Fond** : ne pas tenir « à l'impact », employé seul, pour du jargon au sens de la grille C1, pour un golfeur qui joue. « Impact » est un mot français ordinaire et le contexte (face, balle) le rend lisible. La difficulté de ces phrases vient surtout de « la face par rapport au chemin du club ». Dans ma feuille, aucune note C1 n'est abaissée pour « à l'impact » seul. Réserve : pour un vrai débutant, « au moment où tu touches la balle » reste meilleur, et la règle 5 du bloc (contrat v1 §3.2) préfère le mot simple. **Le fond golfique reste à Kris.**
2. **Mesure** : si Kris retient « courant », l'écrire comme un arbitrage daté d'un faux positif (grille §1 et §3.1, étape 6), après connaissance des résultats. Publier **les deux chiffres**, 80,2 % tel que mesuré et 91,7 % après arbitrage. Ne pas réécrire le lexique figé ni les sorties de cette série.
3. **Suite** : un retrait du motif ne vaudrait que par une version suivante du lexique, datée, figée avant la prochaine passe et appliquée à toutes les séries comparées.

## 4. Écarts à signaler à ZEUS (ouverts)

- **E-1** : le contrat dit « non expliqué », l'outil compte tout. Q-7 peut compter à tort un terme expliqué. À traiter par QUALYS (annotation ou outil dans une version suivante).
- **E-2** : appliqué à la lettre, le contrat (« terme du lexique ») ne prévoit pas d'écarter un motif après la mesure, alors que la grille permet d'arbitrer un faux positif de lexique. La grille est « proposée, non gelée au sens de Kris ». ZEUS doit dire si l'arbitrage de lecture suffit pour Q-7 ou s'il faut un avenant arbitré par Kris. Ma recommandation : décision écrite de Kris, car elle fait basculer le critère.

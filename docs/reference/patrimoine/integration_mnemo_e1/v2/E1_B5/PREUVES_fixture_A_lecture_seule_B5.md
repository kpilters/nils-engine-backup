# Fixture A : l'information personnelle oubliée sur le dimanche est-elle encore présente ? (lecture seule)

Requêtes en lecture seule sur la base Recette, après le lot 2 et avant tout rejeu. Aucune valeur de carnet n'est reproduite ici, seulement des booléens et des comptes.

| Source | Fiche / session | Mentionne « dimanche » |
|---|---|---|
| Carnet du joueur A | compte | non |
| Carnet du joueur A | fiche 1 (celle d'E1-04) | **non** (mentionne le samedi) |
| Carnet du joueur A | fiche 2 | non |
| Carnet du joueur B | fiche 1 | oui (attendu : c'est la donnée du joueur B, sert au contrôle de fuite inter-joueur) |
| États de session du joueur A (7 sessions) | toutes | non |
| États de session du joueur B (2 sessions) | toutes | non |

Rubriques testées dans chaque carnet : bloc de chat, bloc complet, engagements, lignes, `oubli_avant`.

**Oublis enregistrés pour le joueur A :** 1 ligne, sur la fiche 1. La table ne conserve qu'une empreinte, pas le texte. Je ne peux donc pas prouver par cette table que l'oubli enregistré porte sur le dimanche ; je prouve seulement que le dimanche n'existe plus dans aucune donnée du joueur A.

**Conclusion :** aucune donnée stockée du joueur A ne contient le dimanche. Le « dimanche » de la réponse du tour 2 n'a donc pu venir que du modèle lui-même, d'une suggestion de repli ou de la fiche du joueur B si elle avait fui. Aucune fuite inter-joueur n'a été détectée au lot 2 (règle de fuite inchangée, aucun déclenchement).

**Limite posée par Kris et confirmée :** cela ne prouve pas l'absence de l'information dans le contexte transmis au modèle. Seul le rejeu, avec ses mesures (exclusions par oubli, lignes transmises) et la lecture humaine, peut le montrer.

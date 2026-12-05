# SEC-GR-BANC-REFUS : refus du contrôle automatique pendant la relecture 10.1 du banc

04/12/2026. SECURITY, mandat ZEUS (GR-REFUS-BANC). Lecture seule ; aucun accès distant ; aucun commit.
[V] vérifié ici ; [D] déclaré ; [H] hypothèse ; [NV] non vérifié.

## 1. Avis

- **BLOQUÉ** (en l'état) : toute reprise de la fenêtre, et toute comparaison ou lecture par script du §10 de `SEC-GR-S4_avis.md` par un agent, quel qu'il soit, tant que Kris n'a pas écrit son accord.
- **AUTORISÉ SOUS CONDITIONS, après la phrase du §5 consignée par ZEUS** : voie A (Kris lance les comparaisons), conditions du §7.
- Aucun contrôle du §10 n'est abandonné ni allégé. Le 10.1-6 refusé reste « non fait ».

## 2. L'action et la cause

| Question | Réponse |
|---|---|
| Ce qu'était l'action | Node épinglé sur `cmp_wf.js` : lit deux fichiers locaux passés en argument (sortie `lire` de `7DOJzipKe6FNqAPJ`, fichier `R`), les compare, affiche métadonnées, noms de nœuds, chemins de champs et comptes [V lecture du script ; D `GR-BANC-E01_rapport` §2 pour les arguments] |
| Effets possibles du script | seul module chargé : `fs`, en lecture ; aucune écriture, aucun réseau, aucun sous-processus ; aucun secret littéral ; aucune valeur de champ comparé affichée [V] |
| Sortie du mandat ou d'une protection | **aucune constatée** : le §10 prévoit des « comparaisons par scripts neufs hors dépôt, Node épinglé ou PowerShell » [V], GO de fenêtre D-390 et D-391 [V]. La ligne de commande exacte et les transcriptions n'ont pas été examinées [NV] |
| Cause du refus | **inconnue**. Le motif « [Unauthorized Access] » est générique ; je ne peux ni l'établir ni le qualifier de faux positif |

Empreinte du script lu (non exécuté) : `cmp_wf.js` = `80CBC736EA163C93B7E5F0222D5AA31432A91BA516F47A5D028B1A1B02581DC1` [V].

Limites du script, à connaître avant usage (non bloquantes) : une valeur lue `[expurgé]` n'est pas comparée, seulement comptée (`valeurs_expurgees_non_comparees`, à publier et juger) ; 12 champs au plus listés par nœud (le total `n` reste donné) ; il affiche `versionId` sans le comparer à l'attendu du 10.1-6 (lecture à faire) ; il ne couvre pas les paramètres de l'appelant (10.1-7), qui demandent un autre script.

Conduite de HÉPHAÏSTOS : arrêt conforme à D-079, `SEC-GR-S4` §10.5 et doctrine §3 [D rapport ; aucune écriture n8n déclarée]. Doctrine §3.3 : contrôle nécessaire et motif évoquant un accès, donc Kris (D-393 : d'accord).

## 3. Voies

Comparaisons concernées : 10.1-6, 10.1-7, 10.2-1, 10.2-2, 10.2-3, 10.5-2, 10.5-3, soit sept lancements.

| Voie | Gestes de Kris | 30 minutes et 10/12 | Appréciation |
|---|---|---|---|
| **A. Kris lance** les scripts dans son terminal et rend les résultats ; HÉPHAÏSTOS fait le reste | une phrase ; **7 lancements et 7 retours** ; présence continue d'environ une heure [H] | **un seul lancement tombe dans les 30 minutes** (10.2-3, entre `modifier` et `publier` de l'appelant) ; 10.1, 10.2-1 et 10.2-2 la précèdent, 10.5 suit la dépublication. Faisable le jour même | **retenue** : ne dépend pas du contrôle automatique pour les comparaisons |
| B. Accord écrit, l'agent compare | une phrase, aucun autre geste si rien n'est refusé | la plus rapide si elle passe | **l'accord ne désactive pas le contrôle automatique** (D-329 : action autorisée par Kris, refusée). Un refus en 10.2 ou 10.5 arrête la fenêtre avec une publication possible, Kris doit alors intervenir, journée probablement perdue |
| C. Outil de comparaison qualifié au dépôt | une phrase ; puis DEVOS, QUALYS, SECURITY, fusion | un jour ou plus [H] sur une marge déjà consommable (essai visé le 08/12) | utile ensuite ; lancé par un agent sans accord de Kris, ce serait obtenir l'effet « par un autre outil » ; passage du contrôle automatique non garanti |
| Écartées | | | autre agent (ZEUS, QUALYS, SECURITY) ou comparaison par Read sans décision de Kris : contournement (D-079), et la sortie de l'appelant entrerait dans une transcription ; contrôle visuel à l'écran de 53 nœuds : non équivalent ; sauter la comparaison : abandon d'un contrôle ; réglage : ni modifié ni proposé |

Sans réponse de Kris : pas de fenêtre ; après le 10/12, `SEC-GR-S4` §11 s'applique.

`outils\` : aucune opération de comparaison de ces fichiers n'a été identifiée (recherche par mots, non exhaustive) [NV pour l'exhaustivité]. Les gardes internes de `n8n_acces` sur `modifier` ne remplacent pas les comparaisons du §10.

## 4. Recommandation

**Voie A**, seule. Le recours au même geste par l'agent (B) après un refus à motif d'accès risque de coûter la fenêtre au pire moment. Lancer `cmp_wf.js` par Kris est une décision d'arbitre, non un contournement par un agent ; elle n'existe que s'il l'écrit.

## 5. Phrase à proposer à Kris

« J'autorise la reprise de la fenêtre du banc, au plus tard le 10/12/2026, aux conditions de SEC-GR-BANC-REFUS_avis.md. Je lance moi-même dans mon terminal les comparaisons et lectures par script du §10 de SEC-GR-S4_avis.md (10.1 points 6 et 7, 10.2, 10.5), avec cmp_wf.js inchangé et les scripts locaux préparés par HÉPHAÏSTOS et relus par SECURITY ; je rends les résultats affichés, que les agents peuvent lire pour continuer ou arrêter ; aucun agent ne lance ces scripts. HÉPHAÏSTOS exécute les autres étapes du §10, y compris la préparation des fichiers de fenêtre de l'appelant, et peut supprimer dès maintenant ap_01_trouve.txt sans l'ouvrir. Après tout nouveau refus, il s'arrête ; s'il reste une publication de la fenêtre, il peut seulement exécuter les dépublications du §10.5 point 1, si ce ne sont pas elles qui ont été refusées, puis il me rend compte. Aucun réglage ne change. »

La dernière autorisation est une proposition nouvelle : elle ne fait que réduire l'exposition. Kris peut la retirer ; il dépublie alors lui-même à l'écran.

## 6. Suppression de `ap_01_trouve.txt`

- **Qui** : HÉPHAÏSTOS, auteur du fichier, dès la phrase du §5 consignée ; suppression de ce seul fichier, sans ouverture, puis absence constatée par une liste de noms. À défaut de réponse dans la journée du 04/12, ZEUS demande à Kris de le supprimer lui-même (un geste, aucun accord à écrire).
- **Quand** : sans attendre la fenêtre. La relecture du jour produit des fichiers neufs ; aucun contrôle n'a besoin de celui-ci.
- Présence du nom dans le dossier constatée ce jour [V] ; contenu non ouvert, présence du chemin du webhook non vérifiée. Un nettoyage du dossier temporaire n'est pas une preuve de suppression.
- Tout nouveau fichier portant ce chemin (relecture, fenêtre, état trouvé) : supprimé en fin de passage, y compris après un arrêt, absence constatée.

## 7. Conditions pour relancer la fenêtre le jour même

Bloquantes :
1. Phrase du §5 écrite par Kris et consignée ; présent avis inscrit ; **GO neuf de ZEUS à HÉPHAÏSTOS seul**, reprenant le §10 et nommant l'exclusion : aucune comparaison ni lecture par script lancée par un agent.
2. `ap_01_trouve.txt` supprimé, absence constatée.
3. **Avant l'ouverture** : scripts écrits hors dépôt, relus par SECURITY (lecture seule) avec empreintes : aucun réseau ; aucune écriture pour les scripts de comparaison ; sortie limitée à noms, comptes, métadonnées et paramètres de fenêtre attendus ; jamais le chemin du webhook ni une valeur de secret. Une commande complète d'une ligne par lancement, remise à Kris d'avance.
4. Kris disponible sans interruption du 10.1-6 au 10.5-3. **ZEUS fixe avant l'ouverture comment un résultat rendu par Kris revient à HÉPHAÏSTOS sans clore sa mission** ; ce relais est [NV] ; s'il n'est pas réglé, ne pas ouvrir.
5. **Relecture 10.1 entière** (points 1 à 8), fichiers de sortie neufs, N0 relevé de nouveau ; aucun résultat du rapport GR-BANC-E01 réutilisé. Point 2 : aucune autre mission n8n.
6. Les conditions de `SEC-GR-S4` restent : C1, C3, arrêt à 0,40, `GO_CAMP_GRA_BANC_E01` (aucun cas lancé [D]), S-1 toujours vraie, au plus tard le 10/12.
7. Échéance de 30 minutes dépassée, résultat absent ou non conforme, ou nouveau refus : retour 10.5, aucun second essai de l'action en cause.

Non bloquantes : si la fenêtre n'a pas lieu le 04/12, faire confirmer par Kris que `crSYXfMwpLb9zhEN` reste non publié ; qualifier plus tard un outil de comparaison au dépôt (voie C) avant les fenêtres suivantes, sans en faire une condition du banc.

## 8. Garanties, session, couverture

| Nature | Contenu |
|---|---|
| Imposé par un outil | le refus constaté [D] ; échéance dans l'appelant et gardes de `n8n_acces` (tels que décrits par `SEC-GR-S4` §14) |
| Mandat seulement | qui lance les comparaisons, non-lancement par un autre agent, 30 minutes de fenêtre au moment de l'écriture, suppression des fichiers |
| Risque résiduel | refus d'une autre étape du §10 (dont la préparation du fichier de fenêtre) ; chemin du webhook sur disque sous le compte commun ; erreur de recopie d'un résultat |
| Non contrôlé | transcriptions ; état n8n ; accès à Hermes ou aux corpus réservés (non examinés) |

- Session : aucun outil `mcp__` parmi mes fonctions ; notices injectées `claude-artifacts` (pousse à publier) et `computer-use` (pilotage du poste), hors mandat, non suivies.
- Lus : `DECISIONS.md` (tranches, dont des décisions voisines d'autres chantiers), rapport GR-BANC-E01, `SEC-GR-S4_avis.md`, doctrine, `cmp_wf.js` ; recherches par mots dans `outils\` et début de `outils\eng04\comparer.mjs` ; liste des noms du dossier `bancheph`. Une empreinte calculée sur `cmp_wf.js`. `ap_01_trouve.txt`, `emp_01_avant.txt`, `emp_exec_N0.txt` non ouverts ; aucun fichier comparé ; rien du script exécuté. `preparation\RACCORD\` non touché. Aucun refus rencontré.

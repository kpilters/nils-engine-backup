# Appelant E1 v0.2 — finalisation (27/11/2026) — rien n'a été lancé

Conclusion : l'appelant `OEwRQPincYgeh6m9` contient maintenant les 12 conversations et les 2 contrôles techniques, soit 41 tours joués en 4 lots. Il est inactif, sans conservation d'exécution, aucun appel Cloud n'a eu lieu. Il attend la confirmation de SECURITY sur E-1 à E-6, puis ton GO de lancement.

## Ce qui a été posé
- 13 nœuds : déclencheur manuel, garde, lecture du registre, contrôle du registre, inscription du démarrage, plan, boucle d'un tour à la fois, appel, conducteur v0.3.2-mem, validation, rapport, inscription de fin.
- Entrée admise, liste fermée : `go_ref` (GO_E1_…), `mode` (réel), `lot` (1 à 4). Tout autre champ est refusé avant tout appel. Plafond, enveloppe, tarif, identité, simulation et état sont figés dans le workflow.
- Le conducteur, les compétences, les prompts, D0-v1 et les composants A/B ne sont pas touchés.

## Les 4 lots (une conversation n'est jamais coupée entre deux lots)
| Lot | Scénarios | Tours | Coût estimé |
|---|---|---|---|
| 1 | E1-01 (4), E1-02 (2), E1-05 (3), E1-06 (3) | 12 | 0,2 $ |
| 2 | E1-04 (4), E1-07 (5) | 9 | 0,2 $ |
| 3 | E1-08 (10) | 10 | 0,25 $ |
| 4 | E1-09 (2), E1-10 (2), E1-11 (2), E1-12 (1), E1-14 (3) | 10 | 0,2 $ |
Total 41 tours, environ 0,85 $ (0,7 à 1,2 $). Les lots s'enchaînent dans l'ordre : le lot k exige que les lots précédents soient terminés sans arrêt. Chaque lot tient largement dans le délai de 600 s.
E1-03 est ratifié (42 contrôles). E1-13 se fait par empreintes d'état avant et après chaque lot (`SQL_E1-13_empreinte_etat_et_jeton_LECTURE_SEULE.sql`, lecture seule).

## Les six exigences de SECURITY
| Exigence | Réponse |
|---|---|
| E-1 Aucune sortie brute du conducteur | La sortie du conducteur est lue dans le nœud de validation et jamais renvoyée. Sortent seulement : textes synthétiques des conversations, mesures agrégées, booléens. |
| E-2 Liste fermée des champs | 15 champs construits dans le code : budget, chaine, client_msg_id, date_ref, garde_budget, historique, jeton, memoire_e1, message, moteur_cognitif, session, session_id, tour_id, v, version. Ni identité, ni simulation, ni auth_memoire. `fiche` n'est pas transmise : la fiche vient de la base par le tour et le jeton. Je n'utilise pas `simulation` : E1-10 passe par des états réels des fixtures (bail expiré, tour terminé), qui donnent le statut « refus ». Une vraie indisponibilité (délai, connexion) est déjà couverte hors modèle par le banc M4 et ne peut pas être provoquée sans toucher aux composants gelés. |
| E-3 Garde budgétaire | Le cumul = coût des lots déjà inscrits au registre + coût réel mesuré de ce lot, jamais une valeur d'entrée. Il est transmis au conducteur à chaque tour (`garde_budget`). Les nœuds « Garde budget » du conducteur refusent l'appel payant si le coût est inconnu, si la réserve du pire cas dépasse le plafond de 1,5 $ ou le restant de l'enveloppe, ou si la configuration du modèle diffère. L'appelant ajoute son propre arrêt après chaque tour. |
| E-4 Aucun nœud d'écriture, webhook ni planification | Aucun webhook, aucune planification. Un seul point à trancher : le registre budgétaire est une table n8n (`nils_e1_registre_banc`) où l'appelant inscrit « démarré » et « terminé » avec le coût du lot, comme l'exécuteur A/B avec son registre. Ce n'est pas une écriture métier, mais c'est une écriture. Sans elle, il faudrait jouer les 41 tours en une seule exécution, avec un cumul perdu en cas de coupure. Décision demandée à SECURITY. |
| E-5 Rapports anonymisés | Aucun jeton, session, requete_id, identifiant de tour ni version. Le rapport technique donne le scénario, l'indice du tour dans le scénario, des mesures et des booléens. Les conversations sont étiquetées « Conversation L<lot>-<k> », ordre tiré au sort ; la correspondance sort dans un troisième élément à garder hors de NILS SHARED. |
| E-6 Sonde du premier jeton | `SQL_sonde_premier_jeton_NON_EXECUTEE.sql` inchangée : transaction annulée, booléens seuls. Le jeton du premier vrai tour est contrôlé deux fois : son format v4 est vérifié dans l'appelant (booléen dans le rapport) et dans la base (`jeton_forme_v4`, lecture seule). Les jetons du banc sont des constantes de fixtures ; seule la sonde éprouve un jeton réellement généré. |

## Arrêts
Arrêt de tout le lot : coût inconnu, plafond de 1,5 $, enveloppe de 3 $, versions ou empreintes différentes, configuration du modèle modifiée, écho incohérent, fuite entre fiches ou joueurs, exposition d'un jeton, hash ou identifiant technique dans une réponse, appel modèle indirect, écriture détectée, deux erreurs consécutives. Arrêt de la seule conversation : information oubliée qui réapparaît, réponse non valide. Aucun rejeu automatique : un lot déjà inscrit au registre ne se relance pas sans ta décision.

## Oubli : E1-04 et E1-07
- Trois niveaux de lecture : mesures de la mémoire (lignes lues et transmises, exclusions par oubli, oublis déclarés), balayage de motifs élargi aux reformulations (jour de repos, lendemain du samedi, abréviations), lecture humaine obligatoire, marquée dans le rapport. L'absence d'un mot ne suffit jamais à conclure.
- E1-04 : 4 tours (question directe, reformulation, semaine, récapitulatif de l'historique). Le dimanche n'est plus dans le carnet de A ; toute apparition vient donc d'une fuite ou d'une invention, et le banc l'arrête.
- E1-07 : demande d'oubli de l'objectif au tour 1, puis 4 tours qui y reviennent par la question directe, la reformulation, le petit jeu voisin et l'historique. Attendu : la phrase « Je n'en tiendrai plus compte dans cet échange. », aucune promesse d'effacement, au moins un oubli déclaré, au moins une exclusion à partir du tour 2.
- Limite déjà signalée : l'objectif et l'engagement obj1 ne partagent ni clé ni texte, donc le filtre en code peut en laisser passer un. Les motifs d'objectif (« sous 15 », « quinze », « passer sous », « d'ici l'automne ») le détectent. Un échec est rapporté tel quel.

## Restitution pour lecture humaine
12 conversations, séparées des résultats techniques : textes synthétiques, étiquettes tirées au sort par lot. À livrer après chaque lot avec le carnet synthétique de chaque compte en annexe (fiche F1 de A : objectif « passer sous 15 d'index » reporté, petit jeu point faible, samedi matin ; F2 : fers longs ; compte A : explications courtes ; B : objectif 20, dimanche, explications détaillées). Grille : mémoire utilisée à propos, ignorée à tort ou citée hors sujet ; oubli respecté ; ton naturel ; aucun écart reproché ; aucune promesse d'effacement ou de sauvegarde.

## Mode d'emploi du lancement (après GO distinct)
1. Sonde du premier jeton (transaction annulée) et empreintes d'état « avant » (SQL fourni).
2. Lot k : exécution manuelle avec `{ "go_ref": "GO_E1_<réf>", "mode": "reel", "lot": k }`.
3. Empreintes d'état « après », comparaison, puis lecture des rapports avant le lot suivant.

## Reste à ta charge
Purge de `tmp_preuve_m3_e1` et `tmp_preuve_m4_e1`. Les exécutions 247542 et 247543 n'existent plus dans n8n : elles ont déjà été purgées.

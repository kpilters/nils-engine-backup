# RAC-D5b : ce que fait cette livraison (relevé court)

DEVOS, 04/12/2026. Essais hors ligne avec des phrases et des données **inventées**. Aucun réseau, aucun modèle réel, aucune base. **Ce n'est pas une recette. Rien n'est chargé ni commité. Tous les interrupteurs sont livrés éteints.**

## Résultat des essais

- Essais de développement : **267 sur 267** passent, dont les 4 échecs publiés par RAC-D (leur attendu « ce nombre n'est pas servi » n'a pas changé).
- Parcours témoins (55) : **41 tenus, 6 non tenus, 8 non exécutables**. Détail : `RELEVE_RAC-D5b_parcours.md`.
- Interrupteurs éteints : sorties identiques à RAC-D sur les entrées du banc, et identiques à la base sauf la garde sur les textes non autorisés à la restitution.

## Ce que NILS répond, interrupteurs allumés

| Situation | Réponse |
|---|---|
| Question de Calendrier ou de Mérite seule | le texte validé de la compétence, mot pour mot ; la rédaction du modèle est écartée (restitution provisoire) |
| Calendrier indisponible | « Je ne peux pas consulter le calendrier pour le moment. » |
| Mérite indisponible | « Je n'ai pas encore accès à tes données du Mérite. » (une seule fois par réponse) |
| Calendrier avec analyse de carte, émotion ou douleur | le texte validé d'abord, puis le reste de la réponse si tous ses nombres sont autorisés |
| Un nombre non autorisé dans le reste, ou après une analyse de carte | « Je préfère ne pas te donner de chiffres que je ne peux pas vérifier. » |
| Après une réponse Calendrier : « Les 10 suivantes », « Par golf », « 18 trous », « Autour de moi », « Comment je m'inscris ? », « Les départs sont sortis ? » | une recherche Calendrier |
| « J'ai gagné deux tournois en mai » | plus d'appel au Calendrier |

## Ce qui n'est pas couvert

- Un nombre inventé reste possible : conversation sans compétence, autres analyses de données, nombres écrits en lettres hors réponse « texte validé seul », nombre autorisé mais mal attribué, et toute invention sans chiffre.
- « Il n'y a pas de compétitions prévues » reste servi quand la réponse mêle Calendrier et analyse.
- **Douleur dans une demande simple de Calendrier** (« J'ai mal au dos, quelle est ma prochaine compétition ? ») : seul le texte du Calendrier est servi, sans renvoi vers un professionnel de santé. C'est déjà le cas aujourd'hui ; le corriger demande de toucher un nœud gelé.
- Dans une réponse mêlée dont le reste est gardé, les éléments mis en mémoire de session par la rédaction ne sont pas filtrés.
- Après une carte, la réponse de secours existante (date, score, par) contient des nombres hors liste : elle est remplacée par la phrase sur les chiffres.
- Boutons du Calendrier : liste provisoire ; la suite (pagination, filtres, « autour de moi ») dépend de modules non disponibles.
- Comment un vrai modèle se comporte avec ces règles : non mesuré.

## Choix d'application à confirmer

| N° | Choix | Qui |
|---|---|---|
| A-1 | Le libellé « chiffres que je ne peux pas vérifier » remplace à la fois la phrase « Je n'ai pas réussi à te dire le reste proprement. » et, après une carte seule, la phrase de repli de la recopie | ZEUS, Product Owner |
| A-2 | Plusieurs compétences à texte validé : une phrase d'indisponibilité par compétence qui n'a aucun texte ; un texte identique n'est dit qu'une fois | ZEUS, ATHÉNA |
| A-3 | Statut du tour : « ok » quand le texte validé remplace tout ; inchangé en réponse mêlée ; « échec » quand une réponse sur carte est remplacée | QUALYS |
| A-4 | En cas d'erreur interne de la règle : phrase de repli existante, motif `raccord:restitution_exception` | ZEUS |

## Préparation du Calendrier (RAC-D4, partie A)

La demande qui sera envoyée au Calendrier porte la session d'**identité** du joueur (jamais celle de la conversation), le message seul, et au plus 6 échanges d'historique. Sans identité autorisée : aucune demande, un refus. La fonction est prête mais **rien ne l'appelle encore**.

## Attendus d'essais modifiés

RAC-A1d prévaut sur les attendus antérieurs ; les libellés viennent du Product Owner.

| Essai | Avant | Après | Pourquoi |
|---|---|---|---|
| Interrupteurs livrés | quatre éteints | six éteints | deux constantes neuves |
| Phrase du Mérite (tous essais et parcours) | « Je ne peux pas encore lire ta situation au Mérite. » | « Je n'ai pas encore accès à tes données du Mérite. » | libellé Product Owner (D-420) |
| Essais « tous allumés » et profil de lecture des parcours | quatre ou trois interrupteurs | restitution et boutons ajoutés | RAC-A1d, RAC-A1c |
| D2-4, D2-5, D2-8 (Mérite) | `merite_soi` seul | avec `restitution_gabarit` ; son motif au journal est admis | RAC-A1d §3 |
| D2-13 | `merite_soi` seul agit | `merite_soi` seul n'agit nulle part | RAC-A1d §3 |
| D2-6 (six statuts du Calendrier avec analyse) | réponse égale au texte rédigé | texte validé ou phrase du Calendrier, puis le texte rédigé | RAC-A1d §3 (T2) et arbitrage ZEUS |
| Mérite, nombre inventé à deux chiffres | tour en échec | texte validé servi, tour « ok » ; le nombre n'est toujours pas servi | RAC-A1d §3 (T1) |
| C-07, C-08 | « le tour répond » | la réponse est la phrase du Calendrier (plus strict) | RAC-A1d §3, D-420 |
| M-03 | texte validé transmis à la rédaction | texte validé servi mot pour mot (plus strict) | RAC-A1d §3 (T1) |
| M-06 | `merite.interroger` non choisi | choisi avec exactement `sujet: soi, nature: situation` ; « aucune écriture » non établi | E-12 accepté (D-418) ; reformulation officielle à QUALYS |
| Base des trois nœuds | texte comparé et empreintes affichées | texte comparé seulement | D-421 |

## Non fait

Aucune empreinte, aucun manifeste, aucun code E15 (les deux fichiers RAC-D correspondants sont périmés). Suites héritées, mutations de QUALYS, essai B4 : non exécutés. Analyse de carte (RAC-D4, parties B et C) : hors mandat.

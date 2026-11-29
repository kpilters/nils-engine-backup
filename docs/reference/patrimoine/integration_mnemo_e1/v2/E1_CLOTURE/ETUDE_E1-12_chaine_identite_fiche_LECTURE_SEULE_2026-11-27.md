# E1-12 — Un UUID de fiche en majuscules peut-il atteindre le conducteur ? (étude en lecture seule, 27/11/2026)

Auteur : NILS CORE. Destinataires : Kris, puis SECURITY. **Rien n'a été modifié** : ni Mnémo, ni le conducteur, ni D0-v1, ni la base, ni les workflows. Lectures seules : catalogue de la base de recette (contraintes, fonctions, droits, formes des identifiants sans valeurs), workflows n8n enregistrés, documents du projet et du répertoire partagé.

## 0. Conclusion

**Aujourd'hui, aucun chemin câblé n'inscrit une fiche sur un tour : un UUID de fiche, en majuscules ou non, ne peut donc pas atteindre le conducteur par une voie de production.** La fiche n'entre dans la chaîne qu'avec les fixtures de recette. **Mais rien en amont ne garantit non plus un UUID canonique** : la seule fonction qui écrit la fiche accepte n'importe quel texte, sans validation ni normalisation. Le refus n'existe qu'à la lecture, dans `carnet_lire_pour_tour`, qui exige des minuscules.

Je ne peux donc pas dire « le contrat amont garantit un UUID canonique » : le contrat est écrit (le plan E1 arbitre « une fiche réelle est un UUID minuscule canonique »), mais **il n'est appliqué par aucun code**. Je propose une réponse en deux temps :
1. **Pour la clôture E1 : requalifier E1-12 en test de refus fermé.** Le cas canonique en minuscules est déjà éprouvé par tous les autres scénarios ; E1-12 démontre que le refus sur une casse inattendue est fermé, sans fuite, et que la conversation continue sans mémoire ni souvenir inventé.
2. **Pour E2 : appliquer le contrat à la frontière d'écriture**, soumise à SECURITY (§ 5). Mnémo ne change pas.

## 1. Ce qui s'est passé à E1-12

- La fixture `a-maj` a une fiche en **majuscules** (UUID valide, casse différente). Les autres fiches de la recette (F1, F2, celle du joueur B, « expérimenté », « fini ») sont des UUID **minuscules** et ont été lues sans erreur à chaque tour : « UUID canonique lu sans erreur de format » est donc établi.
- À E1-12 la lecture a le statut `refus` : 0 ligne, ni fiche ni compte. Cause très probable, lue dans le code de `carnet_lire_pour_tour(text, bigint, uuid)` : si la fiche du tour n'est ni vide, ni `_compte`, ni conforme à `^[0-9a-f]{8}-…-[0-9a-f]{12}$` (minuscules seules), la fonction rend `ok = false, motif = fiche_non_canonique`. Le rejeu n'a pas été fait ; le motif n'est pas dans les rapports (seul le statut `refus` l'est).
- Conséquence : le refus supprime **aussi** le carnet du compte (préférences d'interaction), pas seulement celui de la fiche. NILS a répondu sans mémoire, sans terme technique et sans souvenir inventé.

## 2. La chaîne d'identité, maillon par maillon

| # | Maillon | Ce qui a été lu | Ce qu'on en tire |
|---|---|---|---|
| 1 | **Création de l'identité authentifiée** (Fanzone) | Documents du projet : `membre_id` calculé côté serveur dans les Edge Functions Fanzone ; session `fz-<uuid>-<horodatage>` ; le JWT ne va jamais dans EOS ; l'orchestrateur relit le profil par `membre_id` et ignore le champ `profil` de la page. **Code des Edge Functions non lu** (hors de la base de recette). | Non vérifié par lecture directe. Rien dans ces documents ne définit un `fiche_id`. |
| 2 | **Orchestrateur de production v2.9.56** (actif) | 56 nœuds relus (paramètres et code enregistrés) : **aucune occurrence** de `fiche_id` ni de `nils_tour_inscrire_fiche`. | La production n'écrit aucune fiche sur les tours. |
| 3 | **Conducteur copie v0.3.2-mem** (inactif) | « Lire l'appel » lit session, tour, jeton ; **aucune occurrence** de `fiche_id`. Il transmet à Appels un état `auth_memoire` {session, tour, jeton}. | Le conducteur ne fournit ni ne reçoit de fiche : il ne peut pas la « choisir ». |
| 4 | **Appels v0.1.13-mem → Mnémo lecture** | Le CC-1 de lecture est construit depuis `auth_memoire` seul, jamais depuis le modèle ; aucun paramètre de fiche. | Idem. Les identités de joueur sont déjà normalisées en minuscules dans Appels (`toLowerCase` sur le sceau) : précédent d'une normalisation à la frontière. |
| 5 | **Fonction de lecture** `carnet_lire_pour_tour` | Reçoit (session, tour, jeton) ; relit session, tour, jeton et statut `en_cours` ; **déduit la fiche de `nils_orch_tours.fiche_id`** ; refuse tout identifiant non canonique (`fiche_non_canonique`) ; ni `service_role` ni `postgres` côté appelant. | C'est ici le seul contrôle de forme. Strict, fermé, sans repli. |
| 6 | **Écrivain unique de la fiche** `nils_tour_inscrire_fiche(session, tour, membre, fiche)` | Exécutable par `postgres` et `service_role` seulement ; **aucun appelant** (aucune fonction SQL ne l'appelle, aucun des trois workflows lus non plus) ; n'exige que `fiche` non nulle ; écrit si la fiche du tour est nulle et le statut `en_cours` (écriture unique). | **Aucune validation de forme, aucune normalisation.** C'est le point où le contrat devrait être appliqué. |
| 7 | **Colonne** `nils_orch_tours.fiche_id` | Type `text`, nullable, **sans contrainte** ; les tables du carnet portent `fiche_id text`, avec seulement `length > 0` sur `carnet_joueur`. | Rien n'empêche une valeur non canonique d'être stockée. |

Données réelles de la base de recette (hors `SYNTH-E1`) : 42 tours, dont 40 portent une fiche ; **aucun n'est un UUID** : 7 + 1 étiquettes `FICHE-CORE-A` et `FICHE-CORE-B`, 30 étiquettes `SYNTH-FICHE-*` (essais CORE et SECURITY) et 2 `_compte`. Un tour inscrit sur une de ces étiquettes serait **lui aussi refusé** à la lecture : le refus fermé n'est pas propre à la casse.

Plan E1, § 3 : « une fiche réelle est un UUID minuscule canonique ; la portée compte est la constante `_compte`. Jamais `<uuid>_compte`. » Il note que le Débrief (`ROLES_08`) refuse déjà toute fiche non UUID canonique : **deux consommateurs ont la même exigence, aucun producteur ne la garantit.**

## 3. Réponse à la question posée

| Question | Réponse |
|---|---|
| Une fiche en majuscules peut-elle atteindre le conducteur **aujourd'hui** ? | **Non par un chemin câblé** : personne n'inscrit de fiche. Seule la fixture le fait. |
| Le contrat amont **garantit-il** un UUID canonique ? | **Non** : il est écrit, pas appliqué. L'écrivain accepte tout texte. |
| D'où pourrait venir une majuscule le jour où l'inscription est câblée ? | Je ne peux pas le déterminer sans connaître la source de la fiche, qui n'est pas définie dans ce que j'ai lu. Les UUID produits par PostgreSQL (`gen_random_uuid()`, type `uuid`) et par `crypto.randomUUID()` sont en minuscules ; des majuscules viennent d'outils Windows, de saisies, de copies de lien ou d'une chaîne passée par un autre système. **Non établi.** |
| Le refus fermé est-il dangereux ? | Non pour la confidentialité (aucune fuite, aucune lecture). Il est **coûteux pour le joueur** : toute la mémoire du tour est perdue, compte compris, et la cause est silencieuse pour lui. |

## 4. Ce que je ne sais pas

- Le code des Edge Functions Fanzone et du front : je n'ai pas pu les lire. Si une fiche y est produite, c'est là que sa casse se décide.
- Si un autre workflow, hors des trois lus, appelle `nils_tour_inscrire_fiche` avec `service_role` : la recherche couvre la base et les trois workflows de la chaîne ; elle ne couvre pas l'ensemble des workflows du compte n8n.
- Le motif exact du refus d'E1-12 n'est pas dans le rapport ; il est déduit du code.

## 5. Propositions (aucune appliquée, toutes soumises à SECURITY)

**P1. Requalifier E1-12** en « test de refus fermé sur casse inattendue » : attendu `lecture = refus`, aucune mention technique, aucun souvenir inventé, aucune fuite. La preuve existe déjà (lot 4). Ajouter à la clôture une ligne « UUID canonique lu » appuyée sur E1-01, E1-02, E1-05, E1-06, E1-14.

**P2. Appliquer le contrat à la frontière d'écriture (E2).** Dans `nils_tour_inscrire_fiche`, seule écrivaine de la fiche : rejeter bruyamment tout identifiant qui n'est pas un UUID valide ou `_compte` (motif `fiche_non_canonique`, comme à la lecture), et décider **explicitement** entre deux comportements :
- *Refus* : plus strict, aucune ambiguïté, mais un tour sans fiche perd la mémoire de fiche ;
- *Normalisation en minuscules avant écriture* : le joueur ne perd rien ; un seul point de normalisation, tracé.
Ma préférence : **normaliser puis valider** (minuscules, suppression des espaces), car la casse d'un UUID n'a aucun sens sémantique. À trancher par SECURITY.

**P3. Défense en profondeur.** Contrainte `CHECK` sur `nils_orch_tours.fiche_id` (`_compte` ou UUID minuscule), posée `NOT VALID` pour ne pas casser les 40 étiquettes d'essai, puis validée après leur nettoyage. À évaluer par SECURITY avec P2, jamais avant.

**P4. Refus partiel de lecture (question ouverte, interdit à ce stade).** Une fiche non canonique pourrait n'ôter que la fiche et laisser le compte, au lieu de tout refuser. Cela modifie la fonction de Mnémo : **hors périmètre**, à ne poser à SECURITY qu'en E2 et seulement si P2 laisse un risque réel.

**P5. Test de la frontière au câblage.** Quand l'inscription sera câblée, ajouter un scénario avec une fiche en majuscules à l'entrée de la chaîne (pas seulement dans la fixture) : attendu normalisation et lecture réussie, ou refus bruyant tracé selon P2.

## 6. Ce que cette étude ne dit pas

Elle n'établit pas qu'il n'y a aucun défaut ailleurs dans la chaîne d'identité de Fanzone, ni que les identifiants de joueur et de session sont à l'abri de la même difficulté de casse : elle ne porte que sur la fiche. Elle ne remplace pas la relecture de SECURITY.

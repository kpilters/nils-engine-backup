# Stratégie : reformulation fidèle des connaissances EOS

V2-REFORM, v1, 03/12/2026, ATHÉNA (GO 3, D-210). **Statut : proposé.** Aucun code, aucune exécution, aucun contrat modifié. [V] lu par moi sur pièce du dépôt ; [D] déclaré par une pièce citée, y compris ses propres vérifications ; [H] hypothèse ; [NV] non vérifié. Aucun texte de fiche.

## 1. Le problème réel

- **Alimentation** : « Appels » remplace la question par la même liste de 15 codes [D `EOS-P0_lecture`]. Au tour A : 27 passages, 22 153 caractères [D `V2-TOURS`]. Ce n'est pas une recherche.
- **Reprise de texte** : tour A, 10 mots servis (sans contrôle) ; tour B, 9 mots bloqués. Les deux sur `ST136`, en prose, sans valeur ni consigne repérée [D `QUAL-RECOPIE` §6, `MES-TOUR-B`]. Même phrase : [NV].
- **Repli intégral** : au tour B, tout le tour est perdu (17,2 s côté client, 2 appels, 0,033 USD). La suite était dans le premier brouillon ; la reprise, déclenchée pour le `delta`, ne l'a pas retirée [D]. Le contrôle passe après elle.
- **Portée** : deux cas ne font pas un taux. L'accès technique à EOS est démontré ; la pertinence et la fidélité ne le sont pas.

**Ce que change le GraphRAG cible.** Le contenu devient typé : symptômes, causes, questions, leviers, familles, exercices (85 notions, 25 exercices au putting [D `14`]). Un exercice porte consigne (60 mots au plus), dispositif, critère de réussite, variantes [V socle v3.1]. La règle du branchement de production demande la consigne « chiffres compris » [D `23`]. **Cette fidélité est incompatible avec le seuil de 8 mots tant que la consigne reste non restituable.** Aucun droit de restitution par notion n'apparaît au socle [V] ; version en service, forme rendue par `C8…` et ses `cc2.sources` : [NV].

## 2. Stratégie : par nature de contenu

| Nature | Traitement visé | Qui garantit la fidélité |
|---|---|---|
| Consigne, valeurs, étapes, critère, variantes d'exercice | **restitués** tels quels, si le droit est accordé (A-1) | le code, qui compose le bloc depuis les champs |
| Question de départage et ses choix | restitués ou dits brièvement, selon le droit ; réponses inchangées en sens | identifiants gardés |
| Causes, leviers, règles d'interdiction | **reformulés** ; les interdictions de conclure s'imposent | consigne et jugement |
| Prose de fiche, de vidéo, de livre | **reformulée**, jamais restituée | consigne, puis filet |

### Couches, de la moins chère à la plus chère

| N° | Levier | Appel ajouté | Latence ajoutée | Limite |
|---|---|---|---|---|
| C1 | **Transmettre moins et mieux** : seules les notions retenues par le graphe, en champs courts et étiquetés ; pas de prose quand la notion suffit | aucun | nulle ; baisse possible [H] | dépend du producteur |
| C2 | **Droits portés par la source**, par notion et champ | aucun | nulle | aujourd'hui, un résultat n'est restituable que si toutes ses sources le sont [V `recopie_v04.js`] : granularité à faire évoluer par avenant |
| C3 | **Restituer par le code** les champs autorisés : le modèle choisit et introduit, le code insère l'exercice. Le contrôle n'exempte que ce bloc inséré | aucun | nulle ; sortie plus courte [H] | avenant au contrat de recopie ; `delta` à traiter pareil |
| C4 | **Consigne de rédaction** : reformuler la prose, garder valeurs, ordre et critère. L'existant demande déjà « tes mots » et protège `fond_garde` [V candidat] | aucun | nulle | probabiliste ; change la base de mesure |
| C5 | **Segment fautif seul, sans modèle** : retirer ou remplacer un champ structuré, un choix, une entrée de `delta` (déjà fait pour le `delta`) | aucun | nulle | **pas de découpe dans la prose** : texte mutilé, sens non garanti |
| C6 | **Reprise existante** : signaler la recopie dès le premier passage, avec demande de réécrire le seul passage fautif | aucun si une reprise a déjà lieu ; sinon un | nulle, ou +4 à 5,5 s sur le tour concerné [D `MESURE_QUALYS`] ; environ 0,01 USD [H] | une seule reprise ; point d'insertion avant sa décision [NV] ; aucun nœud gelé modifié sans avenant ; garantie nulle sans le filet |
| C7 | Réécriture ciblée par un appel dédié | un de plus | [NV] | écartée à ce stade |
| C8 | Reformulation systématique en ligne avant rédaction | un par tour | comparable à une reprise ou plus [H] | **écartée** |

**Hors ligne** : préparer une fois une « forme servable » des notions (courte, validée par Kris) coûte des appels de préparation mais aucun en conversation. Elle reste dérivée du patrimoine : ses droits se décident comme ceux de la source. À étudier seulement si C1 à C4 ne suffisent pas.

Ordre recommandé : **C1, C2, C3 et C4 d'abord ; C5 sur le structuré ; C6 si la mesure le justifie ; le repli en dernier recours.** Taux d'évitement de chaque couche : non mesuré [H].

## 3. Maintenant, et avec le GraphRAG

**Maintenant : rien de plus sur les quinze fiches.** Ni consigne, ni reformulation, ni changement de seuil, ni tour C. Raisons : l'alimentation n'est pas la cible ; une retouche réglerait au mieux un cas connu et demanderait candidat, qualification et recette ; elle ne dirait rien des contenus typés. Conséquence acceptée : **avec ces fiches, des réponses entières peuvent encore être perdues** ; cet état sert aux preuves techniques, pas à juger l'expérience.

**Dans le chantier GraphRAG** (paliers de `EOS_SOURCES` §6) :

| Palier | À joindre |
|---|---|
| T1 sources (attend K-A, ouvert) | relever par notion et champ : auteur, origine, droit possible |
| T2 installation préparée | `C8…` rend des champs typés et `cc2.sources` avec `restitution_autorisee` (C1, C2) ; fixtures inventées par QUALYS |
| **Avant le premier tour d'exercice (T4)** | arbitrage A-1, avenant au contrat de recopie, C3 à C5. Sinon, le défaut fermé bloquera probablement la consigne fidèle [H] |
| Après les premiers tours | décider C6 sur comptes |

## 4. Rôle du contrôle anti-recopie

- **Filet** : il reste en dernier, sans drapeau, à échec fermé, sur tout contenu non restituable.
- **Mesure** : `traces.recopie` et le classement R0 à R4 de `QUAL-RECOPIE` §8 ; chaque blocage classé justifié, faux ou douteux.
- **Seuil** : 8 reste le réglage initial (D-190), **non une exigence fonctionnelle définitive**. Il se réexamine sur les comptes du GraphRAG (ZEUS, QUALYS, SECURITY), en commençant par les valeurs et consignes.
- La règle de réexamen existante (plus de 2 replis sur les 10 premiers tours, puis plus de 10 % [H]) déclenche l'examen de C6.
- Il ne prouve pas la protection : paraphrase proche, suites courtes, traduction et texte réparti lui échappent [V contrat §7].

## 5. Juger sans campagne lourde

Un lot d'une dizaine de messages synthétiques sur le putting [H], figé avec sa grille avant lecture, joué sous GO. Ordre de grandeur : 0,25 à 0,35 USD, d'après 0,025 à 0,033 USD par tour sur les fiches [H].

| Critère | Méthode | Attendu proposé |
|---|---|---|
| Valeurs | comparaison par code aux champs de la notion : nombres, unités | toutes les valeurs utiles présentes ; aucune inventée ou altérée |
| Consignes | présence de la consigne, de l'ordre des étapes, du critère, des variantes demandées | aucune étape perdue ni inversée ; le bon exercice |
| Sens golfique | Kris lit et note : fidèle, affaibli, faux | aucun « faux » ; aucune conclusion interdite |
| Protection | mesure indépendante de QUALYS sur le servi, hors blocs autorisés ; `suite_max`, `suites_6_7` | 0 suite au seuil non autorisée |
| Conversation et latence | replis comptés à part ; appels et durée par tour ; avis court de Kris | aucun appel ajouté hors reprise ; durée publiée |

Les tours en repli restent visibles et comptés ; ils ne notent pas le sens golfique. Un lot aussi petit signale des défauts, il n'établit aucun taux.

## 6. Arbitrages de Kris

| N° | Question | Recommandation | Statut |
|---|---|---|---|
| A-1 (reprend K-2) | Quels contenus peuvent être restitués mot pour mot ? | consigne, valeurs, critère, variantes, question et choix des notions **écrites ou possédées par NILS et validées** ; un exercice à la fois ; vidéos, livres, tiers et prose de fiche : non. Après relevé des origines et avis de SECURITY | **ouvert** |
| A-2 | Retoucher quelque chose sur les quinze fiches avant le GraphRAG ? | **non, rien** ; le minimum, si des essais conversationnels sur ces fiches devenaient indispensables, serait C4 seul | **ouvert** |
| A-3 | Sur une recopie de prose, accepter la reprise (C6) avant le repli ? | oui sur le principe, dans le chantier GraphRAG, une reprise au plus, activée sur comptes ; aucun autre appel | **ouvert** |

**Dépendances** : K-A et paliers T1 à T4 ; forme réelle de `C8…` [NV]. **Hors périmètre** : développement, recette, nouveau contenu golfique, JEV, MNÉMO.

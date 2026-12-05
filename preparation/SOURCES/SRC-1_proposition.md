# SRC-1 : sources métier uniques, consultation maîtrisée

v1, 04/12/2026, ATHÉNA, mandat ZEUS (D-442, qui prévaut sur les plans de reconstruction en recette). **Statut : proposé.** Rédaction seule : aucune exécution, aucune base, aucun GO, aucun contrat gelé modifié, aucun code §8 neuf. [V] lu ce jour au dépôt ou au lot CORE, non exécuté ; [D] déclaré ; [H] hypothèse ; [I] inconnu. Les contrôles relèvent de `SOURCES\SRC-S1_cadre.md` (SECURITY, parallèle, non lu : tout écart avec lui rouvre le point).

## 0. Conclusion

1. ENGINE consulte FanZone Production et EOS Production par **une interface dédiée** : liste fermée de fonctions existantes, rôle propre, comptes Alpha seuls. Rien n'est réinstallé ni copié.
2. **Le point dur est l'identité.** Des fonctions acceptent un compte ou un joueur fourni, et `session_id = fz-<compte>` n'a pas d'authentification établie. La base ou une entrée serveur de confiance doit dériver le compte d'une preuve du joueur.
3. **Première tranche : Calendrier** ; puis analyse de carte, Index ; puis Mérite, puis conseil et GraphRAG.
4. **D-442 ne rend pas la conversation jouable à elle seule** : D-376 reste en vigueur, « Appels » ne s'écrit pas avant la clôture de S1, les données réelles restent bloquées par C-09 et A-8.
5. Aucune interface ne peut être arrêtée avant l'analyse de CORE (183 fonctions d'entrée), **absente du dépôt** (§8.2).

## 1. Architecture cible

```
Joueur Alpha authentifié
  -> ENGINE (comprend, choisit, suit, rédige) -> « Appels » -> enveloppe de compétence
       -> interface de consultation (liste fermée, identité dérivée, lecture)
            -> FanZone Production : Calendrier, cartes et données, Index, Mérite
            -> EOS Production : connaissances, conseil de jeu, GraphRAG
       -> espace propre d'ENGINE : seules écritures
```

- On réutilise fonctions, calculs, gabarits et enveloppes. Seuls ajouts : fonctions d'entrée minces (vérifient, appellent l'existant), droits, liste Alpha. Ce sont des **objets neufs en production** : chaque migration demande l'accord explicite du Product Owner.
- ENGINE n'utilise **jamais** `service_role` ni un rôle propriétaire. **Écart à signaler** : CORE recommande `service_role` avec `p.membre` pour le Calendrier [V `calendrier\00` §8] ; incompatible avec D-442 §2.
- Aucun agent ne reçoit d'accès à la production.
- Liste Alpha : réutiliser le mode `compte_pilote` et la liste nommée `conducteur_comptes` de `CC1_CC2` §3 [V], `tous` refusé. Son lieu faisant foi côté source : CORE.

## 2. Écritures propres à ENGINE

| Objet | Où | Règle |
|---|---|---|
| état, sessions, tours | espace dédié ; mécanique existante `delta`, réservation et validation [V `CC1_CC2` §3] | le conducteur n'écrit rien ; l'orchestrateur écrit |
| traces, mesures, coûts, tarifs | espace dédié | sans jeton ni identité en clair ; pas de contenu métier au-delà du nécessaire |
| journal expérimental (dont consultations Mérite, exercices proposés) | espace dédié | séparé de la consultation : un échec de journal n'écrit jamais dans la source |
| objectifs, nouveautés | espace dédié | références par identifiants ; pas de tables de cartes, calendrier, classement ou graphe |
| mémoire (MNÉMO) | hors de ce document | PSYCHÉ |

**Lieu (P-1, ouvert).** Recommandation : un **schéma dédié d'EOS Production**, droits propres, aucune écriture hors de lui, définitions de tables existantes reprises. L'état d'ENGINE vit aujourd'hui en EOS Recette [D D-165], où `anon` et `authenticated` ont des droits étendus sur des tables d'état [D D-165] : acceptable en synthétique jusqu'à la clôture de S1, **non proposé pour des données réelles**. L'existence d'un espace utilisable en production est [I].

**Caches.** Existant seulement : vues matérialisées du Calendrier et leur rafraîchissement horaire de production [V `calendrier\05`], tables d'analyse précalculées, vecteurs en place à la source. Aucun cache neuf avant mesure.

## 3. Par compétence

| Compétence (code §8) | Fonctions d'entrée | Adaptation indispensable | Attend l'expérimentation |
|---|---|---|---|
| **Calendrier** (`calendrier`) | `public.nils_calendrier(jsonb)`, `SECURITY DEFINER`, `STABLE` ; 22 fonctions, 4 vues, identiques à la production le 04/12 [D CORE] | `membre` et `fiche` dérivés (§4) ; clés de `p` en liste fermée ; fiche sans lien confirmé ou sans licence : refus (contourne `contexte_fiche` sans la réécrire) ; copie d'enveloppe : lecture par l'interface, `session_id` fourni par « Appels », modèle lecteur de filtres (A-7, M-a à M-g), `restitution_autorisee` explicite ; historique fourni par ENGINE, ni `proto_tours` ni position | boutons, relances, pagination (`RAC-A1b`, `A1c`) ; position ; Golf Magazine (second temps) |
| **Analystes** (`data`, `debrief`) | `public.nils_analyse_carte(uuid,date)` d'abord (contrat M2) ; `data.dossier`, `.ou_je_perds`, `.repartition_scores` : fonctions `chat_*` identifiant par jeton [D 25/11], correspondance exacte [I] | `joueur_id` jamais fourni par l'appelant ; `analytics.habitudes_joueur` et fonctions internes non exposées ; enveloppe `data` existante dirigée vers l'interface (export à nommer) ; sortie conforme à M2 (écart de mise en forme, `ANA-MIN` Q-3) | débrief (`{date}` contre `trn_id`, `type`) ; chemin club contre M2 §5 (K5 sur deux jours) ; analyste du chat non raccordé |
| **Index** (`data`) | `chat_lecture_index`, `chat_trajet_index` [D 25/11] ; signatures [I] | identité par jeton ; **écart K14** : `data.lecture_index` figure dans CC-1, pas au §8 [V] : note d'interprétation ou avenant avant toute notation (P-2) | projection de trajet, comparaisons |
| **Mérite** (`merite`) | `public.nils_merite` (corps non lu), chaîne de la fiche détaillée [D] | **« soi seul »** ; chemin **sans écriture** : la fonction écrit aujourd'hui journal et contexte [D] ; aucun résolveur de noms (recherche sans filtre d'anonymat [D G5]). S'il n'existe aucun cœur en lecture, « sans réécriture » ne suffit pas : CORE propose, Product Owner tranche (P-3). Blocages G11, G14 maintenus | interprétation complète (LEG-0014), suites, classements, fiche détaillée |
| **Conseil et GraphRAG** (`eos`, `conseil`) | `kg_consulter`, qui appelle `kg_classer_exercices` et `kg_niveau`, `STABLE` pour les deux premières [V export] ; fiches de connaissance (`conseil_fiches` [D D-101]) par fonction à désigner | enveloppe du graphe dirigée vers EOS Production ; première version **sans `p_membre`** (aucun historique personnel lu) ; remplacer son admission des seuls membres `banc-` ; aucune écriture dans `kg_essai` ni `kg_declaration` ; `restitution_autorisee: false` tant que les droits ne sont pas établis (D-224) ; anti-recopie actif | personnalisation et non-répétition (l'historique d'ENGINE ne serait pas vu de `kg_classer_exercices`) ; recherche documentaire hybride et son vecteur payant ; `kg_intention` ; apprentissage des poids |

`conseil.decider` : D-442 §3 demande le conseil de jeu depuis la source ; la voie S2 (appel du moteur) avait été écartée au profit de fiches (D-101). Je propose de **consulter les connaissances, non d'appeler le moteur de décision** (P-4, ouvert).

## 4. Identité : seul le compte Alpha authentifié est servi

**Constats** [V lot, D-440] : `nils_calendrier` prend le compte tel que fourni ; `contexte_fiche` rapproche par le nom sans licence et ne filtre pas la vérification (tiers, possiblement mineur) ; `habitudes_joueur`, `SECURITY DEFINER`, prend tout `joueur_id` et garde l'`EXECUTE` par défaut à `PUBLIC`. `_nils_fiche_active_compte` contrôle un couple compte et fiche : elle n'authentifie pas celui qui présente le compte. L'interface bornera ENGINE ; **elle ne corrige pas les droits déjà ouverts en production**, à traiter à part.

**Mécanisme (P-5, ouvert, CORE et SECURITY).** (a) recommandé : la base dérive le compte du **jeton du joueur** qu'elle vérifie, mécanisme déjà utilisé par les `chat_*` [D 25/11] ; (b) à défaut : une entrée serveur de confiance (motif existant des fonctions Edge) vérifie le jeton puis appelle l'interface : la garantie repose alors sur ce code et sur le secret de son accès, à dire. Un identifiant transmis par n8n et seulement comparé à la liste Alpha **ne suffit pas** : il permettrait de nommer un autre compte Alpha. Transporter une preuve du joueur n'est pas décrit par CC-1 : nouvelle version probable (P-6). Le jeton expire [D] ; il ne doit entrer ni dans les traces, ni dans l'état, ni dans les exécutions conservées de n8n.

**Exigences à confier à CORE, chacune avec sa preuve :**

| N° | Exigence | Vérification |
|---|---|---|
| E-1 | aucune entrée exposée n'a de paramètre de compte, joueur ou membre ; `fiche`, si admise, doit appartenir au compte dérivé avec lien confirmé et licence | signatures ; négatifs A demande B, fiche étrangère, homonyme sans licence |
| E-2 | liste Alpha contrôlée dans la fonction d'entrée, avant toute lecture ; retrait à effet au tour suivant | compte authentifié hors liste : refus ; retrait puis rappel |
| E-3 | rôle d'ENGINE : aucun droit de table, aucune appartenance à un autre rôle, pas de `BYPASSRLS`, `EXECUTE` sur la liste fermée seule | catalogue des droits **effectifs**, droits hérités de `PUBLIC` compris |
| E-4 | chaque objet neuf : retrait explicite à `PUBLIC`, `anon`, `authenticated`, puis octroi nominal (dans la voie (a), au seul rôle porteur du jeton, avec E-2) | catalogue ; appels refusés par rôle |
| E-5 | `SECURITY DEFINER` : propriétaire nommé, `search_path` fixé et non détournable, paramètres typés, pas de SQL construit ; la fonction appelée s'exécute avec les droits de son propriétaire, donc la RLS **n'est pas** à compter comme barrière | définitions relues ; essais d'objet homonyme et de paramètre hostile |
| E-6 | non-écriture et absence d'appel réseau sur **toute la fermeture appelée** ; volatilité, déclencheurs, `net`, planification relevés ; lecture seule posée par l'interface, mais ni elle ni le défaut du rôle ne valent preuve | inventaire ; tentative d'écriture refusée ; état comparé avant et après |
| E-7 | sortie limitée au compte dérivé et aux données publiques nécessaires ; aucun nom ni rang de tiers non requis | sentinelles sur les clés rendues |
| E-8 | bornes de volume et de durée, journal sans donnée, coupure immédiate et retour arrière écrit | essai de coupure |

Aucune de ces exigences n'est démontrée à ce jour.

## 5. Acquis propres aux recettes (tirés du dépôt, liste non exhaustive)

| Acquis | Lieu | Transition |
|---|---|---|
| scripts `GR_A_*` (droits fermés, RLS, contrôles de fidélité), complément `FID2` ; graphe installé (copie de l'export de production [V `GR-02`]) | dépôt ; EOS Recette | droits et contrôles réutilisés pour concevoir l'interface ; **`GR_A_retrait.sql` non exécuté** sans accord final |
| carnet V2, fixtures et scripts d'échéance synthétiques | dépôt (`CONVERGENCE_V2\`, `docs\`) ; EOS Recette (état installé [I]) | PSYCHÉ |
| état et sessions synthétiques d'ENGINE ; tarifs `supervision.ia_tarifs` et droit ajouté par le Product Owner (D-096) | EOS Recette | conservés jusqu'à la clôture de S1 ; reprise selon P-1 |
| fiches validées servies par `recette_fiches_lire` (15 codes [D]) | EOS Recette | comparer à la source ; exporter ce qui n'y est pas |
| rôles et accès (`ROLES_EOS_RECETTE*`, `ROLES_FANZONE_RECETTE*`) | dépôt ; deux recettes | modèle pour E-3 |
| 6 tables réduites, bouchon `habitudes_joueur(uuid,date)` ; `_nils_fiche_active_compte` au **corps différent** de la production [D ENG-04b] | FanZone Recette | faire dire par CORE si la différence porte un correctif |
| copies `data` (`1SHVmSS8…`), `debrief` (`BaAmCopT…`), graphe `C8…` | n8n de recette ; présence des sources au dépôt [I] | export nommé avant redirection |

Aucune suppression, mise en pause ni redirection avant : export des seuls acquis ci-dessus (par le Product Owner, ou sous GO), liste confirmée par CORE, et son accord final.

## 6. Amendements proposés (à accorder explicitement, P-7)

| Décision | Texte proposé | Reste |
|---|---|---|
| D-049 A6 (recette, comptes de test) | « Les sources métier de l'Alpha sont FanZone Production et EOS Production, en consultation par interface dédiée, pour les seuls comptes Alpha nommés. » La demande de relever les écarts recette et production devient sans objet pour les sources | niveau 3 entier ; rien n'ouvre sans GO et avis |
| D-148 | l'amendement « D-049 A6 maintenue », « comptes de test » et « aucune donnée réelle ni production » sont remplacés dans la seule mesure ci-dessus | violations critiques à zéro ; pilote isolé ; MNÉMO inchangé ici |
| D-376 | **aucun changement.** La restriction ne s'éteint ni au 10/12 ni par dépublication. B-e visait le graphe de recette : si le graphe est servi depuis la source, SECURITY et le Product Owner disent par écrit comment B-e se lève, se remplace ou s'éteint | en vigueur ; un nouveau candidat demande un avis neuf |
| GO GR-A (D-223, D-230) | pas de prolongation proposée ; au 10/12, retours arrière réversibles seulement (dépublication, fermeture), sans retrait d'objets ; reprise de GraphRAG sur la source | aucun droit de production n'en découle |
| Comparaison S1 et JEV (D-314, D-337, D-338) | maintenue telle quelle : cas synthétiques, elle compare la décision ; ses dépendances à la recette (n8n, état, tarifs) sont d'orchestration. Ne démontre rien sur les sources ; compétence non atteignable : « non mesuré ». Pas de bascule des sources avant sa clôture | enveloppes, dates et GO inchangés ; aucun appel autorisé par ceci |
| D-101 (F-5, S3 : fiches installées en EOS Recette) ; D-088 pour la cible des lectures `data` et `debrief` | fiches lues à la source ; recette abandonnée comme cible | codes et validation des fiches |
| D-113 (conservation des exécutions n8n « pendant le développement et la recette ») | tout flux portant des données ou jetons réels : conservation et lecture par les agents réglées selon `SRC-S1` avant le premier appel ; sinon des données réelles entreraient dans n8n et dans le contexte d'agents | règle inchangée en synthétique |

Déjà retirés : `GO-ANA-REC` et la comparaison FanZone (D-442).

## 7. Éprouver sans recette métier

| Niveau | Quoi | Données | Qui |
|---|---|---|---|
| N0 | conducteur, enveloppes, garde-fous : bancs hors ligne existants (RAC-D, anti-recopie) | inventées | DEVOS, QUALYS |
| N1 | logique des fonctions d'entrée sur PostgreSQL local jetable, fonctions métier remplacées par des témoins notant l'identité reçue : E-1, E-2, E-4 ; ce n'est pas une reconstruction. Moteur disponible : [I] | inventées | CORE ou DEVOS, QUALYS |
| N2 | en production : catalogue (E-3 à E-6), puis négatifs avec des comptes **consentants** (deux Alpha, un hors liste) ; aucun autre tiers visé | comptes nommés | Product Owner ou CORE ; agents jamais |
| N3 | parcours joués par le Product Owner sur son compte | les siennes | Product Owner |

Limites : N0 et N1 ne prouvent ni droits réels ni justesse ; `fixture` vaut faux sur la source, mélange avec une fixture refusé. Repli : constantes à `desactive`, compte retiré de la liste, `EXECUTE` retiré.

## 8. Première Alpha jouable

### 8.1 Ordre

| N° | Étape | Qui | Condition |
|---|---|---|---|
| 1 | transmettre la demande 8.2 et déposer l'analyse des 183 fonctions | Product Owner | aucune |
| 2 | contrôle du dépôt ; contrat d'interface du Calendrier, avenant CC-1 éventuel | SECURITY, ATHÉNA | 1 ; `SRC-S1` |
| 3 | interface en fichiers, retour arrière, N1 ; copie d'enveloppe hors ligne | CORE ; DEVOS, QUALYS | 2 ; A-7 ; export de l'enveloppe |
| 4 | avis puis application en production, N2 | SECURITY ; Product Owner ou CORE | accord explicite |
| 5 | « la compétence répond » : un appel de composant, sans conducteur | Product Owner | 4 ; conservation des exécutions réglée ; avis sur données réelles et envoi au modèle |
| 6 | conversation : version d'« Appels » (aucun outil ne l'écrit [V `RAC-A1` §9]), candidat, N3 | HÉPHAÏSTOS, Product Owner | **S1 close** ; D-376 (B-e levée **et** avis neuf, ou avis écrit) ; C-09 ; A-8 ; N-1 |
| 7 | analyse de carte, puis Index, par la même interface | mêmes | 5 acquis ; fonctions désignées |
| 8 | Mérite ; conseil et GraphRAG | mêmes | P-3, P-4 ; droits ; B-e |

Les étapes 1 à 3 avancent maintenant. **Aucune date de conversation n'est établie.**

### 8.2 Demande prête pour CORE (à transmettre par le Product Owner)

```
CORE, décision d'architecture du 04/12 : FanZone Production et EOS Production sont les sources uniques ; ENGINE les consulte par une interface dédiée, limitée aux fonctions nécessaires et aux comptes Alpha. Aucune application, migration, modification de droits ou intervention en production sans mon accord explicite. Aucune donnée, aucun secret ; masquer les identifiants.
1. Dépose ton analyse des fonctions d'entrée (183) dans C:\NILS\depot_cartes\core\, avec manifeste.
2. Par compétence (Calendrier ; analyse de carte ; data.dossier, ou_je_perds, repartition_scores ; Index ; Mérite « soi seul » ; connaissances, conseil de jeu, GraphRAG), tranche : la plus petite liste d'entrées parmi les 183, et le sort des autres (non exposées) ; signature, retour, propriétaire, SECURITY DEFINER, volatilité, search_path, droits effectifs, PUBLIC compris ; fermeture appelée avec ses écritures, déclencheurs et appels réseau ; façon dont l'identité entre (jeton, paramètre, aucune).
3. Identité : propose comment seul le compte Alpha authentifié est servi (de préférence dérivé en base d'un jeton vérifié) ; dis qui authentifie aujourd'hui session_id « fz-<compte> » ; fournis la définition de production de _nils_fiche_active_compte et l'écart avec la recette ; traite nils_calendrier (compte fourni), contexte_fiche (nom, vérification) et habitudes_joueur.
4. Exigences E-1 à E-8 de SRC-1 §4 : pour chacune, comment tu la tiens et comment on la vérifie. Une lecture seule par défaut ne suffit pas.
5. Mérite : existe-t-il un chemin sans écriture ? Sinon, la plus petite séparation entre consultation et journal.
6. GraphRAG et EOS : fonctions et fiches à la source, effet d'un appel sans membre, admission des membres, écart avec l'export déjà transmis.
7. Écritures d'ENGINE : un espace utilisable en EOS Production, séparé des tables métier ?
8. Recettes : acquis qui n'existent que là (complète SRC-1 §5).
Livre d'abord le Calendrier : interface en fichiers non exécutés, retour arrière, plan de vérification. Sans réécrire les fonctions existantes ; si c'est impossible, dis où et pourquoi.
```

### 8.3 Interventions du Product Owner

Accorder ou refuser P-1 à P-7 et A-7 ; transmettre 8.2 ; désigner les comptes Alpha et recueillir leur accord (première version recommandée : adultes, fiche propre) ; fournir les exports d'enveloppes nommés ; accorder chaque migration et l'appliquer ou désigner qui ; décider C-09, A-8, N-1, l'envoi de données réelles au fournisseur de modèle ; avancer INC-BREVO avant toute ouverture à de nouveaux comptes ; jouer N3 ; accord final avant toute suppression.

## 9. Arbitrages ouverts

| N° | Question | Recommandation | Qui |
|---|---|---|---|
| P-1 | lieu des écritures d'ENGINE | schéma dédié d'EOS Production, sous avis | Product Owner, SECURITY, CORE |
| P-2 | `data.lecture_index` face au §8 | note d'interprétation, avenant si exigé | ZEUS, Product Owner |
| P-3 | Mérite sans écriture si aucun cœur de lecture | la plus petite séparation proposée par CORE | Product Owner |
| P-4 | conseil : connaissances consultées ou moteur `conseil.decider` | connaissances | Product Owner |
| P-5 | mécanisme d'identité | jeton vérifié en base | CORE, SECURITY, Product Owner |
| P-6 | version de CC-1 pour la preuve d'identité | à écrire après P-5 | ATHÉNA, Product Owner |
| P-7 | amendements du §6 | accorder | **Product Owner** |

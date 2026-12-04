# RAC-A1c : boutons du Calendrier, `session_id` par « Appels », analyse du jeu, Mérite « soi seul »

v1, 04/12/2026, ATHÉNA, mandat ZEUS. **Statut : proposé.** Complète `RAC-A1`, `RAC-A1b` et `L1\` ; prévaut sur les seuls points nommés ici. Aucun code, aucune exécution, aucun contrat gelé modifié, aucun code §8 neuf, aucun GO.
Marques : [V] lu au dépôt ce jour, non exécuté ; [D] déclaré par `L1\L1_sources.md` à sa date ; [H] hypothèse ; [I] inconnu. « CS » : extrait gelé v0.1.8 de « Comprendre et sélectionner ». « X10 » : `D1\extraction\10.js`.

## 1. Boutons du gabarit Calendrier (L1-2)

Les libellés viennent d'une description [D 28/11]. F1 (`RvwcQD6bSA8aaGms`) n'a pas été lu. Un choix peut porter `libelle` et `question` distincts : le texte réellement envoyé est [I].

Lecture statique de CS l. 90-95 et de `V04_2R_RAC\src\raccord_v04.js` (RAC-D en cours, constantes `desactive`) [V, non exécuté] :

| Message | Base | Raccord RAC-D |
|---|---|---|
| « Ce week-end » | `calendrier.rechercher` | sans objet |
| « Et dans le 92 ? » | aucun appel | `relance_calendrier`, si active |
| « Les 10 suivantes » | aucun | aucun |
| « Par golf » | aucun | aucun |
| « 18 trous » | aucun | aucun |
| « Autour de moi » | aucun | aucun |
| « Comment je m'inscris ? » | aucun | aucun |
| « Les départs sont sortis ? » | aucun | aucun |

**Règle proposée `boutons_calendrier`** (constante neuve, livrée `desactive`, dans `raccord_v04.js`, sous `v04.v = 2`) :
- toutes les conditions : aucun appel choisi avant elle ; aucun refus du tour ni visant le Calendrier ; ni clôture, incompréhension, synthèse ou émotion ; thème du sujet courant **égal** à `calendrier` (les boutons du gabarit ne sont servis que sur la voie directe, Calendrier seul [V `D1\extraction\12.js`, `14.js`]) ; message normalisé **entier** égal à une entrée d'une liste fermée, « ? » final facultatif ;
- liste provisoire : les six messages non couverts ci-dessus ; remplacée par les `question` du gabarit après lecture de F1 ;
- effet : un seul `calendrier.rechercher`, `{ message }` ; sujet gardé, comme `RAC-A1b` §2.

**Critères** : B1 chaque entrée après un tour Calendrier : un appel ; B2 session neuve, autre thème, thème combiné, refus, entrée noyée dans une phrase : aucun appel dû à la règle ; B3 constante éteinte : sortie identique ; B4 après F1, chaque message que le gabarit peut émettre est couvert par la base, la relance ou la liste, sinon publié « non servi ».

**Limite non couverte par le routage** [H] : l'enveloppe ne lit que les 2 dernières questions [D]. Après deux boutons de suite, la demande d'origine peut sortir de sa vue (pagination, filtres). À éprouver en RAC-D3 sur trois tours ; si l'enveloppe ne tient pas, bouton retiré de la liste et écart publié. « Autour de moi » : aucune position transmise ; si le module ne le dit pas, bouton non servi.

## 2. `session_id` : « Appels » vers le Calendrier

Deux notions portent le même nom [V `D1\extraction\03.js` en-tête ; CC-1/CC-2 §1 et §3] : le `session_id` **conversationnel** que le conducteur envoie à « Appels » (X10), et le `session_id` **d'identité** du CC-1 d'une compétence (`fz-<uuid compte>[__<uuid fiche>]`). Le premier ne doit jamais servir de second. « Appels » v0.1.13 construit le CC-1 du Calendrier sans `session_id` [D].

CC-1 construit par la future version d'« Appels » (`RAC-A1` §9, point 2) :

| Champ CC-1 | Valeur |
|---|---|
| `session_id` | `identite.session_fanzone` de la requête (X10 transmet `identite`) ; jamais le `session_id` conversationnel. Suffixe de fiche : non ajouté en v1 |
| `joueur` | `joueur_id` : `identite.joueur_id`. `fanzone_uuid` : correspondance [I] |
| `parametres` | `{ message }` seul |
| `contexte.historique_calendrier` | `historique_calendrier` de la requête, au plus 6 |

- `identite.data_autorisee` différent de `true`, ou `session_fanzone` absent : aucun appel, retour de refus. La sélection choisit pourtant le Calendrier sans identité [V CS l. 102] : le tour dit alors l'indisponibilité.
- L'enveloppe (C-f) refuse **avant** modèle et fonction si la session est absente, forgée ou discordante.
- Contrôle après lecture (`resultat.filtres.membre`) : le membre attendu par « Appels » et le membre dérivé par l'enveloppe doivent venir de la même correspondance. `membre_eos` retombe sur la valeur commune `banc-conducteur` [V `03.js`], interdite comme défaut (SEC-RAC-S1 §3). Correspondance [I] : demandée à CORE ; non établie, arrêt de RAC-D3.
- Source d'« Appels » absente du dépôt ; toute écriture reste bloquée (SEC-RAC-S1 G6). Seule la construction du champ se prépare hors ligne.

## 3. Analystes de jeu : plus petit contrat suivant

Périmètre tranché par R-2 (D-410) : analyse des données et cartes, débrief en lecture, analyste du chat inchangé. K4-2 est clos.

**3.1 `data.analyse_carte` d'abord.** Contrat M2 et choix par le conducteur existants [V] : aucun changement du conducteur. Les trois autres `data.*` restent choisies comme aujourd'hui, sans engagement de recette ici (objets et identité en recette [I]).

| Point | Exigence |
|---|---|
| Entrée | CC-1 de M2 §1 ; `session_id` d'identité comme au §2 ; `parametres` : `{ date? }` |
| Sortie | CC-2 de M2 §2 à §7 ; seuls les `chiffres_citables` ; `restitution_autorisee` booléen explicite sur chaque source |
| Erreurs | identité forgée, date invalide ou hors plage : refus ; aucune carte : `vide` ; objets absents : `indisponible` ; jamais de chiffre de remplacement |
| À établir sur F2 | capacité présente ou non dans `1SHVmSS8rM9r1AfZ` ; contrôle d'identité ; requêtes en lecture seule ; champ de restitution |
| Hors lot | objets de cartes (demande CORE transmise, D-411) ; publication de la cible : un sous-workflow non publié sort `indisponible` [D `SEC-APPELS_constat` §4], autorisation de Kris requise |

**3.2 Débrief en lecture : fiche d'interface seulement.** Le conducteur prépare `debrief.dossier_epreuve` avec `{ date? }`, interface provisoire (`DEBRIEF_APPEL` à `desactive`) [V `D1\extraction\45.js`]. L'enveloppe décrite attend `trn_id` et `type` (`federal`, `club`) [D 25/11]. **Incompatible en l'état.** Lire F3 donne les noms de capacités, paramètres, statuts, clés de `resultat` et nœuds d'écriture (fiche P-1 d'`ENG-05`). Puis avenant ENG-05 v1.2 avant tout passage en `reel`. Aucune écriture de débrief ; aucun identifiant d'épreuve inventé. Le débrief ne retient pas l'analyse de carte.

## 4. Mérite « soi seul » : plus petit contrat suivant

Choix au conducteur : porté par RAC-D (`merite_soi`, M-1), appel `merite.interroger` `{ sujet: 'soi', nature: 'situation' }`. L'enveloppe attend `parametres.fiche` (9 champs) et `question` [D]. La traduction se fait dans la copie, pas dans le conducteur.

| Point | Exigence |
|---|---|
| Entrée admise | exactement `{ sujet: 'soi', nature: 'situation' }` ; tout autre champ ou valeur : refus sans lecture |
| Traduction | une fiche **constante**, écrite d'après les valeurs lues dans F4 ; aucun nom, aucun message du joueur, aucun modèle. Si `question` est obligatoire : texte fixe |
| Identité | contrôle avant lecture, comme au §2 ; membre jamais issu de `parametres` |
| Sortie | `texte_valide` du gabarit existant ; servable seulement si toutes les sources sont à `true` (`RAC-A1b` §5) ; aucun nom ni rang d'un tiers |
| Statuts | `ok`, `vide`, `partiel` (précision, dite telle quelle), refus, `indisponible` |
| Écritures | aucune : journal et contexte retirés de la copie ; liste des nœuds écrivants publiée |
| Bloqué | copie de `nils_merite`, export, recette : SEC-RAC-S1 §4, G11, G14. Rien n'est levé |

L1-4 (portage de l'interprète) reste ouvert et n'est pas requis ici.

## 5. Mandat prêt : RAC-D4 (DEVOS, puis QUALYS)

- **Prérequis** : RAC-D livré et accepté ; ce contrat ; base désignée par ZEUS. Hors ligne, retours synthétiques, sans réseau ni modèle. Conditions SEC-RAC-S1 §2.1.
- **D4-A, sans attendre de fichier** : règle `boutons_calendrier` (§1) ; fonction pure de construction du CC-1 du Calendrier (§2) avec ses refus. Critères B1 à B3 ; session conversationnelle sentinelle absente du CC-1 ; identité absente : aucun CC-1 ; toutes constantes éteintes : sorties identiques à celles de RAC-D ; nœuds gelés identiques à l'octet.
- **D4-B, après dépôt de F2, F3** : fiches d'interface `data` et débrief (§3) et retours synthétiques conformes. Aucun code de compétence ni du conducteur.
- **D4-C, après dépôt de F4** : fiche d'interface Mérite, fonction pure de traduction (§4), retours synthétiques, liste des écritures. Négatifs : champ ajouté, `sujet` différent, nom en paramètre : refus.
- **Avant lecture d'un fichier déposé** : contrôles de `L1_fichiers_a_deposer.md` §6 ; mandat de ZEUS nommant le fichier. Aucune adresse, référence de projet ni valeur recopiée au dépôt ; aucun JSON brut déplacé.
- **Livrables** : base désignée pour le code ; `preparation\RACCORD\D4\` pour fiches et relevé.
- **Arrêts** : nœud gelé à modifier ; appel de modèle ajouté ; motif de secret ou donnée personnelle ; refus d'outil.

## 6. Contradictions à trancher

| N° | Contradiction | Proposition | Qui | État |
|---|---|---|---|---|
| X-1 | `session_id` : même nom, deux notions ; `RAC-A1` §3 et L1 §3.3 ne le disent pas | §2 | ZEUS | ouvert |
| X-2 | M-b exige « les deux dernières questions **du Calendrier** » ; ENGINE transmet les 6 derniers échanges de **tous domaines**, réponses comprises (X10 l. 14) ; l'enveloppe lit les 2 dernières questions de session [D] | v1 synthétique : lire M-b « deux dernières questions de la session », sentinelles sur le reste ; avant donnée réelle, filtrage par domaine à concevoir (aucune étiquette transmise) | ZEUS, SECURITY | ouvert |
| X-3 | Débrief : `{ date? }` contre `trn_id`, `type` | §3.2 | ZEUS ; Kris si `ENG-05` K-6 est touché | ouvert |
| X-4 | Mérite : `{ sujet, nature }` contre `fiche`, `question` | traduction dans la copie (§4) | ZEUS | ouvert |
| X-5 | `RAC-A1` §13 « deux adaptations » ; L1 sources « C-f à décider » ; L1 précisions : C-a à C-f, C-f exigée | précisions §4 ; mandat RAC-D3 à lire ainsi | ZEUS | à confirmer |
| X-6 | `L1\` marque ouverts A-7, A-3, L1-1, K4-2 et dit R-1 à R-4 introuvables | clos par D-407 et D-410 ; L1-4, L1-3, A-6 restent ouverts | ZEUS | à consigner |
| X-7 | Membre contrôlé après lecture contre membre dérivé par l'enveloppe | §2 | ZEUS, SECURITY, CORE | ouvert |
| X-8 | Définitions du Calendrier : export sur G: bloqué (SEC-RAC-S1 G13) | demande ciblée à CORE (`DEMANDE_CORE_calendrier.md`) ; ne lève pas G13 ; envoi décidé par Kris, revue SECURITY avant lecture du dépôt | Kris | ouvert |
| X-9 | L1-2 | règle du §1 | ZEUS, QUALYS | ouvert |

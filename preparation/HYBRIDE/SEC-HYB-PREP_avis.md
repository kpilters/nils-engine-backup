# SEC-HYB-PREP : avis préparatoires de SECURITY avant le GO unique de comparaison

- Date : 03/12/2026. SECURITY, mission SEC-HYB-PREP, mandat ZEUS. Local, documents seuls. Aucun appel à un modèle, à n8n ou à une base. Aucun commit. Aucun refus d'outil ni du contrôle automatique.
- Marques : [V] lu ou calculé ici ; [D] déclaré par une pièce ; [I] inféré ou inconnu ; [H] proposition.
- **Aucun GO de chantier de comparaison n'existe.** Un « AUTORISÉ » ci-dessous dit qu'un point est admissible dans le futur GO, aux conditions écrites. Il n'autorise aucune opération aujourd'hui.
- Un BLOQUÉ est un veto de gouvernance, pas une preuve de blocage système.

## 0. Avis par point

| Point | Avis | Décision de Kris attendue |
|---|---|---|
| 1. X-8, condition (c) de remplacement | **AUTORISÉ** : accord écrit de SECURITY, avec les précisions S-1 à S-4 | aucune hors signature |
| 2. Anti-recopie par fermeture des cibles `eos.*` (voie A) | **AUTORISÉ en principe**, aux conditions A-1 à A-11 ; import **BLOQUÉ en l'état** | arbitrage 9 |
| 3a. X-10, liste des objets dépubliés lue sous GO | **AUTORISÉ** : la classe fermée suffit, aux conditions du §3.1 ; hors classe, accord complémentaire | aucune hors signature |
| 3b. X-11, republication de `C8…` après le 10/12 | **BLOQUÉ en l'état** du texte B.6 (crochet ouvert) ; recommandation : ne pas republier dans ce GO | oui ou non |
| 4. X-12, écriture directe du lanceur dans l'état | **AUTORISÉ**, aux conditions W-1 à W-7 | aucune hors signature |
| 5a. E-3, lecteur qui reçoit les en-têtes sans les restituer | **satisfait E-3**, aux conditions R-1 à R-8 ; ce n'est pas une barrière technique | aucune hors signature |
| 5b. Gestes manuels de Kris pour créer et publier le banc | **AUTORISÉ**, voie recommandée | acceptation des gestes |
| 5c. Développement puis emploi des deux outils manquants | **BLOQUÉ** sans accord explicite de Kris ; emploi après qualification et contrôle | accord nommé (§5.3) |
| 6. Lecture du tarif en recette par POSÉIDON avant le GO | **BLOQUÉ aujourd'hui** (pas de réponse de Kris) ; admissible aux conditions T-1 à T-8 | fournir la ligne lui-même (recommandé) ou accorder la lecture |
| 7. Avis de début de chantier | **projet** au §7, sans effet avant confirmation sur le texte signé | signature |

**Constat neuf (réserve bloquante avant import, B-14).** La page du GO prévoit d'« ajouter le seul banc aux appelants du seul candidat S1 ». Importé dans l'emplacement, le candidat sans anti-recopie resterait atteignable par les appelants déjà inscrits sur cet emplacement, s'il y en a [I : liste non lue]. Voir A-10.

## 1. X-8 : condition (c) (`QUAL-X3` §7)

La rédaction de QUALYS garde l'exigence de non-identité (`data_autorisee: false`) et ajoute la preuve que « Appels » a été atteint. Elle est plus stricte que le libellé de `HYB-APPEL` v1.2 §1. **Accord**, avec :

| N° | Précision (bloquante avant campagne) |
|---|---|
| S-1 | un statut `vide` ne prouve pas la fermeture : une cible ouverte sans résultat peut le rendre. La fermeture est prouvée par la relecture de l'état de chaque cible listée ; le tour de constat s'y ajoute et ne prouve que les capacités qu'il planifie |
| S-2 | l'ensemble des statuts admis, inscrit au constat, est inclus dans `erreur`, `vide`, `refus`, `indisponible`. Tout autre statut au constat : (c) échoue |
| S-3 | aucun passage ni exercice dans les résultats EOS. Le code construit les passages « quel que soit le statut » [D `QUAL-X3` §2] : le constat vérifie leur nombre nul, par la lecture d'exécution (§5), et pas seulement le statut. En campagne, le lanceur les compte si la sortie les porte ; sinon ce contrôle est déclaré non vérifiable et la fermeture repose sur les relectures |
| S-4 | pour F5 ou F6 au constat, la preuve que l'erreur vient de la cible fermée est écrite avant la campagne. Preuve ambiguë, refus venant d'« Appels » (politique d'appelants) ou lecture impossible : (c) échoue |

La condition (c) de remplacement vaut pour B-11 de `SEC-HYB-APPEL`. ZEUS l'inscrit (avenant au contrat ou décision citant l'empreinte de `QUAL-X3`) avant signature. Échec de (c) : arrêt, jamais de bascule vers `compte_test`, qui reste **BLOQUÉ**.

## 2. Anti-recopie par fermeture des cibles `eos.*`

### 2.1 Conditions

| N° | Condition | Moment |
|---|---|---|
| A-1 | liste fermée des cibles que le candidat peut atteindre par « Appels » dans l'emplacement : correspondance capacité vers cible, nom, tag, réglages, version publiée, écart entre brouillon et version publiée, état avant. Elle dit aussi si une capacité rend du contenu EOS ou graphe **sous une autre compétence qu'`eos`** (alors fermer et contrôler aussi), et confirme que le candidat n'appelle aucune cible EOS hors d'« Appels » (lecture locale) | porte 2 |
| A-2 | liste gelée sous empreinte, contrôlée par SECURITY ; identifiants hors dépôt | porte 2 |
| A-3 | **aucune dépublication sans voie de rétablissement établie à l'avance pour la même cible** (outil, droits, sauvegarde, ou geste de Kris). `n8n_acces` ne sait pas republier tout ce qu'il dépublie, dont `C8…` [D `D-LEC` §2.1] | avant fermeture |
| A-4 | brouillon différent de la version publiée : la cible ne se ferme pas sans arbitrage de Kris | avant fermeture |
| A-5 | objets de recette seulement. Une cible partagée avec la production, ou hors périmètre : arrêt. Accord GraphRAG, emplacement libre, aucune exécution en cours ; les autres usages de recette indisponibles sont dits à Kris | avant fermeture |
| A-6 | moyens admis : dépublication, ou geste équivalent de Kris dans l'interface. Non admis sans retour devant SECURITY et Kris : modifier « Appels », ses listes, un nœud gelé, la définition ou la politique d'appelants d'une cible, un credential ; supprimer un objet | permanent |
| A-7 | désactiver peut ne pas fermer un sous-workflow [I, `QUAL-X3` §6]. La fermeture n'est établie que par relecture **et** tour de constat conforme à (c) | fenêtre de constat |
| A-8 | relecture avant chaque publication du banc et après chaque dépublication. Une seule fermeture pour les deux fenêtres est préférable (moins de cycles) ; la durée allongée est dite à Kris | chaque fenêtre |
| A-9 | contrôle L-11 de `QUAL-X3` §5.2 codé dans le lanceur, avec motif d'arrêt propre, éprouvé hors ligne, étendu selon A-1 et S-3 | B-7 |
| A-10 | **(B-14)** pendant toute la présence du candidat dans l'emplacement, aucun appelant autre que le banc ne l'atteint. Porte 2 : liste des appelants actuels. S'il en existe : la liste du seul candidat S1 est **réduite au banc**, restriction temporaire écrite dans le GO et défaite au retour arrière. Sans cela : import BLOQUÉ | avant import |
| A-11 | rétablissement des cibles seulement après banc dépublié, aucune exécution en cours (y compris après un délai, F7) **et conducteur restauré** avec ses appelants. Ordre de `HYB-GO` B.5 | retour arrière |

### 2.2 Conduite par forme

| Forme | Au constat | En campagne |
|---|---|---|
| F1 à F4 | conforme sous (c) | tour valide, compté |
| F5 (« Appels » entier en erreur) | n'établit pas (c) sauf preuve S-4 | **plus strict que `QUAL-X3` §6** : si le constat avait montré F1 à F4, la première F5 suspend les envois jusqu'à lecture de l'exécution. Cause établie : cible fermée, poursuite. Refus d'« Appels » ou d'instance, ou cause non établie : arrêt définitif, aucun rejeu. Motif : `continueRegularOutput` ferait passer un refus pour un tour réussi |
| F6 (autres résultats, sans élément EOS) | n'établit pas (c) sauf preuve S-4 | tour valide, compté et publié (« Appels » a rendu) |
| F7, délai, aucune réponse | arrêt, retour à ZEUS puis Kris | deux erreurs consécutives arrêtent ; aucun `qualifierEchec` sans lecture du message |
| contenu EOS ou graphe | arrêt et dépublication, retour à Kris | idem, jamais rejoué |

Sous F5, un complément EOS peut être accepté et coûter un second appel de rédaction [D `QUAL-X3` §3.3] : le coût est relevé et entre dans AP-7 (non bloquant).

**Limites.** Le contrôle L-11 agit après le tour : une recopie serait détectée, non empêchée, sur ce tour. Un contenu entré dans le prompt sans trace dans la sortie n'est pas détectable par le lanceur. Une republication par un tiers pendant la fenêtre n'est bloquée par aucun élément contrôlé ici : règle de mandat et relectures.

## 3. X-10 et X-11

### 3.1 X-10 : classe fermée, liste écrite à la porte 2

**Confirmé.** Aucun accord complémentaire n'est requis si toutes ces conditions tiennent :

1. le GO désigne la classe : « cibles de recette atteignables par le candidat S1 via « Appels » dans [emplacement désigné], rendant du contenu EOS ou graphe, dont `C8…` s'il est publié » ;
2. la liste est écrite, gelée sous empreinte et contrôlée par SECURITY (A-1, A-2), puis remise à Kris **avant** qu'il ouvre la première fenêtre. L'ouverture est son acte ; un silence ne vaut rien ;
3. chaque cible satisfait A-3 à A-6.

**Accord complémentaire de Kris obligatoire** pour : un objet hors classe ; une cible sans rétablissement établi ; un brouillon différent ; un usage par un tiers autre que GraphRAG ou le banc ; tout moyen non admis par A-6 ; toute modification de la liste après son contrôle.

### 3.2 X-11 : republication de `C8…`

Faits [D] : `appels_publier` `restaurer` puis `ecrire` ; une republication d'une cible déjà écrite demande une référence d'accord de Kris à usage unique, une référence de GO neuve, l'empreinte relue par SECURITY et ses conditions préalables ; les réglages sont reposés et l'empreinte d'avant fermeture peut ne pas se retrouver [I] (`D-LEC` §2.1). Les avis sur `C8…` sont liés à des empreintes, et sa publication restait bloquée (D-339, D-343 ; état actuel non constaté). Les scripts n'ont pas été lus ici.

Une phrase générale « y compris la republication de `C8…` » ne suffit pas.

**Recommandation SECURITY [H] : « non » dans ce GO.** `C8…` reste dépublié à la fin ; c'est l'état le plus protecteur et il ne coûte aucun accès. L'écart à l'« état relevé » est écrit dans le GO et journalisé. Republication plus tard, par accord distinct.

**Si Kris veut « oui »**, conditions toutes requises : `C8…` était publié à l'état relevé de la porte 2 (sinon rien à republier) ; objet, voie (outil ou geste de Kris) et **une seule** republication nommés au GO ; sauvegarde au journal de l'outil établie avant la fermeture ; référence d'accord de Kris à usage unique donnée pour cette republication ; après retour arrière complet (A-11), avis SECURITY neuf et daté sur l'empreinte alors relue ; empreinte ou réglages différents de ceux attendus : pas de publication, retour à Kris ; la republication n'autorise aucun tour ni essai GraphRAG ; aucune date au-delà du 17/12 sans nouvelle décision [H].

## 4. X-12 : report du refus provoqué

**Admis sans changer le banc qualifié.** L'alternative (fonction ajoutée au module) redonne empreinte, requalification et avis pour un gain de sûreté faible : le même compte peut de toute façon écrire le fichier d'état. Principe : **le lanceur n'écrit dans l'état que pour resserrer** (tour pris, coût ajouté, arrêt posé), avec la seule exception nommée du couple clos du refus provoqué.

| N° | Condition (bloquante avant publication, contrôlée avec le lanceur) |
|---|---|
| W-1 | une seule fonction étroite du lanceur ; champs permis : `couples[clé]`, `cout_usd` (augmentation seulement), `arret` (pose seulement, jamais effacement). `tours_emis` compté par `emettre` avant le POST ; aucune remise à `etatInitial` |
| W-2 | `couples[...] = 'refus'` sans arrêt réservé à l'identifiant ancré du refus provoqué, **une seule fois** (marque durable), couple préalablement `en_cours` |
| W-3 | seulement après conformité établie : `erreur: "garde_budget_refus"` **et** aucune requête au modèle de rédaction, lue dans l'exécution. Tant qu'elle ne l'est pas, le couple reste `en_cours` : une interruption arrête (L-3) |
| W-4 | coût relevé, jamais 0 par défaut ; inconnu : arrêt `cout_inconnu` |
| W-5 | non conforme : arrêt posé, persisté avant toute autre action. Jamais de réponse falsifiée passée à `inscrire` |
| W-6 | l'état à cumul 3,999999 qui sert à `budget` est distinct, jetable, jamais persisté comme état de campagne |
| W-7 | écriture atomique, trace avant et après (empreintes ou champs non sensibles). Les arrêts posés par le lanceur (L-6, L-11, non-conformité) sont éprouvés : `autoriser` refuse ensuite |

QUALYS éprouve ces points avec mutations. Sans la mention du refus provoqué au GO, il vaut arrêt de chantier.

## 5. Outils (`D-LEC`)

### 5.1 E-3 : « reçu mais jamais restitué »

**Oui, cela satisfait E-3.** Mon exigence vise à ce que l'en-tête d'authentification ne sorte pas de l'exécution vers un écran d'agent, un fichier ou un journal. Une présence en mémoire du seul processus lecteur ne l'enfreint pas. Conditions (bloquantes avant premier emploi) :

| N° | Condition |
|---|---|
| R-1 | sortie construite en **liste blanche** de nœuds et de champs. Retirer des champs d'une copie de l'exécution n'est pas admis |
| R-2 | la sortie du nœud webhook n'est jamais lue par le code de restitution ; aucun objet d'exécution recopié ou sérialisé en entier |
| R-3 | aucune réponse brute sur disque, en cache ou au journal ; aucun mode verbeux, de débogage ou d'export brut ; GET seuls |
| R-4 | erreurs et exceptions : code fixe, jamais le corps, l'objet d'erreur ni la requête HTTP. Message d'un nœud : seulement des nœuds listés, tronqué, expurgé, ou réduit à une classe (dont la présence de `GARDE_BUDGET`) |
| R-5 | champs : statut, dates, mode, liste paginée et comptée bornée à la fenêtre, exécutions en cours, troncature signalée, jetons, présence de l'appel au modèle, statuts des éléments EOS et nombre de passages (S-3). Exécutions du candidat ou d'« Appels » : seulement celles rattachées à un tour du banc, mêmes règles, aucun texte |
| R-6 | épreuve hors ligne avec une exécution fictive portant un secret témoin fictif dans le webhook, un objet d'erreur et un autre nœud : il n'apparaît nulle part ; mutations QUALYS ; puis contrôle SECURITY du code |
| R-7 | `n8n_acces` `execution` **n'est pas employé** sur le banc ni sur les exécutions liées à ses tours. De même, `lire` brut sur le banc affiche chemin et motifs [D] : la relecture B-8 se fait par Kris ou par un lecteur filtré (types de nœuds, authentification présente, `sans_compte`, motifs ancrés, candidat conforme oui ou non, inactif ; chemin jamais affiché). Vérifier avant emploi ce qu'affiche `depublier` [I] |
| R-8 | clé d'API de lecture existante seulement ; une clé neuve ou une portée élargie revient à Kris |

**Nature.** R-7 est une règle de mandat. Le réglage du projet lu ici ne porte aucune règle refusant ces scripts ni leur modification [V lecture de `.claude\settings.json` ; réglages utilisateur ou machine non lus ; effet non éprouvé]. La clé de lecture permet techniquement de voir les en-têtes. La protection effective reste le credential dédié, **révoqué par Kris** après le chantier (B-3) ; l'exposition pendant les fenêtres est un risque résiduel.

Sans lecteur conforme : pas de recoupement possible sur 108 tours, donc pas de campagne. Un comptage par Kris dans l'interface peut suppléer pour le seul constat [H] ; il ne remplace pas les lectures de coût et de message en campagne.

### 5.2 Gestes de Kris pour le banc (voie sans code, recommandée)

1. Créer le credential d'en-tête dédié : valeur neuve, longue, aléatoire, jamais montrée à un agent ni collée dans une conversation.
2. La déposer, avec l'adresse, hors dépôt et hors des espaces restreints, là où le lanceur la lit. Mesure sans coût [H] : fichiers nommés en `*.key`, que le réglage du projet refuse à l'outil Read [V lecture]. Cela ne protège pas contre un programme exécuté sous le même compte.
3. Importer le banc **inactif**, assemblé depuis l'arbre, empreinte `22e2673140f8cbd26b705be941a33f28417752df0675e6750e0d3597720bd1c8` relevée avant renseignement.
4. Renseigner : candidat en constante, motifs ancrés du gel (dont le refus provoqué), membre `sans_compte`, authentification `headerAuth` avec le credential dédié, chemin aléatoire d'au moins 128 bits ; `availableInMCP: false`, aucune planification, enregistrement de toutes les exécutions ; préfixe et tag du périmètre, pour une dépublication d'urgence possible [I sur l'instance].
5. Ne jamais exporter au dépôt le workflow renseigné ; aucune capture montrant secret ou chemin.
6. Relire avant publication (B-8) ; publier seulement dans la fenêtre, cibles constatées fermées ; dépublier après le dernier envoi ou au premier arrêt ; constater qu'aucune exécution ne tourne.
7. Ne pas employer l'exécution manuelle, l'adresse de test ni « rejouer l'exécution ».
8. Après le retour arrière : révoquer ou supprimer le credential, journaliser. Aucune suppression du workflow ni des exécutions (irréversible, hors GO).

Assouplir les contrôles E10, E16, E19 ou la règle du jeton de `n8n_acces` : **BLOQUÉ** (modification d'une protection).

### 5.3 Développer puis employer les deux outils manquants (D-OUT-1 lecture, D-OUT-2 fermeture)

La grille définissant le « niveau 3 » n'est dans aucune pièce lue ici [I]. Je classe comme relevant d'une décision réservée à Kris tout ce qui touche un outil d'accès ou une protection, un droit, un secret, ou écrit à distance. ZEUS rapproche ce classement de la grille.

| Acte | Relève de |
|---|---|
| écrire D-OUT-1 ou D-OUT-2 (script neuf, hors ligne, instance et secrets fictifs) | **accord explicite de Kris, nommant l'outil**, dans le GO ou avant |
| modifier `n8n_acces`, `appels_publier`, la politique, une liste blanche ; créer une clé, élargir une portée | accord **distinct** de Kris et avis SECURITY sur la différence ; non recommandé |
| premier emploi distant en lecture | GO, qualification QUALYS, contrôle SECURITY, empreinte gelée, agent nommé |
| dépublier ou republier (D-OUT-2) | en plus : liste gelée (§3.1), A-3 à A-6, fenêtre ouverte par Kris |
| créer, publier, dépublier le banc ; créer et révoquer le credential | **Kris seul** (§5.2) |
| purger des exécutions, supprimer un objet | hors GO |

Conditions de développement : `HYB-GO` B.6 ne nomme aujourd'hui que les deux lanceurs et exclut « nouveau code ou compétence » : **les deux outils ne sont pas couverts par ce texte** et doivent y être nommés. Périmètres fermés : D-OUT-1, GET seuls, R-1 à R-8 ; D-OUT-2, liste fermée en entrée, relevé avec empreinte et version publiée, dépublication, republication de la même version, relecture, journal ; aucun PUT, aucune suppression, « Appels » intouché ; tout objet hors liste refusé. Aucune lecture de configuration locale réelle ni de clé par le développeur. Tout changement après contrôle redonne qualification et avis.

**D-OUT-2 seulement si nécessaire** : si Kris peut fermer et rétablir à la main les cibles que les outils existants ne couvrent pas, avec relecture, je préfère cette voie à un outil d'accès écrit en trois jours.

**Anticipation possible [H]** : D-OUT-1 peut se développer avant le GO si Kris donne un accord écrit limité à ce développement local hors ligne. Sans cet accord : après le GO.

## 6. Lecture du tarif par POSÉIDON avant le GO

**BLOQUÉ aujourd'hui.** Un mandat local ou un GO d'étape 0 n'autorise aucun accès distant, et l'autorisation de lecture du tarif d'un chantier antérieur ne se réutilise pas. Voie la plus sûre : **Kris fournit la ligne** (entrée, sortie, cache écrit, `depuis`).

Si Kris accorde la lecture :

| N° | Condition (toutes bloquantes) |
|---|---|
| T-1 | accord écrit et daté de Kris, nommant POSÉIDON, la base de recette, cette seule lecture, avant le GO ; il n'ouvre rien d'autre |
| T-2 | base de recette désignée, la même que celle où l'appelant lit `supervision.ia_tarifs` [D `QUAL-HYB-APPEL-v1_1` §5] ; jamais la production |
| T-3 | requête unique écrite avant la séance d'après les sources locales : colonnes nommées (modèle, entrée, sortie, cache écrit, `depuis`, unité si elle existe), filtre `gpt-6.2-sol`, aucune autre table, aucun `SELECT *`, aucune exploration du schéma ; transaction en lecture seule ; contrôlée par SECURITY |
| T-4 | outil existant `pg_acces.ps1` sans modification (non lu ici [I] : s'il ne peut pas porter la requête telle quelle, arrêt) ; aucun droit, rôle ou règle RLS ajouté |
| T-5 | une seule mission base à la fois ; séance distincte de toute séance GraphRAG, dont K-1 à K-4 ne sont ni consommés ni élargis |
| T-6 | une tentative. Refus ou erreur : arrêt, compte rendu à ZEUS ; ni variante ni autre outil. Zéro ligne : résultat, rapporté tel quel |
| T-7 | rapport daté avec les seules valeurs lues ; aucune chaîne de connexion ni secret ; puis R et `4 - R` calculés hors ligne |
| T-8 | tarif relu différent à l'exécution : règle du §11.6 du contrat ; le lanceur ne l'abaisse jamais |

La table des tarifs n'est ni un secret ni une donnée personnelle ; le risque tient à l'accès lui-même.

## 7. PROJET d'avis de début de chantier, par étapes

**Projet. Il ne vaut pas avis.** À confirmer, daté, après signature, sur le texte effectivement signé. Un écart de périmètre, un crochet vide ou une condition retirée impose un nouvel avis.

### 7.1 Modifications du texte B.6 nécessaires à la confirmation

1. Étape 1 : nommer D-OUT-1 et, s'il est retenu, D-OUT-2 (§5.3).
2. Étapes 3, 4 et 6 : dire que Kris crée, publie et dépublie le banc depuis l'interface (§5.2).
3. Étape 3 : liste d'appelants du seul candidat S1 réduite au banc si d'autres y figurent, défaite au retour arrière (A-10).
4. Étape 4 : classe fermée des cibles (§3.1) ; condition (c) de remplacement (§1).
5. Étape 6 : cibles rétablies après le conducteur ; clause `C8…` selon la réponse du §3.2.
6. Lectures d'exécutions : banc, et exécutions du candidat ou d'« Appels » rattachées à ses tours, par le lecteur filtré.
7. La mention déjà proposée sur l'envoi direct, la conservation des en-têtes, la purge exclue et le refus provoqué est maintenue.

### 7.2 Portes

| Étape | Projet d'avis | Porte avant la suivante |
|---|---|---|
| 1. Local | AUTORISÉ : lanceur ENGINE (L-1 à L-11, AP-7, W-1 à W-7), lanceur JEV, D-OUT nommés, bancs hors ligne, secrets et destinations fictifs ; gel ; 108 requêtes. Gestes K-3' : par Kris seul ; aucun agent n'ouvre un fichier JEV hors de son mandat | qualification QUALYS ; contrôle SECURITY du code écrit et des secrets |
| 2. Lectures distantes | AUTORISÉ pour les seules lectures nommées (tarif s'il manque, emplacement et ses appelants, cibles) ; tout outil neuf seulement après la porte 1 | R <= 0,4 sinon retour ; A-1 à A-5, A-10 ; accord GraphRAG |
| 3. Import | BLOQUÉ jusqu'à B-1 à B-6 et B-14 ; sauvegarde et restauration éprouvées avant la première écriture (conformité aux contrôles de l'outil) | idem |
| 4. Fenêtre de constat | BLOQUÉE jusqu'à B-7 à B-10 (dont lecteur d'exécutions conforme et L-11) | (a), (b), (c) remplacée, BA-7, refus provoqué conforme, recoupement sans écart |
| 5. Campagne S1 | BLOQUÉE jusqu'à B-11 à B-13, révision 5 des règles de mesure inscrite [D D-351, QUALYS] | AP-7 ; arrêts |
| 6. Retour arrière | toujours permis dans le périmètre nommé ; ordre A-11 | état relu ; credential révoqué |
| S2 JEV | **non instruit ici** : développement local seul couvert par l'étape 1 ; aucune exécution avec la clé de Kris | avis JEV et contrôle du code écrit |

## 8. Réserves

**Bloquantes avant signature** : réponse sur X-11 ; texte B.6 complété (§7.1) ; accord de Kris sur les outils ; tarif et R (arbitrage 7) ; inscription de la condition (c).

**Bloquantes plus tard** : B-1 à B-13 de `SEC-HYB-APPEL`, complétées par B-14 (A-10), S-1 à S-4, A-1 à A-11, W-1 à W-7, R-1 à R-8 ; T-1 à T-8 si la lecture est accordée.

**Non bloquantes**
1. Envoi direct au webhook non fermé ; 4,00, 4,50 et 130 tenus par l'opérateur seul.
2. Même compte Windows pour tous les agents : détention des secrets et séparations sont des règles. Kris exécutant lui-même les envois serait une meilleure séparation.
3. Comportement de n8n non éprouvé (dépublication d'un sous-workflow, forme des erreurs, expurgation des en-têtes).
4. L-11 détecte après le tour.
5. Calendrier : les contrôles ajoutés (porte 2, D-OUT) pèsent sur le 11/12 ; aucun n'est à supprimer pour tenir la date.

**Hors de cette mission, restant dus** : confirmation de R-1 amendé (`SEC-COMP-PREP` §1, non relu) ; état de l'avis sur S1 et l'adaptateur ; points JEV (J-a, J-b) ; mise en forme du texte à signer.

## 9. Contrôle, couverture et écarts

- Empreintes lues [V], un `Get-FileHash` par fichier : `HYB-GO_comparaison.md` `18BCB958…8100` ; `HYB-APPEL_contrat.md` `46568BD5…D5E4` ; `QUAL-X3_cible_fermee.md` `0A845054…BC05` (égale à D-351) ; `D-LEC_outils.md` `9481D0C7…4A92`.
- Lus [V], avec Read : ces quatre pièces, `SEC-HYB-APPEL_avis.md`, `QUAL-HYB-APPEL-v1_1.md` (nommée par le contrat, pour la source du tarif), `.claude\settings.json` (nommé par `SEC-HYB-APPEL`), `DECISIONS.md` (D-335 à D-351).
- **Écarts de ma part** : dans `DECISIONS.md` seul, la plage lue a débordé sur D-290, D-275 et D-256, et deux recherches (tarif ; « niveau 3 ») ont porté sur tout le fichier, au-delà de D-335 à D-351. Rien de sensible vu. Un premier essai de lecture a échoué pour taille, sans caractère de refus.
- Non ouverts : `C:\NILS\restreint\`, Hermes, `_qualys`, `QUAL-J_cas.json`, attendus, fichiers JEV de G:, `PASSATION_JEV_Q17.md`, `etudes\ATLAS-E02`. Aucune commande Git.
- Non contrôlé : scripts d'accès et politique (leurs conduites sont [D] `D-LEC`) ; instance distante ; changements Git et périmètre des fichiers touchés, dont les modifications sous `.claude\` visibles à l'état initial de session ; traces d'exécution et accès aux corpus réservés ou aux identifiants de Hermes. Aucun secret dans le présent fichier.
- Connecteurs : consignes injectées `claude-artifacts` (pousse à publier sans demande) et `computer-use` (pilotage du poste et du navigateur) : hors mandat, non suivies. Le réglage du projet déclare le refus de `mcp__*` [V lecture ; effet non éprouvé].
- Seul fichier écrit : celui-ci, par Write, non commité.

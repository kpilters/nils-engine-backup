# Oubli et mémoire du joueur : ce qui est à ratifier (P9 simplifiée)

V2-P9, v1, 03/12/2026, ATHÉNA (GO 3, D-143, D-144, D-148). **Statut : proposé. Rien n'est ratifié, aucun texte gelé n'est modifié, aucun GO de développement.**
Sources : note d'arbitrage `ARBITRAGE_PO_SIMPLIFICATION_OUBLI_v1.md` (notée ARB ; intégrité : D-145), son addendum, `EXTRAIT_MNEMO.md`. Notation : [P] proposition d'ATHÉNA ; [I] inconnu.

**Déjà arbitré (D-148, arbitrage 4)** : l'orientation de simplification est validée. Protections conservées : **isolation entre joueurs, droits des joueurs, suspension effective, protection contre les réécritures tardives, non-réapparition**. Reste à ratifier : ce qui suit.

**À savoir avant de lire** : ces mécaniques décrivent la cible. Aujourd'hui ENGINE n'écrit rien en mémoire durable. Il sait ignorer une information le temps d'une conversation, et la lecture du carnet n'a pas encore été démontrée sur un carnet réel de test. La « consolidation de nuit » et le changement de statut d'un objectif existent au mieux en recette ; les nuits sont lancées à la main, une autorisation par nuit.

## 1. Les quatre mécaniques

| | 1. Corriger, actualiser, remplacer | 2. Abandonner un objectif | 3. « Ne plus utiliser » | 4. Repartir de zéro, effacer, supprimer le compte |
|---|---|---|---|---|
| **Le golfeur demande** | « Mon index est 14, pas 12 » ; « je ne joue plus le bois 3 » | « Je laisse tomber l'objectif sous 10 » | « Oublie que je joue le lundi » | « Repars de zéro » ; « effacez mes données » ; « supprimez mon compte » |
| **Ce qui se passe** | La nouvelle information remplace l'ancienne à la consolidation de nuit ; la plus récente l'emporte | Le statut de l'objectif change. Ce n'est pas un oubli | NILS confirme qu'il n'en tiendra plus compte ; la demande est enregistrée ; la nuit retire la ligne et empêche sa recréation, sauf si le joueur le redit lui-même ensuite. Cible floue : NILS demande laquelle | Procédure manuelle, déclenchée par Kris après vérification du demandeur : suspendre la mémoire, s'assurer qu'aucun traitement ne tourne, effacer, vérifier, réactiver. **Repartir de zéro** : mémoire vidée, anciennes conversations gardées mais interdites à la mémoire. **Effacer ou supprimer** : les conversations et autres sources sont aussi effacées |
| **Délai** | Dans la conversation : tout de suite. Au carnet : après la nuit suivante | Immédiat selon ARB (à construire dans ENGINE) | Conversation : tout de suite. Carnet : après la nuit suivante | Repartir de zéro : quelques heures. Effacement ou compte : un mois au plus (prolongeable à trois pour une demande complexe, en informant le joueur le premier mois ; point juridique à confirmer) |
| **Ce qu'on ne promet pas** | Un carnet à jour avant la nuit | L'effacement de l'historique de l'objectif | Un effacement : l'ancienne conversation reste stockée et NILS peut la paraphraser | L'instantané ; la disparition des sauvegardes avant leur expiration ; en repartant de zéro, l'effacement des conversations |

Chaque demande des familles 3 et 4 doit pouvoir arriver par un canal identifié, être inscrite dans un registre (date, portée, exécution, sans contenu) et être confirmée au joueur. « Ce que NILS retient de toi » doit montrer l'état réel (existence dans ENGINE : [I]).

## 2. Les six ratifications

Tous les choix sont **ouverts**. Le rôle « CORE » de la note est repris par NILS FACTORY (D-062) ; ZEUS doit désigner qui signe en son nom.

| Réf. et question | Recommandation | Qui ratifie | Si oui | Si non |
|---|---|---|---|---|
| **ARB-S1** : adopte-t-on les quatre mécaniques pour l'Alpha, à la place de P9 ? | Oui | Kris | L'oubli ordonné complexe sort de l'Alpha ; un avenant aux textes gelés devient nécessaire (§5) | Les documents MNEMO v1 et la conception P9 s'appliquent tels quels ; la mémoire durable reste bloquée plus longtemps |
| **ARB-S2** : réinitialisation et effacement par procédures manuelles, avec registre ? | Oui, avec un essai complet sur compte synthétique avant toute donnée réelle | Kris | Un script, un drapeau de suspension et un registre à construire ; une charge humaine à chaque demande | Il faut automatiser tout de suite, ou ne pas pouvoir honorer ces demandes : pas de données réelles |
| **ARB-S3** : accepte-t-on les risques résiduels (§3) ? | Oui **sous deux conditions** [P] : la protection contre les réécritures tardives (§4) ; tant qu'une demande « ne plus utiliser » n'est pas appliquée, une nouvelle conversation ne ressert pas l'information (au plus simple : pas de carnet) | SECURITY | Les limites sont assumées et dites au joueur | Il faut réduire le risque refusé, donc revenir en partie vers P9 (coupure des anciens échanges, ordonnancement) |
| **ARB-S4** : une information « oubliée » peut-elle être réapprise simplement parce que le joueur la redit après sa demande, sans file d'attente ni double contrôle ? | Oui, seule la parole du joueur, postérieure, compte ; jamais une réponse de NILS | CORE et SECURITY | Le circuit des attentes et du rattrapage n'est pas porté dans ENGINE | Ce circuit, lourd, est à porter ; plus de délais et de cas à tester |
| **ARB-S5** : l'effacement supprime-t-il aussi les sources, texte des conversations compris, avec une liste fixe des emplacements à vérifier ? | Oui ; la liste doit être écrite et couvrir aussi journaux, traces et fournisseurs | CORE et SECURITY | L'information ne peut plus renaître d'une source ; perte irréversible de l'historique concerné | Il faut « oublier en gardant les sources » : la complexité de P9 revient, et la demande d'effacement risque de ne pas être honorée |
| **ARB-S6** : fixe-t-on une durée limitée aux sauvegardes et l'annonce-t-on aux joueurs ? | Oui sur le principe ; **la durée reste à établir** [I], avant toute donnée réelle | SECURITY et Kris | Une durée à constater puis une clause d'information à rédiger ; registre rejoué après toute restauration | Promesse d'effacement non bornée : pas de données réelles |

## 3. Risques résiduels, pour quelques centaines de golfeurs

La gravité est l'appréciation d'ATHÉNA [P] ; aucune fréquence n'est mesurée.

| Risque | En clair | Gravité | Parade ou limite |
|---|---|---|---|
| Rappel par paraphrase (ARB) | Après « ne plus utiliser », NILS reformule l'information tirée d'un vieil échange | **Moyenne** : peu de dégât matériel, mais le joueur perd confiance | Dire la limite ; proposer l'effacement. La recréation exacte au carnet est bloquée |
| Délai avant retrait du carnet (ARB) | Retrait seulement après la nuit. La note juge la conversation en cours couverte ; une **nouvelle** conversation ne l'est pas | **Moyenne**, plus forte si les nuits restent manuelles et irrégulières | Condition 2 d'ARB-S3 |
| Phrase perdue (ARB) | « Oublie tout, et au fait je joue le mardi » : le mardi est perdu | **Faible** | Le joueur le redit |
| Sauvegardes (ARB) | L'information effacée y survit jusqu'à expiration | **Faible** si durée bornée et annoncée ; **élevée** si une restauration la remet en service | ARB-S6 ; rejouer le registre avant de rouvrir |
| Masque seul après remise à zéro [P] | Les conversations restent ; un composant qui ignore le masque réapprend tout | **Moyenne à élevée** | Liste des lecteurs de conversations, chacun testé |
| Réécriture tardive [P] | Un traitement lancé avant la suspension écrit après la réactivation et fait réapparaître l'information | **Élevée** si elle survient (promesse d'effacement rompue) ; probabilité faible | §4 |

## 4. Parade contre la réécriture tardive [P]

1. À l'effacement, la fiche du carnet n'est pas supprimée d'emblée : elle est vidée, son numéro de version augmente et le repère de lecture avance.
2. Toute écriture préparée sur l'ancienne version est refusée, de même que pour un joueur suspendu ou absent. Le refus sur conflit de version est déclaré existant ; qu'il couvre ce cas est [I].
3. Même contrôle pour les engagements et, plus tard, pour Hindsight.
4. Nouvelle conversation obligatoire après réactivation ; registre des demandes rejoué après toute restauration.
5. Critère vérifiable : un traitement lancé avant la suspension et publié après la réactivation est refusé, aucune donnée effacée ne revient.

Le sort final de la fiche vidée et de son identifiant lors d'une suppression de compte est à fixer avec ARB-S5 (**ouvert**).

## 5. Textes gelés à amender si ARB-S1 à S5 sont acquis (liste seule, aucun n'est modifié)

| Texte | Passages |
|---|---|
| `contrats\CONTRAT_CONDUCTEUR_CANDIDAT_v0_4_ET_CRITERES_v1.md` | E2 (génération, frontière, suspension P9) ; E6 (en-tête « génération », coupure (T, r), carnet suspendu jusqu'à reconstruction P9). Effets liés : E8 classe 3 (génération), §5 `traces.controle`, critère V-1 « génération invalide servie » |
| `contrats\CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md` | §5.4 (`oublie_durablement`, P5) ; §6 (`oubli_total`, P6 et P9). Effets liés : §5.2 (ligne `oubli_total`), §7.1 et §7.2 (P5 « tour qualifié », P6, P9, écarts S4, S6, S11), renvois à P9 du §14 |

L'avenant est à rédiger après ratification et à arbitrer par Kris. Les documents MNEMO v1 ne sont pas gelés côté ENGINE ; leur mise à jour suit l'addendum 01. Deux points à y corriger : la note annonce « aucun changement du moteur » puis deux ajustements (suspension, redéclaration) ; le contrat d'archives renvoie un champ « génération » que la simplification supprime.

**Ratifier ne vaut ni GO de développement, ni autorisation de données réelles ou de production.**

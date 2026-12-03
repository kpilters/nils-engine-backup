# Oubli et mémoire : ce dont l'Alpha a besoin

V2-P9A, v1, 03/12/2026, ATHÉNA (GO 3, D-151, D-158). **Statut : proposé. Un arbitrage ouvert (§6). Aucun texte gelé modifié, aucun GO de développement, de données réelles ou de production.**

## 1. Deux périmètres à ne plus mélanger

| Alpha | Plus tard : consultation des archives profondes |
|---|---|
| Un carnet (synthétique d'abord), une mémoire active, la conversation en cours | Relire d'anciennes conversations, résumés, rappels, Hindsight |
| Aucune consultation d'archives (`rappel` vide, règle E6) | Exclusion ciblée dans les archives : horizon par date, filtre plus fin ou autre, à décider alors |

Dans l'Alpha, aucune demande ciblée ne coupe les archives et aucune ne suspend la mémoire sans durée.

**État de départ** : ENGINE n'écrit rien de durable. Il sait écarter des lignes du carnet pendant une conversation. Une conversation nouvelle ressert le carnet. La lecture d'un carnet réel de test n'est pas démontrée, et la chaîne est bloquée par « Appels » (D-157), pas par l'oubli. Qu'une conversation neuve parte sans historique chez l'appelant reste à essayer.

## 2. Les six situations

Les phrases de NILS sont une cible. Le code ne les garantit pas aujourd'hui ; les inscrire dans la consigne demande un GO et le diff présenté à Kris.

| Situation | Ce que fait NILS dans l'Alpha | Ce qu'il dit | Ce qu'il ne promet pas | Comment il la reconnaît |
|---|---|---|---|---|
| **Actualisation** (« mon index est 14 ») | Utilise la nouvelle valeur dans la conversation | « Je pars sur 14. » | Que le carnet soit à jour la prochaine fois | Une valeur en remplace une autre ; rien à cacher (`correction`, `revision`) |
| **Difficulté résolue** (« les sockets, c'est réglé ») | Cesse de la travailler dans la conversation | « Bonne nouvelle, on passe à autre chose. » | Un changement durable ; l'effacement de l'historique | Un progrès annoncé (`objectif_atteint`, non exécutable durablement) |
| **Objectif abandonné** | N'oriente plus ses conseils dessus dans la conversation | « D'accord, on laisse cet objectif. » | Un statut enregistré ; un effacement | Le joueur renonce à un but (`changement_statut:abandon`) |
| **Préférence de conversation** (« ne me parle plus de mon grip ») | Évite le sujet pendant l'échange | « Je n'y reviens pas dans cet échange. » | La prochaine conversation ; zéro allusion | Porte sur la façon de parler (`ne_pas_mentionner`, non exécutable durablement) |
| **Exclusion durable** (« n'utilise plus jamais cela ») | Écarte l'information pour la conversation ; n'enregistre rien | « Je vais éviter de m'en servir dans cet échange. Je ne sais pas encore garantir que ce sera le cas ensuite : pour le retirer durablement, la demande se fait auprès de [responsable de l'essai]. » | La conversation suivante ; l'effacement ; les archives ; un délai | Le joueur demande explicitement que cela dure (`demande_oubli`) |
| **Remise à zéro ou effacement** | N'exécute rien lui-même | « Je ne peux pas le faire moi-même. C'est une procédure faite à la main : adresse la demande à [responsable de l'essai]. Rien n'est effacé à cet instant. » | L'instantané ; que le carnet soit ignoré dès maintenant ; les sauvegardes | Porte sur tout, ou sur la destruction (`oubli_total`) |

**Sans mécanisme lourd** : les intentions existent déjà au contrat commun (§5.2) ; aucun code, liste de mots ni intention n'est ajouté. Les quatre premières situations ne déclenchent aucun oubli global. En cas de doute entre préférence et exclusion durable, NILS écarte le sujet dans l'échange et pose une seule question : « Pour aujourd'hui, ou durablement ? ». La reconnaissance est un jugement du modèle : elle peut se tromper, et reste à mesurer.

**Limite de « dans cet échange »** [V code du candidat v0.4.2-r] : seules les lignes du carnet désignées par le modèle sont retirées au tour suivant (8 au plus par tour). Ce que le joueur a dit dans la conversation n'est pas filtré. D'où « je vais éviter », jamais « c'est oublié ».

## 3. Exclusion durable : le choix le plus simple

**Proposé : différer.** Information claire au joueur ; la demande parvient à Kris hors de NILS, qui la note à la main (qui, quelle ligne, date ; aucun texte). Pas de suspension, pas de coupure d'archives, aucun délai promis. Tant qu'une procédure de retrait d'une ligne n'a pas été essayée, rien n'est annoncé comme fait. Un retrait à la main est une écriture : il demande son propre mandat.

**Reste possible ensuite** : la procédure assistée de retrait d'une ligne avec refus de recréation (déclarée construite côté mémoire, non essayée par ENGINE) ; son automatisation ; une exclusion dans les archives, qui sont conservées, par une nouvelle décision. Les demandes notées permettent de les appliquer alors, et de mesurer leur fréquence.

## 4. Protections conservées

| Protection | Dans l'Alpha |
|---|---|
| Isolation entre joueurs | Inchangée : identité scellée, portées, garde sur le carnet servi ; conditions E0-S1 pour la lecture |
| Protections applicables | Garde de retrait (E8), aucune écriture durable par ENGINE, réponse n'affirmant aucun enregistrement |
| Réécritures tardives | Pas d'écrivain ENGINE aujourd'hui. **Avant tout écrivain durable** : un traitement préparé sur une version ancienne, ou pour un joueur suspendu ou absent, est refusé, et le refus est essayé |
| Non-réapparition après effacement | Procédures manuelles avec registre (ARB-S2, ratifié) : à construire et essayer sur compte synthétique ; registre rejoué après toute restauration. La suspension n'existe que pendant la procédure, avec les délais présentés à la ratification (remise à zéro : quelques heures ; effacement : un mois au plus, à confirmer juridiquement) |
| Archives | Aucun lecteur ouvert. Aucun ne s'ouvre sans décision sur l'exclusion |

## 5. Ce que devient l'avenant

**Proposé : aucun avenant tant qu'aucune écriture n'existe.** L'avenant v2 reste non gelé, comme matériau.

**Réserve à lever.** Le texte gelé E6 dit que, « dès qu'un oubli est qualifié à (T, r) », le carnet est suspendu jusqu'à la reconstruction P9, qui n'existe pas : ce serait la suspension sans durée refusée. Lecture d'ATHÉNA [inféré] : cela vise une frontière durable, qu'aucun composant ne pose aujourd'hui (la lecture n'en fournit aucune), et non l'écart d'une ligne pendant la conversation. **SECURITY confirme.** Sinon, la ligne A ci-dessous devient nécessaire tout de suite.

**Avenant réduit, à présenter avant la première écriture durable activée par ENGINE** (rédaction à faire alors) :

| | Passage | Objet |
|---|---|---|
| A | Contrat v0.4, E6, « Coupure », 3e puce | Retirer « suspendu jusqu'à la reconstruction P9 » ; suspension seulement pendant une procédure manuelle |
| B | Contrat v0.4, E2, « Lecture » | « suspension P9 » devient la suspension de procédure |
| C | Contrat commun, §5.4, `oublie_durablement` | Non disponible en opération durable dans l'Alpha ; conversation seule |
| D | Contrat commun, §6 « Oubli total » et §7.1 | Procédure manuelle avec registre ; non exécutable par le conducteur |

Les mentions de « génération » (E6, E8, §5, V-1) et de P9 ailleurs (§7.2, §14) ne sont reprises que si l'écriture choisie les rend fausses.

**Attend l'ouverture des archives** : horizon par date, « demande non appliquée » coupant la mémoire, définition d'« appliquée », paragraphe « Archives », dérogation E8 de classe 2, liste fermée des lecteurs, règles Hindsight, tests 3, 4, 5, 7, 11 et 12 de l'avenant v2.

**N'est pas bloqué** : lecture d'un carnet synthétique (sous les conditions E0-S1, une fois « Appels » accessible) ; préparation de l'écriture, hors ligne ; F01 à F03.

**Avant toute donnée réelle**, inchangé : durée des sauvegardes, obligations et délai légal, procédures essayées, GO distincts.

## 6. Un arbitrage pour Kris [ouvert]

**Pour l'Alpha, différer l'exclusion durable (conversation seule, information claire, demande adressée à Kris et notée à la main, sans suspension ni délai promis), et ne geler aucun avenant tant qu'aucune écriture n'existe ?**

**Recommandation : oui.**

- **Prix à accepter** : après une demande d'exclusion durable, une nouvelle conversation peut resservir l'information tirée du carnet. NILS doit le dire.
- **Ce que cela déplace** : SECURITY avait posé qu'une demande non appliquée ne devait rien resservir (condition de S3, reprise dans la v2). Cette condition ne tient plus dans cette option. **Avis de SECURITY requis** ; la lecture restrictive d'un carnet réel n'est pas autorisée par le présent document. La condition P2 de l'avenant v2 (carnet lu seulement avec un état de suspension lisible) n'a pas pris effet : à SECURITY de dire si elle la maintient.
- **Si non** : il faut construire avant l'Alpha le retrait d'une ligne avec refus de recréation, et l'essayer ; le calendrier de la mémoire en dépend.
- **Inclus dans le oui** : le nom à mettre à la place de [responsable de l'essai] (proposition : Kris).

**Preuves et limites** : lecture de documents et du code du dépôt ; aucun essai ; aucune base consultée ; état déployé inconnu.

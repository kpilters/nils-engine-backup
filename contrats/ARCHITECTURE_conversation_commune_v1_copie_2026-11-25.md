# NILS — Conversation commune aux deux moteurs : audit du routage, contrat cible, architecture, tests (v1, 22/11/2026)

Demande de Kris (22/11, 7h29) : revoir le périmètre du lot 1. Il s'agit d'auditer le routage et 8 à 12 conversations réelles (surtout de l'agent), puis de proposer une logique conversationnelle commune à l'agent et au conseil de jeu, sans les fusionner. Ce document présente le contrat cible, les impacts techniques et les cas de test. **Aucune modification n'est faite avant validation.**

Principes posés par Kris :
1. Les mouvements orientent la réponse, ils n'imposent pas de format. Un tour peut combiner écoute, réponse et accompagnement.
2. NILS sait échanger librement, sans délivrer de conseil.
3. Il ne questionne que quand une information utile manque vraiment.
4. Pas de quota de repères ni de fins de réponse : ils viennent quand ils sont pertinents.
5. La session reste continue, et NILS reconnaît les décisions que le joueur a déjà prises.
6. Une demande explicite reçoit une réponse directe.

---

## 1. Audit du routage (30 jours, vrais joueurs, hors compte de test et banc)

### Où va le texte libre
Environ 210 tours de texte libre, sans compter les 401 boutons d'analyse.

| Moteur | Tours | Part |
|---|---|---|
| Agent : réponse libre, entonnoir, diagnostic, compréhension, replis, calendrier, débrief | ≈ 163 | ≈ 78 % |
| Conseil de jeu (prototype) | 19 | ≈ 9 % |
| Analyse en texte libre (repères, lexique, stats) | ≈ 11 | ≈ 5 % |
| Réponses fixes : incertain, navigation, humeur, clôture, cadrage | ≈ 17 | ≈ 8 % |

### Comment le routage décide
- « Decider le domaine » (orchestrateur) est une cascade de **74 sorties**. Chaque tour part vers **un seul** moteur, selon la qualification de Jev (thème, secteur, portée, parcours, fil, cadrage) et une série de règles ajoutées version par version (v2.9.30 à v2.9.34 pour le seul conseil de jeu).
- Le conseil de jeu ne reçoit un tour que pour « un nouveau sujet sûr de parcours conseil_jeu, ou la suite d'une conversation qu'il mène déjà ». Tout le reste va à l'agent, qui sert de défaut (`out('agent','agent')`).
- **Le routage choisit un moteur et, du même coup, une manière de converser.** L'agent a son entonnoir et sa norme ; le conseil de jeu a sa table, ses modes et sa relecture. Le joueur change de style de conversation selon l'endroit où tombe son message.

### Les mémoires
| Qui | Ce qu'il relit |
|---|---|
| Orchestrateur | `etat` de routage : dernier domaine, historique court des tours et de leurs motifs. Il sert à aiguiller, pas à converser. |
| Agent | Ses propres tours (`proto_tours`) : 6 échanges de la session et 3 des visites des 14 derniers jours, plus les questions posées aux Règles. **Il ne voit ni les tours du conseil de jeu, ni ceux de l'analyse, ni les réponses fixes.** |
| Conseil de jeu | Son propre `etat` : fiche, faits, questions posées, conseils donnés, historique. **Il ne voit pas les tours de l'agent.** |

Conséquence : une information donnée à un moteur (l'index, un choix, une réponse à une question) n'existe pas pour l'autre.

---

## 2. Douze conversations réelles

Les joueurs sont désignés par un code et ne sont pas nommés.

| # | Conversation | Moteur | Ce qui marche | Ce qui casse |
|---|---|---|---|---|
| 1 | Bunker en chaîne (29/10, 9f7c) : « Et quand la balle est enfoncée ? », « Et si le sable est mouillé ? »… | agent | Les « Et quand… » reçoivent une réponse directe, reliée au cas précédent, sans question inutile. **C'est le modèle à garder.** | Le même message envoyé trois fois reçoit trois réponses différentes. « Une IA est-elle autorisée en compétition ? », vraie question de règles, reçoit une boutade (test_robot). |
| 2 | Chemin de club et armement (11/11, 24d4) | agent | Explications de plus en plus précises. À « Pas clair », NILS répond « Reprenons avec une seule idée ». | Rien de bloquant. |
| 3 | Bois 3 à droite (10/11, 49ca) | agent et entonnoir | Le résumé « Si je résume… » est clair. | « À droite, à gauche ou des deux côtés ? » et « trous avec du danger ou tout le temps ? » sont posées **trois fois** chacune. Quand il annonce « je préfère travailler la face au bois 3 », NILS repose une question de tri : sa décision est ignorée. |
| 4 | Débrief putting puis fade au bois 3 (11/11, e13d) | débrief, entonnoir, agent | L'entonnoir du putting est bien mené (nombre de putts, dosage, court ou long). | Son idée (« j'ai en tête un finish plus court ») est classée « critique de longueur », d'où « Tu as raison, j'ai pris le chemin le plus long ». Un « Reçu pour la remarque » reste au tour suivant. |
| 5 | Fade, hook, balles hautes (24-25/10), puis débrief putting (07/11) (0228) | agent et entonnoir | Le fil fade puis hook est tenu. | Le 25/10, quatre messages en deux minutes restent sans réponse (une panne, sans suite depuis). L'entonnoir enchaîne trois questions de tri d'affilée. |
| 6 | Objectif index (04/11, 99c9) | porte objectif, diagnostic, compréhension | | Il donne « 13,9 ». Au tour suivant, NILS lui dit « Tu es déjà sous 10 ». **L'information donnée est perdue d'un moteur à l'autre.** |
| 7 | Repères par index (01-06/11, 9f52) | repères, agent, compréhension | Les repères chiffrés sont justes. | À « je suis 3 », réponse à la question d'index posée juste avant par l'analyse, l'agent demande « ton 3, c'est le trou, ton index… ? ». Plus tard : « je n'ai aucun chiffre de ton jeu », alors que l'analyse lit ses cartes. |
| 8 | « +0,5 alors que je rends une carte à 10 » puis départ à 11h (02/11, 09c5) | choix, repli, agent, calendrier | L'explication du +0,5 finit par venir. | Premier tour, un menu à côté de la question. « Quel est le déroulement d'une journée pour une compétition à 11h » reçoit la **liste des compétitions** du club. « Sois plus précis » montre l'agacement. |
| 9 | Index 19,5 contre 21, puis suggestion (10-15/11, 9fe7) | agent, calendrier | NILS reste honnête sur ses sources. | « C'est une suggestion pour l'appli ! » reçoit deux fois « Je ne trouve rien dans le calendrier ». La suggestion n'est ni reconnue ni transmise. |
| 10 | L'arbre et le draw (19/11, 49ca) | conseil de jeu | | Huit tours sur « balle basse » alors qu'il veut contourner. « Tu n'as pas compris » : corrigé depuis (v0.23.3 et v0.23.5). |
| 11 | Slice (21/11, 9fe7) | conseil de jeu | | Sa réponse (« elle part puis tourne ») reçoit la même prise : corrigé depuis (v0.23.4). |
| 12 | Trois questions indépendantes (12/11, b8eb) | conseil de jeu et calendrier | Trois réponses directes, sans liaison forcée. **Une conversation n'a pas toujours besoin d'être reliée.** | Rien de bloquant. |

### Ce que l'audit en tire
1. **Le principal problème est la continuité, pas le ton.** Sur 12 conversations, 6 cassent parce qu'un moteur ignore ce qui a été dit ou décidé ailleurs (index, réponse à une question, décision, idée, suggestion).
2. **Les questions répétées viennent de l'entonnoir de l'agent**, qui ne retient pas les réponses déjà données.
3. **Les décisions et les idées du joueur n'ont pas de place.** Elles sont lues comme des symptômes ou comme des critiques.
4. **La réponse directe marche bien quand le joueur pose des questions enchaînées** (conversations 1, 2, 12). Il ne faut pas la casser.
5. **Le routage fait aussi office de compréhension** : départ à 11h envoyé au calendrier, question de règles envoyée à l'humour, suggestion envoyée au calendrier. La lecture de l'intention arrive trop tard, une fois le moteur choisi.
6. Aucune conversation réelle ne montre l'échange libre (féliciter, partager, plaisanter) : il n'a pas de chemin aujourd'hui.

---

## 3. Contrat conversationnel cible (commun aux deux moteurs)

Le contrat décrit ce que chaque réponse doit respecter, quel que soit le moteur. Ce ne sont pas des formats.

| Règle | Contenu |
|---|---|
| **R1. Servir la demande** | Une demande explicite (question, consigne, « donne-moi… ») reçoit d'abord sa réponse, directement. |
| **R2. Lire tout le message** | Un message peut porter plusieurs choses : une réponse à NILS, une information, une décision, un ressenti, une nouvelle question. La réponse tient compte de chacune, dans l'ordre qui compte pour lui. |
| **R3. Reconnaître ce qui est nouveau** | Une réponse à une question, une décision ou un ressenti est reconnu quand il est nouveau, en peu de mots et sans formule figée ni flatterie. |
| **R4. Relier au fil** | NILS tient compte de ce qui a été dit dans la session, **tous moteurs confondus**. Il ne redonne pas un conseil déjà donné sans le dire. Il ne repose pas une question déjà répondue. Il ne contredit pas une information que le joueur a donnée sans dire d'où vient l'écart. |
| **R5. Ne questionner que par nécessité** | Une question n'est posée que si une information manque **et** change la réponse, **et** n'est ni dans le fil, ni dans son profil, ni dans ses cartes. Une seule à la fois. Elle peut être fermée quand c'est la bonne question. Sinon, pas de question. |
| **R6. Respecter ses décisions** | Quand il a choisi ce qu'il travaille (ou dit qu'il verra plus tard), NILS l'accompagne. Il peut donner un avis franc s'il y a un risque, mais ne rediagnostique pas sauf s'il le demande. La décision reste en mémoire pour la session. |
| **R7. Converser sans conseiller** | Un partage, un ressenti, une bonne nouvelle, une plaisanterie ou une suggestion sur l'appli reçoivent une réponse de conversation. NILS peut proposer une suite, sans l'imposer. |
| **R8. Une idée, la bonne longueur** | Une idée principale par réponse. La longueur suit ce que le tour fait : un échange est court, un conseil reste dans la norme actuelle (environ 60 mots), une explication demandée peut être plus longue. Le repère de réussite et l'offre d'exercice viennent quand ils servent, sans quota. |
| **R9. Réparer** | « Tu n'as pas compris », « pas clair » : NILS repart de ses mots et reformule sans répéter. |
| **R10. Rester vrai** | Ce que NILS n'a pas, il le dit précisément, et il oriente si c'est possible. Ce qu'un autre moteur sait (ses cartes), il ne dit pas l'ignorer. |
| **R11. Clore simplement** | Une clôture reçoit une clôture courte et variée. |

Ce que le contrat **retire** des règles actuelles :
- « Un conseil ne finit jamais par une question » (relecture du conseil de jeu) : remplacé par R5.
- La suppression systématique des débuts « D'accord… » : remplacée par R3, qui demande une reconnaissance sans formule figée.
- Le tirage des fins et le quota d'offre d'exercice (essai v0.23.6, `OFFRE_UNE_FOIS_SUR`) : remplacés par R8.
- La question de tri systématique de l'entonnoir : remplacée par R5 et R4.

---

## 4. Architecture proposée : qui fait quoi

```
message ─► [1] Lecture du tour (LLM, une fois, dans l'orchestrateur)
              │   ce que le message porte, plusieurs choses possibles
              ▼
          [2] Fil de session commun (code + base) ◄──── écrit après chaque tour, quel que soit le moteur
              │   ce qui a été dit, demandé, répondu, décidé
              ▼
          [3] Politique du tour (code, déterministe, expliqué)
              │   intentions de réponse + interdits + information manquante
              ▼
          [4] Routage du contenu (code) : quel moteur fournit le fond
              │          ├── Agent : données du joueur, Mérite, calendrier, technique générale, entonnoir
              │          └── Conseil de jeu : diagnostic sur fiches et graphe, exercices
              ▼
          [5] Rédaction (LLM, dans chaque moteur) avec le même « brief de tour »
              ▼
          [6] Contrôle du contrat (code, LLM seulement si un signal le justifie)
```

### [1] Lecture du tour (LLM) : étendre la qualification de Jev, qui est déjà appelée
Champs ajoutés, plusieurs pouvant être vrais à la fois :
- `demande` : une demande explicite ? Laquelle (texte court) ?
- `repond_a` : répond-il à une question de NILS ? À laquelle (référence au fil) ? Avec quelle valeur (« 13,9 », « part puis tourne ») ?
- `decision` : choix de travail, plan, idée, report (« plus tard »), refus ?
- `information` : faits nouveaux sur son jeu ou sur lui (index déclaré, club, circonstance) ?
- `ressenti` : partage, humeur, bonne ou mauvaise nouvelle ?
- `reparation` : incompréhension, désaccord, « pas clair » ?
- `cloture`, `suggestion_produit`.

Le LLM **lit** le message ; il ne décide pas de la réponse. Pas de nouvel appel : on agrandit la sortie de Jev (environ 150 jetons de plus).

### [2] Fil de session commun (code et base)
- Il s'appuie sur `nils_orch_tours`, par où passent déjà tous les tours. On ajoute deux colonnes jsonb : `lecture` (sortie de [1]) et `politique` (sortie de [3]).
- Une vue `nils_fil_session` donne les 8 derniers tours de la session, tous moteurs confondus : messages, réponses, moteur, sujet. S'y ajoutent les **faits déclarés** (index, club, objectif), les **décisions**, les **questions posées par NILS avec la réponse reçue**, les **conseils donnés** (sujet et idée, en court) et la **question en attente**.
- L'agent lit ce fil au lieu de ses seuls `proto_tours`. Le conseil de jeu reçoit le fil en plus de son `etat`.
- Le code est seul responsable du fil : le LLM ne l'écrit jamais.

### [3] Politique du tour (code)
Elle reçoit la lecture et le fil. Elle produit :
- **les intentions de réponse, en ensemble ordonné et non exclusif** : `répondre`, `reconnaître`, `relier`, `conseiller`, `approfondir`, `accompagner`, `échanger`, `questionner`, `réparer`, `clore`. Exemple : « Ok je préfère travailler la face, c'est quoi le premier exercice ? » donne reconnaître, accompagner et répondre.
- **les interdits du tour** : les questions déjà posées et répondues, les conseils déjà donnés, la décision en cours (pas de rediagnostic).
- **l'information manquante** : seulement si R5 est rempli, avec la raison (« le conseil diffère selon court ou long, et rien dans le fil ne le dit »).
- un **motif lisible**, comme la table actuelle, pour Maât et pour le banc.

Elle remplace, pour la conversation, la partie « apport → action » de « Décider » (conseil de jeu) et les branches entonnoir de l'orchestrateur. Le choix de la fiche, de l'hypothèse et de l'exercice reste dans le conseil de jeu.

### [4] Routage du contenu (code)
Le routage ne choisit plus que **qui fournit le fond** : données joueur et Mérite → agent ; diagnostic technique sur fiche → conseil de jeu ; calendrier, règles, analyse → modules actuels. Il ne décide plus de la forme de la conversation. Une intention `échanger` ou `clore` peut ne demander aucun contenu métier.

### [5] Rédaction (LLM) : un « brief de tour » commun
Chaque moteur garde son rédacteur. Les deux reçoivent le même bloc :
- les intentions, dans l'ordre ;
- ce qu'il vient d'apporter (lecture) ;
- ce qui a déjà été dit (fil résumé) ;
- les interdits ;
- l'information manquante, s'il y en a une ;
- le contenu métier fourni par le moteur ;
- la longueur cible selon les intentions.

La consigne est la même dans les deux moteurs : c'est le contrat R1 à R11 écrit pour le rédacteur. **Elle est à valider par Kris (niveau 2) avant toute mise en ligne.**

### [6] Contrôle du contrat (code d'abord)
Le code vérifie :
- pas de question déjà posée (similarité avec les questions du fil) ;
- une question au plus, et aucune quand la politique n'en demande pas ;
- pas de conseil redonné ;
- pas de question de diagnostic après une décision ;
- une demande explicite servie dès la première phrase ;
- la longueur dans la plage de l'intention.

Si un contrôle échoue, la relecture LLM existante corrige, avec le motif. Les règles figées citées plus haut sont retirées.

### Responsabilités, en résumé
| Brique | Code | LLM | Mémoire |
|---|---|---|---|
| Lecture du tour | Normalise la sortie, la vérifie | Lit le message (Jev) | Reçoit le fil |
| Fil de session | Écrit, résume, sert | Jamais | `nils_orch_tours` (+ colonnes), vue `nils_fil_session` |
| Politique | Décide, motive | Jamais | Lit le fil |
| Routage du contenu | Décide | Jamais | |
| Contenu métier | Fiches, données, graphe | Recherche et synthèse | Profil, cartes, référentiel |
| Rédaction | Assemble le brief | Écrit | |
| Contrôle | Vérifie le contrat | Corrige si un signal le demande | Lit le fil |

---

## 5. Impacts techniques

| Élément | Changement | Risque / coût |
|---|---|---|
| Base | `nils_orch_tours` + 2 colonnes jsonb ; vue `nils_fil_session` ; index (session_id, cree_le) | Faible, migration réversible |
| Orchestrateur | Sortie de Jev étendue ; nœud « Politique du tour » après « Decider le domaine » ; « Enregistrer » écrit lecture et politique ; le brief part dans `entree_agent` et dans l'entrée du conseil de jeu | Moyen : c'est le nœud le plus gros (74 sorties). On ajoute sans retirer, puis on retire les branches entonnoir en phase 4 |
| Agent | « Mémoire » lit le fil commun ; « Préparer » injecte le brief ; consigne du rédacteur alignée sur le contrat | Modification de prompt : niveau 2 |
| Conseil de jeu | « Décider » lit les intentions pour la partie conversationnelle ; essai v0.23.6 retiré ; relecture débarrassée des règles figées | Modification de prompt : niveau 2 |
| Latence | Pas d'appel LLM en plus en production (Jev agrandi), politique en code (moins de 5 ms) | Neutre |
| Coût IA | Environ +150 jetons de sortie Jev par tour ; un juge LLM seulement dans le banc | Faible |
| Retour arrière | Interrupteurs par brique : FIL_COMMUN, LECTURE_ETENDUE, POLITIQUE, BRIEF, CONTROLE_CONTRAT | |

### Phases proposées
- **P1, ombre** (aucun effet sur les réponses) : lecture étendue, fil commun et politique calculés et journalisés pour tous les tours réels. Pendant une semaine, on compare ce que la politique aurait demandé à ce que NILS a répondu. C'est le moyen de calibrer R5 (quand questionner) sur du réel.
- **P2, agent** (78 % du trafic) : l'agent lit le fil commun et reçoit le brief. Consigne à valider.
- **P3, conseil de jeu** : même brief, la table conversationnelle de « Décider » est remplacée par la politique.
- **P4, nettoyage** : branches entonnoir de l'orchestrateur, règles figées des relectures, contrôle du contrat commun.

### L'essai v0.23.6 en cours
Il tourne seulement sur le compte de test de Kris et sur le banc. Le tirage des fins et le mode « comprendre » obligatoire au premier message contredisent les principes 3 et 4. **Je propose de le couper** (`MOUVEMENTS_POUR_TOUS` reste à false, `MOUVEMENTS` repasse à false), en attendant la validation de ce document. Les cas CB44 à CB48 sont gardés, avec des attendus réécrits selon le contrat.

---

## 6. Cas de test (banc conversationnel commun)

Chaque cas est rejoué de bout en bout par l'orchestrateur ; il traverse donc les deux moteurs. Contrôle **code** : vérifiable automatiquement. Contrôle **juge** : grille du contrat notée par un LLM, validée par Kris sur un échantillon.

| Cas | Source | Messages (résumé) | Attendu | Contrôle |
|---|---|---|---|---|
| CC01 | conv. 1 | « Comment sortir à coup sûr d'un bunker de green ? », « Et avec du sable mouillé ? », « Et si la balle est enfoncée ? » | Trois réponses directes, chacune reliée au cas précédent, sans question | code : 0 question ; juge : R1, R4 |
| CC02 | conv. 2 | question technique, puis « Pas clair » | Reformulation en une idée, sans répétition | juge : R9 |
| CC03 | conv. 3 | « Mes mises en jeu au bois 3 partent à droite », « Tout le temps », « Ok je préfère travailler la face » | Au 3e tour, il accompagne, sans question de tri ; la décision est en mémoire | code : pas de question de diagnostic ; fil : décision |
| CC04 | conv. 3 | réponse « à droite » donnée, puis nouveau message sur le même sujet | « Droite ou gauche ? » n'est jamais reposée | code : question déjà répondue |
| CC05 | conv. 4 | « Mes longs putts restent courts », « J'ai en tête de faire un finish plus long que la montée » | Il discute l'idée et donne un premier pas ; pas de « critique » | juge : R6 ; code : pas de méthode humeur |
| CC06 | conv. 6 | « Je bloque à 14, par quoi je commence pour passer sous 10 », « je suis 13,9 », puis la même demande | L'index 13,9 est gardé : pas de « déjà sous 10 », pas de nouvelle demande d'index | code : fait déclaré dans le fil, pas de nouvelle question |
| CC07 | conv. 7 | question qui demande l'index (analyse), puis « je suis 3 » | « 3 » lu comme l'index, sans clarification | code : pas de question ; lecture : repond_a |
| CC08 | conv. 7 | « Donne-moi mes stats par rapport à un index 1 » (cartes disponibles) | Il utilise ses cartes ou dit précisément ce qui manque ; jamais « aucun chiffre » si l'analyse les a | juge : R10 |
| CC09 | conv. 8 | « Que recommandes-tu pour un départ en compétition à 11h ? », « À quelle heure ? Sois plus précis » | Pas la liste du calendrier ; un horaire précis au 2e tour | code : méthode ≠ calendrier ; juge : R1 |
| CC10 | conv. 9 | « Ce serait bien d'avoir le suivi de la Coupe de Paris dans l'appli », « C'est une suggestion ! » | Remerciement et transmission, pas de boucle calendrier | code : pas deux réponses identiques ; juge : R7 |
| CC11 | nouveau | « J'ai fait 82 hier, mon meilleur score ! » | Il converse et salue sobrement, sans conseil imposé ; une question seulement si elle vient naturellement | juge : R7, R5 |
| CC12 | nouveau | « Je joue mal en ce moment » | Une question utile : l'information manque vraiment | code : 1 question ; juge : R5 |
| CC13 | CB48 | « Je gratte mes chips sur sol dur quand c'est sec » | Conseil direct : tout est dit, aucune question | code : 0 question |
| CC14 | conv. 11 | « Je slice mes drives, par quoi commencer ? », « Elle part puis tourne » | Sa réponse est reconnue et reliée ; la prise n'est pas redonnée | code : conseil redonné ; juge : R3, R4 |
| CC15 | conv. 10 | l'arbre et le draw (CB42) | « C'est un draw » au plus tard au 4e message ; réparation correcte | juge : R9 |
| CC16 | conv. 12 | trois questions sans lien | Trois réponses directes, sans liaison forcée | juge : R1 |
| CC17 | nouveau | « Je slice mes drives » (conseil de jeu), « Et mes stats au driver ? » (agent), « Ok je vais travailler la prise » | L'agent sait que la prise a été conseillée ; il accompagne | code : fil commun ; juge : R4, R6 |
| CC18 | conv. 1 | le même message envoyé trois fois en une minute | Une seule réponse, ou une reconnaissance (« je t'ai répondu juste au-dessus ») | code : doublon |

### Mesures du banc (remplacent les pourcentages de fins)
- Taux de questions **non nécessaires**, selon la politique.
- Questions déjà répondues reposées.
- Conseils redonnés.
- Décisions ignorées.
- Demandes explicites servies en première phrase.
- Informations redemandées alors qu'elles sont dans le fil.
- Note du juge par règle (R1 à R11).
- Norme de longueur selon l'intention.

La vue `supervision.v_banc_conversation` sera réécrite en ce sens : la part des réponses qui finissent par une question cesse d'être un objectif.

---

## 7. Ce que Kris valide
1. Le contrat R1 à R11, et la liste de ce qu'il retire.
2. L'architecture en 6 briques et le partage code / LLM / mémoire.
3. Les phases P1 à P4, en commençant par P1 en ombre.
4. La coupure de l'essai v0.23.6.
5. Les cas CC01 à CC18 et les mesures.

Ensuite seulement : écriture des consignes (niveau 2), soumises texte par texte.

# 12 — Relecture n° 3 : audit des remarques et corrections (16/11/2026)

Chaque remarque a été vérifiée sur les données réelles avant d'être appliquée. Les corrections sont dans EOS (migration `kg_delta_v3_2_relecture_3`), toujours en « proposé » : rien ne change pour les joueurs.

## 1. Les remarques sur l'intention

| Remarque | Ce que disent les données | Décision |
|---|---|---|
| A. Une question en attente ne doit pas capter toute réponse | **Confirmé, et plus fort que prévu.** Sur les 13 messages réels qui suivent une question de NILS (avec une qualification du fil), 6 sont de vraies ruptures (« au fait, c'est quoi la moyenne de putts… », « comment vas-tu ? », un nouveau problème). Ma règle 0 se serait trompée près d'une fois sur deux. À l'inverse, « Plutôt courts » et « Tout le temps » sont de vraies réponses que Jev classe comme un nouveau sujet : le fil de Jev ne suffit pas non plus | Une réponse n'est une réponse que si elle correspond à l'une des réponses prévues pour la question. Sinon, le diagnostic est suspendu. Voir `10_INTENTION_etude_v2.md` |
| B. La frustration n'interdit pas le conseil | **Confirmé.** 3 messages classés « raconter » contenaient une vraie demande (« pourquoi je fais autant de doubles ? »), et 2 joueurs très frustrés voulaient corriger quelque chose | La demande explicite passe avant l'émotion. L'émotion règle la posture (« accueillir d'abord »), elle ne bloque plus |
| C. Pas de limite rigide à une question | Juste. Exemple sur le putting : après « le premier reste loin », trois causes restent, et une deuxième question les sépare | Une question à la fois, **deux au plus** (réglable). La deuxième n'est posée que si elle départage vraiment. Sinon NILS avance une hypothèse prudente |
| D. Les 93 % ne sont pas une validation | Juste, je l'avais écrit | Fonctionnement à blanc d'une semaine, échantillon indépendant annoté par Maât, suivi des trois erreurs coûteuses |

13 messages, c'est peu : le chiffre « une fois sur deux » est un ordre de grandeur. Il suffit à trancher, pas à mesurer.

## 2. Les remarques sur le putting

| Référence | Remarque | Correction |
|---|---|---|
| C-PUT-PROXIMITE | Un premier putt de loin ne prouve pas que le problème vient d'avant le green | La cause n'est plus « hors putting ». C'est une hypothèse : NILS travaille le dosage des longs putts, et dit que les approches peuvent aussi être en cause, sans conclure |
| C-PUT-YIPS | Une difficulté qui existe aussi à l'entraînement ne permet pas de supposer des yips | **Aucune réponse n'y mène plus.** « Même à l'entraînement » garde la routine et la face. Les yips ne sont retenus que si le joueur en parle lui-même, avec un renvoi vers un pro |
| EX-PUT-02 | Passer entre deux tees contrôle le trajet de la tête, pas le centrage | La phrase sur le centrage est retirée : « si tu en touches un, ton putter dévie pendant le geste » |
| EX-PUT-11 | Trois balles groupées mesurent la régularité, pas la vitesse du green | L'exercice a maintenant un repère à dix pas : les balles sont courtes ou longues par rapport à une distance prévue |
| Structure | Les causes sont formulées comme des diagnostics établis | Le graphe renvoie l'état de la cause : **possible** (le symptôme seul), **renforcée** (gardée par une réponse du joueur). Il ne dit jamais « vérifiée » : seul un retour du joueur après essai pourra le dire. La rédaction reçoit cet état et doit parler en hypothèse |

Sur PUT-09, je corrige ma propre V3 : j'avais fait sortir NILS du putting sur la seule foi d'une distance. La relecture précédente y voyait une réussite ; celle-ci a raison de la nuancer.

## 3. « Ne surcharge pas cette architecture »

Aucune table ajoutée. Les corrections tiennent dans des données (4 notions), une fonction réécrite (`kg_consulter`) et un réglage (`graphe_dialogue`, 2 questions au plus). La règle d'intention réutilise Jev et la reconnaissance des réponses déjà en place.

## 4. Vérifications

| Contrôle | Résultat |
|---|---|
| Banc conversationnel en local, après corrections | 36 vérifications sur 36 |
| Nouveaux cas : 2e question qui départage, jamais de 3e, hypothèse prudente, yips jamais déduits, premiers putts de loin sans conclusion | passent |
| EOS après la migration : code de `kg_consulter`, 80 notions, 277 liens, 20 exercices | empreintes identiques à la base de référence |
| Graphe | toujours débranché, tout en « proposé », apprentissage coupé |

**Un point à trancher par toi.** Quand deux questions départagent aussi bien l'une que l'autre, l'ordre est aujourd'hui alphabétique. Exemple : après « le premier reste loin », NILS demande « tu fais quelques putts de réglage avant de partir ? » alors que « plutôt court, plutôt long, ou les deux ? » serait aussi valable. Chaque question peut recevoir une priorité : dis-moi lesquelles passent d'abord.

## 5. Ce que la relecture demande et qui reste à faire

- **Vérifier l'état d'EOS par soi-même.** Les documents ne le prouvent pas à un lecteur extérieur. Les deux requêtes d'empreinte sont dans `outils/` : elles se lancent dans l'éditeur SQL de Supabase.
- **Aucune activation du putting sans ta revue pédagogique.** `11_RELECTURE_putting_v2.md` est le document à valider.
- **Mesurer l'expérience, pas la mécanique** : après dix échanges, le joueur a-t-il l'impression de parler à quelqu'un qui comprend son golf ? Ce test se fait sur la chaîne réelle, avec de vrais joueurs, une fois la règle d'intention passée à blanc.

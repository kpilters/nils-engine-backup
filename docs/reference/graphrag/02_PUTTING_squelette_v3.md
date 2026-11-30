# 02 — Squelette du graphe : putting (proposition v3, 16/11/2026)

Statut : **proposition à valider par Kris**. Rien n'est écrit en base. Le fichier d'import est `putting_graphe_v1.json`.

Construit à partir des 17 fiches (plus PUT-00, nouveau : putting sans précision) `PUT-*` de `conseil_fiches`, de leurs hypothèses, de leurs questions et de leurs réponses, et du lexique putting (LX016, LX073 à LX079).

## 1. Leviers du putting (niveau 2)

| Levier | Libellé | Familles | Nouveau ? |
|---|---|---|---|
| LV_PUT_LIGNE | Faire partir la balle sur ta ligne | L06, L05 | oui |
| LV_PUT_DOSAGE | Le dosage | L07 | existant (« Le dosage des longs putts »), élargi à toutes les distances |
| LV_PUT_LECTURE | Lire la pente avec la vitesse | L08, L02 | oui |
| LV_PUT_CALIBRAGE | Régler la vitesse du jour | L07, L08 | oui |
| LV_PUT_STRATEGIE | Jouer le bon premier putt | L01, L09 | oui |
| LV_PUT_FINITION | Les petits putts | L04, L03 | existant |
| LV_PUT_PRESSION | Rester libre sous pression | L03, L04 | oui |

Les fiches citaient jusqu'ici des familles (surtout L07, mise sur 11 fiches sur 17, y compris le tremblement et le match play). Le passage au niveau 2 corrige ces rattachements.

## 2. Causes (14, partagées entre les 17 symptômes)

Les 49 hypothèses des fiches putting se ramènent à 14 causes. Exemple : « Face », « face », « Ligne de départ » deviennent C-PUT-FACE.

| Cause | Libellé | Se corrige par | Remarque |
|---|---|---|---|
| C-PUT-FACE | La face n'est pas carrée à l'impact | LV_PUT_LIGNE |  |
| C-PUT-ALIGN | L'alignement de la face ou du corps est décalé à l'adresse | LV_PUT_LIGNE |  |
| C-PUT-CONTACT | Le contact est décentré (talon ou pointe) | LV_PUT_LIGNE, LV_PUT_DOSAGE |  |
| C-PUT-PENTE | La pente est mal lue (sens ou quantité) | LV_PUT_LECTURE |  |
| C-PUT-VITLUE | La vitesse du green est mal évaluée | LV_PUT_CALIBRAGE, LV_PUT_LECTURE |  |
| C-PUT-AMPLITUDE | L'amplitude ou le rythme du geste varient d'un putt à l'autre | LV_PUT_DOSAGE |  |
| C-PUT-ARRIVEE | La vitesse d'arrivée au trou ne va pas avec la ligne choisie | LV_PUT_DOSAGE, LV_PUT_LECTURE |  |
| C-PUT-CIBLE | Le premier putt vise le trou au lieu d'une zone | LV_PUT_STRATEGIE, LV_PUT_DOSAGE |  |
| C-PUT-PROXIMITE | Les premiers putts partent de trop loin : le problème est en amont du green |  | voir aussi : fers, petit_jeu |
| C-PUT-ATTENTES | Les attentes sont trop hautes pour la distance | LV_PUT_STRATEGIE |  |
| C-PUT-ROUTINE | La routine change et la décision n'est pas prise avant de se placer | LV_PUT_FINITION, LV_PUT_PRESSION |  |
| C-PUT-PRESSION | La pression crispe le geste | LV_PUT_PRESSION |  |
| C-PUT-YIPS | Une difficulté motrice involontaire, même sans enjeu | LV_PUT_PRESSION | à ne pas conclure : ne jamais nommer les yips si le joueur ne l'a pas fait ; si ça arrive aussi sans enjeu, proposer d'en parler à un pro |
| C-PUT-ADAPT | Le réglage ne suit pas d'un parcours à l'autre (vitesse, grain) | LV_PUT_CALIBRAGE |  |

## 3. Questions qui départagent (10)

Chaque réponse garde un sous-ensemble de causes. Ce texte est fixe, écrit une fois et validé, jamais généré par le LLM.

**Q-PUT-OU** : « Qu'est-ce qui te coûte le plus sur le green : les longs putts, les petits, ou la lecture ? »
- « les longs putts » → C-PUT-AMPLITUDE, C-PUT-CIBLE
- « les petits putts » → C-PUT-FACE, C-PUT-PRESSION
- « la lecture » → C-PUT-PENTE

**Q-PUT-DEPART** : « Ta balle part-elle sur la ligne que tu avais choisie ? »
- « non, elle part à côté » → C-PUT-FACE, C-PUT-ALIGN, C-PUT-CONTACT
- « oui, elle part bien » → C-PUT-PENTE, C-PUT-VITLUE, C-PUT-ARRIVEE

**Q-PUT-COTE** : « Tu rates toujours du même côté, ou des deux ? »
- « toujours du même côté » → C-PUT-FACE, C-PUT-ALIGN
- « des deux côtés » → C-PUT-PRESSION, C-PUT-ROUTINE, C-PUT-PENTE

**Q-PUT-SENS** : « Tu restes plutôt court, plutôt long, ou les deux ? »
- « les deux » → C-PUT-AMPLITUDE, C-PUT-CONTACT
- « toujours dans le même sens » → C-PUT-VITLUE, C-PUT-ADAPT

**Q-PUT-PREMIER** : « Ton premier putt reste loin, ou c'est le deuxième qui rate ? »
- « le premier reste loin » → C-PUT-CIBLE, C-PUT-AMPLITUDE, C-PUT-VITLUE
- « c'est le deuxième qui rate » → C-PUT-ROUTINE, C-PUT-FACE

**Q-PUT-DISTANCE** : « De quelle distance part ton premier putt, en général ? »
- « souvent plus de 10 m » → C-PUT-PROXIMITE
- « plutôt de 3 à 8 m » → C-PUT-CIBLE, C-PUT-AMPLITUDE

**Q-PUT-ENJEU** : « Ça t'arrive aussi à l'entraînement, sans enjeu ? »
- « oui, même à l'entraînement » → C-PUT-YIPS, C-PUT-ROUTINE
- « non, seulement quand ça compte » → C-PUT-PRESSION

**Q-PUT-PENTEVIT** : « Tu te trompes plutôt sur la pente ou sur la vitesse ? »
- « sur la pente » → C-PUT-PENTE
- « sur la vitesse » → C-PUT-VITLUE, C-PUT-ARRIVEE

**Q-PUT-ARRIVEE** : « Quand ça rate, la balle arrive vite au trou ou elle meurt avant ? »
- « elle arrive vite » → C-PUT-ARRIVEE
- « elle meurt avant » → C-PUT-AMPLITUDE, C-PUT-PENTE

**Q-PUT-ECART** : « Tu les rates largement, ou ils passent près du trou ? »
- « ils passent près » → C-PUT-ATTENTES
- « largement » → C-PUT-FACE, C-PUT-PENTE

**Q-PUT-REGLAGE** : « Tu fais quelques putts de réglage avant de partir ? »
- « non, rarement » → C-PUT-ADAPT, C-PUT-VITLUE
- « oui, toujours » → C-PUT-AMPLITUDE

## 4. Symptômes → causes → question d'entrée

Poids : 1 = cause principale, 0,5 = cause possible. La question d'entrée est posée seulement s'il reste plus d'une cause principale après lecture du message.

| Fiche | Le joueur dit | Causes (poids) | Question d'entrée |
|---|---|---|---|
| PUT-00 | Mon putting ne va pas (sans plus de précision) | C-PUT-AMPLITUDE (1), C-PUT-CIBLE (1), C-PUT-FACE (1), C-PUT-PRESSION (1), C-PUT-PENTE (1) | Q-PUT-OU |
| PUT-01 | Je rate toujours à droite | C-PUT-FACE (1), C-PUT-ALIGN (1), C-PUT-PENTE (0,5), C-PUT-ARRIVEE (0,5) | Q-PUT-DEPART |
| PUT-02 | Je rate toujours à gauche | C-PUT-FACE (1), C-PUT-ALIGN (1), C-PUT-PENTE (0,5), C-PUT-ARRIVEE (0,5) | Q-PUT-DEPART |
| PUT-03 | Je ne rentre rien à 1 m | C-PUT-FACE (1), C-PUT-ALIGN (0,5), C-PUT-PRESSION (1), C-PUT-ROUTINE (1), C-PUT-PENTE (0,5) | Q-PUT-COTE |
| PUT-04 | Je laisse les putts en montée courts | C-PUT-VITLUE (1), C-PUT-AMPLITUDE (1), C-PUT-ARRIVEE (0,5) | Q-PUT-SENS |
| PUT-05 | Les putts en descente m'échappent | C-PUT-VITLUE (1), C-PUT-ARRIVEE (1), C-PUT-PENTE (0,5) | Q-PUT-PENTEVIT |
| PUT-06 | Je prends des virgules | C-PUT-ARRIVEE (1), C-PUT-FACE (0,5), C-PUT-CONTACT (0,5) | Q-PUT-ARRIVEE |
| PUT-07 | Je rate les putts droite-gauche | C-PUT-PENTE (1), C-PUT-ARRIVEE (1), C-PUT-ALIGN (0,5) | Q-PUT-PENTEVIT |
| PUT-08 | Je suis mauvais à 3–5 m | C-PUT-ATTENTES (1), C-PUT-PENTE (0,5), C-PUT-FACE (0,5) | Q-PUT-ECART |
| PUT-09 | J'ai beaucoup de putts mais peu de GIR | C-PUT-PROXIMITE (1), C-PUT-CIBLE (0,5) | Q-PUT-DISTANCE |
| PUT-10 | Je fais trois putts après un GIR | C-PUT-CIBLE (1), C-PUT-AMPLITUDE (1), C-PUT-VITLUE (0,5), C-PUT-ROUTINE (0,5) | Q-PUT-PREMIER |
| PUT-11 | Je putte mieux sur greens rapides | C-PUT-ADAPT (1), C-PUT-AMPLITUDE (0,5) | Q-PUT-REGLAGE |
| PUT-12 | Je perds mes repères d'un parcours à l'autre | C-PUT-ADAPT (1), C-PUT-VITLUE (1) | Q-PUT-REGLAGE |
| PUT-13 | Je putte mieux en match play | C-PUT-PRESSION (1), C-PUT-CIBLE (0,5), C-PUT-ROUTINE (0,5) | Q-PUT-ENJEU |
| PUT-14 | Je tremble sur les putts courts | C-PUT-PRESSION (1), C-PUT-YIPS (1), C-PUT-ROUTINE (0,5) | Q-PUT-ENJEU |
| PUT-15 | Je fais trop de trois putts | C-PUT-CIBLE (1), C-PUT-AMPLITUDE (1), C-PUT-VITLUE (0,5), C-PUT-ROUTINE (0,5), C-PUT-PROXIMITE (0,5) | Q-PUT-PREMIER |
| PUT-16 | Je ne sais pas lire les greens | C-PUT-PENTE (1), C-PUT-VITLUE (1) | Q-PUT-PENTEVIT |
| PUT-17 | Je dose mal mes longs putts | C-PUT-AMPLITUDE (1), C-PUT-VITLUE (1), C-PUT-CIBLE (0,5) | Q-PUT-SENS |

## 5. Ce qui change par rapport aux fiches actuelles

- **PUT-01 et PUT-02** (rater à droite ou à gauche) gardent leurs causes partagées. Ce qui les sépare, c'est la question « ta balle part-elle sur ta ligne ? », qui oriente vers la ligne de départ ou vers la lecture.
- **PUT-13 (match play) et PUT-14 (tremblement)** quittent L07 Calibration et vont vers le levier « Rester libre sous pression ». PUT-14 porte la règle : ne jamais nommer les yips à la place du joueur, et proposer d'en parler à un pro si le problème existe aussi sans enjeu.
- **PUT-09 (beaucoup de putts, peu de GIR) — revu en v3** : la première question est « de quelle distance part ton premier putt ? ». Si les premiers putts partent de loin, la cause retenue est C-PUT-PROXIMITE, marquée **hors secteur** : elle n'a aucun levier putting. NILS n'offre alors **pas** d'exercice de putting ; il explique que le problème est en amont du green et renvoie vers les fers ou le petit jeu. Tant que ces secteurs ne sont pas construits, il le dit simplement, sans exercice. C'est la règle générale : **le graphe doit savoir dire « ce n'est pas ton putting »**.
- **PUT-00 (nouveau)** : le joueur parle de son putting sans dire quoi (« je suis nul au putting », « conseils pour mon putting »). Ces messages représentent 9 sur 64 dans les vrais échanges. NILS pose alors Q-PUT-OU (« les longs putts, les petits, ou la lecture ? »), qui l’envoie sur la bonne branche.
- **PUT-08 (3 à 5 m)** mène à la cause « attentes trop hautes », à relier aux repères (banque R) pour rendre au joueur des attentes justes.

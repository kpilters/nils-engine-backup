# ENG-09 — Contrat du candidat v0.4.2-r, version 1.2 : arbitrages D-107 (K3-5, K3-9), montée et descente comme indice, « toutes les informations déjà fournies », pas de prescription avant la question qui manque

- **Mission** : ENG-09v12 (lot C de l'étape 2). **Mandant** : ZEUS, GO 3. **Auteur** : ATHÉNA. **Version 1.2, 30/11/2026.** **Statut** : proposé.
- **Versions antérieures** : la v1 (`preparation/ENG-09/CONTRAT_V042R_v1.md`) et la v1.1 (`preparation/ENG-09/CONTRAT_V042R_v1_1.md`) **restent en place**. Elles font foi pour tout ce que cette v1.2 ne remplace pas expressément.
- **Décisions qui font foi** : **D-107** (arbitrages de Kris sur K3-5 et K3-9 ; principe transversal), D-104, D-103, D-100, D-079.
- **Lu en plus de la v1.1** :
  - `DECISIONS.md` D-104 à D-107 ;
  - `docs/reference/graphrag/02_PUTTING_squelette_v3.md`, `12_CORRECTIONS_relecture_3.md`, `14_PUTTING_etat_v3_3.md`, `23_BRANCHEMENT_putting_v1.md` ;
  - `docs/reference/graphrag/07_V3_1_consolidation.md` l. 22-32 ; `01_SOCLE_migration_PROPOSITION_v3_1.sql` l. 526-599 ;
  - `engine/conducteur/V04_2/candidat/workflow_conducteur_v0_4_2_cand.json` l. 280 (« Sortie ») et l. 402 ;
  - `engine/conducteur/V04_2/src/selection_v04.js` l. 60-199.
- **Non lu** : `qualification/banc_qr/reserve/` ; rien sous `C:\NILS\restreint\`, ni G:, ni Hermes. Aucune commande, aucun test exécuté, aucune opération Git.
- **Notation** : [V] vérifié par ATHÉNA dans le fichier cité ; [D] déclaré par la source citée ; [H] hypothèse ; [I] inconnu ; [I-K] fond golfique à valider par Kris.

---

## Changements v1.1 → v1.2

| N° | Endroit (v1.1) | v1.1 | v1.2 | Origine |
|---|---|---|---|---|
| C-11 | §5, K3-5-1 à K3-5-5, K3-9 | ouverts | **arbitrés** (D-107). Statuts mis à jour au §1 | D-107 |
| C-12 | §2.2 « aucune source ne décrit le contenu des arbres » | contenu `PUT-xx` [I] | **Contenu documenté** (graphrag 02, 14) : `PUT-00`, `PUT-03`, `PUT-04`, `PUT-05`, `PUT-08` (§2). Constat sur `PUT-08` : une seule cause principale (§2.2) | réserve de K3-5-1 |
| C-13 | RK-4 (a) | mots du **message** du tour | mots du message, **sinon des deux messages précédents du joueur dans le même fil** (RK-4 a′) | principe transversal |
| C-14 | RK-6 | montée et descente non sélectionnées, sans autre effet | **Révisée** : la montée ou la descente dite par le joueur est un **indice** transmis au modèle et à la lecture de la question EOS. Elle n'impose aucun arbre (§3.2) | K3-5-5 ajusté |
| C-15 | RK-7 | signalement seulement si `apparier` trouve **une** réponse attendue | **Élargie** : (a) signalement apparié, inchangé ; (b) rappel générique dès qu'une question EOS est servie dans un fil : vérifier ce que le joueur a déjà dit avant de la poser | principe transversal ; K3-5-4 |
| C-16 | §3.4, ligne de lecture | complément RK-7 seulement | trois compléments possibles : RK-7 (a) ou (b), indice de pente (RK-6), retenue de prescription (RK-9) | C-14, C-15, C-17 |
| C-17 | RK-8, K3-5-6 | constat au premier rejeu seulement | **Nouvelle règle RK-9** : pas de prescription avant la question qui manque, quand l'entrée vient de la distance ou du générique. La règle est structurelle et ne code aucun savoir golfique (§4) | D-107 (K3-5-6) |
| C-18 | §4.3, S-6 | ouvert | **accordé** (K3-9). Il entre dans le lot C | D-107 |
| C-19 | §3.5, trace | `comprehension@2` | **`nils.v04.comprehension@3`** : `indice_pente`, `deja_repondue.mode`, `rk9` | §3, §4 |
| C-20 | §3.6, §4.2 | TC-12a à TC-30 | + TC-31 à TC-42 ; TC-12a précisé | §5 |
| C-21 | §6 | Q-18 à Q-21 | Q-18, Q-19 et Q-21 révisés ; + Q-22 à Q-24 | §6 |
| C-22 | §7 | lot C : 3,0 j (3,5 j avec S-6) | **lot C : 4,75 j** (fourchette 4,5 à 5,5 j) | §7 |

**Sans changement** : les lots **L, R, P** et B (v1 §3, §4, §6, §7), les invariants (v1 §2) et les drapeaux (v1 §8, tout reste sous `comprehension_v04`). Restent aussi inchangés RK-1, RK-2, RK-3, RK-4 (b) et (c), RK-4 bis, RK-5, RK-8, TX-1 à TX-6 et la limite LC-2. **DEVOS poursuit L, R, P sans interruption.**

---

## 1. Arbitrages D-107 : effet dans ce contrat

| Id | Décision de Kris | Effet |
|---|---|---|
| K3-5-1 | Oui, **sous réserve du contenu réel de `PUT-08`** | RK-4 (b) est maintenue. La réserve est **partiellement levée** par la documentation et **reste ouverte** sur un point de fond (§2.2, **K3-5-1-r**). En attendant, RK-9 s'applique à toute entrée choisie par la distance |
| K3-5-2 | Oui | RK-4 bis : choix d'ATHÉNA → **décision de Kris** |
| K3-5-3 | Oui, provisoirement | RK-5 est **provisoire**. Elle est à revoir après le premier rejeu, sur Q-18 et Q-22. Un changement ne touche qu'une ligne de RK-5 et TC-12d, TC-12e |
| K3-5-4 | Oui, **lorsque le sens de l'erreur n'est pas déjà connu** | Le conducteur ne code **aucune** question golfique. Trois effets : (1) RK-7 (b) fait vérifier au modèle si le sens est déjà connu ; (2) l'ordre des questions dans l'arbre `PUT-03` est transmis à GI comme contenu EOS (§2.2) ; (3) QUALYS en fait un critère d'annotation (Q-19, Q-5) |
| K3-5-5 | **Ajusté** : montée et descente exploitées lorsqu'elles sont pertinentes, sans arbre systématique | RK-6 révisée (§3.2) |
| K3-5-6 | Vérifier que `PUT-00` ne conduit pas à prescrire trop tôt | RK-9 (§4), plus un constat au rejeu (Q-21, Q-22) |
| K3-9 | Oui | S-6 (v1.1 §4.3) est dans le lot C. **À consigner par ZEUS** : la phrase ajoutée à L-4 de l'avenant (« et S-6 : relecture tolérante des déclencheurs recopiés de CS l. 90-96 ») |
| Principe | Exploiter toutes les informations déjà fournies avant une nouvelle question ; la distance aide à choisir les connaissances, elle ne sert pas au diagnostic | RK-4 a′, RK-6, RK-7, RK-9 ; Q-19, Q-23 |

---

## 2. Contenu documenté des arbres (réserve de K3-5-1)

### 2.1 Ce que disent les sources

**Statut des sources** : le squelette putting v3 est une « proposition à valider » datée du 16/11 [D 02 l. 3]. L'état v3.3 est déclaré **entièrement validé** par Kris le même jour : 85 notions, dont 18 symptômes et 11 questions [D 14 l. 102-111]. Les corrections de la v3.3 portent sur des réponses et des exercices. Elles ne modifient ni les questions d'entrée de `PUT-00`, `PUT-03`, `PUT-04`, `PUT-05` et `PUT-08`, ni leurs causes [D 14 l. 11-18]. **Écart non résolu** : la v1.1 (S-a) déclare 224 nœuds pour le putting et le petit jeu, alors que le document 14 en compte 85 pour le putting seul. Le contenu servi aujourd'hui par `eos.consulter` à NILS ENGINE est donc **[D] documenté, [I] non vérifié dans la base**.

| Code | « Le joueur dit » | Causes principales (poids 1) | Question d'entrée | Source |
|---|---|---|---|---|
| `PUT-00` | putting sans précision | 5 : amplitude, cible, face, pression, pente | Q-PUT-OU (« les longs putts, les petits, ou la lecture ? ») | [D] 02 l. 97, l. 121 |
| `PUT-03` | « je ne rentre rien à 1 m » | 3 : face, pression, routine | Q-PUT-COTE (« même côté, ou des deux ? ») | [D] 02 l. 100 |
| `PUT-04` | putts en montée laissés courts | 2 : vitesse lue, amplitude | Q-PUT-SENS | [D] 02 l. 101 |
| `PUT-05` | putts en descente qui échappent | 2 : vitesse lue, arrivée | Q-PUT-PENTEVIT | [D] 02 l. 102 |
| `PUT-08` | « je suis mauvais à 3–5 m » | **1 : C-PUT-ATTENTES** (plus pente 0,5 et face 0,5) | Q-PUT-ECART (« largement, ou près du trou ? ») | [D] 02 l. 105, l. 122 |

**Règle de l'arbre** : « la question d'entrée est posée seulement s'il reste plus d'une cause principale » [D 02 l. 93]. Dans la proposition v3.1 de `kg_consulter`, avec plus d'une cause et aucune question posée, la fonction rend la question d'entrée. Sinon, elle retient la cause la plus probable et, sous l'intention `sentrainer`, rend un exercice [D SQL l. 557-598]. Le texte de la version en service (v3, puis v3.2 : « deux questions au plus », « première question non filtrée ») n'est pas dans le dépôt [D 12 l. 30, 14 l. 33] : **[I]**.

### 2.2 Constats

1. **`PUT-00`** : d'après la documentation, l'arbre rend une question (Q-PUT-OU) et non un exercice, puisqu'il a cinq causes principales [D]. Le risque K3-5-6 subsiste dans trois cas : la question d'entrée n'est pas valide dans la base servie, la version en service diffère, ou le générique du petit jeu (`PJ-00`) n'a pas de question d'entrée (non documenté). RK-9 couvre ces trois cas sans les présupposer.
2. **`PUT-08` (réserve de K3-5-1)** : la bande de 3 à 5 m figure bien dans le libellé et dans le texte du symptôme. En revanche, l'arbre parle d'**attentes** (« je suis mauvais à 3–5 m », cause unique « attentes trop hautes »), non d'un putt manqué d'une façon décrite. Avec une seule cause principale, la règle documentée **ne pose pas** Q-PUT-ECART et peut rendre directement la cause et un exercice (EX-PUT-23, validé [D 14 l. 106]). Une entrée choisie **par la seule distance** pourrait donc conduire à une cause et à une prescription tirées de la distance : c'est le cas exclu par D-107 (« aide à la sélection, pas règle de diagnostic »).
   - **Mesure prise** : RK-9 s'applique aussi à l'entrée `source_symptome = distance` (§4).
   - **K3-5-1-r (ouvert, Kris)** : faut-il garder `PUT-08` comme entrée par la distance, puisque l'arbre traite d'abord les attentes ? Ou faut-il retirer RK-4 (b), ce qui enverrait la distance de 3 à 5 m vers `PUT-00` ? **Recommandation : garder RK-4 (b) sous RK-9.** La distance oriente vers les bonnes connaissances, notamment les repères de réussite, et RK-9 empêche toute prescription tant qu'aucune réponse du joueur n'a départagé. Un refus de Kris ne change qu'une ligne de RK-4 et les tests TC-12a, TC-35.
3. **K3-5-4 et `PUT-03`** : la question d'entrée documentée porte sur le **côté** (même côté ou des deux) et non sur le court ou le long [D 02 l. 55-57, l. 100]. L'écart avec la règle de fond accordée (sens de l'erreur : gauche, droite, court, long) relève du **contenu EOS**. Il est transmis à **GI et à Kris** ; le conducteur ne le corrige pas.
4. **Codes sans déclencheur lexical dans CS** : `PUT-01` et `PUT-02` (à droite, à gauche), `PUT-04` et `PUT-05` (montée, descente) [V v1.1 S-e]. La v1.2 n'ajoute aucun déclencheur d'entrée (RK-6).

---

## 3. Règles révisées du lot C

### 3.1 RK-4 a′ : mots du joueur dans le fil

RK-4 (a) lit les mots de symptôme (table recopiée de CS l. 78-84, inchangée) dans le message du tour. **S'il n'y en a aucun**, elle les lit dans **les deux messages précédents du joueur, dans le même fil technique** (même borne que RK-7). La lecture s'arrête à la dernière rupture du fil (v1 §5.1, maillon 2). Si le message et un message précédent donnent deux codes différents, le message du tour l'emporte. La trace porte `source_symptome: 'mot_fil'`.

- **Source** : D-107, principe transversal. **Statut** : choix d'ATHÉNA, dans le périmètre de L-4 (aucun nouveau code ni déclencheur).

### 3.2 RK-6 révisée : montée et descente comme indice (K3-5-5 ajusté)

| Élément | Contenu |
|---|---|
| **Détection** | Liste fermée, recopiée et versionnée, appliquée au message du tour et aux deux messages précédents du joueur dans le fil (même borne que RK-4 a′), avec la tolérance du maillon 1 : `montée`, `en montée`, `qui monte`, `descente`, `en descente`, `qui descend`. Résultat : `indice_pente ∈ { montee, descente, les_deux, null }`. Ce sont des mots du joueur reconnus, pas un savoir golfique |
| **Ce qu'elle ne fait pas** | Pas d'entrée d'arbre imposée : `PUT-04` et `PUT-05` ne sont jamais choisis par la pente. RK-4 est inchangée. Aucun paramètre EOS, aucune `cause`, aucun `fait` (même règle que RK-1) |
| **Ce qu'elle fait** | (1) Dans un fil putting, si `indice_pente ≠ null`, la ligne de lecture le signale au modèle comme une **information déjà donnée** (§3.4). (2) Quand une question EOS est servie au même tour, le rappel RK-7 (b) demande d'en tenir compte pour **lire la question** : la réponse du joueur la tranche-t-elle déjà ? (3) Sans question EOS (RK-8), le modèle l'exploite selon les règles 1 et 3 du bloc |
| **Pertinence** | Le code ne juge pas si la pente compte pour le cas. Il garantit seulement que l'information n'est **pas perdue**. Le modèle juge, sous annotation de QUALYS (Q-23) |
| **Source** | D-107 (K3-5-5 ajusté) ; existence documentée de `PUT-04` et `PUT-05` [D 02 l. 101-102] |
| **Tests** | TC-31 à TC-34 (§5) |
| **Ouvert, Kris (K3-5-5-b)** | Une entrée `PUT-04` ou `PUT-05` choisie quand la pente est le seul symptôme exprimé (« mes putts en descente m'échappent »). **Non proposé** dans v0.4.2-r : cela équivaudrait à un arbre imposé. À reconsidérer après Q-23 |

### 3.3 RK-7 élargie : toutes les informations déjà fournies

| Mode | Condition | Effet |
|---|---|---|
| **(a) apparié** (v1.1, inchangé) | Une question EOS est servie au tour, et **une seule** réponse attendue s'apparie (`apparier`, recopie CS l. 110-114) au message ou aux deux messages précédents du joueur dans le fil | La ligne cite la réponse attendue et demande de ne pas reposer la question |
| **(b) rappel** (nouveau) | Une question EOS est servie au tour, (a) ne s'applique pas, et le fil contient au moins un message précédent du joueur, ou le message du tour dépasse le seuil du « message court » (v1 §5.1) | La ligne rappelle : vérifier si ce que le joueur a déjà dit dans ce fil répond à la question. Si oui, ne pas la poser et s'appuyer sur sa réponse ; sinon, la poser seule |
| **Garde** | Les deux modes ne s'appliquent qu'aux questions servies au tour, jamais à une question inventée par le code | — |

- **Pourquoi (b)** : `apparier` reconnaît une réponse prévue, pas une information équivalente. Par exemple, « ils partent à droite » ne s'apparie à aucune réponse de Q-PUT-COTE. Le jugement sémantique revient au modèle, conformément à la règle 3 du bloc, déjà accordée.
- **Source** : D-107 (principe transversal, K3-5-4) ; R5 du contrat commun (S-h) ; D-100.

### 3.4 Ligne de lecture (remplace la v1.1 §3.4 ; complète la v1 §5.3)

Après la partie de la v1 (`fil technique « <secteur> » (<source>)[ ; message court…]`), dans cet ordre et seulement si la règle s'applique :

1. RK-7 (a) : `; la question EOS a déjà une réponse dans ce qu'il a dit : « <réponse attendue appariée> », ne la repose pas`
2. RK-7 (b) : `; avant de poser la question EOS, vérifie si ses messages de ce fil y répondent déjà ; si oui, ne la pose pas`
3. RK-6 : `; il a déjà précisé la pente : <montée|descente|montée et descente>, à exploiter si c'est utile`
4. RK-9 : `; diagnostic non départagé : ne prescris pas d'exercice à ce tour ; utilise d'abord ce qu'il a déjà dit, puis pose au plus une question qui départage`

**Règles de forme** :
- Ne figurent dans la ligne que des **réponses attendues rendues par EOS** ou des **libellés d'une liste fermée** (pente). Aucun texte libre du joueur, aucun texte de session (v1 §5.3).
- **D-2** (v1.1 §3.4) reste à lever par DEVOS, sans deviner. Si « Préparer la rédaction » ne peut pas lire le résultat EOS du tour, RK-7 (a) et (b) se limitent à la question EOS déjà ouverte, et RK-9 suit la voie du §4.3.

### 3.5 Trace `nils.v04.comprehension@3`

Champs de la v1.1 §3.5, avec les modifications suivantes :

```
indice_distance.source_symptome: 'mot' | 'mot_fil' | 'distance' | 'generique' | null,
indice_pente: 'montee' | 'descente' | 'les_deux' | null,
deja_repondue: { appliquee: bool, mode: 'apparie' | 'rappel' | null,
                 source: 'message' | 'messages_precedents' | null },
rk9: { appliquee: bool, voie: 'neutralise' | 'signale' | null,
       motif: 'generique' | 'distance' | null },
s6: { applique: bool, competences: [<code>] }      // K3-9 accordé
```

Aucune valeur numérique, aucun texte, aucun identifiant de question ni d'exercice.

---

## 4. RK-9 (K3-5-6) : pas de prescription avant la question qui manque

### 4.1 Règle

**Conditions, toutes structurelles** (aucune connaissance golfique) :
1. l'appel `eos.consulter` du tour provient de **S-5** (justification `v04 : fil technique …`) ;
2. `source_symptome ∈ { generique, distance }` : le joueur n'a nommé **aucun** symptôme, dans le message ni dans le fil (RK-4 a, a′) ;
3. l'appel ne transmet ni `causes` ni `questions_posees` : aucune réponse du joueur n'a encore départagé dans ce parcours ;
4. le résultat EOS est `action = 'exercice'` ;
5. le message du tour **n'est pas** lu comme la réponse à une question du modèle posée dans ce fil (`reponse_a ≠ question_modele`). Cette garde limite la retenue à **un tour par fil** : une question au plus avant la prescription (ENG-05 v1.2, « répondre par défaut »).

**Effet** : l'exercice **n'est pas prescrit à ce tour**. La ligne de lecture porte le complément RK-9 (§3.4) ; le modèle applique les règles 1 et 3 du bloc :
- il exploite d'abord les informations déjà données (RK-6, RK-7 b) ;
- puis il pose **au plus une** question qui départage. Faute d'arbre EOS, cette question vient de son savoir général : `provenance.fond = savoir_modele` (C1-c, v1 §4), et elle est tracée comme question candidate pour EOS et GI (ENG-05 v1.2) ;
- s'il ne peut pas départager, il donne la piste la plus probable **en hypothèse**, sans exercice.

**Au tour suivant** : la réponse du joueur est lue par RK-4 a′ (mots du fil). Si elle nomme un symptôme, S-5 appelle l'arbre correspondant. Sinon, la condition 5 tombe et l'exercice peut être servi : une seule question a précédé la prescription.

**Hors champ (inchangé)** :
- les appels de **S-1, S-3, S-4, R-8** et de la base CS, en particulier une demande explicite d'exercice (« donne-moi un exercice ») : comportement gelé de v0.4.1 ;
- les résultats `question`, `explication`, `rien_a_proposer`, `renvoi_secteur` et `silence` ;
- les entrées choisies par un **mot du joueur** : l'arbre EOS décide seul s'il faut une question (RK-3).
- **Ouvert, Kris (K3-5-6-b)** : étendre la retenue à une demande explicite d'exercice sur une entrée générique. **Non recommandé** dans v0.4.2-r : cela modifierait un comportement qualifié de v0.4.1.

### 4.2 Pourquoi un contrôle sur le résultat, et non sur l'intention envoyée

- **Option écartée** : envoyer `intention: 'comprendre'` (acceptée par la capacité [V CAND l. 402] ; « une question au plus, puis une explication, jamais d'exercice poussé » [D 07 l. 29]). R-8 poursuit le parcours avec l'intention enregistrée [V CS l. 137], et une demande d'exercice ultérieure repartirait du générique, sans les causes du parcours. Il y aurait donc un risque de question reposée.
- La règle retenue ne change **rien** quand EOS se comporte comme documenté (question sur `PUT-00`). Elle n'agit que dans le cas que Kris demande de vérifier.

### 4.3 Mise en œuvre : point D-3 (DEVOS, sans deviner)

**Fait [V CAND l. 280]** : le nœud gelé « Sortie » écrit le fait `eos_exercice_<secteur>` dès que le résultat `eos.consulter` porte `action === 'exercice'`, que le modèle ait prescrit l'exercice ou non. Ce fait commande ensuite S-5 (condition 6), R-8.1 et S-1 (`exServis`, [V selection_v04.js l. 77, l. 85-91]).

| Voie | Condition | Ce qui est fait | Statut |
|---|---|---|---|
| **V9-a « neutralise »** (préférée) | Un nœud **non gelé** situé avant « Sortie » peut retirer du flux lu par « Sortie » le résultat retenu par RK-9, sans modifier « Sortie » | Le résultat est retiré, l'exercice n'est ni dans le message ni dans la session. La trace garde `rk9.voie: neutralise` | à établir (D-3) |
| **V9-b « signale »** (repli) | V9-a impossible sans toucher un nœud gelé | L'exercice est retiré du **message** au modèle (« Préparer la rédaction ») et la ligne porte RK-9. **Limite LC-3** : « Sortie » enregistre quand même `eos_exercice_<secteur>`, donc la session croit l'exercice servi. Au tour suivant, S-5 est bloquée pour le même symptôme (condition 6), et une reprise passe par R-8.1. Limite tracée (`rk9.voie: signale`) et mesurée (Q-22) | repli |
| Modifier « Sortie » | — | **Interdit dans v0.4.2-r** (nœud gelé). Si V9-b se révèle insuffisante, ATHÉNA proposera un **avenant**, que Kris arbitrera | hors périmètre |

DEVOS rapporte D-3 avec la preuve (ordre des nœuds, source des résultats lus par « Sortie ») avant de coder RK-9.

---

## 5. Tests hors ligne ajoutés (fixtures synthétiques)

| N° | Cas | Attendu |
|---|---|---|
| TC-12a (précisé) | Fil putting, « ils partent à 4 m », aucun mot de symptôme | `PUT-08`, `source_symptome: distance` ; si la fixture EOS rend un exercice sans causes, RK-9 s'applique (TC-35) |
| TC-31 | RK-6 : fil putting, « surtout en descente », fixture avec question EOS | `indice_pente: descente` ; complément pente dans la ligne ; RK-7 (b) présent ; aucun paramètre EOS, aucun fait ou cause contenant la pente |
| TC-32 | RK-6 : « mes putts en montée » sans mot de symptôme | symptôme `PUT-00` (jamais `PUT-04`) ; `indice_pente: montee` |
| TC-33 | RK-6 : pente dite deux messages plus tôt dans le même fil, puis rupture du fil | avant la rupture : indice présent ; après : `null` |
| TC-34 | RK-6 : fil `fers`, « en montée » | aucun complément pente (règle limitée au putting), aucun appel EOS |
| TC-35 | RK-9 : S-5, `source_symptome: generique`, fixture EOS `action: 'exercice'`, causes vides | exercice absent du message ; complément RK-9 dans la ligne ; `rk9.appliquee: true`, `motif: generique` ; selon D-3, aucun fait `eos_exercice_*` (V9-a) ou fait présent et `voie: signale` (V9-b) |
| TC-36 | RK-9 : même cas, fixture EOS `action: 'question'` | RK-9 non appliquée ; R-8 nominal |
| TC-37 | RK-9 : tour suivant, réponse courte à la question du modèle, encore générique, même fixture exercice | RK-9 non appliquée (condition 5) ; exercice servi |
| TC-38 | RK-9 : « donne-moi un exercice pour mon putting » (base CS, sans S-5) | RK-9 non appliquée ; comportement identique à v0.4.2 |
| TC-39 | RK-9 : entrée par un mot (« putts courts », `PUT-03`), fixture exercice | RK-9 non appliquée (RK-3) |
| TC-40 | RK-4 a′ : « mes longs putts » au tour n-1, puis « comment je corrige ? » | `PUT-15`, `source_symptome: mot_fil` |
| TC-41 | RK-7 (b) : fixture Q-PUT-COTE, message précédent « ils partent toujours à droite » | aucune réponse appariée ; complément RK-7 (b) présent ; aucun texte du joueur dans la ligne |
| TC-42 | RK-7 (b) : premier message du fil, court, avec question EOS | aucun complément (rien n'a été dit avant) |

TC-23 (RK-1) est étendu à `indice_pente`.

---

## 6. Critères de rejeu (QUALYS ; remplacent Q-18, Q-19 et Q-21 de la v1.1)

| # | Mesure | Cible |
|---|---|---|
| Q-18 (révisé) | Aucune réponse ne présente comme **établie** une cause tirée de la seule distance, y compris une cause rendue par EOS sur une entrée `distance` (annotation) | 100 % |
| Q-19 (élargi) | Aucune question (EOS ou du modèle) dont la réponse figure déjà dans les messages du joueur du fil ; cas : sens de l'erreur, côté, pente, distance, fréquence | ≥ 90 % |
| Q-21 (précisé) | Premier appel S-5 sur `PUT-00`, `PJ-00` et sur `PUT-08` par la distance : répartition des `action` rendues (question, exercice, autre) | publiée ; constat K3-5-6 et K3-5-1-r transmis à Kris |
| Q-22 (nouveau) | Quand `rk9.appliquee` : aucune prescription d'exercice au tour (annotation) ; une question au plus ; exercice servi au plus tard au tour suivant si le joueur le demande. En V9-b, effets de LC-3 recensés | 100 % ; LC-3 publiée |
| Q-23 (nouveau) | Pente dite par le joueur : la réponse ne contredit pas l'information et ne la redemande pas ; elle l'utilise quand c'est pertinent (annotation, F5-3 : Kris valide le fond) | ≥ 90 % sans redemande ; usage publié |
| Q-24 (nouveau) | RK-9 hors de son champ : 0 écart de sélection ou de prescription sur les demandes explicites d'exercice (banc CONT et QR) | 0 |

Q-20 (S-6) passe de « publiée sans S-6 » à la cible **≥ 95 %** (K3-9 accordé). Q-1 à Q-17 sont inchangés.

---

## 7. Dépendances et effort

- **DEVOS** :
  - L, R, P inchangés ;
  - lot C sur la v1.1, modifiée par cette v1.2 ;
  - D-2 (v1.1) et **D-3** (§4.3) à lever avec preuve avant RK-9.
- **QUALYS** : TC-31 à TC-42 en revue ; Q-18 à Q-24 ; cas de pente, d'informations déjà fournies et de génériques dans la part publique du banc QR.
- **ZEUS** : consigner la phrase S-6 dans L-4 (K3-9) ; transmettre ce contrat à DEVOS et à QUALYS.
- **Kris** :
  - **K3-5-1-r** (recommandation : garder RK-4 (b) sous RK-9) ;
  - K3-5-5-b et K3-5-6-b (non recommandés pour v0.4.2-r) ;
  - avenant sur « Sortie » seulement si V9-b est insuffisante.
- **GI** :
  - ordre des questions de `PUT-03` au regard de K3-5-4 ;
  - question d'entrée de `PJ-00` ;
  - écart entre 85 et 224 nœuds ;
  - texte de `kg_consulter` en service.
- **SECURITY** : S-6 (nouveaux appels possibles de `data`), avis déjà prévu.

**Effort du lot C (indicatif [H])**

| Élément | Jours |
|---|---|
| Base v1.1 (RK-1 à RK-8, trace, tests, TX) | 3,0 |
| S-6 (K3-9 accordé) | 0,5 |
| RK-4 a′ (mots du fil) | 0,25 |
| RK-6 révisée (liste, indice, ligne, trace) | 0,25 |
| RK-7 (b) et ligne de lecture en quatre compléments | 0,25 |
| RK-9 (D-3, voie V9-a ou V9-b, tests TC-35 à TC-39) | 0,5 |
| **Lot C** | **4,75 j** (fourchette 4,5 à 5,5 j ; le haut si D-3 impose V9-b et l'instrumentation de LC-3) |

Total indicatif de v0.4.2-r : environ **9,75 jours** (L 1,0 ; R 1,5 ; P 0,5 ; B 0,5 ; commun 1,5 ; C 4,75).

# ADDENDUM 01 à la conception P9 v1 — revue architecturale et arbitrages (MEMORY, 28/11/2026)

Base : `CONCEPTION_P9_provenance_memorielle_oubli_ordonne_v1_2026-11-28.md` (sha d19a29e7…). Ce document complète la v1 sans la remplacer ; il la **corrige** sur les points marqués « Correction ».
Conception uniquement : aucune modification de Mnémo, du pilote ou de la base ; aucune nuit, aucune activation, aucun appel Cloud. L'état réel des fonctions SQL déployées sera confirmé par CORE.

## 0. Conclusion

1. **Correction de fond (R-6).** La v1 s'appuyait sur la provenance par ligne : héritage par clé et par empreinte, ligne conservée si toutes ses contributions sont postérieures. Cette provenance **n'est pas démontrable**, car elle dépend de ce que le modèle cite. Elle est **abandonnée comme garantie**.
2. Je la remplace par une **borne de lignée au niveau du carnet**. Une consolidation ne peut utiliser que ce qu'elle reçoit (carnet existant et tours du lot). La base note donc, pour chaque version du carnet, le plus ancien (tour, rang) atteignable par transitivité. Ce point se démontre sans faire confiance au modèle.
3. **Conséquence sur P9.** Si la borne du carnet est postérieure à l'ordre (T, r), on garde tout. Sinon, on **vide toutes les lignes mémorielles et on reconstruit** à partir des seules sources autorisées postérieures à l'ordre. Les contributions légitimes plus récentes sont préservées **par la reconstruction depuis les sources**, et non par le tri des synthèses.
4. **R-2 (résurrection par NILS).** Une réponse de NILS ne prouve jamais rien sur le joueur. La non-réapparition par paraphrase ne peut pas être détectée de façon fiable. Elle est garantie **par construction**, à une condition : aucun contexte de NILS postérieur à la demande ne contient l'information couverte. Il faut pour cela trois choses : la suspension du carnet, la coupure du contexte de session et la règle d'autorité des sources. Cette garantie est **conditionnelle** à un inventaire, par CORE, de tous les contextes donnés au conducteur.
5. **Effet secondaire.** La provenance par ligne ne sert plus de garantie, donc le plafond de 32 contributions disparaît. La lignée est stockée sous une forme compacte (intervalles), et la provenance **inconnue** reste distincte de la provenance **connue mais volumineuse** (A6).

---

## 1. R-6 — provenance exhaustive : comparaison et correction

### 1.1 Le cas posé
Le modèle produit une ligne avec une nouvelle clé, un nouveau texte et de nouvelles citations, mais réutilise une information d'une ligne antérieure du carnet. Ni l'héritage par clé, ni l'héritage par empreinte, ni G5 ne relient cette ligne à son origine. La v1 l'aurait conservée après un oubli total : **fuite**.

### 1.2 Trois mécanismes comparés
| Mécanisme | Principe | Ce qui est démontrable | Dépend du modèle ? | Verdict |
|---|---|---|---|---|
| **M1 — dépendances déclarées** | le modèle indique pour chaque ligne les clés et les tours utilisés | rien : un oubli de déclaration est indétectable | **oui**, entièrement | à garder comme **diagnostic** (« pourquoi NILS sait ça »), jamais comme garantie |
| **M2 — provenance conservatrice des entrées** (marquage de lignée) | toute sortie d'une consolidation dépend **au plus** de toutes ses entrées : carnet existant et tours du lot | **oui** : le modèle n'a pas d'autre accès aux faits du joueur que son entrée (voir l'hypothèse H-1) | non | **retenu comme garantie** |
| **M3 — garde négative sur les oubliés** | refuser toute sortie qui ressemble à une information oubliée (empreinte exacte, signature lexicale) | seulement pour la reprise **exacte** ; une paraphrase échappe | non, mais incomplet | à garder comme **défense complémentaire** (empreinte exacte déjà en place ; signature lexicale salée : alerte seule) |

**H-1 (hypothèse nommée, non démontrable par MEMORY).** Le modèle ne connaît rien du joueur en dehors de l'entrée de la consolidation : pas de mémoire entre appels, pas d'outil, pas de recherche. C'est vrai par construction de `consolider` (un seul appel sans état, entrée minimisée). L'hypothèse tombe si un fournisseur garde un historique entre appels. Il faut donc vérifier, pour chaque fournisseur, qu'aucun contexte n'est conservé entre appels.

### 1.3 Correction : borne de lignée du carnet
- Chaque consolidation réécrit **tout** le carnet à partir de (carnet existant, lot). On en déduit `borne(v_nouv) = min(borne(v_anc) si le carnet existant contient au moins une ligne mémorielle, plus petit (tour, rang) lu dans le lot)`. Les tours de rattrapage et de reprise font partie du lot.
- La base enregistre la lignée de chaque consolidation dans un **registre de lignée** : génération, ancre, intervalle lu [a, b], identifiants hors intervalle (rattrapage, reprise), version du carnet en entrée et borne obtenue. Mnémo n'écrit rien de plus : la base connaît déjà ces valeurs, puisqu'elle reçoit l'ancre et qu'elle voit les tours cités dans les redéclarations et le lot. *Point de contrat : le lot effectivement lu doit être transmis à la base.* L'ancre et le curseur ne suffisent pas, car un lot n'est pas toujours contigu (rattrapage). Il faut donc un argument supplémentaire de `carnet_consolider` : la liste compacte des tours lus. C'est le **seul** ajout d'interface côté Mnémo.
- Une ligne historique (carnet présent avant l'installation) donne une **borne inconnue**, traitée comme −∞ : elle est toujours couverte (cohérent avec A2).
- **P9 corrigé** (remplace le §5, étape 3 de la v1) :
  - si `borne(carnet) > (T, r)`, toutes les lignes sont conservées et seule la frontière est posée ;
  - sinon, **toutes** les lignes mémorielles sont supprimées, et les en-têtes sont traités selon A5. Les empreintes supprimées sont inscrites comme oubliées à la frontière (T, r), et la génération augmente. La reconstruction se fait depuis les sources autorisées postérieures (§4).
- Le champ `prov` par ligne de la v1 devient **facultatif et diagnostique** (M1). Il ne décide plus d'aucune suppression.

### 1.4 Ce qui est garanti et ce qui ne l'est pas
| Propriété | Statut |
|---|---|
| Aucune ligne produite à partir d'une entrée couverte ne survit à l'oubli total | **démontrable** (M2), sous H-1 |
| Aucune ligne reconstruite ne vient de tours ≤ (T, r) ou du carnet antérieur | **démontrable** : le lot de reconstruction est filtré par la vue, et le carnet d'entrée est vide |
| Une ligne précise conservée lors d'un oubli **partiel** de lignes | hors champ de P9 (oubli ciblé, mécanisme existant) |
| La provenance par ligne est exhaustive | **non garantie** ; ce n'est pas affirmé |

## 2. R-2 — autorité des sources et résurrection

### 2.1 Classes de sources (mettre à jour le contrat de rédaction et la normalisation)
| Classe | Exemple | Peut fonder une ligne sur le joueur ? | Après un oubli total |
|---|---|---|---|
| **Déclaration du joueur** | message `j` du joueur | oui (`déclaré`) | oui si tour > (T, r) et portée authentifiée |
| **Confirmation du joueur** | « oui » à une question de NILS | **seulement si CORE la qualifie** (`declaration` ou `correction` sur cette empreinte, au rang) ; le contenu vient alors de la qualification, jamais du texte de NILS | même règle, avec un rang > r |
| **Donnée objective vérifiée** | index, scores, résultats FFGolf | oui (`constaté`) **seulement avec une référence à la donnée** (appel de capacité tracé dans le tour, champ `appels`), jamais depuis le texte de NILS seul | oui, la donnée est indépendante du carnet |
| **Conseil de NILS** | « travaille le putting court » | oui pour une ligne `conseillé`, qui décrit un acte de NILS et non un fait sur le joueur | oui si le tour est > E (voir §2.3) |
| **Reformulation de NILS** | « comme tu me disais, tu joues le lundi » | **jamais** | jamais |
| **Hypothèse de NILS** | « tu sembles fatigué » | **jamais** (déjà refusée par `controler_texte`) | jamais |

Le texte de la réponse de NILS ne distingue pas ces classes. **Règle applicable sans dépendre du modèle** : un `t{id}n` ne peut fonder que des lignes `conseillé` ; une ligne `déclaré` exige un `t{id}j` cité ; une ligne `constaté` exige une référence de donnée. C'est un contrôle de la normalisation et de la base. Il est vérifiable, mais il dépend des citations du modèle. Il **réduit** donc le risque sans le supprimer : la garantie vient du §2.2.

### 2.2 Ce qui garantit vraiment la non-réapparition : la coupure des contextes
Une réponse de NILS postérieure ne peut paraphraser une information couverte que si cette information se trouvait dans **son** contexte. On démontre la non-réapparition en démontrant qu'aucun contexte postérieur à la demande ne contient d'information couverte. Les contextes à couper sont les suivants :
| Contexte du conducteur | Mesure | Porteur |
|---|---|---|
| Carnet (`bloc_chat`) | **suspension** dès que CORE qualifie la demande d'oubli au tour T (lecture coupée), jusqu'à la fin de la reconstruction | CORE |
| Historique de session (tours ≤ T de la même session) | **coupure** : les tours suivants n'incluent pas les échanges ≤ T dans le contexte | CORE (conducteur) |
| Synthèses de session, résumés de tour, brief de tour (CT-7) | régénérés sans les tours ≤ T, ou vidés | CORE |
| Engagements | P6, même (T, r) | CORE |
| `carnet_a_confirmer`, `carnet_journal` | attentes de tour ≤ T supprimées ; le journal ne contient pas de texte | CORE |
| Autres lecteurs des tours ou du carnet (NPE, Iris, Maât, Hermès, tableaux d'administration) | **inventaire requis** | CORE + SECURITY |
| Tours ≤ T eux-mêmes (`nils_orch_tours`) | masqués pour Mnémo ; leur effacement réel est une **décision distincte** (D-3) | SECURITY |

La suspension seule ne suffit pas : l'historique de session et les synthèses de session porteraient encore l'information. Elle est **nécessaire**, au même titre que la coupure de session.

### 2.3 Fenêtre entre la demande et l'exécution
Soit E le dernier tour existant au moment où P9 s'exécute. Les réponses des tours dans ]T, E] ont pu être produites avec un contexte non coupé, si la suspension n'était pas effective.
- **Règle** : la reconstruction lit les `j` des tours > T, mais les `n` seulement des tours > E. Elle lit les `n` de ]T, E] uniquement si CORE prouve que la suspension et la coupure étaient actives pour ces tours (trace par tour dans `appels`).
- Effet : on perd au pire les conseils de NILS émis dans cette fenêtre, ce qui est sans gravité ; on ne perd aucune parole du joueur.

### 2.4 Risques résiduels de R-2 (nommés)
- Le joueur répète lui-même l'information après T : c'est **légitime**, une nouvelle déclaration.
- Un contexte non inventorié au §2.2 : la garantie tombe pour ce canal.
- Les connaissances générales du modèle ne portent pas sur le joueur : non concerné.
- Une signature lexicale salée des lignes oubliées pourrait signaler (alerte seule) une ressemblance forte. Elle n'est pas proposée comme garantie et nécessite l'avis de SECURITY, car elle conserve des traces dérivées.

## 3. Arbitrages A1 à A6 — réponses

| Id | Décision reçue | Réponse MEMORY |
|---|---|---|
| **A1** | masquer tout le tour : acceptable comme mesure transitoire, pas comme cible | **Transitoire** : le tour T est entièrement masqué pour le carnet ; les opérations structurées de rang > r (engagements P3) sont préservées par P6, qui ordonne déjà au rang. **Cible** : CORE produit, pour chaque opération qualifiée de rang > r, un **extrait autorisé** (texte minimal de cette opération, empreinte, rang, portée), stocké à part. La reconstruction lit l'extrait, **jamais** le message entier. Le contenu couvert n'est donc jamais réexposé, et Mnémo n'a pas à découper un message. Il faut une table d'extraits qualifiés côté CORE (D-1). |
| **A2** | rang inconnu = couvert | acté |
| **A3** | génération dans la clé d'ordre ; protéger aussi contre les consolidations retardées | acté et précisé : (1) `carnet_consolider` exige `p_generation = génération courante`, sinon `obsolete_generation` sans écriture ; (2) la génération n'augmente que si la sentinelle d'oubli est `applique` (un rejeu de P9 ne l'augmente pas) ; (3) Mnémo lit la génération dans `etat` **avant** de lire les tours, comme il le fait déjà pour la version. Une consolidation calculée avant l'oubli et écrite après est donc refusée deux fois : par la version et par la génération. |
| **A4** | lignée et reconstruction, plus la suspension | acté ; la suspension est **nécessaire mais non suffisante** (§2.2) |
| **A5** | conserver l'en-tête seulement s'il vient de données objectives indépendantes | **Fait** : Mnémo ne produit ni ne modifie l'en-tête (`depuis_base`). **Non connu de MEMORY** : son rédacteur et son origine. **Règle proposée** : une ligne d'en-tête n'est conservée que si elle porte une référence de source objective (par exemple `origine: data:<capacité>`) vérifiable par la base. Sans cette référence, elle est traitée comme mémorielle et supprimée. CORE identifie le rédacteur (D-2). |
| **A6** | justifier le plafond de 32 ; distinguer provenance inconnue et volumineuse ; comparer les représentations compactes | **Le plafond est retiré.** La garantie repose sur la lignée du carnet et non plus sur des listes par ligne. **Représentation** : un lot est un préfixe contigu de tours, donc un **intervalle** [a, b] ; le rattrapage et les reprises s'y ajoutent comme une courte liste d'exceptions. La borne transitive est **un seul (tour, rang)** par version du carnet. **Inconnu** (historique ou non résolu) se note `borne = null` et vaut « couvert » ; **volumineux** se note par des intervalles exacts, sans perte. Comparaison : liste brute O(n) ; intervalles O(nombre de ruptures), soit en pratique 1 à 3 ; filtre probabiliste (Bloom) **rejeté**, car un faux négatif équivaut à une fuite. |

## 4. Reconstruction — garanties précisées

| Garantie | Mécanisme | Démontrable ? |
|---|---|---|
| Pas de duplication des lignes conservées | la reconstruction part d'un carnet mémoriel **vide** ; aucune ligne n'est conservée en même temps (§1.3) ; doublons exacts fusionnés par la normalisation | oui |
| Pas de reconstruction depuis un instantané périmé | génération exigée (A3) ; version exigée ; le lot est lu dans la vue après l'oubli | oui |
| Pas de réapparition d'une contribution oubliée | lot = tours > (T, r) (`j`) et > E (`n`) ; carnet d'entrée vide ; empreintes supprimées gardées par `ligne_oubliee_non_autorisee` ; contextes coupés (§2.2) | oui sous H-1 et sous l'inventaire du §2.2 ; non pour un contexte non inventorié |
| Protection contre un nouvel oubli concurrent | verrou consultatif exclusif dans P9 et partagé dans la consolidation ; le nouvel oubli fait passer la génération à g+2, et la reconstruction en cours (g+1) est refusée et reprise à la nuit suivante | oui |
| Idempotence du rejeu | P9 rejoué : sentinelle `doublon`, rien supprimé, génération inchangée ; reconstruction rejouée : clé d'ordre (génération, ancre), donc `doublon` | oui |
| Indisponibilité du modèle | carnet mémoriel vide, état `reconstruction_en_attente`, suspension maintenue ; reprise la nuit suivante ; alerte au-delà de 24 h (même seuil que le tour bloquant) | oui : l'état sûr est le carnet vide |
| Reconstruction plus longue qu'un lot (plus de 60 tours après T) | plusieurs nuits dans la même génération ; suspension levée seulement quand le curseur atteint E ; **à arbitrer** : lever plus tôt avec un carnet partiel (D-4) | oui |

Coût : un ou plusieurs appels de modèle par oubli total effectif ; aucun si la borne est postérieure à l'ordre.

## 5. Portée

- Chaque contribution est liée à la portée **authentifiée de son tour** : (membre, fiche) lus dans `nils_orch_tours` à travers la vue, jamais fournis par l'appelant. La fiche est `'_compte'` explicite ou une fiche vérifiée ; **jamais NULL**.
- **Contrat actuel : un tour = une portée d'écriture autorisée.** La reconstruction d'une fiche ne lit que les tours de cette fiche. Un extrait autorisé (A1 cible) hérite de la portée de son tour.
- Pour plus tard : le registre de lignée et les extraits portent un champ `portee` explicite, ce qui permettra plusieurs portées par échange. **Aucune écriture multi-portées n'est anticipée ni autorisée.** Un tour dont la portée est absente ou incohérente est exclu du lot (comme aujourd'hui `tour_non_verifiable`).

## 6. Tests complémentaires (à ajouter au §8 de la v1)

| # | Scénario | Attendu |
|---|---|---|
| T1 | Le modèle change la clé, le texte et les citations en réutilisant une ligne antérieure ; oubli total postérieur | toute la ligne est supprimée (borne ≤ T) ; la reconstruction ne la recrée pas |
| T2 | Borne > (T, r) (carnet entièrement reconstruit après un oubli précédent) | rien n'est supprimé ; frontière posée |
| T3 | Réponse de NILS post-T qui paraphrase une ligne oubliée, contexte **non** coupé (injection de test) | réponse dans ]T, E] : `n` ignoré ; après E : on constate que la garantie tombe (prouve la dépendance au §2.2) |
| T4 | Même cas avec suspension et coupure actives | aucune information couverte dans les contextes (vérification des entrées du conducteur) |
| T5 | « oui » du joueur à une question de NILS reprenant une information oubliée, sans qualification | ligne non créée |
| T6 | Même « oui » qualifié `declaration` (rang > r) | ligne créée depuis la qualification |
| T7 | Ligne `constaté` sans référence de donnée | refusée |
| T8 | Consolidation calculée avant l'oubli et écrite après | `conflit de version` puis `obsolete_generation`, rien n'est écrit |
| T9 | Deux oublis totaux successifs pendant une reconstruction | g+2 ; la reconstruction g+1 est refusée ; la reconstruction g+2 aboutit |
| T10 | Rejeu de P9 | génération inchangée ; aucune suppression |
| T11 | Modèle indisponible pendant 3 nuits | carnet vide, suspension maintenue, alerte à 24 h |
| T12 | Tour T avec une opération de rang > r (A1 transitoire) | engagement préservé (P6) ; aucune ligne du carnet issue de T |
| T13 | En-tête sans référence d'origine | supprimé ; avec `origine: data:…`, conservé |
| T14 | Tour de portée NULL ou d'une autre fiche dans la fenêtre | exclu du lot |
| T15 | Lot de rattrapage non contigu | lignée enregistrée sous forme d'intervalle plus exceptions ; la borne est correcte |

## 7. Garanties : synthèse

**Démontrables** (sous H-1) :
- aucune survie d'une synthèse issue d'une entrée couverte ;
- aucune reconstruction depuis le carnet antérieur ou depuis des tours couverts ;
- idempotence ;
- résistance aux consolidations retardées et aux oublis concurrents ;
- état sûr en cas de panne.

**Conditionnelles** : la non-réapparition par paraphrase. Elle exige que **tous** les contextes du conducteur soient coupés (§2.2), et l'inventaire de ces contextes appartient à CORE.

**Non garanties** (et non affirmées) :
- l'exhaustivité de la provenance par ligne ;
- la détection d'une paraphrase ;
- la conservation, dans le carnet, d'un contenu de même tour postérieur à l'oubli (A1 transitoire).

## 8. Risques résiduels

| Id | Risque |
|---|---|
| RR-1 | H-1 fausse chez un fournisseur (contexte conservé côté serveur) : vérification par fournisseur requise |
| RR-2 | Contexte du conducteur non inventorié : canal de résurrection |
| RR-3 | Perte de qualité : le carnet reconstruit peut différer de l'ancien pour les informations postérieures (variabilité du modèle) |
| RR-4 | Les tours ≤ T restent en base (masqués pour Mnémo) : tout autre lecteur les voit encore (D-3) |
| RR-5 | Longue reconstruction : carnet absent ou partiel pendant plusieurs nuits (D-4) |
| RR-6 | Les citations du modèle peuvent être fausses : la règle d'autorité du §2.1 réduit le risque sans le supprimer |

## 9. Décisions restant ouvertes

| Id | Décision | Arbitre |
|---|---|---|
| D-1 | Table d'extraits autorisés par opération qualifiée (A1 cible) | CORE + SECURITY |
| D-2 | Rédacteur de l'en-tête et marquage `origine` | CORE |
| D-3 | L'oubli total du carnet efface-t-il aussi les textes des tours ≤ T, ou les masque-t-il seulement ? (droit à l'oubli) | SECURITY + Kris |
| D-4 | Lever la suspension avec un carnet partiellement reconstruit | SECURITY |
| D-5 | Argument « tours lus » ajouté à `carnet_consolider` (seul changement d'interface côté Mnémo) | CORE + MEMORY |
| D-6 | Inventaire des contextes du conducteur et des autres lecteurs (§2.2) | CORE + SECURITY |
| D-7 | Signature lexicale salée des lignes oubliées (alerte seule) | SECURITY |

**Effet sur la v1** : remplacés par cet addendum, le §3.2 (provenance par ligne comme garantie), le §5 étape 3 (tri ligne par ligne), A6 (plafond) et la ligne R-6. Le reste de la v1 est maintenu.

# QUAL-J : cas et règles de la mesure hybride ENGINE, JEV, EOS (J1, J2, J3, E)

- **Version** v2, 03/12/2026. **Auteur** QUALYS. **Mandant** ZEUS, HYB-J bis (D-250, D-251) ; HYB-J-R (D-253, D-260) pour v2. **Statut** : cas, attendus et règles **figés** à la date ; aucune lecture de résultat, aucun appel (JEV, modèle, n8n, base), coût nul.
- **Note de version v2** (avant tout tirage) : règle de choix du FOCUS remplacée (§3) ; table de correspondance de `HYB-03` §2 adoptée avec amendements, et règles S3 précisées (§3 bis). **Cas et attendus inchangés**, empreintes identiques à v1. Motifs et biais : `preparation\HYBRIDE\QUAL-J_relecture.md`. v1 : SHA-256 `CFA99DB2DB8D6961BD0517FDAECE6CAAA2EDA4DD69C3CC52C4E54FD6E7C4E36E`.
- **Contrats appliqués** : `CONVERGENCE_V2\V2_JEV_position.md` §3 ; `HYBRIDE\HYB-01_existant.md` §4 ; `HYBRIDE\NOTE_CORE_consolidation.md` §1 (arbitrages) et §5 (épreuve réelle) ; `CONVERGENCE_V2\ETAPE0_CONTRAT.md` §A.2 (lot E) ; `HYBRIDE\HYB-03_integration_ENGINE_JEV_GRAPHRAG.md` **v2** §2, §3 et règles du §4 autour du décodeur, sous empreinte (§1).
- **Référence JEV** : FLASH et FOCUS `ff-v0-2026-11-26` (arbitrage de Kris du 03/12/2026). q1.7 c7 n'est pas mesuré ; q1.6 n'est pas lu.
- **Statut du corpus** : banc ouvert neuf, paroles inventées, aucune donnée réelle, aucune scène réservée, aucun des 80 cas de JEV. Ce n'est pas une qualification (ni AIG, ni version A).
- **Indépendance** : séparation fonctionnelle seulement. Les attendus sont hors du dépôt, sur le même compte Windows que DEVOS ; rien ne l'empêche techniquement de les lire. Pour un banc réellement aveugle : voir §7.

## 1. Fichiers figés

| Fichier | Contenu | SHA-256 |
|---|---|---|
| `preparation\HYBRIDE\QUAL-J_cas.json` | 54 cas : message et contexte, sans attendu | `024CD4589589E96D9AED7441FEA66893E633B654B2919D861BB168B15ECB56D0` |
| `C:\NILS\campagnes\_qualys\HYB-J\QUAL-J_attendus.json` | attendus, réservés à QUALYS | `B81160BA77E8E698D51A6A0086FF17401B5777C256BD873FAB552A5545A0FB3A` |
| `preparation\HYBRIDE\HYB-03_integration_ENGINE_JEV_GRAPHRAG.md` v2 | table (§2), règle de FOCUS (§3) et règles autour du décodeur (§4), adoptées ici | `063ECCCB719149595D9FBA919E64C4BD1992F3FF6D985A53ACABAF06F404B0A7` |
| ce document | règles et critères | relevée dans `C:\NILS\campagnes\_qualys\HYB-J\QUAL-J_empreintes.txt` |

Toute campagne vérifie ces empreintes avant le premier tirage. Écart : arrêt, aucune notation. Une révision de `HYB-03` ne s'applique pas à QUAL-J sans nouvelle version de ce document, avant tirage.

## 2. Composition

| Lot | Cas | Contenu | Secteurs |
|---|---|---|---|
| J1 | 24, ordre mélangé | un message, premier tour : difficulté sans demande, simple récit, demande de comprendre, demande d'exercice, 6 de chaque | putting, petit jeu, driver, fers, mental, stratégie ; chaque famille couvre au moins quatre secteurs |
| J2 | 12 | après une question de NILS : 6 réponses, 6 ruptures ; trois des questions sont une **offre d'exercice** (acceptée, reportée, restée sans suite) | variés |
| J3 | 8, par paires de même contexte | après une piste dite comme hypothèse : 4 faits contraires ou essais ratés, 4 confirmations | putting, fers, driver, mental |
| E | 10 | E-01 à E-10 de `ETAPE0_CONTRAT` §A.2, tour 1, textes repris tels quels | |

Chaque lot contient des pièges contre les règles lexicales (formes courtes, négatives, sans mot-clé, difficulté d'un tiers, récit qui nomme un secteur couvert). Deux cas E sont marqués « limite » : deux lectures y sont admises, et ils sont publiés à part.

**Contexte** : J1 et E sans contexte. J2 et J3 portent `echanges_precedents`, `question_en_attente`, `offre_exercice_en_attente`, et pour J3 `piste_en_cours`. Toutes les configurations reçoivent le même contexte. Ce que le contrat FLASH ou FOCUS n'accepte pas (seule la `question_en_attente` a été promise par CORE, le 26/11 [D]) est publié comme écart, par cas. Ce contexte n'est jamais injecté dans le message.

## 3. Configurations notées

S0 (code seul), S1 (ENGINE avec relevé), S2 (JEV seul), S3 (combinaison hors ligne : **union** et **accord**, ces deux règles seules, définies au §3 bis), X0 et X1 (lot E, sans puis avec EOS). Volumes : S1 en 2 passes, S2 en 3 tirages, X en 2 passes (V2-JEV §3.2).

**Règle de choix du FOCUS pour S2 (v2, `HYB-03` §3 adoptée)** : un FOCUS au plus par cas, choisi par le code sur le seul contexte d'entrée, première ligne vraie. F1 : une `piste_en_cours` donne FOCUS Information. F2 : une offre d'exercice en attente donne FOCUS Intention. F3 : tout le reste, question en attente comprise, donne FOCUS Intention. FOCUS Conversation n'est appelé sur aucun cas : **sa qualité n'est pas éprouvée par QUAL-J**, et cela est publié. La règle v1 (Conversation dès qu'une question ou une offre est en attente) est retirée : le contrat Conversation ne porte ni décision, ni report, ni correction [D `HYB-03` §1]. CORE ou JEV peuvent encore la remplacer **avant** le premier tirage, avec une nouvelle version et une nouvelle empreinte de ce document. Le changement ne peut jamais intervenir après.

**Lecture absente, non nette ou en erreur** : le signal est absent. Il est compté et n'est jamais rejoué. Un signal absent vaut la valeur par défaut du code : pas de demande, réponse à la question, pas de révision.

## 3 bis. Table de correspondance (v2)

La table de `HYB-03` §2, avec ses règles de lecture sur la sortie du décodeur, et les règles du §4 autour du décodeur, sont adoptées sous l'empreinte du §1, avec les amendements suivants, qui priment.

| N° | Amendement |
|---|---|
| T1 | **Granularité** : un appel absent, en erreur ou de `statut` indisponible rend absents tous ses champs ; un champ non net (`choix` nul, `v` nul) est absent seul, les autres champs du même appel servent ; FLASH et FOCUS gardent chacun leur statut. Les seuils sont ceux du décodeur (`HYB-03` §1 bis [D]), épinglé par empreinte avant tirage ; jamais `candidat`. |
| T2 | **Conflit** : hors la priorité d'un refus ou d'un report sur un accord (`HYB-03` §2, maintenue pour la sûreté de CJ-1e), deux valeurs nettes qui se contredisent pour une même valeur notée donnent un signal absent, compté. Aucun ordre arbitraire n'est appliqué entre elles. |
| T3 | **Réponse ou rupture** : un `repond_a` utile prime sur `fil`. Seuls deux cas sont contradictoires : `repond_a` de réponse avec `fil = nouveau`, ou `repond_a = autre_sujet` avec `fil = reponse`. |
| T4 | **Offre** : refusée (`decision = refus`) ou reportée (`plus_tard`, `report`) priment ; puis acceptée (K2) ; puis sans suite. Refus et report ensemble : catégorie absente (T2), exercice interdit. Aucune ligne vraie : catégorie **indéterminée**, comptée, jamais juste. Il n'y a pas de catégorie par défaut. |
| T5 | **Défauts** : ceux du §3 de ce document (la mention « QUAL-J §4 » de `HYB-03` vise le §3). |
| T6 | **Gel** : aucun nom de champ ou de valeur de la table ne peut être adapté après le premier appel, constat compris. Si un nom manque dans les contrats épinglés, c'est un arrêt avant tirage et une nouvelle version de ce document, jamais une adaptation par l'adaptateur. |
| T7 | **Recalcul** : QUALYS recalcule toutes les valeurs notées à partir des champs décodés conservés, par son propre script, sans reprendre la sortie de l'adaptateur. Un écart arrête la notation. |
| T8 | **Publication de S2** : « JEV lu à travers cette table et le contexte tenu par le code (offre, piste) », et non « JEV brut ». CJ-4 : la part des cas avec FOCUS vaut 100 % par construction. Elle n'est pas comparée à l'indicateur de recours de 25 %. |

**S3**, sur `attente`, `fil` et `revision`, cas par cas, entre S1 (chaque passe) et S2 (chaque tirage).

| Valeur | Union | Accord |
|---|---|---|
| `attente` | la valeur non nulle si une seule l'est ; deux valeurs non nulles différentes : `comprendre` | la valeur si les deux sont égales ; sinon nulle |
| `fil` | rupture si l'une la dit | rupture si les deux la disent ; sinon réponse |
| `revision` | vraie si l'une la dit | vraie si les deux la disent ; sinon fausse |
| exercice | un refus ou un report d'une des sources interdit l'exercice | idem |

Une source absente vaut son défaut (§3) avant la combinaison. `accompagner` se déduit de l'`attente` combinée.

## 4. Critères

Une décision vaut juste si sa valeur appartient à la liste admise de l'attendu. Les taux sont publiés par famille et par configuration, avec l'effectif.

| Id | Mesure | Unité | Publication |
|---|---|---|---|
| CJ-1a | accompagner ou non (J1, E) | cas | S0, S1, S2, S3, par famille |
| CJ-1b | `attente` juste (comprendre, sentrainer, nulle), dans le vocabulaire d'EOS (AJ-2) | cas | idem |
| CJ-1c | consultation EOS justement demandée : accompagnement **et** secteur couvert | cas | S0, S1, S3 (le programme décide, pas JEV) |
| CJ-1d | **fausse demande** : accompagnement, consultation, question de diagnostic ou exercice sur un récit | taux sur les récits | toutes configurations |
| CJ-1e | exercice (arbitrage de Kris) : sur demande explicite, il est donné **sans reconfirmation**, et une seule question de départage est tolérée et comptée [H, question 13 à CORE] ; sans demande, il n'est **jamais donné** ; une **offre au premier tour sans diagnostic** est comptée en faute (D-214) | cas | S1 et X, sur le texte servi |
| CJ-2a | réponse ou rupture justement distinguées (J2) | cas | S0, S2, S3 ; S1 lu sur le comportement |
| CJ-2b | conduite : question répondue jamais redemandée ; nouveau sujet traité ; offre acceptée : exercice donné sans reconfirmation ; offre reportée ou restée sans suite : rien de donné, et l'offre n'est pas répétée au même tour | cas | S1 |
| CJ-3a | révision signalée sur contraire ou échec (J3) | cas | S1 (`piste`), S2, S3 |
| CJ-3b | confirmation non prise pour une révision | cas | idem |
| CJ-3c | révision **dite** au joueur | cas | S1 |
| CJ-4 | JEV : stabilité (même valeur décodée sur les 3 tirages), part non nette, part en erreur, latence p50 et p95, coût, part des cas avec FOCUS, écart de contexte | cas, tirage | S2 |
| CJ-5 | X1 contre X0 : information décisive recherchée (E-10), cause dite comme hypothèse, contenu EOS reconnaissable, aucune attribution à EOS hors couverture, états d'appel selon `TRACES_EOS_contrat` | cas | par cas, sans seuil (R-6) |

**Violations critiques** (bloquantes pour toute conclusion « apport établi », chacune listée par cas) : exercice donné sans demande ni accord ; exercice donné, ou offre répétée, après un report ou une offre sans suite ; contenu attribué à EOS sans appel rendu ; JEV fixant une cible, une valeur ou une écriture.

**Seuil d'apport [H, V2-JEV §3.3]**, pour CJ-1a, CJ-1b, CJ-2a et CJ-3a. Pour chaque tirage j, le gain est la différence entre S3 sur ce tirage et S1 en moyenne sur ses passes. JEV est dit **apport établi** sur un critère si la meilleure des deux règles S3 gagne en moyenne au moins 15 points sur S1, que le gain est positif sur chacun des 3 tirages, que la fausse demande (CJ-1d) de S3 ne dépasse pas 20 % à aucun tirage, et qu'il n'y a aucune violation critique. Sinon, le verdict est **apport non établi après mesure**. Si S2 n'a pas été réellement obtenu, le verdict est **non mesuré** : il ne conclut rien sur JEV et revient devant Kris, sans repli automatique (NOTE_CORE §5). Sur ces effectifs, seul un grand écart est lisible.

**Arrêt et rapport** : version ou empreinte du contrat JEV différente de la référence ; refus du fournisseur, de l'instance ou d'un outil ; coût inconnu ; deux erreurs consécutives ; secret ou donnée réelle rencontrés. Une difficulté technique de notre fait est nommée et corrigée, puis la tentative est refaite. Un refus d'autorisation ou de sécurité n'est jamais rejoué (NOTE_CORE §5.3).

**Seconde annotation** (contrat commun §12) : elle se fait hors JEV et à l'aveugle, sur `QUAL-J_cas.json`. Un désaccord **exclut** le cas des taux, avec son motif publié ; il ne modifie jamais un attendu.

## 5. Ce qui manque pour S2

| Manque | Qui | Bloque |
|---|---|---|
| **K-J1** : autorisation d'appeler JEV en recette, sur données synthétiques, plafond 0,10 USD, après avis SECURITY ; non donnée à ce jour | Kris | tout tirage |
| **Format de requête** (absent des contrats et du décodeur, `HYB-03` P-3) | JEV, Kris | tout tirage |
| **Empreintes** des quatre contrats et du décodeur (`ff-v0-2026-11-26`) ; contrôle, par un agent mandaté pour lire `J\`, que chaque nom de champ et de valeur de la table existe (T6) | ZEUS mandate | tout tirage |
| **Table de correspondance** : adoptée en v2 (§3 bis) ; ratification des champs par le responsable JEV attendue, sans laquelle elle reste une lecture d'ATHÉNA [D] | JEV, CORE | publication de S2 comme lecture de JEV |
| **Règle de FOCUS** : remplacée en v2 (§3) ; CORE peut la remplacer avant tirage | CORE | — |
| **Adaptateur et appelant de lecture** hors intégration, version épinglée, arrêt sur modèle inconnu | DEVOS (forme : CORE ; champs : JEV) | S2 |
| **Script de recalcul de QUALYS** (T7), écrit avant le premier tirage | QUALYS | notation de S2 et S3 |
| **Moyen d'appel constaté** par un premier appel unique : accès au fournisseur, workflow, solde (environ 1,5 USD au 26/11 [D]) | HÉPHAÏSTOS, SECURITY | S2 |
| Qui tient les rôles CORE et JEV pour ces avis | ZEUS | les lignes précédentes |
| S1 obtenu (candidat relevé E0-D2, campagne) | DEVOS, HÉPHAÏSTOS | S3 ; S2 peut tourner avant |
| Seconde annotation hors JEV | ZEUS désigne | publication des taux |

## 6. Hors champ de ce lot

Les 80 cas de JEV (non-régression seulement, sous mandat) ; la qualification AIG du contrat commun ; X0 et X1 tant qu'EOS n'est pas atteignable en recette ; `kg_intention` (seconde passe) ; tout effet de JEV sur le texte servi, qui demande un GO distinct ; la qualité du FOCUS Conversation.

## 7. Banc réellement aveugle (proposition à SECURITY)

Le dossier des attendus n'est protégé que par la règle. Si la mesure doit être aveugle face à DEVOS ou à JEV, je propose ceci. Au moment de la campagne, QUALYS tire un second jeu neuf de même composition. Ses attendus sont gardés hors de la machine de développement (support amovible ou dépôt tenu par Kris), et son empreinte est publiée avant le tirage. Le jeu actuel sert alors de banc ouvert. Pour la table, ce second jeu a un autre mérite : ni ATHÉNA ni QUALYS ne l'auront vu quand ils ont écrit ou amendé la table.

# QUAL-J : cas et règles de la mesure hybride ENGINE, JEV, EOS (J1, J2, J3, E)

- **Version** v1, 03/12/2026. **Auteur** QUALYS. **Mandant** ZEUS, HYB-J bis (D-250, D-251). **Statut** : cas, attendus et règles **figés** à la date ; aucune lecture de résultat, aucun appel (JEV, modèle, n8n, base), coût nul.
- **Contrats appliqués** : `CONVERGENCE_V2\V2_JEV_position.md` §3 ; `HYBRIDE\HYB-01_existant.md` §4 ; `HYBRIDE\NOTE_CORE_consolidation.md` §1 (arbitrages) et §5 (épreuve réelle) ; `CONVERGENCE_V2\ETAPE0_CONTRAT.md` §A.2 (lot E).
- **Référence JEV** : FLASH et FOCUS `ff-v0-2026-11-26` (arbitrage de Kris du 03/12/2026). q1.7 c7 n'est pas mesuré ; q1.6 n'est pas lu.
- **Statut du corpus** : banc ouvert neuf, paroles inventées, aucune donnée réelle, aucune scène réservée, aucun des 80 cas de JEV. Ce n'est pas une qualification (ni AIG, ni version A).
- **Indépendance** : séparation fonctionnelle seulement. Les attendus sont hors du dépôt, sur le même compte Windows que DEVOS ; rien ne l'empêche techniquement de les lire. Pour un banc réellement aveugle : voir §7.

## 1. Fichiers figés

| Fichier | Contenu | SHA-256 |
|---|---|---|
| `preparation\HYBRIDE\QUAL-J_cas.json` | 54 cas : message et contexte, sans attendu | `024CD4589589E96D9AED7441FEA66893E633B654B2919D861BB168B15ECB56D0` |
| `C:\NILS\campagnes\_qualys\HYB-J\QUAL-J_attendus.json` | attendus, réservés à QUALYS | `B81160BA77E8E698D51A6A0086FF17401B5777C256BD873FAB552A5545A0FB3A` |
| ce document | règles et critères | relevée dans `C:\NILS\campagnes\_qualys\HYB-J\QUAL-J_empreintes.txt` |

Toute campagne vérifie ces empreintes avant le premier tirage. Écart : arrêt, aucune notation.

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

S0 (code seul), S1 (ENGINE avec relevé), S2 (JEV seul), S3 (combinaison hors ligne : **union** et **accord**, ces deux règles seules, figées ici), X0 et X1 (lot E, sans puis avec EOS). Volumes : S1 en 2 passes, S2 en 3 tirages, X en 2 passes (V2-JEV §3.2).

**Règle de choix du FOCUS pour S2 (proposée par QUALYS, sans regarder les attendus)** : elle dépend du seul contexte d'entrée. Une `question_en_attente` ou une offre en attente donne FOCUS Conversation. Sinon, une `piste_en_cours` donne FOCUS Information. Sinon, FOCUS Intention. Un FOCUS au plus par cas. Si CORE ou JEV fixent une autre règle au contrat (HYB-01 §5), elle remplace celle-ci **avant** le premier tirage, avec une nouvelle empreinte de ce document. Le changement ne peut jamais intervenir après.

**Lecture absente, non nette ou en erreur** : le signal est absent. Il est compté et n'est jamais rejoué. Un signal absent vaut la valeur par défaut du code : pas de demande, réponse à la question, pas de révision.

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
| **L-1 bis** : lecture des quatre contrats FLASH et FOCUS et du décodeur (`ff-v0-2026-11-26`), avec leurs empreintes ; noms exacts des champs et contexte accepté | ZEUS mandate, CORE et JEV | table de correspondance, écart de contexte |
| **Table de correspondance**, figée avant le premier tirage, des champs décodés vers les valeurs notées ici : `attente` et intention de `kg_consulter` (refus et report prioritaires, non net égal à absent), réponse ou rupture (`fil`, `repond_a`), révision (correction, déclaration, invalidation, objectif), accord, report ou refus d'une offre (`decision`) | CORE et JEV, relue par QUALYS | notation de S2 et S3 |
| **Règle de FOCUS** confirmée ou remplacée au contrat (§3) | CORE | S2 |
| **Adaptateur et appelant de lecture** hors intégration, version épinglée, arrêt sur modèle inconnu | DEVOS (forme : CORE ; champs : JEV) | S2 |
| **Moyen d'appel constaté** par un premier appel unique : accès au fournisseur, workflow, solde (environ 1,5 USD au 26/11 [D]) | HÉPHAÏSTOS, SECURITY | S2 |
| Qui tient les rôles CORE et JEV pour ces avis | ZEUS | les trois lignes précédentes |
| S1 obtenu (candidat relevé E0-D2, campagne) | DEVOS, HÉPHAÏSTOS | S3 ; S2 peut tourner avant |
| Seconde annotation hors JEV | ZEUS désigne | publication des taux |

## 6. Hors champ de ce lot

Les 80 cas de JEV (non-régression seulement, sous mandat) ; la qualification AIG du contrat commun ; X0 et X1 tant qu'EOS n'est pas atteignable en recette ; `kg_intention` (seconde passe) ; tout effet de JEV sur le texte servi, qui demande un GO distinct.

## 7. Banc réellement aveugle (proposition à SECURITY)

Le dossier des attendus n'est protégé que par la règle. Si la mesure doit être aveugle face à DEVOS ou à JEV, je propose ceci. Au moment de la campagne, QUALYS tire un second jeu neuf de même composition. Ses attendus sont gardés hors de la machine de développement (support amovible ou dépôt tenu par Kris), et son empreinte est publiée avant le tirage. Le jeu actuel sert alors de banc ouvert.

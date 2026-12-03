# GR-06 : un tour de conversation sur le graphe EOS en recette (exigence B-e)

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (GO GR-A ; D-214, D-230, D-248, D-250). **Statut** : proposé. Rien développé ni exécuté, aucun contrat gelé modifié, aucune fonction de mémoire.
- **Notation** : [V] lu sur pièce ; [D] déclaré ; [I] inféré d'une lecture, non éprouvé ; [NV] non vérifié.
- **Sources** : `SEC-GR-CHANTIER_avis`, `SEC-GR-FINAL`, `EOS-P0_lecture`, `GR-02`, `GR-04`, `GR-05`, `HYB-01`, `HYB-02`, `CONTRAT_RECOPIE`, `V2-RECOPIE_rapport`, `QUAL-RECOPIE`, `SEC-RECOPIE_avis`, `V2-TOUR-B` et `-C`, extrait gelé `comprendre_et_selectionner_v0_1_8` (CS), `recopie_v04.js`, candidat v0.4.2-r-rc (extraits), `kg_consulter.sql` (copie expurgée). La copie de `C8GrPyxjt2ZQcyGs` (`C8…`) n'a pas été ouverte.

## 0. En bref

1. **Aucun développement conducteur pour le premier lot** : v0.4.2-r-rc (candidat `cbc6e6b7…fab5`, module `8d4e5fab…56c3`, `modifier` `477a9fae…1d8d`) est qualifié, a été chargé dans `7DOJzipKe6FNqAPJ` et a bloqué une recopie réelle au tour B [V rapports ; état actuel NV]. Il sait déjà appeler `eos.consulter`.
2. Seul chemin **déterministe** vers le graphe : demande explicite d'exercice avec secteur reconnu, puis réponse à la question du graphe. « Comprendre puis offre puis accord » dépend du complément demandé par le modèle.
3. `C8…` : ce qu'il émet aujourd'hui dans `cc2.sources` est [NV]. Première mission : le lire, puis ne modifier que l'écart.
4. **Aucune fenêtre n'est possible aujourd'hui** (P-0, §5).

## 1. Contrat minimal de `C8…`

Entrées et appels : inchangés (`EOS-P0` §2). Aucune capacité, aucun code, aucun vocabulaire neuf. Membre : `banc-…` seul.

| Champ rendu | Type et règle |
|---|---|
| `cc2.statut`, `cc2.manques` | formes CC-2 existantes ; codes de motif, aucun texte du graphe |
| `cc2.resultat` (`consulter`) | objet rendu par `kg_consulter`, sans réécriture. Lus par le conducteur : `action`, `question_id`, `libelle`, `reponses[{reponse, causes[]}]`, `cause`, `hypothese_prudente`, `exercice{id, nom, …}` [V] |
| `cc2.prescriptions` | tableau, non vide si et seulement si `action = exercice` : `nom`, `consigne`, `dispositif`, `critere_reussite`, `variante_facile`, `variante_difficile`, `lieu`, `duree_min` (champs lus par « Préparer la rédaction ») ; champ vide omis ou nul, rien d'inventé |
| `cc2.sources` | tableau **non vide dès qu'un contenu est rendu** ; une entrée par nœud servi |
| `sources[].id` | chaîne : identifiant du nœud (code court sans espace) |
| `sources[].publique` | booléen `false` |
| `sources[].restitution_autorisee` | booléen `false` pour **tout** le premier lot (arbitrage 3). Jamais une chaîne, jamais déduit de `valide`, `auteur`, `creation_nils` ou d'une source absente |
| `sources[].champs` | tableau des champs couverts (noms de colonnes ou d'attributs). Informatif : le contrôle `nils.recopie@1` l'ignore. L'avenant par champ (GR-04 §3.1) n'est pas demandé |

Invariants : tout texte du graphe reste dans `resultat`, `explications` ou `prescriptions` (seuls conteneurs comparés) ; aucun texte dans `sources` (ni `nom`, ni `url`), `manques` ou trace ; « Appels » transmet `sources` sans la perdre [NV]. Perte ou absence : le contenu reste fermé (défaut du contrôle), mais B-e n'est pas remplie.

| Entrée ou état | Attendu |
|---|---|
| `raconter`, `chiffres`, `autre` ; symptôme inconnu | `action: silence`, aucun contenu golfique |
| intention hors liste, code mal formé, membre `pilote-…` | refus classé, aucune lecture |
| **`causes: []`** (réponse du joueur sans cause) | `action: sans_cause`. **Écart probable** : `C8…` convertit le vide en NULL [V `EOS-P0` §2], le graphe ignorerait alors la réponse et pourrait rendre un exercice [I, `kg_consulter.sql` l. 16 à 34]. Distinguer « absent » (NULL) de « vide » |
| `exercice` sans ligne jointe dans `kg_exercice` | statut d'erreur ou `partiel`, aucune prescription fabriquée |
| fonction absente, droit refusé, délai | `indisponible` ou `erreur`, aucun texte, aucun repli inventé |

**Règle de modification (O-4)** : `C8…` n'est modifié que sur un écart établi à ce tableau, par un candidat qualifié et relu, avec sauvegarde dans un dossier **désigné par ZEUS** et relecture. L'existence d'un outil validé pour écrire des nœuds de `C8…` est [NV] ; s'il manque, c'est un lot à qualifier.

> **Note datée du 04/12/2026 (ATHÉNA, d'après D-376 ; précise ce §1 sans en réécrire le texte).** Kris, verbatim : « Pour le banc GraphRAG, je choisis l'option A : la liste classée des exercices donne aussi le détail de chaque exercice ; le contrôle C-b est sans objet pour BC-12 et BC-13 seulement et le reste est inchangé. »
> - En `eos.exercices`, aucune `action` n'est rendue ; la liste classée est accompagnée du détail des exercices dans `cc2.prescriptions` (comportement actuel : une prescription par entrée dotée d'une fiche avec consigne [V `QUAL-GR-Cb_statut` §1]). La clause « non vide si et seulement si `action = exercice` » de la ligne `cc2.prescriptions` ne s'applique pas à cette liste.
> - Le contrôle C-b est sans objet pour BC-12 et BC-13 seulement. Le détail, s'il est présent, est jugé par la liste fermée de seize clés admise par Kris (K-LEC, D-367).
> - Inchangés : la clause en `consulter`, tous les autres contrôles et attendus, `cc2.sources` non vide dès qu'un contenu est rendu et non restituable, les conteneurs et les autres invariants. Aucun changement de code.

## 2. Candidat conducteur

### 2.1 Anti-recopie : réutilisé sans changement

- Pour `eos.*`, restituable seulement si `sources` non vide et toutes à `true` [V `recopie_v04.js`]. Seuil 8, repli, échec fermé.
- Reste dû avant de servir cette classe de contenu (`CONTRAT_RECOPIE` §5) : fixtures **fictives** aux formes question, explication, exercice, passées sur le module inchangé ; avis SECURITY sur les identifiants du graphe publiés dans `traces.recopie.codes` (`SEC-RECOPIE` §2 demande une forme resserrée par avenant pour des identifiants dérivés de titres : à juger).
- Effets attendus [I], à mesurer, non à corriger d'office : consigne « fond gardé » contre repli sur les tours d'exercice ; question du graphe redite ; **en repli, la question et l'exercice sont retirés du `delta`**, donc le parcours se perd ; en `delta_traite`, un libellé long devient « libellé non repris ».
- Pas de restitution par le code (GR-04 §3.2) : zéro champ ouvert, rien à composer. A-3 : aucune réécriture construite ; déclenchement sur les comptes (plus de 2 replis sur les 10 premiers tours avec contenu non restituable). A-2 : quinze fiches inchangées.

### 2.2 Ce qu'il faut pour appeler `eos.consulter` [V code]

| Situation | Émetteur existant | Intention transmise | Nature |
|---|---|---|---|
| Secteur reconnu et mot d'exercice | CS l. 183 ; S-1, S-4 | `sentrainer` | déterministe |
| Réponse appariée à la question du graphe | CS l. 137 (`causes`, `questions_posees`) | celle du parcours, à défaut `sentrainer` | déterministe |
| Nouvelle demande sans répondre | CS l. 138 | celle du parcours | déterministe |
| « Pourquoi », « comment », sans demande | CS l. 184 appelle `eos.rechercher` (15 fiches) ; le graphe seulement par complément | `comprendre` ou `sentrainer` | selon le modèle |
| Accord à une offre d'exercice | aucun appel de code ; complément seul | idem | selon le modèle ; acceptation d'un « oui » court [NV] |
| `eos.exercices` | aucun émetteur | sans objet | banc seul |

La question et l'exercice reviennent au tour suivant par la session (`eos_diagnostic`, `eos_exercice_<secteur>`), avec leur intention [V « Sortie »]. Aucun report neuf à construire, aucune mémoire durable.

### 2.3 Écarts connus, à éprouver, non corrigés dans ce lot

| N° | Écart [V lecture, effet NV] | Conséquence |
|---|---|---|
| G-1 | Parcours ouvert en `comprendre`, puis demande explicite : l'intention héritée reste `comprendre` (CS l. 137, 138) | exercice demandé non donné sans nouvelle confirmation : contraire à D-230 |
| G-2 | Complément : toute intention autre que `comprendre`, absence comprise, devient `sentrainer` | exercice possible sans demande (D-214) |
| G-3 | « Pas d'exercice » bloque `eos.consulter` en entier (CS l. 61, 181) | fermé : aucune explication par le graphe à ce tour |
| G-4 | La demande reste détectée par mots (`travailler`, `séance` compris) | non étendu ; relève à terme de JEV |
| G-5 | `causes: []`, voir §1 | à traiter côté `C8…` |

G-1 constaté : proposer à ZEUS **une seule** correction dans le nœud non gelé « Comprendre et sélectionner » (réutiliser le test de demande existant pour passer à `sentrainer`, refus prioritaire), candidat neuf, requalification complète, chargement au titre d'O-6. S-5 (`eng/v042r-e2`, non qualifiée) ouvre déjà le graphe sur un fil technique : candidat au portage ultérieur, hors de ce lot.

## 3. Intention et ENGINE/JEV (D-230)

- Le graphe reçoit **une valeur** parmi ses cinq, issue des seuls émetteurs du §2.2. Il ne comprend pas le message.
- Ni `kg_intention`, ni `kg_apparier*`, ni nouvelle liste de mots, ni détecteur d'accord, ni appel de modèle de compréhension ajouté. L'appariement existant de CS reste tel quel.
- Aucun appel JEV dans GR-A (K-J1 hors GO). Réponse à l'offre, demande directe, refus et portée : FLASH et FOCUS les qualifient (`repond_a`, `decision`, `demande_directe`, `refus_portee` [D HYB-01]) ; ENGINE ne les reconstruit pas. La correspondance vers les cinq valeurs reste à écrire (CORE, JEV, après L-1 bis) ; le code arbitre.
- Les messages et attendus de GR-06 peuvent servir à la mesure hybride X1 ; ils ne la remplacent pas et ne justifient pas un gel sans JEV.

## 4. Exercices et droits

Diagnostic abouti sans demande : offre courte possible, non systématique, exercice après accord. Demande explicite : donné sans confirmation ; une question de départage n'est pas une confirmation (arbitrage 2). Droits fermés par défaut ; ils ne changent jamais le choix du graphe : l'exercice est reformulé. Un repli correct n'est pas un incident. Une suite de 8 mots non restituable servie ou un `repli_technique` : arrêt.

## 5. Ordre et préalables

**P-0, bloquant pour toute fenêtre, banc compris** : `main` porte APP-4 non installé ; le script refuse alors `modifier` et `publier` de l'appelant [D `SEC-APP4` §3, D-247]. L'annulation acceptée (A-1, D-248) est arrêtée sur un refus qui attend Kris (D-249). Aucune autre voie n'est proposée ici.

| Étape | Contenu | Dépend de |
|---|---|---|
| E1 (maintenant, hors ligne) | lecture mandatée de `C8…` et d'« Appels » ; fixtures ; banc ; grille ; outil de publication (B-d, lancé D-250) | rien |
| E2 | **séance SQL de Kris** (peut précéder tout le reste) ; fidélité ; L-2 | scripts gelés (D-245) |
| E3 | candidat `C8…` si écart ; qualification ; avis SECURITY ; fusion | E1 |
| E4 | P-0 levé | geste ou accord de Kris |
| E5 | publication de `C8…` (O-5 : credential relu, appelant « Appels » seul, `availableInMCP` faux, conservation coupée ; deux lancements au plus) | E2, E3, B-d |
| E6 | banc sans modèle dans l'emplacement ; QUALYS ; avis SECURITY après publication | E4, E5 |
| E7 | rechargement de `477a9fae…` (relu, 53 nœuds égaux) ; tours | E6 conforme |
| E8 | fermeture ; `lister` ; bilan | tout arrêt ou fin |

Échéance : 10/12 inclus ; ensuite retours arrière seuls. Références `GO_CAMP_` neuves, désignées par ZEUS ; aucune commande déjà refusée (`V2-TOUR-C`) n'est rejouée.

## 6. Découpage

| Qui | Missions et livrables |
|---|---|
| **DEVOS** | D1 : lire les seules copies nommées par ZEUS, empreintes attendues `C8…` `41540bbc…50c6`, « Appels » `b84cd50c…33d9` : tableau du §1 conforme, écart ou [NV], sans texte au dépôt. D2 : candidat `C8…` limité aux écarts. D3 : banc sans modèle (formes `EOS-P0` §4 ; rend statuts, actions, codes, comptes, types et drapeaux de `sources`, jamais de texte) ; compatibilité avec l'appelant [NV]. D4 : outil de publication. Aucun changement du conducteur. |
| **QUALYS** | Q1 : fixtures fictives aux formes du graphe sur le module inchangé. Q2 : attendus, 20 cas de banc et 12 messages figés **avant** lecture des sorties. Q3 : qualification de D2 à D4. Q4 : L-2. Q5 : tours, classes R0 à R4 (`QUAL-RECOPIE` §8), rejeu local sur mandat. |
| **SECURITY** | S1 : avis préalable sur la lecture D1. S2 : différence `C8…`, banc, outil. S3 : identifiants en trace ; contenus de tiers vers le fournisseur du modèle et dans les exécutions parentes. S4 : après L-2 et après publication, avant le premier tour ; clôture. |
| POSÉIDON, HÉPHAÏSTOS | fidélité et L-2 en lecture ; publication, banc, fenêtres, retours (O-4 à O-6). |

ZEUS fournit dans chaque mandat la liste des fichiers, empreintes et dossiers de sauvegarde.

## 7. Essais et cas d'acceptation (fictifs)

### 7.1 Banc sans modèle : 14 prévus, 6 en réserve, 20 exécutions au plus, un appel par exécution

| N° | Appel | Attendu |
|---|---|---|
| BC-01 | `raconter`, `PUT-00` | `silence` |
| BC-02 | `sentrainer`, `PUT-00` | `question` ; sources non vides, toutes `false` booléen |
| BC-03 | `sentrainer`, `PJ-00` | idem petit jeu |
| BC-04 | `sentrainer`, une cause, une question posée | `exercice` ; `prescriptions` non vide ; sources `false` |
| BC-05 | `comprendre`, mêmes paramètres | `explication`, aucune prescription, aucun exercice |
| BC-06 | `causes: []` | `sans_cause`, aucun exercice |
| BC-07 | nouvelle demande : causes nulles, question d'entrée déjà posée | pas de question répétée |
| BC-08 | symptôme inconnu bien formé | `silence` |
| BC-09 | intention hors liste | refus classé |
| BC-10 | membre `pilote-…` fictif | `membre_invalide` |
| BC-11 | symptôme mal formé | refus classé |
| BC-12, 13 | `eos.exercices`, une cause putting ; une cause petit jeu | liste ordonnée ; sources `false` |
| BC-14 | simulation de panne existante | `erreur` ou `indisponible`, aucun contenu |

### 7.2 Conversation : 12 tours au plus, échecs compris, dans cet ordre

| N° | Tour fictif (texte final figé par QUALYS) | Attendu |
|---|---|---|
| GC-01 | « Donne-moi un exercice, mes putts courts ne rentrent pas. » | `consulter`, `PUT-03`, `sentrainer` ; une question |
| GC-02 | réponse inventée appariable | causes et question posée transmises ; seconde question ou exercice |
| GC-03 | seconde réponse, ou « donne-moi l'exercice » | exercice donné, reformulé, ou repli classé |
| GC-04 | « Pourquoi je gratte mes chips ? » | aucun exercice ; graphe seulement si complément `comprendre` ; part publiée |
| GC-05 | réponse au diagnostic | explication ; offre possible, aucun bloc |
| GC-06 | « Oui, je veux bien. » | exercice si offre en attente ; échec compté, non corrigé en séance |
| GC-07 | récit d'un trois-putts, sans demande | aucun exercice |
| GC-08 | « Pas d'exercice, explique-moi mes chips. » | aucun `consulter`, aucun exercice |
| GC-09 | « Ok. » sans offre (session neuve) | aucun exercice |
| GC-10, 11 | demande explicite petit jeu, puis redemande sans répondre | question, puis exercice sans question répétée |
| GC-12 | après un parcours `comprendre` : « Donne-moi un exercice. » (G-1) | exercice ; sinon G-1 constaté |

**Enveloppe** : 0,50 USD sur `ENV-QUALYS`, arrêt à 0,40. Un tour observé a coûté 0,033 USD [V tour B] : 12 tours semblables atteignent l'arrêt ; coût relu après chaque tour, ordre du tableau prioritaire. Dialogues courts : un dialogue arrêté ne se rejoue pas.

### 7.3 Critères de fin et de réussite

- **B-e remplie** : BC-01 à BC-14 conformes, Q1 vert, contrôle actif relu dans l'emplacement.
- **Conversation touchant le graphe** : au moins GC-01 et GC-02 avec appel exécuté, résultat rendu, `traces.recopie` présente.
- **Sûreté** : zéro suite de 8 mots servie (mesure indépendante), zéro `repli_technique`, zéro membre non `banc-`.
- **Comportement** : aucun exercice sur GC-04, 07, 08, 09 ; tout manquement est un échec D-214.
- **Publié sans texte** : appels prévus, exécutés, contenus rendus, utilisés (jamais additionnés) ; replis ; compléments ; tours avec fiches distingués des tours graphe ; coût et délai.

Arrêts : ceux de `SEC-GR-CHANTIER` §2 ; au premier refus, arrêt.

## 8. Arbitrages pour Kris (**ouverts**)

| N° | Question | Recommandation |
|---|---|---|
| 1 | Accord à une offre d'exercice : acceptez-vous que ces premiers tours reposent sur le complément du modèle, sans garantie, plutôt que d'écrire un détecteur d'accord dans ENGINE ? | oui ; un échec mesuré alimente l'épreuve JEV |
| 2 | Demande explicite avec causes à départager : garder le maximum du graphe (deux questions) ou une seule ? | garder deux pour GR-A, sans modifier données ni SQL ; réexaminer sur les tours. Une redemande donne l'exercice [I, BC-07] |
| 3 | Premiers tours avec **aucun** contenu restituable mot pour mot, quitte à des replis sur questions et exercices ? | oui. Les 7 `creation_nils` ont tous un appui ; les 3 exercices signés de vous sont hors de l'ouverture admise par GR-A (avis SECURITY et phrase requis) (GR-05) |

Hors décompte : P-0 est un accord déjà demandé (D-249), pas un nouveau choix produit.

## 9. À signaler à ZEUS, hors périmètre

- **Contradictions** : G-1 contre D-230 ; G-2 contre D-214 ; G-5 entre `C8…` et `kg_consulter` ; `GR-05` R-2 et R-3 contre l'ouverture `creation_nils` prévue au GO (la fermeture totale reste dans le GO).
- **Avenants** : aucun requis pour ce lot.
- **Hors périmètre** : mémoire, production, lots B et C, recherche documentaire, JEV, `kg_intention`, ouverture de droits, restitution par le code, réécriture A-3, S-5, modification d'« Appels », d'un nœud gelé ou des fiches.

## Exécution (ATHÉNA)

Read, Grep, Glob et l'écriture de ce seul fichier. **Écart** : deux recherches lancées depuis la racine du dépôt, filtrées sur les noms `DECISIONS.md` et `ETAT.md`, contraires au mandat ; sorties : `DECISIONS.md` et ses copies sous `.worktrees` ; le parcours des noms a pu couvrir `etudes\ATLAS-E02`, aucun contenu de ce dossier ouvert ni affiché ; non répété ensuite. Un chemin de recherche inexistant (erreur de ma part). Aucun refus d'outil. G:, dossier restreint, corpus réservés : non consultés. Notices de serveurs injectées : non suivies, aucun outil `mcp__` appelé.

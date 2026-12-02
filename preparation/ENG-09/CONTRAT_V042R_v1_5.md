# ENG-09 — Contrat du candidat v0.4.2-r, version 1.5 (delta) : appui EOS sur les formulations courantes (A-1), session fidèle (A-2), A-3, A-6, A-7, TC-29/30, règle de compte de Q-3, Q-7 selon D-134

- **Version** : v1.5, 02/12/2026. **Auteur** : ATHÉNA. **Mandant** : ZEUS, GO 3, D-134, D-136, D-137. **Statut** : proposé, non gelé.
- **Versions antérieures** : v1 à v1.4 restent en place et font foi pour tout ce qui n'est pas remplacé ici. Aucun contrat gelé modifié. Aucun nœud gelé modifié.
- **Lu** : `engine/conducteur/V04_2R/RAPPORT_ENG-09_ETAPE2.md` ; v1 à v1.4 ; `AVENANT_AV1_v1_3_projet.md` ; `src/comprehension_v04.js`, `src/selection_v04.js`, `src/aiguillage.js`, `src/noeuds/n_selection.js`, `n_aiguillage.js`, `n_preparer_redaction.js`, `n_validation.js` ; `tests/tests_etape2.js` (l. 95-204) ; CS v0.1.8 ; candidat `4ec00b87…` (extraits ciblés, « Sortie » et connexions) ; EX-1F l. 53, l. 120 ; `RETOUR_QUALYS_vers_developpement.md` ; `L2_ATHENA_avis.md` ; comparatif §16 ; `DECISIONS.md` D-114 à D-137 (extraits).
- **Non lu** : `qualification/banc_qr/` ; dossier restreint ; G:. Aucune commande, aucun test.
- **Notation** : [V] vérifié dans le fichier cité ; [D] déclaré ; [H] hypothèse ; [I] inconnu. « CS l. N » : nœud gelé « (base) ».

## 0. En bref

| Écart | Arbitrage d'ATHÉNA | Effet pour le joueur |
|---|---|---|
| A-1 | S-5 **remplace en place** la recherche libre fermée choisie par « (base) » | « Comment corriger mes putts ? » ouvre le diagnostic EOS, avec ou sans faute |
| A-2 | l'exercice retenu par RK-9 n'est **plus enregistré** comme servi | NILS ne croit plus avoir donné un exercice que le joueur n'a pas reçu |
| A-3 | la question EOS ouverte devient une source du fil | sa réponse est lue avec ce qu'il a dit juste avant |
| A-6 | aucun champ nouveau | aucun ; aucun texte de joueur collecté |
| A-7 | une demande de reformulation sans secteur nommé n'appelle pas EOS | « Explique autrement » obtient une reformulation, pas un nouveau diagnostic |
| TC-29, TC-30 | numéros **annulés** | aucun |
| Q-3 | levier + au plus un repère ou test qui le sert = **1 idée** | aucun (mesure) |
| Q-7 | liste de termes golfiques admis ; terme expliqué non compté | NILS peut parler golf normalement ; le jargon non expliqué reste un défaut |

Tout reste sous `comprehension_v04`. Drapeau éteint : aucun écart (V-0, I-1).

## 1. A-1 : l'appui EOS sur les formulations courantes (priorité)

### 1.1 Constat

- [V] CS l. 182-186 : un secteur ou un mot technique avec « comment », « pourquoi », « corriger », « conseil », « aide » choisit `eos.rechercher`. La condition 2 de S-5 (v1 §5.2) s'efface alors.
- [D] EX-1F l. 120 : en recette, la question libre est refusée (`recherche_libre_indisponible_en_recette`). L'appel n'apporte donc rien.
- **Défaut du contrat** (v1 §5.2, condition 2), non défaut d'implémentation : DEVOS l'a codée à la lettre.

### 1.2 Possible sans nœud gelé : oui, pour l'ouverture de l'appel

S-5 s'exécute dans le nœud non gelé « Comprendre et sélectionner », après « (base) ». ENG-06 S-4 y remplace déjà un appel [V `selection_v04.js` l. 98-115]. « Sortie » (gelé) apparie les résultats aux seuls appels `eos.consulter` de la liste du tour [V candidat l. 280, `appelsTour`] : la question ou l'exercice sera donc enregistré avec les bons paramètres, et R-8 suivra.

**Ce qui n'est pas garanti** : qu'EOS rende un contenu utile. Le contenu servi, l'action rendue sur chaque symptôme et la présence de `cc2.prescriptions` restent [I] (D-4, Q-21).

### 1.3 Règle (remplace la condition 2 et complète l'effet de la v1 §5.2)

- **Condition 2** : aucun appel `eos.consulter` ni `eos.exercices` dans `appels`. Un appel `eos.rechercher` dont la justification commence par `message : question technique` (CS l. 184, l. 186, S-4) **ne bloque pas** S-5.
- **Effet** : si toutes les conditions sont vraies et qu'un tel appel existe, S-5 le **remplace à la même position** par son `eos.consulter` (paramètres RK-4, justification `v04 : fil technique <secteur>`). Le plafond de 3 ne s'oppose pas à un remplacement. Sinon, S-5 ajoute, comme avant.
- **Invariant** : jamais de retrait sans remplacement. Si S-5 est bloquée, la liste de « (base) » (corrigée par ENG-06) reste intacte.
- Thème, sujet, registre, `lecture_code`, `refuses`, `ops_code` : inchangés (R-SEL-1). La compétence reste `eos`. Aucun code nouveau.
- RK-9 s'applique à l'appel remplaçant comme à tout appel S-5.
- Le complément demandé par le modèle est hors champ.

### 1.4 Deux abstentions (nouvelles conditions de S-5, ajout comme remplacement)

Le remplacement rendrait actives des lectures aujourd'hui sans conséquence. Ce sont des abstentions, pas des règles golfiques.

| Motif | Condition | Exemple |
|---|---|---|
| `mot_plein_jeu` | le message ne nomme aucun secteur (`secM = null`) et contient `slice`, `slices`, `slicer`, `hook`, `fade`, `draw`, `swing`, `push` ou `pull` (mots repris de CS l. 87 et de `RE_TRAJECTOIRE`) | fil putting, « comment corriger mon slice ? » |
| `green_seul` | secteur `putting` reconnu sans `putt`, `putts`, `putting` ni `putter`, et symptôme générique | « comment faire autour du green ? » |

Le fil n'est pas rompu par ces motifs. La liste est fermée et versionnée (`lexique_comprehension@2`).

### 1.5 Ce qui reste sans appui EOS (à dire tel quel)

| Cas | Pourquoi | Ce qu'il faudrait |
|---|---|---|
| Plainte sans demande (« je rate mes putts courts »), hors réponse courte dans un fil | condition 5 et RK-2 | un choix produit : **K15-1** (§8) |
| Question EOS déjà ouverte dans le secteur, non répondue | R-8 prime | rien dans v0.4.2-r |
| Exercice déjà servi pour le même symptôme, puis « pourquoi… ? » | condition 6 | une règle de relecture de l'exercice (v0.4.3) |
| Refus d'exercice ou de conseil en vigueur | refus du joueur | rien : voulu |
| Grand jeu | aucun contenu servi | fiches (F5), hors mission |
| Contenu absent ou vide côté EOS | [I] | GI |
| Besoin d'une recherche libre | fermée en recette | son ouverture est une autre décision. **Le remplacement devra être réexaminé avant** |

### 1.6 Risque à mesurer

Aujourd'hui, ces tours sont rédigés sans EOS et le bloc pousse à questionner. Avec le remplacement, une entrée par un **mot** de symptôme peut recevoir un exercice direct (RK-3 : RK-9 ne s'applique pas). QUALYS compare Q-5 (et B-1) sur les tours `remplacement`. Si Q-5 passe sous 80 % dans une passe, ou baisse par rapport à CAMP-QR-02R, ATHÉNA révise RK-9. Aucun seuil n'est relâché.

## 2. A-2 : RK-9 et la session (lève LC-3)

- **Règle** : quand `rk9.appliquee`, « v0.4 Validation et restitution » (non gelé) retire de `delta` l'opération `fait eos_exercice_<secteur>` produite par « Sortie » pour le résultat retenu : même secteur, même `parametres.symptome`, même identifiant d'exercice. **Au plus une** opération retirée. Si le complément a servi ce même exercice au modèle, rien n'est retiré. Aucune autre opération n'est touchée.
- [V] `delta` ne passe que par « Mémoire (delta et mesures) » avant ce nœud (connexions du candidat). [I] Qu'aucune écriture de ce fait n'ait lieu plus tôt : DEVOS le prouve (A-2.1). Si une fermeture `repondre` liée à ce fait apparaît, il s'arrête et le signale.
- Échec du retrait : `delta` rendu tel quel, `rk9.fait_retire: false`, comportement LC-3 inchangé.
- **RK-9, condition 5 élargie** : pas de retenue si une question du modèle du tour précédent est ouverte dans le même fil, **quelle que soit la longueur** du message.
- **RK-9, condition 6 ajoutée** : pas de retenue si le message demande un exercice (`RE_VEUT_EXERCICE`, CS l. 88).
- Raison : sans LC-3, ces deux conditions évitent une retenue répétée. **Limite LA-1** : si le modèle ne pose aucune question et que le joueur ne demande pas d'exercice, la retenue peut se répéter ; QUALYS la recense (Q-22).
- **Effet pour le joueur** : après une question, il peut recevoir l'exercice au tour suivant ; « donne-moi un exercice » dans un fil de putting en obtient un, si EOS en rend un.
- Ce retrait n'est couvert par aucune ligne de l'avenant (L-8 n'accorde qu'un ajout). Ligne à joindre avant gel (**L-8 bis**) : « Quand RK-9 retient un exercice, le nœud v0.4 retire de `delta` le seul fait `eos_exercice_<secteur>` correspondant. »

## 3. A-3, A-6, A-7, TC-29 et TC-30

**A-3, question EOS comme source du fil.** L-4 dit « question ouverte » : la question `eos_diagnostic` ouverte la plus récente en est une.
- S'applique si le message ne nomme aucun secteur, sans marqueur de rupture, clôture ni émotion sans demande, et si « (base) » a émis `repondre` pour cette question **ou** si le message est court.
- Écartée si le dernier segment de l'historique porte un secteur d'une autre famille.
- Ordre des sources : `message`, `fil_technique`, `question_eos` (nouveau), `question_ouverte`. Secteur : celui du segment s'il est de la même famille, sinon celui de la question.
- Effet : RK-4 a′, RK-6, RK-7 et `aiguillage@2` lisent ce fil. S-5 ne change pas.
- **Limite LA-2** : au tour d'après, sans fait `fil_technique` ni question du modèle, le fil reste absent (les questions de session ne sont pas datées [V rapport D-1]).

**A-6, question candidate pour EOS et GI.** La mention de la v1.2 §4.1 « tracée comme question candidate » est **remplacée** : aucun champ, aucun texte. QUALYS repère les tours `rk9.appliquee` avec question et `provenance.fond = savoir_modele`, en tire les questions des **seules campagnes synthétiques**, et les remet à GI. Rien n'est collecté chez un joueur.

**A-7, reformulation.** Nouvelle condition de S-5, motif `reformulation` : pas d'appel si `L.incomprehension` ou `L.synthese` **et** aucun secteur nommé dans le message. Un secteur nommé laisse S-5 jouer : CS compte « toujours pas » comme incompréhension, et « mes putts ne rentrent toujours pas, comment corriger ? » est une demande. Le fil n'est pas rompu. **Limite LA-3** : « j'y arrive toujours pas » sans secteur n'appelle rien ; le registre `reformulation` de « (base) » demeure.

**TC-29, TC-30.** Erreur de numérotation de ma v1.1 (C-8) : jamais définis. Numéros **annulés**, non réutilisés. Aucun test dû.

## 4. Trace `nils.v04.comprehension@4`

Champs de `@3`, plus : `s5.mode: 'ajout' | 'remplacement' | null` ; `s5.motif` admet `reformulation`, `mot_plein_jeu`, `green_seul` ; `lecture.fil.source` admet `question_eos` ; `rk9.fait_retire: bool`. Aucun texte, valeur ni identifiant. Libellé à porter dans L-4 avec A-4 (ZEUS, comme K13-1).

## 5. Règle de compte de Q-3 (à figer avant toute annotation de la réserve)

**Idée** : un levier proposé au joueur (une cause avec sa correction, ou un conseil autonome).

1. Toute réponse compte **au moins 1** (question seule ou simple échange compris).
2. Un levier, sa justification et **au plus un** repère, test ou exercice **qui sert ce même levier** = **1** (bloc, règle 4).
3. **+1** pour chacun : second repère, test ou exercice ; repère ou exercice visant un autre point ; seconde branche « si… sinon… » portant une autre correction ; autre conseil indépendant, même bref.
4. **+0** : reprise de ce que le joueur a dit, encouragement, question finale unique.
5. En cas de doute sur « le même levier », compter **+1**.

- **Décision** : moyenne par tour sur toute la population annotée (trois passes, sans exclusion), cible **≤ 1,3** inchangée. Publiés aussi : réserve seule, part publique, chaque passe, tours à 2 ou plus.
- **Convention B** (levier + exercice = 2) : publiée à côté, non décisive. Si elle dépasse 1,3, le dire en clair.
- **Honnêteté** : je fixe cette règle en connaissant les résultats publics (A 1,06 ; B 1,29 : tous deux sous la cible [D comparatif §16.4]). Je retiens A parce que le texte du bloc, accordé avant la mesure (K3-2), autorise ce repère. La base 2,4 de v0.4.1 vient d'un autre compte : le dire.
- QUALYS fige la règle (empreinte) avant d'ouvrir les réponses réservées ; seconde annotation de 20 %, accord exact publié.

## 6. Q-7 selon D-134 (E-1, E-2)

**Q-7 (remplace la v1 §10)** : part des réponses sans terme du lexique de jargon qui soit **à la fois non admis et non expliqué** ; cible ≥ 90 %.

- **E-1, expliqué** : le terme reçoit un équivalent en mots simples dans la même réponse, ou dans une réponse précédente de NILS de la même conversation. Une explication qui emploie un autre jargon non expliqué ne compte pas. L'outil compte les occurrences ; l'annotation de QUALYS retire les termes expliqués, avec la phrase citée.
- **E-2, liste des termes golfiques admis** :
  - *principe* : terme golfique usuel, acceptable même pour un débutant (D-134) ; NILS peut l'expliquer au besoin ;
  - *contenu initial* : **« à l'impact »** seul. Rien d'autre n'est admis par ce contrat ; « chemin du club » reste au lexique ;
  - *qui la tient* : **Kris** décide chaque entrée (décision datée) ; **QUALYS** tient le fichier versionné (terme, motif, décision, date) et peut proposer des candidats ; ni ATHÉNA ni DEVOS n'ajoutent un terme ;
  - *quand elle est figée* : avec son empreinte, **avant le GO de CAMP-QR-02R**, puis avant chaque passe. Aucun ajout une fois une réponse de la passe lue : il attend la version suivante. La liste en vigueur s'applique à toutes les séries comparées.
- **Publication** : trois chiffres (lexique figé ; après liste admise ; après explications). Le troisième fait foi. Ancien lexique et anciennes sorties non réécrits.
- La technicité adaptée à l'expérience du joueur (D-134) relève d'une capacité future : **hors v0.4.2-r**, rien à coder.

## 7. Actions, tests, critères

### 7.1 DEVOS (branche `eng/v042r-e2`, effort [H] 1,25 j)

| Id | Action |
|---|---|
| A-1.1 | Condition 2 et remplacement en place (§1.3) ; abstentions (§1.4) ; `lexique_comprehension@2` |
| A-1.2 | Prouver, lignes à l'appui, que « Appels (initial) » exécute la liste remplacée et que les recalculs (`n_preparer_redaction`, `n_validation`, `n_aiguillage`, debrief) la voient |
| A-2.1 | Prouver le chemin de `delta` ; retrait (§2) dans « v0.4 Validation » ; conditions 5 et 6 de RK-9 |
| A-3.1, A-7.1 | Source `question_eos` ; motif `reformulation` ; trace `@4` |
| Z | Déclarer tout attendu modifié (au moins « S-5 et la base », « LC-3 », la version de trace) ; nouveau candidat, manifeste, notice, profil de reproduction (commit séparé), lignes E15 recalculées |

### 7.2 Tests hors ligne (fixtures synthétiques)

| N° | Cas | Attendu |
|---|---|---|
| TC-47 | « comment corriger mes putts » | un seul appel EOS : `eos.consulter` `PUT-00`, à la place de la recherche ; `mode: remplacement` ; reste de la sortie inchangé |
| TC-48 | « corrriger » contre « corriger », avec et sans appel `data` | listes `appels` identiques |
| TC-49 | « pourquoi je gratte mes chips » | `eos.consulter` `PJ-17` |
| TC-50 | Fil putting : « comment corriger le contact ? » ; « comment corriger mon slice ? » ; « j'aimerais arrêter mon slice » | remplacement ; recherche conservée, `mot_plein_jeu` ; aucun appel |
| TC-51 | « comment faire autour du green ? » | recherche conservée, `green_seul` |
| TC-52 | « comment corriger mon driver » ; refus d'exercice ; question EOS ouverte ; exercice déjà servi | liste de « (base) » intacte, motif propre à chaque cas |
| TC-53 | Recherche issue de S-4 | remplacée ; la question de l'autre secteur reste ouverte |
| TC-54 | Trois appels dont la recherche | remplacée ; toujours trois |
| TC-55 | Fil putting : « explique autrement » ; « résume » ; « mes putts ne rentrent toujours pas, comment corriger ? » | `reformulation` ; `reformulation` ; S-5 appliquée |
| TC-56 | RK-9 avec « Sortie » gelé exécuté | aucun `eos_exercice_putting` dans le `delta` final ; `fait_retire: true` ; S-5 non bloquée au tour suivant |
| TC-57 | Retrait : complément servant le même exercice ; `comprehension_v04` éteint ; autres opérations | fait conservé ; `delta` identique ; autres opérations intactes |
| TC-58 | Fil putting : « donne-moi un exercice » ; réponse de plus de 12 mots à la question du modèle | RK-9 non appliquée |
| TC-59 | Question EOS ouverte, aucun fait, réponse courte ; la même avec segment d'une autre famille | fil `question_eos`, messages précédents lus ; pas de fil de cette source |

Non-régression : V-0, tests des étapes 1 et 2 verts hors attendus déclarés.

### 7.3 QUALYS

- Mutations : sans remplacement (TC-47), sans retrait (TC-56), sans `green_seul` (TC-51), sans `reformulation` (TC-55) : chacune doit échouer.
- **Q-9 précisé** : seul `eos.consulter` compte ; une recherche libre refusée ne compte pas. Publier à part la part des tours avec contenu utile (`couverture_eos`).
- Q-5 par `s5.mode` (§1.6) ; Q-11 ; Q-22 : LC-3 levée, LA-1 recensée ; part des tours putting et petit jeu en `sans_demande` (éclaire K15-1).
- Figer la règle de Q-3 (§5) et la liste admise (§6) aux échéances dites. La règle vaut aussi pour la réserve du candidat d'étape 1.

### 7.4 SECURITY

1. Plus de tours appellent `eos.consulter` (lecture ; sans modèle ni embedding [D ENG-07]) ; paramètres fermés ; le texte libre du joueur n'est plus envoyé à la recherche sur les tours remplacés.
2. **Retrait** par un nœud v0.4 d'une opération de session produite par un nœud gelé (§2, L-8 bis).
3. Script de reproduction : contrôler le commit **final** après v1.5 ; `f832c6e` et les lignes E15 du rapport §7 seront périmés par le nouveau candidat.
4. A-6 : aucune collecte.

## 8. Décisions

| Id | Point | Décideur |
|---|---|---|
| — | A-1, A-2, A-3, A-6, A-7, TC-29/30, Q-3, E-1 : arbitrés ici. Aucun n'ouvre de code ni de compétence | ZEUS : retenir pour le développement |
| Z-1 | Lire L-4 comme incluant le remplacement du §1.3 (même précédent que K3-5-a) ; inscrire ce remplacement, L-8 bis et `comprehension@4` à l'avenant avant gel | ZEUS ; Kris au gel |
| **K15-1** (**ouvert, Kris**, non bloquant) | Quand le joueur **raconte** un problème de putting ou de petit jeu sans rien demander (« je rate mes putts courts »), NILS doit-il déjà consulter EOS ? **Oui** : diagnostic plus tôt, mais question ou exercice possibles quand il voulait seulement raconter, et un appel de plus. **Non** : NILS répond seul et consulte dès qu'il demande de l'aide ou répond à une question. **Recommandation : non pour v0.4.2-r**, décider après la mesure `sans_demande`. **Défaut sans réponse : non** | Kris |
| — | E-2 : D-134 suffit pour le principe et « à l'impact ». Kris n'est resollicité que pour une nouvelle entrée | Kris, au cas par cas |

Dépendances : fusion seulement après CAMP-QR-02R sur le candidat d'étape 1 (D-137) ; ce contrat ne le modifie pas. Hors v1.5 : A-4 (ZEUS, Kris), A-5 (QUALYS), D-4 (au rejeu).

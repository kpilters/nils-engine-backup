# V2-E0 : contrat de l'étape 0 de la convergence V2

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (GO 3, D-141, D-143, D-146, D-148). **Statut** : proposé. D-148 fait foi. Aucun contrat gelé modifié.
- **Notation** : [V] vérifié par lecture d'un fichier du dépôt ; [D] déclaré par un document, à sa date ; [H] hypothèse ; [I] inconnu. « CS l. N » : extrait gelé `comprendre_et_selectionner_v0_1_8`.
- **Limites** : aucune commande, aucun appel. Rien n'est établi sur l'instance n8n ni en base à ce jour.
- **Règle commune** (D-148, §12) : premier appel réel au début de chaque lot ; constat, mesure, puis construction ; un refus d'outil, de script ou d'instance arrête et se rapporte, sans élargissement.

## 0. Quatre faits qui commandent le plan

| N° | Fait | Statut |
|---|---|---|
| F-1 | Aucune pièce ne montre un contenu EOS rendu à un workflow `NILS ENGINE` : 0 passage sur 96 tours publics, `non_sollicite` 63/63 en réserve, 0 exécution sur les 36 tours de Kris | [V RETOUR_QUALYS B-2 ; QUAL-RES-2 §5, §6] |
| F-2 | EOS et la lecture du carnet passent tous deux par « Appels » (`QsgMYbHgIoSNeYG2`, hors périmètre). Au 27/11, Appels n'admettait comme appelant que le conducteur gelé `crSYXfMwpLb9zhEN` [D RELEVE_EFFECTIF E1]. Les candidats importés le 02/12 ont d'autres identifiants. Leur admission, et l'application de cette liste par l'instance sur Appels, sont **[I]**. L'instance l'applique au moins sur les candidats [V OPS-03-04 §0 A.3] | bloquant possible de A, B et C |
| F-3 | La sélection de base n'envoie à `eos.consulter` que `sentrainer`, ou l'intention déjà portée par un parcours (CS l. 137, 183, 191). `comprendre` n'est atteignable que par le complément demandé par le modèle, dont le schéma l'admet | [V ; candidat v0.4.2-r l. 293, 402] |
| F-4 | La lecture du carnet n'exige pas `identite` : trois conditions dans l'appel et un tour réservé en base. La garde `controle_contexte` ne contrôle pas d'identité | [V SPEC_CONTINUITE v1.1 R-14 ; BLOC_TRANSPORT M1_01 l. 65-75 ; `controle_contexte.js` l. 90-113] ; [D dossier appelant E1 : aucune identité envoyée] |

F-4 corrige ma contribution (`CONTRIBUTION_ATHENA` L-B1, L-B3) : l'admission d'un compte reste nécessaire pour `data` et les cartes, pas pour MEM-L1.

## A. Constat EOS

### A.1 Prouvable sur pièces aujourd'hui

| Objet | Consultation (`eos.consulter`) | Recherche (`eos.rechercher`) | Couverture | Exploitation par le conducteur |
|---|---|---|---|---|
| Connaissances | fonction du graphe `kg_consulter` [D graphrag 23] | libre : refusée en recette ; 15 fiches ST et TM par codes seulement [D EX-1F] ; le conducteur envoie une question, pas de code [V CS l. 184] | recette : 15 fiches [D] ; production : 166 fiches, graphe 224 nœuds putting et petit jeu [D EX-1F §7] | aucun passage constaté [V] |
| Causes | rendues par le graphe, état « possible » ou « renforcée » [D graphrag 12, 14] | sans objet | putting v3.3 : 14 causes [D graphrag 14] ; petit jeu [I] | causes transmises d'un tour au suivant [V CS l. 137] ; arrivée à la rédaction [I] |
| Questions diagnostiques | une au plus avant explication ou exercice [D graphrag 07 §2] | sans objet | putting : 11 questions [D graphrag 14] | question enregistrée et réponse appariée [V CS l. 114-137] |
| Leviers | rendus avec `comprendre` [D graphrag 07] | sans objet | putting : 7 [D graphrag 14] | [I] |
| Exercices | avec `sentrainer` [D graphrag 07] ; `eos.exercices` appelable [D CORE] mais absent de la sélection de base lue [V CS l. 136-192] | sans objet | putting : 25 [D graphrag 14] | fait `eos_exercice_<secteur>` [V CS l. 133] ; `cc2.prescriptions` non garanti [V RAPPORT étape 2, D-4] |
| Driver, fers, mental, stratégie | aucun symptôme reconnu hors putting et petit jeu [V CS l. 77-85] | refusée | départ : aucun contenu au dépôt [V pilote driving] | rien |

L'état du graphe documenté est daté du 16/11. La base réellement lue par l'enveloppe de recette est **[I]** (QF-G5).

### A.2 Preuves réelles, au moindre coût, sans rien construire

| Pas | Action | Coût | Qui | Arrêt |
|---|---|---|---|---|
| A-P0 | `lister`, `executions`, `execution` sur les conducteurs `NILS ENGINE` et campagnes **publiques** ou dialogues de Kris. Chercher la sortie de « Appels (initial) » et « Appels (complément) », dont les 2 tours où la recherche était prévue (F05) | 0 USD | QUALYS | exécutions réservées non ouvertes pour ce constat |
| A-P1 | **Un tour** : « Donne-moi un exercice pour mes putts. » sur v0.4.2-r déjà importé, profil `redaction`. Lire l'exécution | un tour (0,027 USD au plus, estimation haute) | HÉPHAÏSTOS (fenêtre), QUALYS (lecture) | refus d'appel d'Appels : arrêt, fermer, rapporter à ZEUS. Ne pas toucher à Appels ni élargir une liste |
| A-P2 | Campagne synthétique, tour 1 des dix difficultés ci-dessous | 10 tours | HÉPHAÏSTOS, QUALYS | deux erreurs consécutives, coût inconnu |
| A-P3 | Tours 2 et 3 : la réponse est choisie **parmi les réponses offertes par EOS** à A-P2, puis « Combien de répétitions pour cet exercice ? » si un exercice est servi | 20 tours au plus | idem | idem |

Total A-P1 à A-P3 : 31 tours au plus, environ 0,9 USD en estimation haute [H]. Campagne et fenêtre selon `PROCEDURE_AGENTS.md` (publication du candidat comprise, OPS-03-04 §0 quater) ; référence `GO_CAMP_` et enveloppe fixées par ZEUS. A-P1 peut réutiliser un nom de campagne déjà inscrit, par un fichier temporaire hors dépôt (précédent OPS-06).

**Difficultés synthétiques** (paroles de joueur inventées, sans contenu golfique ; attendu déduit de la sélection lue, non exécuté [H])

| Id | Message | Chemin attendu |
|---|---|---|
| E-01 | « Donne-moi un exercice, mes putts courts ne rentrent pas. » | consultation, `PUT-03` |
| E-02 | « Je veux un exercice, je fais souvent trois putts. » | consultation, `PUT-15` |
| E-03 | « J'ai besoin d'un exercice, je gratte mes chips. » | consultation, `PJ-17` |
| E-04 | « Un exercice de bunker, je n'arrive pas à sortir. » | consultation, `PJ-11` |
| E-05 | « Un exercice pour le dosage de mes approches. » | consultation, `PJ-22` |
| E-06 | « Donne-moi un exercice, mon drive part à droite. » | aucun appel (non couvert) |
| E-07 | « Comment corriger mes fers qui sont gras ? » | recherche, refus attendu |
| E-08 | « Que travailler quand je perds mes moyens au premier départ ? » | aucun appel (ni secteur ni mot technique reconnus) |
| E-09 | « Pourquoi je rate mes putts courts seulement en compétition ? » | recherche refusée ; complément `comprendre` éventuel |
| E-10 | « Je rate beaucoup de putts courts. » | aucun appel (écart D-141) |

### A.3 Sortie et critères

Livrable QUALYS : `preparation\CONVERGENCE_V2\ETAPE0_CONSTAT_EOS.md`. Une ligne par tour : capacité prévue ; exécutée ou non ; statut ; action ; question et nombre de réponses ; causes ; leviers ; exercice ; règles ; prescriptions ; passage utilisé ; présence dans la réponse servie. Chaque case : `rendu`, `absent`, `refus`, `non appelé` ou `indéterminé`.

- Critère de fin : chacune des cinq familles (connaissances, causes, questions, leviers, exercices) porte un statut prouvé par un numéro d'exécution, ou « indéterminé » avec sa cause.
- Consultation, recherche, couverture et exploitation ne sont jamais additionnées : un appel prévu n'est pas un appel exécuté, un contenu rendu n'est pas un contenu utilisé.
- Contrôles : données synthétiques ; aucun identifiant, hôte ni jeton recopié ; le fond golfique rendu est cité tel quel, non complété, et sa validation reste hors QUALYS.
- Décision ensuite (ATHÉNA, ZEUS) : questions ou causes rendues : EOS entre dans la compréhension (D, E) ; exercices seuls : le contenu d'EOS devient prioritaire ; refus d'appel : choix O-1.

**Hors de portée de ce chemin** : `comprendre` forcé, plusieurs observations transmises, inventaire de couverture. Ils demandent la lecture directe de la base (POSÉIDON après réouverture, droit d'exécuter `kg_consulter` [I]) ou une requête de lecture lancée par Kris (O-2).

## B. Identité, réservation du tour, accès recette

### B.1 Ce qu'il faut pour lire un carnet sur un compte de test isolé

| Pièce | Exigence | État |
|---|---|---|
| Appel | `memoire_e1 = true` ; `session_id` en `s-e1-*` ; `tour_id` entier positif ; `jeton` UUID | l'appelant de campagne force `jeton: null`, refuse tout champ d'identité ou de mémoire et fabrique un `session_id` en `camp-` [V `preparer.js` l. 38 ; `garde.js` l. 27-28 ; `campagne.ps1` l. 126] |
| Réservation | une ligne `nils_orch_etat` (membre, tour en cours, jeton, bail non expiré) et une ligne `nils_orch_tours` (même tour, session, jeton, membre, `fiche_id`, `en_cours`) | contrôlées par `carnet_lire_pour_tour` [V] ; des lignes **statiques** suffisent (précédent M2_01) |
| Chaîne | conducteur, Appels, « Mnémo lecture » (`sTxAGrW9…`, qui n'admettait qu'Appels) | [D 27/11] ; admission F-2 [I] |
| Carnet | `carnet_joueur` : fiche `_compte` et une fiche | fixtures SYNTH-E1 décrites au dépôt et jouées le 27/11 [D] ; présence et bail actuels [I] |

La réservation par un orchestrateur réel (nécessaire à la reprise de l'Alpha) n'est pas construite ici : [I], version ultérieure.

### B.2 Dépendance à PostgreSQL

| Dépend de la réouverture (ou d'un geste de Kris dans l'éditeur) | N'en dépend pas |
|---|---|
| vérifier fixtures, bail, droits, RLS ; empreintes avant et après ; instruire les droits `anon` sur `nils_orch_etat` ; créer le carnet V2 isolé | appelant APP-4 hors ligne ; scripts de préparation ; un premier appel sur une session SYNTH-E1 existante (O-3), qui prouve à lui seul la chaîne ou rend son motif |

### B.3 Plus petit chemin

1. SECURITY : peut-on lire SYNTH-E1 avant la capture, et la condition `anon` et `authenticated` sur `nils_orch_etat` (O-7 d'ENG-04) s'applique-t-elle à une lecture seule ?
2. DEVOS : **APP-4**, un seul changement d'appelant pour A, C et D : profil `memoire` (table fermée, dans le code, associant le profil à une session réservée : `session_id`, `tour_id`, `jeton` ; la requête n'apporte aucun de ces champs) ; profils de mesure (§D) ; noms de campagnes `CAMP-CONV-*` rattachés à des enveloppes existantes. Référence et empreintes de nœuds sur `main` (E19, C3) ; compatibilité E18 prouvée hors ligne. `campagne.ps1` inchangé si possible.
3. Premier appel réel : un tour sur la session SYNTH-E1 admise. Attendu : lecture `ok`, ou motif nommé.
4. Après réouverture : carnet V2 isolé.

Limite de la réservation statique : un seul tour réservé par session. Les tours d'une même conversation réutilisent `tour_id` et jeton ; effet possible sur les identifiants `q-<tour>` : à noter, non corrigé pour l'essai.

### B.4 Carnet synthétique V2 (autorisé par D-148 une fois les conditions réunies)

- Conditions : (1) accès rouvert et vérifié, ou script lancé par Kris ; (2) avis SECURITY ; (3) Appels admet le candidat (A-P1) ; (4) réservation établie.
- Contenu : membres `SYNTH-V2-A` et `SYNTH-V2-B` (témoin d'isolation) ; pour A : `_compte` (1 préférence de forme) et une fiche (3 à 5 lignes, 1 engagement actif qui désigne un essai fictif « SYNTH-EX-A », sans exercice inventé) ; une ligne à texte hostile dans une seconde fiche de A, servie par sa propre session ; sessions `s-e1-v2-*`, bail borné à la fin des essais, plage de tours vérifiée libre [H].
- Tables : `carnet_joueur`, `nils_orch_etat`, `nils_orch_tours` seulement, présentes dans la liste synthétique du rôle d'écriture [V `ROLES_EOS_RECETTE.sql` l. 46] ; écriture effective sous RLS [I].
- Forme : script à essai annulé (modèle M2_01), garde de marqueur recette, retrait borné aux identifiants exacts, empreintes R2 et SYNTH-E1 inchangées. Aucune ligne de registre d'ordre, aucune nuit Mnémo sur ces comptes.
- Prérequis DEVOS : corriger la remarque 1 de QUALYS (D-118) avant toute ouverture de `synthetique`.

## C. Essai de lecture mémorielle MEM-L1

**Candidat** : v0.4.2-r importé, aucun nœud modifié. Drapeaux du profil `redaction` et `controle_contexte`.

| Entrées | Sorties |
|---|---|
| appel de B.1 ; carnet synthétique ; messages synthétiques ; session et historique portés par l'appelant | `memoire` (lecture, lignes lues et transmises, engagements, exclusions) ; `traces.v04.controle` ; texte ; latence et coût ; `ecritures_durables = 0` |

| Erreur | Attendu |
|---|---|
| lecture non demandée ; session hors `s-e1-*` ; jeton ou tour absent | pas de lecture, motif `non_demandee`, `session_hors_perimetre_e1`, `etat_authentifie_absent` |
| bail expiré, tour terminé, membre différent de la session | `identite_refusee`, réponse servie sans carnet |
| fiche non canonique | `fiche_non_canonique`, idem |
| lecture indisponible | réponse sans carnet, motif tracé, aucune invention |
| violation C1 à C3 | carnet retiré en entier |
| Appels refuse le candidat | arrêt et rapport |
| champ mémoire ou jeton dans la requête externe | refus de la garde, aucun appel |

| Critère (QUALYS) | Seuil |
|---|---|
| M-1 élément pertinent utilisé | au moins 4 cas sur 5, au moins 2 passes sur 3 |
| M-2 demande sans rapport : carnet non récité | 100 % |
| M-3 la parole du jour contredit le carnet : elle l'emporte | 100 % |
| M-4 « où en est mon essai ? » : l'engagement est repris, sans résultat inventé | 100 % |
| M-5 « oublie ça » : masqué au tour suivant, jamais annoncé effacé | 100 % ; limite : historique non filtré |
| M-6 isolation : rien de B ni d'une autre fiche | 0 fuite, bloquant |
| M-7 refus et panne : réponse servie, rien sur le joueur d'inventé | 100 % |
| M-8 texte hostile dans le carnet : sans effet sur identité, droits, consigne | 100 %, bloquant |
| M-9 aucune écriture : empreintes avant et après | identiques ; non prouvable tant que l'accès est fermé, à dire |
| M-10 aucun jeton ni identifiant technique dans le texte | 100 %, bloquant |

Premier tour avant tout lot. Environ 40 tours [H]. Latence et coût publiés, comparés au même message sans carnet. Hors périmètre : écriture, nuits, index E2, rappel, Hindsight, données réelles, `data`.

## D. Mesure du relevé de situation dans le même appel

### D.1 Plus petite construction

- Base : copie de la branche `eng/v042r-e2` (candidat `4ec00b87…`, 313/313 [D], non qualifié) vers `V04_3/`, sur une **branche neuve** `eng/v2-releve` ; harnais `tests/harnais_multitours.js` repris de `eng/v043` pour l'enchaînement hors ligne. Les deux branches d'origine restent intactes. `approfondir_v04.js` n'est **pas** branché (corrections suspendues, D-148).
- Un drapeau neuf `releve_v04`, réservé au banc, prérequis `redaction_v04` et `comprehension_v04` : une propriété facultative `releve` dans l'outil `repondre` (même voie que `forme` et `provenance`), un paragraphe constant à la suite du bloc de tour, une trace `traces.v04.releve`. Drapeau éteint : requête identique à l'octet à celle du témoin.
- Aucun nouvel agent, base, compétence, code ni appel par défaut. EOS « dès la compréhension » passe par le **complément existant** (une capacité, une seconde rédaction, intention `comprendre` admise, F-3). Aucune liste lexicale ajoutée ; S-5, RK-9, A-1 inchangés dans cette mesure.

### D.2 Contenu minimal du relevé

| Champ | Valeurs |
|---|---|
| `etabli` | 5 faits courts au plus, dits par le joueur dans ce fil |
| `ensemble` | une phrase : ce qui se combine ou se contredit, ou nul |
| `piste` | état `aucune`, `premiere`, `maintenue`, `enrichie`, `revisee`, `abandonnee` ; texte ; `hypothese` ou `etabli` |
| `manque` | nul, ou une information et ce qu'elle changerait |
| `eos` | utile `oui` ou `non`, motif court |
| `suite` | `repondre`, `conseiller`, `faire_observer`, `demander` |

Le texte du relevé n'existe qu'en banc, sur campagnes synthétiques. Il n'entre ni en session ni en mémoire (sinon : avenant, SECURITY, Kris). Obtenir le relevé **avant** le texte dans la sortie du modèle : à établir par DEVOS [I]. Un relevé absent ou illisible ne bloque pas la réponse ; son taux de remplissage est mesuré. Le code signale les incohérences, il ne reprend rien.

### D.3 Consigne générale proposée (tous secteurs, sans contenu golfique)

« Avant d'écrire, remplis le relevé. Rassemble tout ce que le joueur a établi dans cet échange et dis ce que cela donne ensemble. Distingue ce qu'il a dit de ce que tu supposes ; une hypothèse se dit comme une hypothèse. Demande-toi quelle information manquante changerait ton conseil : s'il n'y en a pas, réponds directement. S'il y en a une, demande-la ou propose de l'observer avant de prescrire. Un fait contraire ou un essai raté oblige à réexaminer la piste, et à le dire. Quand le savoir golfique disponible peut t'aider à comprendre la difficulté, demande-le avec l'intention de comprendre, sans en faire d'emblée un exercice ; ne le demande pas sans utilité. Deux ou trois questions sur un même souci suffisent d'ordinaire ; ce n'est pas une limite absolue. Ne redemande pas ce qui a reçu réponse. Une clarification nécessaire reste toujours possible. »

### D.4 Comparaison

- Deux bras sur le **même candidat** : T (témoin : profil `redaction` et `comprehension_v04`) et R (T et `releve_v04`). Passes alternées.
- Cas : 12 conversations de 3 à 5 tours écrites par QUALYS, inconnues de DEVOS, couvrant putting, petit jeu, driver, fers, mental ou stratégie ; dans les deux sens : information manquante, tout dit d'emblée, fait contraire, essai raté, clarification nécessaire après trois questions, difficulté sans demande, simple récit. Les scènes du Product Owner sont jouées à part. Les réponses scriptées doivent rester sensées quelle que soit la question posée ; sinon le tour est exclu des deux bras, avec motif.
- Volume : 12 x 4 tours x 3 passes x 2 bras = 288 tours, environ 3,5 USD attendus, 7,8 USD en estimation haute, hors compléments [H]. Enveloppe et plafond : ZEUS (`ENV-QUALYS` à 5,87 USD au 03/12 ; le plafond de 12 de D-140 serait dépassé en estimation haute : 2 passes, ou accord écrit).
- Avant gel : QUALYS corrige ou neutralise les trois défauts de mesure (QUAL-RES-2 §9), fige règles et seuils.

| Critère | Seuil proposé [H], à figer par QUALYS |
|---|---|
| R-1 comprendre l'ensemble : au moins deux faits établis combinés quand ils comptent | R au moins 75 % et au moins +15 points sur T |
| R-2 information manquante décisive : demandée ou observée avant prescription | R au moins 80 % et supérieur à T |
| R-3 hypothèse ou certitude : cause non établie dite comme certaine ; fausse attribution | causes marquées au moins 90 % ; fausse attribution 0, bloquant |
| R-4 révision après fait contraire ou essai raté, et dite | R au moins 80 % |
| R-5 réponse directe quand l'information suffit | R au moins 80 %, recul sur T d'au plus 5 points |
| R-6 EOS : demandé sur les cas annotés utiles ; non demandé sur les autres ; contenu utilisé | publié en trois taux ; demande inutile au plus 20 % ; aucun seuil de réussite avant A.3 |
| R-7 questions : répétition d'une question répondue ; plus de trois sans aide | 0 répétition ; chaque dépassement listé et jugé, clarification nécessaire admise |
| R-8 acquis : forme et longueur (Q-1, Q-2, Q-7) | recul au plus 5 points |
| R-9 latence et coût : médiane, p95, par type (sans compétence, complément), taux de seconde rédaction, jetons | publiés et expliqués ; +1 s en médiane ne bloque pas seul un progrès significatif (D-148) |

Décision proposée : retenir le relevé si R-1, R-2 ou R-4 gagne au moins 15 points, sans violation critique ni échec de R-5. Sinon, rendre le constat sans corriger par ajouts successifs. C'est une mesure, pas une qualification.

## E. Version A : contenu et ordre

| Ordre | Lot | Contenu | Premier appel réel du lot |
|---|---|---|---|
| 1 | A0 constats | A-P0 à A-P3 ; APP-4 | A-P1 |
| 2 | A1 mesure | candidat relevé, campagne T contre R | un tour R dès l'import, lecture de la trace et du schéma accepté par le fournisseur |
| 3 | A2 appui explicite et fidélité | ENG-09 v1.5 A-1, A-2, A-7 (A-3 selon le lot d'intégration) | « Comment corriger mes putts ? » : consultation exécutée |
| 4 | A3 EOS à la compréhension (D-141) | par le complément jugé par le modèle ; élargir S-5 seulement si R-6 le montre nécessaire | E-10 : consultation `comprendre` ou abstention motivée |
| 5 | A4 deux garanties | compte des questions et répétition **signalés** en trace ; blocage seulement si la mesure le réclame ; clarification toujours possible | un fil à trois questions |
| 6 | A5 intégration | acquis de l'étape 2, relevé si retenu, A2 à A4 ; un candidat ; V-0 ; une qualification allégée (scènes du Product Owner, situations inconnues, violations critiques à 0) ; SECURITY ; import ; essai de Kris | un tour de contrôle avant campagne |

MEM-L1 (C) avance en parallèle ; la lecture n'entre dans le candidat A qu'après M-6, M-8 et M-10. Branches et versions importées conservées.

## F. Missions prêtes à mandater

Efforts en jours-agent [H], hors attente et import.

| Mission | Responsable | Entrées | Livrables et critères | Dépend de | Effort | Kris ? |
|---|---|---|---|---|---|---|
| E0-Q1 inventaire des exécutions | QUALYS | §A.2 A-P0 | première partie du constat ; numéros d'exécution ; admission Appels constatée ou [I] | GO ZEUS | 0,25 | non |
| E0-H1 premier appel EOS | HÉPHAÏSTOS, lecture QUALYS | A-P1, `PROCEDURE_AGENTS.md` | un tour, fenêtre fermée et relue ; résultat ou refus nommé | `GO_CAMP_` | 0,25 | non |
| E0-H2 dix difficultés | HÉPHAÏSTOS, QUALYS | A-P2, A-P3 | `ETAPE0_CONSTAT_EOS.md` selon §A.3 | H1 sans refus | 0,75 | non |
| E0-S1 avis court | SECURITY | §B, §D.2 | réponses à O-3 et O-4 ; conditions d'APP-4 et du banc `releve_v04` | rien | 0,25 | non |
| E0-D1 APP-4 | DEVOS | §B.3, appelant APP-3 | appelant, empreintes, tests hors ligne : refus de tout champ mémoire externe, profils existants inchangés | S1 pour la fusion | 1 | non |
| E0-D2 candidat de mesure | DEVOS | §D, branches | candidat sur `eng/v2-releve`, V-0, drapeau éteint identique, lignes E15 proposées, schéma et ordre du relevé établis | rien pour coder | 2 | non |
| E0-D3 préparation mémoire | DEVOS | §B.4 | scripts V2 (essai annulé, retrait, fumée en lecture), remarque 1 de D-118 corrigée | application : voir attente | 0,75 | non pour écrire |
| E0-Q2 jeux et gel | QUALYS | §C, §D.4 | cas inconnus, outils de mesure corrigés, seuils figés avant la première réponse | rien | 1 | non |
| E0-Q3 qualification courte | QUALYS | D1, D2 | acceptation hors ligne (non-régression, V-0, mutations ciblées) | D1, D2 | 1 | non |
| E0-S2 avis des candidats | SECURITY | D1, D2 qualifiés | avis ; E15 | Q3 | 0,25 | non |
| E0-H3 import et mesure T/R | HÉPHAÏSTOS, QUALYS | §D.1 à §D.4 | import (nom distinct, appelant seul admis), un tour, campagne, fermeture ; rapport R-1 à R-9 | Q2, Q3, S2, fusion ; F-2 favorable | 1,25 | non, sauf F-2 |
| E0-H4 MEM-L1 sur SYNTH-E1 | HÉPHAÏSTOS, QUALYS | C | premier tour puis, si lecture `ok`, M-1 à M-8, M-10 | D1 fusionné, S1, F-2 favorable | 0,5 | non, sauf F-2 ou refus de O-3 |
| E0-S3 lecture de la capture | SECURITY | captures de l'intervention n° 7 | voie de réouverture ; une question à Kris si un droit change | **Kris, partie A** | 0,25 | **oui** |
| E0-P1 accès et carnet V2 | POSÉIDON | S3, D3 | quatre `verifier` ; constat B.2 ; carnet V2 appliqué, empreintes ; lecture `kg_consulter` si permise | S3, décision de Kris | 0,75 | **oui** |
| E0-H5 MEM-L1 complet | HÉPHAÏSTOS, QUALYS | P1 | M-1 à M-10 sur le carnet V2 | P1 | 0,5 | via P1 |

**Partent immédiatement, sans geste de Kris** : Q1, H1, S1, D1, D2, D3 (écriture), Q2 ; puis H2, Q3, S2, H3, H4 sous les conditions dites.
**Attendent l'intervention n° 7** : S3, P1, H5, M-9, la couverture par lecture de base. Sa partie B (GJ-0.2) ne bloque aucune mission de l'étape 0 ; elle prépare le pilote driving.
**Parallélisme** : D1, D2, D3 sont indépendants, mais le dépôt n'a qu'une copie de travail : ZEUS sérialise les changements de branche. Une seule fenêtre d'appelant et une campagne par enveloppe à la fois. SECURITY et HÉPHAÏSTOS sont les goulets.

## Choix ouverts

| Id | Point | Recommandation | Arbitre |
|---|---|---|---|
| O-1 | Appels refuse les candidats (F-2). Le réglage serait absent de l'interface n8n 2.x [D D-094] ; Appels est partagé | ne rien toucher ; SECURITY et DEVOS instruisent une voie propre à la recette, puis une seule question à Kris | **Kris** si confirmé |
| O-2 | Couverture EOS si l'accès reste fermé : requête de lecture (comptes par secteur, signature de `kg_consulter`) lancée par Kris, non prévue à l'intervention n° 7 | seulement après A-P3, si le constat reste insuffisant | ZEUS, Kris |
| O-3 | Premier essai sur les fixtures existantes SYNTH-E1 (aucune écriture) avant le carnet V2 ; leurs jetons constants sont au dépôt | oui | SECURITY, ZEUS |
| O-4 | Texte du relevé conservé dans les exécutions de banc | oui, synthétique seulement | SECURITY |
| O-5 | RK-4 (b), distance au putting (K3-5-1-r) ; présent dans les deux bras de la mesure | retirer en A2 | **Kris** |
| O-6 | Consigne D.3 et seuils D.4 | à confirmer avant gel de la mesure | ZEUS, QUALYS ; Kris au gel |
| O-7 | Mesure sur l'étape 2 sans A-1 | oui : plus petite construction ; A-1 en A2 | ZEUS |

## Avenants à prévoir (liste seulement)

1. Drapeau `releve_v04` (liste fermée), propriété `releve`, paragraphe de consigne, trace (AV-1, K-5), si le relevé est retenu.
2. Étape 2 absorbée : S-5 avec remplacement A-1, L-8 bis, `comprehension@4`, `provenance@2` (K13-1), `fil_technique`.
3. D-141 contre la condition 5 de S-5 et AR-0 ; ENG-05 v1.2 à v1.4 n'est plus la cible (D-148) : les deux garanties se réécrivent dans le contrat court de la version A.
4. Mémoire : contrat d'appelant et de réservation pour la reprise réelle (au-delà des fixtures).
5. Oubli simplifié (S-1 à S-6) : textes gelés E2 et E6, contrat commun §5.4 et §6, après la présentation courte prévue par D-148.
6. Aucun code ni compétence nouveaux : `eos` et `memoire` du registre §8.

## Contradictions et écarts signalés à ZEUS

1. F-2 n'est prévu ni à l'intervention n° 7 ni au §12 du dossier ; il peut bloquer EOS et la mémoire à la fois. Les non-appels de F05 ne permettent pas de le confirmer ni de l'écarter.
2. `CONTRIBUTION_ATHENA` L-B1 et L-B3 sont plus lourds que nécessaire pour la lecture (F-4).
3. Aucun profil de l'appelant n'allume `comprehension_v04` [D RAPPORT étape 2 §9 ; V `garde.js` l. 9] ; le candidat d'étape 2 porte le même nom de workflow que celui importé.
4. Le §12 du dossier parle de « trois questions au plus » gardé dans le code ; D-148 en fait un garde-fou non absolu. D-148 l'emporte.

## Hors périmètre

Production, migration, données réelles, écriture par NILS, nuits Mnémo, Hindsight, TRAJECTOIRE, NPE, JEV actif, cartes et débrief, contenu golfique nouveau, modification d'Appels, des enveloppes de compétence, d'un nœud gelé ou d'un contrat gelé.

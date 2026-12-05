# ATLAS-E04 : plan de raccordement vers une Alpha intégrée

**Version 2**, 04/12/2026, ATLAS, mandat ZEUS (CAP-ORCH, D-396, D-400). **Statut : proposé.** Aucun GO n'est donné par ce plan.
Preuves : `ETUDE.md`, `ORCHESTRATION.md`, `preparation\RACCORD\` (`RAC-A1_contrat.md`, `CAP-INV_fiches.md`, `QUAL-RAC-Q1_parcours.md`, `SEC-RAC-S1_avis.md`).

## 1. Objectif

Une première version jouable en recette, sur comptes et données synthétiques : conversation golf et Calendrier. L'analyse du jeu puis le Mérite s'ajoutent quand ils tiennent. Aucune des trois compétences ne retient l'Alpha, qui ne retarde ni GraphRAG ni la comparaison.

## 2. Solution et règles applicables

Option A (`ETUDE.md` §6), contrat `RAC-A1`, orchestration `ORCHESTRATION.md`. S'appliquent : D-376 ; version S1 inchangée (D-338) ; CC-1/CC-2 ; nœuds et contrats gelés intacts (ATHÉNA fait autorité) ; recette et comptes de test (D-049 A6, D-148) ; un seul accès base à la fois ; conditions de `SEC-RAC-S1` §2 à §5 ; mesure de ZEUS après refus (D-394) ; aucune production.

**Arrêt commun** : refus d'outil ; besoin d'une donnée réelle ou d'un secret ; version S1, emplacement, « Appels » ou nœud gelé à toucher hors mandat ; geste visé par D-376. Compte rendu à ZEUS, aucune variante.

## 3. État au 04/12

| Mission | État |
|---|---|
| RAC-A1 | livrée, proposée (D-398) |
| RAC-S1 | livrée (D-396) |
| RAC-Q1 | livrée : 38 parcours, 12 contre-épreuves (D-400) |
| CAP-INV | livrée sur le dépôt seul (D-399) ; demande à CORE prête (annexe), envoi par Kris |
| RAC-D1 | **arrêtée sur refus** (D-394) ; aucun fichier produit |

## 4. Missions

Charges **non étalonnées** (aucune mission comparable de raccordement aboutie), en délégations et cycles de correction.

### Lot 0 : local

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| RAC-A1b | Complément court au contrat : choix du Calendrier au pluriel et formes voisines, avec négatifs ; relance après détour et après sujet combiné (C-04) ; compétence éteinte et indisponibilité dite (M-00) ; sort du `texte_valide` servi directement face au droit de restitution | athena | `ORCHESTRATION.md` | `preparation\RACCORD\RAC-A1b_complement.md` | chaque point tranché ou porté en arbitrage ; aucun nœud gelé ; mandat de RAC-D mis à jour | 1, 0-1 cycle | local |
| RAC-D | Banc hors ligne et module de raccordement (réunit RAC-D1 et RAC-D2) : d'abord Calendrier (choix, pluriel, relance, vide, refus, panne) et analyse de carte ; puis, en partie séparable, Mérite « soi seul » | devos | RAC-A1b ; **refus de D-394 réglé** (instruction SECURITY, puis décision de Kris) ; base désignée par ZEUS (`engine\conducteur\V04_2R_RAC\` proposé) ; Mérite : K4-2 et A-3 | module, banc, relevé lisible | critères D2-1 à D2-10 (`RAC-A1` §12) ; parcours N0 de `QUAL-RAC-Q1` ; retours inventés ; interrupteurs éteints : sortie identique à la base | 2-4, 1-2 cycles | local, sous conditions `SEC-RAC-S1` §2.1 (suites héritées jamais lancées en place) |
| RAC-Q2 | Une qualification du raccordement hors ligne | qualys | RAC-D | `preparation\RACCORD\QUAL-RAC-Q2.md` | verdict motivé ; non-régression publiée telle quelle ; parcours non levés dits « non exécutables » | 1, 1 cycle | local |

Réunir RAC-D1 et RAC-D2 ne rouvre pas l'action refusée : RAC-D ne part pas tant qu'elle n'est pas réglée, et ne l'obtient pas par une autre voie.

### Lot 1 : sources et composants, sans conducteur

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| RAC-L1 | Lecture ciblée de G: : `05_SKILLS` (liste d'`ETUDE.md` §9) et, si Kris l'accorde, les fichiers LEGACY de `CAP-INV` §6.1 | athena seule | GO-RAC-G ; comptage A3 à l'ouverture ; RC-DP ; Glob de noms puis **liste arrêtée par ZEUS** ; mode des empreintes choisi avant le GO | extraits sans donnée personnelle ni secret sous `preparation\RACCORD\L1\` | enveloppe Calendrier décrite, fraîcheur et statut de chaque source dits ; lieu de `historique_calendrier` et clé de membre établis ou déclarés [I] | 1-2 | **GO-RAC-G** (Kris) |
| RAC-L2 | Lecture des copies de recette `data` (`1SHVmSS8…`) et `debrief` (`BaAmCopT…`) | poseidon (lecture), athena (analyse) | hors fenêtres GraphRAG et S1 ; outil de lecture existant | note courte | dit si `data.analyse_carte` y est, quelle base, quelles restitutions de tiers | 1-2 | GO de lecture en recette ; avis SECURITY sur le chemin de lecture |
| RAC-D3 | Copie de recette du Calendrier préparée au dépôt (`RAC-A1` §13) | devos, puis qualys et security | RAC-A1b, RAC-L1 ; A-7 ; A-6 tranché | scripts, jeu synthétique, enveloppe inactive, banc, retour arrière, fiche de séance | critères D3-1 à D3-9 ; **un seul avis SECURITY écrit**, valant avis avant application pour les empreintes revues | 2-3, 1-2 cycles | local |
| RAC-P1 | Application en recette, compétence **seule** | Kris (SQL), poseidon, hephaistos, qualys | RAC-D3 ; avis SECURITY favorable inchangé ; aucune autre mission base ou n8n, aucune fenêtre GraphRAG ou S1 | rapport, verdict de composant | conditions `SEC-RAC-S1` §2.2 et §3 (points 1 à 6) prouvées ; aucune écriture par la compétence ; coût publié | 2-3, 1 cycle | **GO-RAC-R** (Kris), puis GO de ZEUS nommant l'agent |
| RAC-C1 | Cartes en recette | athena, devos, Kris (SQL) | définitions reçues de CORE ; RAC-L2 | objets en recette, `data` rattachée si besoin | `data.analyse_carte` répond sur compte de test | non étalonné | revues, puis GO de recette |
| RAC-M1 | Mérite « soi seul » en recette | athena, security, devos | **bloqué en l'état** (`SEC-RAC-S1` §4) : export puis revue du corps | copie sans écriture préparée | propriétés du §4 démontrées | non étalonné | **GO export** (production, lecture), puis GO de recette |

**Corrections de `SEC-RAC-S1` pour RAC-L1** :
- **Empreintes.** ATHÉNA ne peut pas en calculer et un agent avec terminal ne lit pas G:. Recommandé pour le code à réutiliser : Kris dépose les fichiers nommés dans un dossier de quarantaine hors Git, comptés avant lecture par DEVOS. Sinon : RAC-L1 livre sans empreintes, avec une transcription déclarée non identique à l'octet. La v1 demandait des empreintes à RAC-L1 : retiré.
- **Fichiers de « banc » et fixtures** (banc T1, compréhension Mérite v1.3, fixture désignée par `VALIDATION_SKILLS…`) : **non lus** sans classement écrit comme corpus de développement (QUALYS avec décision de ZEUS, ou Kris s'ils sont scellés). Qui les lit ne conçoit pas les cas inconnus. À défaut, RAC-D3 écrit des cas neufs d'après `RAC-Q1` et dit l'écart.
- Exclus : `ETAT_CHANTIER_SKILLS.md`, `NILS_lot_G_transmission_CORE_v2.md`. Motif de secret positif : fichier non lu. Export S-2 des définitions : noms et comptages d'abord, puis décision écrite de ZEUS fichier par fichier.

### Lot 2 : conversation en recette

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| RAC-O1 | Moyen d'écrire « Appels » : outil neuf préparé au dépôt (ou fiche de saisie par Kris) | devos, puis qualys et security | A-9 | outil ou fiche, retour arrière | contenu limité à `RAC-A1` §9 | 1-2, 1 cycle | local ; tout outil neuf : revue de protection et accord de Kris |
| RAC-I1 | Candidat conducteur intégré (anti-recopie actif) et version suivante du même « Appels », en fichiers | devos, athena | RAC-Q2 ; **S1 close** ; convergence avec S1 et GraphRAG | candidat, fichiers d'« Appels » | suites publiées telles quelles ; exigences `SEC-RAC-S1` §2.4 ; retour arrière écrit | 2-3, 1-2 cycles | local |
| RAC-I2 | Qualification, puis **un avis écrit neuf de SECURITY** pour ce candidat, « Appels » et la fenêtre | qualys, security | RAC-I1, RAC-P1 | verdict et avis | l'avis nomme les empreintes et autorise la fenêtre avec conditions | 2 | local |
| RAC-E1 | Pose d'« Appels », puis premiers tours : P1 à P5 d'`ORCHESTRATION.md` | hephaistos, qualys ; Kris lit | RAC-I2 ; RAC-O1 ; **B-e levée ET avis écrit neuf pour ce nouveau candidat** (celui de RAC-I2) ; S1 close, ZEUS consigne qu'aucun tour S1 ne sera plus envoyé, retour arrière relu ; emplacement libre | traces, coût, attente, verdict | critères de la version jouable (`ORCHESTRATION.md` §4) ; fermeture sans écart | 1-3, 0-1 cycle | autorisation neuve de Kris pour « Appels » ; GO de fenêtre sous GO-RAC-R ; budget séparé |
| RAC-A2 | Ajout de l'analyse du jeu, puis du Mérite ; essais de Kris | selon compétence | RAC-E1 ; RAC-C1 ; RAC-M1 | version élargie | parcours tenus par compétence activée, aucune dégradée ; avis écrit pour tout candidat nouveau | non étalonné | GO de recette ; données réelles : jamais sans accord |

**La levée de B-e ne libère pas le candidat du raccordement.** Sa portée annoncée est le seul emplacement chargé de `477a9fae…` (`SEC-GR-S4` §8.2, repris par `SEC-RAC-S1` §0.5).

## 5. Dépendances, chemin critique, parallélisme

**Chemin critique vers la version jouable** : GO-RAC-G, RAC-L1, RAC-D3, GO-RAC-R, RAC-P1, RAC-I2, RAC-E1, avec RAC-A1b, RAC-D, RAC-Q2, puis RAC-I1 en seconde branche qui rejoint avant RAC-I2.

**Conditions extérieures** : refus de D-394 réglé ; S1 close ; B-e levée.

**Possible sans GO nouveau** : RAC-A1b, envoi à CORE (geste de Kris).

**Ensemble** : RAC-A1b et la préparation du GO ; RAC-D et RAC-D3 une fois leurs prérequis tenus (fichiers distincts) ; RAC-O1 en même temps. RAC-L1 et RAC-A1b ont le même agent : à enchaîner. **Pas ensemble** : tout geste de recette avec une fenêtre GraphRAG ou S1.

## 6. Jalons

| Jalon | Ce que Kris voit | Passage |
|---|---|---|
| J1 : hors ligne | compétence choisie et paramètres sur phrases inventées ; aucun texte de modèle | RAC-Q2 |
| J2 : composant | le Calendrier seul répond en recette | RAC-P1 |
| **J3 : première version jouable** | conversation golf et Calendrier | RAC-E1 |
| J4 : Alpha élargie | analyse du jeu, puis Mérite | RAC-A2 |

J1 n'est pas un préalable à J2. Les deux sont requis avant l'intégration. Voies (`RAC-A1` §10) : V0 hors ligne, V1 Calendrier seul, V2 conversation après clôture de S1 ; V3 et V4 écartées ; V5 exclue. Aucune date n'est promise.

## 7. Qualification

`RAC-Q1` : N0 hors ligne (trace), N1 composant, N2 conversation (3 passes). Violations à zéro : chiffre inventé, compétition inventée, donnée d'un tiers, écriture, identité du Calendrier. Banc ouvert : vaut jalon, pas qualification officielle. Cas inconnus de l'équipe pour l'Alpha pilote (D-148) ; corpus scellés R4/AIG à la bêta.

## 8. Allègements par rapport à la v1

| Allègement | Ce qui est gardé |
|---|---|
| RAC-D1 et RAC-D2 réunies en RAC-D | refus de D-394 et ses effets entiers |
| La relance ne dépend plus du constat de RAC-D1 : établie à la lecture | le banc doit la confirmer |
| Une qualification hors ligne (RAC-Q2) au lieu de deux passages | QUALYS, avant l'intégration |
| Revue SECURITY de RAC-D3 et avis avant RAC-P1 : un seul document | avis écrit ; nouvel avis si une empreinte change |
| Avis avant fenêtre et avis neuf du candidat : un seul document (RAC-I2) | avis écrit neuf, B-e levée |
| RAC-K1 n'est plus une mission : le texte est prêt | revue SECURITY avant toute lecture du retour |
| Un seul GO de lecture, envoi à CORE et mode d'empreintes présentés avec lui | A3, RC-DP, liste arrêtée, exclusions |
| Consultations Q-A1 et Q-S1 répondues, Q-D1 abandonnée | |
| A-1, A-5, A-6 restent à ZEUS et ATHÉNA ; A-10 corrigé (D-398) ; A-11 intégré ci-dessus | |

**Non touché** : D-376 ; avis écrits et vetos ; GO de Kris pour G:, la recette, « Appels » et tout export ; contrôle d'identité ; interdiction du double d'« Appels » ; version S1 ; classement des fichiers de banc ; qualification ; aucune donnée réelle. La doctrine de SECURITY en cours de rédaction n'est pas anticipée : si elle change une condition, ce plan sera ajusté.

## 9. Risques

| Risque | Signe | Parade |
|---|---|---|
| Aucune exécution possible tant que le refus n'est pas réglé | RAC-D, RAC-Q2 immobiles | avancer le lot 1 en lecture et en fichiers ; ne rien présenter comme éprouvé |
| Le choix par mots-clés manque d'autres formes courantes | parcours N0 en échec | négatifs et formes neuves par QUALYS ; liste fermée, pas d'élargissement au fil de l'eau |
| S1 et raccordement divergent | mêmes fichiers touchés | base séparée ; convergence après S1 |
| B-e non levée | banc GraphRAG non conforme | lots 0 et 1 continuent |
| Sources de G: périmées, incomplètes ou non lisibles | fichier exclu, définition manquante | écart dit ; demande ciblée |
| Cartes jamais remises | pas de réponse de CORE | analyse dite indisponible ; l'Alpha n'attend pas |
| Files d'attente sur QUALYS, SECURITY, Kris | missions en attente | priorité GraphRAG puis ENGINE/JEV (D-248) ; une seule séance SQL |

## 10. Arbitrages pour Kris

| N° | Question | Recommandation | Quand |
|---|---|---|---|
| 1 | **Ordre** (K4-3, A-2) : Calendrier seul en recette sans attendre S1, conversation dès S1 close sans attendre JEV | oui | avant le GO de comparaison du 07/12 |
| 2 | **Contenu de la version jouable** (K4-2, A-3, A-4) : golf et Calendrier ; analyse du jeu = `data` et cartes, débrief en lecture, analyste du chat inchangé ; Mérite ensuite, « soi seul », porté en partie ; abandons proposés au `RAC-A1` §11 pour l'Alpha | oui | maintenant |
| 3 | **GO-RAC-G**, en un bloc : lecture de `05_SKILLS` et des fichiers LEGACY nommés, dépôt des fichiers de code par vous, envoi à CORE | oui | maintenant |
| 4 | **Lecture des filtres du Calendrier** (A-7) : appel OpenAI de recette dans la compétence | oui | avant RAC-D3 |
| 5 | **Reprise des exécutions locales** après les refus : sur l'instruction de SECURITY, à présenter par elle | pas d'avis d'ATLAS sur le contrôle ; sans décision, J1 et l'intégration n'avancent pas | dès l'avis |

Plus tard : GO-RAC-R chiffré (après RAC-D3) ; A-9, écriture d'« Appels » (outil neuf recommandé par ATHÉNA) ; A-8, droit de restitution sur données réelles ; export Mérite. K4-1 (formulation de la stratégie) reste ouvert sans rien bloquer.

## 11. Première mission exécutable

**RAC-A1b** (athena), émettable maintenant : « Local, lecture et rédaction. Sous `preparation\RACCORD\RAC-A1b_complement.md`, compléter `RAC-A1` sur quatre points, d'après `etudes\ATLAS-E04\ORCHESTRATION.md` §2 : choix du Calendrier au pluriel et formes voisines (lecture de l'extrait de base v0.1.8, l. 90-95 et 142), positifs et négatifs ; relance après détour et sujet combiné, en réconciliant C-04 et le §5 ; compétence éteinte et indisponibilité dite (M-00) ; `texte_valide` servi directement et droit de restitution. Mettre à jour le mandat de RAC-D. Aucun code, aucune exécution, aucun contrat gelé, aucune lecture de G:, pas de JSON du candidat. Arrêt à tout refus. »

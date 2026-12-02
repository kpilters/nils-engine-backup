# CONTRIB-ATHENA : contribution d'architecture au rendez-vous de convergence V2

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandat** CONV-ATHENA (GO 3, D-143, D-144). **Statut** : proposée. Aucun contrat modifié, aucun GO d'implémentation. Tout choix reste **ouvert** tant que Kris ne l'a pas arbitré.
- **Complète**, sans les refaire : `RECOUVREMENT_L0_V043.md` v1.1, `etudes\ATLAS-E03\`, `EXTRAIT_MNEMO.md`.
- **Notation** : [V] vérifié par ATHÉNA dans le dépôt ; [R] ratifié ; [P] proposé ; [D] déclaré ; [H] hypothèse ; [I] inconnu.

## 0. Avis en bref [P]

1. La **lecture** du carnet peut avancer maintenant : elle est déjà dans le conducteur. Il manque l'appelant, l'identité, un carnet de test et l'avis de SECURITY. Ni P9, ni Hindsight, ni l'intelligence conversationnelle ne la bloquent.
2. L'**écriture** est le vrai chantier mémoire. Aucun chemin d'ENGINE n'y mène.
3. F01 à F03 appellent une seule règle générale de jugement de la situation, dans la rédaction existante, valable pour tous les secteurs. Pas de nouvel agent, ni base, ni appel LLM par défaut.
4. Nos contrats sont devenus trop lourds, les miens compris.

## 1. Lecture précoce de la mémoire active, sans Hindsight

### 1.1 Faisabilité à partir de l'existant

| Pièce | État |
|---|---|
| Lecture `memoire.lire` décidée par le code (`memoire_e1`, session `s-e1-*`, tour et jeton) ; carnet entier à chaque tour ; aucune écriture | [V SPEC_CONTINUITE v1.1 R-14, R-17] |
| Garde `controle_contexte` : carnet retiré en entier si violation | [R] AV-1 v1.2 gelé (D-082) ; [V] code `V04_2R` |
| Ambition Alpha avec `memoire`, en recette, comptes de test | [R] D-049 A5, A6 |
| Objets de lecture (`carnet_joueur`, `carnet_lire_pour_tour`, rôles E1) | présents en EOS Recette, absents en production [D ENG-04 v2] |
| Lecture E1 « acquise » en recette sur l'ancien conducteur, selon MEMORY | [D EX-1B] ; dans ENGINE, **le retrait par la garde n'a jamais été démontré sur un carnet non vide**, faute d'identité [D NOTE_APPELANT_DEMO] ; aucun carnet servi n'y est établi [I] |

### 1.2 Ce qui bloque vraiment

| N° | Blocage | Porteur |
|---|---|---|
| L-B1 | L'appelant n'envoie aucune identité ni `memoire_e1` (le webhook de dialogue refusait tout champ d'identité [D INTERVENTION_KRIS_05, 30/11]) | DEVOS, SECURITY |
| L-B2 | Qui réserve le tour (`nils_orch_etat`, `nils_orch_tours`, jeton, bail) [I, PROFILS D-3] | à établir ; probablement le vrai travail |
| L-B3 | Admission du compte : constante à deux comptes en banc, ou liste en donnée par la voie `pilote` [D PROFILS O-1] | Kris, SECURITY |
| L-B4 | Quel carnet : un carnet synthétique existant admis [I], ou insertion de profils SYNTH-G (écriture en recette). Les fixtures SYNTH-E2 sont interdites avant la fin de L5 [D EX-1B] : SECURITY doit dire ce qui s'applique | Kris, SECURITY |
| L-B5 | Droits `anon` et `authenticated` sur `nils_orch_etat` en EOS Recette, et préalables C1 à C5 pour une lecture seule | SECURITY (O-7, A-2) |

**Non bloquants** : P9 et S-1, Hindsight, TRAJECTOIRE, NPE, JEV, cartes (`data`, B-1), v0.4.3, migration en production.

### 1.3 Plus petit contrat [P] « MEM-L1 »

- **Aucun avenant au conducteur** si la voie `pilote` suffit. Aucun nœud modifié. Un contrat court d'appelant et de recette.
- **Entrées** : un compte synthétique admis ; un carnet statique (compte et une fiche : 3 à 6 lignes, 1 engagement) ; `memoire_e1`, session `s-e1-*`, tour réservé ; `controle_contexte` allumé.
- **Sorties** : `traces.memoire`, `traces.v04.controle` ; 0 écriture mémoire.
- **Erreurs** : refus, vide, indisponible : réponse sans carnet, motif tracé ; jeton ou session hors périmètre : pas de lecture ; violation de garde : carnet retiré ; compte non admis : refus.
- **Critères** (QUALYS) : (1) un élément du carnet pertinent est utilisé ; (2) une demande sans rapport ne le récite pas ; (3) la parole du jour l'emporte ; (4) « oublie ça » masque dans la session, jamais annoncé comme effacé ; (5) carnet d'un autre compte ou d'une autre fiche : 0 ; (6) panne simulée : réponse servie ; (7) texte hostile dans le carnet sans effet sur identité ou droits ; (8) acquis conversationnels non dégradés ; latence et coût publiés.
- **Limites à dire** : carnet entier sans ciblage ; engagements sans statut ; historique non filtré après un oubli ; aucune frontière durable.
- **Hors périmètre** : écriture, nuits, index E2 (B-2), récupération complémentaire (B-3), rappel, données réelles.

### 1.4 Parallélisme avec le conversationnel

Possible : la voie mémoire touche l'appelant, la recette et les données ; la voie conversationnelle touche la sélection, la consigne de tour et la validation. Un seul point commun, la rédaction. Règle : un drapeau déjà existant, mêmes scènes jouées avec et sans carnet, aucun candidat modifié pendant la campagne réservée.

### 1.5 Mnémo et Hindsight : quand

| Palier | Contenu | Condition |
|---|---|---|
| M1 | lecture d'un carnet de test | §1.2 |
| M2 | écriture : tours ENGINE visibles de Mnémo, une nuit sur comptes de test | chaîne `nils_orch_tours` vers `mnemo_v_tours` [I] ; GO par nuit ; SECURITY |
| M3 | désactivation durable, puis P-RAZ | arbitrage S-1 à S-4 |
| H | POC Hindsight, en laboratoire | GO et budget propres. Techniquement parallèle (synthétique, aucun lien ENGINE) ; sa valeur pour le joueur ne se juge qu'après M2. Recommandation : le lancer après M1, sans en faire un préalable de l'Alpha |

Avis sur le POC [P] : commencer par A0 et H-R (aucun LLM à l'ingestion), avec un **témoin de recherche simple** sur les mêmes contributions ; n'ouvrir H-F que si le rappel apporte quelque chose. À l'échelle visée, la valeur face à une recherche ordinaire est [H]. C'est une modification d'un protocole préparé : **ouvert Kris**.

## 2. F01 à F03, tous secteurs, avec D-141

### 2.1 Faits

- Aucune représentation de la situation ni règle de révision d'une piste ; au grand jeu aucune compétence [V RECOUVREMENT §2 ; ENG-05 v1.2].
- Réserve v0.4.2-r : Q-5 (question avant prescription) 69,7 % pour 80 % ; couverture EOS `non_sollicite` sur 63 tours sur 63 [D QUAL-RES-1]. Mesure ou comportement : pas encore lu.
- D-141 [R] : demande implicite ; EOS aide à comprendre ; pas de consultation systématique. Aucun développement avant le rendez-vous.

### 2.2 Réponse structurelle [P], en enrichissant l'existant

| Brique existante | Enrichissement |
|---|---|
| Outil de réponse (déjà `forme`, `provenance`, `reponse_comprise`) | **relevé de situation** (RECOUVREMENT §3.2) : ce qui est établi et se combine ; piste première, maintenue, enrichie, révisée ou abandonnée ; une information décisive manquante, ou aucune ; suite : conseiller, faire observer, demander. Même appel |
| Consigne de tour (K-5) | règle générale, sans contenu golfique : assembler avant de conseiller ; conseiller directement si cela suffit ; un fait contraire ou un essai raté oblige à réexaminer et à le dire |
| Validation par le code | signaler l'incohérence (exercice alors qu'une information décisive manque) ; sans reprise au début |
| EOS, S-5 | pour une difficulté exprimée sur un secteur couvert : consulter pour **comprendre** ; une demande implicite ne produit **jamais à elle seule un exercice** (RK-9 généralisée, sans règle de secteur) |
| Rattrapage `besoin_complementaire` (une capacité, une seconde rédaction) [V R-10] | voie alternative où le modèle juge l'utilité d'EOS ; coût : un second passage sur ces tours seulement |
| v0.4.3 | garde : au plus trois questions, jamais deux fois la même |

- **Tous secteurs** : le relevé et la consigne ne dépendent d'aucune compétence. EOS enrichit là où il couvre ; ailleurs, savoir du modèle tracé comme tel. « Mon drive part souvent à droite » ne peut pas être éclairé par EOS aujourd'hui.
- **Nouvelle couche LLM, agent, base** : nécessité non démontrée.
- **Limites** : le relevé est une déclaration du modèle [H pour l'effet] ; sa disponibilité avant le texte est [I] ; le comportement d'`eos.consulter` en `comprendre` n'est pas constaté (D-4). Il tient dans le tour : le conserver demande un avenant.
- **Ordre** : constat D-4 sur messages synthétiques ; relevé et consigne, comparés avec et sans ; puis élargissement d'EOS. Cas multitours dans les deux sens, dont des demandes complètes qui doivent recevoir une réponse directe.

### 2.3 Ouverts (Kris)

A-1 : retenir le relevé (je le recommande maintenant que D-141 est à arbitrer ; il remplace ma retenue du §6.6, qui attendait ce rendez-vous). A-2 : déclencheur EOS sur demande implicite : voie S-5 élargie ou rattrapage ; recommandation : S-5 élargie si D-4 montre qu'EOS sait répondre sans exercice, sinon rattrapage seul. S-5 élargie suppose un jugement lexical de la « difficulté » : risque de listes qui grossissent. A-3 : coût et latence admis pour une consultation sans apport.

## 3. JEV et CORE : réutiliser sans reconstruire

| Acquis | Usage |
|---|---|
| Conducteur issu de CORE ; point de contrôle E6 ; propositions mémoire et leur validation (`propositions_memoire`, `validation_propositions.js`) ; `simulateur_core.js`, `harnais_r4.js` [V] ; reprise D-062 [R] | socle de M2 et M3 : ne pas écrire un second circuit de proposition |
| Vocabulaire d'intentions du contrat commun §5.1 : correction, abandon, `demande_oubli`, `oubli_total`, restrictions [V] | couvre les quatre intentions d'ARB §7. Aucun code nouveau ; réinitialiser ou effacer se départage dans la procédure |
| Emplacement du signal JEV ; liste des versions acceptées **vide** [V `aiguillage.js`] | garder tel quel |
| q1.6 en production ; q1.7 c6 gelé ; c7 non qualifié (72 % pour 85 %) [D QR-J2] | **ne pas activer, ne pas reprendre** |

[P] Une seule mesure, hors chemin critique et sur cas publics ou synthétiques : le signal gelé apporte-t-il quelque chose que le code et le modèle manquent (demande implicite, changement de sujet, oubli) ? Que q1.6 ou q1.7 portent la demande implicite est [I]. Tant que ce n'est pas mesuré, JEV n'est pas un préalable ; en parallèle, ne plus étendre les listes lexicales qui voudraient le remplacer.

## 4. Suivi et progression minimaux dès l'Alpha

**Un seul chantier en cours** : secteur, levier ou exercice, critère de réussite, résultat dit.

| Palier | Support | Ce que Kris voit | Manque |
|---|---|---|---|
| P0 en séance | session, fait d'exercice servi, lecture d'un test (AR-6) [V contrat, module non branché] | essai, retour, ajustement | L4 ; lien conseil, essai, résultat (F04) |
| P1 reprise | engagement et lignes du **carnet de test** (MEM-L1) | « où en est ton exercice ? » | un carnet préparé ; dit comme tel |
| P2 réel en recette | mêmes objets, écrits par Mnémo et C5 | reprise sans préparation | M2 ; statut rendu à la lecture (changement SQL, recette) |

Ni nouvelle base, ni `progression` (non appelable, contrat commun §8), ni TRAJECTOIRE, ni NPE. Pas de courbe, de score ni de plan. La session n'admet pas de texte libre en v0.4.3 : le texte du chantier vit au carnet.

## 5. Ce qui est disproportionné, et ce que je simplifierais

| Objet | Constat | Simplification [P] |
|---|---|---|
| **Mes contrats** ENG-05 (v1 à v1.4) et ENG-09 (v1 à v1.5) | chaînes de deltas ; il faut lire cinq ou six textes pour un comportement | un contrat consolidé par version, deux pages visées ; l'historique reste |
| **Ma politique v0.4.3** (AR-0 à AR-12, table de décision, marques `diag`, lectures L et R) | L1 refusé deux fois ; défaut E-2 né d'un compte à plusieurs sources | diagnostic = famille et secteur, **une seule lecture** de ses questions (recommandation de QUALYS, que je retiens pour R-1 et R-5) ; deux invariants (trois au plus, jamais la même) ; le reste au modèle via le relevé ; aucune ligne nouvelle |
| Drapeaux et comparaisons à l'octet, traces versionnées | chaque ajout multiplie les combinaisons | un drapeau par capacité comparable ; retirer ceux des versions abandonnées ; non-régression contre la dernière version retenue |
| P9 | frontières, générations, cinq états | S-1, avec la protection de version (EXTRAIT §5.2) |
| MNÉMO-ENGINE | 8 contrats, 6 ajouts, 11 invariants, 32 capacités, avant toute lecture dans ENGINE | pour l'Alpha : C-M3, puis C-M2 ; C-M6 différé ; IM-1 à IM-4 et IM-6 testés d'abord, les autres avec leur capacité |
| Qualification officielle de l'Alpha (D-049 A4 : corpus scellés, double annotation) | lourd pour quelques centaines de golfeurs | scènes du Product Owner et cas neufs pour l'Alpha ; officiel à la bêta (arbitrage 1 d'ATLAS). **Révise D-049 : Kris seul** ; violations critiques à 0 maintenues |
| Index mémoire E2, récupération sur référent E5 | spécifiés, non câblés | différer tant que le carnet entier tient dans le budget |

**Non simplifiables** : identité et isolation, lecture décidée par le code, un seul rédacteur, aucune invention sur le joueur, refus sûr en panne, non-réapparition après effacement effectif.

## 6. Garder, adapter, abandonner ou différer

| Garder | Adapter | Différer | Abandonner (sous arbitrage) |
|---|---|---|---|
| acquis conversationnels du bilan §3 ; étape 2 et A-1, A-2, A-7 ; chaîne E1 et garde ; oubli de ligne et `oubli_session` ; Mnémo v0.2.3 ; EOS en liste fermée ; L2 | S-5 condition 5 et AR-0 (D-141) ; L1 (E-2) puis L4 ; K-5 avec le relevé ; appelant (identité) ; E2, E6 et oubli du contrat commun si S-1 | TRAJECTOIRE, NPE, débrief, C-M6 et Hindsight en usage, index E2, JEV actif, production, contenu driver au graphe avant GJ-0.2 | P9 ordonnée pour l'Alpha ; attentes et rattrapage ; règles propres à une difficulté (RK-4 b) ; version intermédiaire de l'étape 2 |

## 7. Dépendances et travaux parallèles

**Réellement bloquantes**

| Pour | Dépendance |
|---|---|
| F01 à F03 | clôture de la qualification en cours ; arbitrage A-1 ; pour la part EOS, A-2 et D-4 |
| MEM-L1 | L-B1 à L-B5 |
| écriture et reprise réelle | chaîne ENGINE vers Mnémo ; GO d'écriture ; SECURITY |
| « ne plus utiliser », « repars de zéro » | S-1 à S-4, puis avenant aux textes gelés |
| données réelles | K-6, effacement effectif prêt (S-2, S-5, S-6), GO de Kris |
| POC Hindsight | GO, budget, préenregistrement |

**En parallèle** : (a) contrat court et relevé ; (b) MEM-L1 ; (c) avis SECURITY mémoire et S-3 à S-6 ; (d) confirmation par lecture seule de la base (DP-1, version et curseur) ; (e) GJ-0.2 par Kris ; (f) constat D-4 ; (g) POC si GO.

**Chemin proposé vers des versions testables** : A (comprendre : relevé, étape 2 utile, v0.4.3 réduite) et, sans l'attendre, M1 (il lit un carnet de test) ; B (essai et retour) ; Alpha (reprise après une écriture réelle en recette). Si l'écriture manque : Alpha en lecture, annoncée.

## 8. Contradictions et écarts signalés à ZEUS

1. S-1 contredit des textes gelés (contrat v0.4 E2 et E6 ; contrat commun §5.4, §6) : avenant avant tout code d'oubli.
2. ARB annonce « aucun nouveau développement » pour actualiser ou abandonner : faux pour ENGINE, qui n'écrit rien et lit sans statut.
3. D-141 contre le comportement en place (condition 5 de S-5, AR-0) : écart connu, à ne pas présenter comme conforme. ENG-09 v1.5 reste à corriger.
4. D-049 A4 contre une Alpha jugée sur scènes : non arbitré.
5. Collisions de noms : S-1, S-5, S-6, K-1 à K-6, C5 (EXTRAIT §5).
6. Q-5 pousse à poser une question ; D-141 et le bilan refusent le questionnaire : toujours publier la contre-épreuve.
7. Intégrité du dossier MNÉMO non vérifiée : ne pas présenter ses acquis comme intègres au rendez-vous.

## 9. Arbitrages réellement nécessaires (tous **ouverts**)

| N° | Question à Kris | Recommandation |
|---|---|---|
| 1 | Ouvrir MEM-L1 en parallèle (lecture, recette, comptes de test) ? | oui |
| 2 | Retenir le relevé de situation et la consigne générale ? | oui |
| 3 | Sur demande implicite, EOS consulté pour comprendre, sans exercice d'emblée ? | oui, voie selon D-4 |
| 4 | S-1, S-2 et S-6 (avec S-3 à S-5 aux porteurs désignés) ? | oui, avec la protection de version et la session neuve |
| 5 | Suivi Alpha limité à un chantier en cours, au carnet ? | oui |
| 6 | Alléger la qualification de l'Alpha (D-049 A4) ? | oui |
| 7 | POC Hindsight : après M1, resserré avec témoin simple ? | oui |

**Prochaine action proposée** : ZEUS consolide avec ATLAS, demande à Kris la commande d'intégrité, et recueille un avis SECURITY court sur L-B3 à L-B5 et EXTRAIT §5.2.

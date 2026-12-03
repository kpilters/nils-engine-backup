# Demande de passation au responsable historique de JEV

- **De** : NILS FACTORY (rédaction ATHÉNA). **Transmise par** : Kris. **Date** : 03/12/2026, **v2**.
- **Remplace pour l'envoi** la v1 et `DEMANDE_JEV.md` v2 (mêmes numéros pour les questions reprises).
- **Statut** : demande. Elle ne suppose aucun accord ; l'absence de réponse ne vaudra pas accord.

## 0. La demande de Kris

> « Nous étions arrivés à JEV q1.7, avec un travail très important de développement, de qualification, de correction et de non-régression. Je souhaite que la passation retrace précisément cette trajectoire. Présente notamment : le dernier état exact de q1.6 et q1.7 ; les différences fonctionnelles et techniques entre ces versions ; les résultats des dernières campagnes de qualification ; les corrections déjà apportées et les régressions éliminées ; les points restant à résoudre pour finaliser q1.7 ; les relations entre q1.7, FLASH, FOCUS, R4, AIG et l'architecture hybride ; les composants et mécanismes immédiatement réutilisables par ZEUS. Explique également quelle version ou combinaison de composants tu recommandes aujourd'hui pour l'intégration dans ENGINE, et pourquoi. Ne relance aucun banc. »

**Cadre** : aucun banc, rejeu, appel au fournisseur, campagne ni développement (ni champ, ni prompt, ni contrat). Décrire ce qui reste à faire sur q1.7 ne rouvre rien.

**Forme de la réponse** : suivre H-1 à H-8, puis §3 à §6. Marquer chaque affirmation : **vérifié** (pièce relue par vous pour cette réponse : chemin, date, empreinte), **déclaré** (source et date, ou souvenir), **déduit** ou **inconnu**. Relire une pièce ou calculer une empreinte suffit.

**Exclus** : corpus, cas et attendus, réservés ou non, résultats par cas, lectures brutes et fixtures dérivées. **Résultats agrégés seulement.**

## 1. La trajectoire

### H-1. Dernier état exact de q1.6 et q1.7

Notre point de départ est votre réponse du 30/11 (QR-J2 ; chez nous `docs\reference\REPONSES_CORE_JEV_2026-11-30.md`, l. 28-36), **déclarée**. Confirmez ou corrigez.

| Version | État connu de nous |
|---|---|
| q1.6 | en production dans le nœud « Qualifier ? » (orchestrateur v2.9.56), `jev-1.14.0`, 19 champs par variante, empreinte canonique `264ed7afc966cf62b444961d283c1daa19931ec64641a3a8dd5058b37c15efe9` ; envoyé avec `fil` et `parcours` de q1.5 (21 champs), journalisé « q1.5 » ; décodage q1.4 plus ces deux champs, sans `merite` dans ses thèmes, alors que ce thème peut ouvrir la porte Mérite (confiance 0,60 ou plus) |
| q1.7 c6 | gelé, référence des tests d'interface de CORE, empreinte `f2484c033df3d0055f1b6773ea1c5db9a9f2306f858aba048a163c06a595ab43` |
| q1.7 c7 | dernier état, non qualifié pour activation (registre 72 % pour 85 %), empreinte `67bb4e15a081ff9f3b3723b1429da5b0130215b50e29c5e77e8457364991c27a` |
| q1.7 c2 à c5 | c2 : mention périmée au registre des composants ; c3 à c5 : dépassés |

**Dates à trancher.** Nous avons : (a) développements autonomes de JEV **clos le 26/11** par Kris (pas de c8, c7 non rouvert) ; (b) **abandon des références q1.7 le 27/11** ; (c) votre réponse du **30/11**, qui cite c6 comme référence de tests et c7 comme dernier état (mêmes lignes). Qu'est-ce qui a été clos ou abandonné à chaque date, par qui, sur quelle pièce ? Quel statut ont c6 et c7 aujourd'hui ? Quelque chose a-t-il changé après le 26/11 ?

### H-2 à H-8

| N° | À présenter |
|---|---|
| H-2 | **Différences q1.6 / q1.7**, fonctionnelles et techniques : champs, valeurs, consignes, seuils, gardes, décodeur, contrat d'appel, jetons, latence, consommateurs ; ruptures de compatibilité ; apport de c2 à c7, étape par étape |
| H-3 | **Dernières campagnes de qualification**, en agrégé : date, version, modèle effectif, effectif, critère, barre, résultat, verdict, coût, latence, statut du corpus. Au moins banc q1 et portes, Mérite q1.6, q1.7 c3 à c7, contrôle externe c7, mini-vérification FLASH/FOCUS. Nos repères déclarés, à corriger : échec réel de c4 ; défaut sur besoins multiples en c6 ; p50 d'environ 2,1 s et 24 à 30 % au-delà de 2,5 s en c5 et c6 (q1.6 compris) ; chiffres anciens du banc q1 déclarés non confirmables |
| H-4 | **Corrections apportées et régressions éliminées** : défaut, version qui corrige, preuve de non-régression (agrégée), ce qui n'est pas couvert. Qu'est-ce qui est acquis et à ne pas requalifier ? Sous quelles conditions ? |
| H-5 | **Reste à résoudre pour finaliser q1.7** : défauts ouverts, écart à chaque barre, travaux, corpus et décisions nécessaires, effort et coût estimés (déclarés), ce que la clôture rend caduc |
| H-6 | **Relations entre q1.7, FLASH, FOCUS, R4, AIG et l'architecture hybride** : filiation, remplacement ou coexistence ; socle FLASH comparé à q1.6 ; place de R4 et AIG (état des qualifications et des corpus, **sans les ouvrir**) ; rapport avec la production ; toute décision ou réserve récente, y compris sur la règle d'intention du graphe (`kg_intention`, écrite sur une forme antérieure) |
| H-7 | **Réutilisable immédiatement par ZEUS** (contrats, décodeur, générateurs, tests, bancs à lectures injectées, règles) : emplacement, empreinte, état de preuve, dépendances, restrictions ; ce qui existe déjà et ne doit pas être refait |
| H-8 | **Votre recommandation motivée** : quelle version ou combinaison intégrer aujourd'hui dans ENGINE (q1.6, q1.7 c6 ou c7, FLASH et FOCUS, autre assemblage), pourquoi, preuves, risques, conditions préalables, options écartées. Elle ne vaut pas décision : Kris arbitre |

**Votre passation q1.7** : merci d'en fournir une **version sans secret**, préparée pour ce dépôt : aucun secret ni valeur d'accès, même partielle, ni élément exclu au §0. Indiquez les retraits.

## 2. Notre contexte

Avant le gel d'une version de NILS ENGINE, nous voulons mesurer **ce que JEV ajoute dans notre architecture hybride** (ENGINE, JEV, graphe EOS), en recette, sur messages synthétiques. Répartition arrêtée : JEV comprend et qualifie ; le programme arbitre ; ENGINE juge et rédige ; EOS apporte le savoir golfique. La référence actuellement retenue pour cette mesure est FLASH et FOCUS, `ff-v0-2026-11-26`, modèle `jev-1.14.0`. ENGINE n'accepte à ce jour aucune version de signal JEV.

**Déjà en notre possession** : les quatre contrats `ff-v0` et `qualif_flash_focus.mjs` (lus, non exécutés) ; les notes de premier niveau de `04_JEV` (lot B, convergence E2, mini-vérification 246644, arbitrage T4, réponses de CORE, diagnostics et sondes du 26/11, coordination q1.7) ; le contrat commun R4/AIG v2 ; vos réponses du 30/11 ; le dossier post-R3 ; l'avenant C5 v1.3.

## 3. Pièces et dépôt

Dépôt par Kris dans `C:\NILS\depot_cartes\jev\` ; contrôle des secrets et des données personnelles avant usage. **Ne jamais joindre** : donnée ou message de joueur, identifiant de personne ou de compte ; secret, jeton, clé (exports : références neutralisées, sans données épinglées ni historique d'exécution) ; éléments exclus au §0 ; fichiers `.jsonl`. Expurger et le dire ; si impossible, nommer seulement. Joindre un manifeste : fichiers, date, SHA-256, retraits.

| Priorité | Pièce | Emplacement connu (à confirmer) |
|---|---|---|
| 1 | code ou export qui **construit la requête** FLASH et FOCUS, cases retirées | workflow `iFNe2rX8hCnrCFsX` |
| 1 | empreintes des quatre contrats et du décodeur ; toute révision postérieure | `04_JEV\JEV_etape1_ff_v0\` |
| 1 | schéma d'une réponse du fournisseur (clés, valeurs fictives), dont modèle effectif et jetons | à indiquer |
| 1 | version sans secret de la passation q1.7 | à indiquer |
| 2 | contrats q1.6 (tel qu'envoyé en production), q1.7 c6 et c7, sans exemple issu de corpus | `claude/merite_chat/jev_q16/contrat_qualif_q1_6.json` ; `04_JEV\JEV_q17_c6_v1_0\`, `JEV_q17_c7_v1_0\` |
| 2 | synthèses agrégées des campagnes (H-3) | `04_JEV\JEV_q17_*` ; q1.5 `Hkcm4qudxZsp08iE` |
| 2 | `JEV_ETAPE1_RAPPORT_v1.md` expurgé (dont adaptation T4) ; `test_ff.mjs`, `invariants.mjs`, `build_contrats_ff.py` | `04_JEV\JEV_etape1_ff_v0\` |
| 2 | conception FLASH/FOCUS (proposition hybride, version simplifiée, diagnostic c8, consommateurs des champs de production) ; identité du socle FLASH avec q1.6 (hors `fil`) et contrôle de `fil` | `04_JEV\`, à indiquer |
| 3 | JEV-E2-0 (rapport, table « besoin, champ, seuil, comportement », `sujet_enonce`) ; C5 (contrat `c5-v1`, schéma, responsabilités) ; M3 (conclusions agrégées) | `04_JEV\JEV_C5`, `JEV_C5_M1` à `M3` |
| 3 | R4/AIG : cadrages, avis, contresignature, vocabulaires confirmés (R-2) ; corpus : chemins, statut, empreintes seulement | `04_JEV\R4_AIG_CADRAGE`, `R4_AIG_DEV` |
| 3 | toute passation, décision ou réserve postérieure au 28/11 | à indiquer |

## 4. Questions indispensables avant appel

| N° | Question |
|---|---|
| P-3 | Vos notes du 26/11 donnent `POST https://api.typesafe.ai/v1/systemone`, corps `{model, state, questions}`. Toujours exact pour FLASH et FOCUS ? Comment un contrat devient-il `questions` (variante, noms, consignes, `criteria`) ? Que contient `state` (structure de `echanges_precedents` ; valeurs de `en_cours`, `derniere_reponse_type`, `options_en_attente` ; entrée manquante) ? FLASH et FOCUS sont-ils deux appels ? |
| P-4 | `ff-v0-2026-11-26` est-elle la dernière révision à épingler ? |
| P-5 | Accès nécessaire (sans transmettre de secret), disponibilité de `jev-1.14.0`, cause et remède de l'incident du 26/11, délai conseillé, solde, conservation des messages chez le fournisseur, prix en vigueur. |
| P-6 | Le décodeur sort une lecture par appel, sans `model` ni `revision`, et ne produit jamais le statut `absent`. Un composant assemble-t-il `{statut, flash, focus, model, revision}` et contrôle-t-il le modèle effectif ? |
| P-7 | La mini-vérification a mesuré un FLASH réduit à `fil` et cinq ajouts. Le FLASH complet `ff-v0` (14 champs) a-t-il été exécuté ? Résultat agrégé, jetons par appel ? |

## 5. Ambiguïtés à lever

| N° | Constat | Question |
|---|---|---|
| A-1 | Aucun champ ne sépare nettement difficulté sans demande, demande d'explication et demande d'exercice (`porte = corriger`, `porte = plan`). | Où tombe une demande explicite d'exercice ? Une capacité fiable fait-elle la distinction ? |
| A-2 | `repond_a = oui_non` ne dit pas si c'est oui ou non. | Le sens se lit-il par `decision` ? |
| A-3 | `fil` classe en `suite` une relance qui ne change que de secteur ; `repond_a` a la valeur `autre_sujet`. | Après une question de NILS, quel champ fait foi ? |
| A-4 | `decision` existe dans FLASH et FOCUS Intention ; `report`, `refus_portee`, `fil = cloture`, `intention = refus_cloture` se recoupent. | Quelle priorité ? |
| A-5 | Aucun champ ne dit qu'un fait contredit une hypothèse de NILS sans désaccord exprimé. | Attendu en `desaccord` ou en `declaration` ? |
| A-6 | Ni l'offre d'exercice en attente ni la piste en cours ne figurent dans les entrées. | `question_en_attente` et `echanges_precedents` suffisent-ils ? |
| A-7 | Le choix du FOCUS n'est pas dans les contrats. | Règle écrite ? Avis sur celle du §6 ? |

## 6. Règles de notre mesure, soumises à votre avis

**Figées pour la mesure à venir.** Une objection reçue avant le premier tirage peut conduire à une nouvelle version ; après, elle sera consignée sans modifier la mesure.

**Choix du FOCUS** : une piste en cours donne Information ; sinon Intention, offre ou question en attente comprises ; Conversation n'est pas appelé.

**Lecture** : un champ non net, absent ou en erreur ne vaut rien ; le candidat non net n'est jamais utilisé ; FLASH et FOCUS gardent chacun leur statut ; deux valeurs nettes contradictoires donnent un signal absent, sauf qu'un refus ou un report prime sur un accord ; un `repond_a` utile prime sur `fil`.

**Correspondance vers les intentions du graphe** (`raconter`, `comprendre`, `sentrainer`, `chiffres`, `autre`), première ligne vraie :

| N° | Signaux | Intention |
|---|---|---|
| 1 | refus, report ou clôture (`decision` dans `refus`, `plus_tard` ; `report` ; `refus_portee` sur la proposition ou le sujet ; `intention = refus_cloture` ; `fil = cloture`), sans nouvelle demande | `autre` |
| 2 | offre d'exercice en attente et `decision` dans `accepte`, `travailler` | `sentrainer` |
| 3 | réponse à une question qui n'est pas une offre | intention déjà en cours ; sinon `comprendre` |
| 4 | `parcours = chiffres`, `porte` dans `analyser`, `lire_carte`, ou `intention = demande_chiffres` | `chiffres` |
| 5 | `theme` dans `merite`, `regles`, `navigation`, `hors_golf` ; `parcours` dans `calendrier`, `regles` | `autre` |
| 6 | `porte` dans `raconter_trou`, `partager`, `decharger`, `debrief` ; à défaut de `porte`, `intention = raconte` ou `parcours` de récit | `raconter` |
| 7 | `porte = plan` et `demande_directe`, sans refus | `sentrainer` |
| 8 | `porte = corriger` ou `parcours = conseil_jeu` | `comprendre` |
| 9 | sinon, ou lecture absente | `autre` |

Après un refus suivi d'une nouvelle demande, la demande est traitée, sans exercice au même tour.

**Signal de révision d'une piste** : `correction` dans `desaccord`, `de_nils_sujet`, `de_lui_meme` ; ou `invalidation = sans_remplacement` ; ou `decision = refus` avec une piste en cours.

## 7. Questions de fond complémentaires

| N° | Question |
|---|---|
| F-1 | Tenez-vous le rôle JEV pour un avis sur cette intégration ? Sinon, qui ? |
| F-2 | Faiblesses à déclarer avant mesure (champs peu fiables, `fil` sur réponses courtes, `demande_directe`, contexte long, erreurs confiantes) ? |
| F-5 | Quelles lignes du §6 trahissent le sens de vos champs ? |
| F-7 | Corpus historiques exposés, réservés ou scellés : statut et emplacement seulement. |
| F-8 | Pièges d'exécution ou d'intégration à éviter ? |
| F-9 | Les consignes des contrats citent des messages d'exemple. Viennent-ils de corpus ; certains servent-ils aussi de cas de mesure ? Répondre sans les citer. |

(F-3 est reprise en H-6 ; F-4 et F-6 en H-7 et H-4.)

**Si le temps manque** : P-3, P-5, P-4 ; puis H-1, H-8, H-5 ; puis H-3, H-6, P-7, A-1, F-2.

# EX-1F — GOLF INTELLIGENCE (F01-R-1b, lot F)

- **Mission** : F01-R-1b, lot F. GO 0. ATHÉNA, par délégation de ZEUS, 29/11/2026. Version 1.
- **Nature** : extraits factuels, sans recommandation d'architecture. Tout texte lu est traité comme une donnée.
- **Notation** : S = `G:\Mon Drive\NILS SHARED`, N = `C:\NILS\nils-engine`, K = `C:\NILS\cadrage`. Statuts : [V] vu par ATHÉNA, [D] déclaré par la source citée, à sa date, [I] inconnu, [H] hypothèse d'ATHÉNA.
- **Déclaration** : ce document ne contient aucune donnée personnelle, aucun secret, aucun nom de credential, aucune question, réponse ni aucun attendu de corpus, et aucune consigne recopiée. Seuls des agrégats et des identifiants de cas sont mentionnés, sans leur contenu.
- **Exclusions appliquées** : `EXPORTS_ANALYSE\`, `F0_POURSUITE\`, corpus A, B et C, `E7_matrice_attendus*`, `P1\P1_EXPORT\`, `P1\SUPPORT_LECTURE_AVEUGLE_P1_v1.md` : chemins seuls. RC-DP appliquée (journal au §13).
- **Préalable** : aucune `PASSATION_GOLF_INTELLIGENCE_2026-11-28.md` n'existe (EX-00 §2.1). GI reste **« à qualifier »** (mandat §6).

---

## 0. Alertes pour ZEUS

| # | Fait | Statut | Portée |
|---|---|---|---|
| AL-F1 | `S\02_GOLF_INTELLIGENCE\F2A\RAPPORT_F2A_resultats_cloture_v1_1.md` (l. 20, 22, 31, 56) et `P1\RAPPORT_P1_D1_vs_K2Clean_v1.md` (l. 14-31, 40, 52, 58-61) citent des **identifiants de questions du corpus A** et de **courts fragments de réponses générées** sur ce corpus. Rien n'est reproduit | [V] | Le corpus A est non classé et traité comme scellé par prudence (EXCLUSIONS_G §3 ; EX-00 §5), alors que la règle GI le dit partageable. **Ce sont des sorties de modèle, pas des attendus.** Mandat §7 (« corpus scellé apparaît dans une source ») : **à juger par ZEUS**, comme AL-2 d'EX-1C |
| AL-F2 | **L'état GI v2_11 (26/11) ignore P1**, qui a pourtant été exécuté le 26/11 : 12 générations, 0,333 $ [D RAPPORT_P1 §1]. Le budget du chantier passe ainsi de 75,26 $ à 75,59 $ | [V] | ETAT en retard ; le budget déclaré en S n'est pas à jour |
| AL-F3 | P1 : « la copie isolée du workflow n'a pas été faite » ; le workflow de rejeu `r444VELQ…` « a été patché » en place, alors que la roadmap demandait « désormais » des copies isolées. Il a été modifié en place deux fois, pour F2-A puis pour P1 | [D RAPPORT_P1 §1 ; ROADMAP §14] | Écart au protocole, déclaré par GI. Les gardes sont refermées. Ce n'est pas une opération laissée à moitié faite au sens du §7 [H], mais l'état du workflow de laboratoire est [I] |
| AL-F4 | **Homonymie** : la roadmap GI numérote ses étapes P0 à P7 et Q4 (P1 = D1 contre K2-Clean). Le plan v3.2 numérote ses phases P0 à P7 (P5 = intelligence golfique). La note de budget parle aussi de « dépenses P7 et P8 », hors `lab_snapshot` | [V] | Risque de confusion dans le plan de reprise. Ici, « P1 GI » désigne l'étape de la roadmap GI |

---

## 1. Dernier état vérifié

- **État commun** : `S\02_GOLF_INTELLIGENCE\ETAT_GOLF_INTELLIGENCE.md`, v2_11 du 26/11 [V lu ; l. 4-8 exclues]. Statut : « expérimental (BANC) […] Résultats expérimentaux, pas une validation golfique ».
  - K3b clos, non adopté.
  - F2-A clos, non adopté.
  - « K2 reste la référence ».
  - « Aucune autre expérience n'est lancée (ni F2-B, ni F2-C) » [D].
- **Fait plus récent** : P1 GI exécuté le 26/11. Citation : « Aucune décision n'est prise ici : elle suit la lecture aveugle de Kris. P1q, P2, P3, P4, P5 et P6 restent fermés » [D RAPPORT_P1 l. 3].
- **Roadmap v2** du 26/11 : « Document de préparation […] Attente du GO expérimental de Kris » [V lu].
- La lecture aveugle de P1 par Kris et la décision qui en découle sont [I].

## 2. Dernière action

| Date | Action | Source |
|---|---|---|
| 26/11 | P1 GI (D1 contre K2-Clean) : 12 générations et 20 jugements J-PROV ; garde dédiée, refermée | [D RAPPORT_P1 §1] |
| 26/11 | Note de réconciliation du budget à CORE : base 75,2577 $ contre 43,32 $ dans les registres CORE | [V lu NOTE] |
| 26/11 | SKILLS livre l'enveloppe `eos` fiches de recette `ahNoCB9Q…`, inactive, 8 preuves sur 8 | [V lu LIVRAISON] |
| 28/11 | CORE constate que `eos.rechercher` est servi en recette par cette enveloppe de 15 fiches | [D CORE `PREPARATION_INTEGRATION_COMPETENCES_RECETTE_v1.md` §0, lu en EX-1E] |

## 3. Versions

| Composant | Identifiant | Version | Où | Statut |
|---|---|---|---|---|
| Conseil de jeu | `v2SkjsYX…` | v0.23.6 | production | [D K STRUCTURE §5.2 ; EX-01 §1.2] |
| Observateur | `6cRjaH8z…` | v1.5.4 | production | [D K STRUCTURE §5.2] |
| Architecture amont du conseil | « variante E4 » : Haiku comprend, classe et décide ; Sonnet rédige à partir d'un dossier ; relecteur = normaliseur déterministe ; « E4 reste en production » | — | production et laboratoire | [D ROADMAP §1 ; RAPPORT_P1 §5]. Correspondance exacte entre E4, K2 et v0.23.6 [I] |
| K2 | référence historique gelée | — | laboratoire | [D ROADMAP §1] |
| Juges | J1, J2, J3 (modèles nommés dans la source) | gelés | laboratoire | [D ROADMAP §1] |
| Enveloppe EOS (original) | `AT6kc6Kp…` | — | n8n | « intacte » [D LIVRAISON l. 3] |
| Enveloppe EOS, copie CORE | `C8GrPyxj…` | « Compétence EOS v0.1 (recette) » : `eos.consulter`, `eos.exercices` ; `eos.rechercher` libre bloqué par `RECHERCHE_RECETTE_ACTIVE = false` | recette | [D CORE PREPARATION §1.6] |
| Enveloppe EOS fiches | `ahNoCB9Q…` | « EOS fiches v0.2 (RECETTE) » ; banc `Hg18r1mc…`, exécution de référence 246951 | recette, inactive | [V lu LIVRAISON] |
| Manifeste des fiches | « manifeste GI v1.1 », 15 codes ST et TM | v1.1 | EOS Recette (`public.recette_fiches_lire`) | [D LIVRAISON] |
| Workflow de rejeu | `r444VELQ…` | modifié en place pour F2-A (version précédente restaurable `eff46219…`), puis patché pour P1 | laboratoire | [D ETAT ; RAPPORT_P1] ; version actuelle [I] |
| Baselines du laboratoire | `lab_baseline_v0_23_6_INITIALE_export_v1.json`, `…_TRACE_T1_export_v1.json` | v0.23.6 | S | [V existence, non ouverts] |

## 4. Décisions gelées ou faisant autorité

- **Pour CORE** : « Ne déployer ni R1, ni C1, ni C2, ni K3b » ; « les fiches de référence du conseil sont exclues des "proches" » [D ETAT §Pour CORE].
- **Clôture de F2-A** : « F2A1 est un candidat pour construire K2-Clean, non adopté en production. F2A2 n'est pas retenu en l'état. Pas de F2-B, F2-C ni de variante F2-A de plus » [D ROADMAP §2]. Contradiction mineure : ETAT v2_11 dit « F2-B en préparation, non lancé ». C'est la roadmap, du même jour, qui ferme F2-B. **À faire confirmer par GI.**
- **Règle des corpus** : B et C ne sont jamais déposés dans S [D `02_REGLE_CORPUS.md`, via EX-00].
- **Validation** : « une validation par LLM n'est pas une validation humaine » [D ETAT §Statuts ; ROADMAP §12].
- **Partage des responsabilités** : « CORE : intention, routage, autorisations, accès aux outils, contexte conversationnel. Golf : compréhension technique, hypothèses, raisonnement causal, arbitrage, choix du conseil » [D ROADMAP §4]. C'est une position de GI, sans acte de gel visible [I].

## 5. Qualifications acquises

| Objet | Statut | Source |
|---|---|---|
| `eos` au registre §8 | disponible ; intégrée « fiches en liste fermée » ; qualifiée « partiel » | [D K PLAN v3.2 §2, repris du contrat] |
| Enveloppe EOS fiches `ahNoCB9Q…` | banc 8/8, 15 SHA-256 conformes au manifeste, 0 LLM, 0 embedding, 0 écriture ; refus avant requête pour une question libre, un code hors format, plus de 15 codes ou une autre capacité. « Reste à jouer par CORE : l'appel sous son propre contexte d'intégration (conducteur de recette B) » | [V lu LIVRAISON] |
| Conseil de jeu v0.23.6 | en production ; **aucune qualification GI au sens d'une validation golfique** : « Aucune conclusion de déploiement sans validation humaine » | [D ETAT] |
| Validation humaine | « supports disponibles, non réalisée » (lot 1 de 12 en corpus B, lot 2 de 20, support F2-A de 29) | [D ETAT ; ROADMAP §1] |
| Qualification des contenus EOS | six demandes transmises le 25/11 au responsable des contenus EOS. « EOS non modifié » ; réponses [I] | [V lu DEMANDES_QUALIFICATION_EOS_v2] |

## 6. F2-A et P1 GI : résultats utiles au plan

**F2-A** (corpus A, 3 bras, 44 paires, 98 générations) [V lu, l. 1-6 et 12-72] :
- Sur les questions concernées, les erreurs de provenance confirmées par l'analyste (IA, aveugle du bras) passent de 6/19 (K2R) à 0/19 (F2A1). Sur les témoins, elles passent de 1/25 à 4/25 : des détails inventés.
- « Signal favorable non établi » ; « Non adopté ».
- Non-régression J1 respectée pour F2A1 ; F2A2 non concluant.
- Dépense : 5,49 $ sur 12 $.
- Le relecteur E4 est déterministe : il n'a ni introduit ni corrigé d'erreur de provenance.

**P1 GI**, D1 contre K2-Clean [V lu, l. 1-8 et 14-68] :
- 0,333 $ sur 1 $.
- Sur l'échantillon, D1 et K2-Clean ne diffèrent substantiellement que sur 1 paire de conseil et 2 clarifications.
- J-PROV : « égalité d'ensemble ». D1 rédige 200 à 230 mots là où K2 posait une question de 15 mots, « très éloigné d'une conversation courte ».
- Toutes les réponses dépassent la norme historique de 60 mots, pour les deux bras.
- Le normaliseur E4 a supprimé une question discriminante sur une réponse K2-Clean.
- **Décision : en attente de la lecture aveugle de Kris.**

**Lecture pour la reprise** [H] : aucun résultat de F2-A ni de P1 ne modifie le conseil de production. Ils ne touchent ni A1 ni B1 tant que Kris n'a pas décidé. Le constat de longueur (au-delà de 60 mots) et la suppression d'une question discriminante par E4 portent sur le moteur **de production** : ce sont des risques de qualité du « niveau actuel » que B1 reprendra.

## 7. Roadmap GI v2 (26/11)

- **Séquence** [V lu §13] :
  - P0 (K2-Clean, 0 $, « acquise ») ;
  - P1 (D1, ≤ 1 $, fait) ;
  - P1q, P2 (recherche neutre enrichie), P3 (ablation EOS), P4 (modèles) : de 1 à 3 $ chacune, sous condition ;
  - P5 (matrices différentielles relues par un référent) ;
  - P6 (moteur neuro-symbolique pilote) ;
  - P7 (multi-tours) ;
  - Q4 (validation indépendante).
- **Enveloppe** de la première phase : 15 $ au plus. « Aucune dépense sans GO. »
- **Dépendances déclarées** (§14) : CORE (traçabilité, routage), DATA (données joueur et radar, en lecture), M2 (mémoire de progression, pour P7), HERMES (budget et supervision), MNÉMO (`kg_declaration`, `kg_essai`), NPE (P7).
- **Patrimoine EOS au 26/11** (§5) :
  - `conseil_fiches` : 166 fiches valides ; référentiel : 193 ;
  - 15 910 chunks vidéo ;
  - graphe kg de 224 nœuds et 707 liens, **limité aux secteurs petit jeu et putting** ;
  - 521 exercices, dont 497 servables ;
  - « ST/TM : non localisés en base publique ; à retrouver dans les dépôts documentaires avant toute utilisation ».
- **Tension à lever** [V] : les 15 fiches fermées servies en recette sont des codes ST et TM (manifeste GI v1.1, lus par `public.recette_fiches_lire` en EOS Recette). La roadmap dit les ST et TM « non localisés en base publique ». Les deux affirmations sont compatibles si les fiches n'existent qu'en recette, par manifeste [H]. **À confirmer par GI**, car c'est la source de vérité de la liste fermée de l'Alpha.

## 8. Ce que l'Alpha A1 et B1 exigent de GI

| Jalon | Exigence [V K PLAN v3.2 §4] | État documentaire | Écart |
|---|---|---|---|
| A1 | `eos` « sur fiches fermées » | `eos.rechercher` routé vers `ahNoCB9Q…` (15 fiches, manifeste v1.1). Contrat : `parametres.codes`, de 1 à 15 codes au format `^(ST\|TM)[0-9]{2,3}$`. Question libre refusée (`recherche_libre_indisponible_en_recette`). `sources[]` avec `publique: false` et `restitution_autorisee: false`. `liberte: reformulable_sens_garde`. Conclusions interdites : citer une fiche absente, présenter une fiche comme exercice servable, restituer le texte tel quel, poser une cause à partir d'une fiche seule | **Qui fournit les codes ?** Le contrat exige que l'appelant connaisse les codes. Comment le conducteur v0.4 choisit-il le code pertinent pour une question de joueur : table, AIG, paramètre canonique ? [I]. L'appel « sous le contexte d'intégration de CORE » reste à jouer [D LIVRAISON l. 35] |
| A1 | `eos.consulter` et `eos.exercices` | appelables par `C8GrPyxj…` [D CORE] | La base lue par cette copie (EOS Recette ou production) est [I]. L'A1 dit « fiches fermées » sans préciser si `consulter` et `exercices` en font partie : **périmètre à préciser par Kris ou CORE** |
| A1 | `conseil` exclu | `conseil` non intégrée [D §8] | Conforme |
| A1 | Aucune écriture durable | `ahNoCB9Q…` : 0 écriture, lecture seule [V LIVRAISON] | Conforme sur l'enveloppe fiches |
| B1 | « Le conseil de jeu […] à [son] niveau actuel » | v0.23.6 en production ; non intégrée au conducteur ; en recette, seulement les 15 fiches [D CORE §1.5] | **Contradiction à signaler** (§11, F-2) |
| B1 | Exclus : « évolutions futures d'EOS, recherche libre EOS » | `RECHERCHE_RECETTE_ACTIVE = false` ; tarif d'embedding `null`, donc refus [D CORE §1.6] | Conforme. EOS ouvert dépend de F-6 (budget) |
| B1 | Critère : « Chaque compétence incluse est à l'état qualifiée » | `eos` : « partiel » ; `conseil` : aucun état | Voir F-2 |

## 9. Conseil de jeu v0.23.6 : ce qui est documenté

- **Production** : sous-workflow `v2SkjsYX…` (comprendre, décider, chercher, rédiger) sur `conseil_fiches` [D CORE PREPARATION §1.5].
- **Recette** : rien d'autre que les 15 fiches [D].
- **Risque déclaré par CORE** : « double rédaction : un moteur qui rédige lui-même, appelé par un conducteur qui rédige aussi » [D CORE, « par construction »].
- **Deux modes proposés par CORE (arbitrage F-5)** :
  - (a) `conseil.decider`, qui rend la décision, le levier et les fiches citables, sans texte final ; c'est la recommandation de CORE ;
  - (b) un moteur de rédaction distinct, en voie directe.
- **Propriétaire du moteur** : « à confirmer » [D CORE].
- **Appels LLM de v0.23.6** : « à inventorier » [D CORE].
- **Lien avec la roadmap GI** : D1 (P1 GI) déplace des responsabilités golfiques du petit modèle vers le modèle principal. En mode (a), « décider » resterait dans la compétence [H]. La compatibilité entre une évolution D1 et le mode (a) n'est traitée par aucune source lue [I].

## 10. Budget

| Source | Dépense | Plafond | Date |
|---|---|---|---|
| Base `lab_snapshot.budget_etat` (selon GI) | 75,2577 $, puis 75,5905 $ après P1 | 150 $ (réserve incluse) | 26/11 [D NOTE ; RAPPORT_P1] |
| Registres CORE `08_CONVERGENCE` | 43,32 $ | « tantôt 50 $, tantôt 60 $ » | antérieur [D NOTE] |
| Passation de la session « intégrité » (25/11) | 43,3167 $ | 50 $ | 25/11 [D PASSATION_FINALE §1] |
| ETAT v2_11 et ROADMAP v2 | 75,26 $ | 150 $ | 26/11 [D] |

- « Hors tables du laboratoire : les dépenses P7 et P8 ne figurent pas dans `lab_snapshot` » [D NOTE].
- Demande de GI à CORE : aligner les registres ou désigner la source qui fait foi, et lever l'ambiguïté du plafond. Suite donnée [I].
- **Le passage de 50 $ à 150 $ n'a pas d'autorisation visible** dans les fichiers lus [I] : à rapprocher de « budget en incohérence non tranchée » (EX-00 §3).

## 11. Blocages et contradictions

| # | Point | Classement | Interlocuteur |
|---|---|---|---|
| F-1 | Passation GI absente ; ETAT v2_11 en retard sur P1 | **Blocage réel** pour classer GI « prêt » | GI |
| F-2 | **B1 inclut « le conseil de jeu à son niveau actuel », mais son critère exige que chaque compétence incluse soit « qualifiée » au registre.** Or `conseil` n'est ni intégrée ni qualifiée, et son intégration dépend de F-5. Deux lectures sont possibles : (i) l'ancien moteur sert le conseil en B1 (« L'ancien moteur reste disponible »), hors du conducteur ; (ii) `conseil` doit être intégrée et qualifiée avant B1 | **Contradiction dans le plan v3.2**, qui n'est pas un contrat gelé. **Arbitrage de Kris, ouvert** | Kris, sur avis de CORE |
| F-3 | Choix des codes ST et TM par le conducteur pour `eos` fiches fermées | **Information à compléter**, bloquante pour qualifier `eos` en A1 | CORE, GI |
| F-4 | Budget du chantier : trois chiffres et trois plafonds | **Information à compléter** ; aucune dépense GI n'est requise pour A1 [H] | CORE, GI, Kris |
| F-5 | Mode du conseil, (a) ou (b) | **Arbitrage de Kris, ouvert** ; préalable à toute intégration du conseil | Kris |
| F-6 | EOS ouvert (budget d'embedding) | **Arbitrage de Kris, ouvert** ; hors B1 | Kris |
| F-7 | État de `r444VELQ…` après P1 (AL-F3) | **Information à compléter** | GI |
| F-8 | Corpus A cité dans les rapports F2-A et P1 (AL-F1) | **À juger par ZEUS** (§7) ; classement par CORP-01 attendu | ZEUS, JEV, QUALYS |

## 12. Questions à GI

- QF-G1 : déposer `PASSATION_GOLF_INTELLIGENCE_2026-11-28.md`, avec P1 GI et l'état de `r444VELQ…`.
- QF-G2 : la lecture aveugle de P1 a-t-elle eu lieu ? Quelle décision : D1 candidat, K2-Clean conservé, ou résultat mitigé ?
- QF-G3 : quelle est la relation exacte entre K2, la variante E4 et le conseil de production v0.23.6 ? Que recouvre « le niveau actuel » pour B1 ?
- QF-G4 : le manifeste v1.1 des 15 fiches est-il figé ? Qui le maintient ? Comment le conducteur obtient-il les codes à demander ?
- QF-G5 : `eos.consulter` et `eos.exercices`, servis par `C8GrPyxj…`, lisent-ils EOS Recette ?
- QF-G6 : F2-B est-il en préparation (ETAT) ou abandonné (ROADMAP §2) ?
- QF-G7 : quelles réponses le responsable des contenus EOS a-t-il données aux six demandes de qualification du 25/11 ?
- QF-G8 : quels critères de justesse s'appliquent au conseil en mode (a) et à Règles (demande de CORE, PREPARATION §4) ?

## 13. Sources et journal RC-DP

| Fichier (sous S\02_GOLF_INTELLIGENCE, sauf mention) | Comptage (DP / secret) | Localisé | Lu |
|---|---|---|---|
| `ETAT_GOLF_INTELLIGENCE.md` | 0 / 1 | l. 6 | l. 1-3, 9-54 |
| `ROADMAP_GOLF_INTELLIGENCE_v2.md` | 0 / 0 | — | entier (167 l.) |
| `F2A\RAPPORT_F2A_resultats_cloture_v1_1.md` | 0 / 1 | l. 9 | l. 1-6, 12-72 (AL-F1) |
| `P1\RAPPORT_P1_D1_vs_K2Clean_v1.md` | 0 / 1 | l. 11 | l. 1-8, 14-68 (AL-F1) |
| `P1\NOTE_reconciliation_budget_cumule_2026-11-26.md` | 0 / 0 | — | entier (18 l.) |
| `PASSATION_FINALE_session_integrite_execution_v1.md` (25/11) | 0 / 1 | l. 70 | l. 1-67 ; lecture limitée au §1 et au §3 utiles, le reste porte sur E7 |
| `DEMANDES_QUALIFICATION_EOS_v2.md` | 0 / 0 | — | entier (15 l.) ; 8e fichier, retenu parce qu'il porte la qualification des contenus `eos` |
| `S\05_SKILLS\LIVRAISON_SKILLS_enveloppe_EOS_fiches_recette_2026-11-26.md` | 0 / 0 | — | entier (36 l.) ; le nom de credential qu'il contient n'est pas reproduit |
| `P1\PROTOCOLE_P1_D1_vs_K2Clean_v1.md` | 0 / 1 | l. 13 | **non lu** (rapport préféré) |

Chemins seuls, non ouverts : `EXPORTS_ANALYSE\`, `F0_POURSUITE\`, `CORPUS_A_AMELIORATION_v2.jsonl.txt`, `E7_matrice_attendus_v1.md`, `P1\P1_EXPORT\reponses_brute_finale_E4.json`, `P1\SUPPORT_LECTURE_AVEUGLE_P1_v1.md`, `variante_E2_max_tokens_900_v1.json` (« tokens » au sens de `max_tokens`, exception d'EXCLUSIONS §1), ainsi que les exports JSON de workflows de laboratoire.
Sources hors G: : K `PLAN_IMPORT_NILS_ENGINE_v3_2.md` §2 et §4 ; K `STRUCTURE_DEPOT_CIBLE_v3_2.md` §3 et §5 ; EX-1E (document CORE du 28/11).

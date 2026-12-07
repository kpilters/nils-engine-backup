# 14 — Avis sur la fin de L0 + L1 de l'agent greffe (06/12/2026)

Lecture seule. Sources : `etat_depart.md`, clone `competitions-api-copie`, branche locale `feat/l1-extraction-comprendre` (81a5ca6) contre `main` (b1e6103), docs de passation et de plan.

## Avis : risque L1 FAIBLE (code), MODÉRÉ tant que le typage et les 4 fichiers ne sont pas vérifiés

## Vérifié (par moi)
- Le commit touche 3 fichiers seulement : `comprendre.ts` (nouveau), `comprendre.test.ts` (nouveau), `index.ts` (-153/+37). `comprehension.ts`, `dates.ts`, `jev.ts`, `llm.ts`, `stopwords_fr.ts` et le widget sont intacts. `VERSION_MOTEUR = "7h"` inchangée. Arbre propre, un seul commit, aucun push (la branche locale n'a pas de suivi distant ; reflog : clone, checkout, commit).
- Comparaison mécanique (indentation retirée) du bloc d'origine de `/v1/recherche` (l. 977–1101 de main) avec le corps de `comprendre()` : identique ligne à ligne, hors injection des dépendances. Ordre des couches, `needLlm`, listes blanches `hors_perimetre`, fusion `spec_date` / `expression_date` / repli, `jours_semaine`, scalaires et tableaux, résolution du lieu, `normaliserForme`, `filtrerCriteresNonJustifies`, `validerCriteres` : aucun écart.
- Écarts de forme sans effet : `Boolean()` autour de `needLlm` ; clé LLM et clé Jev lues dans `buildComprendreDeps`, appelée à chaque requête (même moment qu'avant) ; `llmModele` calculé de la même façon (`LLM_MODEL ?? défaut`, seulement si `source === "llm"`). Les variables du bloc supprimé (`lexique`, `resolveLieuDb`, `jevKey`, `needLlm`) ne sont plus référencées ailleurs dans `index.ts`. `source`, `jevRes`, `llmModelName`, `parsed` restent fournis par la destructuration. Journal (`saveRechercheAsync`, `logCall`) inchangé. Pas de nouvel effet de bord dans `comprendre.ts` (pas d'env, pas de base).
- Node 22.22 présent ; `deno` absent (déclaré par l'agent, cohérent).

## Déclaré, non revérifié par moi
- 9/9 tests passent ; 200 cas du banc v3 identiques en couche 1. Je n'ai pas relancé les tests.

## Ce que le test ne prouve pas
1. Le test des 200 cas compare `comprendre()` (nouveau) à `parseWithLexiqueAndLocations + validerCriteres` (nouveau aussi) : il prouve que l'enveloppe ne perturbe pas la couche 1, pas l'équivalence avec l'ancien handler de main. Mon diff textuel comble cette lacune pour le code ; un test sur le vrai handler n'existe pas.
2. Couches JEV et LLM : simulées seulement. Les tests 2, 3, 6, 7, 8 vérifient quelques chemins, pas la parité complète avec des réponses réelles.
3. Chrono-node remplacé par un stub (repli seulement) et lieux lus dans un cache : les cas qui passent par chrono-node ou par une résolution de lieu hors cache ne sont pas couverts.
4. Typage : `deno check` jamais exécuté. Point précis à surveiller : `buildComprendreDeps(client)` déclare `queryObject: <T>(sql, args?)` alors que `client` (PoolClient, `let client;` non typé) a des surcharges ; les autres fonctions (`getLexique`) utilisent une signature sans `args`. Probable que ça passe, non prouvé.
5. Transpilation Deno de `index.ts` : `index.ts` n'est ni chargé ni testé (il lance `Deno.serve`).

## Risques classés
- Modéré : typage non vérifié ; 4 fichiers non comparés au déployé v24 (à faire par moi, lecture Supabase déjà autorisée).
- Faible : `run-banc.mjs` duplique l'orchestration avec deux écarts connus (narrowing séjour ≤ 7 j ; `appliquerRayonLieu` appelé systématiquement). Le banc n'est donc pas une preuve de parité avec la prod sur ces deux points. À corriger ou à signaler, sans urgence.
- Faible : aucune base de tests préexistante ; les nouveaux tests ne tournent que sous Node (pas Deno).
- Hors code : le dépôt GitHub a été rendu public temporairement pour ma lecture (à repasser en privé) ; `.secrets/cles_partenaires.txt` non protégé par `.gitignore` ; dossier `backup-prod-nils-golf-2026-11-11` non vérifié.

## Périmètre et règles
Respectés : aucun déploiement, aucun push, aucun secret lu (déclaré, rien d'observé qui le contredise), aucun fichier ENGINE ni workflow touché. L'agent n'a pas lu `backup-prod-nils-golf-2026-11-11`.

## L2 : conditions
- (a) GO explicite de Kris.
- (b) Branche d'Antigravity (route interne) poussée par Kris depuis le Zenbook ; l'agent ne la réécrit pas.
- (c) Confirmation des 4 fichiers contre v24 : je le fais.
- Avant le GO : `deno check` (par Kris/Antigravity depuis une machine avec Deno), ou à défaut en accepter le risque.
- Dès que la route interne touche au routeur, le banc v3 « avant/après » devient le critère ; les 200 cas en couche 1 hors ligne ne suffisent pas.
- L3 (déploiement, secret `COMPAGNON_INTERNE_KEY`, version moteur 7i) : action de Kris, système en ligne, GO explicite. Je ne le valide pas. Toute mise en production, test live ou branchement à Fanzone reste décision de Kris, hors périmètre actuel.

## Addendum 06/12 — comparaison des 6 fichiers (GO de Kris pour L2 sous condition)
Vérifié (lecture Supabase `bsshyplwqurmsyvbvybz`, `competitions-api`, version 24, vs `main` b1e6103, comparaison exacte du contenu) : `index.ts`, `comprehension.ts`, `dates.ts`, `jev.ts`, `llm.ts`, `stopwords_fr.ts` = IDENTIQUES. Le point ouvert « 4 fichiers non comparés » est clos. Réserve : le déployé = main, pas la branche L1 ; restent `deno check` et le banc v3 avant/après.

## Addendum 2 — réponse d'Antigravity (Zenbook, déclaré)
Déclaré par Antigravity : branche `etat-2026-12-06` = `origin/etat-2026-12-06` = 21cd8e9 (deux documents seulement). **Aucun code** de la route `/v1/interne/comprendre`, aucune extraction, aucun fichier du moteur modifié, `VERSION_MOTEUR` = "7h", rien déployé. Donc la prémisse « route interne en cours chez Antigravity » (plan, décision 5) est fausse ou périmée : la condition (b) de l'agent greffe n'a pas d'objet. L2 repart de la branche L1 (`81a5ca6`).
Écart de contrat à trancher : Antigravity cite l'en-tête `x-nils-internal-key`, la passation §6 dit `x-nils-interne`. Le plan s'appelle `PLAN_PROJET_…` côté greffe et `PROJET_…` côté Antigravity (simple nommage).
Recommandation : l'agent greffe construit L2 sur sa branche L1 (il a déjà `comprendre()`), Antigravity ne code rien en parallèle (deux extractions en conflit sur `index.ts`).

## Addendum 3 — revue L2 (commit 42ba446, branche locale feat/l2-route-interne)
Vérifié : 3 fichiers (interne.ts 878 l., interne.test.ts 470 l., index.ts +70/-1). /v1/recherche inchangé (3 hunks seulement : import, VERSION_MOTEUR 7i, bloc route interne). Fichiers gelés et widget identiques à main. Route placée avant PARTNER_ACTIF/Origin/quota. Tests relancés par moi : 20/20. INSERT partner.recherches identique en colonnes à celui de /v1/recherche. Lecture SQL : partner.recherches n'a ni clé étrangère ni contrainte sur partenaire_code (PK + CHECK texte ≤ 500) : le risque FK déclaré est écarté.
Écart : l'agent annonce 650 + 355 lignes, réels 878 + 470 (probable ajout après rédaction du rapport). Non revu en détail : traduction §7, §8 (code ~880 l.), exactitude fonctionnelle non prouvée.
Restent : deno check ; secret COMPAGNON_INTERNE_KEY ; comparaison QUALYS (banc L6) ; banc v3 avant/après ; corpus 40 phrases.

## Addendum 4 — clôture L2 (cd1ebf2)
Vérifié : +3 fichiers (banc_interne_dev_40.json, interne.test.ts +45, interne.ts +4/-1) ; fichiers gelés et apps intacts vs main ; tests relancés 21/21 ; arbre propre. Tailles : l'écart 650/878 était une erreur d'estimation de l'agent (déclaré). Dates du corpus recalculées à la main (réf. 04/12/2026) : cohérentes. Réserve : le banc de 40 est écrit et attendu par l'auteur du code (prévu par la passation §8.3), il trouve des bugs (grand prix) mais ne remplace pas un corpus indépendant (QUALYS, L6). À trancher par Kris : D-28 (passé sans dates), D-02 (« aussi » remplace), contrat « autour de moi » (question null, décision du conducteur L4).

## Addendum 5 — deno check (W3, Deno 2.9.8, depuis une copie git archive hors dépôt, --no-lock)
Branche L2 (61953c0) : 1 erreur TS2339 index.ts:666 `interneClient?.release()` (« type never » : variable affectée dans une fermeture). Pas d'erreur sur `buildComprendreDeps`/`queryObject` (le doute principal est levé). Correctif trivial à faire par l'agent greffe (typer `interneClient` explicitement). Incident : un premier essai dans le clone a fait modifier `package.json` par Deno (ajout `workspaces`) ; restauré par `git checkout -- package.json`, arbre propre, aucun commit.

## Addendum 6 — typage corrigé (1399ae0)
Vérifié par moi : diff = 5 lignes dans le bloc route interne d'index.ts (conteneur typé interneState), comportement identique ; tests Node 22/22 ; `deno check --no-lock` sur copie git archive hors dépôt : 0 erreur (exit 0) ; fichiers gelés, apps et package.json intacts ; arbre propre. Point « typage » clos. Reste : banc v3 réel avant/après, corpus indépendant QUALYS (L6), arbitrages D-28/D-02, L4, L3 après fin du projet.

## Addendum 7 — décisions de Kris (07/12/2026)
- D-28 : passé sans dates = fenêtre par défaut des 30 derniers jours, décidée côté `nils_calendrier` (la route continue d'envoyer `sens: passees` sans dates).
- D-02 : « aussi » remplace la formule précédente (passation §8.1), pas d'union.
- « Autour de moi » : route inchangée (question null) ; tournures de proximité détectées dans interne.ts seulement ; le conducteur L4 utilise la position si elle est envoyée, sinon pose une question de ville.

## Addendum 8 — proposition de ZEUS (L4) et décision de Kris (07/12/2026)
Avis expert : plan solide (conducteur gelé, copie de recette, MOTEUR_PARTAGE, repli OpenAI, timeout 5 s, pas de secret ni de position envoyée, banc 2 étages). Trois corrections : (1) mode dégradé = second appel `comprendre()` séquentiel sur precedent.message (vérifié interne.ts) → pire cas > 5 s ; conserver calendrier_precedent ou chiffrer ; (2) « autour de moi » mobile : la position n'est pas envoyée en phase 1, contraire à la décision de Kris ; (3) L3 avant L4 contredit la règle « pas de mise en ligne avant la fin du projet ».
Décision de Kris : ZEUS peut démarrer seulement l'étape 1 hors ligne (patcheur et tests sur copie locale, réponses simulées), aucune publication n8n, aucun déploiement. L3 reste après la fin du projet, sur GO explicite.

## Addendum 9 — rapport L4 étape 1 de ZEUS (commit 465a1f7, nils-engine)
Vérifié par moi : 0b0ccef intact (diff 0b0ccef..HEAD = ajouts seulement, aucune suppression) ; travail dans engine/alpha/greffe_l4/ ; 11/11 tests relancés ; candidats JSON sans clé ni jeton ; drapeaux MOTEUR_PARTAGE=false et POSITION_AUTORISEE=false par défaut. Déclaré : GUARDIAN VALIDE_HORS_LIGNE, 10/10 suite globale. Écart : le patch modifie aussi le Conducteur RAC (calendrier_precedent + purge à l'oubli), alors que le plan de ZEUS le disait inchangé en phase 1 → à arbitrer par Kris avant toute publication. Chiffrage latence/coût = estimations [D], non mesurées. Le rapport ne traite pas encore la décision « couche 1 seule » dans interne.ts (côté agent greffe).

## Addendum 10 — décision de Kris (07/12/2026)
Accepté : le Conducteur RAC est modifié (candidat hors ligne) pour conserver `calendrier_precedent` et le purger à l'oubli (global ou ciblé). Toujours : aucune publication n8n, aucun déploiement ; publication par ZEUS seulement sur GO ultérieur de Kris. Reste à clore : retour de l'agent greffe sur le mode dégradé « couche 1 seule » (interne.ts).

## Addendum 11 — mode dégradé couche 1 seule (8bd1bc8)
Vérifié par moi : diff interne.ts de 9 lignes (prevDeps avec appelerJev/appelerLlm à null pour precedent.message seulement), interne.test.ts +110 ; fichiers gelés et apps intacts (seul comprendre.ts, nouveau de L1, diffère de main) ; tests 23/23 ; `deno check --no-lock` sur copie git archive : exit 0 ; arbre propre. Déclaré : 21 suites en mode dégradé identiques au nominal (0/21 écart). Limite : les 3 questions précédentes du banc sont couvertes par la couche 1 ; une question précédente nécessitant Jev/LLM perdrait un critère. Cible nominale = calendrier_precedent conservé (ZEUS L4).

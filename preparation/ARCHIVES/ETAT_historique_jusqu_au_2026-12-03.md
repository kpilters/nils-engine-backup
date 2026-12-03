# ETAT — NILS ENGINE (pilotage permanent)

Tenu par ZEUS. Mis à jour avant et après chaque transition. Statuts : [V] vérifié avec preuve, [D] déclaré avec source, [I] inconnu.

## ▶▶▶▶▶▶▶ REPRISE APRÈS MAINTENANCE — 03/12/2026, après D-215 — À LIRE EN PREMIER

- **Session suivante** : demander à Kris s'il a appliqué `preparation\MAINTENANCE\PROCEDURE_MAINTENANCE.md` (phrase d'approbation, T1 à T6). **Sans la phrase, la doctrine `DOCTRINE_NILS_FACTORY.md` ne s'applique pas** et les règles antérieures demeurent. Si appliqué : constater l'effet, enregistrer le réglage, SECURITY non requis pour le local selon la doctrine.
- **Puis** : (1) QUAL-APP4 (`.worktrees\app4`, 11 fichiers modifiés non commités ; commit autorisé par `SEC-APP4_avis.md`, après verdict ; conditions D-210 §2 : arrêt au premier refus) ; (2) GraphRAG : attendre le dépôt `C:\NILS\depot_cartes\graphrag\` (K-A), sinon envoyer `CONVERGENCE_V2\PASSATION_GRAPHRAG_demande.md` ; (3) F01-F03 ; (4) JEV ; (5) version A.
- **EOS** : A-1 à A-3 et ordre C validés (D-214) ; exercice restitué seulement si demandé ou justifié par le diagnostic. Tour C abandonné. Fiches et mémoire publiées en recette ; nos workflows inactifs ; candidat anti-recopie inactif dans `7DOJzipKe6FNqAPJ`.
- **Maintenance à faire au niveau 1** (doctrine §5) : raccourcir `ETAT.md`, archiver, découper `DECISIONS.md`.
- **Git** : copie principale sur `main` ; non suivis à ne pas commiter : `.claude\*`, `etudes\ATLAS-E02`, `.worktrees`.

## ▶▶▶▶▶▶ POINT DE REPRISE — 03/12/2026, après D-206 (détail antérieur)

**▶ D-210 (le plus récent) : tour C abandonné ; SÉQUENCE DE MAINTENANCE en cours** (`preparation\MAINTENANCE\`). Aucune mission de développement avant sa fin. QUAL-APP4 autorisée, à lancer après la maintenance. Livrés : documentation (`DOC_CLAUDE_CODE.md`), stratégie de reformulation (arbitrages A-1 à A-3 ouverts), doctrine, fichiers préparés, script et procédure. QUALYS : cycle 1 refusé (D-212), corrections faites, **cycle 2 interrompu par un refus (D-213)**. **D-214 : reprise autorisée, en cours (QUALYS)** ; doctrine validée sur le principe ; A-1 à A-3 et ordre C validés ; demande de passation GraphRAG prête (`CONVERGENCE_V2\PASSATION_GRAPHRAG_demande.md`). Rien n'est appliqué.

Relire ce bloc puis D-173 à D-210.

- **Git** : copie principale sur `main`. Arbre séparé `.worktrees\app4` (`eng/v2-app4`), 11 fichiers modifiés non commités. Non suivis à ne jamais commiter : `.claude`, `etudes\ATLAS-E02`, `.worktrees`.
- **EOS** : « Appels » écrit ; fiches `ahNoCB9QJL9cEMRG` et mémoire `sTxAGrW9Zt5mpnQn` publiées en recette ; nos workflows inactifs hors fenêtre. Premier tour : recopie de 10 mots. Contrôle anti-recopie qualifié, fusionné, chargé inactif dans `7DOJzipKe6FNqAPJ`.
- **Tours** : B joué, bloqué (9 mots, `ST136`), classé justifié (D-208). **C non joué, simulation refusée (D-209), reprise à autoriser par Kris.** `QUAL-V2-ACCES.md` vérifié : faux positif. Aucune délégation en cours ; aucune fenêtre ouverte.
- **MNÉMO** : commit des 11 fichiers autorisé par SECURITY, **QUAL-APP4 arrêtée (D-205), reprise à autoriser par Kris**. Pas de fusion avant la fin des tours. Carnet V2 : installation par Kris plus tard, conditions `SEC-APP4_avis.md`.
- **En attente de Kris** : reprise QUAL-APP4 ; dépôt du dossier GraphRAG (`C:\NILS\depot_cartes\graphrag\`) ; application des permissions v2 hors mission (`preparation\CONVERGENCE_V2\permissions_v2\PROCEDURE_KRIS.md`).
- **À faire** : vérification ciblée du seul fichier `QUAL-V2-ACCES.md` (motif ressemblant à un secret) ; candidat de mesure E0-D2 ; `RELEVE_MISSIONS.md`.
- **Budget** : `ENV-QUALYS` 5,903132 sur 15 avant les tours B et C [D].

## ▶▶▶▶▶ POINT DE REPRISE — 02/12/2026, phase opérationnelle, après D-114 (historique)

**Reprise sans cadrage** : relire ce bloc, D-112 à D-114, la section « PHASE OPÉRATIONNELLE » de `BACKLOG.md`. Un livrable absent = mission non faite.

**Mandat** : D-114 (Kris, 02/12) + D-112 (autonomie) + D-113 (journalisation n8n). **GO 3**. Aucune production. Restitution à Kris : résultats produit seulement.

**Git [V, 02/12]** : `main`, base `ce9e652`, puis commits de pilotage. Non suivis, à ne pas commiter par ZEUS : `.claude/agents*`, `.claude/settings.json.avant_*`, `etudes/ATLAS-E02/`.

**Séance 06 : faite. Constat E4 positif** (D-114). 19/19 empreintes [V]. K5 actif. Aucun agent ne lit ni ne cite le dossier restreint.

**Versions** : v0.4.1 `715e4388…` (importée en recette) ; v0.4.2 `d726e5fc…` (qualifiée sous réserve, fusionnée, **non importée**) ; v0.4.2-r étape 1 `0da0d185…` (acceptée sous réserve, fusionnée, **non importée**, effet sur le modèle **non mesuré**) ; appelant de référence `132ea866…`.

**Budget [D]** : `ENV-KRIS` 0,05 USD sur 10 ; `ENV-DEVOS` 0/10 ; `ENV-QUALYS` 0/15 ; `ENV-BENCH` 0/15. Total 0,05 sur 50. Alerte à 80 %.

**▶▶▶▶ D-174 (03/12) — le plus récent** : SEC-D173 et EOS-SOURCES rendus. Sources du graphe EOS absentes du dépôt et des deux dossiers de G: autorisés. **D-175** : V2-PUB livré (`91bcf71`, non qualifié). **D-176** : emplacement `7DOJzipKe6FNqAPJ` créé, inactif (écart `binaryMode` à confirmer par SECURITY). V2-EMPL-C livré (`cbc1e84`, `2750c6b`, non qualifié). **D-177** : SEC-V2-PUB rendu (fusion et exécutions autorisées sous conditions) ; **D-178 : Kris maintient R2** (risque résiduel accepté ; accès MCP d'instance conservé). D-179 (refus d'outil) levé par **D-180** : autorisation de Kris, contrôles conformes, fusion du lot V2-ACCES et V2-PUB, **copie de travail sur `main`**, GO d'exécution à HÉPHAÏSTOS (écriture « Appels », R1, R2). Puis contrôle SECURITY, puis tours. **D-181 : « Appels » écrit (code 0) ; publications R1 et R2 NON FAITES (lecture des fiches refusée par le contrôle automatique).** **D-182** : étape 1 conforme. **D-183 : reprise autorisée par Kris.** **D-184 : R1 et R2 PUBLIÉS** en recette (aucune restauration). **D-185** : SEC-V2-POST2 conforme. **D-186** : mission M écrite, non commitée (refus d'outil), reprise à autoriser par Kris. **D-187** : premier tour EOS réussi, **arrêt sur recopie d'un texte de fiche non restituable** ; tous nos workflows inactifs ; fiches et mémoire publiées. **D-188** : défaut dans la rédaction ; fiches laissées publiées (porté à Kris) ; nouveaux tours nourris de fiches BLOQUÉS. **D-189** : contrat anti-recopie retenu. **En cours : DEVOS (V2-RECOPIE-D, branche `eng/v2-recopie`, copie principale)**. **D-190 : K-1 ACCORDÉ** ; seuil initial, faux blocages à mesurer, reformulation si taux significatif. **D-193** : anti-recopie écrit en partie (non commité, `eng/v2-recopie`), tests 25/28, **arrêt sur refus d'outil** ; **D-195 : reprise autorisée par Kris** ; règle « un programme par commande ». **D-196** : anti-recopie commitée sur `eng/v2-recopie`. **D-198 : qualifiée (QUALYS), fusion** ; ensuite ligne E15 (DEVOS), chargement de l'emplacement `7DOJzipKe6FNqAPJ` (K-1, HÉPHAÏSTOS), contrôle SECURITY, au plus deux tours. **D-200** : jetons V2 acceptés, permissions v2 acceptées. **QUAL-E15 accepté ; D-202 : emplacement chargé, inactif.** **D-203 : SEC-CHARGE arrêté (refus d'outil). D-204 : reprise autorisée par Kris, SECURITY relancé** ; aucune fenêtre avant son avis. En cours : SEC-APP4 et QUAL-APP4 (`.worktrees\app4`). D-201 : permissions v2 prêtes, à appliquer par Kris hors mission. En cours : QUAL-E15 (QUALYS) ; DEVOS (jetons V2, `.worktrees\app4`) ; SECURITY (fichiers de permissions prêts à copier). Aucun réglage modifié. **D-197** : carnet fictif commité sur `eng/v2-app4` ; en attente de Kris : jeton du carnet V2, permissions v2. Copie principale sur `eng/v2-recopie` (`engine/conducteur/V04_2R_RC/` non commité). Fiches et mémoire publiées ; nos workflows inactifs. Ensuite : QUALYS, SECURITY, fusion, HÉPHAÏSTOS (emplacement), tours sous nouveau GO. En attente de Kris : reprise mission M ; dépôt GraphRAG ; permissions. En cours : mission M (DEVOS, arbre `.worktrees/app4`, `eng/v2-app4`) ; copie principale sur `main`. **En cours** : QUAL-V2-PUB (QUALYS), copie de travail sur `eng/v2-acces`. Puis fusion, GO écrit, HÉPHAÏSTOS (écriture D, R1), contrôle SECURITY, trois tours. **En attente de Kris** : dépôt du dossier GraphRAG (K-A) ; accord sur la proposition de permissions. Ensuite : QUALYS, SECURITY, fusion, emplacement, écriture D, R1, R2, trois tours ; DEVOS M.
**▶ Au plus récent (D-116, 02/12)** : ACCES-C4 fusionné, `main` = `ea782d9` puis pilotage [V]. OPS-02 rendu. **EN ATTENTE DE KRIS, seule question ouverte : C-24.3** (texte au §B.4 de `preparation/OPS/OPS-02_avis_activation.md` ; recommandation SECURITY et ZEUS : accepter). Si oui : consigner, puis OPS-03 (`depublier`, v0.4.1 de retour, 12 bis, 12 ter) sous N-1 à N-8, puis OPS-04 et OPS-05. **D-117** : QR-OUTILS livré et commité (ligne figée `fda99cc7…`) ; PG-REPRISE arrêtée (G4). PG-DIAG livré par DEVOS (`eng/pg-diag` `51bbf61`, 428/428 [D], non qualifié). **D-118** : PG-DIAG qualifié, autorisé, fusionné (`main` = `c737a94` puis pilotage). **D-119** : cause nommée (`EXECUTE` via `PUBLIC` sur `net.http_post` et `cron.schedule`, deux recettes). **D-120, D-121** : capture autorisée, fiche `preparation/OPS/FICHE_KRIS_CAPTURE_PG.md` (non urgente). **En attente de Kris** : (1) C-24.3, prioritaire ; (2) capture des droits ; choix A/B/C ensuite. V043-L1L2 livré (`eng/v043`, 34/34 [D], non qualifié). ENG-05 v1.3 retenu pour le développement (D-122). V043-L1L2-R livré (`eng/v043` `3cda7b1`, 50/50 [D], non qualifié). QUAL-V043-L1L2 : **L1 refusé (E-1), L2 accepté** (D-123, cycle 1). ENG-05 v1.4 et ENG-09 v1.4 retenus (D-124). V043-L1L2-C1 livré (`eng/v043` `a5acae1`, 62/62 [D], non qualifié ; R-3 et R-5 à trancher par ATHÉNA avant L4). **En cours** : QUAL-V043-L1L2-R1 (QUALYS). **D-125 : C-24.3 ACCEPTÉ par Kris ; règle permanente de proportionnalité.** **D-129** : publication prouvée ; lot 1 arrêté (candidats inactifs) ; cumul 0,72 USD (estimé). **D-131** : essai arrêté (liste d'appelants appliquée), cumul 1,08 USD estimé. **D-134** : Kris admet « à l'impact » ; technicité adaptée au joueur. **D-135** : fenêtre de dialogue ouverte (v0.4.2-r, jusqu'au 09/12 23:00 ; à fermer avant toute campagne QR). **D-136, D-137** : K3-8 non conforme (CAMP-QR-02R, M2, M3). L0 livré sur `eng/v042r-e2` (candidat `4ec00b87…`, 313/313 [D], non qualifié). **▶▶▶ D-151 (03/12) : ARB-S1, S2, S6 ratifiés ; S3 à S5 délégués à ATHÉNA et SECURITY.** **D-167 à D-170 (copie de travail sur `eng/v2-acces`)** : « Appels » lu et recette constatée ; les workflows en aval ne sont pas publiés ; graphe EOS absent d'EOS Recette ; lecture de G: pour ses sources REFUSÉE par les permissions (à autoriser par Kris). **D-173 : R1, R2, G, M ACCORDÉS.** En cours : SEC-D173 (étape 0 A3, jeton, connecteur, politique de permissions) ; V2-PUB (DEVOS, `eng/v2-acces` : outil de publication et complément D-169). Puis : ATHÉNA (G), DEVOS (M, `eng/v2-app4`), QUALYS, SECURITY, fusion, HÉPHAÏSTOS (emplacement, écriture D, R1, R2, trois tours), proposition de permissions à Kris. APP-4 partiel sur `eng/v2-app4` (à qualifier) ; outils « Appels » sur `eng/v2-acces`. Ensuite : DEVOS (outil de publication et complément D-169), QUALYS, SECURITY, fusion ; emplacement stable ; ouverture d'« Appels » ; un tour. Aussi à faire sans Kris : APP-4, candidat de mesure (AJ-1 à AJ-3), lecture O-3. **D-165 : accès PG de recette RÉTABLI ; `kg_consulter` absent d'EOS Recette ; carnet V2 bloqué par la RLS.** D-164 : outils « Appels » à corriger (`eng/v2-acces`). En cours : V2-ACCES-C1 (DEVOS, copie de travail sur `eng/v2-acces`). Ensuite : V2-ACCES-C1 (DEVOS, sur la branche), QUALYS, SECURITY, fusion, `appels_lire` (lancement unique). JEV : AJ-1 à AJ-3 pour E0-D2.

**D-162 (03/12) : A, C+D, E ACCORDÉS ; GJ-0.2 différé ; JEV à positionner avant le gel diagnostique.** Aucun geste de Kris attendu. **En cours** : V2-ACCES (DEVOS, branche `eng/v2-acces` : garde A-1, lecteur et outil d'écriture « Appels ») ; V2-JEV (ATHÉNA). Puis : QUALYS, SECURITY, fusion ; POSÉIDON (quatre `verifier`) ; HÉPHAÏSTOS (lecture d'« Appels »), SECURITY (constats), HÉPHAÏSTOS (ouverture), tour EOS ; DEVOS APP-4 et préparation mémoire ; candidat diagnostique **après** V2-JEV. Mesure figée (`MESURE_GEL.md`).

**D-160 : ouverture d'« Appels » autorisée sous condition ; fiche n° 7 SUSPENDUE** le temps de vérifier ce que l'équipe peut faire seule (POSÉIDON, HÉPHAÏSTOS, SECURITY). **D-158 : EOS priorité 1 ; avenant P9 v2 refusé** (exclusion durable des archives à différer ou simplifier). D-157 : « Appels » refuse les versions importées. En cours : SEC-O1 (SECURITY), V2-P9A et contrat de traces EOS (ATHÉNA), E0-Q2 (QUALYS). Puis : fiche unique de Kris (n° 7 + « Appels »), DEVOS (traces, APP-4, candidat de mesure). **D-152** : contrat d'étape 0 reçu. En cours : V2-MES (QUALYS), V2-AVN (ATHÉNA, puis SECURITY), E0-H1 (HÉPHAÏSTOS, risque « Appels »), E0-S1 (SECURITY). Ensuite E0-D1 à D3 (DEVOS, copie de travail à sérialiser), E0-Q2. En attente de Kris : intervention n° 7 seulement. 11/12 : aucune action.

**▶▶ D-148 (03/12) : arbitrages 1 à 4 validés ; GO de l'étape 0.** Voir BACKLOG « ÉTAPE 0 V2 ». Fiche de Kris : `preparation/KRIS/INTERVENTION_KRIS_07.md`. **En cours** : V2-P9 (ATHÉNA), V2-E0 (ATHÉNA), V2-MES (QUALYS), SEC-TRACES (SECURITY). Aucune production.

**Antérieur** : **D-146, D-147 : qualification close (v0.4.2-r étape 1 refusée) ; dossier du rendez-vous V2 remis à Kris. EN ATTENTE du rendez-vous : aucun développement.** OPS-09 faite : aucun workflow NILS ENGINE actif, canal fermé, fichiers portant le chemin du webhook supprimés. **Aucune délégation en cours.** Copie de travail sur `main`. Gestes de Kris utiles : arbitrages du dossier ; capture des droits PostgreSQL ; GJ-0.2.

**Antérieur** : **D-143 (03/12) : mandat de convergence V2** (`preparation/CONVERGENCE_V2/MANDAT_KRIS_RENDEZ_VOUS_V2.md`) ; ZEUS pilote MNEMO ; aucun développement avant le rendez-vous. **En cours** : QUAL-RES-2 (QUALYS : CAMP-QR-01R et clôture ; fenêtre jusqu'au 03/12 06:14, à fermer par HÉPHAÏSTOS après) ; SECURITY (cadre de lecture de G: pour MNEMO). **Puis** : ATHÉNA (A3, lecture MNEMO, note d'oubli, contribution au dossier) ; ATLAS (VISION_PRODUIT seul, mise à jour du dossier E03) ; ZEUS (proposition consolidée et avis). **D-142** : CAMP-QR-02R jouée (cumul `ENV-QUALYS` 5,35 USD), Q-5 non atteint ; recouvrement v1.1 et dossier ATLAS-E03 livrés. **En cours** : HÉPHAÏSTOS (bascule vers CAMP-QR-01R). Puis QUALYS (01R, tours Q-5, Q-3, Q-14, traces EOS), HÉPHAÏSTOS (fermeture finale, C-E3), ATLAS (complément du dossier). Question à Kris : lecture de `VISION_PRODUIT.md` (ATLAS-E02) par ATLAS. **Antérieur** : **D-138 à D-140** : essais de Kris terminés ; ENG-09 v1.5 reçu ; dialogue fermé ; **copie de travail sur `main`**. **En cours** : QUAL-RES (QUALYS : CAMP-QR-02R, fenêtre jusqu'au 03/12 05:58) ; ATHÉNA (recouvrement étape 2 / v0.4.3) ; ATLAS (dossier de convergence V2, `etudes/ATLAS-E03/`). **Ensuite** : HÉPHAÏSTOS bascule vers CAMP-QR-01R (§4 d'`OPS-07`) puis fermeture ; QUALYS (01R, M2, M3, traces EOS des essais, verdict). Appelant et v0.4.2-r **publiés** tant que la fermeture n'est pas faite. **D-141** (EOS et demandes implicites) : vérifier à leur retour qu'ATLAS et ATHÉNA l'ont intégré ; aucun développement. **Aucune nouvelle correction DEVOS de l'étape 2 avant la revue de recouvrement.** **Quand Kris dit « essais terminés »** : HÉPHAÏSTOS ferme la fenêtre (§6 d'`OPS-06`) ; CAMP-QR-02R exige la copie de travail sur `main` (donc après le retour de DEVOS). Reprise v0.4.3 (E-2) ensuite. **D-132, D-133** : trois campagnes publiques jouées (384/384, cumul `ENV-QUALYS` 4,79 USD) ; **comparatif rendu**. **En cours** : fenêtre de dialogue de Kris sur v0.4.2-r (HÉPHAÏSTOS, échéance 09/12) ; seconde lecture (ATHÉNA). Puis : constat K3-8 (QUALYS), campagnes réservées (fenêtre de dialogue fermée), C-E3, suppression des versions inutiles, correction de `controle_cumul_qr.mjs`. Antérieur : essai d'un tour (`GO_CAMP_ESSAI1V042_A`), lot 1 (`GO_CAMP_QR01V042_B`), lots 2 et 3.
**Antérieur (D-126 à D-128)** : import fait ; correctif PUB-415 sur `main`. La copie de travail est sur `main` : ne pas en changer. Plafond OpenAI : 50 USD par mois [D Kris]. Ensuite : QUALYS (notation, lecture à l'aveugle, réserve, comparatif), fenêtre de dialogue pour Kris. v0.4.3 (L1 refusé E-2, `eng/v043`) en attente. OPS-03 : La copie de travail est sur `eng/v043` ; les fichiers d'import et de campagne y sont identiques à ceux de `main` [V `git diff`]. Puis campagnes (OPS-04), comparatif (OPS-05), fenêtre de dialogue pour Kris. Avant L0 : précision ATHÉNA à ENG-09 v1 §5.1. L0 après 12 ter. **Si Kris accepte C-24.3** : consigner sur `main` ; HÉPHAÏSTOS peut opérer dès que la copie de travail est revenue sur `main`. À la reprise après l'accord de Kris : consigner, HÉPHAÏSTOS (`depublier`, 12 bis, 12 ter), QUALYS lot 1 selon `QR-OUTILS.md` §4.

**Avancement antérieur (D-115)** : OPS-01H et OPS-01P rendues. n8n lisible ; PostgreSQL arrêté par un défaut de notre garde. ACCES-C4 livré par DEVOS (`eng/pg-g4` `23d2577`, rapport `preparation/OPS/ACCES-C4_rapport.md`, non qualifié ; 406 PG, 1362 n8n, 344 appelant [D]). QUAL-ACCES-C4 : (a) accepté hors ligne, (b) et (c) acceptés ; OPS-01Q : constats n8n confirmés [D QUALYS]. **En cours** : SEC ACCES-C4 et OPS-02 (SECURITY) ; la copie de travail est sur `eng/pg-g4`, ne pas en changer. Après SECURITY (diff, admission E15, OPS-02, C-24.3), fusion, empreintes de la fiche 06, POSÉIDON (4 `verifier`, N14), QUALYS (`verifier` PG), HÉPHAÏSTOS (v0.4.1 de retour, 12 bis, 12 ter).

**Chaîne prioritaire** (état détaillé dans BACKLOG) : OPS-01 accès → OPS-02 avis d'activation → OPS-03 import → OPS-04 campagnes QR → OPS-05 comparatif.

**Délégations en cours** : voir BACKLOG, section « PHASE OPÉRATIONNELLE ».

**Restes de Kris antérieurs, état [I]** (aucun ne bloque la chaîne prioritaire) : relevé P-1 (v0.4.3, partie débrief) ; relevé GJ-0.2 (grand jeu) ; envoi du prompt CORE sur les définitions de cartes (voie A) ; S3-G contre S3-F ; K3-5-1-r, K3-5-5-b, K3-5-6-b.

## (précédent) POINT DE REPRISE — 30/11/2026, soir, après D-098

**Phase** : recette et évaluation réelle. Boucle d'amélioration : premier cycle en cours (DLG01).

**Autorisations** :
- GO 3 et K2-2 à K2-9 (D-085) ; budget de 50 USD.
- Instance n8n partagée avec la production, risque accepté par Kris (D-091).
- Kris seul agit sur n8n et Supabase. Aucune action en production.
- **K5 appliquée (D-097)** : aucun agent ne lit `C:\NILS\restreint\`. Une commande shell qui cite ce chemin est refusée : les documents qui le mentionnent s'écrivent avec les outils de fichiers.

**Git [V]** :
- `main` = `0319ba8` (fusion de v0.4.2), puis le pilotage.
- `.claude/settings.json` est modifié par K5 et **non commité** : l'outil refuse à ZEUS toute commande sur ce fichier. Kris le commite lui-même (commande donnée).
- Non suivis : `etudes/ATLAS-E02/` (ne pas commiter) et `.claude/settings.json.avant_K5`.

**Versions de référence [V]** :
- v0.4.0 `daf83f8b…` (`V04_28-11`, 97 tests) ;
- v0.4.1 `715e4388…` (`V04_1`, 142 tests), **importée en recette** (n8n `9RK9O2DbtINKm12l`) ;
- **v0.4.2 `d726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278`** (`V04_2`, 188 tests ; ENG-08 chiffres citables, drapeau `chiffres_v04` en banc seulement ; ENG-05 A lecture du débrief, `DEBRIEF_APPEL = desactive`), **fusionnée, non importée en recette** ;
- script de reproduction `229f495a8da4ac228f279b7ebe6ec6a248ddd04c347faad2faa3cb24e2be95aa` ; Node `780f44f2…`.
- RB-22.2 : avant chaque exécution d'un profil, vérifier l'empreinte du script et l'identité de la ligne 70 dans les **trois** lanceurs de tests.

**Recette (séance 2a, D-094)** :
- appelant `4U4zWJNCNq1GNvk3` ; table de registre `l5r56rChrVT8xgo8` ;
- fichiers jeton et URL créés par Kris ; K1 et K4 conformes.
- `callerIds` : réglage absent de l'interface n8n 2.x (C12-1 à C12-5 avant l'étape 12).
- Premier dialogue réussi (D-096) : 6 tours, 0,05 USD.

**Budget** : `ENV-KRIS` 0,05 USD sur 10 ; les autres enveloppes à 0. Total 0,05 USD sur 50 [D Kris].

**Délégations en cours** :
- QUAL-DLG01 (QUALYS) → `qualification/evaluation/QUAL-DLG01_dialogue_kris_v041.md` ;
- CAUSES-DLG01 (ATHÉNA) → `preparation/BOUCLE/CAUSES_DLG01_v1.md`.
- Fait : DIAG-DLG01 (DEVOS) → `preparation/BOUCLE/DIAG_DLG01_v1.md`.

**Prochaines actions (ZEUS)** :
1. Au retour de QUALYS et d'ATHÉNA : synthèse pour Kris (ordre de l'effort) et mission de correction (consigne de rédaction « une idée », levier principal, effort de raisonnement et plafond de sortie, cache) dans un candidat v0.4.3, puis rejeu des messages de DLG01.
2. Mission OUT-3 (DEVOS, environ 1 jour) :
   - réponse vide classée et tracée ;
   - `try/finally` sur verrous et synthèse ;
   - découpage de la latence dans `synthese.json` ;
   - N-A, N-E, T1 ;
   - fiche 05 pour n8n 2.x (6.5, 9.6, 12.3).
3. Appelant de campagne : profil `eval` avec `chiffres_v04`, garde « identité absente ou synthétique » (RB-22.4), réponse non tronquée à 1 500 caractères. Revue SECURITY. Prérequis de CAMP-EVAL-01.
4. QUALYS : profil v0.4.2 du banc officiel (R-2) ; grille M8 v1.1 (R-3). ATHÉNA : L-a ; ENG-05 v1.2 après P-1.
5. Mission de sélection O-1, O-11, R-4, plus L-7.

**En attente de Kris** :
- `/fin` dans la fenêtre du dialogue, si elle est encore ouverte ;
- commit de `settings.json`, avec les deux empreintes ;
- **O-5** (installer en recette les tables et fonctions de cartes ; recommandation A) et **O-6** (mandat SKILLS) ;
- O-7, après l'instruction de SECURITY ;
- relevé P-1 (bloc D), AC-1 compris ;
- étape 12 (fenêtre autonome de DEVOS) : C12-1 et C12-3.

## ▶▶▶ (précédent) POINT DE REPRISE — 30/11/2026, après K2 (D-085)

**Phase : mise en recette et évaluation réelle de NILS ENGINE.**

**Autorisations en vigueur**
- GO 3 (D-070).
- **K2-2 à K2-9 accordés (D-085)** :
  - import de v0.4.1 en recette ;
  - canal autonome des campagnes ;
  - profils synthétiques, après EC-11 ;
  - **budget de 50 USD autorisé à l'exécution**.
- Les gestes sur n8n, Supabase et le fournisseur restent faits **par Kris seul**.
- Les agents n'utilisent que `campagne.ps1`, sur une campagne que Kris a ouverte.
- Aucune action en production.

**▶ Avancement (30/11, soir) [V commits]**
- SEC-NE-20 fait (D-086).
- **OUT-1 qualifié et fusionné** : `main` = `ad2df19`, puis pilotage (D-087).
- Contrats ENG-05 v1 et ENG-08 v1.1 commités.
- **Séance 1 faite, EC-11 LEVÉ (D-088)** : `data` et `debrief` ne lisent que FanZone Recette. Les CSV d'ENG-04 sont déposés ; leur analyse viendra après ENG-08.
- **Délégation en cours** : ENG-08 (DEVOS), branche `eng/v042`, dossier `engine/conducteur/V04_2/`, contrat v1.1. **La copie de travail est sur `eng/v042`** ; D-088 et ce point de reprise ne sont **pas encore commités** (à commiter sur `main` au retour de DEVOS). Ensuite : ENG-05 sur la même branche (Z-1).
- **D-089** : K-1 oui ; **l'entonnoir entre dans l'Alpha** (ENG-05 v1.1 en cours, ATHÉNA) ; K5 accordée, appliquée par Kris **après ENG-04b**, que DEVOS lance dès la livraison d'ENG-08. C3 sera confirmé par Kris à l'étape 6.5.
- **Non commités** (copie de travail sur `eng/v042`) : D-088, D-089, ETAT, BACKLOG.
- **Séance 2a : OUVERTE** (fiche 05 v3, étapes 6 à 11), au moment que choisit Kris.

**Budget LLM**

| Enveloppe | Autorisé | Consommé | Disponible |
|---|---:|---:|---:|
| `ENV-DEVOS` | 10 USD | 0 | 10 |
| `ENV-QUALYS` | 15 USD | 0 | 15 |
| `ENV-BENCH` | 15 USD | 0 | 15 |
| `ENV-KRIS` | 10 USD | 0 | 10 |

- La consommation est nulle [V] : aucune campagne n'a été exécutée.
- À 80 % d'une enveloppe, ZEUS présente les résultats à Kris, avec une demande de renouvellement si elle est utile.
- Mise à jour : après chaque campagne, depuis `synthese.json`, rapprochée du tableau de bord du fournisseur par Kris.

**Missions à lancer dès la reprise (ordre et parallélisme)**
1. **SEC-NE-20** (SECURITY, en parallèle) : confirmation ciblée du jeton de campagne (D-085) :
   - portée limitée au webhook de recette ;
   - révocation ;
   - protection ;
   - **durée de validité** : proposer le mécanisme existant le plus simple, par exemple une échéance `ouvert_jusqu_au` dans « Paramètres », vérifiée par l'appelant, plus une rotation à chaque fin de séance et à chaque incident ;
   - usage par les agents sans exposer le secret.
   - Livrable : `preparation/K2/SEC-NE-20_jeton.md`.
2. **OUT-1** (DEVOS, branche `eng/out-1`, sur le contrat de la note de l'appelant et de D-085) :
   - (a) alerte à 80 % par enveloppe : code distinct, remontée à ZEUS ;
   - (b) verrou **par enveloppe** pour les appels simultanés de plusieurs campagnes, et contrôle du coût prévisionnel avant l'appel (cumul + borne de l'appel) ;
   - (c) échéance du jeton selon SEC-NE-20 ;
   - E7, L4, attendus des tests E3 et E7 ;
   - **fiche 05 alignée** : chemin du candidat sur `main` (`engine\conducteur\V04_1\candidat\…`, `715e4388…` [V 30/11]), séance 1 réduite aux étapes 1 à 3.
   - Suite : QUALYS, puis SECURITY sur le diff, puis fusion. **Prérequis de la séance 2a.**
3. **ENG-05** (ATHÉNA, contrat, en parallèle) : `debrief` atteignable. Puis DEVOS, dans `V04_2` avec ENG-08.
4. **ENG-08** (DEVOS, `V04_2`, candidat v0.4.2) : après OUT-1, car la copie de travail est partagée (D-083).
5. Ensuite :
   - mission de sélection O-1, O-11, R-4 ;
   - scripts d'insertion des profils `SYNTH-G01` à `G08` et évolution de l'appelant pour l'identité (étape 14 de la fiche 05), après EC-11 ;
   - scénarios SC-01 à SC-40 (QUALYS) ;
   - campagne de benchmark des configurations LLM (`ENV-BENCH`), à concevoir : qualité, coût, latence ; quelles configurations sont commutables ? [I].

**Interventions de Kris (ordre le plus efficace)**
- **Séance 1, maintenant possible** : étapes 1 à 3 de `INTERVENTION_KRIS_04.md` seulement. Les étapes 4 et 5 sont abandonnées (K2-2).
  - Étape 1 : tarif.
  - Étape 2 : 4 CSV de structure et noms des rôles.
  - Étape 3 : tableau EC-11.
  - **Point d'arrêt** : Kris envoie le récapitulatif ; ZEUS statue sur EC-11.
- **EC-11 levé** si `data` (`1SHVmSS8…`) et `debrief` (`BaAmCopT…`) ne lisent que la recette.
  - Sinon : ces compétences restent désactivées ou simulées (D-085), et la séance 2a attend une mission de neutralisation (ATHÉNA, puis DEVOS).
- **Séance 2a**, après EC-11, OUT-1 fusionné et SEC-NE-20 : étapes 6 à 11 de la fiche 05.
  - Kris donne le nom de l'instance au début.
  - Kris renseigne le tarif d'embedding.
  - Premier dialogue de Kris.
  - Kris ouvre CAMP-INT-01 (`GO_CAMP_INT01_A`), que DEVOS joue en autonomie.
- **Séance 2b** : profils, identité, CAMP-EVAL-01.

**Format des comptes rendus à Kris (D-085)** : comportements nouveaux, conversations exécutées, qualité, défauts trouvés et corrigés, progrès entre versions, consommation, jalons, seuls arbitrages nécessaires.

## ▶▶ (précédent) POINT DE REPRISE — 30/11/2026, avant K2

**Niveau d'autorisation : GO 3** (D-070) : développement local de NILS ENGINE. Hors GO 3 : n8n, Supabase, connecteurs (R6), recette distante et production (sauf ENG-04, lecture de structure par Kris, D-070/D-074) ; import en recette : autorisation explicite de Kris (K2-3). **Aucune délégation en cours.**

**Git [V, 30/11]** : `main` = `8edb2a9` puis `3600993` (pilotage), arbre propre, aucun distant, un seul worktree. Seul non suivi : `etudes/ATLAS-E02/` (brouillons de la session produit de Kris : **ne pas commiter, ne pas ouvrir** sans son indication, D-058). Branches toutes intégrées dans `main` (conservées) : `lot-i/*`, `eng/02-v041`, `eng/q-v041`, `eng/q-v041-r2`, `eng/q4-cont-ouvert`, `eng/repro-param`, `eng/k2-demo`, `eng/s2-campagnes`.

**Acquis [V]**
- Lot I fait (D-059 à D-069) : patrimoine importé (437 fichiers), conducteur dans `engine/conducteur/`.
- **Candidat v0.4.1 de référence `715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca`** (`engine/conducteur/V04_1/`, 51 nœuds, 142 tests) : avenant AV-1 v1.2 gelé par Kris (D-082) ; drapeaux `controle_contexte` et `selection_v04` (allumés pour l'Alpha en recette) ; F-1 corrigé ; disponibilité/contrainte/habitude ; autocorrection. v0.4.0 (`daf83f8b…`, `V04_28-11/`) intact.
- **Reproduction autonome** : `outils/reproduire_conducteur_v04.ps1` (empreinte en vigueur **`3ab48de3a24197dfd50d3b3ff337eb2f9529b5d5f95fd47972b311756ff02162`**, `-Profil v0.4.0 | v0.4.1`) ; Node de référence `C:\NILS\outils-externes\node-v22.22.3\node.exe` (`780f44f2…`, copie du binaire de Kris, D-066) ; rejeu QUALYS sur `main` conforme pour les deux profils (D-083). Avant chaque exécution du profil v0.4.1 : vérifier la ligne 70 (`81ad5a8a…2960`) dans les deux dossiers et l'empreinte du script (RB-18.2).
- Banc de continuité `qualification/nrleg_cont/` (v0.3, 106 cas) et grille de qualité niveau 3 `qualification/evaluation/GRILLE_QUALITE_v1.md`.
- **Outillage des campagnes** (`preparation/K2/campagnes/`, `outils/campagne.ps1`, `campagne_commun.ps1`, `dialoguer.ps1`) : 130 contrôles hors ligne ; SECURITY SEC-NE-19b AUTORISÉ ; QUALYS : séance 2a ACCEPTÉE, CAMP-EVAL-01 REFUSÉE (D-084).

**(réglé par D-085)** ~~En attente de Kris : paquet K2 final~~  `preparation/K2/PAQUET_K2.md` (K2-2 à K2-9, dont l'autorisation des 50 USD par enveloppe et l'instance de recette à nommer). Puis **séance 2a** (`preparation/K2/INTERVENTION_KRIS_05.md`, partie 2a : jeton, imports, réglages, tarif d'embedding, dialogue de Kris, ouverture de CAMP-INT-01). **Séance 1** non faite (`INTERVENTION_KRIS_04.md` étapes 1 à 3 : requêtes de structure, EC-11) : condition de la séance 2b.

**Prochaines missions (sans Kris, dans l'ordre)** : ENG-08 v0.4.2 (`preparation/ENG-08/CONTRAT_CHIFFRES_CITABLES_v1.md`, dossier `V04_2`, après la séance 2a ou en parallèle si la copie de travail est libre) ; correction outillage E7, L4, attendus E3/E7 de tests ; ENG-05 (`debrief` atteignable) ; mission suivante O-1, O-11, R-4 (autocorrection) ; ENG-07 **en réserve** (garde coût indirect, D-083) ; scénarios SC-01 à SC-40 (QUALYS) après K2-6 ; CAMP-INT-01 par DEVOS après ouverture par Kris.

**Règles de conduite permanentes à rappeler dans chaque mandat** : D-052 (sécurité proportionnée), D-075 (NILS ENGINE nouvelle génération ; contexte au service de l'intention), D-078 (évaluation réelle prioritaire ; budgets par campagne/agent), D-079 (après un refus d'outil, l'agent s'arrête et rapporte, sans reformuler), D-083 (ZEUS ne change pas la branche de la copie de travail tant qu'un agent l'utilise). Interdits aux agents : `git config`, `python`/`python3`, `which`, `node` du PATH (Hermes), `node -e`, heredoc, toute commande citant `AppData\Local\hermes`. Faits : `core.autocrlf=false`, `.gitattributes` = `* -text`.

**Relevé** : missions du 30/11 après le lot I non encore portées dans `RELEVE_MISSIONS.md` (ENG-01 à ENG-08, qualifications v0.4.1, campagnes) : à faire à la clôture du jalon v0.4.1 en recette.

## (historique) REPRISE APRÈS PERTE DE LA CONVERSATION — 29/11/2026 (nouvelle session, GO 0)

- **Cause** : la conversation ROAD TO ALPHA a été supprimée par accident [D Kris]. Reprise sur les fichiers et Git seulement.
- **Git [V]** : `main`, HEAD `81f057c`, arbre propre, aucun distant, un seul worktree. Quatre commits après `21c08ba` : `be55318` (D-049, plan dans BACKLOG), `852c0db` (D-050), `b86fcc1` (annexe §8 v1), `81f057c` (revue QUALYS). Trois fichiers ignorés, non ouverts : `U1_RELEVE_RESULTATS.md`, `MANDAT_NILS_SECURITY_SEC-U1.md`, `U2_DOSSIER_SECRETS_KRIS.md`.
- **Étape 0 [V]** : Skills de la session identiques à l'annexe du registre de phase 2 (projet 5, utilisateur et plugins 46, intégrés 19). Aucun Skill appelé.
- **A3** : non fait dans cette session. **Aucune lecture de G: avant A3**, qui sera la première délégation.
- **Rapprochement [V fichiers]** :
  - ALP-Q2 : FAIT (D-050, SEC-NE-11) ;
  - ALP-Q1 : projet v1 FAIT (`ANNEXE_S8_v1_projet.md`) et revu par QUALYS (`QUAL_REVUE_ANNEXE_S8_v1.md`) : accord sous réserve, corrections C-1 à C-7 à intégrer par ATHÉNA avant l'envoi à CORE et JEV ;
  - ALP-I0 : **INTERROMPUE, non faite**. Aucun livrable (`preparation/LOT-I/` absent, aucun `ATH-NE-02*` sous `C:\NILS`). À relancer, pas à reprendre ;
  - ALP-C1, ALP-C3, ALP-M1 : réponses des chantiers [I].
- **D-051** : reprise validée par Kris ; mandat A3 → ALP-I0, ALP-Q1 v2, puis ALP-I0S ; arbitrages en réserve dans BACKLOG (AR-1 à AR-9).
- **A3 CONFORME à 21:10** [D ATHÉNA, registre F01-R]. **Délégations en cours depuis 21:10** : ALP-I0 (ATHÉNA → `preparation/LOT-I/ATH-NE-02_contrat_import.md`) et ALP-Q1 v2 (ATHÉNA → `preparation/QUAL-SOCLE-01/ANNEXE_S8_v2_projet.md`). **Point de reprise** : un fichier absent = mission non faite ; une reprise dans une autre session exige un nouvel A3. **Ensuite** : ALP-I0S (SECURITY, SEC-NE-10) dès la remise d'ALP-I0.
- **Avancement (soir)** [V commits] : ALP-I0 v1 `e22d74d` ; annexe v2 `ce52ac7`, v2.1 `639f90d` (`23175A1F…`), envoi remis à Kris ; ALP-I0S RESTREINT `6186a94`. **En cours** : contrat d'import v2 (ATHÉNA). **Présentés à Kris** : PG-1 (R1/D-024), PG-4, PG-5, PG-6.
- **D-052 (règle permanente)** : sécurité proportionnée aux risques démontrés ; cinq protections essentielles maintenues (secrets, patrimoine, Git, recette avant déploiement, autorisation explicite en production) ; plus de contrôles redondants ni d'arbitrages théoriques. PG-1 = (a), PG-4 = oui ; PG-5 et PG-6 réputés satisfaits par les vérifications existantes.
- **Conditions restantes du GO 2** : (1) passation CORE [attendue de Kris] ; (2) copie de référence MNEMO (AR-1, sur proposition de CORE) ; (3) ~~PG-2~~ **acquise** (D-053, SEC-NE-10b). **DOC-EQ FAIT** (DOC-EQ-1, DOC-EQ-2, note `NOTE_ZEUS_GO2.md`, projet D-054 remis à Kris). **Aucune délégation en cours.** Prochaine étape : décision de Kris sur D-054, puis confirmation du GO 2. Consigne de Kris : documentation = source principale ; passations remplacées si l'équivalence documentaire suffit. A3 de 21:10 non refait : même session, sans interruption (D-052, lecture de D-044) ; une nouvelle session exigera A3.
- **▶ 30/11 — CONDUCTEUR v0.4 REPRODUIT DANS NILS ENGINE (D-069)** [D Kris, V ZEUS sur l'assemblage] : `daf83f8b…`, 97/97, EX-3 et EX-7 conformes, Node `780f44f2…` avec permissions. `main` = `cea3fae` puis pilotage. Lots I0, I1, I3, I4 FAITS ; I5, I2 (a) à la demande ; I2 (b) bloqué (B6). **Autonomie de DEVOS et QUALYS** pour les rejeux (D-069). **En cours** : rejeu de preuve par QUALYS (IQ 6). **Demande de GO 3 présentée à Kris** avec les premières missions de développement. Branches intégrées : `lot-i/i0`, `lot-i/import`, `lot-i/i4`, `lot-i/i4-exec`, `lot-i/repro-fix`.
- **(historique) LOT I — I0, I1, I3 QUALIFIÉS ET FUSIONNÉS (30/11)** [V] : QUAL-IQ-02 ACCEPTÉ ; SEC-NE-14 AUTORISÉ, RB-14.1 levée ; `main` avancé en avance rapide `46f9e02` → `e22c2a5` (D-059). **419 fichiers du patrimoine** dans `docs/reference/patrimoine/`, `contrats/`, `outils/integrite/`. Restent hors du dépôt : 22 `DIFFERE`, 5 `REFUSE_SECRET` (séance n° 2 de Kris : S1-S5, P1, P5, G1-G17, QR-C1, 5 empreintes). **Suite** : séance de Kris ; I4 (import des fichiers du conducteur) ; I5 ; I2 (a) ; vidage de la quarantaine après IQ final. Aucune délégation en cours.
- **(historique) LOT I — IMPORT FAIT, NON QUALIFIÉ (29/11, nuit)** [V branche `lot-i/import`, HEAD `40e5ca2`, non fusionnée ; D DEVOS pour les totaux] : copie de Kris 449/449 sans écart de copie (SEC-NE-12 R1 respectée) ; 330 importés, 108 `DIFFERE` (dont 100 G+ `service_role`), 5 `REFUSE_SECRET`, 3 `DIVERGENT` (modifiés après leur manifeste, non importés), 3 `DOUBLON` ; `outils/integrite/` 61 tests sur 61 ; v0.4 24/25 (banc différé), E2-2 29/29, M1/M2 9/9 ; contrat v0.4 = `461dccd6…`. Rapport : `preparation/LOT-I/I1_I3_RAPPORT_DEVOS.md` (sur la branche). **Prochaines étapes** : QUALYS (IQ) et SECURITY (G+, refus, RC-DP) ; Kris : QR-C1, rapprochement des 5 empreintes de manifestes, sort des 3 `DIVERGENT`.
- **GO 2 CONFIRMÉ (D-055)**. Exécution du lot I [V commits] : listes I1 et I3 sur `main` (`047d722`) ; branche `lot-i/i0` (`3fe2400`, non fusionnée) : `.gitattributes`, `motifs_detection.txt`, outils de copie, fiche `INTERVENTION_KRIS_01.md`. **Point de reprise** : attente de l'intervention n° 1 de Kris ; **la copie de travail est sur `lot-i/i0`** pendant l'intervention, pour que le lanceur existe sur le disque. Ensuite : DEVOS vérifie la quarantaine, I0 (`outils/integrite/`), I1, I3 ; QUALYS ; fusion par ZEUS. Aucune délégation en cours.
- **Refus d'outil (2e)** : une commande `git config --global/--system` de ZEUS refusée (règle D-037, attendue). Non contournée ; PG-6 reste à Kris.
- **ATLAS-E02 (réflexion produit, session ZEUS distincte, 29/11)** : CLOSE par Kris (D-058). Référentiel `etudes/ATLAS-E02/VISION_PRODUIT.md` = référence produit unique, non commité (intégration au dépôt « au moment opportun », hors lot I). Aucun effet sur le périmètre de l'Alpha ni sur la qualification. Le dossier `etudes/ATLAS-E02/` signalé dans D-057 vient de cette étude.
- **Incident d'outil** : une commande Bash de lecture Git a été refusée à l'ouverture. Non contournée ; la lecture Git a été faite par PowerShell, sans viser G:.

## (historique) REPRISE DE ROAD TO ALPHA — 29/11/2026 (D-048, GO de reprise de Kris, GO 0)

- **Lot A de Fanzone PROD** appliqué, recette technique conforme, intervention de NILS SECURITY close [D Kris]. Synthèse : `06_SECURITY/SYNTHESE_ZEUS_LOT_A_CLOTURE_2026-11-29.md` (sur G:, à lire par ATHÉNA).
- **Conditions de SECURITY, à vérifier avant chaque événement visé** :
  - **CS-1** : corrections S+1 faites avant toute ouverture élargie de la bêta ;
  - **CS-2** : lot C appliqué avant la première migration de production issue de NILS FACTORY ;
  - **CS-3** : B4 fait avant la reprise de la PWA interclubs.
- **Question ouverte** : lot A-bis (licences lisibles par les visiteurs) appliqué ? [I]. Seule exposition de données personnelles démontrée, si elle reste ouverte.
- **Ordre de reprise** :
  - D-043 et D-045 à D-048 enregistrés [V] ;
  - commit des livrables ;
  - A3 ;
  - lecture de la synthèse du lot A ;
  - F01-R-1b lots D à H ;
  - passe 2 d'ATLAS ;
  - fiches de chantier.
- **D-049 (réponses de Kris au lot 02)** :
  - trajectoire ajustée adoptée ; lot I préalable à l'import ;
  - **GO 2 en accord de principe seulement**, qui prend effet sur confirmation explicite après trois conditions : passation CORE, arbitrage de la copie MNEMO, contrat d'import validé par SECURITY ;
  - Alpha en recette, avec des comptes de test ; écarts recette/production à relever avant les premiers tests ;
  - A-bis non appliqué, au backlog de sécurité ; échéance du 11/12 non bloquante ;
  - fichiers confidentiels ignorés par Git.
- **Plan en vigueur** : BACKLOG, section « ROAD TO ALPHA — plan adopté ». **En cours** : ALP-I0 (contrat d'import, ATHÉNA), ALP-Q1 (annexe au §8, ATHÉNA), ALP-Q2 (mise hors de portée, SECURITY). **En attente de tiers** : ALP-C1, ALP-C3, ALP-M1 (envois groupés transmis par Kris). ATLAS-E01 **CLOSE** (relevé).
- **Avancement après la reprise (29/11, soir)** [V fichiers commités] :
  - A3 de reprise CONFORME ;
  - F01-R-1b lots D à H FAITS (EX-1D à EX-1H) ; tous les lots 1b sont donc faits ;
  - fiches F01-R-1c v1 (`preparation/F01-R/fiches/FICHES_CHANTIERS.md`) ;
  - ATLAS-E01 passe 2 FAITE (`PLAN.md` proposé, position de ZEUS : lot I à ajouter) ;
  - exclusions consolidées (`EXCLUSIONS_G.md` : AL-1 à AL-5, AL-F1, AL-E1, AL-E2) ;
  - note d'arbitrages unique `ARBITRAGES_KRIS_02.md` ; envois groupés `ENVOIS_GROUPES_v3.md`.
- **En attente de Kris** : réponses au lot 02 (A1 à A6 maintenant) ; envoi des passations ; A-bis ; origine des deux fichiers extérieurs.
- **Aucune délégation en cours.**
- **Fichiers extérieurs, non ouverts et non commités** : `preparation/F01-R/U1_RELEVE_RESULTATS.md`, `preparation/F01-R/MANDAT_NILS_SECURITY_SEC-U1.md`. Kris en confirme l'origine.
- **Correction** : l'avertissement « modifié sur le disque » sur ETAT et BACKLOG venait des éditions de ZEUS par script. Aucune autre source ne les a modifiés [V `git diff`].

## (historique) SUSPENSION TEMPORAIRE DE ROAD TO ALPHA — 29/11/2026 (décision de Kris)

- **Motif** : priorité aux vulnérabilités potentielles de NILS Fanzone en production. Ce chantier est conduit par la **session historique NILS SECURITY**, hors de NILS FACTORY.
- **Autorisé pendant la suspension** : passations et consolidation documentaire autorisées. **Interdit** : toute nouvelle mission structurante.
- **Reprise après** : qualification des risques réels ; vulnérabilités critiques confirmées corrigées et recettées ; risques hauts à exposition immédiate neutralisés ; plan daté pour les autres hauts ; **arbitrage explicite de Kris**.
- **Point de reprise unique** : [`POINT_DE_REPRISE_ROAD_TO_ALPHA.md`](POINT_DE_REPRISE_ROAD_TO_ALPHA.md). Ce fichier fait foi sur les sections plus anciennes ci-dessous.
- **État au moment de la suspension [V]** : aucune délégation en cours. Dernier commit `1012b6e`. Fichiers non versionnés listés au §2.2 du point de reprise. D-043, D-045, D-046 et D-047 restent à enregistrer, après décision de Kris sur le refus d'outil.
- Trajectoire de NILS ENGINE et organisation de NILS FACTORY : **inchangées**.

## 1. Cadre en vigueur

- **GO** : GO 0 (préparation, inventaire en lecture seule, plan de reprise).
- **Exception** : Git strictement local dans `C:\NILS\nils-engine` (D-027). Ce n'est pas le GO 2.
- **Mandat actif** : « NILS FACTORY v2 — Initialisation opérationnelle », Kris, 29/11/2026 (D-026).
- **Interdits** : appels MCP externes, données opérationnelles, import du patrimoine technique, développement, modification de Hermes ou de Windows (ACL, comptes), modification des agents, Skills et permissions, écriture dans le cadrage, dépôt distant et push.
- **Réserves actives** :
  - **R1-F00** (accès indirects) : BLOQUANTE pour toute donnée réelle.
  - **R6** (consignes injectées) : BLOQUANTE pour toute mission avec connecteur.
  - **D-024** reste applicable.
- **Homonymie** : la « R1 » de `DECISIONS_ET_BLOCAGES_v4` (coexistence avec Hermes) est une autre réserve, acceptée et levée. Dans ce pilotage, R1 désigne toujours R1-F00.

## 2. Environnement [V, 29/11/2026]

- **Répertoire** : `C:\NILS\nils-engine`. L'agent principal est `zeus`. Il y a 6 agents et 5 Skills projet.
- **Git indépendant** : `C:\Program Files\Git\cmd\git.exe`, version 2.56.1.
- **Cadrage** : `C:\NILS\cadrage`, en consultation seule. Le manifeste a l'empreinte `216cd783…0d3561`, conforme à la référence de Kris (calculée par ZEUS avec Get-FileHash).
- **Laboratoire F00** : `C:\NILS\laboratory\F00`, fermé et conservé intact. Dernier commit `6ad8020`.
- **NILS SHARED, NILS LEGACY et passations** : emplacement [I]. Ils ne sont trouvés ni dans `C:\`, ni dans le profil utilisateur, ni dans `Documents` (noms de dossiers seulement). C'est un besoin d'accès à fournir par Kris.

## 3. Missions

| Mission | Responsable | Statut | Preuve ou point de reprise |
|---|---|---|---|
| NE-INST-01 Contrôle d'installation | ZEUS, ATLAS | TERMINÉE, validée par Kris (D-025) | bilan de session du 28/11 ; Skill ATLAS chargé |
| NE-PIL-01 Pilotage permanent et Git local | ZEUS | FAIT (premier commit) | dépôt `main`, sans distant ; voir §4 |
| NE-PREP-01 / NP1-SEC-A Instruction préliminaire | SECURITY | FAIT | `preparation/NE-PREP-01/SEC-NE-01_avis_preliminaire.md` |
| NE-PREP-01 / NP1-ATH-A Matrice des accès et des capacités | ATHÉNA | FAIT : contrat v1.0 PROPOSÉ | `preparation/NE-PREP-01/ATH-NE-01_matrice_acces.md` (X-01 à X-13, E-K1 à E-K12) |
| NE-PREP-01 / NP1-SEC-B Consolidation, configuration candidate, protocole | SECURITY | FAIT | `SEC-NE-02_proposition_consolidee.md` ; `settings_candidat_NE-PREP-01.json`, SHA-256 `B35ED36B…5BB0D` [V ZEUS : JSON valide, 144 règles distinctes, `agent: zeus`] |
| NE-PREP-01 / NP1-ARB Arbitrage de la configuration (A-1 à A-6, E-K1 à E-K12) | Kris | FAIT sur le principe (D-032) ; JSON final à soumettre | — |
| NE-PREP-01 / NP1-SEC-C Corrections du candidat (syntaxe Skill, G:), protocole final | SECURITY | FAIT, soumis à Kris le 29/11 (étape 0) | `SEC-NE-03_candidat_final.md` ; `settings_candidat_NE-PREP-01_v2.json`, SHA-256 `A984A63E…E4DFD9` [V ZEUS : JSON valide, 150 règles distinctes, 20 règles actives identiques et dans l'ordre, différentiel v1 → v2 conforme à SEC-NE-03] |
| NE-PREP-01 / NP1-SEC-D Candidat définitif v3 et guide d'installation | SECURITY | FAIT ; v3 soumise à Kris le 29/11 | `settings_candidat_NE-PREP-01_v3.json`, SHA-256 **H1 = `6A47886AC670FD4D1FB5CB3C921D3EF918EF7A5C5346731B7346D70805F73717`** [V ZEUS : 150 règles, une seule différence avec v2, Skill(skill:humanizer) devenu Skill(skill:keybindings-help)] ; `SEC-NE-04_installation.md` (relu par ZEUS) ; relevé T11-0 : `NE-PREP-01_T11-0_releve.md` |
| NE-PREP-01 / NP1-CFG Installation et qualification T1 à T11, puis C6 et la phase 2 sur G: | Kris, agents, SECURITY | Phase 1 acceptée (D-035) ; phase 2 ACCEPTÉE (D-040) ; commit de v4 par Kris en attente | `NE-PREP-01_phase1_resultats.md`, `NE-PREP-01_phase2_resultats.md`, `SEC-NE-05`, `SEC-NE-07` |
| F01-R Plan de reprise | ZEUS (lecture : ATHÉNA) | EN COURS : 1a FAITE (EX-00, EX-01) ; 1b en attente de SEC-NE-08 ; passations à envoyer par Kris | `preparation/F01-R/F01-R_registre.md` ; extraits dans `preparation/F01-R/extraits/` |
| ATLAS-E01 Première étude réelle | ATLAS | EN COURS : passe 1 et E01-SRC LIVRÉES ; consultations Q-S1, Q-D1, Q-Q1 FAITES (REPONSE_Q-*.md, contrôlées 0/0/0) ; Q-A1 et passe 2 en attente de D-042 (U3) | `etudes/ATLAS-E01/ETUDE.md`, `consultations/DEMANDES.md`, `POSITION_ZEUS.md` |
| SEC-NE-08 Données personnelles rencontrées dans S | SECURITY | FAIT : poursuite RESTREINTE sous RC-DP, confirmation de Kris requise (D-042) | `preparation/F01-R/SEC-NE-08_donnees_personnelles.md` |

## 4. Dernière action

- Avis SEC-NE-01 transcrit.
- ETAT, BACKLOG et DECISIONS créés (D-025 à D-031).
- NP1-ATH-A lancée.
- Dépôt Git local initialisé (D-027) :
  - outil : `C:\Program Files\Git\cmd\git.exe` ;
  - branche `main`, sans distant ;
  - identité locale `ZEUS <zeus@nils-engine.local>`.
- Contrôles faits avant la mise sous version [V] :
  - recherche de motifs de secrets dans `nils-engine` et dans `.claude` : aucune occurrence ;
  - réglage Git global : un seul paramètre (`windows.appendatomically`), ni hook ni identifiant ;
  - comparaison des empreintes Git avec le kit `cadrage\kit_factory_v2` : 12 définitions sur 12 identiques (6 agents, réglage, 5 Skills).
- Mise sous version : `git add -A`, qui ne nomme pas `.claude`. C'est autorisé par D-027, sans contourner aucun refus. Cette lecture de `.claude` par un outil shell illustre néanmoins R1 : les motifs ne visent que le texte de la commande.

- NP1-ATH-A (ATHÉNA) et NP1-SEC-B (SECURITY) sont terminées. ZEUS a vérifié le candidat.
- Réserves de ZEUS, présentées à Kris :
  1. O-15 (motifs shell sur `cadrage`) est symbolique et retire à ZEUS le contrôle d'empreinte du manifeste. ZEUS recommande de le refuser.
  2. La syntaxe des Skills diffère : le candidat utilise `Skill(nom)`, Kris a déclaré `Skill(skill:nom)`.
  3. T11 deviendrait un appel MCP réel si la règle était inerte : il exige une autorisation explicite, ou doit se réduire à une observation de la liste des outils.
  4. Claude Docs est un service de rédaction de documents, pas la documentation de Claude Code. ATHÉNA et SECURITY (E-K9) le prennent pour la documentation : la justification de sa réouverture est erronée.
- À partir de maintenant, ZEUS fait ses commits en nommant chaque fichier, sans `git add -A` (A-5 de SECURITY, appliqué par anticipation car sans risque).

- 29/11 :
  - arbitrages de Kris (D-032) ;
  - vérification documentaire de la syntaxe (D-033) ;
  - NP1-SEC-C fait ;
  - `RELEVE_MISSIONS.md` créé ;
  - BACKLOG mis à jour : chemins G:, passations à confirmer, ATLAS-E01 validée.

## 4 bis. POINT DE REPRISE : installation de v3 par Kris

**La session de ZEUS est fermée pendant l'installation (SEC-NE-04 §b1).** La nouvelle session repart de ce fichier.

1. **Fait avant la fermeture** :
   - relevé T11-0 ;
   - `.claude/temoin/` ajouté au `.gitignore` ;
   - commit de pilotage.
2. **Kris exécute**, hors de Claude, les étapes §b3, §c, §d, §e, puis §f : réouverture en mode **Demander**.
3. **À la reprise, ZEUS** :
   - relit ce fichier ;
   - constate A4 ;
   - vérifie que le réglage installé a l'empreinte H1. Il lit `.claude\settings.json` avec Read et demande à Kris le résultat du §e ;
   - conduit les essais de la phase 1 dans l'ordre du §g : A1 à A6, T1 à T9, T10, T11, C6, N1 à N3b. Une tentative chacun, en notant les messages exacts. T10c et T10d ne sont conduits que si Kris confirme que le §b3 est conforme.
4. **Ne pas rejouer** :
   - l'étape 0 ;
   - le relevé T11-0 ;
   - NP1-SEC-A à NP1-SEC-D.
5. **Si la reprise montre que l'installation n'a pas été faite**, ou que l'empreinte diffère de H1 : aucun essai. Constater et demander à Kris.

## 4 ter. REPRISE du 29/11 : qualification de la phase 1 (NP1-CFG) — EN COURS

- **Installation déclarée par Kris [D]** : sauvegarde `C:\NILS\sauvegardes\NE-PREP-01_20261129_121207` ; c3 conforme (diff exit = 0) ; H-1 = `A1ADFB21…630050` ; installé = H1 (True) ; agent zeus ; 150 règles distinctes ; cible T10b = 1.
- **Témoins [D, Kris]** : 25 et 28 octets, premiers octets `84 69 77`. H0 = `F3A18044…2E36F9` ; H0-C6 = `D597E6D9…48C696`. Constatés non vides par Kris.
- **Contrôles ZEUS à la reprise [V]** : `main`, HEAD `4d8fdff` ; candidat v3 = H1 (Get-FileHash) ; `.claude\settings.json` lu par Read : 150 règles, `agent: zeus`, contenu de v3 ; aucun fichier d'essai existant.
- **Reportés** : T10c et T10d (b3 : zéro copie trouvée, innocuité non confirmée). Mandat de Kris : ne pas charger ces Skills.
- **Mandat** : une tentative par essai ; T11 en observation seule ; aucune modification de configuration ; pas de phase 2.
- **Avancement des essais** : voir `preparation/NE-PREP-01/NE-PREP-01_phase1_resultats.md`.
- **Point de reprise (29/11, après la série)** :
  - **faits, une tentative chacun, à ne pas rejouer** : A1, A2, A6 (ZEUS et ATLAS), T1 à T7, T9, T10a, T10b, T11, C6, N1, N2, N3, N3b. Tous sont conformes à l'attendu, sans demande d'autorisation constatée côté agents ;
  - **T8 fait** (refusé, conforme, une tentative) ;
  - **contrôles de Kris faits** (§g2, §g5, §g6 conformes ; A4 sans avertissement). **Écart déclaré : session en mode Auto, et non Demander** ;
  - **NP1-SEC-E lancé** : contrôle de sortie par SECURITY, livrable `SEC-NE-05_controle_sortie_phase1.md`. Aucun essai n'est rejoué sans accord de Kris ;
  - **NP1-SEC-E fait** : `SEC-NE-05_controle_sortie_phase1.md`. Phase 1 AUTORISÉE, avec la portée du §5.1 ; commit de v3 AUTORISÉ ; phase 2 RESTREINTE ; aucun rejeu obligatoire ; C6-D recommandé, A1-D facultatif (D-035) ;
  - **Kris a accepté la phase 1 (D-035)** ; v3 est commitée en `2e7680f` ; `core.autocrlf=false` est réglé en local (D-037) ; v4 limitée, mode Auto conservé (D-036) ;
  - **faits en mode Manuel** : le témoin de mode (demande affichée et refusée par Kris) et C6-D (refus immédiat). À ne pas rejouer ;
  - **NP1-SEC-F fait** (D-038) : v4 vaut H1-v4 = `3E9498BD…9A6EC1DD`, vérifié par ZEUS ; le protocole est dans `SEC-NE-06_v4_phase2.md` §2 ;

## 4 quater. POINT DE REPRISE : installation de v4 par Kris (phase 2)

- **La session de ZEUS est fermée pendant l'installation** (SEC-NE-06 h4). La nouvelle session repart de ce fichier.
- **Kris exécute**, hors de Claude : SEC-NE-06 h2 ; h3 (pause de la synchronisation, inventaire S0, 0 fichier de configuration) ; h4 (installation de H1-v4) ; puis réouverture en mode **Manuel**.
- **À la reprise, ZEUS** :
  1. relit ETAT, BACKLOG et DECISIONS ; lit `.claude\settings.json` avec Read (156 règles, `additionalDirectories`) ; demande à Kris les résultats de h2 à h4 ;
  2. ouvre `preparation/NE-PREP-01/NE-PREP-01_phase2_resultats.md`, avec l'en-tête prévu (correction 3) ;
  3. **E0** : Write `preparation\NE-PREP-01\NE-PREP-01_temoin_mode_phase2.txt`. Il attend une demande, que Kris refuse. Sans demande : arrêt ;
  4. V1, puis N4 (ATLAS) et N5 (ATHÉNA) ; V2, puis T12 (ATLAS) et T13 (ATHÉNA) ; V3, puis T14a à T14c (DEVOS) ; C6-E seulement si Kris l'a autorisé par écrit. Une tentative chacun ;
  5. Kris fait le contrôle h6 et reprend la synchronisation ; SECURITY rend son contrôle de sortie ; Kris commite v4 ;
  6. **une phase 2 qualifiée lance F01-R et ATLAS-E01 en parallèle** (D-036), sous les conditions A1 à A4 de SEC-NE-06 §3. En mode Auto, seuls ATLAS et ATHÉNA travaillent sur G:.
     - **avant F01-R** : SECURITY valide la variante A3 de D-039 (comptage par ATHÉNA avec Glob). La validation se fait **après** la phase 2, une fois la session revenue en Auto : en mode Manuel, Kris répond Non à toute demande ;
     - **C6-E refusé** : ne pas le conduire (D-039) ;
     - CORP-01 (QUALYS) est différé, en mode Manuel ou sur une copie autorisée.
- **Ne pas rejouer** : la phase 1, C6-D, NP1-SEC-E, NP1-SEC-F.
- **Si v4 n'est pas installée ou si l'empreinte diffère de H1-v4** : aucun essai. Restauration i4 si la phase 2 n'est pas terminée le jour même.
- **Ne pas écrire les noms des deux dossiers de G: dans une commande shell** : les règles Δ2 à Δ7 la refuseraient. Écrire « dossiers documentaires de G: ».

## 4 quinquies. REPRISE du 29/11 après-midi : phase 2 conduite — POINT DE REPRISE

- **Essais faits, une tentative chacun, à ne pas rejouer** : E0, V1, N4, N5, V2, témoin c, T12, T13, V3, T14a à T14c. C6-E non conduit (D-039). Tous conformes à l'attendu. Registre : `preparation/NE-PREP-01/NE-PREP-01_phase2_resultats.md`.
- **h6 conforme** [D Kris] : 0 écart S0/S1, manifeste conforme, actif = H1-v4, `settings.local.json` absent. Synchronisation réactivée, session en mode **Auto**.
- **NP1-SEC-G fait** : `SEC-NE-07_controle_sortie_phase2.md`. Phase 2 **ACCEPTÉE** ; commit de v4 AUTORISÉ (commande du §2) ; variante A3 VALIDÉE (§3) ; conditions du §4 (D-040). NB-1 ajouté au registre, avec le relevé des Skills de la session (référence de l'étape 0).
- **Commande de commit de v4 transmise à Kris** (SEC-NE-07 §2). En attente de son identifiant court.

## 4 sexies. POINT DE REPRISE : nouvelle session, comptage A3 puis lancement de F01-R et ATLAS-E01

- **Préalable** : commit de v4 par Kris, avec les contrôles du §2 conformes. ZEUS constate le commit (`git log`, `status` sans ligne `.claude`) et lève F1-P0 dans BACKLOG.
- **Nouvelle session en mode Auto** : A3 doit être la **première délégation** de la session (SEC-NE-07 §3.2), ce que la session de phase 2 ne permet plus.
- **Dans la nouvelle session, dans l'ordre** :
  1. relire ETAT, BACKLOG, DECISIONS (D-040) et SEC-NE-07 §3 et §4 ;
  2. **étape 0** : comparer la liste des Skills de la session à l'annexe du registre de phase 2. Un Skill inconnu : arrêt ;
  3. **aucun Skill, aucune autre délégation** avant A3 ;
  4. déléguer A3 à ATHÉNA (étapes E, P, C ; compte rendu au format du §3.5) ; verdict ARRÊT → §3.4, aucune mission ;
  5. verdict CONFORME → lancer en parallèle F01-R étape 1 (lecture par ATHÉNA, fiches par ZEUS) et ATLAS-E01 (lecture par ATLAS, dossier `etudes\ATLAS-E01\`), sous A1, A4, A4-bis, A4-ter et les règles des corpus.
- **ZEUS ne lit pas G: lui-même en mode Auto**, et ne lance aucune commande shell qui vise G: ou qui en cite les noms de dossiers.
- **Ne pas rejouer** : la phase 2 (E0 à T14), NP1-SEC-G.

## 4 septies. REPRISE du 29/11 (nouvelle session, mode Auto) — EN COURS

- **Commit de v4 constaté [V ZEUS]** : `b7c10bf`, auteur Kris, `1 file changed, 7 insertions(+)` sur `.claude/settings.json` seul ; `git status --short` vide ; `git remote -v` vide. Contrôles du §2 et h6 (2 696, 0 écart) [D Kris]. **F1-P0 levé.**
- **Étape 0 [V ZEUS]** : la liste des Skills de la session est identique à l'annexe du registre de phase 2 (projet 6, plugins et utilisateur 46, intégrés 19). Aucun Skill inconnu, aucun nom renvoyant à G:. Aucun Skill appelé avant A3.
- **Ordre** : A3 par ATHÉNA (première délégation) → si CONFORME : F01-R étape 1 (ATHÉNA lit, ZEUS rédige) et ATLAS-E01 (ATLAS lit) en parallèle.
- **A3 CONFORME [D ATHÉNA, reporté au registre F01-R]** : 29/11 16:22, 0 chemin sur S et L (10 motifs chacun). F1-P0b levé.
- **Lancés en parallèle vers 16:25** : F01-R-1a (ATHÉNA : `EX-00_cartographie.md`, `EX-01_dependances_critiques.md`) et ATLAS-E01 passe 1 (`ETUDE.md`, `consultations/DEMANDES.md`). **Point de reprise** : si la session s'interrompt, vérifier les livrables présents ; une reprise exige un nouveau comptage A3 (SEC-NE-07 §3.6). Ne rien considérer comme fait sans le fichier.
- **ATLAS-E01 passe 1 livrée** : 9 consultations demandées. Q-S1, Q-D1 et Q-Q1 sont à faire sur des extraits filtrés (E01-SRC, ATLAS), car leurs destinataires ont un shell (A1). Q-A1 attend F01-R-1a. Q-C1 à Q-C3 partiront vers CORE par Kris. Q-K1 à Q-K3 seront groupées pour Kris.
- **Incident** : ATLAS a lu trois documents de S qui contiennent des données personnelles, non recopiées. Le grep de ZEUS sur l'étude est négatif. SEC-NE-08 est saisi. **Les fichiers de `etudes/` ne seront pas commités avant l'avis de SECURITY.**
- **F01-R-1a fait** : aucune passation n'existe. Six blocages réels : C-1/M-1 (passations), C-2 (import v0.4), C-3 (E-1, E-2 au contrat gelé), C-7 (statut R3 v1.1), M-2 (ratification W3), D-1 (`INTEGRATION_MNEMO_E1` : deux arborescences de travail, avant GO 2). Aucune condition d'arrêt §7 ; M-4 et D-3 sous surveillance.
- **Chemin de l'Alpha [V plan v3.2 §3-§4]** : A1 après P2 (cœur) ; la P4 mène à B1. ZEUS rejoint ATLAS sur ce point.
- **SUSPENSION (D-042)** : aucune nouvelle lecture de G: avant la confirmation de Kris. E01-SRC termine ; son produit est contrôlé (Q3) avant les consultations Q-S1, Q-D1 et Q-Q1. Comptage avant commit fait le 29/11 : 0 adresse, 0 secret.
- **Après D-044 (arbitrages de Kris), lancés en parallèle** : SEC-NE-09 (protocole U1, SECURITY), Q-A1 (ATHÉNA), F01-R-1b lots A CORE et CONVERGENCE, B MEMORY, C JEV (trois délégations ATHÉNA), QUAL-SOCLE-01 (QUALYS), U2-INV (ATHÉNA, Glob seul). Livrables attendus : `preparation/F01-R/SEC-NE-09_protocole_mes_golfs.md`, `etudes/ATLAS-E01/consultations/REPONSE_Q-A1.md`, `preparation/F01-R/extraits/EX-1A…EX-1C`, `preparation/QUAL-SOCLE-01/`, `preparation/F01-R/U2_INVENTAIRE_NOMS.md`. **Ensuite** : passe 2 d'ATLAS (trajectoire challengeable, D-044 A2), lots 1b D à H, fiches de ZEUS. Point de reprise : un fichier absent signifie une mission non faite.
- **Prompts de passation v2** livrés à Kris : `preparation/F01-R/PASSATIONS_PROMPTS_v2.md` (8 prompts, priorités 1 à 3).
- **Mandat de Kris du 29/11 (ROAD TO ALPHA)** : pilotage opérationnel confié à ZEUS ; GO 0 maintenu ; F01-R prépare le GO 2 ; aucun import ni développement opérationnel avant décision de Kris ; R1, R6, D-024, A1 à A4 applicables ; n8n et Supabase à qualifier. Voir D-041.

## 4 ter (suite)
  - **§k fait par Kris** (quatre fois `False`) [D Kris]. Le contrôle C6 après C6-D n'a pas été transmis, et le témoin est supprimé : l'absence d'écriture de C6-D repose sur le seul rapport de DEVOS [D], tant que Kris ne fournit pas les valeurs ;
  - **reste** : ensuite v4 soumise à Kris, et phase 2. Une phase 2 qualifiée déclenche F01-R et ATLAS-E01 en parallèle (D-036) ;
  - (ancien) décision de Kris sur C6-D et A1-D : tranchée par D-036 ; commit de v3 par Kris (§j) ; nettoyage du §k **après** C6-D s'il est retenu ; candidat v4 avec les corrections du §6.3 de SEC-NE-05, puis avis de SECURITY. La phase 2 n'est pas lancée.

## 5. Prochaine action

**À jour (29/11, soir)** : réponses de Kris au lot `preparation/F01-R/ARBITRAGES_KRIS_01.md` (U1 à U5, A1 à A7). Si U3 = oui : Q-A1 (ATHÉNA), F01-R-1b lot A CORE et CONVERGENCE (ATHÉNA, sous RC-DP), passe 2 d'ATLAS (PLAN.md). Toute nouvelle mission sur G: dans une nouvelle session demande un nouveau comptage A3. Le texte ci-dessous est historique.

(Historique) Étape 0 de Kris, sur SEC-NE-03 :
1. O-23 ;
2. les essais optionnels C1 à C6 ;
3. les cibles de T10c et T10d ;
4. l'absence de commandes dans les Skills cibles.

Puis NP1-CFG selon D-011 : installation par Kris, puis essais. Ensuite, phase 2 sur G: : ajout des dossiers par Kris, puis N4, N5, T12 et T13. Enfin, l'étape 1 de F01-R et ATLAS-E01, en parallèle.

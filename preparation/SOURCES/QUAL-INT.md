# QUAL-INT : validation fonctionnelle ciblée de la chaîne de la première conversation (INT-Q)

- **04/12/2026**, QUALYS, mandat de ZEUS (D-458, D-466, D-469). Hors ligne, données inventées, modèles scriptés, n8n imité par le banc de DEVOS (double, non qualifié comme n8n). Aucun réseau, base, modèle ni n8n. Aucun commit.
- Contrat : `preparation\SOURCES\AV-GARDES.md` v1 (G-1 à G-7, E-1 à E-4, N-1 partiel), K3 (D-450, D-468), points de ZEUS.
- Candidat : `engine\conducteur\V04_2R_RAC\candidat\workflow_conducteur_v0_4_2r_rac_cand.json`, SHA-256 `973d1ae0…68d28d3`, conforme au mandat. Empreintes des 85 fichiers du périmètre relevées au début et à la fin : **identiques**. Export gelé contrôlé par l'assembleur contre son fichier d'empreintes.
- Indépendance : **fonctionnelle seulement** (même compte Windows que DEVOS). Mes cas sont dans mon espace temporaire de mission, lisible par DEVOS.

## 1. Verdict

**Global : NON prêt en l'état.** Après une seule correction de l'entrée pilote (E-Z1) et sa requalification ciblée (entrée, puis rejeu de la chaîne), la chaîne serait **prête pour mise en service sous les conditions du §4**.

| Composant | Verdict | Motif |
|---|---|---|
| Avenant aux deux gardes (`src\avenant_gardes.js`, deux nœuds du candidat) | **ACCEPTÉ** | G-1 à G-7 rejoués ; mes cas QA (13 violations nouvelles, clés du prototype, casse, espace, `1.5`, booléen, cache minime ; plafonds : messages identiques au gel à coût égal) tous conformes |
| K3 de la rédaction (`src\noeuds\n_preparer_redaction.js`) | **ACCEPTÉ** (banc) | Avec mon propre monde inventé (golfs, villes, nom de personne, courriels, téléphones, liens, 12 compétitions), rien ne part vers la rédaction, la reprise, le complément ni le tour suivant |
| Candidat conducteur `973d1ae0…` | **ACCEPTÉ** (hors ligne) | Reconstruction identique deux fois ; 43/2 ; réglages fermés. Groupe « chaîne » de `run_tests_candidat.js` et `tests\run_tests.js` **non exécutés** (ils chargent `banc\`, interdit) |
| Entrée pilote (`engine\entree_pilote\`) | **REFUSÉ** | E-Z1 ci-dessous : un appel de rédaction payé peut être enregistré comme coût connu nul |
| « Appels » dérivé (`engine\appels\`) | **ACCEPTÉ** | 17/17 sur l'export déposé ; refus avant appel si tarif indirect absent, nul, en chaîne ou sous un autre nom, ou identité non prouvée ; CC-1 sans `membre` ni `fiche` |
| Copie Calendrier (`engine\competences\calendrier\`) | **ACCEPTÉ** (périmètre ciblé) | Identité et alias tenus dans la chaîne ; suite propre (29/29) **non rejouée** : le chemin de l'export n'est pas nommé dans mon mandat |
| Passerelle v1.1 et état sur 03 (`engine\passerelle\`) | **ACCEPTÉ** (périmètre ciblé) | 10/10 et 15/15 ; `essais_d1`, `essais_d2` (v1, inchangés) non rejoués |
| Banc assemblé (`engine\experimentation\`) | **ACCEPTÉ comme instrument** | 17/17 ; imite n8n sans le prouver |

**E-Z1 (bloquant, entrée)** : si la réponse du modèle de rédaction n'a pas d'usage, ou un usage à 0, le conducteur (gelé) rend l'étape `mesure: true` avec des jetons à 0. `Préparer la clôture` l'accepte (`>= 0`) : le tour est validé, l'entrée `etape` porte `cout_usd: 0`, sans `cout_inconnu`. Le coût du tour est sous-compté et la conversation continue. Correction attendue, dans l'entrée seule : une étape dont les jetons d'entrée ou de sortie valent 0 est un coût inconnu. Repro : `cas_qualys_2.js`, cas QD-8b.

## 2. Points jugés

| Point | Résultat | Preuve |
|---|---|---|
| Identité jamais fournie par l'appelant | Tenu. Les champs `membre`, `compte`, `fiche`, `identite` ajoutés au déclencheur, ou un uuid dans le message, ne changent rien. Le modèle des filtres qui ajoute `membre`, `fiche`, `compte` : la copie les retire avant la porte | QD-4, QD-5 ; entrée 16/16 |
| Alias | Tenu. Le compte réel n'apparaît que dans la lecture : jamais dans une requête de modèle, l'état ou la réponse (tous les tours joués). Alias de l'entrée différent de celui de la copie : refus avant le modèle des filtres et avant toute lecture | QD-6, QD-7, QD-8 |
| Refus avant dépense | Tenu pour : tarif absent ou illisible (aucun tour réservé) ; tarif indirect absent (« Appels ») ; coût inconnu au tour précédent ; enveloppe épuisée (dès que l'épuisement est atteint). **Non tenu** pour la voie directe (plafond de tour non contrôlé avant la compétence, limite A8 connue) | QD-12, QC-1, QD-8, QD-13 |
| Coût jamais déclaré à tort nul | **Non tenu** : E-Z1. Tenu côté compétence : les 10 variantes de réponse du modèle des filtres (sans usage, usage 0, nom daté, erreur, exception, cache, texte sans outil) donnent la somme exacte de référence ou `cout_inconnu`. Garde et clôture concordent | QD-8, QB-1 |
| Dépense non comptée | Tours mêlés dont la lecture des filtres n'est pas mesurable : tour libéré, appel payé non écrit, tour suivant servi (limite A2 connue). **Nouveau** : avec un plafond de tour inférieur à la réservation « pire cas » de la garde gelée (≈ 0,123 USD au tarif inventé 2/10, pour un coût réel de 0,027), chaque tour mêlé paie la lecture des filtres puis est libéré, et l'enveloppe ne baisse jamais (4 tours sur 4). Même effet en fin d'enveloppe : le seuil d'arrêt de l'entrée (0,05) est inférieur à cette réservation | QD-11b à d |
| Aucun contact ni nom vers la rédaction | Tenu dans mes cas. Reste l'identifiant de la fiche synthétique envoyé avec l'état de session (A4, connu) | QD-2, QD-3, QD-9 |
| Restitution du texte validé | Tenu : identique à l'octet en voie directe, en tête de la réponse sur un tour mêlé, y compris avec `$&`, `$1`, guillemets, barres obliques inverses et apostrophes typographiques | QD-1, QD-2, `cas_qualys_3.js` |
| Conversation de plusieurs tours | Tenu : 9 tours, identifiant libre, tous validés, version 9, coût total égal à la référence (0,133), restant = enveloppe - somme écrite. Deux conversations : deux états, aucune question de l'une vers l'autre | QD-9, QD-10 |

Défauts de **mon** banc, corrigés au second passage : configuration de requête de rédaction exigée par la garde gelée ; arrondi supposé de `indirect_usd` (le résultat exact 0,01221225 est juste) ; un cas de comparaison au gel mal posé.

## 3. Attendus modifiés par DEVOS

| Source | Modification | Avis |
|---|---|---|
| D-451 | Essais de constat E-2, E-3, E-8, P-1 à P-3 (Passerelle v1) : ils affirment l'écart tel qu'il est | Justifié comme publication d'écarts, pas comme qualification. E-8 levé en v1.1 (10/10). E-3 dépend du refus de la porte : point SECURITY |
| D-457 | Plus de `filtres.membre` dans la CC-2 | Justifié par K3 et INT-C1 §6 ; « Appels » l'accepte (R-1, E12). `RAC-A1` §4 reste à réaligner (ATHÉNA) |
| D-469 | « 45 gelés identiques » remplacé par G-1 | Justifié, sans affaiblissement : 43 nœuds comparés en entier, 2 gardes réversibles au fragment près. Rejoué 18/18 |
| D-469 | 7 nœuds v0.4 identiques au lieu de 8 (AV-GARDES §5) | Justifié par le mandat K3 (D-468). AV-GARDES §5 est à amender (ATHÉNA) |
| D-469 | B-1 : sortie « identique à la base » abandonnée sous K3 | Justifié (divergence voulue). `PREUVES_TESTS_RAC.*` et `run_tests.js` ne sont ni rejoués ni régénérés : la série RAC n'est pas requalifiée |
| D-469 | Banc assemblé : deux essais « BLOCAGE constaté » remplacés | Justifié (comportement changé par mandat) ; couvert aussi par mes cas |
| D-469 | Essais d'entrée complétés du champ `mesure` | Justifié (N-1) ; le cas « `mesure` absent → inconnu » est conservé (E-4) |

## 4. Conditions de mise en service (après correction d'E-Z1)

1. `plafond_tour_usd` au moins égal à la réservation pire cas de la garde, **calculée aux tarifs réels** (appel prévu + reprise possible + cumul), et `enveloppe_usd` ≤ 5. Sinon, chaque tour mêlé est payé et perdu.
2. Plafond de dépense côté fournisseur sur la clé, et rapprochement avec la facture après la session : les tours libérés et la fin d'enveloppe ne sont pas comptés (A2, O-2 ouvert).
3. Nom de modèle rendu observé au premier appel ; sa ligne de tarif et `modele_filtres_rendu` si besoin (O-B).
4. `identite_imposee_porte` ouvert seulement sous l'avis unique, P1 à P4 tenues, dont les essais de refus réels (P4).
5. `historique_reponses` à `false` ; appelant unique pour « Appels », la copie et le conducteur.

## 5. Ne se prouve qu'en réel

n8n : références `$('…')`, boucle d'« Appels », paramètres Postgres, sous-workflows, délais. API réelle : format, usage et cache rendus, nom de modèle. Porte réelle (`nils_calendrier`, refus de `membre`, compte unique). `engine.tour_valider` réel : conservation des `cout_usd` par entrée. Rendu du panneau (Markdown, `mailto:`, `tel:`). Égalité entre tarif déclaré et facture.

## 6. Non exécuté

`V04_2R_RAC\banc\`, `tests\run_tests.js`, groupe « chaîne » de `run_tests_candidat.js` (interdits) ; `essais_enveloppe.js` (chemin de l'export non fourni) ; `essais_d1.js`, `essais_d2.js` ; `conversation.js` (il réécrit le relevé livré). Le chemin de repli K3 (forme inattendue) n'est éprouvé qu'en essai unitaire de DEVOS.

## 7. Commandes (Node épinglé, un programme par commande)

    C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\conducteur\V04_2R_RAC\tests\essais_avenant.js                       (10/10)
    <node> <scratchpad>\int-q\lancer_candidat_sans_banc.js   (run_tests_candidat.js --sans-banc, preuve redirigée)                                (18/18)
    <node> C:\NILS\nils-engine\engine\entree_pilote\tests\essais_entree.js                                                                      (16/16)
    <node> C:\NILS\nils-engine\engine\experimentation\banc\essais.js                                                                            (17/17)
    <node> C:\NILS\nils-engine\engine\passerelle\tests\essais_v11.js                                                                            (10/10)
    <node> C:\NILS\nils-engine\engine\passerelle\etat\scenarios.js                                                                              (15/15)
    <node> C:\NILS\nils-engine\engine\appels\tests\essais_appels.js "C:\NILS\depot_cartes\skills\appels\NILS — Appels v0.1.13-mem (RECETTE E1).json"   (17/17)
    <node> <scratchpad>\int-q\cas_qualys.js ; cas_qualys_2.js ; cas_qualys_3.js   (cas QUALYS ; résultats dans resultats_cas_qualys*.txt)

`<scratchpad>` = `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad` (temporaire : à archiver avant nettoyage si la preuve doit durer).

## 8. Points pour l'avis unique de SECURITY

1. Gardes : G-1 rejoué (43/2, fragment unique, reconstruction identique deux fois) ; aucun contenu de l'export recopié dans mes scripts ou résultats.
2. E-Z1 : coût nul à tort sur une rédaction non mesurée, à corriger avant tout essai.
3. Dépense non comptée : tours libérés, plafond de tour sous la réservation de la garde, zone de fin d'enveloppe. Plafond côté fournisseur indispensable.
4. `tarifs_indirects` et jetons viennent de l'entrée et de la compétence : la garde leur fait confiance. Un tarif sous-évalué élargit le plafond.
5. Identité : le CC-1 transmet à la copie l'alias (session) et la fiche synthétique (`joueur.joueur_id`) ; le compte réel reste dans la copie et la Passerelle. Identifiant de fiche vers la rédaction (A4).
6. K3 tenu dans les cas joués ; résiduels `golf`, `ville`, `ligue` et nom d'épreuve (INT-C1 §6) non jugés vers le modèle des filtres ; texte saisi par le joueur envoyé tel quel.
7. Indépendance fonctionnelle seulement. Pour une recette aveugle : un corpus neuf produit au moment de la recette, hors de portée du développement.

## 9. Fichiers qualifiés (SHA-256)

| SHA-256 | Fichier (sous `C:\NILS\nils-engine\`) |
|---|---|
| `06435f8aac1d70d6bc5a52875bcbee9262e7cabbbdb3dd6524e09190223e64c3` | `preparation\SOURCES\AV-GARDES.md` (contrat) |
| `973d1ae0e0035560960bf433dccf2fc3d110ef1d7cbf85b19a96a9bf168d28d3` | `engine\conducteur\V04_2R_RAC\candidat\workflow_conducteur_v0_4_2r_rac_cand.json` |
| `964b80d96b06200d3024f23119e9cb10a0fec2e4eed873b42268ae81a20ce350` | `engine\conducteur\V04_2R_RAC\src\avenant_gardes.js` |
| `e9dfb1897e8340861261849b9594147dd676fcd32858bab5049cb0355348a7d0` | `engine\conducteur\V04_2R_RAC\src\noeuds\n_preparer_redaction.js` |
| `690d49b94e4821873cdc14419253883ea4f26b08b8662ebfb9ec838e2bb74d58` | `engine\conducteur\V04_2R_RAC\build\assembler_candidat_rac.js` |
| `04b372fe9ab28a3cc4c8a32109c1f239f2463cd9c922143761279f1c61069622` | `engine\conducteur\V04_2R_RAC\tests\essais_avenant.js` |
| `c7d52c5cd0b4ef0e401f8471535e04bf7e0171222df48d48e32281a3d7c7bfc0` | `engine\conducteur\V04_2R_RAC\tests\run_tests_candidat.js` |
| `5ac50774096a8d3ab063623ec76e90938e6b8255a93ba1e1058a0d45ad904971` | `engine\entree_pilote\candidat\NILS_PILOTE_entree_conversation.workflow.json` (refusé) |
| `42267d788ff14f09ab31fb301b2437606b310f22cd18b3e1fa4200a4cc995692` | `engine\entree_pilote\candidat\NILS_PILOTE_entree_manuelle.workflow.json` (refusé) |
| `6b181183cf4f5d3b992fb8a38b29a04a172228c890d84fbb116d580b01289a37` | `engine\entree_pilote\src\n_preparer_cloture.js` (refusé) |
| `339466917b0f0256410504c5b3e4149d63ae3a2173c79ebcf63083c78941df1e` | `engine\entree_pilote\tests\essais_entree.js` |
| `d28b36c42f3740016037e8daf58f8c30ead993bd33fc71c7b7f510f319687796` | `engine\appels\patch\NILS_Appels_INT-D3.workflow.json` |
| `56de844f0eb17156430702469e4fab8dfd700d8a6bad5e9b7fcf5f40b0e2cc03` | `engine\appels\noeuds\preparer_les_appels.js` |
| `a7e4fcc68603d3f95481bd428cceeafe33bb4827b2f54d151697f99f420fa783` | `engine\competences\calendrier\candidat\NILS_ENGINE_Calendrier_passerelle.workflow.json` |
| `10e62d990b17825da984438e37c899e22fd1cd83e2784630a235017d3656ac09` | `engine\passerelle\n8n\NILS_Passerelle_consultation_v1_1_nils.json` |
| `574df770f843c390f4e680d917e4f486e7b3ddc97e7fc8e62a3486387000b2e9` | `engine\passerelle\etat\adaptateur_etat.js` |
| `b59784e96982f71a7d2cc165914447940e2bccdb598c71010df53b7a7374c07d` | `engine\passerelle\etat\double_engine.js` |
| `7b644747707a611edd7ea7fb827d33f5d67384baf10f7094af4ed3787b461298` | `engine\experimentation\banc\chaine.js` |
| `4b3e4a401843821ef613712538e95e9bd2548b9a789322d89db36f695c5bf778` | `engine\experimentation\banc\n8n_local.js` |
| `39de8396a3184657d5adbc4d3ed70f29741b794fd80e5270f73869363fc91e41` | `engine\experimentation\banc\monde_invente.js` |
| `ff1b5c92392e95637c25b24fe1ee828e06bcb067b1bffb3495ed418112bfd388` | `engine\experimentation\banc\essais.js` |

---

# INT-Q2 : requalification ciblée (04/12/2026)

- QUALYS, mandat de ZEUS (D-471 à D-473). Hors ligne, données inventées. Aucun réseau, n8n, base ni modèle ; aucune base locale disponible (`psql`, `postgres`, `docker` absents) : **aucun SQL exécuté**. Aucun commit. Indépendance fonctionnelle seulement (même compte Windows que DEVOS).
- Objet : entrée corrigée (E-Z1, E-1, plancher de plafond de tour) et rejeu de la chaîne au banc assemblé ; mise en service (`engine\mise_en_service\`) pour ce qui conditionne la procédure ; SQL de l'alias (`engine\mise_en_service\alias\`) en lecture.
- Intégrité : 57 fichiers relevés au début et à la fin (entrée, mise en service, banc, contrat, candidat, gardes, état, et les 22 de `EMPREINTES.txt`) : **identiques**. Composants acceptés en INT-Q et inchangés (candidat `973d1ae0…`, avenant, K3, « Appels », copie, Passerelle, état, `chaine.js`, `n8n_local.js`, `monde_invente.js`) : non rejoués, empreintes égales au §9.

## 10. Verdict INT-Q2

**Global : PRÊTE POUR MISE EN SERVICE SOUS CONDITIONS (§13)**, pour ce qui se qualifie hors ligne. Le réel (§5) reste à constater pendant la séance.

| Composant | Verdict | Motif |
|---|---|---|
| Entrée pilote corrigée (`engine\entree_pilote\`) | **ACCEPTÉ** (hors ligne) | E-Z1 levé : 12 formes d'usage de rédaction, tour mêlé et rédaction seule (24 cas) : jamais de coût d'étape connu ; tour marqué `cout_inconnu`, tour suivant refusé sans appel ni lecture. Étape minimale (1/1 jeton) comptée exactement. Non-régression : coût écrit = référence calculée par moi depuis les jetons rendus (0,0266 et 0,0205) |
| E-1 (lecture du tarif du nom rendu) | **ACCEPTÉ** (hors ligne ; SQL et paramètre n8n [H]) | Mon exécuteur applique ma propre sémantique de la requête : ligne la plus récente par motif, `depuis` nul en dernier ; paramètre `[nom]` ou `['gpt-6.2-sol']` ; appel au nom rendu compté à **sa** ligne ; nom sans ligne : rien d'ajouté, coût inconnu ; aucun doublon ; les deux variantes |
| Plancher de plafond de tour | **ACCEPTÉ** (nécessaire, non suffisant, comme déclaré) | Formule vérifiée contre la garde gelée (prévu + reprise à N = 0). Plafond = plancher exact, 4 jeux de tarifs dont décimaux non exacts en binaire et écriture de cache > entrée : refus avant réservation, aucun appel ; juste au-dessus : entrée franchie. Le plancher ne refuse jamais ce que la garde accepterait : plafond minimal observé 0,1154 (rédaction) et 0,1228 (mêlé) pour un plancher de 0,09 |
| Rejeu de la chaîne (banc assemblé) | **Conforme** | 18/18 ; mes 48 cas passent par l'entrée livrée, le candidat, « Appels », la copie et la Passerelle |
| Mise en service : fiche, bancs, empreintes | **ACCEPTÉ** (hors ligne, sous §13) | 16/16 ; `--verif` 22/22 ; mes contrôles des 4 workflows (inactifs, rien conservé, MCP coupé, aucun appelant, aucun lien, seul uuid = compte inventé) ; table de décision du `Verdict` (12 cas) ; lancement manuel sans compte réel ni fiche |
| SQL de l'alias | **Admis en lecture, NON exécuté** | Cohérent avec les conditions établies (§12) ; aucun défaut bloquant en lecture. Sa première exécution est l'essai à blanc du Product Owner, arrêt au premier écart |

## 11. Attendus modifiés par DEVOS (INT-COR)

| Fichier | Modification | Avis |
|---|---|---|
| `entree_pilote\tests\essais_entree.js` | Nœud de tarifs : « égal à la démonstration » devient « égal hors requête et paramètre » | Justifié (E-1) ; compensé par un essai qui fige le texte exact de la requête et du paramètre |
| `entree_pilote\tests\essais_entree.js` | Donnée « enveloppe épuisée » : 0 jeton de sortie passe à 1, attendu inchangé | Justifié : 0 jeton est désormais inconnu ; l'essai garde son objet |
| `mise_en_service\tests\essais_mise_en_service.js` | Essai 11 : le constat E-1 devient l'affirmation de la correction | Justifié (constat levé par mandat) |
| `experimentation\banc\essais.js` | Un essai E-Z1 ajouté (17 → 18) | Justifié. Fichiers non suivis par git : aucune différence lisible ; relu en entier, aucun attendu affaibli constaté |

## 12. SQL de l'alias (lecture)

Cohérence établie : alias en minuscules, uuid, distinct de la fiche, hors des plages de banc ; membre dérivé `pilote-<8>` (forme de `n_parametres.js`) contrôlé contre collision ; `conducteur_comptes` : ajout d'un seul élément, autres colonnes contrôlées ; tarif jamais modifié, ligne lue avec la même règle que la fiche (§7.0) et que la requête E-1 (plus récente, `depuis` nul en dernier), `cache_ecriture` > 0 comme l'entrée l'exige ; fiche rendue par `_nils_fiche_active_compte` avec `est_moi` vrai ; gardes de base (marqueur de recette, identité FanZone ou EOS, rôle `postgres`) ; chaque bloc en essai à blanc qui annule tout ; retours R-B puis R-A, chacun en essai à blanc, ciblés par clés exactes.

| N° | Constat | Effet |
|---|---|---|
| A-1 | `EMPREINTES.txt` ne couvre pas `alias\` | l'avis nomme en plus les quatre fichiers du §14 |
| A-2 | Bloc B réel n'annonce pas `TARIF_INSERE` ; R-B dépend de la note prise à l'essai à blanc | relire E4 juste après le bloc B réel (`lignes_au_motif_exact`, `depuis`) et noter le résultat |
| A-3 | Bloc B et E3 supposent la colonne `user_id` de `supervision.comptes_test` (EOS), absente de la liste « à constater » | échec fermé (erreur, rien d'écrit) ; à constater avant |
| A-4 | R-A ne contrôle que les clés étrangères à une colonne vers `resultats.joueurs.id` | lire F8 en entier avant R-A |
| A-5 | `FICHE_SAISIE_PO.md` §7.0 dit encore que la création de l'alias « n'est écrite dans aucune pièce » | périmé depuis INT-ALIAS ; non bloquant si l'avis renvoie à `alias\NOTICE.md`. Une correction change l'empreinte de la fiche |
| A-6 | Banc de refus, 1er lancement : tout message d'erreur compte « conforme » | la lecture du message (droit d'appel) par le Product Owner est la preuve (fiche 9.1) |

## 13. Conditions

1. Les conditions 2 à 5 du §4 restent valables.
2. `plafond_tour_usd` strictement au-dessus du plancher aux tarifs réels (refusé sinon) et au moins égal à la réservation réelle ; repère : au moins deux fois le plancher (au banc, 1,28 à 1,36 fois suffisait). Premier `erreur_conducteur` sur une rédaction : cesser la conversation. Fin d'enveloppe sans contrôle (choix de ZEUS) : cesser quand le reste approche la réservation.
3. Paramètre de la requête de tarifs en tableau dans n8n : à constater à l'écran (§7.3 [H]). Nom rendu différent au §10.1 : arrêt, ligne de tarif sous accord propre, saisie, reprise.
4. SQL de l'alias : ordre de `alias\NOTICE.md` ; F5 avant la création du compte ; E1, E2, F3, F4, F8 constatés avant toute écriture ; essai à blanc de chaque bloc ; A-2 à A-4. Tout écart demande une nouvelle version, une nouvelle empreinte et une requalification de ce fichier.
5. L'avis nomme les 26 fichiers du §14 et leurs empreintes ; contrôle `empreintes.js --verif` (fiche 0.3) et comparaison des quatre fichiers d'alias. `02d` n'existe pas encore : non qualifiée ici ; l'avis la nomme après Q2.
6. E-2, E-3 et E-5 de la fiche : à trancher par l'avis.

## 14. Fichiers à nommer par l'avis unique (SHA-256 recalculés par QUALYS, égaux à `EMPREINTES.txt`)

| SHA-256 | Fichier |
|---|---|
| `bee6bdb89374d5e54f22f717f8b73f16010adc861c4db4c03f0887ac312f37e2` | `C:\NILS\depot_cartes\core\consultation\corrections\migrations\20261204_01c_fanzone_definer_sans_public_NON_APPLIQUEE.sql` |
| `32e5aa3aaeb15a6a85325e141d8ffe25214d6a7556e440cbefa8cc7effa1fecc` | `…\migrations\20261204_01_fanzone_nils_consultation_NON_APPLIQUEE.sql` |
| `1d06aec7ab9fe36bbe91aeb49999af60a225313a1b91c61a5adf66d70ae2caaa` | `…\migrations\20261204_02_eos_engine_NON_APPLIQUEE.sql` |
| `2d198c704c354d58b47e87c5b5dc87dcaecb4ff8519d65b0a8c325b45be1c576` | `…\migrations\20261204_02a_eos_nils_consultation_NON_APPLIQUEE.sql` |
| `7af15420aa03254a416c6e8285f076641efb9c742d340ada343f91086edecc2f` | `…\migrations\20261204_03_eos_engine_orchestration_tours_NON_APPLIQUEE.sql` |
| `272cda7e9dcc2d1c98be9c8633dca5c72358f415d2aab72eb48c9f2350eabd9c` | `…\migrations\20261204_01b_fanzone_nils_consultation_RETOUR.sql` |
| `a8c52fb0b39460468ba246e81b426cbd273bfb6429800e0a802bba70cd67aec2` | `…\migrations\20261204_01c_fanzone_definer_sans_public_RETOUR.sql` |
| `7e1ecf98458e130a7bb2911fccc781b3ea7220167b6c318d16cc0df5dda38028` | `…\migrations\20261204_02b_eos_nils_consultation_RETOUR.sql` |
| `459927ac2f9c6f337347c49c7bdbeb8a6bb92459b4be2ca58bdab233ed017514` | `…\migrations\20261204_03b_eos_engine_orchestration_tours_RETOUR.sql` |
| `10e62d990b17825da984438e37c899e22fd1cd83e2784630a235017d3656ac09` | `C:\NILS\nils-engine\engine\passerelle\n8n\NILS_Passerelle_consultation_v1_1_nils.json` |
| `a7e4fcc68603d3f95481bd428cceeafe33bb4827b2f54d151697f99f420fa783` | `…\engine\competences\calendrier\candidat\NILS_ENGINE_Calendrier_passerelle.workflow.json` |
| `973d1ae0e0035560960bf433dccf2fc3d110ef1d7cbf85b19a96a9bf168d28d3` | `…\engine\conducteur\V04_2R_RAC\candidat\workflow_conducteur_v0_4_2r_rac_cand.json` |
| `45d6446907c8a148b7d1f0e48d4c23596f70bf5a28b1a101a194f6c93362349a` | `…\engine\entree_pilote\candidat\NILS_PILOTE_entree_conversation.workflow.json` |
| `4017c245010b6caa3d2d6a4df66fcde1e0e5da7498f5e3f90115fd2bfacf6782` | `…\engine\mise_en_service\banc\NILS_PILOTE_banc_refus.workflow.json` |
| `4755e71c84be375ac5d0ec92d6942a8f3d55740f6c4bc13a614dbfcd8214d7b8` | `…\engine\mise_en_service\banc\NILS_PILOTE_lancement_calendrier.workflow.json` |
| `84b8513f85047ffc5a64784e5574a573d7750657666415da6324402bd15df72a` | `…\engine\entree_pilote\candidat\NILS_PILOTE_entree_manuelle.workflow.json` (repli) |
| `56de844f0eb17156430702469e4fab8dfd700d8a6bad5e9b7fcf5f40b0e2cc03` | `…\engine\appels\noeuds\preparer_les_appels.js` |
| `78676a76d569c926db21edfb02965b7e79f5332411911e1cd7dc25bf8fe907f2` | `…\engine\appels\noeuds\cible_memoire_e1.js` |
| `e73bf7d9f70bc97e26bc993a2eff22f5b585e4b2374e16777851d1cf9860212d` | `…\engine\appels\build\verifier_saisie.js` |
| `bd540333d67886d18cb790e9ec26caa0bb2dcc9035f48781930527e4eb6e2f68` | `…\engine\appels\build\assembler_appels.js` |
| `ffe7fd15f6cb22a4830aad70b8ed7b259cb31f62252708236411007c7dd0a848` | `…\engine\appels\FICHE_SAISIE.md` |
| `301cebd11e580a1caa36b41bda68c3a02d5e595b51dd16d7491dba89f39c48d8` | `…\engine\mise_en_service\FICHE_SAISIE_PO.md` |
| `aade78630628abe63979c8861c03ad18184fa0da84baf8912f1f7adca51c412d` | `…\engine\mise_en_service\alias\alias_aller.sql` (hors `EMPREINTES.txt`) |
| `a35e3ea3db708d5f80dd4d14fdd1e93077691425273b6a167dc205ea47604492` | `…\engine\mise_en_service\alias\alias_retour.sql` (idem) |
| `61b1c31f39a6d1e8c0ad7f186075bd1a26377c9c76b7530d975effa2f79f50eb` | `…\engine\mise_en_service\alias\lectures_de_controle.sql` (idem) |
| `b83f86f4c04b355c0450895a273a9864023e357fa214d627ef4ca1632d04d219` | `…\engine\mise_en_service\alias\NOTICE.md` (idem) |

Sources de l'entrée qualifiées (non importées) : `n_preparer_cloture.js` `4739f389…6aba5`, `n_preparer_lecture.js` `802909c5…daa3`, `assembler_entree.js` `91aab24f…20fb`, `essais_entree.js` `4922f341…4687` ; `EMPREINTES.txt` `0fe0d35f…231f`. Liste complète : `<scratchpad>\int-q2\empreintes_fin.txt`.

## 15. Commandes, résultats, non exécuté

    <node> C:\NILS\nils-engine\engine\entree_pilote\tests\essais_entree.js                          21/21
    <node> C:\NILS\nils-engine\engine\mise_en_service\tests\essais_mise_en_service.js               16/16
    <node> C:\NILS\nils-engine\engine\experimentation\banc\essais.js                                18/18
    <node> C:\NILS\nils-engine\engine\mise_en_service\build\empreintes.js --verif                   22 conformes
    <node> <scratchpad>\int-q2\cas_q2.js                     48 ok / 0 KO (resultats_cas_q2.txt)
    <node> <scratchpad>\int-q2\empreintes_qualys.js <sortie>  début et fin identiques (57 fichiers)

**Non exécuté** : tout SQL (aucune base locale ; alias, migrations, requêtes de la fiche, sortie de `generer_02d.js`) ; n8n ; `V04_2R_RAC\banc\` et la série RAC (interdits) ; `assembler_*.js` en écriture (reproductibilité vérifiée en mémoire par les essais livrés) ; `generer_02d.js` sur un vrai CSV ; `conversation.js`.

---

# ID-Q : qualification ciblée de l'avenant d'identité (04/12/2026)

- QUALYS, mandat de ZEUS (D-483, D-485 à D-487). Hors ligne, valeurs inventées. Aucun réseau, n8n, base ni modèle ; **aucun SQL exécuté** (aucune base locale). Aucun commit. Indépendance **fonctionnelle seulement** (même compte Windows que DEVOS ; mes cas sont dans mon espace temporaire, lisible par DEVOS).
- Contrat : `preparation\SOURCES\AV-IDENTITE.md` v1 (`dfaf9704…7840`), §4 critères QUALYS ; `engine\identite\NOTICE.md` (`5a9893ce…02e6`). Candidat : `8b9b4b8f8f169a98aa8916fe458071aa123ebf62b9b3e8af1e6b09374d06d63b`, conforme au mandat.
- Intégrité : 97 fichiers du périmètre (identité, entrée, copie, mise en service, banc, sources RAC, candidat, export gelé et son fichier d'empreintes, export Calendrier, migrations de CORE, « Appels », Passerelle, état, contrat) relevés au début et à la fin : **identiques**. `EMPREINTES.txt` contrôlé une fois (`--verif`) : 22/22. Export gelé égal à son empreinte du gel.
- Non rejoué car inchangé et accepté (empreintes égales aux §9 et §14) : « Appels » (codes, contrôle, fiche), Passerelle v1.1, adaptateur et double d'état, `avenant_gardes.js`, `essais_avenant.js`, `n8n_local.js`. Base de comparaison des fichiers changés : les copies « avant » de DEVOS, **vérifiées par moi égales à mes empreintes de fin d'INT-Q et d'INT-Q2** (sauf les fichiers d'alias, abandonnés).

## 16. Verdict ID-Q

**Global : NON prête en l'état, sur un seul point de procédure (F-1, D-486).** Le code, les workflows et les migrations (en lecture) n'appellent aucune correction. Après correction de F-1 et son contrôle ciblé, **prête pour mise en service sous les conditions du §19**.

| Composant | Verdict | Motif |
|---|---|---|
| Candidat conducteur `8b9b4b8f…` | **ACCEPTÉ** (hors ligne) | Comparé par moi à l'export gelé, nœud par nœud (identifiant de nœud) : 53 nœuds ; 41 gelés identiques (4 renommés, nom seul) ; 2 gardes : `jsCode` seul (`avenant_gardes.js` inchangé) ; 2 lectures d'identité : `credentials` et `parameters.query` seuls, requêtes **égales à l'octet aux blocs SQL du contrat §2.1 et §2.2** ; connexions, `onError`, `queryReplacement` inchangés ; reconstruction identique deux fois ; inactif, appelants vides, rien conservé, MCP coupé |
| Masquage O-2 (`n_preparer_redaction.js` `b80a0c0d…6046`) | **ACCEPTÉ** (banc) | 3 conversations de 6 tours (filtres, rédaction, reprise, complément), dont un message portant le compte en majuscules et la fiche : ni compte, ni fiche, ni les 8 premiers caractères du compte dans **aucune** requête aux modèles ; réponses sans compte ni fiche ; l'état garde la fiche ; aucun `etat_autre_fiche` |
| Admission (nœud gelé `Lire l'appel`) | **ACCEPTÉ** | Code gelé exécuté derrière **ma** sémantique des deux requêtes (établie depuis le SQL, pas depuis le banc) : 43 cas, tous aux motifs gelés (§17) |
| Entrée pilote (deux variantes) | **ACCEPTÉ** (hors ligne) | Identité des seules constantes ; 7 nœuds Postgres sur l'emplacement `engine` ; tarifs dans `engine.tarifs_modeles` ; tarif absent, nul, `cache_ecriture` nul : `tarif_absent`, aucun tour réservé, aucun appel ; 21/21 |
| Copie Calendrier `2b971f50…3711` | **ACCEPTÉ** | **Réassemblée avec l'export d'origine** dans une copie temporaire : **identique à l'octet** au fichier livré (et en mémoire) ; `essais_enveloppe.js` avec l'export : **29/29**, aucun ignoré ; mes 13 cas (session d'un autre compte, suffixe, membre discordant, compte non renseigné, compte en paramètre : refus sans appel ; branche fausse vers `Refus (CC-2)` seul) |
| Migrations 1.2 (`engine\identite\migrations\`) | **ADMISES EN LECTURE, NON EXÉCUTÉES** | Écart à CORE : en-tête, entrée `identite` (catalogue mode L, ligne de `_appeler`) ; pour 03 : table, précontrôle, RLS et politique (boucle), `grant select` seul ; 03b : `drop table if exists engine.tarifs_modeles`. Reproduites à l'octet par l'assembleur (en mémoire) ; `01b` inchangé |
| Mise en service (bancs, empreintes) | **ACCEPTÉ** (hors ligne) | 16/16 ; bancs reproduits à l'octet ; 13 emplacements, tous couverts par la fiche ; ceux d'alias et de tarifs disparus |
| Banc assemblé | **ACCEPTÉ comme instrument** | 20/20 ; le banc refuse tout SQL autre que celui de l'avenant ; relevé de conversation reproduit à l'octet (en mémoire) |
| Fiche de saisie `4798f2bc…4ec5` | **REFUSÉE** (F-1 seul) | La vérification du rattachement n'est pas opérable, donc pas bloquante |

**F-1 (D-486, fiche §3).** La fiche demande de constater que le `joueur_id` rendu par la porte `identite` est « bien la vôtre », et prévoit l'arrêt, avant la saisie du §7.3 et les lectures des §9 et §10. Mais : (a) la porte ne rend qu'un uuid et `est_moi`, qui vaut vrai dès qu'une fiche est liée (`p_joueur is not null`) : rien ne permet de reconnaître la fiche ; (b) l'étape n'est ni dans les préalables (§0) ni sous la forme « vérification, attendu, sinon arrêt » ; (c) la ligne suivante du même §3 lit déjà des données (`index_joue`), sans condition ; (d) le seul constat à l'écran de la fiche servie est au §10.1, après une lecture réelle. **Manque** : une étape numérotée et bloquante, **première lecture de la séance**, avant tout autre `consulter` et avant la saisie de `<FICHE>` : lecture par le Product Owner seul, dans l'éditeur SQL FanZone, d'attributs qui identifient la fiche rendue (par exemple licence et nom de cette fiche, et licence liée au profil du compte), attendu « ma licence, mon nom », sinon arrêt et §R ; résultat noté oui ou non, sans valeur. Requête à écrire par DEVOS d'après `core\02` (colonnes non vérifiées par QUALYS), lue par SECURITY.

## 17. Points demandés par le mandat

| Point | Résultat | Preuve |
|---|---|---|
| Seuls deux nœuds d'identité et les deux gardes diffèrent du gel | **Tenu** | `q_candidat.js` (comparaison indépendante, 23 contrôles) ; `run_tests_candidat.js --sans-banc` 19/19 |
| Aucune lecture de recette | **Tenu** pour les 8 workflows livrés et les deux codes d'« Appels » : nœuds Postgres 2 (conducteur), 7 et 7 (entrée), 2 (Passerelle), aucun ailleurs ; aucun nom d'identifiant Postgres de recette ; aucune requête vers `supervision.`, `kg_reglage`, `_nils_fiche_active_compte`. Restent, hors base : l'identifiant de modèle `OpenAI NILS recette`, des libellés et commentaires de nœuds gelés (4 mentions `supervision.`, aucune requête) | balayage QUALYS ; `essais_identite.js` 9/9 |
| Compte et fiche vers aucun modèle | **Tenu au banc** (D1 à D3, DA1 à DA4 ; copie : compte absent de la requête du modèle des filtres et de toute sortie). Limite déclarée : forme exacte seulement | `cas_idq.js` |
| Identité jamais fournie par l'appelant | **Tenu** : uuid ou « je suis X » dans le message, champs `compte`, `fiche`, `membre`, `identite` au déclencheur ou en racine de l'appel : identité inchangée ; paramètre du sceau = `identite.compte` de l'appel, que l'entrée construit depuis ses seules constantes ; compte dans les paramètres de la copie : `identite_fournie_refusee` | B1, I1, I2, A-P, C8, C9 |
| Admission (contrat §4) | **Tenu** : nominal `data_autorisee`, membre `pilote-<8>` ; ligne absente, autre compte, liste vide : `compte_hors_liste_pilote` ; `["tous"]` : `liste_pilote_generique_refusee` ; valeur non tableau, panne EOS : `liste_pilote_illisible` ; porte `compte_non_autorise`, fiche liée nulle : `fiche_non_reliee` ; autre fiche : `fiche_active_differente` ; panne FanZone : `sceau_illisible` ; compte non uuid : `compte_invalide` ; `fiche_pilote` nulle : aucune donnée ; mode `compte_test`, chaîne `recette` : aucune donnée, y compris pour les deux comptes historiques (désignés par la constante du nœud, jamais écrits) | A1 à A10, S1 à S7, M1 à M4 |
| Rattachement avant toute première lecture (D-486) | **Non bloquant en l'état** : F-1 | fiche §3, §9, §10.1 |
| Attendus modifiés par DEVOS | **Justifiés** (§18) | diff des copies « avant » vérifiées |

Constat (hors contrat, M4) : un compte historique **inscrit** dans la liste ENGINE et `comptes_alpha` serait admis hors chaîne `recette` et hors mode `compte_test` ; la constante du nœud gelé ne protège pas, seules les listes le font (condition 5).

## 18. Attendus modifiés par DEVOS (ID-DEV)

| Fichier | Modification | Avis |
|---|---|---|
| `V04_2R_RAC\tests\run_tests_candidat.js` | G-1 : 43 identiques devient 41, plus 2 lectures d'identité (requête et identifiant égaux à l'avenant, reste du nœud égal au gel, `onError` et options inchangés) ; essai neuf « aucune recette » | Justifié par le contrat ; non affaibli (le reste des nœuds reste comparé en entier). L'attendu renvoie au module de DEVOS : je l'ai comparé au texte du contrat, égal à l'octet |
| `competences\calendrier\tests\essais_enveloppe.js` | Essais d'alias remplacés (compte constant seul ; « aucun membre rendu » ; compte non renseigné) ; refus « compte réel présenté » retiré ; mode `--sans-export` qui ignore l'essai de structure | Justifié (§3.2) ; le refus retiré est sans objet (la session du compte est désormais la seule admise). `--sans-export` ne vaut pas qualification : rejoué **avec** l'export, 29/29 |
| `entree_pilote\tests\essais_entree.js` | Alias renommé en compte ; requête de tarifs sur `engine.tarifs_modeles` ; essai neuf : 7 nœuds Postgres sur l'emplacement `engine` | Justifié ; renforcé |
| `mise_en_service\tests\essais_mise_en_service.js` | Plancher d'emplacements 14 devient 13, avec liste des disparus et des attendus | Justifié : je compte 13 emplacements ; les trois disparus et les trois attendus sont exacts |
| `experimentation\banc\essais.js` et doubles | « alias rendu » remplacé par « seules les requêtes de la cible » ; constat « fiche synthétique vers la rédaction » remplacé par l'essai O-2 (inverse : comportement changé par mandat) ; admission 4 cas devient 10 ; essai « `compte_test` fermé » ; le banc refuse tout SQL autre que celui de l'avenant | Justifié ; renforcé. Le double de liste rend `null` sous la forme `'null'` (sans effet) |

## 19. Conditions de mise en service

1. **F-1 corrigé** (fiche ou avis) : étape bloquante de rattachement, première lecture de la séance ; nouvelle empreinte de la fiche ; contrôle ciblé par QUALYS.
2. Conditions du §13 : 2, 3 et 6 restent ; 4 devient « `mise_en_service\alias\` ne se joue pas et n'est pas nommé par l'avis » ; 5 devient le §20.
3. Aucun SQL essayé : première exécution des migrations 1.2, des deux requêtes d'identité et de la requête de tarifs en séance, arrêt au premier écart. Paramètre en expression du sceau à constater à l'écran (forme déjà celle du nœud gelé : deux instructions, `$1` deux fois [H]).
4. Q3 FanZone : `empreinte_corps` de `analytics.mon_joueur_id()` à calculer (non fait par DEVOS) avant l'avis ; P1 l'inclut.
5. Liste ENGINE (`conducteur_comptes`) : le seul compte du Product Owner ; aucun autre compte dans la liste ni dans `comptes_alpha` (M4).
6. `fiche_pilote` = la fiche reconnue à l'étape F-1 ; laissée `null` : aucune donnée.
7. Lancement manuel supprimé après usage (O-5) ; entrée et copie, qui portent le compte (et la fiche), à lui seul.

## 20. Fichiers à nommer par le nouvel avis (SHA-256 recalculés par QUALYS, égaux à `EMPREINTES.txt` `c9588bdb…8c97`)

| SHA-256 | Fichier |
|---|---|
| `bee6bdb89374d5e54f22f717f8b73f16010adc861c4db4c03f0887ac312f37e2` | `C:\NILS\depot_cartes\core\consultation\corrections\migrations\20261204_01c_fanzone_definer_sans_public_NON_APPLIQUEE.sql` |
| `f942acd1a09d75febfd0fa062cff5cd6ae00a9b560b8abe5fb6b88df546a6cd2` | `C:\NILS\nils-engine\engine\identite\migrations\20261204_01_fanzone_nils_consultation_v1_2_NON_APPLIQUEE.sql` |
| `1d06aec7ab9fe36bbe91aeb49999af60a225313a1b91c61a5adf66d70ae2caaa` | `C:\NILS\depot_cartes\…\migrations\20261204_02_eos_engine_NON_APPLIQUEE.sql` |
| `2d198c704c354d58b47e87c5b5dc87dcaecb4ff8519d65b0a8c325b45be1c576` | `C:\NILS\depot_cartes\…\migrations\20261204_02a_eos_nils_consultation_NON_APPLIQUEE.sql` |
| `2c7e89ad8562871466ead76babc6b799af38ec36d826baa66f024cca7c9018b7` | `…\engine\identite\migrations\20261204_03_eos_engine_orchestration_tours_v1_2_NON_APPLIQUEE.sql` |
| `272cda7e9dcc2d1c98be9c8633dca5c72358f415d2aab72eb48c9f2350eabd9c` | `C:\NILS\depot_cartes\…\migrations\20261204_01b_fanzone_nils_consultation_RETOUR.sql` |
| `a8c52fb0b39460468ba246e81b426cbd273bfb6429800e0a802bba70cd67aec2` | `C:\NILS\depot_cartes\…\migrations\20261204_01c_fanzone_definer_sans_public_RETOUR.sql` |
| `7e1ecf98458e130a7bb2911fccc781b3ea7220167b6c318d16cc0df5dda38028` | `C:\NILS\depot_cartes\…\migrations\20261204_02b_eos_nils_consultation_RETOUR.sql` |
| `e4251157a8222850de8341d22d16729388dbd4673df695086db2c4f5c1f433c5` | `…\engine\identite\migrations\20261204_03b_eos_engine_orchestration_tours_v1_2_RETOUR.sql` |
| `10e62d990b17825da984438e37c899e22fd1cd83e2784630a235017d3656ac09` | `…\engine\passerelle\n8n\NILS_Passerelle_consultation_v1_1_nils.json` |
| `2b971f501c0c221a07a2050ab7a48cdee58d68e1d7a25379a30cd3b1544c3711` | `…\engine\competences\calendrier\candidat\NILS_ENGINE_Calendrier_passerelle.workflow.json` |
| `8b9b4b8f8f169a98aa8916fe458071aa123ebf62b9b3e8af1e6b09374d06d63b` | `…\engine\conducteur\V04_2R_RAC\candidat\workflow_conducteur_v0_4_2r_rac_cand.json` |
| `fa8194ab5c02d798bbb8d3590c0f82deafdec44a1f000f03802695f33022d56f` | `…\engine\entree_pilote\candidat\NILS_PILOTE_entree_conversation.workflow.json` |
| `4017c245010b6caa3d2d6a4df66fcde1e0e5da7498f5e3f90115fd2bfacf6782` | `…\engine\mise_en_service\banc\NILS_PILOTE_banc_refus.workflow.json` |
| `e7cdea811b6025c9beb2fb57c0f9c79f4dc22849c78c8b8393d61f6abdb1ec1d` | `…\engine\mise_en_service\banc\NILS_PILOTE_lancement_calendrier.workflow.json` |
| `b3b05f1a44a4b2bc1a243b98b22b637024dc31e92c2b55204996589b8c0e75e9` | `…\engine\entree_pilote\candidat\NILS_PILOTE_entree_manuelle.workflow.json` (repli) |
| `56de844f0eb17156430702469e4fab8dfd700d8a6bad5e9b7fcf5f40b0e2cc03` | `…\engine\appels\noeuds\preparer_les_appels.js` |
| `78676a76d569c926db21edfb02965b7e79f5332411911e1cd7dc25bf8fe907f2` | `…\engine\appels\noeuds\cible_memoire_e1.js` |
| `e73bf7d9f70bc97e26bc993a2eff22f5b585e4b2374e16777851d1cf9860212d` | `…\engine\appels\build\verifier_saisie.js` |
| `bd540333d67886d18cb790e9ec26caa0bb2dcc9035f48781930527e4eb6e2f68` | `…\engine\appels\build\assembler_appels.js` |
| `ffe7fd15f6cb22a4830aad70b8ed7b259cb31f62252708236411007c7dd0a848` | `…\engine\appels\FICHE_SAISIE.md` |
| `4798f2bc174bc590417988e9967ea8d2df2ac735f97fa90e9a09dbc97fd14ec5` | `…\engine\mise_en_service\FICHE_SAISIE_PO.md` (**refusée, F-1** : la version corrigée la remplace) |

**Retirés** : les quatre fichiers de `mise_en_service\alias\` (abandonnés). Leurs empreintes actuelles **diffèrent** de celles du §14 : modifiés après INT-Q2 et avant ID-DEV ; sans effet s'ils ne sont ni nommés ni joués.
**Sources qualifiées, non importées** (traçabilité) : `avenant_identite.js` `e4736829…564f`, `n_preparer_redaction.js` `b80a0c0d…6046`, `candidat\noeuds\preparer_la_redaction.js` `65b8254b…a57e`, `assembler_candidat_rac.js` `b9a977c6…4b4d`, `run_tests_candidat.js` `e7c0bfcf…ea51`, `identite\build\assembler_migrations.js` `2f870ca0…e1985`, `identite\tests\essais_identite.js` `d9c620c5…e3e4`, `calendrier\src\n_controle_serveur.js` `e236893d…c669`, `calendrier\src\n_sortie_cc2.js` `f227aa1d…9628`, `calendrier\build\assembler_enveloppe.js` `2959ce4c…4309`, `calendrier\tests\essais_enveloppe.js` `3158ff93…d36`, `entree_pilote\src\n_parametres.js` `af39c0f0…8ed9`, `entree_pilote\build\assembler_entree.js` `be121973…70f9`, `entree_pilote\tests\essais_entree.js` `092dbc32…9750`, `mise_en_service\build\assembler_bancs.js` `39b2a13f…500e`, `mise_en_service\build\empreintes.js` `c17012ca…45c7`, `mise_en_service\tests\essais_mise_en_service.js` `6ea159db…c8e`, `experimentation\banc\chaine.js` `5d564f1f…fbff`, `monde_invente.js` `045cf2af…f9a0`, `essais.js` `54144ecf…16f4`. Export d'origine lu : `NILS — Compétence Calendrier v0.1 (banc).json` `28ca49cf…ffec`. Liste complète : `<scratchpad>\id-q\empreintes_fin.txt`.

## 21. Points pour SECURITY (nouvel avis)

1. D-376 : avis sur le **nouveau** candidat `8b9b4b8f…` ; `973d1ae0…` ne vaut plus.
2. Le conducteur détient deux identifiants de production ; `nils_passerelle` sert hors du workflow Passerelle (O-1). L'entrée `identite` rend un identifiant de fiche, pour tout compte de `comptes_alpha`, à qui détient ce rôle ; `est_moi` n'est pas une preuve (toujours vrai si une fiche est liée).
3. Sceau fondé sur le lien profil-licence non vérifié par la base (O-3) : F-1 en est la seule compensation ; P1 doit couvrir `analytics.mon_joueur_id()` (empreinte non calculée).
4. Masquage O-2 : forme exacte du compte et de la fiche seulement ; résiduels dans `engine` : `pilote-` + 8 caractères du compte, fiche dans les tours et l'état (purge à 30 jours) ; non transmis aux modèles dans mes cas.
5. `engine.tarifs_modeles` : RLS, politique `engine_acces`, `select` seul pour `nils_engine`, `revoke` de `public`, `anon`, `authenticated` (comme les autres tables `engine`) ; `service_role` non révoqué explicitement, sans usage du schéma `engine` dans les pièces lues [H] : à constater au relevé.
6. Constante de deux comptes historiques et libellé `sceau.source` inexact dans le nœud gelé `Lire l'appel` (O-6) : sans effet tant que la liste ENGINE et `comptes_alpha` ne portent que le compte du Product Owner (M4).
7. Fichiers d'alias modifiés après INT-Q2 : à exclure de l'avis.
8. Indépendance fonctionnelle seulement. Pour une recette aveugle : corpus neuf produit au moment de la recette, hors de portée du développement.

## 22. Commandes, résultats, non exécuté

    <node> = C:\NILS\outils-externes\node-v22.22.3\node.exe ; <id-q> = <scratchpad>\id-q
    <node> C:\NILS\nils-engine\engine\mise_en_service\build\empreintes.js --verif                         22 conformes (une fois)
    <node> <id-q>\empreintes_idq.js <sortie>                                                             début et fin identiques (97 fichiers)
    <node> <id-q>\q_candidat.js                                                                          TOUT OK (resultat_q_candidat.txt)
    <id-q>\copie\…\calendrier\build> <node> assembler_enveloppe.js "C:\NILS\depot_cartes\skills\calendrier\NILS — Compétence Calendrier v0.1 (banc).json"   identique à l'octet au livré
    <node> C:\NILS\nils-engine\engine\competences\calendrier\tests\essais_enveloppe.js "<même export>"   29/29
    <node> C:\NILS\nils-engine\engine\identite\tests\essais_identite.js                                  9/9
    <node> <id-q>\lancer_candidat_sans_banc.js   (run_tests_candidat.js --sans-banc, preuve redirigée)   19/19
    <node> C:\NILS\nils-engine\engine\conducteur\V04_2R_RAC\tests\essais_avenant.js                      10/10
    <node> C:\NILS\nils-engine\engine\entree_pilote\tests\essais_entree.js                               21/21
    <node> C:\NILS\nils-engine\engine\mise_en_service\tests\essais_mise_en_service.js                    16/16
    <node> C:\NILS\nils-engine\engine\experimentation\banc\essais.js                                     20/20
    <node> C:\NILS\nils-engine\engine\passerelle\etat\scenarios.js ; …\passerelle\tests\essais_v11.js    15/15 ; 10/10
    <node> <id-q>\repro.js   (assembleurs en mémoire, écriture interdite ; emplacements de la fiche)       TOUT OK
    <node> <id-q>\cas_idq.js                                                                             95 ok / 0 KO (resultats_cas_idq.txt)

Défaut de **mon** banc, corrigé au second passage : deux cas « compte historique » posés hors contrat (compte inscrit partout, chaîne `orchestrateur`) ; reclassés en constat M4 (premier passage : `resultats_cas_idq_passage1.txt`).

**Non exécuté** : tout SQL (migrations 1.2, droits, aller puis retour, requêtes des deux nœuds, des tarifs et de la fiche) ; n8n ; `V04_2R_RAC\banc\`, `tests\run_tests.js`, groupe « chaîne » de `run_tests_candidat.js` (interdits) ; essais d'« Appels », `essais_d1.js`, `essais_d2.js`, `analyse_carte` (inchangés) ; assembleurs en écriture dans le dépôt (sauf la copie Calendrier, dans une copie temporaire) ; corps de `analytics.mon_joueur_id()` et de `core\02` non lus.

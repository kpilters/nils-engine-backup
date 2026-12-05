# BACKLOG — NILS ENGINE (pilotage permanent)

Tenu par ZEUS. Statuts : PROPOSÉ, PRÉPARÉ, À LANCER, EN COURS, EN ATTENTE, FAIT, TERMINÉE, SUSPENDUE.
Priorité du programme (Kris, 29/11) : reprise effective des chantiers et première version opérationnelle de NILS ENGINE.

## Sécurité : à corriger et durcissement (D-491 ; source `AVIS-UNIQUE-2B` §1 et §5)

| Id | Niveau | Sujet et recommandation | Quand |
|---|---|---|---|
| SEC-C1 | à corriger | `pg_net` : lecture `FZ_NET` par Kris, puis avec CORE accords nommés et retrait à `PUBLIC`, retour arrière ; examen des `admin_get_*` | après la 1re conversation, avant tout second compte |
| SEC-C2 | à corriger | Coupure de `nils_passerelle` en fin de fenêtre (conseillée) ; suspendre la clé n8n des agents pendant la fenêtre | à chaque séance |
| SEC-C3 | à corriger | `nils_passerelle` hors Passerelle ; lien profil-licence non vérifié | avant tout second utilisateur |
| SEC-C4 | à corriger | Purge : échec muet (requête de retard) ; retour `02d` : couper `nils_engine` d'abord | à l'usage |
| SEC-C5 | à corriger | Cause des refus « Unauthorized Access » à établir avec Kris ; deux commandes et colonnes de `sql\01` non faites ; aucun rejeu sans accord | après la 1re conversation |
| SEC-D1 | durcissement | Résiduels `engine`, masquage sur forme exacte, constante historique, `sceau.source`, `service_role` sur les tarifs, accès `lab_dev` | stabilisation |

## ▶▶▶ Architecture cible dès la première conversation (D-483) — fait foi

| Id | Mission | Resp. | Livrable | Critère de sortie | Statut |
|---|---|---|---|---|---|
| AV-IDENTITE | Avenant des lectures d'identité vers la cible ; tarif dans `engine` ; retrait de l'alias | athena | `preparation/SOURCES/AV-IDENTITE.md` | mandat DEVOS prêt | LIVRÉ (D-485) |
| ID-DEV | Développer D1 à D5 d'`AV-IDENTITE` | devos | `engine/` | critères DEVOS | LIVRÉ (D-487) |
| ACC-PREP | Préparer et éprouver hors ligne ACC-FACTORY (vues, pseudonymes stables, mineurs, script, textes) ; non prioritaire | devos | `engine/acces_factory/`, `outils/` (neufs) | essais hors ligne ; installation sur accord seul | LIVRÉ (D-488) ; QUALYS et SECURITY après la 1re conversation |
| ID-Q | Qualification ciblée de l'identité, rejeu de la copie avec l'export, vérification bloquante du rattachement | qualys | `preparation/SOURCES/QUAL-INT.md` | verdict | LIVRÉ (D-493) : accepté hors F-1 |
| ID-F1 | Étape bloquante « c'est ma fiche » : première lecture de la séance, attributs lisibles par Kris seul ; puis contrôle ciblé QUALYS | devos, qualys | `engine/mise_en_service/FICHE_SAISIE_PO.md`, `EMPREINTES.txt`, SQL neuf si besoin | contrôle ciblé accepté | SUSPENDUE (D-498) ; remplacée par F1-LEC (D-499), fiche non modifiée |
| F1-CONSTAT, SEC-CONSTAT | Constat par lecture du report et des précisions de lecture (D-502) | qualys, security | `QUAL-F1b.md`, `AVIS-UNIQUE-2C.md` | accepté ou écart nommé | LIVRÉS (D-503) : acceptés |
| MES-1 | Première mise en service et première conversation (`PROC-UNIQUE`) | Kris | séance | premier calendrier servi sur sa fiche, conversation | SUSPENDUE (D-505) : remplacée par AUTO-1 |
| AUTO-1 | Autonomie et Alpha permanente | zeus, puis devos, qualys, security, Kris (une fois) | `preparation/AUTONOMIE/` | conversation quotidienne sans mise en service | EN COURS (D-507, accord donné) : contrat, réalisation, qualification, avis, puis installation unique |
| ALPHA-C | Contrat court de l'Alpha permanente : rôles de déploiement, accès, instance dédiée, « Appels » propre, entrée de conversation, installation unique. Local, réutilisation, aucune reconstruction | athena | `preparation/AUTONOMIE/CONTRAT_ALPHA.md` | mandats DEVOS prêts ; gestes irréductibles de Kris listés | LIVRÉ (D-508) |
| ALPHA-A | Fichiers d'installation, accès base, installateur, `SEANCE.md` (contrat §6) | devos | `engine/alpha/bases/`, `outils/alpha/pg_*`, `installer_alpha.ps1`, `preparation/AUTONOMIE/SEANCE.md` | contrat §6.1 | SUSPENDUE (D-509) : refus ; attend Kris |
| ALPHA-C2 | Trancher la contradiction §2.1 / §1.3 du contrat (redéploiement de la porte) | athena | `preparation/AUTONOMIE/CONTRAT_ALPHA.md` | règle sans ambiguïté, points SECURITY | LIVRÉ : contrat v2, §2.1.1 ; point SECURITY §6.3-8 |
| ALPHA-B | Workflows de l'instance dédiée, accès n8n, lot de réglages `.prepare` (contrat §6) | devos | `engine/alpha/n8n/`, `outils/alpha/n8n_*`, `preparation/AUTONOMIE/reglages/` | contrat §6.1 | SUSPENDUE (D-510) : refus ; attend Kris |
| SEC-REGLAGE | Avis sur le bloc `autoMode` du réglage utilisateur et sur la reprise de A et B. Lecture seule | security | `preparation/AUTONOMIE/SEC-REGLAGE.md` | verdict (S-6) et texte final | LIVRÉ (D-511) |
| ALPHA-Q, ALPHA-S | Qualification ciblée puis avis | qualys, security | à nommer | verdict ; seul le Critique bloque | après A et B |
| F1-LEC | Contrôle par lecture : l'étape bloquante « c'est ma fiche » portée par `PROC-UNIQUE` (gestes 1 et 5), qui prévaut. Aucune commande | qualys | `preparation/SOURCES/QUAL-F1.md` | verdict sur ce seul point | LIVRÉ (D-500) : T1-T3 à reporter, puis constat par lecture |
| REL-AN | Analyser les 7 relevés de production (D-489) ; `02d` ou « sans objet », `01c` ajusté, P1, empreintes ; projet de procédure unique. GO local, fichiers neufs seuls, aucune base | devos | `engine/releve_prod/`, `preparation/SOURCES/PROC-UNIQUE.md` | chaque attendu constaté ou nommé en écart ; arrêt au 1er refus | LIVRÉ (D-490) ; FanZone bloqué (`pg_net`) |
| SEC-NET | Instruire le blocage `pg_net` et les points du relevé (`02d`, accès de laboratoire, SQL neufs, purge). Lecture seule, aucune base | security | `preparation/SOURCES/AVIS-UNIQUE-2.md` partie A | verdict et voie recommandée | LIVRÉ (D-494) ; `pg_net` à reclasser (S-6) |
| REL-01c | Variante de `01c` et de son retour valable si le geste B d'INC-DROITS précède ; précontrôle qui s'arrête sur tout autre état. Local, hors ligne | devos | `engine/releve_prod/` (fichiers neufs) | diff limité aux deux signatures | LIVRÉ (D-496) ; revue SECURITY dans ID-AVIS |
| ID-AVIS | Une passe courte (D-491) : avis écrit sur le nouveau candidat, constats classés S-6, phrase, relecture des deux blocs `preparation/MAINTENANCE/D-491/` (D-492) ; puis procédure finale. Aucune analyse générale. Aucune commande (D-499) ; livrable `AVIS-UNIQUE-2B.md` ; LIVRÉ (D-501) : autorisé sous conditions | security | `preparation/SOURCES/AVIS-UNIQUE-2.md` | verdict ; seul le Critique bloque | après ID-Q et SEC-NET |
| INT-ALIAS, INT-ALIAS2, INT-REL | — | — | — | — | ABANDONNÉS (D-483) |

## ▶▶▶ GO d'intégration (D-458) — fait foi ; CORE clôturé

| Id | Mission | Resp. | Livrable | Critère de sortie | Statut |
|---|---|---|---|---|---|
| INT-D6 | Candidat conducteur chargeable (voie G d'`INT-CONV` §3) | devos | `engine/conducteur/V04_2R_RAC/` | critères d'`INT-CONV` §7 | LIVRÉ, 26/26 (D-459) |
| INT-V11 | Passerelle v1.1, corrections M10, tours sur la migration 03, alias côté serveur, entrée pilote (INT-D7) | devos | `engine/passerelle/`, `engine/competences/` | essais hors ligne ; inactif | LIVRÉ (D-464) |
| INT-X1 | Banc de conversation assemblée, hors ligne | devos | `engine/experimentation/` | une conversation Calendrier de bout en bout sur inventé ; admission et garde constatées | LIVRÉ (D-467) ; garde bloque la rédaction |
| SRC-PROC | Procédure unique de mise en service et requêtes Q1-Q3 sur v1.1 | security | `preparation/SOURCES/SRC-PROC.md` | exécutable par Kris | LIVRÉ (D-461) ; Kris : Q1-Q3 |
| INT-SUITE | Index, Mérite, EOS et GraphRAG par la passerelle ; conversations à plusieurs compétences | athena | `preparation/SOURCES/INT-SUITE.md` | mandats prêts | LIVRÉ (D-460) |
| INT-D10, D11, D9, D12, D13, X1 | Analystes, Index, Mérite, EOS, contenus, banc de conversation | devos | `engine/competences/`, `engine/experimentation/` | `INT-SUITE` | après INT-V11 |
| INT-D3 | Version d'« Appels » préparée en fichier et fiche de saisie avec retour | devos | `engine/appels/` | critères d'`INT-CONV` §7 | LIVRÉ (D-463), 17/17 |
| INT-G1 | Garde de budget gelée contre le modèle des filtres | athena | `preparation/SOURCES/INT-G1.md` | voie sans coût masqué, ou arbitrage nommé | LIVRÉ (D-465) ; O-1 ACCORDÉ (D-466) |
| AV-GARDES | Écrire l'avenant aux deux gardes (et mesure du coût par compétence, appel, tour) | athena | `preparation/SOURCES/AV-GARDES.md` | mandat DEVOS prêt | LIVRÉ (D-468) |
| AV-DEV | Développer l'avenant, `INT-G1-D`, minimisation K3 de la rédaction, rejeu du banc | devos | conducteur RAC, entrée, banc | G-1 à G-7, E-1 à E-4 ; conversation mêlée validée | LIVRÉ (D-469) : passe au banc |
| INT-FICHE | Fiche de saisie d'ensemble et banc de refus (`SRC-PROC` §3) | devos | `engine/mise_en_service/` | emplacements, refus, retour | LIVRÉ (D-470) ; E-1 à corriger |
| INT-ALIAS | SQL de l'alias synthétique en recette (fiche, liste pilote, tarif) et retour, rédaction seule | poseidon | `engine/mise_en_service/alias/` | relu, non exécuté | LIVRÉ (D-472) ; à qualifier avec l'entrée corrigée |
| INT-Q puis avis unique | Validation ciblée, puis avis SECURITY | qualys, security | `preparation/SOURCES/QUAL-INT.md` | avant tout import à données réelles | INT-Q : entrée refusée (D-471) |
| INT-COR | Corriger E-Z1 et E-1 dans l'entrée ; plafond de tour calculé ; fiche et empreintes à jour | devos puis qualys | `engine/entree_pilote/` | requalification ciblée | FAIT : prête sous conditions (D-474) |
| AVIS-UNIQUE | Avis unique sur la chaîne et procédure unique finale | security | `preparation/SOURCES/AVIS-UNIQUE.md` | autorisé ou non, procédure et phrase | LIVRÉ : autorisé sous conditions (D-475) |
| INT-REL | Lectures de recette de l'alias (E0-E2, E4-E6, F0-F5, F8) | poseidon | `C:\NILS\depot_cartes\releve\recette\` | sans donnée personnelle, ou arrêt | PARTIEL : 11 lectures, arrêt à F5 (D-478) |
| INT-ALIAS2 | Corriger le script d'alias sur les constats | poseidon | `engine/mise_en_service/alias/` | non exécuté ; QUALYS ensuite | LIVRÉ v2 (D-480) ; attend F5, F8, E4, E8 (Kris) |
| ACC-CAT | Solution minimale : catalogue de production en lecture seule pour POSÉIDON (étude, ne bloque pas la mise en service) | security | `preparation/SOURCES/ACC-CAT_proposition.md` | une solution, gestes de Kris une fois, phrase | REMPLACÉE (D-481) |
| ACC-FACTORY | Doctrine d'accès de la Factory : lecture technique et métier de la production, simple et pérenne | security | `preparation/SOURCES/ACC-FACTORY_proposition.md` | une solution, textes exacts, gestes une fois, phrase | EN COURS (D-481) |
| ADDENDUM-1 | Relevés comparés, `02d` ou sans objet, `01c` ajusté, addendum à l'avis | zeus, devos, security | `AVIS-UNIQUE.md` | verdict | après les relevés ; Kris : Q1-Q3 et appelants |

## ▶▶▶ Mise en service des interfaces de CORE (D-446)

| Id | Mission | Resp. | Livrable | Critère de sortie | Statut |
|---|---|---|---|---|---|
| SRC-REV | Protections essentielles de la porte de CORE et procédure consolidée de mise en service | security | `preparation/SOURCES/SRC-REV_procedure.md` | avis unique ; interventions de Kris réunies | LIVRÉ (D-448) ; corrections M1-M5 à CORE |
| SRC-INT | Compatibilité ENGINE et intégration (Calendrier d'abord) ; conséquences de P-7 ; K1 public ou privé | athena | `preparation/SOURCES/SRC-INT_integration.md` | mandats prêts ; aucune solution concurrente | LIVRÉ (D-449) |
| INT-D1, INT-D2 | Adaptateur passerelle vers CC-2 ; banc des nœuds de la passerelle, hors ligne | devos | `engine/passerelle/` | critères de `SRC-INT` §6 | LIVRÉ (D-451) ; revue et qualification groupées après INT-D5 |
| INT-D5 | Copie adaptée de l'enveloppe Calendrier vers la passerelle, hors ligne | devos | `engine/competences/calendrier/` | nœuds non listés identiques ; 0 écriture ; K3 | LIVRÉ hors ligne (D-453) |
| INT-C1 | Forme du retour de `nils_calendrier` et règle d'identité en retour | athena | `preparation/SOURCES/INT-C1.md` | établi sur la définition ou « non établi » | EN COURS (D-453) |
| INT-D4, INT-D8 | Adaptateur d'état `engine` ; copie `data.analyse_carte` vers la passerelle | devos | `engine/passerelle/etat/`, `engine/competences/analyse_carte/` | critères de `INT-CONV` §8.1 et `SRC-INT` §6 | LIVRÉ hors ligne (D-455) |
| INT-C2 | Contrôle d'identité en retour selon `INT-C1` §4, drapeau fermé par défaut | devos | `engine/passerelle/`, `engine/competences/calendrier/` | essais verts drapeau fermé et ouvert sur inventé | LIVRÉ (D-456) |
| INT-C3 | Comptage du bloc fédéral, réduction K3, réassemblage de l'analyse de carte | devos | `engine/passerelle/`, `engine/competences/` | essais verts ; aucune conclusion « aucune » à tort | LIVRÉ (D-457) |
| INT-Q | Une qualification d'ensemble des livrables d'intégration | qualys | à nommer | verdict | après INT-C2 et décisions de Kris |
| INT-CONV | Contrat de la première conversation intégrée et chemin court ; suites Analystes et Mérite | athena | `preparation/SOURCES/INT-CONV.md` | mandats prêts ; blocages nommés avec leur levée | LIVRÉ (D-452) ; arbitrages à Kris après INT-D5 |
| INC-DROITS | Droits ouverts signalés par CORE : plan, préparation seule | security | `preparation/SECURITE/INC-DROITS_plan.md` | exécutable par Kris | LIVRÉ (D-447) ; **urgent**, attend Kris (A puis B) |

## Sources métier uniques (D-442)

| Id | Mission | Resp. | Livrable | Critère de sortie | Statut |
|---|---|---|---|---|---|
| SRC-1 | Proposition opérationnelle courte : consultation des sources de référence, séparation des écritures, adaptations, acquis propres aux recettes, interventions de Kris | athena | `preparation/SOURCES/SRC-1_proposition.md` | mandatable ; aucun audit général | LIVRÉ (D-445) ; arbitrages à Kris |
| SRC-S1 | Cadre commun de consultation maîtrisée | security | `preparation/SOURCES/SRC-S1_cadre.md` | exigences effectives et vérifiables ; une seule procédure | LIVRÉ (D-444) |
| SRC-CORE | Analyse de CORE (183 fonctions) et interfaces | CORE via Kris | dépôt | reçu | ATTEND KRIS |
| GO-ANA-REC, comparaison FanZone | — | — | — | — | RETIRÉS (D-442) |

## ▶▶▶ Analystes de jeu et incident (D-434)

| Id | Mission | Resp. | Livrable | Critère de sortie | Statut |
|---|---|---|---|---|---|
| ANA-S0 | Contrôle du lot `depot_cartes\core` avant lecture ; avis pour la comparaison de catalogue en recette | security | `preparation/RACCORD/ANA/SEC-ANA-S0_avis.md` | lecture autorisée ou non ; conditions | FAIT (D-438) ; complément et Calendrier : ANA-S1 EN COURS |
| INC-BREVO | Secret en clair dans deux fonctions de production : plan de rotation et de retrait, sans reproduire ni intervenir | security | `preparation/SECURITE/INC-BREVO_plan.md` | plan exécutable par Kris ; aucune action en production | PLAN LIVRÉ (D-436) ; attend Kris (phrase A) |
| ANA-CMP | Comparer les objets du lot à ceux de la recette (catalogue seul) | poseidon | `preparation/RACCORD/ANA/ANA-CMP_rapport.md` | présent, absent, différent | INTERROMPUE sur refus (D-439) : EOS partiel ; FanZone ATTEND KRIS |
| ANA-MIN | Chemin minimal vers les analystes sur cartes synthétiques | athena | `preparation/RACCORD/ANA/ANA-MIN.md` | liste minimale ; pas de réinstallation exhaustive | LIVRÉ (D-441) ; GO-ANA-REC attend Kris |

## Feuille de route inscrite (D-420)

| Id | Sujet | Quand | Statut |
|---|---|---|---|
| RAC-LIB | Porter les trois libellés validés par Kris | au retour de RAC-D5 | À LANCER |
| RESTIT-NAT | Restitution naturelle des résultats des compétences par ENGINE, intégrité des données factuelles préservée ; remplace à terme la restitution mot pour mot | après les expérimentations intégrées | INSCRIT |
| EXP-LIMITES | Examiner les limites connues du contrôle des nombres (`RAC-A1d`) ; aucun contrôle complémentaire avant | expérimentations intégrées | INSCRIT |
| GR-REPRISE | Reprise de GraphRAG (banc, levée de B-e, essais conversationnels) si la voie en cours n'aboutit pas ; acquis conservés ; pas un abandon | à planifier | INSCRIT |
| IMP-S1-Q | Qualifier le contrôle d'import | maintenant | ACCEPTÉ (D-425) ; avis SECURITY `-ModeTest` avec la revue du lecteur |

## ▶▶▶ Reprise D-407 (04/12/2026) — fait foi, avec la table suivante

| Id | Mission | Resp. | Livrable | Critère de sortie | Statut |
|---|---|---|---|---|---|
| RAC-D | Banc hors ligne et modules Calendrier (pluriel, suite, relance), repli Mérite, interrupteurs, sur retours inventés ; à partir des fichiers extraits par Kris | devos | `preparation/RACCORD/D1/`, `engine/conducteur/V04_2R_RAC/` | parcours N0 de RAC-Q1 rejoués ; écarts publiés ; interrupteurs éteints = base | LIVRÉ (D-415) : 38 tenus, 9 non, 8 non exécutables ; E-1 ouvert |
| RAC-A1d | Règle pour E-1 et revue de E-9 à E-12 | athena | `preparation/RACCORD/RAC-A1d.md` | options, recommandation, mandat DEVOS | LIVRÉ (D-418) |
| GR-BANC-B1 | Suppression de `ap_01_trouve.txt`, relecture 10.1 avec reprise de la comparaison D-393 | hephaistos | `preparation/GRAPHRAG/GR-BANC-E02_phase1.md` | 10.1 complet ou arrêt au premier refus ; aucune écriture n8n | FAIT (D-423) ; phase 2 FAITE, 13 cas, refermée (D-427) |
| GR-BANC-V | Verdict des treize cas, règle K-A | qualys | `preparation/GRAPHRAG/QUAL-GR-BANC.md` | verdict par cas | FAIT : non accepté, incomplet ; REPORTÉ (D-431, GR-REPRISE) |
| GR-S6 | Avis sur la levée de B-e | security | `preparation/GRAPHRAG/SEC-GR-S6_avis.md` | L-1 à L-8 | après GR-BANC-V |
| GR-FAB-REL | Relecture de `banc_fenetre.js` (non éprouvé) | security | `preparation/GRAPHRAG/SEC-GR-FAB_relecture.md` | utilisable ou non, empreinte | LIVRÉ : autorisé (D-422) |
| RAC-D5 puis D4-A | Restitution mot pour mot, E-9 à E-11, puis analyse de carte (partie A) | devos | `engine/conducteur/V04_2R_RAC/` | G1 à G10 ; critères de `RAC-A1c` §5 A ; libellés de D-420 | LIVRÉ (D-426) ; RAC-Q2 ACCEPTÉ N0 (D-432) ; RAC-S2 en cours |
| RAC-S2 | Revue avant fusion du raccordement (six points de RAC-Q2) | security | `preparation/RACCORD/SEC-RAC-S2_avis.md` | fusion autorisée ou non ; conditions avant allumage | FAIT ; fusionné `80a5d81` (D-433) ; C-09 à Kris |
| RAC-L1 | Lecture de `05_SKILLS` sous S-3 ; précisions de Kris au contrat ; liste des fichiers à déposer | athena | `preparation/RACCORD/L1/` | sources du Calendrier décrites ; liste exacte | LIVRÉ (D-410) ; dépôt F1 par Kris |
| GR-VOIE-B | Voie gardant les comparaisons sous le contrôle automatique | security | `preparation/GRAPHRAG/SEC-GR-VOIE-B_addendum.md` | avis et phrase | LIVRÉ (D-409) ; phrase demandée à Kris |
| D-OUT-Q4 | Inscrire le verdict du lecteur | qualys | `QUAL-D-OUT-1.md` | section inscrite | ATTEND KRIS (D-408) |
| GR-FAB | Script de fabrication du fichier de fenêtre de l'appelant (`SEC-GR-VOIE-B` §2, §3), sans lancer aucune comparaison | devos | `preparation/GRAPHRAG/BANC-PROC/banc_fenetre.js` | épreuves sur fichiers inventés ; puis une relecture SECURITY | ARRÊTÉE sur refus (D-413) : script écrit, non éprouvé |
| IMP-S1 | Contrôle hors ligne de la règle d'import QUAL-IMP-S1 | devos | `preparation/HYBRIDE/LECTEUR/import/` | règle Q3-8 appliquée sur fichiers inventés | LIVRÉ (D-416) ; qualification avec D-OUT-Q4 |
| RAC-A1c | Boutons du Calendrier, `session_id` d'« Appels », suite Mérite et Analystes, demande CORE des définitions du Calendrier | athena | `preparation/RACCORD/RAC-A1c.md`, `DEMANDE_CORE_calendrier.md` | mandatable ; demande prête | LIVRÉ (D-414) |
| RAC-DP | Identifiants et prénom signalés dans les nœuds extraits : avis avant tout commit | security | `preparation/RACCORD/SEC-RAC-DP_avis.md` | conduite pour D1 et le dossier temporaire | LIVRÉ (D-417) : commit local autorisé sans `03.js` ; différé après E-1 |
| RAC-Q2 | Une qualification du raccordement hors ligne ; scinder C-04 | qualys | `preparation/RACCORD/QUAL-RAC-Q2.md` | verdict | après RAC-D |

## Reprise D-389 (04/12/2026)

| Id | Mission | Resp. | Livrable | Critère de sortie | Statut |
|---|---|---|---|---|---|
| D-OUT-Q3 | Confirmer la condition 5 réécrite par lecture, puis passer la suite et qualifier le lecteur S1 (D-376, D-389, `SEC-LEC-REFUS_avis.md` §3 sauf 5, `SEC-LEC-C5_avis.md` §3) | qualys | `preparation/HYBRIDE/QUAL-D-OUT-1.md` | verdict ; règle d'empreinte à l'import ; arrêt à tout refus ; aucun mode réel | EN COURS |
| D-OUT-1e | Corriger la notice du lecteur (LX-11), rien d'autre ; puis requalification | devos puis qualys | `preparation/HYBRIDE/LECTEUR/LISEZMOI_LECTEUR.md` | verdict | EN COURS (D-404) |
| GR-KA | Consigner K-A et le coût de l'essai dans des règles QUALYS datées, avant tout tour ; recalculer le pire coût de l'essai | qualys | hors dépôt + `preparation/GRAPHRAG/QUAL-GR-KA.md` | aucun envoi ; aucun autre cas ni attendu modifié | FAIT ; coût INCOMPLET (R1 à S6, D-391) |
| GR-BANC | Fenêtre du seul banc (`SEC-GR-S4_avis.md` §10, C1, C3) | hephaistos puis qualys | rapport de fenêtre ; verdict | S-1 (D-390), S-2 (D-389), S-3 (D-388) ; relecture du jour ; arrêt 0,40 | ARRÊTÉE sur refus (D-393) ; contrôle 10.1-6 non fait |
| GR-REFUS-BANC | Instruire le refus et les voies de reprise | security | `preparation/GRAPHRAG/SEC-GR-BANC-REFUS_avis.md` | voie recommandée et accord à demander | LIVRÉ (D-396) ; accord voie A demandé à Kris |
| ATLAS-E04 | Raccorder Mérite, Calendrier et Analystes de jeu ; chemin vers une Alpha intégrée (GO 0 : étude et plan) | atlas | `etudes/ATLAS-E04/` | plan avec missions mandatables, dépendances, GO à demander | LIVRÉ (D-392), `PLAN.md` v1 proposé |
| RAC-D1 | Banc hors ligne Calendrier et analyse de carte (`PLAN.md` §9) | devos | `preparation/RACCORD/D1/` | rejouable sans réseau ni modèle ; aucun fichier existant modifié | ARRÊTÉE sur refus (D-394) ; base de travail à désigner |
| GR-PROC | Procédure unique des sept interventions de Kris et clôture de GR-A ; scripts écrits, non exécutés | hephaistos | `preparation/GRAPHRAG/GR-BANC_procedure_Kris.md`, `preparation/GRAPHRAG/BANC-PROC/` | lisible par Kris ; chaque intervention : but, commande, attendu, arrêt | LIVRÉ en projet (D-401) ; revue SECURITY après SIMPL-1 |
| SIMPL-1 | Tri des contraintes, second refus, simplification de la doctrine, blocages du raccordement | security | `preparation/MAINTENANCE/SIMPL-1_proposition.md` | texte approuvable en une fois ; protections essentielles maintenues | LIVRÉ (D-402) ; accord Kris demandé |
| GR-1CMD | Addendum : commande unique lancée par Kris, quatre points de GR-PROC | security | `preparation/GRAPHRAG/SEC-GR-BANC-REFUS_addendum.md` | une voie recommandée, une phrase | LIVRÉ (D-405) ; accord Kris demandé ; ensuite devos puis security |
| CAP-INV | Fiches de raccordement des workflows Mérite, Calendrier, Analystes de jeu depuis les inventaires LEGACY et le dépôt ; demande des objets de cartes (RAC-K1) | athena | `preparation/RACCORD/CAP-INV_fiches.md` | chaque workflow : réutilisable tel quel ou adaptation nommée ; aucune exécution | LIVRÉ sur le dépôt seul (D-399) |
| RAC-Q1 | Parcours témoins et critères des trois compétences | qualys | `preparation/RACCORD/QUAL-RAC-Q1_parcours.md` | critères vérifiables, synthétiques ; aucune exécution | LIVRÉ (D-400) |
| CAP-ORCH | Convergence fonctionnelle et orchestration des compétences | atlas | `etudes/ATLAS-E04/ORCHESTRATION.md` | parcours Alpha et règles d'orchestration | LIVRÉ, proposé (D-403) |
| RAC-A1b | Complément de contrat : pluriel, relance après détour ou sujet combiné, repli Mérite, `texte_valide` | athena | `preparation/RACCORD/RAC-A1b_complement.md` | `PLAN.md` §11 | LIVRÉ, proposé (D-406) ; B-1 à avis SECURITY, C-04 à scinder par QUALYS |
| RAC-A1 | Contrat court de raccordement ; voie sans attendre S1 | athena | `preparation/RACCORD/RAC-A1_contrat.md` | mandatable | LIVRÉ, proposé (D-398) |
| RAC-S1 | Portée de D-376, identité Calendrier, Mérite « soi seul », lecture de G: | security | `preparation/RACCORD/SEC-RAC-S1_avis.md` | chaque geste classé | LIVRÉ (D-396) |

## Reprise D-376 (04/12/2026)

| Id | Mission | Resp. | Livrable | Critère de sortie | Statut |
|---|---|---|---|---|---|
| GR-PUB | Publier `C8…` en recette (D-377) | hephaistos | `preparation/GRAPHRAG/GR-PUB-C8-E01_rapport.md` | `PUBLICATION CONFIRMEE`, relecture ; sinon arrêt | FAIT (D-378) |
| D-OUT-1c | Destruction de la racine d'épreuve par la suite du lecteur | devos | `preparation/HYBRIDE/LECTEUR/tests/` | `try`/`finally`, absence rendue | modifiée, passage à faire (D-379) |
| D-OUT-Q2 | Condition 5 puis qualification du lecteur sous D-376 | qualys | `preparation/HYBRIDE/QUAL-D-OUT-1.md` | verdict | ARRÊTÉE : condition 5 (D-381) ; accord Kris sur la garde (D-383) |
| D-OUT-1d | Garde de racine en mode test et ses épreuves, sans exécution | devos | `preparation/HYBRIDE/LECTEUR/` | spécification `SEC-LEC-C5_avis.md` §2 et §3 | EN COURS |
| SUITE-N8N-TEST | Même constat sur le mode test de `n8n_acces` | à instruire | — | décision de Kris | OUVERT |
| GR-SUITE | Contrat précisé et chemin à jour (`GR-ESSAIS_suite.md`) | athena | — | — | LIVRÉ (D-380) |
| GR-Q3 (M1) | Campagnes du banc et de conversation hors dépôt, simulations, BC-10, BC-14, coûts | qualys | hors dépôt + `preparation/GRAPHRAG/QUAL-GR-Q3.md` | aucun envoi ; arrêt 0,40 tenu | PARTIEL (D-385) |
| GR-Q1-D | Suite de recopie 35/36, choix D-1 et D-2, valeurs du conducteur | athena | `preparation/GRAPHRAG/GR-Q1_decisions.md` | mandats émettables sans affaiblir | LIVRÉ (D-386) |
| GR-Q1-DEV | Contrôle complémentaire d'admission E15 | devos | `engine/conducteur/V04_2R_RC/tests/controle_admission_e15.js` | A-1 à A-5 | LIVRÉ `7E433C85…C8B3` |
| GR-Q1-QUAL | Preuve de la cause, verdict Q1, campagne de conversation v1 | qualys | `preparation/GRAPHRAG/QUAL-GR-Q1V.md` | §5.2 | ACCEPTÉ, Q1 vert (D-387) |
| GR-S4 (M4) bis | Avis unique avant la fenêtre de banc | security | `preparation/GRAPHRAG/SEC-GR-S4_avis.md` | autorisation du banc, mandat de fenêtre, conditions | LIVRÉ (D-388) |
| GR-BANC (M5) | Fenêtre du seul banc, mandat `SEC-GR-S4` §10 | hephaistos, qualys | rapport de fenêtre | après S-1, S-2, relecture du jour, GO ZEUS | ATTEND KRIS |
| GR-D3-NOT (M2) | Notice du banc à jour | devos | `preparation/GRAPHRAG/D3/NOTICE_D3.md` | note datée, empreinte | EN COURS |
| GR-ETAT (M3) | État en lecture de `C8…`, « Appels », appelants, emplacement | hephaistos | `preparation/GRAPHRAG/GR-ETAT_rapport.md` | aucune modification | FAIT ; `crSYX…` à lire par Kris (D-382) |
| GR-D3-NOT (M2) bis | — | devos | `NOTICE_D3.md` `49FD0743…A97C` | note datée | FAIT |
| GR-S4 (M4) | Avis unique avant fenêtre de banc | security | avis daté | après M1 à M3 | À LANCER |

## Reprise D-354 (03/12/2026)

Arrêt à tout refus. Un seul accès base à la fois. Aucune production, aucun appel payant.

| Id | Mission | Resp. | Livrable | Critère de sortie | Statut |
|---|---|---|---|---|---|
| GR-FID2-Q | Qualifier le contrôle complémentaire, recalcul indépendant, note d'avenant | qualys | `preparation/GRAPHRAG/QUAL-GR-FID2.md` | verdict ; conditions de `GR-FID2_regle.md` | ACCEPTÉ en statique (D-360) |
| GR-AVENANT | Note d'avenant ajoutée à `QUAL-GR` §6 | athena | `QUAL-GR.md` | note à l'identique | FAIT `B19FE07C…D3B3` (D-361) |
| SEC-GR-FID2 | Avis sur écart | security | `preparation/GRAPHRAG/SEC-GR-FID2_avis.md` | avis daté | AUTORISÉ (D-363) ; GR-L2c CONFORME (D-372) ; GR-P6 EN COURS |
| GR-L2c | Fidélité figée, complément, L-2, EOS Recette en lecture | poseidon | `preparation/GRAPHRAG/GR-L2c_rapport.md` | règle D-344, option A ; autre écart = arrêt | après avis |
| QUAL-GR-D3b | Fin de qualification du banc graphe avec le comptage de Kris | qualys | `preparation/GRAPHRAG/QUAL-GR-D3.md` | verdict motivé | REFUSÉ, cycle 1 (D-356) |
| GR-D3-LEC | Lecture de BC-04 ; mandat de correction du relevé | athena | `preparation/GRAPHRAG/GR-D3_lecture_BC04.md` | mandatable | LIVRÉ (D-357) |
| GR-D3-STAT | Statuer sur BC-04 et le contrôle du membre | qualys | `preparation/GRAPHRAG/QUAL-GR-D3_statut.md` | fichier figé neuf | LIVRÉ ; K-LEC à Kris (D-358) |
| GR-D3-COR2 | Corriger le relevé (É-1, É-2) puis requalifier | devos, qualys | `preparation/GRAPHRAG/D3/` | verdict | ACCEPTÉ hors ligne (D-369) ; contrôle C-b à figer (EN COURS), puis avis SECURITY du banc |
| D-OUT-1-C | Contrat du lecteur d'exécutions ; texte B.6 complété | athena | `preparation/HYBRIDE/D-OUT-1_contrat.md` | mandatable | LIVRÉ (D-355) |
| D-OUT-1 | Lecteur d'exécutions, hors ligne | devos, qualys, security | `preparation/HYBRIDE/LECTEUR/` | LX-1 à LX-11 ; emploi après GO | LIVRÉ (D-365) ; à qualifier après arbitrages |
| D-OUT-1-A | Exécutions du candidat non conservées, forme supposée, S-3, S-4 | athena | `preparation/HYBRIDE/D-OUT-1_arbitrages.md` | options et recommandation | LIVRÉ ; K-1, K-2 à Kris (D-366) |
| D-OUT-1b | Corrections du lecteur (§4, LX-12 à LX-17) | devos puis qualys, security | `preparation/HYBRIDE/LECTEUR/` | critères du §4 | LIVRÉ (D-368) |
| D-OUT-Q | Qualifier le lecteur ; règle d'empreinte à l'import | qualys | `preparation/HYBRIDE/QUAL-D-OUT-1.md` | verdict | ARRÊTÉE sur refus (D-371) ; BLOQUÉE sans accord de Kris (D-374) |

## Reprise D-338 (03/12/2026) — remplacée

Niveaux : local autonome ; recette sous GO GR-A (jusqu'au 10/12). Aucune production, aucun appel payant. Arrêt à tout refus. Un seul accès base à la fois.

| Id | Mission | Resp. | Livrable | Critère de sortie | Statut |
|---|---|---|---|---|---|
| GR-L2b | Fidélité `52f8fc25…` puis L-2 `195090bd…` en lecture, EOS Recette | poseidon | `preparation/GRAPHRAG/GR-L2b_rapport.md` | tout conforme ; premier écart = arrêt | ARRÊTÉE : 6 écarts (D-339) |
| GR-FID2 | Contrôle complémentaire des six fonctions (corps exact, attributs, signature), attendus tirés des sources | devos | `preparation/GRAPHRAG/FID2/` | lecture seule, tests locaux ; script figé inchangé ; aucun accès base | LIVRÉ, suspendu : doute D-221, Kris (D-343) |
| GR-FID2-CTR | Règle : ce qui remplace les six lignes pour L-2 ; conduite si écart de fins de ligne | athena | `preparation/GRAPHRAG/GR-FID2_regle.md` | décision écrite, sans calcul | LIVRÉ ; K-1 à K-4 (D-344) |
| GR-FID2-Q | Qualification puis avis SECURITY sur écart | qualys, security | verdict, avis daté | avant toute nouvelle lecture (accord de Kris) | À LANCER |
| HYB-APPEL-V11 | Contrat v1.1 : arrêt 4,00 USD, enveloppe 4,50 sous GO ; 11 cas publiés à part | athena | `preparation/HYBRIDE/HYB-APPEL_contrat.md` | modification mandatable par DEVOS | LIVRÉ (D-340) |
| QUAL-J-11 | Règle des 11 cas, X-4, X-7, dédoublonnage Q-3, avant toute sortie S1 | qualys | `preparation/HYBRIDE/QUAL-J_regles_R4_11cas.md` | cas et attendus inchangés | LIVRÉ (D-341) |
| QUAL-J-T7 | Script `qualys.t7@3` (S-a à S-f), essai à blanc synthétique, empreintes inscrites | qualys | `_qualys/HYB-J/`, `QUAL-J_empreintes.txt` | essai à blanc réussi ; aucune sortie réelle | LIVRÉ (D-346) |
| HYB-S1-FORME | Forme déclarée de `ecarts_contexte` | devos | `preparation/HYBRIDE/HYB-S1_forme_ecarts.md` | confirmable par QUALYS | LIVRÉ |
| QUAL-J-HE | Confirmer H-E ou passer en `@4` | qualys | `_qualys/HYB-J/` | règle R-20 applicable à la forme réelle | LIVRÉ `@4` (D-349) |
| HYB-APPEL-P1b | Arrêt à 4,00 USD dans le banc | devos | arbre `eng/v2-releve` | V11-1 à V11-9 ; candidat S1 inchangé | LIVRÉ `f21c3a7` (D-342) |
| HYB-APPEL-P2b | Requalification du banc | qualys | `QUAL-HYB-APPEL-v1_1.md` | verdict | ACCEPTÉ hors ligne (D-345) |
| HYB-APPEL-P3 | Avis sur le banc S1 v1.1 | security | `preparation/HYBRIDE/SEC-HYB-APPEL_avis.md` | avis par point | LIVRÉ (D-347) |
| HYB-GO-V2 | Contrat du moyen d'appel et page du GO actualisés (avis, coupure, règle des 11 cas, garanties du lanceur) | athena | `HYB-APPEL_contrat.md`, `HYB-GO_comparaison.md` | une page signable, arbitrages groupés | LIVRÉ (D-348) |
| Q-X3 | Conduite d'un tour S1 devant une cible EOS fermée | qualys | `preparation/HYBRIDE/QUAL-X3_cible_fermee.md` | voie suffisante ou retour Kris | LIVRÉ (D-351) |
| QUAL-J-R5 | Règle pour une campagne à cibles fermées, CJ-1d | qualys | `preparation/HYBRIDE/QUAL-J_regles_R5_cibles_fermees.md` | écrite avant toute sortie | LIVRÉ `@5` (D-353) |
| SEC-HYB-PREP | Avis préparatoires au GO de comparaison | security | `preparation/HYBRIDE/SEC-HYB-PREP_avis.md` | avis par point | LIVRÉ (D-352) |
| D-LEC | Le module opérateur et les outils permettent-ils les gestes du futur GO | devos | `preparation/HYBRIDE/D-LEC_outils.md` | manques nommés | LIVRÉ (D-350) |
| D-OUT-1, D-OUT-2 | Lecteur d'exécutions ; fermeture et rétablissement des cibles | athena puis devos, qualys, security | contrat puis outil | accord de Kris avant emploi | APRÈS Q-X3 |
| QUAL-GR-D3b | Fin de qualification du banc graphe avec le comptage de Kris | qualys | `preparation/GRAPHRAG/QUAL-GR-D3.md` | verdict motivé | attend le fichier de Kris |
| GR-P6 | Avis avant publication de `C8…` | security | avis daté | après GR-L2b conforme | À LANCER |

## Reprise D-323 (03/12/2026) — remplacée

Niveaux : local autonome ; recette sous GO GR-A (jusqu'au 10/12). Aucune production, aucun appel payant dans ces missions. Arrêt à tout refus.

| Id | Mission | Resp. | Livrable | Critère de sortie | Statut |
|---|---|---|---|---|---|
| GR-L2 | Fidélité `52f8fc25…` et L-2 `195090bd…` en lecture après la séance SQL | poseidon | `preparation/GRAPHRAG/GR-L2_rapport.md` | 100 % conforme, sinon arrêt | EN COURS |
| GR-ESS | Plus court chemin vers les premiers essais conversationnels sur le graphe | athena | `preparation/GRAPHRAG/GR-ESSAIS_chemin.md` | étapes mandatables, gestes de Kris isolés | EN COURS |
| QUAL-GR-D3 | Relecture du banc graphe, comptage compris | qualys | `preparation/GRAPHRAG/QUAL-GR-D3.md` | verdict motivé | EN COURS |
| QUAL-HYB-S1 | Qualification étape 0 : S1 et adaptateur ; cas incohérent et famille Conversation non instruits | qualys | `preparation/HYBRIDE/QUAL-HYB-S1.md` | verdict motivé | EN COURS |
| HYB-SIG | Le report de la famille Conversation touche-t-il un signal utilisé par la comparaison | athena | `preparation/HYBRIDE/HYB-SIGNAUX_conversation.md` | réponse oui ou non, avec preuve | EN COURS |
| ECH-DEP2 | Usages restants des comptes SYNTH-E1 : traces en base et workflows lisibles (indépendant, non bloquant) | poseidon, hephaistos | `preparation/MNEMO/A2_dependances_SYNTH-E1_v2*.md` | constat ou limite dite ; aucune écriture | EN COURS |
| GR-P6 | Avis avant publication de `C8…` | security | avis daté | après GR-L2 conforme | À LANCER |

## ▶▶ ÉTAPE 0 V2 (D-148, 03/12/2026) — fait foi sur les sections plus anciennes

GO 3. Aucune production, aucune donnée réelle, aucun POC payant. Contrôles proportionnés (D-125).

| Id | Mission | Resp. | Livrable | Critère de sortie | Statut |
|---|---|---|---|---|---|
| V2-P9 | Quatre mécaniques, S-1 à S-6, risques résiduels, en forme courte ; attente MNEMO du 11/12 | athena | `preparation/CONVERGENCE_V2/P9_A_RATIFIER.md`, `ATTENTE_11_12.md` | présentable à Kris sans autre étude | FAIT ; ARB-S1, S2, S6 ratifiés (D-151) |
| V2-AVN | Modalités S3 à S5 et avenant court aux textes figés ; « ne plus utiliser » y compris sur les archives | athena puis security | `preparation/CONVERGENCE_V2/AVENANT_P9_projet.md` | projet présentable, sans réécriture des textes | EN COURS |
| V2-E0 | Contrat court de l'étape 0 : constat EOS, préalables identité et réservation du tour, essai de lecture mémoire, mesure du relevé, préparation de la version A | athena | `preparation/CONVERGENCE_V2/ETAPE0_CONTRAT.md` | missions DEVOS, HÉPHAÏSTOS, POSÉIDON, QUALYS directement mandatables | EN COURS |
| V2-MES | Banc de mesure F01 à F03 (scènes) et explication des écarts de latence et de coût sur les traces existantes | qualys | `preparation/CONVERGENCE_V2/MESURE_QUALYS.md` | critères mesurables, leviers de latence | EN COURS |
| SEC-TRACES | Vérification ciblée de l'incident de périmètre ATLAS | security | `preparation/CONVERGENCE_V2/SEC-TRACES_ATLAS.md` | confirmé ou infirmé sur traces | EN COURS |
| V2-O1 | Accès EOS en recette (« Appels ») : options, avis, fiche de Kris | devos, security, ZEUS | `O1_APPELS_options.md`, `SEC-O1_avis.md` | un tour avec EOS admis | EN COURS (priorité 1, D-158) |
| V2-TR | Traces EOS à six états | athena puis devos, qualys | contrat court | six états distingués et testés | EN COURS (contrat) |
| V2-P9A | Arbitrage ciblé : ce que l'Alpha doit avoir en mémoire, ce qui attend les archives profondes | athena, security | `P9_ALPHA.md` | deux pages, un seul arbitrage | EN COURS |
| V2-ACCES | Garde A-1 ; `appels_lire` et outil d'écriture (D-162) | devos, qualys, security | branche `eng/v2-acces` | fusion, quatre `verifier`, lecture puis ouverture d'« Appels », un tour EOS | EN COURS (priorité 1) |
| V2-JEV | Place de JEV avant le gel diagnostique ; non-duplication ; mesures discriminantes ENGINE, EOS, JEV | athena | `V2_JEV_position.md` | avant E0-D2 | EN COURS |
| V2-KRIS07 | Capture des droits (recette) et relevé GJ-0.2 (production, lecture seule) | Kris | `preparation/KRIS/INTERVENTION_KRIS_07.md` | fichiers déposés | EN ATTENTE DE KRIS |
| V2-PG | Réouverture de l'accès recette après la capture | security, devos, poseidon | — | gardes franchies | BLOQUÉ (V2-KRIS07) |
| V2-A | Version A « comprendre » | devos, qualys | — | après V2-E0 et mesure | À LANCER |

## ▶ PHASE OPÉRATIONNELLE (D-114, 02/12/2026) — fait foi sur les sections plus anciennes

GO 3. Commun à toutes les missions : pas de production, pas d'outil `mcp__`, aucun secret, hôte ni URL dans un fichier ; après un refus d'outil, arrêt sur le point et rapport (D-079).

### Chaîne prioritaire

| Id | Mission | Resp. | Prérequis | Écritures autorisées / livrable | Critère de sortie | Statut |
|---|---|---|---|---|---|---|
| OPS-01H | Accès n8n, puis confirmation ciblée : réglages D-113, politique n8n, dépendances de recette. **Lecture seule** (`lister`, `lire`, `executions`, `execution`) ; coût LLM 0 | hephaistos | E4 | `preparation/OPS/OPS-01H_n8n.md` ; sorties de `lire` hors dépôt | constats V/D/I ; aucune écriture n8n | FAIT (D-115) |
| OPS-01P | `verifier` et `verifier_ecriture` sur EOS Recette et FanZone Recette ; coût 0 | poseidon | E4 | `preparation/OPS/OPS-01P_pg.md` | quatre résultats avec code de sortie | FAIT : 4 échecs identiques dans la garde G4 (`permission denied for schema auth`), après connexion réussie ; aucune écriture ; N14 non fait |
| OPS-01P-C (ACCES-C4) | (a) garde G4 sans `USAGE`, cycle 1 ; (b) fiches 12 bis ; (c) étude v0.4.1 recréé dans le périmètre (D-115) | devos, qualys, security, ZEUS (fusion) | OPS-01H et P rendues | branche `eng/pg-g4` : `outils/pg_acces_commun.ps1`, tests PG, notice, `PROCEDURE_AGENTS.md`, fiche 05, `preparation/OPS/ACCES-C4_rapport.md` | tests verts, QUALYS et SECURITY favorables, fusion, puis rejeu des 4 vérifications et N14 | FAIT, fusionné `ea782d9` (D-116) |
| OPS-01Q | Vérification indépendante des accès en lecture (`verifier` PG, `lister` et `lire` n8n) | qualys | OPS-01P rendue (verrou à un processus) | `preparation/OPS/OPS-01Q_acces.md` | verdict motivé | FAIT pour n8n ; `verifier` PG après PG-REPRISE |
| OPS-02 | Avis court d'activation (journaux des deux scripts ; O-E4-1 ; clé créée avant le contrôle D-113) | security | OPS-01H, P, Q | `preparation/OPS/OPS-02_avis_activation.md` | verdict et réserves | FAIT (D-116) : une réserve bloquante, C-24.3 |
| PG-REPRISE | Quatre vérifications, N14 | poseidon puis qualys | fusion ACCES-C4 | `preparation/OPS/PG-REPRISE.md` | gardes franchies | ARRÊTÉE : `verifier` EOS refusé G4 (code 2), sous-contrôle non restitué ; aucune relance |
| PG-DIAG | La garde restitue tous les sous-contrôles en échec avec les objets (libellés fixes), sans rien assouplir ; puis QUALYS, SECURITY, fusion, nouveau GO pour les vérifications | devos, qualys, security, ZEUS | fin de QR-OUTILS (copie de travail) | `outils/pg_acces*`, tests, notice | cause nommée à l'exécution réelle | FAIT, fusionné `c737a94` (D-118) |
| PG-PASSAGE | Quatre vérifications réelles avec diagnostic ; N14 si succès | poseidon | D-118 | `preparation/OPS/PG-PASSAGE.md` | cause nommée ou gardes franchies | FAIT : cause nommée (D-119) ; N14 non fait |
| PG-CAPTURE | Relecture de la requête de capture, fiche Kris ; puis choix A/B/C | security, Kris | D-119 | `preparation/OPS/FICHE_KRIS_CAPTURE_PG.md` | capture rendue, décision de Kris | EN ATTENTE DE KRIS (capture, non urgent) (D-120) |
| QR-OUTILS | `noter_qr` à trois versions, comparateur, empreintes figées avant la première passe | qualys | — | `qualification/banc_qr/`, `preparation/OPS/QR-OUTILS.md` | tests verts, simulations | FAIT (D-117) |
| OPS-03 | Étapes 12 bis puis 12 ter : créer v0.4.2 et v0.4.2-r, mettre à jour l'appelant, simulations à coût nul | hephaistos | OPS-02 favorable, réserves levées | procédure `preparation/K2/n8n_acces/PROCEDURE_AGENTS.md` | identifiants, empreintes, simulations conformes | FAIT (D-126 à D-131) |
| OPS-04 | Campagnes : QR-01 et part réservée sur v0.4.2, étalonnage M8, QR-02 et part réservée sur v0.4.2-r (`ENV-QUALYS`, estimation 3 à 8 USD, alerte à 12 USD) | qualys (+ hephaistos pour les fenêtres) | OPS-03 | preuves de campagne, `qualification/` | critères Q de D-111 | parties publiques FAITES (D-132) ; réserve et M8 à faire |
| OPS-05 | **Comparatif v0.4.1 → v0.4.2 → v0.4.2-r** et appréciation conversationnelle et golfique ; restitution à Kris | qualys puis ZEUS | OPS-04 | `qualification/evaluation/` et synthèse produit | livrable prioritaire de Kris | FAIT sur les cas publics (D-133) ; seconde lecture, annotations, réserve à faire |

### Chantiers de fond (indépendants de la chaîne, sans conflit de ressources)

| Id | Chantier | État repris | Prochaine mission | Statut |
|---|---|---|---|---|
| V042R-E2 | v0.4.2-r étape 2 (lots C et B, RV-1) | contrat ENG-09 v1.3 ; environ 9,75 jours indicatifs au total | DEVOS, de préférence informé par le rejeu de l'étape 1 (OPS-04) | EN COURS (D-136) |
| V043 | v0.4.3, entonnoir, vers l'Alpha | ENG-05 v1.2 proposé ; plan livré `preparation/ENG-05/PLAN_V043_v1.md` (proposé, V043-CADRAGE) ; pilote driving `preparation/F5/PILOTE_DRIVING_v1.md` (aucune connaissance départ structurée dans le dépôt, GJ-0.2 absent) | K et Z-3 statués (D-121) ; L1-L2 livrés `eng/v043`, non qualifiés ; ENG-05 v1.3 (ATHÉNA) puis ajustements et QUALYS ; L0 après 12 ter | EN COURS |
| GJ | Grand jeu, driving pilote | GJ-0.3 méthode ; S3-G recommandée par ZEUS ; documents dans `docs/reference/graphrag/` | cadrage du pilote driving par ATHÉNA ; GJ-0.2 [I] | À LANCER |
| GRAPH | GraphRAG | 9 documents de référence reçus (D-105) | rattaché à GJ (méthode `graphe-secteur-nils`) | À LANCER avec GJ |
| CARTES | Tables de cartes en recette (voie A) | O-5 validé ; définitions absentes du dépôt ; prompt CORE préparé | attendre l'extraction ciblée ; lecture de structure de recette possible par POSÉIDON après OPS-02 | EN ATTENTE (définitions) |
| CONV-V2 | Rendez-vous de convergence V2 (D-143, D-147) ; ZEUS pilote MNEMO | dossier remis | arbitrages de Kris, puis plan (ATLAS, mode Projet) | EN ATTENTE DE KRIS ; aucun développement ; V042R-E2 et V043 préservés sur leurs branches, non fusionnés |
| PERSO-TECH | Technicité adaptée à la connaissance et à l'expérience du joueur (D-134) ; termes golfiques usuels admis, expliqués au besoin | principe produit ; lexique QR à réviser avant la prochaine passe (QUALYS), contrat Q-7 à préciser (ATHÉNA) | à intégrer à l'intelligence relationnelle et à la personnalisation | PROPOSÉ |
| OUT-DIVERS | B-17 à B-19, O-26e-1, O-26d-2, R-1 et R-2 de v0.4.2 | notés | prochain cycle DEVOS du module concerné | EN RÉSERVE |

> **▶ REPRISE (D-048, 29/11/2026)** : la suspension ci-dessous est levée. Les missions reprennent dans l'ordre d'ETAT.
>
> **Conditions de SECURITY (bloquantes pour l'événement visé)**
>
> | Id | Condition | Bloque | Statut |
> |---|---|---|---|
> | CS-1 | Corrections prévues à S+1 faites | toute ouverture élargie de la bêta (B2 et au-delà de B1) | À FAIRE (session NILS SECURITY) |
> | CS-2 | Lot C appliqué | la première migration de production issue de NILS FACTORY | À FAIRE |
> | CS-3 | B4 fait | la reprise de la PWA interclubs | À FAIRE |
> | SEC-A-bis | Lot A-bis : licences lisibles par les visiteurs | — | [I] : appliqué ? À confirmer par Kris ; en tête du backlog de sécurité si ouvert |
>
> **État après la reprise (29/11, soir)** : F01-R-1b FAIT (lots A à H) ; F01-R-1c v1 FAIT ; ATLAS-E01 passe 2 FAITE (`PLAN.md` proposé, 31 missions, à reprendre dans ce backlog après la décision de Kris sur `ARBITRAGES_KRIS_02.md` A1 et A2, avec le lot I ajouté) ; consultations de la passe 2 (Q-A2, Q-S2, Q-Q2, Q-D2) PROPOSÉES, non lancées : elles ne bloquent pas K1.
>
> **(historique) ⏸ SUSPENSION TEMPORAIRE (Kris, 29/11/2026)** : priorité aux vulnérabilités de NILS Fanzone en production, conduites par la session historique NILS SECURITY. Toutes les missions ci-dessous sont **EN ATTENTE**, et aucune nouvelle mission structurante n'est lancée. Les passations et la consolidation documentaire autorisées continuent. Reprise sur arbitrage explicite de Kris, aux conditions de `POINT_DE_REPRISE_ROAD_TO_ALPHA.md` §0.
>
> | Mission | État figé | Reprise (point de reprise) |
> |---|---|---|
> | F01-R-1a | FAIT | — |
> | F01-R-1b | lots A, B, C FAITS (non versionnés) ; D à H non lancés | §8, étape 6 |
> | F01-R-1c (fiches de ZEUS) | non commencée | §8, étape 6 |
> | F01-R-PA (passations) | prompts prêts, envoi par Kris | §5 (autorisé pendant la suspension) |
> | ATLAS-E01 | passe 1 et consultations Q-S1, Q-D1, Q-Q1, Q-A1 FAITES ; passe 2 non lancée | §7 |
> | SEC-NE-09 (relevé U1) | protocole FAIT ; exécution par Kris | §8, étape 4 |
> | U2 (secrets potentiels) | dossier remis à Kris ; 23 fichiers exclus | §3 |
> | QUAL-SOCLE-01 | v0 FAIT (non versionné) | §6 |
> | Avenant v0.4 | à décider par Kris, proposition de CORE | §4 |

---

## NE-INST-01. Contrôle d'installation de NILS FACTORY v2 — TERMINÉE

- **GO** : GO 0, lecture seule.
- **Validation** : Kris, 29/11/2026 (D-025).
- **Délégations** : ATLAS (vérification), SECURITY (instruction préliminaire, devenue NP1-SEC-A).

## NE-PIL-01. Pilotage permanent et Git local — EN COURS

- **Responsable** : ZEUS.
- **GO** : GO 0 et exception D-027.
- **Livrables** : `ETAT.md`, `BACKLOG.md`, `DECISIONS.md`, `.gitignore`, dépôt local avec un premier commit.
- **Critères de sortie** :
  - contrôle de l'absence de secrets fait avant la mise sous version ;
  - dépôt local seulement, sans distant ;
  - premier commit contenant uniquement les fichiers autorisés par D-027.

## NE-PREP-01. Préparation opérationnelle des accès — EN COURS (préparation seulement)

- **Origine** : D-001, D-023 et D-024 ; mandat du 29/11 (D-026, D-028).
- **Les treize exigences du backlog F00 restent valables**, dont la 12 (R6) et la 13 (R1).
- **Chemins autorisés en écriture** :
  - ZEUS : `preparation\NE-PREP-01\` ;
  - ATHÉNA : `ATH-NE-01` seulement ;
  - SECURITY : `SEC-NE-02` seulement, au moment de NP1-SEC-B.

| Id | Tâche | Resp. | Prérequis | Livrable | Critère | Statut |
|---|---|---|---|---|---|---|
| NP1-SEC-A | Instruction préliminaire : native, indirects, cadrage, Skills, MCP | security | — | `preparation/NE-PREP-01/SEC-NE-01_avis_preliminaire.md` | avis motivé, V/D/I | FAIT |
| NP1-ATH-A | Matrice agent × environnement × classe × droit ; 5 niveaux (visibilité, chargement, appel, action indirecte, autorisation) ; périmètres d'écriture ; utilité des connecteurs | athena | — | `ATH-NE-01_matrice_acces.md` v1.0 | parties (a) à (e) complètes, arbitrages signalés | FAIT |
| NP1-SEC-B | Consolidation : configuration candidate (non installée), protocole T1 à T11, critères d'acceptation, restauration, risques de la matrice | security | NP1-ATH-A | `SEC-NE-02_proposition_consolidee.md`, `settings_candidat_NE-PREP-01.json` | permet à Kris de tout décider en une fois | FAIT |
| NP1-ARB | Arbitrage de la configuration et du protocole | Kris | NP1-SEC-B | D-032 | — | FAIT sur le principe |
| NP1-SEC-C | Candidat v2 : syntaxe des Skills, G:, sans O-15, `mcp__*` examiné ; protocole final (T10 sur les Skills, T11 en observation seule) | security | NP1-ARB, D-033 | `settings_candidat_NE-PREP-01_v2.json`, `SEC-NE-03_candidat_final.md` | soumis à Kris avant installation | EN COURS |
| NP1-CFG | Application selon D-011, puis qualification ciblée (phase 1 : v3 ; phase 2 : v4 sur G:) | Kris (application), agents (essais), security (contrôle) | NP1-ARB, témoin créé par Kris | preuves des refus | interdictions anciennes et nouvelles vérifiées | FAIT : phase 1 (D-035), phase 2 (D-040) ; commit de v4 par Kris en attente |
| NP1-SEC-G | Contrôle de sortie de la phase 2, validation de la variante A3, conditions du mode Auto | security | phase 2 | `SEC-NE-07_controle_sortie_phase2.md` | verdict motivé | FAIT |
| NP1-ISO | Solution d'isolation proportionnée avant toute donnée réelle | security, athena | NP1-ARB | proposition | — | DIFFÉRÉ (D-028) |
| NP1-MCP | Ouverture des connecteurs agent par agent, en lecture d'abord | ZEUS, security | R6 arbitrée | — | refus d'écriture observé sur un objet de test | BLOQUÉ (R6) |

- **Conditions d'arrêt** :
  - toute écriture distante ;
  - tout accès à un identifiant sensible ;
  - toute modification de configuration avant NP1-ARB.

## F01-R. Plan sécurisé de remise en route — EN COURS (étape 1, lancée le 29/11 après A3 CONFORME)

- **Mandat** : `C:\NILS\cadrage\05_MANDAT_F01R_ZEUS.md` (v2).
- **GO** : GO 0. La reprise des développements qu'il proposera demandera le GO 3.
- **Nature** : inventaire et préparation de missions, pas un développement.
- **Livrable** : `PLAN_REPRISE_F01R.md`, dans `nils-engine`. Son emplacement exact sera fixé au lancement, conformément à D-027.
- **Chantiers à couvrir** : CORE, JEV, R4 et AIG, SKILLS, GOLF INTELLIGENCE, MEMORY, TRAJECTOIRE, SECURITY, LEGACY, CONVERGENCE, les patrimoines ANALYTICS et DATA, et les compétences du registre §8.
- **Déroulement** :
  1. ZEUS : fiches par chantier ;
  2. ATHÉNA : dépendances et contrats gelés ;
  3. SECURITY : opérations autorisées, restreintes ou bloquées ;
  4. QUALYS : critères d'acceptation ;
  5. DEVOS : missions exécutables ;
  6. ZEUS : plan consolidé.
- **Prérequis** :

| # | Prérequis | Statut | Qui |
|---|---|---|---|
| F1-P0 | Protections installées et qualifiées (NP1-CFG), règles Edit sur G: comprises | **LEVÉ** : commit `b7c10bf` constaté [V] | Kris, SECURITY |
| F1-P0b | Comptage A3 par ATHÉNA, verdict CONFORME, première délégation d'une nouvelle session (SEC-NE-07 §3) | **LEVÉ** : CONFORME, 29/11 16:22 (`preparation/F01-R/F01-R_registre.md`) | ZEUS, ATHÉNA |
| F1-P1 | NILS SHARED : `G:\Mon Drive\NILS SHARED`, en consultation exclusive (D-032) | [D] chemin donné par Kris. Ouverture à l'environnement par Kris **après** NP1-CFG et vérification du périmètre | Kris |
| F1-P2 | NILS LEGACY : `G:\Mon Drive\NILS LEGACY`, en consultation exclusive (D-032) | idem F1-P1 | Kris |
| F1-P3 | Passations `PASSATION_<CHANTIER>_2026-11-28.md` | **ABSENTES** [V Glob ATHÉNA, 29/11] ; envoi préparé (`ENVOI_PASSATIONS.md`) ; ancien statut : à confirmer, au fil des annonces de Kris. Ce n'est pas un blocage général : un chantier sans passation est classé « à qualifier » | Kris |
| F1-P4 | Accès en lecture seule à n8n et Supabase | BLOQUÉ (R6). F01-R démarre sans, en mode documentaire | — |
| F1-P5 | Règle des corpus : tout corpus non classé est traité comme scellé ; `06_SECURITY/rapports_detailles/` est réservé à SECURITY | applicable | tous |
| F1-P6 | CORE et JEV joignables, pour l'autorité sur le conducteur et sur les corpus | [I] | Kris |

- **Conditions d'arrêt** (mandat §7) :
  - contradiction entre passations sur le chemin critique ;
  - opération laissée à moitié faite ;
  - secret ou corpus scellé dans une source ;
  - modification d'un contrat gelé.
- **Lancement** : dès que F1-P0 et F1-P1 sont levés et que Kris a confirmé l'accès documentaire, ZEUS lance l'étape 1 en lecture seule, sans nouvel arbitrage (D-032). Il travaille chantier par chantier, au fil des passations disponibles.
- **Modalité en mode Auto (D-040, SEC-NE-07 §4)** : ATHÉNA lit G: et remet des extraits (faits, chemins, citations courtes, statuts) ; ZEUS rédige les fiches sans lire G: lui-même. Grep seulement sur fichiers nommés. Corpus non classés : chemin seul. Lecture de n8n et Supabase : BLOQUÉE (F1-P4).

### Missions de l'étape 1 (mandats ZEUS, 29/11)

| Id | Objet | Resp. | GO | Lecture | Écriture | Livrable et critère de sortie | Statut |
|---|---|---|---|---|---|---|---|
| F01-R-1a | Cartographie documentaire de S et L par chantier ; repérage des passations, états, contrats, rapports ; dépendances critiques CORE, MEMORY, divergence `INTEGRATION_MNEMO_E1` ; liste des zones scellées (chemins seuls) | athena | 0 | S, L (Glob ; Read et Grep ciblés hors scellés) | `preparation/F01-R/extraits/` seulement | `EX-00_cartographie.md` et `EX-01_dependances_critiques.md` ; chaque fait en [V]/[D]/[I] avec chemin ; aucun secret ni contenu scellé | **FAIT** 29/11 (grep ZEUS : aucune adresse ni aucun secret) |
| F01-R-1b | Extraits par chantier, 8 lots (EX-00 §7), environ 60 lectures, sous RC-DP | athena | 0 | idem, hors fichiers à secrets (U2) | idem | `EX-1x_<chantier>.md` | EN COURS : lots A, B, C lancés (D-044) ; D à H ensuite |
| F01-R-PA | Envoi des demandes de passation | Kris | — | — | — | `preparation/F01-R/PASSATIONS_PROMPTS_v2.md` | À FAIRE par Kris (8 prompts prêts) |
| SEC-NE-09 | Protocole de relevé en lecture seule de `club.mes_golfs`, `nils_calendrier`, H4 (exécuté par Kris en session de cadrage) | security | 0 | nils-engine, cadrage | `preparation/F01-R/` | `SEC-NE-09_protocole_mes_golfs.md` | EN COURS |
| U2-INV | Chemins exacts des fichiers à risque de secret (Glob, noms seuls) | athena | 0 | G: par Glob seul | `preparation/F01-R/` | `U2_INVENTAIRE_NOMS.md` | EN COURS |
| QUAL-SOCLE-01 | Socle commun de qualification, cadrage du banc NR-LEG, questions pour JEV et CORE | qualys | 0 | nils-engine, cadrage (sans G:) | `preparation/QUAL-SOCLE-01/` | 3 fichiers | EN COURS |
| F01-R-1c | Fiches par chantier (mandat §4, étape 1) | ZEUS | 0 | extraits seulement | `preparation/F01-R/fiches/` | une fiche par chantier ; sans passation : « à qualifier » | À LANCER après 1b |

- **Conditions d'arrêt** : celles du mandat §7, plus A4, A4-bis, A4-ter et SEC-NE-07 §4.2. ZEUS ne lit pas G:.

## ATLAS-E01. Première étude réelle d'ATLAS — EN COURS (lancée le 29/11 après A3 CONFORME)

- **Sujet** : comparaison des compétences P4 à reconnecter avec le registre LEGACY (08 §G1).
- **Objectifs (Kris)** :
  - maximiser la réutilisation des capacités existantes avant tout nouveau développement ;
  - évaluer la valeur ajoutée des Skills d'ATLAS sur une vraie mission.
- **Usage** : alimente le volet « compétences du registre §8 » de F01-R et le chemin critique vers la bêta.
- **Mode** : étude approfondie, volet documentaire (NE-PREP-01, étapes F2-3 et F3), sans connecteur ni donnée sensible.
- **Prérequis** :
  - F1-P0 et F1-P2 (LEGACY ouvert en lecture) ;
  - dossier `etudes\ATLAS-E01\`, avec un sous-dossier `consultations\`, ouvert par ZEUS au lancement.
- **Démontre** : les points 1 à 7 et 9 de F3. Le point 8 relève du volet réel.
- **Mandat de lancement (ZEUS, 29/11)** : GO 0 ; lecture de L et S par ATLAS (Glob, Read ciblé, Grep sur fichiers nommés) ; écriture dans `etudes/ATLAS-E01/` seulement ; aucun Skill trouvé dans G:, aucun Skill distant ni connecteur (A4-ter) ; corpus non classés et `06_SECURITY/rapports_detailles/` : chemin seul. Limite d'effort : une passe documentaire, puis position écrite (`ETUDE.md`) et demandes de consultation (`consultations/DEMANDES.md`) ; ATLAS ne lance aucune consultation. Critère de sortie de la passe 1 : position remise, avec existant classé (fonctionne, inexploité, à adapter, à développer, irréalisable, à vérifier).

## GO de chantier GR-A : graphe EOS en recette — ACCORDÉ (D-230)

- Périmètre, opérations, essais, retours, arrêts : `preparation/GRAPHRAG/SEC-GR-CHANTIER_avis.md` §2 (fait partie du GO). Échéance 10/12/2026. Enveloppe 0,50 USD sur `ENV-QUALYS`.
- Plan : `preparation/GRAPHRAG/GR-02_plan_installation.md`.
- Missions : GR-01 copie expurgée (arrêtée, D-218) ; GR-03 scripts (arrêtée, D-221) ; L-1 (POSÉIDON, sous GO) ; QUALYS ; application SQL par Kris ; L-2 ; publication `C8GrPyxjt2ZQcyGs` ; essais.

## GO de chantier MN-A : carnet synthétique MNÉMO en recette — ACCORDÉ (D-230)

- Périmètre, essais, gestes, arrêts : `preparation/MNEMO/SEC-MN-CHANTIER_avis.md` §2. Échéance 17/12/2026. 60 tours au plus, 2,50 USD `ENV-BENCH`.
- Lot : `eng/v2-app4` (APP-4, carnet V2), non fusionné.
- En préparation locale : script d'échéance du bail SYNTH-E1 (DEVOS) ; campagnes et grilles (QUALYS).

## Maintenance de NILS FACTORY — à capitaliser, non planifiée (D-204, 03/12/2026)

Aucune étude ni règle nouvelle maintenant (Kris). Matière à reprendre le moment venu :
- Refus du contrôle automatique du 03/12 : D-170, D-172, D-179, D-181, D-186, D-193, D-203, D-205 (commande sans effet lancée par habitude).
- Plusieurs suivent une commande composée par un agent, avec une instruction ou une forme interdite par son mandat. La consigne écrite « un programme par commande » ne l'empêche pas à elle seule ; les règles de permissions proposées n'empêchent pas les tubes.
- Pistes à examiner plus tard, non retenues : commande outillée unique pour les empreintes et les contrôles courants ; contrôle avant exécution.
- Un refus peut aussi frapper une commande de lecture sans écart apparent (D-181).

## Missions indépendantes des blocages de sécurité

Elles sont toutes documentaires, sous GO 0.

| Id | Mission | Dépend de | Bloquée par R1 ou R6 |
|---|---|---|---|
| F01-R étapes 1 et 2 | Fiches chantier et graphe des dépendances | F1-P0, F1-P1 ; passations au fil de l'eau | non |
| ATLAS-E01 | Étude P4 ou LEGACY | F1-P0, F1-P2 | non |
| CORP-01 | Classement des corpus (développement, banc ouvert, scellé), par JEV et QUALYS, sur chemins et empreintes seulement | F1-P1, JEV | non |
| MNEMO-01 | Comparaison par empreinte des deux copies de `INTEGRATION_MNEMO_E1` (B2, A4) | F1-P1, CORE | non |
| QUAL-BA-01 | Conception du banc aveugle, par QUALYS et SECURITY (NE-PREP-01, étape 8) | accord de Kris | conception seulement |
| A1-GOUV | Validation de l'avenant ZEUS-CORE | Kris, puis accusé de CORE | non |

---

Le relevé des missions est tenu dans `RELEVE_MISSIONS.md` (D-032).

---

## ROAD TO ALPHA — plan adopté (D-049)

Source : `etudes/ATLAS-E01/PLAN.md` §4 (passe 2 d'ATLAS), **repris à l'identique** ; le lot I et le suivi réel sont ajoutés par ZEUS. La référence prévisionnelle reste `PLAN.md` ; **ce backlog dit le réel**. GO 0 jusqu'à la confirmation explicite du GO 2 par Kris.
Chemin critique de l'Alpha : `ALP-K1 → ALP-C1 → (ALP-I0 → ALP-I0S → ALP-GO2 → ALP-I1 → ALP-I4) → ALP-C2 → ALP-K2 → ALP-C5 → ALP-C6 → ALP-C7 → ALP-Q5 → ALP-Q6 → ALP-Q7 → K3`. Branche quasi critique : `ALP-C3 → ALP-Q3` (corpus R4/AIG scellé).

#### Lot 0 — Arbitrages de trajectoire

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| ALP-K1 | Paquet d'arbitrages n° 1 (contenu au §10) | ZEUS → Kris | `PLAN.md` relu par ZEUS ; réponses `DEMANDES_passe2.md` si elles arrivent avant | décisions consignées dans `DECISIONS.md` | chaque point K1-x tranché ou reporté explicitement en K2 | 1 sollicitation de Kris ; 0-1 cycle de reformulation | GO 0 |

#### Lot A — Conducteur v0.4 (piste CORE)

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| ALP-C1 | Envoi groupé à CORE : passation, Q-C1 à Q-C10 d'ATHÉNA, demande d'avenant E-1/E-2, questions de QUALYS, Q-C1 à Q-C3 d'ATLAS (acquis conversationnels, K14), **spécification écrite de la continuité de v0.4**, version de CC12 | CORE (via Kris) | envoi déjà préparé (D-048) ; ajout des deux derniers points par ZEUS | `PASSATION_CORE_2026-11-28.md` ; `PROPOSITION_AVENANT_v0_4_E1_E2_*.md` ; réponses écrites | les dix questions répondues ; avenant au format demandé (6 rubriques) ; spécification de continuité déposée | 1 acte de Kris ; 1-2 allers-retours avec CORE ; non étalonné | GO 0 (documentaire) |
| ALP-C2 | Vérification de cohérence : proposition d'avenant face au contrat v2 et à CC12 ; passation CORE face à EX-1A | athena | ALP-C1 | note de cohérence dans `preparation/F01-R/` | chaque ligne touchée : compatible, avenant, contradiction ; écarts avec EX-1A listés | 1 délégation, 0-1 cycle | GO 0 ; lecture G: sous RC-DP et exclusions |
| ALP-C3 | Envoi groupé à JEV : statut des entrées R3 v1.1 (I-2, B9), classement CORP-01 de ses corpus, contresignature de l'avenant si V-0 ou V-1 changent, questions de QUALYS | JEV (via Kris) | envoi préparé (D-048) | passation JEV ; classement par chemins et empreintes | statut des entrées R3 écrit ; CORP-01 couvre R3, M3, `R4_AIG_DEV` | 1 acte de Kris (même envoi que C1 si possible) ; 1-2 allers-retours | GO 0 |
| ALP-C4 | SECURITY, préalables de mesure : absence de credential dans le candidat (I-6), qualification du simulateur CORE, relecture des 5 nœuds, verdict P2-a, O-2, O-6 | security | ALP-C1 (fichiers désignés par CORE) | verdict daté | chaque point autorisé, restreint ou bloqué, avec preuve | 1-2 délégations, 1 cycle probable ; non étalonné | GO 0 ; **SECURITY ne lit pas G: en mode Auto** (D-040) : extraits par ATHÉNA ou session en mode Manuel |
| ALP-K2 | Paquet d'arbitrages n° 2 (contenu au §10) | ZEUS → Kris | ALP-C2, ALP-C3, ALP-C4, ALP-Q1, ALP-Q2 | décisions consignées | avenant gelé ou repli T-5 appliqué ; import autorisé ou refusé ; budget fixé | 1 sollicitation | — |
| ALP-C5 | Import manuel du candidat, inactif, `callerIds` vide ; ré-export ; `verifier_import.js` = `identique: true` ; identifiant et version consignés (I-4, I-5) | CORE ou Kris (I-7) | ALP-K2 | identifiant n8n et empreintes | `identique: true` ; workflow inactif | 1 acte ; 0-1 reprise | **autorisation explicite de Kris (D-044)** ; n8n de recette ; hors agents (R6) |
| ALP-C6 | P2-a (87 tours, référence de coût et de latence), puis V-0 en ligne (drapeaux éteints) | CORE | ALP-C5 ; verdict ALP-C4 ; `callerIds` (nouvelle empreinte du gel, Q-C4) | rapports P2-a et V-0 | V-0 conforme ; empreinte de référence consignée | non étalonné | GO Cloud plafonné (≤ 3 USD pour P2-a [D]) ; GO `callerIds` |
| ALP-C7 | V-1, V-2 et V-5 en ligne | CORE | ALP-C6 ; avenant gelé (V-1 reformulé) | rapports | seuils O-1 tenus | non étalonné | GO Cloud dans l'enveloppe K2 |

#### Lot Q — Qualification du socle (lancé avec K1, en parallèle du lot A)

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| ALP-Q1 | Annexe d'application au §8 : socle S1-S11 et E1-E6 en forme contractuelle ; procédure de mise à jour du registre (O-1) ; sens de « recette E1 », « lecture seule », « partiel » (O-2) ; rattachement des acquis du conducteur (O-3) ; niveau A1 retenu en K1 | athena (forme), qualys (contenu) | ALP-K1 (T-3) | projet d'annexe v1 | aucune ligne gelée modifiée (3 conditions de Q-A1 §2.5) ; prêt pour CORE et JEV | 1-2 délégations, 1 cycle probable | GO 0 |
| ALP-Q2 | Mécanisme de mise hors de portée des attendus (O1 à O4 de QUALYS) et lieu d'écriture des journaux pendant les passes | security | — | avis motivé | une option par jalon (Alpha, B1), niveau TECH ou MANDAT dit | 1 délégation, 0-1 cycle | GO 0 |
| ALP-Q3 | Corpus officiel scellé R4 et AIG, seconde annotation, vocabulaires confirmés | JEV (via Kris) | ALP-C3 (CORP-01), ALP-Q2 ; trace du gel v2 (C-4) | corpus scellé, empreinte déposée | empreinte déposée avant toute passe ; aucun attendu dans un dossier partagé | non étalonné ; **probablement le plus long du lot** [H] | GO distinct de Kris pour le corpus (condition de la contresignature JEV [D EX-1C §10]) |
| ALP-Q4 | NR-LEG, bloc CONT, **couche ouverte** : 11 familles, intitulés, règles de forme (55 cas visés) | qualys | spécification de continuité (ALP-C1) | familles gelées en couche ouverte | ≥ 40 % de négatifs ; aucune donnée réelle ; frontière avec R4 acceptée par JEV | 1-2 délégations, 1 cycle | GO 0 (rédaction synthétique) |
| ALP-Q5 | NR-LEG CONT, **couche scellée** : instances neuves et attendus, double annotation | qualys + annotateur 2 (JEV) | ALP-Q2, ALP-Q4 ; candidat figé après ALP-C7 (O4) | corpus scellé, empreinte | accord d'annotation publié ; désaccords arbitrés avant gel | non étalonné | GO 0 pour la rédaction ; stockage selon ALP-Q2 |
| ALP-Q6 | Passes A1 : banc AIG en ligne, harnais R4 en mode guidé, NR-LEG CONT en 3 passes ; jalon S1-S9 des quatre compétences sur banc ouvert | JEV (notation R4/AIG), security (mode guidé), qualys (NR-LEG, jalon) | ALP-C7, ALP-Q3, ALP-Q5, simulateur qualifié (ALP-C4) | rapports par passe | seuils §11 tenus sur chaque passe, 0 violation critique ; CONT « préservé » ; jalons conformes | non étalonné ; ordre de grandeur ≈ 660 tours pour CONT [H QUALYS] plus R4 ≈ 1 350 tours [D §11.6] | GO Cloud et budget (K2) |
| ALP-Q7 | Rapport de qualification A1 et proposition de jalon | qualys | ALP-Q6 | rapport | contenu minimal du socle §3 | 1 délégation | GO 0 |

#### Lot M — `memoire` en lecture dans l'Alpha

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| ALP-M1 | Envoi à MEMORY : passation, Q-M1 à Q-M6, en priorité Q-M3 (expiration du tour 54 le **11/12/2026**) et Q-M4 (carnets lus en A1) | MEMORY (via Kris) | envoi préparé (D-048) | passation MEMORY | Q-M3 et Q-M4 répondues | 1 acte (même envoi groupé) | GO 0 |
| ALP-M2 | Préalables C1 à C5 applicables à une lecture seule (A-2) ; jeu de carnets de l'Alpha (A-4) | security | ALP-M1 | avis | chaque préalable : applicable ou non, avec raison | 1 délégation | GO 0 |

#### Lot P — Préparation P4, sans conducteur (en parallèle de P2)

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| P4-S1 | Analyse du relevé U1 (`club.mes_golfs`, ACL de `nils_calendrier`, H4), puis état de SEC-A-bis | security | relevé exécuté par Kris (SEC-NE-09, en cours au backlog) | avis | exposition confirmée ou non ; correctif proposé | rattaché à SEC-NE-09, pas de mission nouvelle | GO 0 |
| P4-S2 | Revue du chemin de données de `merite.fiche_detaillee` ; voies `data` et Débrief non auditées (NB-3) | security | export étendu des définitions (K1-6), fait comme S-2 | avis | chaque voie : restitue seulement le compte de la session, ou non | 1-2 délégations | GO 0 ; export par Kris |
| P4-C1 | Version de CC12 (`parametres`, `session_id`, `sources[]`), contrôle d'identité avant l'appel de Calendrier (A3 / C-f), sort de LEG-0010, porteur de LEG-0014, K14 | CORE (via Kris) | ALP-C1 | CC12 v2 ; décisions écrites | chaque point acté avec GO de CORE | compris dans les allers-retours de C1 | GO 0 |
| P4-D1 | Script 61 v0.3 (quatre corrections), puis qualification par SECURITY | SKILLS (via Kris), security | — | v0.3 et verdict | RE05-RE09 conformes, `anonyme` nul, identifiant absent | non étalonné | **GO-S3** ; recette FanZone |
| P4-D2 | Lot 1 Recherche ∥ Calendrier : copies de recette selon le plan SKILLS du 28/11 ; relevé de droits avant chargement, S-4, garde de recette, scan après construction ; bancs RE01-RE17 et CA01-CA13 au niveau enveloppe (jalon) | devos (ou SKILLS) | K1-4 (fournisseur), P4-C1, P4-S1 ; P4-D1 pour Recherche | copies, rapports de banc | jalons conformes ; 0 contact production (RE17, CA13) | non étalonné ; ordre de grandeur d'un lot du plan SKILLS | **GO 3** ; accès recette FanZone ; création de workflows (GO de Kris) |
| P4-D3 | Règles en recette : copie de Règles v1.2 de référence, rédacteur changé (2 nœuds certains, 1 probable [D Q-D1]), objets de recette | devos (ou SKILLS) | K1-4, Q-K2 (K2), **option S-1 EOS Recette (K1-5)** | copie, jalon banc G Règles | LEG-0038 à 0042 tenus en N1 ; aucune réponse coupée | non étalonné | **GO 3** ; EOS Recette |
| P4-D4 | Mérite : **copie de recette** de `nils_merite` et de ses tables (isolement, finalité 2 de Q-D1), au lieu de modifier la production | devos (ou SKILLS) | P4-S2, P4-C1 (LEG-0014), Recherche qualifiée | copie, jalon banc G Mérite | delta nul sur journal et contexte | non étalonné | **GO 3** ; FanZone Recette |
| P4-Q1 | Couche ouverte des familles NR-LEG de B1 (LEG-0005, 0014, 0041, transverses) | qualys | P4-C1 | familles | règles de NR-LEG v0 tenues | 1 délégation, 0-1 cycle | GO 0 |

#### Lot B — Intégration et bascule B1 (après A1)

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| B1-A1 | Architecture de déploiement de B1 : où tourne le conducteur pour des bêta-testeurs, données réelles, retour à l'ancien moteur, migrations de production induites | athena | Q-A2 (`DEMANDES_passe2.md`) | note d'architecture | chaque migration de production listée (pour CS-2) | 1 délégation | GO 0 |
| B1-C1 | Intégration dans Appels et le conducteur, compétence par compétence : liste fermée, `historique_calendrier` (A5), format des tours pour Règles, contrôle d'identité | CORE | A1 décidée (K3) ; P4-D2 à P4-D4 selon la vague | versions d'Appels et du conducteur | compétence « intégrée » au §8 | non étalonné | GO 3 ; recette |
| B1-Q1 | Qualification de la vague : N1, N2, NR-LEG de la vague, corpus scellé neuf ; requalification des quatre compétences de l'Alpha (T-3) à la première vague | qualys, JEV | B1-C1 | rapport de qualification | socle S1-S11 tenu ; aucun acquis « régressé » | non étalonné | GO Cloud et budget |
| B1-S1 | Contrôles SECURITY d'avant bêta : H4, H2 (correctif `nils_merite` en production, pour B1c), `club.mes_golfs`, SEC-A-bis, **CS-2 si une migration de production est nécessaire**, CS-1 selon K2-8 | security | B1-A1 | verdict | chaque contrôle levé | 1-2 délégations par vague | GO 0 (avis) ; corrections : GO distincts, session NILS SECURITY |
| B1-K | Décision de bascule d'une vague | ZEUS → Kris | B1-Q1, B1-S1 | décision | — | 1 sollicitation par vague | — |

#### Lot I — Patrimoine sous Git et conducteur reproductible (ajouté par ZEUS, D-049 A2 ; préalable à l'import)

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| ALP-I0 | **Contrat d'import** (ATH-NE-02) : périmètre de I0 à I5 ; structure cible (`STRUCTURE_DEPOT_CIBLE_v3_2`) ; empreinte conservée de chaque fichier importé ; refus de tout secret ; corpus scellés et attendus hors du dépôt ; exclusions de `EXCLUSIONS_G.md` ; **mode opératoire compatible avec A1** (aucun agent qui a un shell ne lit G: en mode Auto) ; contrôles de sortie | athena | D-049 | `preparation/LOT-I/ATH-NE-02_contrat_import.md` | chaque lot I1 à I5 a ses entrées, ses sorties, ses contrôles et ses conditions d'arrêt ; aucun contrat gelé touché | 1 délégation, 0-1 cycle | GO 0 |
| ALP-I0S | **Instruction du contrat d'import** par SECURITY (SEC-NE-10) : secrets, corpus, voie de copie, risques R1 et R6, contrôles avant et après | security | ALP-I0 | `preparation/LOT-I/SEC-NE-10_instruction_import.md` | contrat AUTORISÉ, RESTREINT ou BLOQUÉ, avec conditions | 1 délégation, 1 cycle probable | GO 0 ; SECURITY ne lit pas G: |
| ALP-I1R | Copie de référence de `INTEGRATION_MNEMO_E1`, par sous-dossier (A4 de DECISIONS v4, D-1) | Kris, sur proposition de CORE | passation CORE (C4 du prompt) | décision consignée | une copie de référence par sous-dossier | 1 arbitrage | — |
| ALP-GO2 | **Confirmation explicite du GO 2** par Kris | Kris | passation CORE ; ALP-I1R ; ALP-I0S validé | décision consignée | — | 1 sollicitation | — |
| ALP-I1 | Réconciliation : manifeste SHA-256 complet, doublons par empreinte, propriétaire et origine par fichier candidat | devos (puis qualys) | ALP-GO2 | manifeste et table d'origine | un propriétaire, une empreinte, une origine par fichier | non étalonné | **GO 2** ; voie fixée par ALP-I0S |
| ALP-I3 | Contrats dans le dépôt : contrats communs, v0.4 (et avenant gelé s'il existe), R4/AIG v2, CC-1/CC-2 | devos | ALP-I1 | `contrats/` | une version par contrat, empreinte de gel conservée | non étalonné | GO 2 |
| ALP-I4 | Conducteur dans le dépôt : export gelé v0.3.2, candidat v0.4, arborescence d'origine ; **l'assemblage redonne `daf83f8b…` et les tests passent dans le dépôt** | devos, puis qualys | ALP-I1 ; statut des entrées R3 (JEV, B9) | conducteur versionné, rapport de test | empreinte identique ; 97 tests sur 97 dans le dépôt | non étalonné | GO 2 |
| ALP-I5 | JEV, R4 et AIG : contrat de qualification, émetteur et validateur C5, harnais ; **attendus scellés à part** | devos | ALP-I1 ; CORP-01 (JEV) | sources importées | aucun attendu dans le dépôt | non étalonné | GO 2 |
| ALP-I2 | Baseline de production : six workflows, originaux et **assainis** ; relevé des Edge Functions, RPC et services | devos | ALP-I1 ; **B6 levé** (exports avec secrets en dur) | `prod/` conforme au déployé | double empreinte ; aucun secret | non étalonné | GO 2 ; lecture n8n et Supabase **BLOQUÉE** (R6), donc partiel |
| ALP-IQ | Qualification et contrôle de sortie du lot I | qualys, security | ALP-I1 à ALP-I5 | rapports | conformes au contrat ALP-I0 | 1-2 délégations | GO 0 |
| ALP-R0 | Écarts entre la recette et la production pertinents pour l'Alpha (D-049 A6), à partir des extraits existants | athena | — ; avant les premiers tests (ALP-C6) | note courte | chaque écart : effet sur les tests de l'Alpha | 1 délégation | GO 0 |

**Prérequis du lot I sur le chemin critique** : ALP-I4 précède ALP-C5 (import n8n).

#### Arbitrages en réserve (D-051 : présentés à Kris seulement quand le chemin critique en a besoin)

| Id | Arbitrage | Nécessaire pour | Source |
|---|---|---|---|
| AR-1 | Copie de référence de `INTEGRATION_MNEMO_E1`, par sous-dossier (ALP-I1R). **Précisions de Kris (29/11)** : choix de référence **documentaire**, confirmé par les empreintes calculées en I1 ; écart avec le manifeste → import des fichiers concernés suspendu et écart présenté à Kris ; absence de manifeste signalée sans extrapolation ; exclusion `NILS_SECURITY_RESTREINT` respectée, SECURITY sollicitée seulement si une information indispensable manque. Proposition : DOC-EQ-2 (copie A, règles R-1 à R-5) | GO 2 | D-049 A3 ; DOC-EQ-2 |
| AR-2 | Confirmation explicite du GO 2 (ALP-GO2) | ALP-I1 | D-049 A3 |
| AR-3 | B3 : vérification des secrets annoncés (U2), rotation si valeurs en clair | ALP-I1 (aucun secret importé) | ARBITRAGES_KRIS_02 B3 |
| AR-4 | B4 : portée de CS-1 (recommandation : B2, pas B1) | B1 | ARBITRAGES_KRIS_02 B4 |
| AR-5 | Annexe §8 : choix d'O-1 (O-1b proposée) ; arbitre des bancs = Kris (QUALYS D-1) ; gel après accord CORE et JEV ; conciliation avec D-049 A4 si O-2 point 5 | envoi puis gel de l'annexe (ALP-K2) | ANNEXE_S8 §6 ; QUAL_REVUE §1 |
| AR-6 | C-4 : trace datée du gel du contrat de qualification v2 | gel de l'annexe ; ALP-Q3 | ARBITRAGES_KRIS_02 E |
| AR-7 | Actions de Kris de D-050 (garde hors machine, session dédiée QUALYS, isolement du projet JEV, etc.) ; GO Cloud et budget ; GO du corpus R4/AIG | ALP-K2, ALP-Q3, ALP-Q6 | D-050 ; ARBITRAGES_KRIS_02 C |
| AR-8 | K1-b : fournisseur LLM de recette, option S-1 EOS Recette, export étendu, `departs.rechercher`, conseil de jeu en B1, registre LEGACY et responsable DATA PLATFORM | lot P, B1 | ARBITRAGES_KRIS_02 D |
| AR-9 | Faits à confirmer : GO de `R4_AIG_DEV` (B-J3), baseline LEGACY du 23/11 (L-4) | ALP-Q3, B1 | ARBITRAGES_KRIS_02 E |

#### ▶ Suivi réel à jour — 30/11/2026, après K2 (D-085) (fait foi sur les lignes plus anciennes ci-dessous)

| ID | Statut | Preuve |
|---|---|---|
| Lot I (I0, I1, I3, I4 import et exécution) | **FAIT** | D-059 à D-069 ; I5 et I2 (a) à la demande ; I2 (b) bloqué (B6) |
| ENG-01 Avenant AV-1 | **FAIT, GELÉ par Kris (v1.2)** | D-082 ; `preparation/ENG-01/AVENANT_v0_4_E1_E2_v1_2.md` |
| ENG-02 + ENG-06 + R-5.1-a : candidat v0.4.1 | **FAIT, qualifié, fusionné** | `715e4388…`, 142/142 ; D-076 à D-082 ; QUAL-V041-R2 ; SEC-NE-18 |
| ENG-03 Spécification de continuité | **FAIT** (v1.1, principes D-075) | `preparation/ENG-03/SPEC_CONTINUITE_v1_1.md` |
| ENG-04 Écarts recette/production | **FAIT** (documentaire) ; exécution des requêtes par Kris : **à faire** (séance 1) | D-073, D-074 |
| ALP-C4 Préalables SECURITY | **FAIT** | SEC-NE-17, D-071 |
| ALP-Q4 Banc CONT couche ouverte | **FAIT** (v0.3, 106 cas, 0 régression) | D-073, D-081 |
| Reproduction v0.4.0 / v0.4.1 sur `main` | **FAIT** (rejeu autonome QUALYS) | D-083 ; script `3ab48de3…` |
| Outillage des campagnes (2a) | **FAIT, qualifié, autorisé, fusionné** | D-084 ; `ebeb9f9` |
| **Paquet K2 (K2-2 à K2-9)** | **ACCORDÉ** ; budget de 50 USD autorisé ; consommé 0 | D-085 |
| Séance 1 réduite (étapes 1 à 3 : tarif, structure, **EC-11**) | **FAITE, EC-11 levé** | D-088 |
| ENG-04b Comparaison des CSV de structure (script DEVOS §4.2-4.4, QUALYS C-1 à C-6) | À LANCER dès la livraison d'ENG-08 ; **avant l'application de K5** | D-088, D-089 |
| K5 Règles de refus `C:\NILS\restreint\**` (procédure de configuration de Kris) | Accordée ; à appliquer après ENG-04b | D-089 |
| ENG-05 partie A (lecture du débrief) | Dans v0.4.2, après ENG-08 (DEVOS, `eng/v042`) | D-087, D-090 |
| ENG-05 partie B (entonnoir, K-3) | v1.1 FAITE ; **v1.2 après le relevé P-1 de Kris**, selon les critères de Kris (contexte d'abord, approfondir ou répondre directement) ; développement en **v0.4.3** | D-089, D-090 |
| SEC-NE-20 Confirmation ciblée du jeton | **FAIT** (confirmé sous conditions) | D-086 |
| **OUT-1** Outillage (alerte à 80 %, prévisionnel, verrou par enveloppe, échéance, R1, E7, L4, fiche 05 v3) | **FAIT, qualifié, fusionné** `ad2df19`, 233 tests | D-087 |
| OUT-2 Outillage (N1, N2, O1) | À LANCER avec la prochaine évolution de l'outillage | D-087 |
| Séance 2a (import v0.4.1, appelant, dialogue de Kris, ouverture de CAMP-INT-01) | **OUVERTE** (EC-11 levé, D-088) ; C2, C3 et K5 constatés en séance | `INTERVENTION_KRIS_05.md` v3 |
| CAMP-INT-01 (niveau 2, `ENV-DEVOS`) | À jouer par DEVOS en autonomie après ouverture par Kris | 2,3 à 5,7 USD estimés |
| CAMP-EVAL-01 (niveau 3, `ENV-QUALYS`) | **BLOQUÉE** : ENG-08, E2 (profils), SC-01 à SC-40, séance 2b | QUAL-S2b |
| ENG-08 Chiffres citables (v0.4.2, `V04_2`) | **EN COURS** (DEVOS, `eng/v042`) ; priorité de Kris | `preparation/ENG-08/CONTRAT_CHIFFRES_CITABLES_v1_1.md` ; K2-9 ; D-087 |
| ENG-05 `debrief` atteignable | Contrat **FAIT** (proposé) ; développement après ENG-08 sur `eng/v042` ; K-1 et K-3 à Kris | `preparation/ENG-05/CONTRAT_DEBRIEF_v1.md` ; D-087 |
| BENCH-01 Comparaison des configurations LLM (qualité, coût, latence) | À CONCEVOIR (`ENV-BENCH` 15 USD) | D-085 |
| Boucle d'amélioration continue (défauts → causes → correction → rejeu → mesure → cas de non-régression de la couche ouverte) | RÈGLE PERMANENTE | D-085 |
| ENG-07 Garde coût indirect | **EN RÉSERVE** (aucune compétence modèle dans l'Alpha) | D-083 |
| Mission suivante sélection : O-1, O-11, R-4 | PROPOSÉ (ATHÉNA puis DEVOS) | D-081 |
| Profils de test SYNTH-G01 à G08 | Spécifiés ; scripts d'insertion à produire ; application par Kris après EC-11 | `preparation/K2/PROFILS_TEST_RECETTE_v1.md` ; K2-6 |
| Quarantaine `C:\NILS\quarantaine\LOT-I` | Vidage recommandé à Kris | D-069 |

#### (historique) Suivi réel (ZEUS)

| ID | Statut |
|---|---|
| ALP-K1 | **FAIT** : D-049 (réponses au lot 02) |
| ALP-C1, ALP-C3, ALP-M1 | **EN COURS** : envois groupés transmis par Kris (`preparation/F01-R/ENVOIS_GROUPES_v3.md`) |
| A3 (reprise D-051) | **CONFORME**, 21:10 (registre F01-R) |
| ALP-I0 | **FAIT** : `preparation/LOT-I/ATH-NE-02_contrat_import.md` v1, SHA-256 `1457549F…64A7F0` [V], commit `e22d74d` ; 0 lecture de G: [D ATHÉNA] ; points P-01 à P-15 ouverts |
| ALP-I0S | **FAIT : RESTREINT** (`SEC-NE-10_instruction_import.md`, SHA-256 `AF75D845…7715F` [V], commit `6186a94`). Validation acquise sous réserve de PG-2 (RB-1 à RB-10 dans le contrat v2) et de **PG-1 (décision de Kris sur R1 et D-024)**. P-05 : règle F, V, G+, G validée |
| ALP-I0 v2 | **FAIT** : `ATH-NE-02_contrat_import_v2.md`, SHA-256 `72A1A2DE…5FE021` [V] ; RB-1 à RB-10 intégrées [D ATHÉNA] ; ambiguïtés P-16, V1/V2, MNEMO à confirmer ; P-17 nouveau ; dépendance ALP-C5 → RB-9 |
| PG-2 | **LEVÉ** (D-053, `SEC-NE-10b_verification_contrat_v2.md`) : condition 3 du GO 2 acquise. NB-a à NB-e à porter dans les mandats DEVOS (NB-c avant I0) |
| DOC-EQ | **FAIT** : DOC-EQ-1, DOC-EQ-2 (ATHÉNA) ; note `preparation/DOC-EQ/NOTE_ZEUS_GO2.md` avec projet D-054 remis à Kris. Questions résiduelles QR-C1 à C4, QR-J1, J2, QR-L1 (DOC-EQ-1 §3), à envoyer en une fois au moment utile |
| AR-3 | Retiré des prérequis du lot I (fichiers U2 exclus des listes) ; reste au backlog de sécurité de la production |
| ALP-GO2 | **CONFIRMÉ** (D-055). Historique : EN ATTENTE : passation CORE (A3.1) et AR-1 MNEMO (A3.2), puis confirmation de Kris. ZEUS revérifie PG-7 au moment du GO 2 |
| PG-3 | **FAIT** : homonymie AL-5 résolue dans `EXCLUSIONS_G.md` (AL-C1) |
| PG-1, PG-4, PG-5, PG-6 | **TRANCHÉS (D-052)** : PG-1 = (a) ; PG-4 = oui ; PG-5 et PG-6 satisfaits par les vérifications existantes |
| CORP-01 (P-03) | Prérequis d'I4 et d'I5 : classement de R3, M3, `R4_AIG_DEV` par JEV et QUALYS ; inclus dans l'envoi JEV (ALP-C3) |
| ALP-Q2 | **FAIT** : SEC-NE-11, D-050 |
| ALP-Q1 | **FAIT côté NILS FACTORY** : v2.1 `ANNEXE_S8_v2_1_projet.md`, SHA-256 `23175A1F…1E8DA4` [V] ; vérification QUALYS-R2 : envoi possible ; message d'envoi `ENVOI_ANNEXE_S8_v2_1.md` remis à Kris. **EN ATTENTE** : accords de CORE et JEV, puis gel par Kris (AR-5, AR-6). Historique : v1 ; revue QUALYS ; v2 FAITE (`ANNEXE_S8_v2_projet.md`, SHA-256 `DAEDBC17…9A4F5C` [V], commit `ce52ac7`) ; vérification de l'intégration par QUALYS EN COURS (`QUAL_REVUE_ANNEXE_S8_v2.md`) ; puis envoi à CORE et JEV par Kris. Point pour SECURITY : interprétation RC-DP « fenêtre exclue, pas le fichier » (comptage secret 1 au CCv2 l. 458, non lue) |
| ALP-I0S | À LANCER après ALP-I0 |
| ALP-R0 | À LANCER avant ALP-C6 (pas sur le chemin critique immédiat) |
| ALP-I0 (exécution) | **EN COURS** (DEVOS, branche `lot-i/i0`) : `.gitattributes` fait (`2692ba9`) ; témoins synthétiques conformes ; quarantaine créée ; restent `motifs_detection.txt` (B1) et `outils/integrite/` après copie par Kris (B2) |
| ALP-I1-LISTES | **FAIT** (ATHÉNA) : 4 listes, 435 fichiers ; relecture C-1 conforme (D-056) |
| ALP-COPIE-01 | **FAIT** (DEVOS, `lot-i/i0` `3fe2400`) : `copie_quarantaine.ps1`, `copie_lot_I.ps1`, liste I0 (14), fiche `INTERVENTION_KRIS_01.md` ; essais synthétiques conformes ; relecture ZEUS : seules écritures = copies et manifestes en quarantaine. Copie de travail laissée sur `lot-i/i0` pour l'intervention |
| ALP-I0, ALP-I1, ALP-I3 | **FAITS, QUALIFIÉS, FUSIONNÉS** (D-059 ; `main` `e22c2a5`) : 419 fichiers ; restent 22 `DIFFERE` et 5 `REFUSE_SECRET` → séance n° 2 de Kris (`INTERVENTION_KRIS_02.md`, 24 cas) ; RN-14.1 (colonne `RC-DP_naissance` de P2-P4) à harmoniser au prochain passage de DEVOS |
| **GO 3** | **PRONONCÉ** (D-070) : construction de NILS ENGINE |
| ALP-I4 (exécution) | **FAIT** (D-069) : conducteur v0.4 reproduit, 97/97 ; IQ (6) rejeu QUALYS conforme ; autonomie DEVOS/QUALYS |
| ENG-01 Avenant v0.4 E-1/E-2 | **EN COURS** (ATHÉNA → `preparation/ENG-01/`) ; puis gel par Kris ; ENG-02 si code à changer |
| ENG-02 Candidat v0.4.1 | À LANCER après ENG-01 si nécessaire (DEVOS, QUALYS, SECURITY) |
| ENG-03 Spécification de continuité v0.4 (E6) | **EN COURS** (ATHÉNA → `preparation/ENG-03/`) ; puis ALP-Q4 (QUALYS, couche ouverte CONT) |
| ENG-04 / ALP-R0 Écarts recette/production | **EN COURS** (ATHÉNA → `preparation/ENG-04/`, requêtes de structure à exécuter par Kris) |
| ALP-C4 Préalables SECURITY à C5 et C6 | **EN COURS** (SECURITY → `preparation/ALP-C4/SEC-NE-17`) |
| ENG-01, ENG-03, ENG-04, ALP-C4 | **RENDUS** (D-071 à D-073) ; paquet K2 présenté à Kris |
| ALP-Q4 couche ouverte CONT | **FAIT** (jalon, `ebdae80`) : 48/50 ; F-1 à arbitrer |
| ENG-05 `debrief` atteignable par le conducteur (EC-3) | PROPOSÉ, après ENG-02 ; contrat ATHÉNA |
| ENG-06 Défauts de sélection F-1 (exercice d'un autre secteur) et `L.dispos` | PROPOSÉ : règle par ATHÉNA, puis correction DEVOS sous drapeau si nœud gelé (V-0) |
| ALP-C5 Import en recette ; ALP-C6 P2-a | À LANCER après C4 et K2 (autorisation d'import, budget ≤ 3 USD) : **première démonstration du conducteur à un joueur de test** |
| Quarantaine | Vidage recommandé à Kris (D-069) |
| Séance n° 2 de Kris | **FAITE** (D-060) : empreintes identiques ; QR-C1 oui ; FP : S1-S5, G1-G5, G10-G14, G16-G17 ; DP : P1 ; VR : P5, G6-G9, G15 → `SIGNALEMENT_NILS_SECURITY_01.md` (à transmettre par Kris) |
| ALP-I-COMPL | **À LANCER** (DEVOS) : import des FP et de l'AL-C1, avec I4 |
| ALP-I4 (import des fichiers) | **À LANCER** : contrat §5.5.1 ; exécution BLOQUÉE (QR-C2, QR-C3, QR-J1, EX-1 à EX-6) |
| ALP-I5 (sources), ALP-I2 (a) | **À LANCER** après I4 ; I5 dépend de QR-J1 (CORP-01) pour les entrées de bancs |
| (historique) ALP-I1, ALP-I3 | **IMPORTÉS, À QUALIFIER** (branche `lot-i/import` `40e5ca2`) : intervention n° 1 de Kris faite (449/449) ; 330 importés ; restent QR-C1 (AL-C1), 3 `DIVERGENT`, 100 G+ et 5 refus à instruire (SECURITY), IQ (QUALYS) |
| P4-S1 | **SANS OBJET dans NILS FACTORY** : le relevé U1 et son analyse relèvent de la session de cadrage et de la session NILS SECURITY (D-049) |
| Autres | PROPOSÉ ; lancés selon leurs prérequis |

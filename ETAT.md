# ETAT — NILS ENGINE (pilotage permanent)

Tenu par ZEUS. Mis à jour avant et après chaque transition. Statuts : [V] vérifié avec preuve, [D] déclaré avec source, [I] inconnu.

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
| NE-PREP-01 / NP1-ATH-A Matrice des accès et des capacités | ATHÉNA | EN COURS (lancée le 29/11) | attendu : `preparation/NE-PREP-01/ATH-NE-01_matrice_acces.md` |
| NE-PREP-01 / NP1-SEC-B Consolidation, configuration candidate, protocole T1 à T5 | SECURITY | EN ATTENTE de NP1-ATH-A | — |
| NE-PREP-01 / NP1-ARB Arbitrage de la configuration | Kris | EN ATTENTE de NP1-SEC-B | — |
| F01-R Plan de reprise | ZEUS | PRÉPARÉE, non lancée | voir BACKLOG |
| ATLAS-E01 Première étude réelle | ATLAS | PROPOSÉE | voir BACKLOG |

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

## 5. Prochaine action

À la fin de NP1-ATH-A, lancer NP1-SEC-B (SECURITY), puis présenter à Kris la proposition consolidée.

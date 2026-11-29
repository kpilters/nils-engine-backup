# ADDENDUM v1.2 AU PLAN OPÉRATIONNEL C4/C5 — arbitrages du 02:49, corrections, ordre exact des GO (CORE, 28/11/2026)

Met à jour `PLAN_OPERATIONNEL_C4_C5_CORE_28-11_v1.md` et l'addendum v1.1 ; **pas un nouveau plan complet**. Aucune migration, aucun REVOKE, aucune modification de droits, aucune écriture persistante, aucune nuit, aucune activation Mnémo, aucun gel de fixtures, aucun appel JEV/Cloud par CORE n'a eu lieu.

## 1. Arbitrages intégrés
| Sujet | Intégration |
|---|---|
| Phase A | N-A définitive. **L0′** (note d'usage documentaire) remplace L0. N-B reporté au jalon v2.5. **L2 ne dépend plus de L0′.** Note : `L0prime_NOTE_USAGE_…md` |
| W3 / Fanzone | R1–R4 selon SECURITY ; aucun nouveau scan W3 ; Fanzone fermé. Risque « pas de lecture directe du VPS » soumis à SECURITY (dossier L6 §6). Avant L7 : relister **seulement** les workflows n8n modifiés depuis le balayage des 185 (y compris les écrivains directs sur `nils_orch_tours`, `nils_ordre_registre`, `nils_ordre_evenements` et les trois noms de fonctions concernés) |
| Lien membre/fiche | pas de 1-1-1 ; portées distinctes ; réutilisation de `_nils_fiche_active_compte` et du sceau ; **aucune nouvelle table de propriété** ; preuves O1–O5 (contrat v1.2 §5) |
| `service_role` | contournement accepté en Recette ; cartographie et fermeture ciblée préparées, à appliquer avant les comptes réels (dossier L6 §5) |

## 2. Corrections des lots (empreintes de référence préservées)
| Lot | Correction | Statut |
|---|---|---|
| 2a | variante B, C-B1…C-B7 ; `acl_fonctions` `8325ba70…` → `dc43dfd1…` ; memberships 45 / `5de1c4ea…` inchangés | essai v2 préparé ; application v2 **non ratifiée** |
| 2b | inchangé ; `corps_fonctions` `f1f214b9…` → `c1eda0bc…` | ratifié |
| 2d | clé étrangère RESTRICT seule ; **aucun verrou du nom `_compte`** (erreur du plan v1 corrigée) ; `contraintes` `69dde66c…` → `379d73d7…` ; tests D5–D7 ajoutés | essai v2 préparé |
| 2d-bis | neutralisation de `s_memory.reinitialiser()` et `s_core.reinitialiser()` ; `s_npe` intacte | préparé, non ratifié |
| 2e (nouveau) | CHECK du préfixe `_` réservé (`_compte` autorisé), empreinte propre | dans L6 (P4) |
| 1 bis | critère de réception **0 ligne** dans `mnemo_v_tours` (40 → 0, md5 NULL) ; viewdef `1c418b26…` → `e03d5763…` (mesure CORE en transaction, **à confirmer à l'application**), à ajouter à E1-13 | ratifié (complément B) |
| Effacement de compte | procédure de production v2 préparée | à ratifier avant production |

## 3. Livrables de cette étape (dossier `ESSAIS_PREPARES_28-11/`)
`L0prime_NOTE_USAGE…` · `DOSSIERS_ESSAIS_ANNULES_28-11.md` (+ 11 fichiers SQL, empreintes dans `SHA256_E2-2_ESSAIS_PREPARES_28-11.txt`) · `C5_CONTRAT_UNIFIE_v1_2_CORRECTIONS_28-11.md` · `L6_DOSSIER_PREPARATOIRE_28-11.md` + `L6_EBAUCHE_SQL_…sql` · `EFFACEMENT_COMPTE_procedure_production_v2_28-11.md` · le présent addendum.

## 4. Ordre exact des prochains GO
**Étape 0 — contrôle SECURITY** (pas un GO base) : relecture des fichiers listés ; réponse attendue : conformité ou corrections, pour chaque essai.
| N° | GO | Dépend de | Nature |
|---|---|---|---|
| G0 | GO **L0′** (dépôt de la note) | rien | documentaire, indépendant |
| G1 | GO essai annulé **2a v2** | SECURITY conforme sur 2a v2 et `99_FIN` | écriture annulée |
| G2 | GO essai annulé **2b** | G1 relu | idem |
| G3 | GO essai annulé **2d v2** | G2 relu | idem |
| G4 | GO essai annulé **C5-T3** | SECURITY conforme sur C5-T3 | idem |
| G5 | GO essai annulé **2d-bis** | déclarations « aucun usage actif » (CORE, MEMORY, JEV, NPE, W3) et DISPONIBILITE v2 | idem |
| — | *Chaque essai : relevé commun avant/après ; un arrêt = restitution, pas de reprise sans SECURITY* | | |
| G6 | GO **application 2a** | G1 conforme + fichier d'application ratifié | persistant |
| G7 | GO application **2b** | G2 conforme | persistant |
| G8 | GO application **2d** (+ **2d-bis** sous GO séparé dans la même fenêtre) | G3, G5 conformes + procédure d'effacement ratifiée | persistant |
| G9 | GO application **1 bis** | G6–G8 relus | persistant ; preuve 40 → 0 sous `postgres`, `mnemo_lecture`, `mnemo_ecriture`, `mnemo_nuit` |
| G10 | E1-13 avec nouveaux indicateurs, T8c, puis fixtures `SYNTH-E2` | G9 | lecture / annulé |
| G11 | `GO_C5_DB` (L6), pièce par pièce : P4, P1, P2, P3 | C5-T3 relu, JEV-C5-M3, essai annulé L6, ratification | persistant |
| G12 | L7, L8, L9 | relistage des workflows modifiés ; fermeture R-S1 avant comptes réels | hors DB / persistant |
Chaque application requiert : essai conforme, ratification SECURITY du fichier persistant, GO distinct de Kris, relevé avant/après.

## 5. Actions hors CORE
Kris : GO L0′ ; arbitrages D1–D4 ; rotation des secrets exposés avant PROD. MEMORY : 4ᵉ test important `phase_a`, `HERITES`, addendum « fait A »/H1, DISPONIBILITE v2. JEV : accusé des 38 attentes, GO Cloud, analyse M3. Hermes : registre et journal hors session.

## 6. Mise à jour 28/11 03h (après arbitrages D1–D4)
JEV-C5-M3 reçu et intégré (avenant v1.3 §4) : **conditionnel, ne lève pas le prérequis de L6** (mesure avec conducteur à venir). D1 à D4 arbitrés. Ordre des GO du §4 **inchangé** ; le premier GO d'exécution possible est G1 (essai annulé 2a v2), uniquement après verdict SECURITY sur les empreintes exactes : fiche `GO_ESSAI_2a_v2_FICHE_PRETE_28-11.md`. Déclarations 2d-bis demandées (soumission §3). Prérequis L6 : voir avenant §6.

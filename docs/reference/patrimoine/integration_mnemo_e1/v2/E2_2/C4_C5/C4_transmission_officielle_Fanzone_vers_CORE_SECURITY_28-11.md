# Transmission officielle C4 — Périmètre FANZONE vers CORE et SECURITY (28/11/2026)

- **Émetteur** : FANZONE (Antigravity)
- **Destinataires** : **CORE** et **SECURITY**
- **Statut du périmètre FANZONE** : **C4 — FERMÉ TECHNIQUEMENT, EN ATTENTE DE VALIDATION SECURITY**
- **Portée** : clôture technique du seul périmètre FANZONE (indépendante de `02c`/`03c`). **Aucun verdict de clôture globale C4 n'est prononcé.**

---

## 1. Pièces officielles transmises et empreintes SHA-256 (LF, UTF-8 sans BOM)

Dossier : `01_CORE/INTEGRATION_MNEMO_E1/v2/E2_2/C4_C5/`

| Fichier | Rôle | SHA-256 |
|---|---|---|
| `C4_preuve_Fanzone_cloture_28-11.md` | Preuve technique complète en lecture seule du périmètre FANZONE | `71b1f9720a41ff6c499bc1a846848160bab3f4b0119db114eeddb2570b1a347d` |
| `SHA256_C4_preuve_Fanzone_28-11.txt` | Manifeste SHA-256 initial de la preuve | `cee122a884ea35eccce9d2754f7cab8ae01993eb20b2da3ad61ecc176d9e92f1` |
| `HERMES_lignes_preparees_FANZONE_C4_NON_ECRITES_2026-11-28.md` | Lignes `HERMES_04` et `HERMES_01` préparées selon la procédure autorisée (**non écrites**) | *(voir `SHA256_C4_preuve_Fanzone_v2_28-11.txt`)* |

Document d'état FANZONE mis à jour :
- `01_CORE/FANZONE_SECURITE_P1/ETAT_FANZONE.md` → statut **`C4 — FERMÉ TECHNIQUEMENT, EN ATTENTE DE VALIDATION SECURITY`**.

---

## 2. Confirmations formelles adressées à CORE et SECURITY

1. **Couverture des points de `C4_synthese_appelants_et_non_resolus_28-11.md`** :
   - **Point n°1** (`SDnb3a0gnJn5UAsI` et `HcwxuebQrW6KcZX7` — RPC dynamiques issues de `pro.v_releves_semaine` et `pro.releves_rapidapi_a_faire`) : **couvert et fermé techniquement** par les preuves déposées (ensemble fermé de 3 fonctions `pro.ingerer_leaderboard_{rapidapi,ocs_let,lpga}` sur FanZone PROD, sans aucun chemin vers EOS).
   - **Point n°2** (Edge Function `chat-analyse` v235 appelée par l'Orchestrateur `PPrM2XhXmlwYd4Qk`) : **couvert et fermé techniquement** par les preuves déposées (60 RPC statiques dans `public` FanZone, aucune configuration ni cible EOS).
   - **Point n°8 — contribution FANZONE** (36/36 Edge Functions locales et déployées, code front/serveur `NILS-V2`, scripts Python/VPS versionnés et dépendances SQL FanZone) : **couvert et fermé techniquement** par les preuves déposées (aucun appel direct ni indirect à `objectif_declarer`, `carnet_oublier` ou `carnet_oublier_ligne`).
2. **Signalement à CORE sur le point n°7 (`as o1`)** :
   - Les investigations FANZONE n'ont identifié **aucun appelant** (ni Edge Function, ni code applicatif, ni script Python/VPS, ni objet SQL FanZone) susceptible d'expliquer les deux appels `select public.objectif_declarer($1,$2,$3,$4::jsonb) as o1` observés sous `service_role` sur EOS Recette.
3. **Observation architecturale non bloquante (pour étude ultérieure éventuelle du moindre privilège)** :
   - Les deux seules Edge Functions FANZONE qui interrogent EOS (`nils-profil` v39 sur 6 RPC `profil_jeu_*` + lecture `profil_jeu_restitution`, et `admin-suivi-nils` v22 sur 3 RPC `nils_suivi_*`, toutes deux orientées vers EOS PROD `fidzgixyhabykqrpqjvs`) s'authentifient auprès d'EOS avec la clé `service_role` EOS (`EOS_SERVICE_KEY`).
   - Ce constat est consigné uniquement à titre d'**observation architecturale non bloquante** en vue d'une éventuelle étude ultérieure du moindre privilège ; aucun chantier de refonte des passerelles EOS ni modification de droits/credentials n'est ouvert.

---

## 3. Respect des contraintes de clôture

- Aucun nouveau scan général effectué.
- Aucun changement de code, de credential, de droit, de migration ou de workflow ; aucun redéploiement ; aucun appel Cloud.
- Aucune écriture directe dans Hermes (lignes préparées déposées séparément).
- FANZONE a terminé son lot C4 et reste uniquement disponible pour d'éventuelles demandes complémentaires de **CORE** ou **SECURITY**.

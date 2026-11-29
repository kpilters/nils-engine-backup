# Soumission SECURITY — NILS CORE — 28/11 (v2, remplace SOUMISSION_SECURITY_P1_P4_28-11.md)
Aucune exécution, application, REVOKE, création de rôle, activation ni appel Cloud. Artefacts exacts et empreintes : `SHA256_E2-2_PREPARATIONS_28-11_v5.txt` (vérifié `sha256sum -c`). Les versions r3/r4/v1 antérieures sont **remplacées**.

## À ratifier / qualifier par SECURITY
1. **Lot 2e** (`LOT2e_28-11/…`) : prédicat **positif** (`_compte` | UUID minuscule | `FICHE-…`/`SYNTH-FICHE-…` en profil Recette), contrainte `NOT VALID`, 35 valeurs refusées (NBSP, invisibles, contrôle, variantes Unicode, 66/200 car.). Qualification demandée : dépendance de locale (classes ASCII ; vérifié seulement sur PostgreSQL 17.12 UTF-8), caractères Unicode non couverts, profil **production** (`_compte` + UUID minuscule) à ratifier à part, et **décision sur la ligne héritée en majuscules** (tour 9100015) avant tout `VALIDATE`.
2. **L6 r5** (SQL + rôle/droits + dossier r4) : abandon = révision de statut via `engagement_changer_statut` (sans frontière d'oubli) ; P3 préserve `statut`/`statut_le`/`statut_tour` ; partition active/inactive déterministe ; oubli distinct. P5 `objectif_oublier`, P6 `engagements_oublier_tout`, P7 `carnet_oublier(4)` convergé. **Bloquant avant activation C5** : le contournement du registre par `carnet_oublier(4)`. Avenir des droits `service_role` : options 1/2/3 (option 1 recommandée après l'étape 3, option 3 refusée), aucun REVOKE sans étape 0 et GO distinct. Limite : corps PL/pgSQL non vérifiés syntaxiquement (parse SQL seul).
3. **Conducteur C5** (dossier v2 + corpus inédit) : propositions plafonnées à `differe` ; compatibilité du contrat T3 ; vérité de restitution E1→E5 (§16) ; instrumentation §17 (modification de workflow inactif, GO distinct).

## Baseline (réel vs hypothèse) — résumé
Mesuré sur n=10 exécutions conducteur v0.3.1 : p50 ≈ 7,6 s, p95 ≈ 16 s ; deux exécutions détaillées avec jetons. Coûts, cache lu, part JEV, part intention mémorielle : **non mesurés** (dossier §17).

## Inchangé
E0 GO mandat distinct ; 2a v3 ratifié sous conditions, non autorisé ; L6 suspendu ; ordre 2a → 2b → 2d (+2d-bis) → 1 bis, chacun sur GO distinct ; déclarations NPE/W3 attendues.

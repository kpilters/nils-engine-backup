# E2-2 — sous-lots alignés sur la nomenclature SECURITY (28/11/2026)

| Lot | Objet | État | Application |
|---|---|---|---|
| **2a** | C-9 : REVOKE `carnet_oublier` (4 args) à `mnemo_nuit_appel` | **Prêt à qualifier** : SQL, GRANT, test catalogue/octroyant annulé, confirmation n8n, attendus E1-13 | CORE, GO Kris, après ratification SECURITY |
| **2b** | C-6/N-1 : plus de remise à zéro de frontière sur échec | **Prêt à qualifier** : diff minimal, retour arrière, tests T1–T8 (T8c = preuve réelle sous login de nuit), périmètre SYNTH-E2-T | idem |
| **2d** | N-2 : FK `ON DELETE RESTRICT` (sans trigger) | **Prêt à qualifier** : SQL (postgres, 1 transaction), retour CASCADE, tests D1–D4, procédure d'effacement légitime | idem |
| **2c** | C-8 : contrat d'écritures ordonnées | **Conception** (non ratifiable avant C2/R2-6, C4, C5) | — |
| 1 bis | vue : exclure R2/R2G/CORE | dossier accepté pour soumission ; séquencement fixtures/vue précisé (E2_1/LOT1BIS_preparation, complément 28/11) | après ratification pilote + GO distinct |

Ordre recommandé SECURITY : 2a → 2b → 2d → 2c. Aucun test lancé, aucune modification de base, aucune nuit, aucun appel Cloud, D0-v1 inchangé.
Les fichiers `LOT2_*` de E2_1 (ancienne numérotation, tombstone 2c, trigger 2d) sont **remplacés** par ce dossier.
Syntaxe des scripts de test **non vérifiée en base** (aucun essai autorisé avant ratification).

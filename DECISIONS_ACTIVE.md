# DECISIONS_ACTIVE — Décisions en vigueur (≤ 150 lignes)

> Synthèse des seules décisions **encore actives** extraites des 512 décisions historiques (`DECISIONS.md` conservé en archive froide).

## D-446 & D-458 — Architecture sources uniques & cap produit
- Sources uniques : **FanZone Production** (métier via passerelle lecture seule) et **EOS Production** (connaissances + schéma `engine`).
- Priorité : **première conversation fonctionnelle** (Calendrier + rédaction), puis Analystes, Index, Mérite, EOS/GraphRAG et convergence **MNÉMO**.

## D-483 — Architecture cible dès la première conversation
- Abandon des alias et lectures de recette intermédiaires ; passage direct sur l'architecture cible (`V04_2R_RAC` conducteur 53 nœuds + passerelle v1.1 + avenant identité).

## D-491 — Sécurité proportionnée en phase Alpha (règle permanente)
- Trois niveaux : **Critique** (destruction, altération non autorisée de données réelles, divulgation de secret, accès illégitime aux comptes), **À corriger**, **Durcissement**.
- **Seul le Critique bloque.** ZEUS arbitre le non-critique. Les incidents historiques FanZone (`INC-DROITS`, `INC-BREVO`) sont traités à part.

## D-505 — Autonomie opérationnelle (doctrine permanente)
- Boucle : **Développer → Tester → Déployer → Expérimenter → Améliorer**.
- La Factory opère en autonomie dans son périmètre ; Kris teste **en golfeur** et n'est sollicité que pour le stratégique, le fonctionnel, l'architecture majeure, les nouveaux accès/droits, le Critique ou l'irréversible.

## D-507 — Accord d'accès Alpha dédiée (actif après installation unique Kris)
- Accordé pour le seul environnement NILS ENGINE : instance n8n dédiée (`NILS ENGINE — *`), rôle `nils_deploiement_eos` (schéma `engine`), rôle `nils_deploiement_fz` (porte `nils_consultation`, 0 écriture métier), traces 30j lisibles, Chat Alpha publié et authentifié pour Kris, scripts protégés `C:\NILS\acces\`, GO Alpha permanent dans le budget (plafond 5 USD / 30j glissants, plafond fournisseur).
- D-376 ne s'applique pas à l'environnement dédié ; banc automatique suffisant hors identité/droits.

## Z2-001 (04/12/2026) — Validation ZEUS 2.0 natif Antigravity (Phase 1 & 2)
- Organisation retenue : **ZEUS** (pilote-exécutant), **BUILDER** (dev/SQL/n8n/déploiement), **VERIFIER** (qualité/bancs/non-régression), **GUARDIAN** (protections déterministes + Critique), **ATHÉNA & ATLAS** (expertises en Skills à la demande).
- Mémoire 3 couches + hooks + skills dans `.agents/plugins/nils-factory/`. `.claude/`, `.worktrees/`, MNÉMO et PSYCHÉ préservés. Non-rejeu strict des actions précédemment refusées.
- **Préférence modèle n8n** : **Claude Sonnet** privilégié pour les développements n8n lorsque disponible dans le sélecteur de modèle Antigravity (`invoke_subagent` hérite de la famille de la session via `inherit`).

## Z2-002 (04/12/2026) — Architecture cible raccordée via plugins natifs Antigravity
- **n8n** : instance Hostinger actuelle, dossier dédié **`NILS-ENGINE`** (`folderId: 8DK6Rh33WtjUeNoj`, `projectId: WiTkHd67IIe3a1pr`). Périmètre organisationnel uniquement (pas une isolation des permissions) : workflows historiques strictement préservés.
- **Supabase** : **`FanZone` Production** (`bsshyplwqurmsyvbvybz`) et **`EOS Project` Production** (`fidzgixyhabykqrpqjvs`) uniquement ; zéro écriture sur les tables métier FanZone.
- **Factory** : utilise nativement `supabase_mcp` et `n8n-skills_n8n-mcp` (scripts locaux `outils/alpha/` conservés en repli, non requis pour l'installation). Claude Sonnet privilégié pour les développements n8n.

## Z2-003 (04/12/2026) — Industrialisation QUALYS, IQC & Double Roadmap (ENGINE + FACTORY)
- **VERIFIER repositionné en QUALYS** : évaluateur indépendant de la qualité fonctionnelle, conversationnelle et cognitive de NILS ENGINE (intervention **avant** dev pour les attendus, puis qualification indépendante avant/après).
- **IQC (`engine/alpha/qualys/iqc_rubric.json`)** : 55 pts déterministes + 45 pts qualitatifs IA indépendant, veto non compensable sur erreurs critiques (`CRIT-K3`, `CRIT-O2`, `CRIT-INV`, `CRIT-IMPASSE`, `CRIT-BUDGET`), historique capitalisé dans `historique_iqc.jsonl`.
- **7 bancs permanents** : `GOLD`, `CONVERSATION`, `REAL`, `CHALLENGE`, `NON-REG`, `EXPLORATION`, `PERFORMANCE`, enrichis progressivement au fil des cycles ENGINE sans bloquer la roadmap produit.

## Z2-004 (04/12/2026) — Alignement P5-1 ENGINE ↔ MNÉMO (Hermes/Hindsight) & MAÂT en roadmap future
- **MNÉMO (Hermes + Hindsight)** reconnu comme unique intelligence mémorielle 100 % asynchrone ; abandon de toute reconstruction sur l’ancien `Mnémo v0.1`. Contrat minimal P5-1 rédigé avec ATHÉNA (`engine/alpha/mnemo/CONTRAT_P5_1_ENGINE_MNEMO_v1.md`), prêt pour alignement PSYCHÉ.
- **MAÂT sous Hermes** inscrit dans la roadmap future de **NILS FACTORY** comme futur donneur d’ordre de ZEUS pour l’amélioration continue à partir des usages réels (**non lancé à ce stade**).

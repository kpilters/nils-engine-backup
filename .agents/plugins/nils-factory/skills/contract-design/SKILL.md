---
name: contract-design
description: >-
  Expertise ATHÉNA à la demande : rédiger un contrat technique court et vérifiable avant
  un développement structurant, vérifier la compatibilité avec les contrats gelés et
  isoler les choix ouverts à arbitrer par Kris. Ne pas charger pour un fix simple.
---

# Expertise ATHÉNA — Conception de contrat court

## Quand l'utiliser
Uniquement pour un **nouveau composant**, une **modification d'interface/contrat gelé**, ou un **chantier multi-modules** (ex: intégration d'une nouvelle compétence ou convergence MNÉMO). Jamais pour un correctif mineur.

## Format du contrat (≤ 1 page)
1. **Objectif et périmètre** (inclus / explicitement exclu).
2. **Interfaces et invariants** : entrées, sorties, cas d'erreur, compatibilité avec les contrats gelés et le registre des compétences (§8).
3. **Critères vérifiables** : liste courte de tests nominaux, limites et non-régression que `VERIFIER` ou le banc automatique pourra contrôler.
4. **Choix ouverts** (si arbitrage Kris requis) : 1 ligne par choix avec recommandation claire.

## Règles
- Réutiliser avant d'adapter, adapter avant de développer.
- Ne jamais modifier un contrat gelé sans arbitrage explicite de Kris.
- Distinguer `[V]` vérifié, `[D]` déclaré, `[I]` inconnu.

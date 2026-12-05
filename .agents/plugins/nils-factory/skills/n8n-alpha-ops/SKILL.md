---
name: n8n-alpha-ops
description: >-
  Procédure stricte pour déployer, configurer, publier et diagnostiquer les workflows
  sur l'instance n8n dédiée NILS ENGINE via C:\NILS\acces\n8n_alpha.ps1.
  À charger par ZEUS ou BUILDER avant toute opération n8n Alpha.
---

# Opérations n8n Alpha (`n8n_alpha.ps1`)

## Règles impératives
- Passer **uniquement** par `C:\NILS\acces\n8n_alpha.ps1`. Ne jamais appeler l'API n8n autrement ni lire `C:\NILS\restreint\`.
- Périmètre exclusif : instance dédiée où tout workflow commence par `NILS ENGINE — `. L'instance partagée du chat de production est hors d'atteinte.
- Ne jamais créer/lire de credentials, utilisateurs ou variables. Jamais de chat sans authentification (`n8nUserAuth` ou `basicAuth`).

## Séquence standard de déploiement
1. Lister l'état courant (`lister`) et vérifier l'instance dédiée.
2. Importer/modifier le workflow qualifié (`creer` / `modifier`), puis `publier`.
3. Jouer `sonder_entree` (attendu : refus sans authentification) puis `appeler_banc -Banc refus` et `-Banc conversation`.
4. En cas d'anomalie, lire les traces (`executions` / `execution`, expurgées) et corriger dans la boucle locale.

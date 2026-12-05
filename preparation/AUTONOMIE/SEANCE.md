# SEANCE.md — Mise en service unique NILS ENGINE (Natifs Antigravity)

**Date** : 04/12/2026  
**Architecture cible validée** :
- **n8n** : instance Hostinger actuelle, dossier **`NILS-ENGINE`** (`folderId: 8DK6Rh33WtjUeNoj`). *Périmètre organisationnel uniquement (pas une isolation technique des permissions) : tous les nouveaux workflows `NILS ENGINE — *` vont dans ce dossier ; les workflows historiques ne sont jamais touchés.*
- **Supabase** : **`FanZone` Production** (`bsshyplwqurmsyvbvybz`) et **`EOS Project` Production** (`fidzgixyhabykqrpqjvs`) uniquement.
- **Factory (ZEUS 2.0)** : opère via les plugins natifs Antigravity **`supabase_mcp`** et **`n8n-skills_n8n-mcp`** (plus besoin de `installer_alpha.ps1`, `C:\NILS\acces\`, de fichiers locaux de secrets sur W3 ni de rôles de déploiement locaux).

> **Garanties préservées** : zéro modification des workflows historiques et du chat prod actuel, zéro écriture sur les tables métier FanZone, aucun secret dans le dépôt ni en conversation, MNÉMO et PSYCHÉ intacts.

---

## Les 3 seuls gestes manuels restants pour Kris (≈ 5–10 min, 1 seule fois)

### Geste 1 — FanZone Production (éditeur SQL Supabase)
1. **Vérification bloquante (`D-486`)** : exécuter `engine\releve_prod\sql\01_fanzone_verif_ma_fiche.sql`. Vérifier qu'une seule ligne revient (« c'est moi ») et noter hors dépôt `<MON_COMPTE>` et `<MA_FICHE>`. Sinon : arrêt.
2. **Installation de la porte** : ouvrir `engine\alpha\bases\ALPHA_FZ_A.sql` (ou `ALPHA_FZ_B.sql` si `A` s'arrête sur « PUBLIC déjà retiré »), remplacer `<MON_COMPTE>` et `<MA_FICHE>` dans l'éditeur uniquement, et exécuter *(transaction unique `begin; ... commit;`, annulation totale au premier écart)*.
3. **Mot de passe runtime** : poser **`\password nils_passerelle`** uniquement (le mot de passe de `nils_deploiement_fz` n'est pas nécessaire avec `supabase_mcp`).
4. **API Supabase** : vérifier que le schéma `nils_consultation` n'est **pas** exposé dans *Settings → API → Exposed schemas*.

### Geste 2 — EOS Production (éditeur SQL Supabase)
1. **Installation du schéma `engine`** : ouvrir `engine\alpha\bases\ALPHA_EOS.sql`, remplacer `<MON_COMPTE>` dans l'éditeur uniquement, et exécuter *(transaction unique)*.
2. **Mot de passe runtime** : poser **`\password nils_engine`** uniquement.
3. **API Supabase** : vérifier que le schéma `engine` n'est **pas** exposé dans *Settings → API → Exposed schemas*, et confirmer que le chat actuel répond normalement.

### Geste 3 — Credentials runtime dans n8n Hostinger (UI)
Créer **2 credentials Postgres** (et confirmer le credential OpenAI) :
1. **`FanZone — nils_passerelle`** (Postgres vers FanZone Prod, utilisateur `nils_passerelle`, test vert).
2. **`EOS — nils_engine`** (Postgres vers EOS Prod, utilisateur `nils_engine`, test vert).
3. **OpenAI** : confirmer si nous utilisons le credential déjà présent **`OpenAI NILS recette`** (`WSQpdzVhUBRiXYDs`) ou un nouveau credential dédié avec plafond mensuel chez le fournisseur.

---

## Ce que ZEUS 2.0 fait ensuite en autonomie (via plugins natifs MCP)

Dès que vous me dites **« Gestes 1 à 3 terminés »** (et quel credential OpenAI retenir) :
1. Contrôle en lecture via `supabase_mcp` (`nils_consultation`, `engine`, `comptes_actifs`) + insertion des tarifs initiaux dans `engine.tarifs_modeles`.
2. Déploiement natif dans le dossier **`NILS-ENGINE`** (`8DK6Rh33WtjUeNoj`) via `n8n-skills_n8n-mcp` *(session Claude Sonnet recommandée pour les workflows n8n)* : `NILS ENGINE — Passerelle`, `Calendrier`, `Appels`, `Conducteur`, `Chat`, `Banc refus`, `Purge` (`validate_workflow` avant publication).
3. Tests automatiques via `execute_workflow` / `test_workflow` + smoke test E2E via `browser` sur le Chat Alpha.
4. **Remise de l'URL du Chat ENGINE permanent** pour votre test en golfeur, puis enchaînement sur la convergence **MNÉMO**.

### Coupure d'urgence (si besoin un jour)
- Non destructif : `engine\alpha\bases\ALPHA_FZ_COUPURE.sql` et `ALPHA_EOS_COUPURE.sql`.

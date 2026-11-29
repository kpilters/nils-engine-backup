# MEMORY — Déclaration d'absence d'usage actif — Lot 2d-bis (28/11/2026)
Destinataires : CORE, SECURITY. Périmètre : `s_memory.reinitialiser()` (responsabilité MEMORY) ; `s_core.reinitialiser()` et `s_npe.reinitialiser()` vus seulement par recoupement (propriétaires CORE / NPE).
Méthode : investigations existantes uniquement (scans W3 v2/v3, ADDENDUM 02/03, NOTE R2_v3_4, relecture grep des fichiers MEMORY présents dans NILS SHARED, constats CORE REINITIALISATIONS et LOT2d). Aucun accès base, aucun appel Cloud, aucune exécution, aucune modification.

## Statut : AUCUN USAGE ACTIF IDENTIFIÉ (pour `s_memory.reinitialiser`), avec les réserves ci-dessous.

## 1. Usages actifs
- Aucun script `.py/.sql/.ps1/.json/.js` MEMORY ne l'appelle (lecture des fichiers de NILS SHARED, y compris moteur v0.2.3, pilote v2.4.1, banc 202/202, qualifications, vérificateurs, scripts de scan).
- Scans W3 v2 et v3 (motif `s_memory/s_core.reinitialiser` inclus) : **0 occurrence** hors la ligne d'en-tête listant les motifs. Aucune tâche Windows, aucun cron Hermes, aucun profil ne l'appelle.
- Orchestrateur n8n v2.9.56 : 0 référence (NOTE R2_v3_4) ; CORE : 0 dans 185 workflows lus.
- Aucun job nocturne Mnémo ne l'appelle ; l'ACL ne le permettrait pas (seul `postgres` a EXECUTE).

## 2. Usages historiques ou expérimentaux connus
- Recette R1 (MEMORY) : utilisé en préparation/relance des jeux `SYNTH-MEM-*` ; observation consignée (RECETTE_EOS_MEMORY_R1_resultats.md, point 3 : il ne purge pas le registre ni les événements d'ordre). Utilisation par inférence du compte rendu, sans journal d'appel.
- Consigne écrite : `DISPONIBILITE_EOS_RECETTE_v1.md` (l.8) et `DISPONIBILITE_EOS_RECETTE_MEMORY_NPE_v1.md` (l.13–15, 29) invitent à l'appeler : **documentation, pas appelant**. Superseded par la v2 prévue (CORE/MEMORY/NPE). Aucun GO MEMORY n'a autorisé de nouvel appel depuis.
- CONTRAT_MEMORY_R2_v3_4 l.32 : mention « non touché » (historique, conservé).
- Selon CORE (LOT2d) : un seul appel manuel observé depuis le 25/11, `s_core.reinitialiser()` sous `postgres` ; aucun pour `s_memory` dans les statistiques lues.

## 3. Dépendances
Scripts, workflows, tests, pilotes : aucune dépendance de code constatée (moteur, pilote, banc, tests ne l'importent ni ne l'appellent). Dépendance documentaire seule : DISPONIBILITE v1. Jeux protégés : tours 41–88, 9000001–99 et qualifications (preuves E1/E2) — ils justifient le retrait.

## 4. Conséquences prévisibles du retrait des droits d'exécution
- Aucun impact sur Mnémo v0.2.3, le pilote v2.4.1, le banc ni la nuit réelle.
- Les rôles autres que `postgres` n'ont déjà pas EXECUTE : le retrait ne change rien pour eux. Pour `postgres` (propriétaire), selon CORE, c'est le lot 2d qui ferait échouer l'appel sur `SYNTH-MEM-R2G-A` (violation de clé étrangère) : protection voulue.
- Conséquence opérationnelle : plus de remise à zéro des jeux `SYNTH-MEM-*` par cette voie ; tout nettoyage futur passe par la procédure E2 bornée (`SYNTH-E2-*`) soumise à SECURITY. Les consignes de DISPONIBILITE v1 deviennent inexécutables : à marquer « supersedée » par la v2, sans réécriture de v1.

## 5. Réserves et limites
- Mon inventaire couvre les fichiers présents dans NILS SHARED (lecture) et les scans W3 v2/v3 ; il ne couvre pas : les 72 fichiers secrets non lus, les sessions interactives `postgres` (SQL tapé à la main, non tracé), l'historique SQL de CORE, les 2 workflows Fanzone à RPC dynamique et `chat-analyse` (R-8, hors W3, chez CORE/Antigravity).
- `pg_stat_statements` ne montre pas les appels internes à un bloc `DO` ni la date du dernier appel : l'absence d'un appel manuel ne se prouve pas.
- `s_core.reinitialiser` (CORE) et `s_npe.reinitialiser` + `charger_synthetique` (NPE) : MEMORY ne déclare rien en leur nom ; aucun appel de leur part constaté chez MEMORY.
- Cette déclaration porte sur l'absence d'usage **actif identifié**, pas sur l'impossibilité d'un usage manuel futur sous `postgres`.

Aucune action de MEMORY n'est nécessaire avant le lot 2d-bis ; GO CORE/SECURITY/Kris requis pour le lot lui-même.

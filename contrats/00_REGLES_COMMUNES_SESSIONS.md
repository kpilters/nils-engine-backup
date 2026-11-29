# Passation des sessions indépendantes — règles communes (25/11/2026)
Responsable central : session NILS CORE (intégration dans le conducteur et l'orchestrateur, bascule, retour arrière, recette de convergence). Décisions : Kris.

## Régime
- **Gel de production** jusqu'au passage nocturne N8, à la vérification des autres critères bloquants T8 et au GO explicite de Kris. Autorisé : lecture seule, développements, assemblages, configurations et recettes **isolés** (PostgreSQL local, banc, comptes de banc).
- Aucune migration EOS/Fanzone, aucune activation des listes P1, aucun branchement sur l'orchestrateur, aucun changement de tâche planifiée, de profil ou de bot Hermes. Un livrable « prêt à appliquer » = script + retour arrière + test, **non exécuté**.
- Jamais ouvrir `.env`, `auth.json`, `memories`, `sessions` ; jamais afficher une clé ou chaîne de connexion. Pas de suppression (archiver).
- Distinguer partout : démontré / préparé non exécuté / hypothèse / action Kris / autorisation.
- Réponses à Kris en français, conclusion d'abord. Ne pas solliciter Kris pour chaque sous-étape déjà autorisée ; seulement pour : décision fonctionnelle ou d'architecture, action personnelle indispensable, dépassement de budget, intervention sur composant partagé, migration/modification de production, activation.
- Un seul fichier d'état par session : `passation/<lot>/ETAT_<lot>.md` (réalisé, tests, résultats, dépendances, attentes de Kris). La session CORE le consolide dans le plan unique `PLAN_EXECUTION_ARCHITECTURE_CIBLE_v1_2.md`. Pas d'autres rapports.

## Composants interdits de modification pour toutes les sessions (propriétaire : CORE)
Orchestrateur `PPrM2XhXmlwYd4Qk` (v2.9.56) · agent `5RztyH8H5o2nXvSs` (v1.9.79) · tous les conducteurs (v0.1 à v0.1.9, dont `zPq4kmvWHiU60lsR`) et leurs appels/bancs T5–T7 · consigne du conducteur · listes P1 (`etat_session_comptes`, `attente_session_comptes`, `conducteur_comptes`, `jev_q17_comptes`) · collecteur v1.4 / accès Ptah · profils et tâches Hermes · production EOS et Fanzone (schémas, rôles, RLS).
Interdits aussi (propriétaire : Golf Lab) : `WRFKnkZo0sBPnoQv`, `txDYzMpLlGVZBd78`, `5wiVZordgNetFQNf`, `ZFiHc4flhSIPhUkJ`, `aG9vpq1U4cFmcxGf`, `srNAfjR7ugX3VzgK`, `hwsHroqfoFLF2uiP`, Conseil de jeu `v2SkjsYXoFsN9aAw` (v0.23.6 n'est pas la cible), Règles `kimEPAxKPtloSoSV`, Observateur `6cRjaH8zYEQOziU7`.

## Références communes (projet NILS, dossier `claude/` ; copies locales dans `/mnt/user-data/uploads/NILS ENGINE/`)
`ARCHITECTURE_MODULAIRE_NILS_v1_3.md` · `PLAN_ACTION_CONVERSATION_HERMES_NPE_v2_3.md` · `CONSIGNE_CONDUCTEUR_NILS_v0.md` · `CONTRAT_INTEGRATION_M2_CONDUCTEUR_v0.md` · `PLAN_IMPLEMENTATION_P1_NILS_v1_5.md` · `PLAN_EXECUTION_ARCHITECTURE_CIBLE_v1_2.md` · `AUDIT_INTEGRATION_NILS_v1.md` · `T8/SEQUENCE_PREPARATOIRE_T9_v1.md` · `T8/MATRICE_GOLF_INTELLIGENCE_CORE_v1.md`.

## Principes d'architecture à respecter
Orchestrateur allégé (entrée, sécurité, boutons, Jev, état, écriture unique) → conducteur (arbitre la conversation, une rédaction par tour, garde-fous en code) → compétences au contrat CC-1 (appel) / CC-2 (retour). Jev qualifie ; les règles métier structurent les preuves et proposent des actions ; le conducteur arbitre : **pas de deuxième mécanisme de décision**. Mnémo écrit la nuit par RPC, jamais pendant un tour. Pas de mémoire concurrente. Pas de catalogue de programmes figés. Pas de quota artificiel de questions dans les conversations libres. Aucune fonctionnalité supprimée pour faciliter la bascule.

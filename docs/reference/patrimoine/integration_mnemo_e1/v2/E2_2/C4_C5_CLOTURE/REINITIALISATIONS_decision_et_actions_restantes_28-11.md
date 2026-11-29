# Réinitialisations, actions restantes et verdicts (CORE, 28/11/2026)

## 1. Réinitialisations — décision
**[FAIT]** Fonctions présentes en EOS Recette : `s_core.reinitialiser()`, `s_memory.reinitialiser()`, `s_npe.reinitialiser()` (propriétaire `postgres`, EXECUTE `postgres` seulement, protégées par `s_core.garde_recette()`). `s_memory.reinitialiser` supprime `carnet_oublis`, `carnet_journal`, `carnet_engagement_cles`, `carnet_joueur`, `nils_orch_tours` pour `membre_id like 'SYNTH-MEM-%'` ; `s_core` touche l'ordre, les comptes supprimés, l'état, les `kg_reglage` ; `s_npe` supprime les objectifs `provenance.session='NPE'`, repères et nœuds `SYNTH-NPE`.
**[FAIT]** Aucun script ni manifeste n'appelle `s_memory`/`s_core.reinitialiser` (MEMORY + n8n + scan partiel W3). Seule la consigne écrite de `DISPONIBILITE_EOS_RECETTE_MEMORY_NPE_v1.md` (l.13, 14, 29) invite à les utiliser.
**Risque [FAIT]** : `s_memory.reinitialiser` efface des tours et des carnets de jeux historiques (preuves E1/E2 en SYNTH-MEM-*) ; `s_core` vide l'état des comptes.
**[DÉCISION CORE, autorisée par NILS ENGINE sous réserve]** :
1. Autorisation de créer `DISPONIBILITE_EOS_RECETTE_MEMORY_NPE_v2.md`, rédigée par CORE **avec** MEMORY et NPE, retirant les consignes de réinitialisation et renvoyant à une procédure E2 distincte, bornée et sur GO.
2. v1 **conservé intact** (nom, contenu, références) ; la v2 le **supersede** par un en-tête, jamais par réécriture.
3. `CONTRAT_MEMORY_R2_v3_4.md` l.32 : historique, conservé.
4. `s_npe.reinitialiser()` : traitement **avec NPE** (hors périmètre MEMORY) ; CORE n'en décide pas seul. Demande à NPE : confirmer qu'aucun script ne l'appelle, et le statut de `s_npe.charger_synthetique()`.
5. Aucune modification des fonctions, ACL ni jeux ; aucune exécution.
6. Hermes : lignes préparées par MEMORY (HERMES_04 journal ; HERMES_01 point 15 (e)) **non écrites** ici ; écriture seulement par la procédure autorisée et aux deux endroits (`Documents\Hermes` et `claude/hermes/`), sur instruction de Kris. Hors périmètre de cette session.

## 2. Actions restantes par responsable
| Responsable | Action |
|---|---|
| **Kris** | Lancer sur le W3 la commande de `W3_couverture_et_procedure_scan_28-11.md` (après v1.1 MEMORY si possible) ; renouveler les secrets en clair listés dans la note SECURITY ; donner les GO distincts |
| **SECURITY** | Ratifier : diffs 2b/2d, variante B de 2a (grant set true + set local role), contrat C5, mécanisme de portée, liste blanche `_compte`, traitement de `phase_a_longitudinal.py`, note secrets n8n |
| **MEMORY** | Script scan v1.1 (erreurs d'accès, exclusions comptées) ; corriger le « fait A » (vue sans coalesce) ; ajouter les lots C/C2 (schéma `mnemo_recette`) à l'inventaire ; DISPONIBILITE v2 avec CORE/NPE ; manifeste v2.5 au jalon pilote |
| **NPE** | Statut de `s_npe.reinitialiser()` et `charger_synthetique()` ; co-rédaction DISPONIBILITE v2 |
| **Antigravity** | `SELECT DISTINCT fonction` des deux workflows Fanzone à RPC dynamique ; edge function `chat-analyse` ; serveur Fanzone |
| **JEV** | Définition de l'empreinte par clause (fixtures rangs 8–9), qualification `autre` |
| **CORE** | Relire la baseline `calls` avant tout GO 2c-bis ; essais annulés C5 après ratification ; 2c/2c-bis SQL ; hook qualification `engagement_changer_statut` ; synchro Drive et SHA256 |

## 3. Verdicts distincts
- **C4 : OUVERT.** Bloquants : scan W3 complet non exécuté, 2 workflows Fanzone + `chat-analyse` non résolus, texte SQL de `o1` non prouvé (origine établie par convergence). 2c-bis **BLOQUÉ** tant que C4 n'est pas clos.
- **C5 : PRÊT POUR VALIDATION** (le contrat est soumis à SECURITY ; aucune implémentation, aucune décision moteur). Pas CLOS.

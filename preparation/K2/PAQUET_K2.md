# Paquet K2 — une page (ZEUS, 30/11/2026)

Réponse attendue : « d'accord sauf … ». Détails : `preparation/ENG-01/AVENANT_v0_4_E1_E2_projet.md`, `preparation/ALP-C4/SEC-NE-17_prealables_C5_C6.md`, `preparation/ENG-04/ECARTS_RECETTE_PRODUCTION_v1.md`, `preparation/ENG-03/SPEC_CONTINUITE_v0_4.md`, `DECISIONS.md` D-070 à D-074.

## 1. Décisions structurantes de Kris (recommandation par défaut)

| # | Décision | Par défaut | Conséquence | Risque résiduel |
|---|---|---|---|---|
| K2-1 | **Avenant AV-1** (P-1 à P-6) : E-1 par le champ `v04` ; `aiguillage_seul` dans la liste ; E-2 par l'**option B** (drapeau `controle_contexte`, candidat v0.4.1) ; drapeau allumé pour l'Alpha ; qualification QUALYS au lieu de la contresignature JEV ; repli sans `memoire` si E-2 échoue | **oui** | Gel de l'avenant ; fusion d'ENG-02 dans `main` ; V-0 admet la seule différence `traces.v04` | B ajoute du code sur le chemin critique (≈ 1 à 2 jours) ; le repli ferait perdre `memoire` à l'Alpha |
| K2-2 | **Import du candidat en recette (C5)**, par Kris, dans un **nouveau** workflow inactif | **oui** ; instance : _à nommer_ ; les 4 identifiants « Recette » désignent la recette ; aucun agent n'accède au MCP de l'instance | Le conducteur v0.4 existe en recette, inactif | `availableInMCP: true` hérité du gel (RN-17.5) |
| K2-3 | **P2-a** : GO-a (`callerIds` du gel ouvert à l'appelant, puis refermé) et GO-b (87 tours) | **oui**, plafond **3 USD** (≈ 0,93 estimé) | Référence de coût et de latence du conducteur gelé | Modification temporaire d'un réglage du gel en recette, avec retour arrière |
| K2-4 | **V-0 en ligne** : GO `callerIds` du candidat, puis passe du plan de 87 tours sur le candidat | **oui**, même plafond | **Premier comportement du conducteur v0.4 de NILS ENGINE en recette** | Coût du même ordre que P2-a |
| K2-5 | **`debrief` dans l'Alpha** (EC-3 : jamais atteint aujourd'hui) | **garder**, et développer l'accès (ENG-05) | `debrief` reste « intégrée » au périmètre | +1 mission de développement |

**Différables sans effet sur V-0 ni ENG-02** : gel de l'annexe au §8 sans CORE ni JEV (avant les passes officielles) ; A-3 (consigne textuelle de référence) ; A-5 (liste fermée EOS de référence, bloque seulement CONT-6).

## 2. Décisions techniques de ZEUS (pour information)
Banc CONT : A-1, A-2, A-4 (D-072). ENG-02 démarré par anticipation sur une branche (fusion après K2-1). ENG-06 (F-1, `L.dispos`) : contrat en cours, correction prévue sous drapeau dans v0.4.1. ENG-04 : comparaison des CSV hors ligne par DEVOS, CSV de production hors dépôt (O-1).

## 3. Interventions manuelles indispensables (2 séances)
**Séance 1 (en une fois)** :
1. Recette EOS : vérifier que la ligne `gpt-6.2-sol` existe dans `supervision.ia_tarifs` (sans modification).
2. Requêtes de structure ×4 (EOS et FanZone, recette et production) dans l'éditeur SQL Supabase ; CSV dans `C:\NILS\restreint\ENG-04\` ; noms des rôles de connexion des 2 identifiants n8n du conducteur.
3. EC-11 : dans n8n de recette, lire l'identifiant (nom, base visée) des enveloppes `data` (`1SHVmSS8…`) et `debrief` (`BaAmCopT…`).
4. C5 : importer le candidat dans un nouveau workflow inactif, le ré-exporter, vérifier que la `versionId` du gel est inchangée.
5. P2-a : ouvrir `callerIds` du gel, lancer l'appelant, refermer, exporter le registre.

**Séance 2** (après la vérification hors ligne de l'export C5 par DEVOS et QUALYS) : 6. V-0 : ouvrir `callerIds` du candidat, rejouer le plan, exporter, refermer.
Fiche pas à pas : `preparation/K2/INTERVENTION_KRIS_04.md` (en préparation).

## 4. Prérequis bloquants
C5 : K2-2 et SEC-NE-17 (fait). P2-a : tarif confirmé. V-0 : `verifier_import.js` = `identique: true` sur l'export C5, et K2-4. Fusion d'ENG-02 : K2-1. Tests avec identité : EC-11 levé. `propositions_memoire` en ligne : O-6, R-17.N1, N3. V-4 : O-2.

## 5. En parallèle ou différé
En cours : ENG-02 (DEVOS, v0.4.1), ENG-06 (contrat). Ensuite : ENG-05 (`debrief`), comparaison ENG-04, couche scellée du banc (ALP-Q5, session dédiée lancée par Kris), I5 (sources JEV), qualification du simulateur (avant le harnais R4).

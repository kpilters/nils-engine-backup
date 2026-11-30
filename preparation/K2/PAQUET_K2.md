# Paquet K2 consolidé — une page (ZEUS, 30/11/2026, après D-075 et D-078)

Réponse attendue : « d'accord sauf … ». Déjà tranché, non resoumis : ENG-04 (D-074), doctrine (D-075), évaluation réelle (D-078). Détails : `preparation/ENG-01/AVENANT_v0_4_E1_E2_v1_1.md`, `preparation/ENG-01/CONDITIONS_RETRAIT_DRAPEAUX.md`, `preparation/ENG-06/CONTRAT_CORRECTION_SELECTION_v1_1.md`, `preparation/ALP-C4/SEC-NE-17_prealables_C5_C6.md`, `preparation/K2/appelant_demo/`.

## 1. Décisions de Kris (recommandation par défaut)

| # | Décision | Par défaut | Conséquence | Risque résiduel |
|---|---|---|---|---|
| K2-1 | **Avenant AV-1 v1.1 et drapeaux** : E-1 par `v04` ; E-2 par `controle_contexte` ; `aiguillage_seul` et `selection_v04` dans la liste fermée ; `controle_contexte` et `selection_v04` allumés dans l'Alpha après rejeu QUALYS conforme ; QUALYS au lieu de la contresignature JEV ; condition de retrait par drapeau ; K-3 (une correction devenue défaut n'est plus tenue à l'équivalence V-0) ; repli sans `memoire` si E-2 échoue | **oui** | Gel de l'avenant ; fusion de v0.4.1 | Le repli ferait perdre `memoire` à l'Alpha |
| K2-2 | **Pas de passes de comparaison au conducteur historique** (P2-a, V-0 v0.4.0) ; équivalence drapeaux éteints prouvée hors ligne | **oui** | Effort concentré sur v0.4.1 | Pas de référence en ligne du conducteur historique |
| K2-3 | **v0.4.1 en recette** : import dans un nouveau workflow inactif ; appelant de campagne (registre, plafond par campagne) ; `callerIds` du candidat et d'Appels ouverts pendant les campagnes ; instance : _à nommer_ ; identifiants « Recette » confirmés ; aucun agent sur le MCP de l'instance | **oui** | NILS ENGINE tourne en recette | Un workflow de plus ; `availableInMCP: true` hérité |
| K2-4 | **`debrief` dans l'Alpha**, accès développé (ENG-05) | **oui** | +1 mission | — |
| K2-5 | **Canal d'exécution autonome des campagnes** : un webhook n8n de recette dédié aux campagnes NILS ENGINE, protégé par un jeton de campagne (hors dépôt, révocable), appelé par un script local des agents ; le plafond est appliqué **côté recette** par le registre de l'appelant. Les agents n'ont accès à aucun autre identifiant | **oui** | DEVOS et QUALYS lancent seuls les campagnes niveaux 2 et 3 dans leur enveloppe | Appels réseau du W3 vers la recette par les agents ; un jeton sur le W3 (limité à la recette et au plafond) |
| K2-6 | **Profils de test représentatifs en recette** : golfeurs synthétiques `SYNTH-*` (fiche, index, carnet, cartes, préférences), définis par ATHÉNA et QUALYS, préparés par DEVOS, **appliqués par Kris** en recette après levée d'EC-11 ; **textes des conversations de campagne** (profils synthétiques) conservés en recette et lisibles par QUALYS après comptage F, V, G+ | **oui** | Évaluation de la mémoire, de la personnalisation, des données de jeu | Écriture de données de test en recette |

**Enveloppes proposées (USD, API du LLM, estimation ≈ 0,011 à 0,027 par tour d'après la répétition à blanc)** :

| Campagne | Niveau | Contenu | Estimation | Enveloppe |
|---|---|---|---|---|
| CAMP-INT-01 | 2 | v0.4.1 en recette : 10 conversations de démonstration × 3 profils de drapeaux, deux passes | 2,5 à 6 | **10** |
| CAMP-EVAL-01 | 3 | 50 cas CONT et ≈ 40 scénarios de golfeurs représentatifs, 3 passes (variabilité) ; grille de qualité de QUALYS (10 mesures de D-078) | 17 à 42 | **60** |
| CAMP-QUAL-A1 | 3 | Passes de qualification de l'Alpha (CONT ≈ 660 tours, R4/AIG ≈ 1 350) | 22 à 55 | **80**, présentée à K3 |

Suivi : registre par campagne en recette, rapprochement avec le tableau de bord du fournisseur, rapport de consommation à chaque fin de campagne ; un dépassement prévisible de plus de 20 % me revient avant d'être engagé.

## 2. Décisions techniques de ZEUS (pour information)
v0.4.1 (ENG-02, ENG-06 v1.1) développé sur `eng/02-v041` ; appelant de démonstration et répétition à blanc (D-077, corrigées par D-078) ; principes D-075 intégrés ; banc CONT et grille de qualité de QUALYS étendus dans la mission de qualification existante.

## 3. Interventions manuelles
**Séance 1, quand tu veux** : tarif `gpt-6.2-sol` ; requêtes de structure ×4 ; noms des rôles ; EC-11. Fiche : `preparation/K2/INTERVENTION_KRIS_04.md` (étapes 1 à 3).
**Séance 2, après qualification de v0.4.1** : import ; appelant de campagne ; webhook et jeton (K2-5) ; profils de test (K2-6). Fiche mise à jour à ce moment. Ensuite, plus d'intervention par passe.

## 4. Prérequis bloquants
Fusion de v0.4.1 : K2-1, qualification. Séance 2 : K2-3, K2-5, K2-6, v0.4.1 qualifié. Profils avec identité : EC-11 levé. `propositions_memoire` en ligne : O-6, R-17.N1, N3.

## 5. En parallèle (sans toi)
ENG-06 v1.1 (DEVOS) ; banc CONT par principe et grille de qualité (QUALYS) ; script de campagne et appelant de campagne (DEVOS) ; ENG-05 ensuite.

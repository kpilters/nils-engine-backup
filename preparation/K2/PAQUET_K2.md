# Paquet K2 consolidé — une page (ZEUS, 30/11/2026, après D-075)

Réponse attendue : « d'accord sauf … ». Déjà tranché, non resoumis : ENG-04 (O-1 à O-4, tarif, EC-11 : D-074) ; doctrine (D-075). Détails : `preparation/ENG-01/AVENANT_v0_4_E1_E2_projet.md`, `preparation/ENG-06/CONTRAT_CORRECTION_SELECTION_v1.md`, `preparation/ALP-C4/SEC-NE-17_prealables_C5_C6.md`.

## 1. Décisions de Kris (recommandation par défaut)

| # | Décision | Par défaut | Conséquence | Risque résiduel |
|---|---|---|---|---|
| K2-1 | **Avenant AV-1 et drapeaux de transition** : E-1 par le champ `v04` ; E-2 par le drapeau `controle_contexte` (option B) ; drapeaux `aiguillage_seul` et `selection_v04` dans la liste fermée ; `controle_contexte` et `selection_v04` **allumés** dans l'Alpha après rejeu QUALYS conforme ; QUALYS au lieu de la contresignature JEV ; **chaque drapeau porte sa condition de retrait** (D-075, `preparation/ENG-01/CONDITIONS_RETRAIT_DRAPEAUX.md`) ; **K-3 : quand une correction devient le comportement par défaut (drapeau retiré), l'équivalence V-0 avec v0.3.2 n'est plus exigée pour elle** (application de D-075) ; repli sans `memoire` si E-2 échoue | **oui** | Gel de l'avenant ; fusion du candidat **v0.4.1** (ENG-02 et ENG-06) dans `main` | Le repli ferait perdre `memoire` à l'Alpha |
| K2-2 | **Abandon des passes de comparaison au conducteur historique** : pas de P2-a, pas de V-0 en ligne sur v0.4.0. L'équivalence « drapeaux éteints » reste prouvée **hors ligne** (97 tests et contrôle d'identité) | **oui** (D-075) | Une séance de moins pour toi ; pas de modification de réglage du conducteur gelé en recette | Pas de référence de coût et de latence en ligne du conducteur historique : le coût est mesuré directement sur v0.4.1 |
| K2-3 | **Démonstration de v0.4.1 en recette** : import dans un **nouveau** workflow inactif ; appelant de démonstration (copie de l'appelant P2-a visant le candidat, préparé par DEVOS, relu par SECURITY) ; `callerIds` du candidat et d'Appels ouverts pour la passe, refermés après ; plafond **3 USD** ; instance : _à nommer_ ; identifiants « Recette » confirmés ; aucun agent n'accède au MCP de l'instance | **oui** | Premiers comportements nouveaux de NILS ENGINE en recette | Un workflow de plus en recette ; `availableInMCP: true` hérité |
| K2-4 | **`debrief` reste dans l'Alpha** ; accès développé dans NILS ENGINE (ENG-05) | **oui** | +1 mission de développement | — |

**Différables** : gel de l'annexe au §8 (avant les passes officielles) ; A-3 (consigne textuelle de référence) ; A-5 (liste fermée EOS, bloque CONT-6).

## 2. Décisions techniques de ZEUS (pour information)
ENG-02 et ENG-06 développés par anticipation sur la branche `eng/02-v041` ; règles du banc CONT (D-072) ; principes D-075 intégrés à ENG-03, ENG-06, ENG-05 et au banc ; comparaison des CSV d'ENG-04 hors ligne.

## 3. Interventions manuelles (2 séances)
**Séance 1, quand tu veux (sans attendre v0.4.1)** : tarif `gpt-6.2-sol` (existence seule) ; requêtes de structure ×4 → `C:\NILS\restreint\ENG-04\` ; noms des rôles (O-4) ; EC-11 (identifiants des enveloppes `data` et `debrief`). Fiche : `preparation/K2/INTERVENTION_KRIS_04.md` (étapes 1 à 3).
**Séance 2, après qualification de v0.4.1** : import, appelant de démonstration, passe en recette. Fiche mise à jour à ce moment.

## 4. Prérequis bloquants
Fusion de v0.4.1 : K2-1 et qualification (QUALYS, SECURITY). Séance 2 : K2-3, v0.4.1 qualifié, export vérifié hors ligne. Tests avec identité : EC-11 levé. `propositions_memoire` en ligne : O-6, R-17.N1, N3.

## 5. En parallèle (sans toi)
ENG-02 et ENG-06 (DEVOS), appelant de démonstration (DEVOS), intégration des principes D-075 (ATHÉNA), rejeu du banc CONT sur v0.4.1 (QUALYS), ENG-05 ensuite.

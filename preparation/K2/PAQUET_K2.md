# Paquet K2 — page finale (ZEUS, 30/11/2026, après D-082 à D-084)

Réponse attendue : « d'accord sauf … ». Déjà tranché, non resoumis : K2-1 (D-082), ENG-04 (D-074), doctrine (D-075), évaluation réelle (D-078), budgets par agent dans leur principe (D-082).

## 1. Décisions de Kris (recommandation par défaut)

| # | Décision | Par défaut | Conséquence | Risque résiduel |
|---|---|---|---|---|
| K2-2 | Pas de passes de comparaison au conducteur historique (P2-a, V-0 v0.4.0) ; équivalence drapeaux éteints prouvée hors ligne (D-081) | **oui** | Effort sur v0.4.1 | Pas de référence en ligne du conducteur historique |
| K2-3 | **v0.4.1 en recette** (`715e4388…`, reproduit sur `main`) : import dans un nouveau workflow inactif ; instance : _à nommer_ ; identifiants « Recette » confirmés ; `availableInMCP: false` constaté ; aucun agent sur le MCP de l'instance | **oui** | NILS ENGINE tourne en recette | Un workflow de plus en recette |
| K2-4 | `debrief` dans l'Alpha, accès développé (ENG-05) | **oui** | +1 mission | — |
| K2-5 | **Canal autonome des campagnes** : appelant de campagne (webhook, jeton hors dépôt, aucune exécution conservée par n8n, interrupteur `campagnes_ouvertes`, plafond par enveloppe côté recette) ; agents autonomes dans leur enveloppe aux conditions de SEC-NE-19b §4 ; `dialoguer.ps1` réservé à Kris | **oui** | Dialogue de Kris et campagnes sans intervention par passe | Jeton lisible par le compte Windows ; dépassement d'au plus un tour |
| K2-6 | **Profils de test** `SYNTH-G01` à `G08` (`preparation/K2/PROFILS_TEST_RECETTE_v1.md`) appliqués par Kris en recette **après EC-11** ; admission par `kg_reglage.conducteur_comptes` (voie « pilote ») sous avis de SECURITY ; textes des campagnes synthétiques lisibles par QUALYS | **oui** | Évaluation de la mémoire, de la personnalisation, des données de jeu (séance 2b) | Écriture de données de test en recette |
| K2-7 | **Budgets LLM, autorisation d'exécution** : `ENV-DEVOS` 10, `ENV-QUALYS` 15, `ENV-BENCH` 15, `ENV-KRIS` 10 = **50 USD** ; redimensionnés sur la consommation réelle (hausse soumise à Kris) | **oui** | CAMP-INT-01 (DEVOS, 2,3 à 5,7 USD), CAMP-EVAL-01 (QUALYS, 6,1 à 15,1 USD), dialogues | — |
| K2-8 | **Borne d'entrée** de 40 000 jetons par étape pour l'estimation conservatrice (la sortie est bornée à 4 000 par le conducteur) | **oui** | Estimations prudentes quand une mesure manque | Surestimation possible |
| K2-9 | **ENG-08, chiffres citables** (`preparation/ENG-08/CONTRAT_CHIFFRES_CITABLES_v1.md`) : drapeau `chiffres_v04` ajouté à la liste fermée (banc seulement) ; la trace porte des valeurs de données de jeu en chaîne banc et sur profils synthétiques (après avis de SECURITY) | **oui** | Mesure automatique de la fiabilité (M8) ; candidat v0.4.2 | — |

## 2. Séance 2a (fiche `preparation/K2/INTERVENTION_KRIS_05.md`, partie 2a)
Jeton créé et déposé hors dépôt ; table de registre ; import du candidat v0.4.1 (empreinte vérifiée, `availableInMCP` faux) ; import de l'appelant (réglages d'exécution constatés, `callerIds` explicites) ; **tarif d'embedding** renseigné (recommandé) ; puis **ton premier dialogue avec NILS ENGINE** (`dialoguer.ps1`) et ouverture de CAMP-INT-01 (`GO_CAMP_…`), jouée par DEVOS seul. Rotation du jeton en fin de séance.

## 3. Séance 1 (si pas encore faite) et 2b
Séance 1 (`INTERVENTION_KRIS_04.md` étapes 1 à 3) : requêtes de structure, EC-11. Elle conditionne la 2b (profils, CAMP-EVAL-01 avec les scénarios SC-01 à SC-40 de QUALYS et v0.4.2).

## 4. En parallèle, sans toi
ENG-08 (v0.4.2) ; correction E7, L4 de l'outillage ; ENG-05 (`debrief`) ; mission suivante O-1, O-11, R-4 (autocorrection) ; scénarios SC-01 à SC-40 après K2-6.

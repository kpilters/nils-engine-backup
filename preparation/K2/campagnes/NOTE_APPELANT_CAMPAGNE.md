# S2-CAMPAGNES : appelant de campagne et scripts (v0.4.1), version corrigée

- **Mission** : S2-CAMPAGNES, correction S2-CAMPAGNES-CORR (suite de SEC-NE-19 et QUAL-S2, D-082, D-083). **Auteur** : DEVOS. **Date** : 30/11/2026. **Cadre** : GO 3, mandat de ZEUS. **Statut** : livré pour qualification et contrôle de levée de SECURITY, **non qualifié**. Branche `eng/s2-campagnes`.
- **Vérifié [V]** : 130 contrôles hors ligne (Node v22.22.3, PowerShell 5.1, faux webhook sur 127.0.0.1), nœud « Garde budget (rédaction) » lu dans le candidat v0.4.1 `715e4388…` (lecture du prédécesseur, inchangée). **Non exécuté / inconnu [I]** : import dans n8n, comportement du webhook, de Header Auth et des réglages d'enregistrement des exécutions, forme exacte de la sortie du conducteur en ligne, tout appel réel.

## 1. Fichiers

| Fichier | Rôle |
|---|---|
| `preparation/K2/campagnes/workflow_appelant_campagne.json` | **À importer** (nouveau workflow, inactif, `availableInMCP: false`, aucune donnée d'exécution conservée). 14 nœuds, un webhook POST. |
| `noeuds/*.js`, `codes_noeuds_campagne.json`, `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` | Code des 5 nœuds de code et empreintes ; `construire_appelant_campagne.js` les régénère. |
| `CAMP-INT-01.json`, `CAMP-EVAL-01.json`, `CAMP-DIALOGUE-KRIS.json` | Campagnes (chacune rattachée à une enveloppe d'agent) ; `construire_campagnes.js` les régénère (plan de démonstration et **messages seuls** de la couche ouverte CONT). |
| `tests_hors_ligne_campagne.js` | 130 contrôles. |
| `outils/campagne.ps1`, `outils/campagne_commun.ps1`, `outils/dialoguer.ps1` | Scripts locaux. |

## 2. Appelant de campagne (workflow n8n)

Une requête = un tour. Webhook (authentification par en-tête : credential `NILS Campagne - jeton`, en-tête `X-NILS-Campagne`, valeur comparée **par n8n**) → Paramètres → Garde campagne → (refus : réponse) → Lire registre → Lire tarifs (lecture seule) → Préparer → (plafond atteint : réponse) → Entrée du conducteur → Conducteur visé → Mesurer → Inscrire registre → Répondre.

- **B1 (SEC-NE-19)** : `settings` du workflow : `saveDataSuccessExecution: none`, `saveDataErrorExecution: none`, `saveManualExecutions: false`. Après l'import, Kris vérifie ces trois réglages (fiche 05, étape 9) : n8n ne conserve alors ni en-têtes (donc pas le jeton), ni messages, ni sessions.
- **Paramètres (Kris, séance 2)** : `conducteur_id`, `table_registre_id`, `enveloppes_usd` (D-082, initiales : DEVOS 10, QUALYS 15, BENCH 15, KRIS 10), `campagne_enveloppe` (INT-01 → DEVOS, EVAL-01 → QUALYS, DIALOGUE-KRIS → KRIS), `campagnes_ouvertes` (vide = tout refusé), fenêtre de requête 5 USD, `bornes_jetons` (entrée 40 000, sortie 4 000), `tarif_embedding_usd_par_million` (à renseigner). Le forfait par appel modèle et le plafond par campagne n'existent plus.
- **Garde** (ne lève pas d'erreur, répond `{ok:false, refus}`) : corps à champs fermés (dont `enveloppe`, obligatoire et égale à celle de la campagne) ; campagne ouverte, rattachée à une enveloppe dotée d'un plafond positif ; `go_ref` `GO_CAMP_…` ; profil `eteint`, `demo`, `demo_selection` ; conducteur gelé interdit.
- **Plafond par enveloppe, côté registre** : cumul des lignes `tour` de l'enveloppe, **toutes campagnes confondues** ; au plafond, refus `plafond_enveloppe_atteint` sans appel. Fenêtre de la garde budgétaire du conducteur : `min(5, reste)`.
- **Tarifs** : toute la table `supervision.ia_tarifs` est lue (une ligne par modèle, la plus récente) ; la ligne `gpt-6.2-sol` est obligatoire (sinon `tarif_illisible`, aucun appel). Les autres lignes servent à chiffrer les modèles rendus par l'API et les compétences.
- **Table du registre** (à créer par Kris, vide) : `evenement`, `campagne`, `enveloppe`, `go_ref`, `session_id`, `tour_id`, `cout_usd`, `cout_mesure_usd`, `cout_calcule_usd`, `cout_estime_usd`, `cout_inconnu_n`, `statut`, `horodatage`. Aucun texte, aucune session.
- **Coût en quatre catégories (D-082)**, sans forfait : **mesuré** (jetons rendus par le fournisseur à l'étape du conducteur × tarif de la table) ; **calculé** (jetons rendus par une compétence, y compris `haiku_in`/`haiku_out`, ou embedding × tarif d'installation) ; **estimé** (bornes de jetons × tarif : étape non mesurée, compétence sans jetons rendus, tour en erreur, au tarif le plus cher de la table quand le modèle est inconnu) ; **inconnu** (aucune base de calcul : modèle d'étape absent de la table, embedding sans tarif). Le total compte mesuré + calculé + estimé ; l'inconnu est compté à part (`inconnu_n`) et arrête la campagne côté script (B3).
- **Bornes de jetons (par étape)** : sortie = `max_output_tokens: 4000` imposé par la garde du conducteur ; entrée = taille estimée rendue par le conducteur (`garde_budget_resultat.entree_estimee_jetons`) si elle l'est, sinon **40 000, borne DEVOS, à confirmer par Kris**. Un tour en erreur compte 2 étapes (refus de garde) ou 3 (autre erreur) aux bornes : jamais zéro.
- **Sorties par tour** (réponse du webhook) : texte, `traces_v04`, `journal_plan` (journal du plan), `aiguillage`, `besoins` (capacité, justification), `contexte_requis`, `refuses`, `complement`, `bloquants`, `controle_conducteur`, `lecture`, `memoire`, `chiffres_utilises`, `competences` (avec paramètres d'appel), `type_tour`, `latence_ms`, `cout`, `session_apres` (fusion T3), `delta`, `journal` (appels bruts), `anomalies`.
- **Limites** : un seul tour à la fois par campagne ; le cumul est lu avant l'appel (deux requêtes parallèles pourraient dépasser le plafond d'un tour : d'où le verrou, §3).

## 3. Scripts

- `campagne.ps1` : une passe par profil du fichier ; **arrêts** (code 2) : refus du webhook (dont `plafond_enveloppe_atteint`), `acces_refuse`, version ou drapeaux inattendus, deux erreurs consécutives, enveloppe du fichier, **`cout_non_mesure` (B3)** sur un tour abouti dont le coût est absent ou dont `inconnu_n` > 0. **Interruption de conversation, campagne poursuivie** : `garde_indirect_non_tarife` et `garde_embedding_non_tarife` (C2). `-SimulationSeule` (aucun jeton lu, aucun réseau). Scénarios à prérequis ignorés ; **`-InclurePrerequis` est refusé**, même en simulation, tant que la liaison au profil de test (étape 14 de la fiche 05) n'existe pas.
- **N2** : un fichier de verrou par campagne (`FileShare.None`) dans `C:\NILS\campagnes\<campagne>\` : une seconde exécution de la même campagne est refusée. **N3** : identifiants de passe et de scénario limités à `A-Z a-z 0-9 _ -` (40 au plus), enveloppe `ENV-…` obligatoire, vérifiés à la lecture du fichier de campagne.
- **Fichier de tour** (E4) : `{ client : message, passe, scénario, rang, profil, type de tour, latence client, … ; reponse : réponse brute du webhook, conservée telle quelle }`, y compris pour un tour en erreur ou en transport.
- **Synthèse** : coût total, par catégorie et par conversation ; latence p50, p90, p95, max, sur les tours **aboutis**, par type de tour (sans compétence, une, plusieurs, complément) pour le client et pour l'appelant (`latence_ms.appelant`, meilleure mesure de la réponse complète). Conditions de mesure : `chaine: ['banc']`, `c5_ombre: true`, `budget.ms` 25 000 (D-078).
- `dialoguer.ps1` (réservé à Kris) : mêmes verrou, enveloppe, B3, interruptions ; commandes `/profil`, `/nouvelle`, `/cout`, `/fin`.
- Jeton : fichier hors dépôt, jamais affiché ni journalisé, en-tête seulement ; aucune redirection suivie ; URL https obligatoire (http de boucle locale seulement en `-ModeTest`). Les sorties contiennent des textes de conversations synthétiques : à ne pas copier dans le dépôt.

## 4. Appel modèle indirect d'une compétence (lecture du nœud « Garde budget (rédaction) »)

**L'appelant ne peut pas fournir le tarif d'un modèle indirect pour que la garde du conducteur le chiffre.**

- `garde_budget` ne porte qu'un tarif d'embedding : pour un embedding (`embedding_paye === true` ou `modele` contenant « embedding »), la garde chiffre `jetons.entree × tarif` (paramètre d'installation). **Sans tarif, la garde arrête le tour** (code `garde_embedding_non_tarife`, traité comme une interruption de conversation : C2).
- Lignes 50 à 51 de la garde : tout résultat de compétence avec `appels_llm > 0`, ou un `modele` non-embedding, arrête le tour **sans lire de tarif** (`garde_indirect_non_tarife`, compétence nommée). La complétude de la table des tarifs ne lève donc pas ce refus (D-082). Selon ENG-07 (D-083), aucune compétence de l'Alpha branchée en recette ne déclare d'appel modèle : le refus est latent et **ENG-07 n'est pas développé** ; à observer en CAMP-INT-01.
- **Coût d'un tour interrompu** : estimé (2 étapes aux bornes), jamais zéro, jamais un forfait ; les tours interrompus sont listés dans `synthese.json` (`erreurs`). **`engine/` n'est pas modifié.**
- **Sortie bornée** : la borne de sortie de l'estimation est le `max_output_tokens` de 4 000 du conducteur ; la borne d'entrée de 40 000 est une **borne DEVOS, à confirmer par Kris**.

## 5. Écarts et inconnus

1. Noms de champs de sortie du conducteur (`besoins`, plan du journal, `chiffres_utilises`, `passages_utilises`) : lus de façon défensive à plusieurs emplacements (`journal.plan`, `traces.besoins`, `traces.v04.aiguillage`) ; si le conducteur les place ailleurs, ces champs sortent `null` ou vides, sans arrêt. Le journal brut complet est conservé dans `journal`.
2. **E1 (hors de ce cycle)** : les chiffres citables avec valeur, unité et source ne sont pas exposés par le conducteur (mission ENG-08). **CAMP-EVAL-01 reste non évaluable en l'état** (M8).
3. **CAMP-EVAL-01** : 38 des 50 cas CONT portent un prérequis, d'après les **clés** du cas (carnet, mémoire E1, identité par tour, appel imposé, résultat de compétence imposé, session neuve, historique initial, données de jeu) ; **12 cas sont jouables sans profil (31 tours par passe)**. Les 40 scénarios de golfeurs (2 tours chacun) sont un jeu d'**entraînement non noté, à remplacer par SC-01 à SC-40** (QUALYS, après K2-6). Les cinq SC à `calendrier` (QUAL-S2 §3.3) sont à reclasser par QUALYS et ATHÉNA.
4. **Webhook et conservation (B1 corrigé)** : le workflow est livré avec l'enregistrement des exécutions désactivé ; **cela n'est pas vérifié sur l'instance** (réglage à contrôler par Kris après l'import, SEC-NE-19 B1). Les textes de conversations vivent dans les sorties locales (K2-6 : conservation en recette = point à trancher avec la séance 2b).
5. **Estimations** : la fiche et les fichiers donnent des estimations de planification (répétition à blanc, 0,011 à 0,027 USD par tour), calculées sur le nombre de tours : INT-01 210 tours, 2,31 à 5,67 USD ; EVAL-01 558 tours en tout (6,14 à 15,07 USD, C6), 93 tours jouables sans profil (1,02 à 2,51 USD). Le coût réel est mesuré, jamais forfaitaire.
6. `selection_v04` : drapeau de v0.4.1 qualifiée ; le GO de Kris vaut ouverture de la campagne.
7. Non exécuté : import n8n, webhook réel, appel LLM, rapprochement avec le tableau de bord du fournisseur.

# S2-CAMPAGNES : appelant de campagne et scripts (v0.4.1)

- **Mission** : S2-CAMPAGNES (reprise). **Auteur** : DEVOS. **Date** : 30/11/2026. **Cadre** : GO 3, mandat de ZEUS, décisions 1 à 7 de la reprise. **Statut** : livré pour qualification et avis SECURITY, **non qualifié**. Branche `eng/s2-campagnes`.
- **Vérifié [V]** : 82 contrôles hors ligne (Node v22.22.3, PowerShell 5.1, faux webhook sur 127.0.0.1), nœud « Garde budget (rédaction) » lu dans le candidat v0.4.1 `715e4388…` (`eng/q-v041-r2`, `engine/conducteur/V04_1/candidat/workflow_conducteur_v0_4_1_cand.json`). **Non exécuté / inconnu [I]** : import dans n8n, comportement du webhook et du nœud d'authentification, forme exacte de la sortie du conducteur en ligne pour `besoins`, `journal du plan`, `chiffres utilisés` (lus de façon défensive, voir §4), tout appel réel.

## 1. Fichiers

| Fichier | Rôle |
|---|---|
| `preparation/K2/campagnes/workflow_appelant_campagne.json` | **À importer** (nouveau workflow, inactif, `availableInMCP: false`). 14 nœuds, un webhook POST. |
| `noeuds/*.js`, `codes_noeuds_campagne.json`, `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` | Code des 5 nœuds de code et empreintes ; `construire_appelant_campagne.js` les régénère. |
| `CAMP-INT-01.json`, `CAMP-EVAL-01.json`, `CAMP-DIALOGUE-KRIS.json` | Campagnes ; `construire_campagnes.js` les régénère (lit le plan de démonstration et les **messages seuls** de la couche ouverte CONT). |
| `tests_hors_ligne_campagne.js` | 82 contrôles. |
| `outils/campagne.ps1`, `outils/campagne_commun.ps1`, `outils/dialoguer.ps1` | Scripts locaux. |

## 2. Appelant de campagne (workflow n8n)

Une requête = un tour. Webhook (authentification par en-tête : credential `NILS Campagne - jeton`, en-tête `X-NILS-Campagne`, valeur comparée **par n8n**, jamais dans le dépôt) → Paramètres → Garde campagne → (refus : réponse) → Lire registre → Lire tarifs (lecture seule, credential par nom) → Préparer → (plafond atteint : réponse) → Entrée du conducteur → Conducteur visé → Mesurer → Inscrire registre → Répondre.

- **Paramètres (Kris, séance 2)** : `conducteur_id`, `table_registre_id`, plafonds par campagne (10 / 60 / 5), `campagnes_ouvertes` (vide = tout refusé), fenêtre de requête 5 USD, forfait de compétence 0,01 USD, `tarif_embedding_usd_par_million` (à renseigner, décision 4). Le chemin du webhook est à remplacer par un chemin non devinable.
- **Garde** (ne lève pas d'erreur, répond `{ok:false, refus}`) : corps à champs fermés (aucun drapeau libre, identité, `memoire_e1`, `garde_budget`, identifiant de workflow ou de table) ; campagne ouverte et dotée d'un plafond ; `go_ref` `GO_CAMP_…` ; profil de la liste fermée `eteint`, `demo`, `demo_selection` (le webhook traduit en drapeaux : `controle_contexte`, `selection_v04`) ; le conducteur gelé est interdit.
- **Plafond par campagne, côté registre** : cumul des lignes `tour` de la campagne ; au plafond, refus `plafond_campagne_atteint` sans appel. Fenêtre de la garde budgétaire du conducteur : `min(5, reste)` (enveloppe 5, `plafond_passe` = `restant` = fenêtre, dépense 0).
- **Table du registre** (à créer par Kris, vide) : `evenement`, `campagne`, `go_ref`, `session_id`, `tour_id`, `cout_usd`, `cout_competences_estime_usd`, `statut`, `horodatage`. Aucun texte, aucune session.
- **Sorties par tour** (réponse du webhook) : `texte`, `traces_v04`, `journal_plan`, `besoins`, `memoire`, `chiffres_utilises`, `competences`, `latence_ms`, `cout` (conducteur mesuré, embedding, compétences **estimé**, total, jetons), `session_apres` (fusion T3), `delta`, `journal`, `anomalies`.
- **Limites** : un seul tour à la fois par campagne (le cumul est lu avant l'appel : deux requêtes parallèles pourraient dépasser le plafond d'un tour) ; le registre compte le coût estimé ; un tour en erreur est compté au forfait (0,01), jamais à zéro.

## 3. Scripts

- `campagne.ps1` : une passe par profil du fichier ; stoppe sur refus du webhook (dont plafond), version ou drapeaux inattendus de `traces.v04`, deux erreurs consécutives, enveloppe du fichier ; `-SimulationSeule` (aucun jeton lu, aucun réseau) ; estimation avant lancement, refus si l'estimation haute dépasse l'enveloppe de plus de 20 % ; scénarios à prérequis K2-6 ignorés sauf `-InclurePrerequis`. Sorties : `C:\NILS\campagnes\<campagne>\<horodatage>\` (réponse brute par tour, `synthese.json`, `rapport.md`, `journal.log`).
- `dialoguer.ps1` : dialogue libre, commandes `/profil`, `/nouvelle`, `/cout`, `/fin`.
- Jeton : fichier hors dépôt (refusé s'il est dans le dépôt), jamais affiché ni journalisé, erreurs nettoyées ; en-tête seulement ; aucune redirection suivie ; URL https obligatoire (http de boucle locale seulement en `-ModeTest`) ; aucun paramètre d'URL. Aucune variable d'environnement lue pour un secret.
- Les sorties contiennent des textes de conversations synthétiques : à ne pas copier dans le dépôt.

## 4. Point 6 : appel modèle indirect d'une compétence (lecture du nœud « Garde budget (rédaction) »)

**Réponse : non, l'appelant ne peut pas fournir le tarif d'un modèle indirect pour que la garde le chiffre.**

- Le champ `garde_budget` ne porte qu'un tarif d'embedding : `g.tarif_embedding_usd_par_million` (lignes 45 à 49 du code du nœud). Pour un résultat de compétence (`Appels (initial)` ou `Appels (complément)`) qui est un embedding (`embedding_paye === true` ou `modele` contenant « embedding »), la garde chiffre `jetons.entree × tarif` : **c'est ce que fournit le paramètre d'installation (décision 4)**.
- **Ligne 50 à 51** : `} else if (Number(r.appels_llm || 0) > 0 || (r.modele && !emb)) { stop('appel de modèle indirect non tarifé (' + compétence + ') : coût inconnu'); }`. **Condition** : tout résultat de compétence avec `appels_llm > 0`, ou un `modele` non vide qui n'est pas un embedding, arrête le tour **sans condition de tarif** (le commentaire de la ligne 36 le dit : « aucun tarif ni usage mesuré en recette = inconnu »). Aucun champ de `garde_budget` n'est lu pour ce cas. Le même code figure dans « Garde budget (reprise) ».
- Conséquence : un tour dont une compétence appelle un modèle (hors embedding) est refusé par le conducteur avant la rédaction (erreur `GARDE_BUDGET`). L'appelant le consigne `garde_indirect_non_tarife` (compétence nommée), compte un forfait d'erreur de 0,01 USD, **interrompt la conversation** et **poursuit la campagne** ; les mesures de ces tours restent donc absentes. Le forfait de 0,01 USD par appel modèle de compétence (décision 3) ne s'applique qu'aux appels vus **sans** refus (tour abouti avec `appels_llm` signalé, par exemple si la compétence est déclarée après la garde ou si la garde change).
- **`engine/` n'est pas modifié.** À écrire par ZEUS (mission ENG suivante) : un contrat qui permette à `garde_budget` de porter un tarif ou un forfait par compétence modèle (par exemple `tarif_indirect_forfait_usd`) et lève l'arrêt aux lignes 50 à 51 lorsqu'il est présent et valide. Tant que ce contrat n'existe pas, les campagnes qui déclenchent de telles compétences (selon l'inventaire des compétences en ligne [I]) auront des conversations interrompues, comptées et listées dans `synthese.json` (`erreurs`).

## 5. Écarts et inconnus

1. Noms de champs de sortie du conducteur (`besoins`, `journal du plan`, `chiffres utilisés`, `passages_utilises`) : lus à partir de `traces.v04.aiguillage` (`contexte_requis`), `traces.plan`, `reponse_fanzone.chiffres_utilises` ; si le conducteur les place ailleurs, ces champs sortent `null` ou vides, sans arrêt. Le journal brut complet est conservé dans `journal` de chaque sortie.
2. Les 33 cas CONT marqués « prérequis K2-6 » le sont par règle : fixtures (`carnet`, `memoire_e1`, `identite`, `session_id`) ou **messages qui parlent des données de jeu** (expression régulière, heuristique) ; QUALYS peut corriger les marques dans `CAMP-EVAL-01.json` sans toucher aux messages. Les 40 scénarios de golfeurs (`EVAL-GOLF-01` à `40`, 5 par profil `SYNTH-G01` à `G08`) sont de mon écriture, sans attendu ; la correspondance avec la grille SC-01 à SC-40 reste à établir par QUALYS.
3. Les cas CONT jouables en 2a (17) ne sont pas dans CAMP-INT-01 ; ils ne se jouent qu'avec `CAMP-EVAL-01` (profil `demo_selection`) : ZEUS peut décider de les lancer en 2a avec une enveloppe propre.
4. Le webhook de la recette ne conserve pas les textes ; les textes de conversations vivent dans les sorties locales (K2-6 : conservation en recette = point à trancher avec la séance 2b).
5. `selection_v04` : le drapeau est celui de v0.4.1 (qualifiée) ; `demo_selection` n'a pas besoin de confirmation distincte dans ce webhook (le GO de Kris vaut ouverture de la campagne).
6. Non exécuté : import n8n, webhook réel, appel LLM.

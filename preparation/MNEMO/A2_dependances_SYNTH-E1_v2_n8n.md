# A2-DEP v2 : n8n recette, périmètre NILS ENGINE (Q-3, mission ECH-DEP2-N)

- **03/12/2026. Auteur** HÉPHAÏSTOS. **Mandant** ZEUS (D-323). **Lecture seule** : aucune modification, activation, publication ni exécution.
- **Accès** : `outils\n8n_acces.ps1 -Agent HEPHAISTOS` ; 1 `lister`, 5 `lire`, 5 `executions` (identifiant, statut, dates, mode). Aucune opération `execution`, aucun refus.
- **Notation** : [V] vu ce jour ; [D] déclaré par une pièce ; [I] inféré ; [?] inconnu.
- Complète `A2_dependances_SYNTH-E1.md` (Q-3).

## Verdict

**Dans les 5 workflows NILS ENGINE : aucun usage actif des 7 sessions.** Tous sont inactifs, aucun ne contient de nœud de planification, aucun n'appelle `nils_tour_reserver` ni `nils_tour_tenter` [V].

**Q-3 n'est pas levée pour l'instance** : les workflows hors périmètre, dont les sous-workflows appelés par les conducteurs, n'ont pas été vus.

## 1. Workflows examinés [V]

| Identifiant | Nom (après « NILS ENGINE — ») | Actif | Déclencheur | Dernière exécution listée (UTC) |
|---|---|---|---|---|
| `4U4zWJNCNq1GNvk3` | Appelant de campagne candidat v0.4.1 | non | webhook (fermé car inactif) | 03/12 08:55, succès, `webhook` |
| `7DOJzipKe6FNqAPJ` | Conducteur emplacement stable | non | appel par un workflow | 03/12 08:55, succès, `integrated` (seule listée) |
| `tldnCqO3wxXzB1Nx` | Conducteur v0.4.2 | non | appel par un workflow | 02/12 23:24, succès, `integrated` |
| `YyaAmB39959DcXtH` | Conducteur v0.4.2-r | non | appel par un workflow | 03/12 07:25, succès, `integrated` |
| `fgMUFyq8iDMgbmjS` | Conducteur v0.4.1 | non | appel par un workflow | 02/12 21:33, succès, `integrated` |

Les listes d'exécutions sont limitées à 20 lignes. **Les sessions employées par ces exécutions ne sont pas connues** (données non lues, par mandat).

## 2. Constats [V, état courant seulement]

- **Noms des 7 sessions** : aucun n'apparaît dans les 5 définitions. Seul le préfixe générique `s-e1-` figure dans les 4 conducteurs (garde de périmètre).
- **Appelant** : il n'envoie pas `memoire_e1`. La liste fermée des champs reçus ne l'admet pas, l'entrée qu'il construit porte `jeton: null`, et aucun profil « memoire » n'y figure. Canal livré fermé dans l'état lu (`campagnes_ouvertes` vide, `ouvert_jusqu_au` nul). Il vise `tldnCqO3wxXzB1Nx`. Son format de `session_id` n'interdit pas à lui seul un nom `s-e1-*` ; sans `memoire_e1` ni jeton, la garde des conducteurs n'active pas la mémoire [I].
- **Conducteurs** : la mémoire n'est demandée que si l'appelant fournit `memoire_e1 = true`, une session `s-e1-*`, un tour et un jeton. Aucun appel de réservation de tour ; `nils_tour_valider` n'est cité qu'en commentaire (« le conducteur n'écrit rien »). Leurs deux requêtes PostgreSQL directes commencent par `set transaction read only`.
- **Sous-workflow appelé** : les 4 conducteurs appellent `QsgMYbHgIoSNeYG2` (« Appels » [D `LISEZMOI_CONDUCTEUR_v0_4_0_cand.md`]), par où passe la lecture mémoire. Hors de la liste du périmètre : **non lu**.
- **Credentials, par leur nom seul** : « NILS EOS Recette - n8n », « NILS FanZone Recette - n8n », « OpenAI NILS recette », « NILS Campagne - jeton ». Aucune mention textuelle de `service_role` ni de `nils_conducteur_lecture` dans les définitions ; **le rôle de base derrière ces credentials n'est pas vérifié**.

## 3. Non vérifié, à demander à Kris

| N° | Objet [?] | Question |
|---|---|---|
| K-1 | Workflows hors NILS ENGINE, actifs, planifiés ou à webhook | « L'un d'eux appelle-t-il un conducteur ou une brique mémoire avec `memoire_e1` et une session `s-e1-*`, ou appelle-t-il `nils_tour_reserver` / `nils_tour_tenter` sur l'une des 7 sessions ? » |
| K-2 | `QsgMYbHgIoSNeYG2` et le workflow mémoire qu'il appelle | « Sont-ils actifs ou appelés par autre chose que les conducteurs ci-dessus ? Contiennent-ils un déclencheur planifié ou webhook, un nom de session `s-e1-*` ou une réservation de tour ? » |
| K-3 | Credentials PostgreSQL ou Supabase de l'instance | « Lequel se connecte sous `nils_conducteur_lecture`, `postgres` ou avec la clé `service_role`, et quels workflows actifs l'emploient ? » (réponse par noms, sans valeur) |
| K-4 | Ancien conducteur `crSYXfMwpLb9zhEN` (cité par le dépôt et refusé par la garde de l'appelant) | « Existe-t-il encore, et est-il actif ou appelé ? » |

## 4. Limites

- État au moment de la lecture : une activation ultérieure, ou une version antérieure d'un workflow, n'est pas couverte. Une autre mission peut intervenir sur la recette.
- Inactif ne veut pas dire inappelable : l'effet d'un appel par un workflow hors périmètre sur ces conducteurs n'a pas été examiné.
- Recherche textuelle (`memoire_e1`, `s-e1`, `nils_tour_*`, `carnet_lire_pour_tour`, `nils_orch_etat`, `service_role`, `nils_conducteur_lecture`) et lecture ciblée de nœuds ; un nom composé dynamiquement échapperait. L'appelant a été lu en entier, les conducteurs par extraits.
- Registre de campagne (table de données), contenu des exécutions, credentials, variables : non lus.

# C5 — Compatibilité de la portée `_compte` (fiche_id NULL, résolution serveur) avec Mnémo (28/11/2026)

Destinataires : CORE, SECURITY. Relu : `C5_etude_plusieurs_operations_par_tour_et_compte_v1.md`, `C5_reponse_CORE_aux_7_questions_c5-v1.md`, le code déposé (moteur v0.2.3 `06ec31b7…`, pilote v2.4.1, vérificateur v2.4) et le SQL R2 v3.3 v3. **Le pilote v2.4.1 et le moteur ne sont pas modifiés. Aucun SQL écrit.**

## 1. Conclusion

**La direction privilégiée est compatible avec Mnémo sans changement du moteur ni du pilote**, à six conditions (§4). Elle correspond déjà à la convention que Mnémo applique à la lecture. Deux points demandent un arbitrage de CORE avant tout SQL : la façon de nommer la portée côté fonctions (§3) et ce que les tours `_compte` stockent réellement aujourd'hui (§2, point D).

## 2. Ce que le code de Mnémo suppose déjà

| # | Constat | Source | Conséquence |
|---|---|---|---|
| A | `mnemo_v_tours` expose `coalesce(t.fiche_id,'_compte') as fiche_id` : un tour sans fiche est lu sous `_compte` | `00_APPLICATION_CONSOLIDEE_ATOMIQUE.sql` l.51–53 | la résolution NULL → `_compte` **existe côté lecture** ; « fiche_id NULL dans les tours » n'oblige à rien changer pour Mnémo |
| B | le moteur définit `COMPTE = "_compte"` et refuse une fiche vide (« utiliser `_compte` ») | `mnemo_v0_2_3_candidat.py` l.14, l.191 | Mnémo transmet toujours `_compte` comme **marqueur explicite** de portée, jamais une chaîne vide |
| C | le pilote n'accepte que `_compte` ou un UUID canonique ; l'empreinte de fenêtre intègre `compte/fiche/session` lus dans la vue | pilote l.73, l.92, l.291–310 | l'empreinte est **identique** que la base stocke NULL ou `'_compte'` (la vue coalesce) ; aucune empreinte à recalculer |
| D | `nils_ordre_ligne_verifier` exige `t.fiche_id is not null` et `= p_fiche` ; `nils_ordre_ligne_oubli` lit `fiche_id = p_fiche` ; `nils_ordre_appliquer` refuse un tour sans fiche | SQL v3 l.102 et l.136 ; étude C5 §7 | **aujourd'hui, une ligne `_compte` n'a ni ordre durable, ni oubli, ni frontière**. Le carnet `_compte` est consolidé par `carnet_consolider` mais ses lignes ne bénéficient pas des garanties des fiches |
| E | un carnet par `(membre, fiche)`, frontière d'oubli et curseur par carnet | `carnet_joueur` (PK membre, fiche) | **aucune absorption** : la frontière d'oubli de `_compte` ne s'applique qu'aux lignes `_compte` |

Point D à confirmer par CORE (lecture seule) : `select fiche_id is null, fiche_id = '_compte', count(*) from nils_orch_tours group by 1,2` — savoir si des tours `_compte` existent avec NULL, avec la chaîne `_compte`, ou les deux (le jeu R2 consolide un carnet `A/_compte`). Cela fixe si la normalisation est un choix ou un rattrapage.

## 3. La résolution serveur « explicite » : un seul point de friction

L'étude écrit : *« `_compte` n'est écrit que par la fonction serveur, jamais accepté en entrée »*. Or le contrat actuel de Mnémo passe `p_fiche = '_compte'` à `carnet_consolider` (10 arguments), `carnet_oublier_ligne` (9) et `nils_ordre_ligne_*`. Lu à la lettre, « jamais accepté en entrée » obligerait à ajouter un paramètre de portée, donc à **changer les signatures et le moteur**.

Deux lectures compatibles avec « aucune modification du moteur » :

- **Lecture A (recommandée)** : `_compte` reste accepté en entrée **uniquement comme marqueur de portée**, et la fonction serveur le **recoupe** avec le tour. Règle : `p_fiche = '_compte'` ⇔ `tour.fiche_id IS NULL` (ou égal à `_compte` si CORE normalise) ; `p_fiche` ≠ `_compte` ⇔ `tour.fiche_id = p_fiche`. Toute autre combinaison est refusée (`portee_incoherente`). Aucune déduction à partir d'une fiche vide : la vue et le moteur refusent déjà la chaîne vide. Signatures inchangées.
- **Lecture B** : paramètre `p_portee` ou composant distinct `compte` : signatures à 11 et 10 arguments, nouveau moteur v0.2.4, nouvelles empreintes, nouveau banc. À réserver à un jalon distinct si SECURITY l'exige.

## 4. Conditions de compatibilité (à écrire dans le contrat de CORE)

1. **Recoupement portée / tour** (lecture A) dans `nils_ordre_ligne_verifier`, `nils_ordre_ligne_appliquer` (qui ne contrôle aujourd'hui pas la fiche du tour, seulement le compte) et `nils_ordre_ligne_oubli`, `nils_ordre_appliquer`.
2. **Interdiction d'une fiche réelle nommée `_compte`** : contrainte de base et test, car la vue ne distingue pas NULL de `'_compte'`.
3. **Liste blanche des objets du composant `_compte`** : aucun contenu sportif ; les informations sportives restent dans les fiches (le carnet `_compte` ne contient que la mémoire propre au compte).
4. **Mêmes garanties** pour `_compte` que pour une fiche : ordre strict par objet, idempotence, correction, frontière d'oubli par carnet, rejet de l'`obsolete`. Les constantes d'ordre internes des lignes (`(tour,0)` oubli, `(tour,1)` fait) restent locales à l'objet `ligne:<empreinte>` : pas de collision avec les engagements (réponse CORE n°2).
5. **Engagements de compte** : `objectif_declarer(4)` exige la fiche : un objectif de portée compte (« passer sous 10 d'index ») se déclare avec `p_fiche = '_compte'` ; le garde C-8 (2c) doit porter la même règle que le point 1. Le chemin d'écriture reste celui du conducteur de jour ; Mnémo ne décide rien.
6. **Isolation vérifiée par le banc** (E1-13 inchangé hors des fonctions modifiées) : un oubli sur `A/_compte` n'affecte ni `A/F1`, ni `B/_compte` ; un même texte (même empreinte) dans `A/_compte` et `A/F1` donne deux objets d'ordre indépendants.

## 5. Impact sur MEMORY

| Élément | Impact | Action |
|---|---|---|
| Moteur Mnémo `06ec31b7…`, D0-v1 | aucun | aucune |
| Pilote v2.4.1 `9ee0ec9d…` | aucun : accepte déjà `_compte`, fenêtres inchangées, empreinte stable | aucune |
| Scénario E2a | `A/_compte` n'a que `tour_present` et `aucune_attente` : **aucun oubli sur `_compte`** n'est joué tant que l'ordre durable n'existe pas | ajouter des cas oubli/correction `_compte` après arbitrage et installation (cas `E2a-C` à écrire alors) |
| Scénarios engagements `ENG-1..4` | restent sur fiche ; ajouter ENG-C (déclaration, oubli, rejeu antérieur, reprise qualifiée sur `_compte`) quand CORE aura figé le point D et la lecture A/B | à écrire après réponse |
| Banc | ajouter : refus de `portee_incoherente` (4 combinaisons), fiche nommée `_compte` refusée, indépendance `_compte` / fiche pour une même empreinte | après SQL ratifié |
| Fixtures SYNTH-E2 `_compte` (rangs 12–13 de C5) | **ne pas les figer** avant la décision sur NULL / `'_compte'` (réserve déjà posée par CORE) | attendre |

## 6. Questions pour CORE et SECURITY

1. **CORE** : lecture A (marqueur recoupé) ou B (paramètre de portée) ? Je recommande A pour ne pas rouvrir le moteur.
2. **CORE** : état réel des tours sans fiche (point D) : NULL, `'_compte'`, ou les deux ?
3. **CORE** : le garde C-8 d'`objectif_declarer` appliquera-t-il le même recoupement ?
4. **SECURITY** : E1-13 sur les fonctions d'ordre modifiées ; la contrainte « aucune fiche nommée `_compte` » ; la liste blanche des objets.
5. **JEV** : l'empreinte des fixtures rangs 8 et 9 est-elle calculée par clause (option B de l'étude) ? Sans cela, les cas « 10 puis 12 » restent ambigus, indépendamment de la portée compte.

# C5 — Contrat architectural de portée « compte » (`_compte`) — v1, soumis à SECURITY (CORE, 28/11/2026)
Statut : **PROPOSITION, aucune implémentation.** Lecture seule, aucun SQL de migration, moteur et pilote Mnémo inchangés.
Légende : **[FAIT]** · **[HYPOTHÈSE]** · **[RECO]** · **[À VALIDER]**.

## 0. Principe d'architecte (donné par NILS ENGINE) et verdict
`_compte` est un **marqueur fonctionnel explicite** de portée, **jamais une preuve d'autorisation**. L'autorisation vient uniquement de la chaîne serveur : identité authentifiée → conducteur → ligne `nils_orch_tours` (membre, session, fiche) → vérification par la fonction.
**Verdict C5 : PRÊT POUR VALIDATION** (du *contrat*, pas de l'implémentation) : aucune implémentation tant que SECURITY n'a pas ratifié ; les points §9 restent à décider. Non CLOS.
Démonstration demandée : une solution **côté serveur, sans toucher au moteur Mnémo** existe (§6) → pas de modification du moteur proposée.

## 1. État réel des tours sans fiche (EOS Recette, 28/11)
**[FAIT]** Tours à `fiche_id` NULL : 9000009, 9000010, 9100012. Tours à `fiche_id = '_compte'` (chaîne) : 44, 76, 9100013. Les deux formes coexistent.
**[FAIT]** `nils_ordre_registre` / `nils_ordre_evenements` : 4 registres et événements en `fiche_id = '_compte'` (SYNTH-CORE-MEM-A, SYNTH-CORE-MEM-C, SYNTH-MEM-R2-A, SYNTH-MEM-R2G-A, objet `carnet`, composant `mnemo`, derniers tours 9000003 / 9000010 / 44 / 76). Aucune ligne de registre avec fiche NULL.
**[FAIT]** La vue `mnemo_v_tours` n'a **aucun** `coalesce` : les tours à fiche NULL n'y figurent pas ; seuls les tours `'_compte'` y sont visibles (40 lignes, empreinte inchangée). **Écart avec MEMORY** (« fait A » : NULL lu comme `_compte`) : cela vient d'un fichier SQL source, pas de la base vivante. À corriger dans le dossier MEMORY.
**[FAIT]** Des variantes de casse d'UUID coexistent comme clés distinctes.
**[À VÉRIFIER, ne pas affirmer]** Les tours 9000009/9000010 (fiche NULL) portent des événements d'ordre en `'_compte'`. Ce sont des jeux synthétiques CORE (ids 9xxxxxx) ; je n'ai pas encore démontré par quel chemin la garde `fiche_non_verifiable` les a laissés passer (insertion directe de test ? règle spécifique ?). Question ouverte pour l'essai annulé C5-T3.

## 2. Contrat — définitions
- **Portée** d'une opération mémoire = couple `(membre, portee)` avec `portee ∈ {fiche:<uuid canonique>, compte}`.
- Représentation canonique de la portée « compte » dans toute table d'ordre/carnet : la chaîne `'_compte'`. **Jamais NULL** pour une écriture ordonnée.
- `_compte` est **réservé** : aucune fiche réelle ne peut porter ce identifiant.

## 3. Invariants (I)
- **I1 Rattachement** : tout tour a un membre authentifié ; la portée du tour est fixée **par le serveur** à la création du tour (conducteur), pas par le client ni par le texte du joueur.
- **I2 Marqueur ≠ droit** : `p_fiche='_compte'` n'ouvre aucun droit ; il est accepté seulement si la ligne de tour atteste la portée « compte » **pour ce membre**.
- **I3 Cloisonnement** : un membre ne lit/écrit jamais la portée d'un autre membre ; une fiche n'est jamais lisible/écrivable depuis la portée « compte » (et inversement) sans opération explicite et ordonnée.
- **I4 Pas de collision** : `'_compte'` ne peut pas être un identifiant de fiche (contrainte CHECK sur le référentiel des fiches et sur `fiche_id` des tours de portée fiche) ; UUID normalisés en minuscules.
- **I5 Mêmes garanties** que la mémoire de fiche : ordre durable (tour, op_idx), idempotence, correction, oubli, frontières d'oubli.
- **I6 Pas d'absorption sportive** : la portée « compte » n'accepte que la liste blanche d'objets du composant `_compte` (préférences, ton, objectifs de compte ; **pas** scores, tours, index, données de fiche).
- **I7 Un seul vocabulaire** : NULL et `'_compte'` ne coexistent pas pour la même sémantique ; NULL = « portée inconnue » = refus d'écriture ordonnée.
- **I8 Jamais de recréation silencieuse** d'une information oubliée, y compris par changement de portée.

## 4. Cas autorisés
- A1 écriture de portée compte avec tour attestant `compte` pour le membre (via `nils_ordre_appliquer*`).
- A2 lecture du carnet de compte par son membre, via la vue/fonction habituelle.
- A3 oubli ciblé dans la portée compte (qualification `demande_oubli` sur le même tour, mêmes règles que la fiche).
- A4 `objectif_declarer` en portée compte **avec** garde C-8 (§7).
- A5 reprise après correction dans un tour strictement postérieur à l'oubli.

## 5. Cas interdits
- X1 `p_fiche='_compte'` avec un tour de portée fiche (`portee_incoherente`) ; X2 `p_fiche=<uuid>` avec un tour de portée compte (idem).
- X3 écriture ordonnée avec fiche NULL (`fiche_non_verifiable`, déjà vrai pour `nils_ordre_appliquer`).
- X4 membre A écrivant dans la portée du membre B, ou tour d'un autre membre/session.
- X5 création d'une fiche nommée `_compte` ; fiche de casse différente de la forme canonique.
- X6 objet hors liste blanche en portée compte ; donnée sportive en portée compte.
- X7 changement de portée **à l'intérieur d'un tour** (un tour = une portée) ; la bascule se fait par un nouveau tour.
- X8 `objectif_declarer` sans tour/ordre/qualification valides (état actuel : **non gardé**, §7).
- X9 usage de `_compte` comme argument d'autorisation (jamais lu comme « super-portée »).

## 6. Solution serveur compatible (sans moteur Mnémo)
Lecture A (celle de MEMORY, retenue comme base d'étude) : `_compte` accepté **comme marqueur**, recoupé avec la ligne de tour : `p_fiche='_compte'` ⇔ `tour.portee='compte'` (aujourd'hui : `tour.fiche_id` NULL ou `'_compte'`) ; sinon `portee_incoherente`. Le moteur Mnémo continue d'envoyer `'_compte'` comme aujourd'hui.
**[RECO CORE]** Rendre la portée explicite côté serveur plutôt que d'interpréter NULL : une colonne/expression `portee` dérivée du tour (ou normalisation NULL→`'_compte'` à la création du tour par le conducteur) plutôt qu'un coalesce dans les vues. Choix de mécanisme (colonne vs normalisation vs fonction `nils_tour_portee(tour_id)`) : **[À VALIDER SECURITY]**.
Lecture B (nouveau paramètre `p_portee`, moteur v0.2.4) : **non retenue** tant que A est démontrable ; elle change signatures et moteur.
Fonctions concernées par le recoupement : `nils_ordre_appliquer`, `nils_ordre_ligne_appliquer`, `nils_ordre_ligne_oubli`, `nils_ordre_ligne_verifier`, `carnet_consolider`, `carnet_oublier*`, `objectif_declarer`. **Aucune signature modifiée** ; corps et contraintes seulement, sur GO distinct.

## 7. `objectif_declarer(text,text,text,jsonb)` — gardes (C-8)
**[FAIT]** Aucune garde de tour/ordre/qualification/appartenance ; contrôle uniquement d'arguments non vides ; accepte `'_compte'`. **[RECO]** Garde uniforme : membre = membre du tour, session, statut du tour, portée recoupée (§6), enregistrement dans le registre d'ordre (objet `objectif:<cle>`), refus pour comptes supprimés. Règle identique en portée fiche et compte. À traiter avec C-8 (ACL actuelle : exécutable par `service_role` seulement ; 2a ne change pas cela).

## 8. Compatibilité ordre / oubli / frontières ; changement de fiche en conversation
- Ordre : clé `(tour, op_idx)` inchangée ; la portée entre dans la clé d'objet du registre (`fiche_id='_compte'`), déjà le cas pour 4 registres.
- Oubli : frontières d'oubli par `(membre, portée, objet)` ; `nils_ordre_ligne_oubli` exige déjà `tour.fiche_id = p_fiche` : en portée compte, à adapter par le recoupement §6 (sans quoi NULL ≠ `'_compte'`).
- Changement de fiche ou de portée en cours de conversation : nouveau tour, nouvelle portée ; les opérations d'un tour restent dans sa portée (X7). L'ordre entre portées différentes n'est pas défini et n'est pas nécessaire (portées étanches, I3).
- Plusieurs opérations par tour : voir `C5_etude_plusieurs_operations_par_tour_et_compte_v1.md` (empreinte par clause ; options A–E ; JEV à trancher).

## 9. Décisions à valider / questions ouvertes
1. SECURITY : mécanisme de portée (colonne / normalisation à la création du tour / fonction). 2. SECURITY : liste blanche d'objets du composant `_compte`. 3. CORE : migration des 3 tours à fiche NULL (9000009, 9000010, 9100012) — hors contrat, procédure distincte, **sans réécriture de l'historique**. 4. JEV : définition de l'empreinte par clause. 5. MEMORY : confirmer que le moteur n'envoie jamais NULL. 6. Casse UUID : normalisation à la création. 7. Impact vues : aucun sur `mnemo_v_tours` tant que NULL n'est plus produit pour une portée compte ; sinon à adapter (sans coalesce implicite).

## 10. Impact sur fonctions, vues, signatures, contrats
Signatures : **aucune**. Vues : `mnemo_v_tours` inchangée si la portée compte est toujours matérialisée `'_compte'`. Contrat d'identifiant canonique de fiche : **inchangé** (la portée compte n'est pas une fiche). Contrats E1-13 : hachages de référence inchangés tant qu'aucune application n'a lieu ; toute application future s'insère après 2a→2b→2d→1 bis, sur GO distinct.

## 11. Banc de tests proposé
Voir `C5_C4_MATRICE_TESTS_securite_non_regression_28-11.md` (séries C5-S et C5-R).

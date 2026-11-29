# CONTRAT C5 UNIFIÉ — révision v1.2 : amendements SECURITY A-1 à A-7, cycle de création `_compte`, cloisonnement, banc permanent (CORE, 28/11/2026)

Ce texte **met à jour** `C5_CONTRAT_PORTEE_COMPTE_v1_28-11.md` et l'addendum v1.1 ; ce n'est pas un nouveau contrat complet. Les huit arbitrages (portée stricte, vue inchangée, événements historiques conservés, fonction gardée nouvelle, consolidation, `op_idx`/`rang_op`, conflits, frontière) sont **ratifiés par SECURITY avec sept amendements** (verdict consolidé §4). Rien n'est appliqué.
**Tout ce qui est marqué « à confirmer par C5-T3 » est une lecture du corps de fonction, pas un fait établi par l'essai.**

## 1. Corrections de mes documents précédents (consignées, non masquées)
| # | Document | Correction |
|---|---|---|
| 1 | Plan v1, ligne L4 (« dont verrou du nom `_compte` réservé ») et §6 « Reste à ajouter : verrou du nom réservé (lot 2d) » | **Erreur de CORE** : les fichiers 2d déposés (SQL, tests, retour arrière) ne contiennent **aucune** réservation de nom ; ma phrase les décrivait à tort. Le lot 2d ratifié est la clé étrangère RESTRICT seule ; l'empreinte `contraintes` attendue `379d73d7…` (calculée hors protocole, indicative, non établie par un essai) est celle de la clé étrangère seule. La réservation du préfixe `_` devient le **lot 2e** distinct (§4.2, amendement A-2) |
| 2 | Addendum v1.1 §3.3 C3 (« contrainte CHECK … lot 2d-bis ») | Le « 2d-bis » est la neutralisation des réinitialisations (SECURITY). La CHECK de réservation passe en **lot 2e**, empreinte propre |
| 3 | Addendum v1.1 §3.4 (tests S16 à S23) | Collision de numéros avec **S16 à S21 de SECURITY** : mes tests d'inscription sont **renumérotés I1 à I8** (§5) |
| 4 | Addendum v1.1 §3.3 C5 (« JEV qualifie mais n'inscrit pas ») | Maintenu ; précisé : qui inscrit = le conducteur de jour, via la fonction d'inscription seulement |
| 5 | Mon exigence implicite « statut `en_cours` pour tout » | Aligné sur A-4 : **inscription** en `en_cours`, **effets durables** en `termine` et non masqué (§3) |

## 2. Contrat unifié : règles et défauts relevés dans le code actuel
| # | Cas (liste de l'architecte) | Règle du contrat | État du code actuel (lecture du corps ; **à confirmer par C5-T3**) | Test |
|---|---|---|---|---|
| 1 | **Retour A → B → A dans un même tour** | Le retour à une valeur antérieure est une **nouvelle** écriture appliquée, jamais un doublon ; le doublon se compare au **dernier** événement de l'objet dans le tour | **Défaut A-6** : le second contrôle de doublon cherche *n'importe quel* événement du tour de même hash et même nature : A(1), B(2), A(3) → « doublon », l'état final reste B | T3-h (consigné), S17, ABA-1/2 |
| 2 | **Oubli puis déclaration dans le même tour** | Une déclaration d'un tour **non strictement postérieur** à la frontière d'oubli est `obsolete` ; la reprise exige un tour strictement postérieur **et** une qualification `declaration`/`correction` de même empreinte (source core ou jev) | **Défaut A-7** : au registre, oubli (T,0) puis fait (T,1) est **appliqué** et **efface** la frontière (comparaison par couple (tour, op), règle « strictement postérieur » absente) | T3-g (consigné), S18, FR-1 |
| 3 | **Frontière d'oubli stricte** | `tour > oubli_tour_id` vérifié **avant** l'appel du registre par chaque fonction gardée (`objectif`, `engagement`) ; le registre garde la frontière en couple (tour, op) | `nils_ordre_ligne_verifier` l'applique déjà pour les lignes ; absent des chemins engagement (il n'y en a pas de gardé) | FR-1 à FR-3, R3 |
| 4 | **`rang_op` ≠ `op_idx`** | `rang_op` = rang déterministe émis par JEV/conducteur dans le tour (1, 2, …) ; `op_idx` = colonne d'ordre du registre. Plage `op_idx` : **0** = oubli de ligne, **1000** = carnet ; engagements : **1 à 999** par objet ; refus de tout autre usage | `op_idx` seul existe ; réservé 0/1000 par usage, non par contrainte ; renommage `rang_op` côté JEV | RO-1 à RO-3 |
| 5 | **Conflits d'empreintes** | Même `event_id` (membre\|fiche\|composant\|objet\|tour\|op) avec un contenu différent = `conflit`, rien d'écrit ; hash d'engagement = SHA-256 de `jsonb::text` (forme normalisée) ; empreinte de qualification = SHA-256 de `engagement:<clé>` | `conflit` existe ; hash d'engagement non défini (l'ancienne fonction n'en a pas) | T3-f, CF-1 |
| 6 | **Idempotence** | Rejeu strictement identique = `doublon`, état et registre inchangés | existe (même `event_id`) | T3-e bis, ID-1 |
| 7 | **Atomicité de la consolidation** | Clé, carnet **et** inscription au registre dans **une** transaction ; `consolidation_tour = ouvert` ⇒ aucun effet durable (gel v1.1 conservatoire accepté, v1.2 fine sans GO) ; verrouillage dans un **ordre déterministe** (membre, fiche, objet) (A-5) | `carnet_consolider` / `objectif_declarer` actuelles : pas de registre pour l'objectif ; `consolidation_tour` à implémenter (L6) | AT-1 à AT-3 |
| 8 | **Création des tours `_compte`** | §4 | §4 | I1 à I8 |
| 9 | **Garde de la nouvelle `objectif_declarer`** | §3 | ancienne signature : aucune garde de tour, de portée, d'ordre | G1 à G9, S16, S19, S21 |
| 10 | **Pas de réapparition après rejeu** | Rejeu d'un tour **antérieur à l'oubli** ⇒ `obsolete`, aucune clé ni engagement recréé ; reprise légitime ⇒ tour strictement postérieur + qualification ; `carnet_a_confirmer` et signaux non recréés | `obsolete / anterieur_a_un_oubli` fonctionne quand le tour est antérieur (événement historique 9000003) ; cas « même tour » : défaut A-7 | R2, R3, RA-1 (rattrapage), E1/E6 de la matrice 2c |

## 3. Garde de la nouvelle fonction `objectif_declarer` (7 arguments) — spécification
Ordre des gardes : (1) arguments non nuls, `op_idx` dans 1..999 ; (2) tour trouvé, **membre égal**, **session égale** (cloisonnement intercomptes, S16) ; (3) `tour.fiche_id` **non NULL et égal** à `p_fiche` (A-1 : `_compte` n'est jamais une autorisation ; égalité stricte) ; (4) tour `termine` et `masque_memoire` faux (A-4) ; (5) compte non supprimé ; (6) **frontière d'oubli stricte et reprise qualifiée** (A-7) **avant** le registre ; (7) `nils_ordre_appliquer` ; (8) seulement si `applique` : écriture clé + carnet, **même transaction**. `obsolete`, `doublon`, `conflit`, `refuse` : aucune écriture. SECURITY DEFINER, propriétaire à droits minimaux (A-3, propriétaire à décider : point D3 du dossier L6), `search_path` vide, EXECUTE `service_role` **seulement** (rien pour PUBLIC, `anon`, `authenticated`, `mnemo_*`). Ébauche : `L6_EBAUCHE_SQL_NON_APPLIQUE_NON_RATIFIE.sql`.
**À décider (D1)** : l'ancienne fonction **ignore** une redéclaration de clé existante (`on conflict do nothing`). Le contrat ne dit pas si une déclaration postérieure du même objet avec un contenu différent doit **mettre à jour** l'engagement. Recommandation CORE : hors L6 (comportement inchangé, tracé par le registre) ; à arbitrer avec JEV (cas « correction »).

## 4. Cycle de création et d'inscription des tours de portée compte
### 4.1 Cycle (état actuel et cible)
1. **Création** : `nils_tour_reserver(...)` insère le tour **sans fiche** (`fiche_id NULL`). Inchangé.
2. **Inscription de la portée** : cible = fonction unique **`nils_tour_inscrire_portee(session, tour, membre, portee, fiche)`** (ébauche P1) ; `portee = 'compte'` → le serveur écrit la constante `_compte` (aucun paramètre fiche) ; `portee = 'fiche'` → fiche fournie, non vide, ≤ 100 caractères, sans espaces de bord, **ne commençant pas par `_`**. Seul le tour `en_cours` du membre et de la session est inscriptible, **une seule fois** ; même valeur ⇒ `doublon` ; autre valeur ⇒ `conflit`. L'ancienne `nils_tour_inscrire_fiche` (qui accepte `_compte` comme une chaîne quelconque) reste jusqu'à migration puis perd EXECUTE (L7).
3. **Écritures ordonnées** : uniquement après `termine`, avec `p_fiche` strictement égal au `fiche_id` inscrit.
4. **Un tour NULL** (aucune inscription, ou joueur sans fiche non inscrit) : **aucune écriture ordonnée possible**, jamais réparé en place. Les trois tours NULL existants (9000009, 9000010, 9100012) restent en l'état comme preuve historique.
5. **Réservation du nom** : (a) dans les fonctions (seul le serveur pose `_compte`) ; (b) **lot 2e** : `CHECK (fiche_id is null or fiche_id = '_compte' or left(fiche_id,1) <> '_')`, sans effet sur les données actuelles (relevé : aucune autre valeur commençant par `_`, aucune variante de casse). Elle ne doit **jamais** interdire `_compte` elle-même (A-2).
### 4.2 Décision D2 — TRANCHÉE le 28/11 03h04 : un tour = une portée (option i), aucune écriture croisée dans cette version. Texte d'origine conservé ci-dessous pour mémoire — un tour de fiche peut-il écrire en portée compte ?
Avec l'égalité stricte ratifiée (A-1), un tour inscrit sur la fiche F **ne peut pas** porter une écriture de portée `_compte` (« je préfère les réponses courtes » dite pendant une conversation sur la fiche F). Trois options, **aucune n'est décidée** : (i) un tour = une portée ; les faits « compte » passent par un second tour `_compte` du conducteur (pas de changement du contrat, complexité côté conducteur) ; (ii) autoriser `p_fiche = '_compte'` pour tout tour inscrit (NULL toujours refusé) : plus simple, **change A-1** (à ratifier) ; (iii) ne pas écrire de mémoire de portée compte pendant un tour de fiche (limite fonctionnelle). Recommandation CORE : **(i) pour la Recette**, décision produit pour la suite.
### 4.3 Compatibilité avec « 1 compte ≠ 1 joueur ≠ 1 fiche »
Aucune relation 1-1-1 n'est inscrite dans le modèle : la clé de mémoire est `(membre, fiche)` ; un compte peut inscrire plusieurs fiches (tours distincts) ; une même fiche peut apparaître sous plusieurs comptes (carnets distincts, jamais fusionnés) ; la portée compte est indépendante de toute fiche.

## 5. Mécanisme minimal de démonstration (propriété / autorisation de la fiche, cloisonnement, `_compte`)
**Recherche des mécanismes existants** (lecture, catalogues et études déjà déposées, aucune donnée de joueur) :
- **Fanzone** : `fanzone_user_linked_players`, `profiles.linked_player_slug / linked_player_licence`, `resultats.joueurs.id` ; `_nils_fiche_active_compte(user_id)` (DEFINER) rend la fiche active ; le conducteur la reprend dans le **sceau d'identité** (`sceau.joueur_id`, minuscules) calculé **côté serveur à partir du compte authentifié** (étude E2-0, 27/11). Seule référence d'appartenance existante.
- **EOS** : aucune table d'appartenance ; la clé `(membre, fiche)` des carnets ; `nils_orch_tours (membre, session, fiche)` ; `supervision.comptes_test`. Les deux bases ne se joignent pas.
**Conclusion de CORE** : **aucune nouvelle table de propriété n'est démontrée nécessaire.** L'appartenance fiche → compte se démontre **à la source** (Fanzone) et se **transporte** par le sceau déjà présent ; EOS ne peut pas la re-vérifier seul (E2-0 §3.3). EOS contrôle ce qu'il peut contrôler : membre = membre du tour, session = session du tour, portée posée une fois.
**Preuves minimales prévues en Recette** (essais annulés, comptes `SYNTH-*`) :
| # | Démonstration | Attendu |
|---|---|---|
| O1 | cloisonnement : le membre B tente d'inscrire / d'écrire sur le tour du membre A | refus (`tour_non_verifiable`) ; aucune écriture |
| O2 | cloisonnement des carnets : même fiche utilisée par A et B | deux carnets distincts `(A,F)`, `(B,F)` ; aucune lecture ni écriture croisée |
| O3 | non-exclusivité : une même fiche inscrite par deux comptes est **permise** (pas de relation 1-1-1) | acceptée, deux lignes ; **signalement** en lecture seule (vue de contrôle), pas de refus |
| O4 | `_compte` : posé par le serveur uniquement ; `p_fiche='_compte'` en portée fiche refusé ; `_COMPTE`, ` _compte`, `_x` refusés | refus `fiche_invalide` |
| O5 | origine de la fiche : le paramètre fiche provient du sceau Fanzone (preuve **côté Fanzone Recette**, parité P1/P1b déjà jugée par SECURITY : **non relue ici**) | à produire avec SECURITY ; **hors EOS** |
**Point ouvert (D4)** : faut-il un paramètre `p_sceau` (valeur de provenance) dans la fonction d'inscription ? EOS ne pourrait pas le vérifier ; il servirait de trace. Recommandation CORE : **non** pour L6 (pas de contrôle fictif).

## 6. Atomicité, idempotence, empreintes : règles complémentaires
Hash d'engagement : `sha256(jsonb::text)` (hex 64) ; empreinte de qualification : `sha256('engagement:'||clé)` ; qualification qui autorise une reprise : `declaration` ou `correction`, source `core` ou `jev`, **même empreinte**, **même tour** que l'écriture. Une écriture ordonnée = une transaction ; un échec intermédiaire n'écrit rien. Un tour de plusieurs opérations verrouille ses objets dans l'ordre trié (membre, fiche, objet) (A-5).

## 7. Banc permanent de non-régression (les dix cas)
Le banc permanent contient, **en plus** de la matrice S1–S21 / R1–R9 / C4-1 à C4-5 : ABA-1/2 (A→B→A, états B puis A), FR-1/2/3 (même tour = obsolete, tour+1 sans qualification = refus, tour+1 avec qualification = reprise), RO-1/2/3 (op_idx 0, 1000 et hors plage refusés pour un engagement), CF-1 (conflit d'empreinte), ID-1 (rejeu identique), AT-1/2/3 (échec injecté en milieu de tour ⇒ rien d'écrit ; `consolidation_tour = ouvert` ⇒ refus ; deux objets du tour verrouillés dans l'ordre), RA-1 (rattrapage d'un tour ancien après oubli ⇒ obsolete), I1–I8 (inscription), G1–G9 (gardes), O1–O5. Chaque cas est joué **avant** (défaut démontré quand il existe : A-6, A-7) et **après** L6. **Fixtures non figées** : ids explicites hors plages exclues, comptes `SYNTH-E2-T…`, définis à l'essai L6 avec MEMORY.
| Id | Cas | Attendu après L6 |
|---|---|---|
| I1 | nouveau tour par `nils_tour_reserver` | `fiche_id NULL` |
| I2 | inscription `compte` sur tour `en_cours` | `_compte` ; rejeu : `doublon` |
| I3 | inscription `fiche` avec `_compte`, `_COMPTE`, ` _compte`, `_x` | refus `fiche_invalide` |
| I4 | inscription sur tour `termine`/`echec`, autre session, autre membre | refus, aucune écriture |
| I5 | `compte` puis `fiche` sur le même tour | `conflit` |
| I6 | `nils_ordre_appliquer` sur tour NULL / sur tour `_compte` | `fiche_non_verifiable` / `applique` |
| I7 | `mnemo_nuit` appelle la fonction d'inscription | `permission denied` |
| I8 | après lot 2e : INSERT direct de `fiche_id = '_x'` ; de `'_compte'` | refus ; accepté |
| G1…G9 | gardes de §3, dans l'ordre | refus motivé, aucune écriture |

## 8. Ce qui reste hors de ce contrat (non décidé)
D1 à D4 **arbitrés le 28/11 03h04** (voir `C5_AVENANT_v1_3_…`) ; restent ouverts : Q1–Q3 (cycle de vie des révisions), démonstration D4, rôle D3 ; fermeture du DML direct de `service_role` (R-S1, avant les comptes réels : cartographie dans `L6_DOSSIER_PREPARATOIRE_28-11.md`) ; analyse **JEV-C5-M3**, prérequis de L6.

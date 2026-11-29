# L6 r8 — corrections A, B, D : référence, propriété, test ; blocage P9 ; séquencement 2a-ter (CORE, 28/11)
SQL : `L6_CORRECTIONS_r8_A_B_D_NON_APPLIQUE.sql` (`86c5d4a1…`). Non appliqué, non essayé. Syntaxe SQL et PL/pgSQL contrôlée localement (sans valeur d'essai). « Résultat observé » : vide tant qu'aucun GO d'essai n'est donné.

## 1. Corrections
| Réf. | Code (fonction, garde) | Propriété garantie | Test (essai annulé à préparer après ratification) | Observé |
|---|---|---|---|---|
| A-1 | P3 : `p_cle` NULL → `gen_random_uuid()` ; sinon UUID v4 minuscule existant | identité serveur, non signifiante ; `putting`, `probleme-driver` refusés | déclarer sans clé → UUID rendu ; déclarer avec `putting` → `arguments_invalides` | — |
| A-2 | P3 : rejeu (même tour, même rang) → clé lue dans `nils_ordre_evenements` | identité stable au rejeu (pas de doublon d'engagement) | rejouer deux fois la même déclaration → même clé, 2ᵉ appel `doublon` | — |
| A-3 | P3 révision : clé fournie, contenu remplacé, clé inchangée | identité stable aux révisions | réviser 3 fois → même clé, `revision` = 3 | — |
| A-4 | P5, P8 : clé UUID exigée | aucune opération sensible par désignation sémantique | `objectif_oublier(…,'putting',…)` → `arguments_invalides` | — |
| B-1 | P6 : sentinelle `engagement:*` posée au (tour, rang) de l'ordre | frontière d'oubli total par ordre serveur, jamais par l'heure | relever la sentinelle : `oubli_tour_id`, `oubli_op` = ordre | — |
| B-2 | P6 : suppression d'un objet **si et seulement si** `applique` | `obsolete` et `doublon` ne suppriment jamais ; plus de vidage global | scénario 100/101/102/103 ci-dessous | — |
| B-3 | P3, P5, P8 : refus `obsolete` si (tour, rang) ≤ sentinelle | aucune écriture couverte par l'oubli ne passe, même retardée | déclaration au tour 100 rang 2 exécutée après l'oubli 101 → `obsolete` | — |
| B-4 | Verrou consultatif (membre, fiche) : exclusif dans P6, partagé dans P3/P5/P8 | oubli total et écriture concurrente sérialisés | deux sessions : P6 et P3 sur la même fiche ; aucun entrelacement (attente constatée) | — |
| B-5 | P6 : une seule transaction, toute anomalie lève une exception | atomicité frontière + suppressions | forcer `conflit` sur un objet → rien supprimé, sentinelle absente | — |
| D-1 | `nils_qualif_empreinte(membre, fiche, objet, opération, statut cible, tour, rang)` | une qualification ne vaut que pour cette opération exacte | qualifier `reporte` puis appeler `abandonne` → `statut_non_qualifie` ; même chose pour `actif` | — |
| D-2 | Même liaison dans P5 (`oubli`), P6 (`oubli_total`), P3 (reprise après oubli) | pas de réutilisation d'une qualification sur une autre clé, un autre rang ou un autre tour | qualification du rang 1 utilisée au rang 2 → refus | — |

**Scénario obligatoire (B-2)** — tour 100 : déclaration A ; tour 101 : demande d'oubli total (qualifiée, rang r) ; tour 102 : déclaration B ; exécution retardée de l'oubli 101 ; tour 103 : déclaration C ; rejeu de l'oubli 101.
Déroulé attendu par le code : à l'exécution de 101, A (dernier = 100) → `applique` → **supprimé** ; B (dernier = 102) → `obsolete` → **préservé** ; sentinelle (101, r). Tour 103 : (103) > (101, r) → C écrit. Rejeu de 101 : sentinelle `doublon` ; A `doublon` ; B `doublon` (précédent `obsolete`) ; C : (101, r) < (103) → `obsolete` → **préservé**. Résultat : A supprimé, B et C préservés.
**Autres tests à préparer** : plusieurs opérations de rangs différents dans un même tour (déclaration au rang 1, oubli total au rang 2, déclaration au rang 3 : 1 supprimée, 3 préservée) ; oubli concurrent avec une déclaration (B-4) ; oubli concurrent avec une révision (si la révision passe la première, l'objet est plus récent et préservé ; sinon la révision exige une reprise qualifiée) ; rejeu d'un oubli déjà exécuté (aucune suppression) ; annulation transactionnelle (B-5) ; oubli total sur un carnet contenant engagements **et** lignes (voir §2).
**Limite connue** : un engagement présent dans le carnet sans ligne de registre (antérieur au registre) reçoit l'ordre d'oubli comme objet nouveau et est supprimé : correct tant que le registre est la seule voie d'écriture (2a-ter et 2f).

## 2. BLOCAGE DE CONCEPTION — P9 (oubli total du carnet : lignes et blocs)
Constat en lecture seule (28/11) : les lignes du carnet portent `source_ids` de forme `tNj` (24 références distinctes ; 19 correspondent à un id de `nils_orch_tours`, 5 non résolues) ; **aucun rang d'opération** ; une ligne peut agréger plusieurs tours ; `bloc_chat` et `bloc_complet` sont des textes de synthèse **sans aucune provenance** ; `oubli_avant` est une **heure**.
Conséquence : P9 ne peut pas garantir « supprimer ce qui est couvert par l'ordre (tour, rang), préserver ce qui est plus récent » pour les lignes du même tour, les lignes à sources mélangées ou non résolues, ni pour les blocs. Conformément à la consigne, **aucun SQL de P9 n'est livré** ; la version r7 de P9 (vidage global, `oubli_avant = now()`) est **retirée**.
Voies de sortie (décision architecte) : (a) Mnémo produit des lignes porteuses de (tour, rang) et reconstruit les blocs à partir des lignes conservées — **modifie Mnémo, non autorisé aujourd'hui** ; (b) oubli total limité aux engagements (P6) et à `carnet_a_confirmer` (porte `tour_id`, sans rang), les lignes et blocs restant à l'oubli nocturne de Mnémo — la capacité « oubli total du carnet » n'est alors pas complète ; (c) oubli total du carnet traité comme une opération de **suspension** (lecture du carnet coupée jusqu'à la consolidation suivante) — à instruire.

## 3. Séquencement proposé pour 2a-ter (sans dépendance circulaire)
| Étape | Contenu | Empreinte de référence | Fermeture d'une voie ? |
|---|---|---|---|
| 1. Installation technique | P1–P3, P5, P6, P8 + rôle et droits (L6, GO distincts) ; anciennes voies **ouvertes** | acl_fonctions change ; **aucun** lot ne cite plus `dc43dfd1…` comme précondition à cette étape | non |
| 2. Validation des chemins | essais annulés A/B/D ci-dessus, puis recette fonctionnelle conducteur | inchangée | non |
| 3. Nouvelle baseline | SECURITY relève et ratifie la nouvelle empreinte ACL (et `pg_policies`) | **B1** (nouvelle) | non |
| 4. Fermeture des anciennes voies | 2f (`engagement_changer_statut(8)`), puis 2a-ter (`carnet_oublier(4)`) **seulement si** l'oubli total légitime a un remplacement (P9 débloqué ou voie (b)/(c) décidée) ; préconditions des blocs = **B1**, plus `dc43dfd1…` | B2 = B1 + 2 ACL | oui |
| 5. Recette de sécurité | permission refusée sous les vrais rôles ; compteurs inchangés | B2 | — |
| 6. Activation fonctionnelle | C5 actif, GO distinct | B2 | — |
Conséquence pour les fichiers 2a-ter (`bf0e80fa…`, `36befbba…`) : leur précondition `dc43dfd1…` devient fausse dès l'étape 1 ; ils seront régénérés à l'étape 4 avec B1 ; **ils ne sont pas joués en l'état**. L'oubli total légitime reste disponible par `carnet_oublier(4)` (avec son défaut de frontière, contractuellement interdit pour les engagements) jusqu'à l'étape 4.

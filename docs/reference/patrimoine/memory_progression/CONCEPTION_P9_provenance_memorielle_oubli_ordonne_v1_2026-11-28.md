# Conception — Provenance mémorielle et oubli ordonné du carnet (P9) — v1 (MEMORY, 28/11/2026)

Destinataires : CORE (propriétaire de P9 et de la base), SECURITY (ratification). Kris : GO.
Statut : **conception seule**. Aucune modification du moteur `mnemo_v0_2_3_candidat.py` (sha 06ec31b7…), du pilote v2.4.1, de la base, des droits ; aucune migration, aucune nuit, aucun appel Cloud.
Référence du blocage : `01_CORE/…/L6_r8_28-11/L6_r8_PROPRIETES_TESTS_BLOCAGES_SEQUENCEMENT.md` §2.

## 0. Conclusion

1. **Les blocs ne sont pas le problème.** Dans la référence R2 v3.4 (rév. C), `bloc_chat` et `bloc_complet` sont **générés par la base** à partir des lignes (`nils_carnet_blocs`) ; Mnémo v0.2.3 envoie des blocs vides. Ce sont des **dérivés purs** : on les recalcule après l'oubli, ils n'ont pas besoin de provenance. *À confirmer par CORE sur la base vivante (§1.3).*
2. **Le vrai problème, ce sont les lignes.** Leur `source_ids` est une **citation du modèle**, donc une borne basse : une ligne reconduite peut porter une information d'un tour qu'elle ne cite plus. Une provenance tirée des seules citations peut donc laisser passer une information couverte par l'oubli.
3. **Proposition minimale** : la **base** (et non Mnémo) tient pour chaque ligne une provenance `prov` **monotone par clé** : union des tours cités et des tours hérités de la ligne de même clé, jamais réduite hors oubli. Une ligne sans provenance garantie est marquée historique et **toujours couverte** par un oubli total.
4. **P9 = oubli par provenance, puis reconstruction.** On supprime toute ligne dont une contribution est ≤ (tour, rang) de l'ordre, ou dont la provenance est inconnue. On garde les lignes purement postérieures. On régénère les blocs. On inscrit les empreintes supprimées comme oubliées à la frontière (T, r), ce qui réutilise la garde existante contre la ré-création. La nuit suivante relit les tours postérieurs dont les lignes mixtes ont été supprimées : c'est la **reconstruction**.
5. **Le moteur ne change presque pas.** La provenance est calculée par la base dans `carnet_consolider` ; Mnémo ne la lit ni ne l'écrit. Côté Mnémo, il faut seulement un mode « reconstruction » reconnu (un résultat et une clé d'ordre distincte) : c'est une petite évolution à versionner (v0.2.4), pas une refonte.
6. **On n'invente jamais de provenance.** Une référence non résolue, hors fiche ou sans rang reste telle quelle et compte comme couverte (prudence en faveur de la vie privée).
7. **Six arbitrages** sont à trancher (§9) ; le principal porte sur le contenu postérieur à l'oubli dans le **même tour** que l'ordre.

---

## 1. Structure actuellement observée

### 1.1 Côté Mnémo (lu dans le moteur v0.2.3, sha vérifié 06ec31b7…)
- **Lot** : préfixe contigu de tours `termine` après `curseur_lecture`, lu dans `mnemo_v_tours`. L'ancre est le dernier tour du lot.
- **Échanges** : deux par tour, `t{id}j` (parole du joueur) et `t{id}n` (réponse de NILS) (`echanges_de`).
- **Modèle** : il reçoit le carnet existant (`cle, rubrique, secteur, texte, source, source_ids`) et les échanges, et rend **l'ensemble** des lignes. Chaque consolidation **réécrit le carnet entier**.
- **Normalisation** : une ligne citant un identifiant inconnu (ni échange du lot, ni source du carnet existant) est **retirée** (`source_inconnue_retiree`). Mnémo ne fabrique donc pas d'identifiant, mais le modèle peut **omettre** une source.
- **G5** (`garde_sources.completer_sources`) : il ré-ajoute des sources de la ligne de même clé, et seulement pour une reconduite pure. Le paramètre `interdites` existe mais n'est pas utilisé dans `consolider`.
- **Oubli ciblé** (`oubli_ligne`) : seule une parole `t{id}j` peut fonder une ré-création, autorisée par la base (`nils_ordre_ligne_verifier`), jamais par Mnémo.
- **Ordre** : la consolidation s'inscrit au tour ancre avec un `op_idx` câblé par CORE (1000). Mnémo ne produit **aucun rang**.
- **Blocs** : `consolider` envoie `""` pour les deux blocs (le contrat v3.4 dit que la base les calcule).

### 1.2 Côté base (référence R2 v3.4 rév. C, fichiers `NON_APPLIQUE`)
- `nils_carnet_blocs(lignes, strict)` : fonction immuable. Elle produit `chat` (plafond 1500), `complet` et `tronque` à partir des seules lignes (`entete, jeu, conseils, a_savoir, gardes`).
- `carnet_consolider(…)` calcule les blocs par `nils_carnet_blocs(p_lignes)` et **ignore** `p_bloc_chat` et `p_bloc_complet`. `carnet_oublier_ligne` régénère les blocs de la même façon.
- `carnet_oublier(4)` (oubli total actuel) vide lignes, blocs et engagements, pose `oubli_avant = now()` et avance le curseur.
- `mnemo_v_tours` filtre par `t.cree_le > j.oubli_avant`, c'est-à-dire **par l'heure**.
- `carnet_oublis` contient les empreintes des lignes oubliées ; `nils_ordre_registre` contient `ligne:<empreinte>` avec `oubli_tour_id` et `oubli_op` ; `carnet_a_confirmer` contient `(tour_id, empreinte)` sans rang.
- `nils_ordre_ligne_verifier` compare **seulement le tour** (`p_tour_id <= oubli_tour_id`) et ignore le rang.

### 1.3 Ce que MEMORY ne peut pas affirmer
- Le §1.2 vient de **fichiers source**. La leçon de `mnemo_v_tours` (vue vivante différente du SQL source, ADDENDUM 03 §5.2) s'applique ici. **CORE doit confirmer** sur la base vivante que :
  - (a) `carnet_consolider` déployé ignore bien les blocs fournis ;
  - (b) `nils_carnet_blocs` existe ;
  - (c) `oubli_avant` est encore lu par la vue.
- Indice favorable, non probant : la qualification intégrée v0.2.3 a écrit des carnets en envoyant des blocs vides.

## 2. Limites confirmées

| # | Limite | Source | Effet sur P9 |
|---|---|---|---|
| L1 | Provenance de ligne = citation du modèle (borne basse) | moteur (§1.1) | une ligne peut contenir une information couverte sans la citer : **fuite possible** |
| L2 | Pas de rang par ligne | CORE §2, moteur | une contribution au même tour que l'ordre n'est pas ordonnable |
| L3 | Une ligne agrège plusieurs tours | CORE §2 | suppression partielle impossible (on ne peut pas scinder un texte) |
| L4 | 5 références sur 24 non résolues | CORE §2 | provenance inconnue : rien ne peut être prouvé |
| L5 | Blocs sans provenance | CORE §2 | levée si les blocs sont des dérivés (§1.2) |
| L6 | `oubli_avant` est une heure ; la vue filtre par l'heure | SQL source | un tour antérieur à l'ordre mais créé plus tard (horloge, rejeu), ou l'inverse, est mal classé |
| L7 | La vérification de ré-création compare le tour sans le rang | `nils_ordre_ligne_verifier` | une redéclaration au même tour et à un rang plus élevé est refusée |
| L8 | L'ordre de la consolidation porte sur le carnet entier (ancre, 1000) | moteur et CORE | si on ordonnait l'oubli au niveau du carnet, une nuit postérieure rendrait l'oubli `obsolete` pour **tout** le carnet |
| L9 | La garde anti-réapparition repose sur l'empreinte exacte | `carnet_oublis` | une paraphrase échappe à la garde (risque déjà connu, « RISQUE oubli partiel » du moteur) |

**Origine probable des 5 références non résolues** (hypothèses, non vérifiées) : tours supprimés depuis (les fonctions `reinitialiser` suppriment des tours `SYNTH-*`), lignes insérées directement par des jeux de test (bloc S0, bancs), tours exclus ou masqués, moteur v0.1. Je n'en retiens aucune comme fait.

## 3. Schéma cible minimal

### 3.1 Classes de données
| Classe | Objet | Règle |
|---|---|---|
| **Source** | `nils_orch_tours` (message, réponse), engagements (P3) | seules sources de provenance |
| **Synthèse stockée** | `carnet_joueur.lignes` | porte une provenance ; jamais source d'une autre ligne, sauf par héritage de clé |
| **Dérivé pur** | `bloc_chat`, `bloc_complet` | toujours égal à `nils_carnet_blocs(lignes)` ; jamais écrit autrement |
| **Attente** | `carnet_a_confirmer` | contribution (tour, rang inconnu) |
| **Hors mémoire** | lignes `entete` (titre, index, profil) | non produites par Mnémo ; traitement à arbitrer (A5) |

### 3.2 Provenance de ligne : un seul champ, tenu par la base
Chaque ligne du carnet (hors `entete`) reçoit un champ `prov`, que la base écrit seule :

```json
"prov": {"c": [[tour_id, rang|null], ...], "h": false}
```

- `c` : contributions. `tour_id` est résolu **dans la même fiche et pour le même membre** (même contrôle que `nils_ordre_ligne_verifier`). `rang` est l'`op_idx` d'une qualification `declaration` ou `correction` de **cette empreinte** à ce tour s'il en existe une ; sinon `null`. Les tours `j` et `n` comptent tous les deux comme contributeurs.
- `h` (historique) vaut `true` si une citation n'est pas résolue, est hors fiche, ou si la ligne existait **avant** l'installation sans `prov` : la provenance antérieure n'est pas garantie.
- **Monotonie par clé** : à chaque consolidation, `prov(nouvelle ligne) = résolu(source_ids cités) ∪ prov(ligne existante de même clé)` et `h = h_existant ∨ h_nouveau`. On applique aussi l'héritage à une ligne de même empreinte de texte. La provenance ne diminue **jamais**, sauf par oubli.
- Raison : la sur-attribution coûte une suppression puis une reconstruction ; la sous-attribution produit une fuite. On choisit la sur-attribution.

Aucune nouvelle table n'est nécessaire. `source_ids` reste inchangé, et rien n'est renommé côté Mnémo.

### 3.3 Frontière d'oubli par l'ordre
- Une sentinelle de registre `carnet:*` par (membre, fiche) porte `oubli_tour_id` et `oubli_op`, sur le modèle de `engagement:*` (B-1 de CORE). Elle remplace `oubli_avant` comme **critère**. `oubli_avant` reste en place, non lu, pour l'historique et le retour arrière.
- `mnemo_v_tours` filtre par `t.id > oubli_tour_id`. Le **tour T de l'ordre est masqué** en entier, car on ne peut pas montrer la moitié d'un message (voir A1).

## 4. Évolution nécessaire du pilote et de la consolidation

| Composant | Changement | Porteur |
|---|---|---|
| `carnet_consolider` | calcule `prov` (résolution, héritage, `h`) ; pose un verrou consultatif **partagé** (membre, fiche) ; refuse toute ligne sans `prov` calculable | CORE |
| `mnemo_v_tours` | frontière par ordre (§3.3) | CORE |
| `nils_ordre_ligne_verifier` | comparaison (tour, rang) au lieu du tour seul (L7) | CORE |
| Clé d'ordre de consolidation | ajout d'une **génération** (incrémentée par chaque oubli total) : sans elle, une reconstruction ancrée sur une ancre déjà appliquée renvoie `doublon` et n'écrit rien (L8) | CORE + MEMORY |
| Mnémo v0.2.4 | (1) mode `reconstruction` : lot = tours > frontière que la base désigne ; résultat `reconstruit` compté ; (2) appel de G5 avec `interdites` = identifiants des tours ≤ frontière (défense en profondeur) ; (3) nouveaux motifs de refus reconnus (`provenance_incalculable`, `reconstruction_requise`) | MEMORY |
| Pilote v2.5 | segments de banc « provenance / oubli total / reconstruction » (§8) ; nouveau manifeste | MEMORY |

Ce qui reste inchangé : le modèle et sa consigne c2, la normalisation, l'oubli ciblé, `carnet_a_confirmer` et le banc historique 202/202. Le champ `prov` est **ignoré** par Mnémo : `depuis_base` transmet les lignes, et l'entrée du modèle ne retient que six clés.

## 5. Contrat avec CORE et P9

**P9 (CORE), signature indicative** : `carnet_oublier_tout(p_membre, p_fiche, p_tour_id, p_op_idx)`, qualifiée (`demande_oubli`, empreinte `carnet:*`, `oubli_total`, tour, rang), sur le modèle de P6. Le déroulé tient en **une transaction** :
1. Verrou consultatif **exclusif** (membre, fiche), puis verrou de ligne sur `carnet_joueur`.
2. Sentinelle `carnet:*` posée à (T, r) par `nils_ordre_appliquer` : `applique` ou `doublon` (dans le cas `doublon`, rien n'est supprimé).
3. Pour chaque ligne :
   - **supprimée** si `h = true`, ou s'il existe une contribution (t, ρ) telle que (t, coalesce(ρ, **0**)) ≤ (T, r) ;
   - **conservée** sinon (toutes les contributions sont strictement postérieures) ;
   - marquée **à reconstruire** si elle est supprimée tout en ayant au moins une contribution postérieure.
4. Chaque empreinte supprimée va dans `carnet_oublis` et dans le registre `ligne:<emp>` avec `oubli_tour_id = T` et `oubli_op = r` : la garde existante `ligne_oubliee_non_autorisee` empêche alors la réapparition hors redéclaration qualifiée postérieure.
5. Blocs = `nils_carnet_blocs(lignes conservées, strict=false)`.
6. `carnet_a_confirmer` : suppression des attentes de tour ≤ T.
7. Engagements : délégation à P6, même (T, r) et même transaction.
8. Si au moins une ligne est à reconstruire : `generation + 1` et curseur placé à T (la vue masque déjà ≤ T, donc la nuit relit les tours postérieurs). Sinon : curseur = `greatest(curseur, T)`.
9. Journal : comptes uniquement (`supprimees`, `conservees`, `a_reconstruire`, `historiques`), jamais de texte.

**Ce que CORE garantit à Mnémo** : `prov` toujours présent après installation, blocs toujours dérivés, frontière lue dans la vue, ordre de reconstruction distinct.
**Ce que Mnémo garantit à CORE** : il ne lit ni n'écrit `prov` ni la frontière ; il ne cite jamais un identifiant hors lot ou hors carnet ; il ne ré-crée une ligne oubliée que par la redéclaration autorisée par la base ; il rapporte `reconstruit` sans texte.

**Invariant de non-réapparition**, garanti par trois mécanismes :
1. Tours couverts invisibles (vue par l'ordre).
2. Lignes couvertes supprimées et empreintes oubliées à la frontière (garde base).
3. Lignes conservées sans contribution couverte (`prov` monotone).

Il reste un risque : une **paraphrase** issue d'une réponse de NILS postérieure à T qui citerait l'ancienne information (L9). Voir R-2.

## 6. Stratégie pour les données historiques

- **Aucune réécriture des données existantes**, et aucune provenance inventée.
- À la première consolidation après installation, la base calcule `prov` pour chaque ligne. Une ligne **déjà présente** reçoit `h = true`, car ses contributions passées omises par le modèle sont inconnaissables. Une ligne **nouvelle** dont toutes les citations sont résolues reçoit `h = false`.
- Les citations non résolues (dont les 5 relevées par CORE) et hors fiche (tours à `fiche_id` NULL 9000009, 9000010, 9100012) donnent `h = true`.
- Effet : un oubli total supprime toujours les lignes historiques. Elles sont reconstruites seulement si un tour postérieur à T les redit. C'est voulu.
- Une ligne sort de l'état historique uniquement si elle disparaît (oubli, ou abandon par le modèle) puis réapparaît avec une provenance résolue. Il n'y a **pas de « blanchiment »** possible par héritage, car `h` est hérité aussi.
- **Avant activation**, avec un GO distinct : un relevé **en lecture seule** donnant, par fiche, le nombre de lignes résolues, mixtes et historiques (comptes, jamais de texte). Il sert à mesurer ce qu'un oubli total effacerait.
- Le carnet `_compte` suit les mêmes règles. Aucune hypothèse NULL = `_compte` (erratum de l'ADDENDUM 03).

## 7. Coût de stockage et de consolidation (estimation)

| Poste | Hypothèse | Ordre de grandeur |
|---|---|---|
| `prov` par ligne | 1 à 5 contributions, environ 25 octets chacune en jsonb | 30 à 150 o par ligne |
| Par carnet (fiche) | 10 à 40 lignes (bloc plafonné à 1 500 caractères) | ≤ 6 Ko ; en pratique 1 à 3 Ko |
| Croissance | monotone par clé ; une ligne longuement reconduite accumule des tours | plafond conseillé : 32 contributions par ligne, au-delà `h = true` (A6) |
| Calcul dans `carnet_consolider` | une recherche par clé primaire dans les tours et une dans les qualifications par citation | ≈ 100 recherches indexées par nuit et par fiche : négligeable |
| P9 | balayage des lignes d'une fiche | négligeable |
| Reconstruction | **un appel de modèle supplémentaire** par oubli total ayant des lignes mixtes | rare ; même modèle et même minimisation que la nuit |
| `carnet_oublis` | une empreinte (64 caractères hexadécimaux) par ligne supprimée | quelques Ko par oubli total |

## 8. Tests de non-régression et scénarios d'oubli (à préparer ; essais annulés après ratification)

**Non-régression**
- Banc 202/202 inchangé, comme référence historique : `prov` ignoré par Mnémo.
- Rejeu des 7 nuits de qualification intégrée : carnets identiques hors `prov`.
- `nils_carnet_blocs(lignes) = blocs stockés` après chaque opération.

**Scénarios d'oubli**
| # | Scénario | Attendu |
|---|---|---|
| S1 | Scénario B-2 de CORE étendu aux lignes : L_A (t100), oubli (101, r), L_B (t102), exécution retardée, L_C (t103), rejeu | L_A supprimée ; L_B et L_C conservées ; rejeu `doublon`, rien supprimé |
| S2 | Ligne mixte (t100 + t102), oubli à 101 | supprimée, `a_reconstruire` ; la nuit relit t102 seul ; la ligne recréée ne contient que l'apport de t102 |
| S3 | Reconduite : le modèle omet t100 dans `source_ids` | `prov` hérité par clé contient t100 : supprimée |
| S4 | Changement de clé par le modèle, même texte | héritage par empreinte ; supprimée |
| S5 | Référence non résolue ou hors fiche | `h = true` ; supprimée ; jamais de rang inventé |
| S6 | Même tour : déclaration qualifiée rang 3, oubli rang 2 | ligne (T, 3) conservée **si** A1 autorise le tour T ; sinon supprimée (comportement de A1 vérifié) |
| S7 | Consolidation en cours pendant P9 | conflit de version ou verrou : la nuit relit l'état après l'oubli, rien de couvert n'est réécrit |
| S8 | Nuit déjà ancrée à T' > T avant l'oubli | oubli appliqué ligne par ligne, jamais `obsolete` au niveau du carnet (L8) |
| S9 | Réapparition par G5 | `interdites` bloque ; la garde de la base bloque aussi |
| S10 | Réapparition par une réponse de NILS postérieure (texte identique) | `ligne_oubliee_non_autorisee` |
| S11 | Réapparition par paraphrase | **non bloquée** : risque mesuré et documenté (R-2) |
| S12 | Redéclaration qualifiée après T | autorisée par `nils_ordre_ligne_verifier` (tour, rang) |
| S13 | Oubli total sur un carnet avec engagements, lignes, attentes et `entete` | P6 et P9 dans la même transaction ; `entete` selon A5 |
| S14 | Reconstruction sans génération | refusée (`doublon`) : preuve que la génération est nécessaire |
| S15 | Annulation forcée en cours de P9 | rien supprimé, sentinelle absente |

## 9. Risques et décisions à arbitrer

**Risques**
| Id | Risque | Mesure |
|---|---|---|
| R-1 | L'état déployé diffère du SQL source (blocs, vue) | confirmation CORE (§1.3) avant toute suite |
| R-2 | Paraphrase d'une information oubliée via une réponse de NILS postérieure à T | garde par empreinte insuffisante ; option : P9 marque la fiche « carnet suspendu » pour le conducteur entre la demande et l'exécution (voie (c) de CORE, en complément) |
| R-3 | Sur-suppression des lignes historiques (`h`) au premier oubli total | voulu ; relevé préalable des comptes (§6) |
| R-4 | Modèle indisponible pendant la reconstruction | les lignes restent supprimées (sûr) ; reconstruction à la nuit suivante |
| R-5 | Croissance de `prov` | plafond A6 |
| R-6 | Héritage par clé trompé (clé et texte changés en même temps) | S4, S3 ; risque résiduel nommé |

**Arbitrages**
| Id | Question | Proposition MEMORY | Arbitre |
|---|---|---|---|
| A1 | Contenu du tour T postérieur au rang r (même message) | masquer T entièrement ; seul le contenu qualifié (rang > r) passe par les fonctions P3 et engagement ; la ligne du carnet n'est pas recréée depuis T | CORE + SECURITY |
| A2 | Rang `null` au tour T | traité comme rang 0, donc couvert (prudence) | SECURITY |
| A3 | Ordre de reconstruction : génération dans la clé, ou `op_idx` dédié | génération dans la clé (plus simple à auditer) | CORE |
| A4 | Choisir cette conception (voie (a) de CORE) ou les voies (b) ou (c) | (a) pour les lignes et blocs, plus (c) en suspension courte entre demande et exécution | Kris + SECURITY |
| A5 | Lignes `entete` lors d'un oubli total | conservées (données du compte, non mémorielles) ; à confirmer | CORE |
| A6 | Plafond de contributions par ligne | 32, au-delà `h = true` | CORE |

**Ce que MEMORY ne fait pas tant qu'il n'y a pas de GO** : la v0.2.4 du moteur, le pilote v2.5, le banc, le relevé historique, et tout SQL.

# CONTRAT DATA — Analyse de carte M2 · `nils.m2.carte` v1.0.0
Capacité : `data.analyse_carte` · Enveloppe : « NILS — Compétence DATA v0.1 (banc) » `wRuzDjpfpylqZNIz` · 24/11/2026

## 1. Appel (CC-1)
```json
{"v":1,"capacite":"data.analyse_carte","requete_id":"…","session_id":"fz-<uuid>[__<uuid fiche>]",
 "joueur":{"joueur_id":"<uuid>","fanzone_uuid":"<uuid>"},
 "parametres":{"date":"AAAA-MM-JJ"},"chaine":["…"]}
```
- `parametres.date` facultatif. Absent : la dernière date où le joueur a une carte (`date_resolue: true`).
- Date refusée : format incorrect, jour inexistant du calendrier (`date_invalide`), future ou antérieure à 2018 (`date_hors_plage`).
- Identité (Option B, inchangée) : l'identifiant du joueur est relu en base depuis `session_id` (`_nils_fiche_active_compte`). Un identifiant forgé donne `refus / identite_non_prouvee` ; une fiche de session différente `session_fiche_differente` ; un compte incohérent `compte_incoherent`.
- Lecture : transaction `set transaction read only`, requête à modèle fixe, paramètres seuls (aucun texte libre dans le SQL).

## 2. Enveloppe de sortie (CC-2)
`statut` : `ok` · `partiel` (fiabilité faible : habitudes insuffisantes) · `vide` (aucune carte) · `refus` · `indisponible` · `erreur`. `fiabilite` : `forte | moyenne | faible` (extension : `moyenne` est nouvelle pour cette capacité). `limites[]`, `manques[]`, `couverture`, `sources[]` (métadonnées de trace, à ne jamais citer), `suggestions[]` = pistes facultatives, `conclusions_autorisees[]`, `conclusions_interdites[]`, `duree_ms`, `trace{lecture_seule:true, appels_llm:0, ecritures:0, contrat}`.

## 3. `resultat` (nils.m2.carte)
| Champ | Contenu |
|---|---|
| `contrat` | `{nom, version, extensible:true}` |
| `date_demandee`, `date_analysee`, `date_resolue`, `perimetre` | `federal` ou `club` |
| `fiabilite`, `index_du_jour{valeur,texte}` | index du joueur ce jour-là |
| `tours[]` | un élément par tour de l'ensemble du jour (voir §5) : `tour_num, date, nb_trous, score_brut (null si trou relevé), score_ajuste, vs_par, parcours{par, nb_par3/4/5, slope, cr, course_handicap, repere}, trous{joues, releves, manquants, numeros_releves}, index_joue{valeur,texte}` |
| `neuf_trous` | vrai si un tour a moins de 18 trous |
| `qualite` | `trous_releves, nb_habitudes, habitudes_suffisantes (≥ 6), nb_habitudes_index_joue_exact, etalonnage_approx, ordre_trous_approx` |
| `index_joue` | `statut exact | estime | indisponible`, `disponibilite`, `reason_code`, `valeur`, `texte`, `ecart`, `ecart_texte`, `mention` (« index joué estimé ») |
| `niveau_au_par` | lecture complémentaire ; `citable` vrai seulement si l'index joué est indisponible ; `texte`, `fourchette_texte` |
| `divergence` | `presente`, `verdict_k2`, `classe_au_par`, `classe_whs`, `consigne` |
| `cles` | `{K1…K7, …}` : blocs normalisés (§4) |
| `pistes_facultatives[]` | `{signal, codes[], obligatoire:false}` |
| `chiffres_citables[]` | `{id, texte, unite}` : liste fermée |
| `limites[]`, `conclusions_interdites[]` | voir §7 |

## 4. Bloc de clé (K1…K7 et suivantes)
`{disponibilite, statut, reason_code, raison, regle, faits, textes}` ; une clé à sous-blocs (K3) porte `sous_cles{K3a, K3b}`.
- `disponibilite` : `disponible` | `indisponible` | `non_calculable`.
- `statut` (seulement si disponible) : `declenche` | `non_declenche`.
- `faits` : valeurs numériques brutes (pour le calcul, pas pour la citation). `textes` : chaînes pré-arrondies françaises (virgule décimale, signe « + » ou « − »), seules citables.
- Clés actuelles : K1 index joué et écart à l'index ; K2 verdict du jour face aux habitudes (au par ou WHS) ; K3 coups perdus ou gagnés par type de par (K3a face aux habitudes, K3b face au niveau de l'index) ; K4 répartition des résultats par trou (doubles, gros trous) ; K5 écart entre tours ; K6 coups à gagner pour le niveau du dessous ; K7 pistes de questions.

## 5. Ensemble du jour
La fonction renvoie tous les tours de l'épreuve qui compte un tour à `date`, jusqu'à cette date. Une carte de 2 jours (14 et 15/11) donne 2 tours : une réponse sur « le 15 novembre » prend `tours[]` dont `date = 15/11`, pas la somme. Fédéral prioritaire sur club le même jour.

## 6. États de donnée
| État | Sens | Exemples |
|---|---|---|
| `disponible` | calculé | K1 à K6 d'une carte 18 trous complète |
| `indisponible` | la donnée manque ou est insuffisante | habitudes < 6 (K3a, K6, K2 au par), index joué non stocké, repère absent |
| `non_calculable` | la méthode ne s'applique pas | 9 trous (K1, K2, K3b, K6, niveau), un seul tour (K5), palier plancher (K6) |
Raisons : `reason_code = missing_9_holes_reference` pour tout 9 trous (jamais de repère 18 trous, jamais de score doublé).

## 7. Conclusions interdites
Toujours : classement, champ, coups gagnés, cause affirmée, conseil technique, niveau au par présenté comme index joué ; désigner un secteur responsable depuis la carte seule ; nommer une source technique (base, table, repères fédéraux, fonction, palier) ; poser une question de suite obligatoire ; citer un chiffre hors `chiffres_citables`.
Conditionnelles : « sans double » si au moins un double ou un gros trou (`K4.sans_double_autorise = false`) · contre-performance absolue si `divergence` et lecture WHS dans les habitudes · présenter comme exact un index joué estimé ou un verdict `whs_estime` · présenter un trou relevé comme un gros trou ou donner le score brut · comparer à des repères 18 trous ou citer un index joué sur 9 trous · comparer aux habitudes si moins de 6 parties · citer le niveau au par tant que l'index joué est disponible.

## 8. Extensibilité (K8 à K12)
Ajout seulement, jamais de retrait ni de changement de sens en version 1.x. Une nouvelle clé reprend la forme du §4 et ses `textes` sont recensés automatiquement dans `chiffres_citables` (identifiant `Kn.chemin`). Le consommateur ignore les clés inconnues. Une clé qui change un interdit existant ou le sens d'une valeur impose la version 2.0.0.

## 9. Garanties
Zéro écriture, zéro appel de modèle, aucun chiffre calculé ou arrondi par l'enveloppe (les textes viennent de la base ; seuls les textes des tours sont mis en forme à l'identique). Les chaînes `sources` et `trace` sont des métadonnées techniques : le conducteur ne les cite jamais.

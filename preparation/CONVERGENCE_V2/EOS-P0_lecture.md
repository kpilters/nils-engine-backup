# EOS-P0 : lecture des quatre copies (« Appels » et enveloppes)

03/12/2026. DEVOS, mandat ZEUS, GO 3 ; D-167, D-168. Branche `eng/v2-acces`. Lecture seule, analyse statique : rien exécuté sur n8n ou base, rien commité.
[V] lu sur pièce (copies du 03/12 01:05 UTC, candidat v0.4.2-r du dépôt) ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

Copies : « Appels » `Qsg…` = `QsgMYbHgIoSNeYG2`, `C8…` = `C8GrPyxjt2ZQcyGs`, `ahN…` = `ahNoCB9QJL9cEMRG`, `sTx…` = `sTxAGrW9Zt5mpnQn`.

## 0. À retenir

- **Q4 : oui, sur le code lu** (non démontré) : après D et publication de `ahN…`, un tour qui émet `eos.rechercher` obtient des fiches, sous les conditions du §4.
- **Ce n'est pas une recherche** : « Appels » jette la question et demande toujours les 15 mêmes codes.
- **`EOS_RECETTE_PLAN.md` est à corriger** : son §0 (refus probable) et son écart (1) sont infirmés ; son banc P1 (codes choisis, refus témoins « question libre », « code hors liste », « 16 codes ») est impossible à travers « Appels ».

## 1. « Appels » vers `eos.rechercher` [V]

**Ni transmission ni traduction : remplacement.** Nœud « Préparer les appels » : si `capacite = eos.rechercher` et sans fixture de banc, cible `ahN…` et `parametres = { codes: CODES_FICHES }` (liste fermée du §3). `question` et `theme` envoyés par le conducteur sont abandonnés ; `garde_budget` n'est pas transmis.

Envoyé : `v: 1`, `requete_id`, `capacite`, `but` (justification de l'appel), `chaine` (+ `conducteur`), `profondeur: 1`, `sujet_id`, `budget {ms: 8000, appels_llm_max: 0}`, `joueur {membre_id}`, `parametres {codes}` ; `simulation` en banc seulement.

**Enveloppe `ahN…`, nœud « Lire l'appel (CC-1) »**

| Reçoit et lit | `v = 1`, `capacite = eos.rechercher`, `parametres.codes` (tableau de 1 à 15, format `^(ST\|TM)[0-9]{2,3}$`), `requete_id` (80 car.), `sujet_id`, `chaine`. `joueur`, `budget`, `but`, `simulation` ne sont pas lus |
|---|---|
| Refuse | `version`, `capacite_inconnue`, `codes_absents` (plus `recherche_libre_indisponible_en_recette` si `question` non vide), `trop_de_codes`, `code_hors_format`, `aucun_code_du_manifeste` |
| Ne refuse pas | code bien formé hors manifeste mêlé à des codes admis : `manques: code_hors_manifeste:<code>`, statut `partiel` au mieux |

| Réponse (CC-2) | Contenu |
|---|---|
| Refus | `statut: refus`, `resultat: null`, `manques`: motifs, `trace.etape: contrat` ; pas de lecture en base |
| Lecture en échec | `indisponible` ou `erreur`, `manques: lecture_impossible` |
| Écart d'intégrité (une fiche suffit) | `statut: erreur`, `integrite_non_conforme:<code>` ou `code_hors_manifeste:<code>`, aucune fiche |
| Succès | `ok`, `partiel` (`fiche_absente:<code>`) ou `vide` ; `resultat {demandes, rendues, fiches[code, fiche_id, domaine, titre, texte, sha256, nb_caracteres, integrite]}` ; sources marquées non publiques, non restituables |

Appel en base : `public.recette_fiches_lire($1::text[])`, transaction en lecture seule.

Au retour, « Lire la réponse » revérifie chaque fiche (`fiche_id`, `sha256`, `integrite`, texte non vide) ; sinon `erreur`, `fiche_non_conforme_au_manifeste`. Puis conversion en `resultat.passages` (1 080 car. au plus avant préfixe de suite, `source: fiche_eos`, `id`: code, `reformulable_sens_garde`) et `ne_pas_citer` = codes. Les empreintes des deux manifestes forment le même ensemble (15) [V].

## 2. `C8…` : paramètres et signatures

**« Appels » vers `C8…`** [V] : pour `eos.consulter` et `eos.exercices`, `parametres` est recopié sans changement, avec `joueur.membre_id` (`identite.membre_eos`, à défaut `banc-conducteur`) et `budget {ms: 8000, appels_llm_max: 0}`.

**`C8…` vers la base** [V pour les appels ; types déduits des conversions écrites, signatures réelles en base NV]

| Capacité | Appel positionnel |
|---|---|
| `eos.consulter` | `public.kg_consulter($1 intention, $2 symptome, $3 causes::text[], $4 questions_posees::text[], $5 membre, $6 lieu, $7 index::numeric, $8 materiel::text[])` ; `$3`, `$4`, `$6`, `$7`, `$8` : vide devient NULL. Retour jsonb. Jointure `public.kg_exercice` sur `noeud_id = r->'exercice'->>'id'` |
| `eos.exercices` | `public.kg_classer_exercices($1 cause, $2 membre, $3 lieu, $4 index::numeric, $5 materiel::text[])` ; `$3` à `$5` : vide devient NULL. Lignes avec `exercice_id`, `rang` ; jointure `public.kg_exercice` sur `noeud_id = exercice_id` |
| `eos.rechercher` | `public.parachute_recherche($1 question, $2::vector, $3 profil, $4::int = 6, $5::int = 6, $6 theme ou NULL)` ; inatteignable depuis « Appels », et garde à constante fausse |
| simulation de banc | `public.nils_banc_fonction_absente('x')` ; `pg_sleep(1)` sous délai de 50 ms |

Contrôles d'entrée : `intention` dans `raconter, comprendre, sentrainer, chiffres, autre` ; `symptome` et `cause` obligatoires et `causes` : `^[A-Z]{1,3}(-[A-Z0-9]{2,12}){1,3}$` ; `questions_posees` : `^Q-[A-Z0-9-]{2,20}$` ; `lieu` dans `'', practice, green, parcours, maison` ; `materiel` : `^[a-z_]{1,30}$` ; `index` numérique ; listes tronquées à 12 ; `membre` : 64 hexadécimaux ou `banc-…`.

Écart [V code] : le conducteur peut produire un `membre_eos` en `pilote-…` en contexte pilote ; `C8…` le refuserait (`membre_invalide`).

## 3. Codes admis par `ahN…` [V]

ST07, ST17, ST23, ST26, ST27, ST52, ST53, ST107, ST136, ST138, ST139, TM02, TM17, TM19, TM20.

## 4. Un tour actuel obtiendrait-il une fiche ?

**Oui** [I, de V], dès lors que « ouverture d'Appels » = écriture D faite et que le conducteur est le candidat v0.4.2-r chargé dans un appelant admis.

Chaîne [V] : le conducteur émet `eos.rechercher` (question technique avec demande de compréhension, ou complément choisi par le modèle) ; « Appels » le convertit en 15 codes ; il lit ensuite `cc2.resultat.passages` sans plafond de nombre vu (1 200 car. par passage).

| Condition | État |
|---|---|
| D écrite (l'appelant admis par « Appels ») | à faire |
| Politique de `ahN…` (absente) admettant « Appels » | [NV] : défaut d'instance. Si SECURITY exige une liste : réglage, aucun nœud |
| `recette_fiches_lire` exécutable par le credential | [D] PG-A1 |
| 15 lignes conformes au manifeste | [NV] |
| Le tour émet bien `eos.rechercher`, hors `simulation.eos_ferme` en banc | dépend du message |
| Délai (12 000 ms pour l'appel, budget du tour) | [NV] |

**Limites** : les 15 fiches arrivent quel que soit le sujet (environ 26 passages et 21 000 car. de fiches [I]) ; effet sur coût, délai, garde budgétaire et qualité de la rédaction [NV]. Aucune pertinence prouvée. Les textes non restituables transitent par les exécutions parentes (conservation : avis SECURITY préalable).

**Plus petit banc** (aucun nœud gelé ni « Appels » modifié), à défaut d'un tour complet, sans modèle : un appelant chargé dans l'emplacement stable envoie à « Appels »
`{ requete_id, chaine: ['banc'], t0, budget_ms, identite: { membre_eos: 'banc-…' }, appels: [{ competence: 'eos', capacite: 'eos.rechercher', parametres: {}, justification }] }`.
Attendu : `resultats[0].cc2.statut = ok`, `eos_fiches.codes_transmis` = 15 codes. Témoin de refus possible : `simulation: { eos_ferme: true }` donne `eos_non_expose_scenario` sans appel. Le banc ne doit rendre que statut, codes et comptes. Les refus propres à `ahN…` ne sont pas atteignables par cette voie ; les tester demanderait un autre appelant de `ahN…`, donc une autorisation distincte. Admission d'un tel banc dans l'emplacement au titre de C+D : SECURITY.

## 5. Mémoire : lecture par `sTx…`

**Chemin** [V] : « Lecture mémoire (décision) » du conducteur (`memoire_e1 === true`, session, `tour_id`, `jeton`) ; appel `memoire.lire` avec `auth_memoire` ; « Cible mémoire (E1) » d'« Appels » (cible `sTx…`, `parametres: {}`, délai 4 000 ms) ; `sTx…` ; `public.carnet_lire_pour_tour($1::text session, $2::bigint tour, $3::uuid jeton)` ; retour dans le champ `memoire`, hors `resultats`.

**Préalables**

1. D écrite.
2. Publication de `sTx…` (autorisation nouvelle de Kris) ; sa liste admet déjà « Appels » seul [V].
3. Appelant fournissant `memoire_e1: true`, session `^s-e1-[a-z0-9_-]{2,90}$`, `tour_id` entier positif, `jeton` UUID ; sinon `session_hors_perimetre_e1` ou `etat_authentifie_absent`. APP-4 [D] (plan EOS, ETAT) : contenu non relu ici.
4. En base : fonction présente [D] PG-A1 ; credential « NILS — Mnémo Lecture — EOS Recette » ; session, tour et jeton reconnus, fixtures synthétiques et bail [NV].
5. Réponse attendue : `ok: true`, `contrat: carnet_lire_v1`. Refus classés : `identite_refusee`, `requete_invalide`, `fiche_non_canonique`.

## 6. Limites

Rien exécuté ; comportement de n8n (politique par défaut, évaluation des expressions) et contenu des bases [NV]. `data` et `debrief` non lus. Côté conducteur, lecture limitée à des recherches ciblées dans `V04_2\src` et le candidat `V04_2R` du dépôt ; sa version chargée dans n8n n'est pas vérifiée. Aucun test (mission sans code).

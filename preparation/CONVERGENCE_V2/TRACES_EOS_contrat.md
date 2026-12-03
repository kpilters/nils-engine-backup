# Traces EOS : six états d'un appel

V2-TR, v1, 03/12/2026, ATHÉNA (GO 3, D-157, D-158). **Statut : proposé. Aucun code écrit, aucun contrat gelé modifié.** Sources : `O1_APPELS_options.md` §4, `E0-H1_appels_EOS.md`, `ENG-09\CONTRAT_V042R_v1.md` §4 et `v1_3.md` §1 et §3, `V04_2R\src\provenance_v04.js`, `noeuds\n_validation.js`, candidat v0.4.2-r (lecture).

## 1. Périmètre

- **Entrées** (lecture de nœuds par leur nom) : appels envoyés (`Préparer les appels`.appels ; `Préparer l'appel du complément`.appels) ; sortie de `Appels (initial)` et `Appels (complément)` ; `reponse_fanzone.passages_utilises` de la réponse servie.
- **Modifiable** : `v0.4 Validation et restitution` (`n_validation.js`), `provenance_v04.js`, un module pur neuf, leurs tests, dans un candidat neuf. **Aucun nœud gelé**, aucun changement d'« Appels », de réponse, de `delta`, de consigne ou d'appelant.
- **Hors périmètre** : accès à EOS ; trace de la lecture mémoire (même maillon, non corrigée ici) ; échecs internes à « Appels » qu'il ne rend pas.

## 2. Règles, par appel EOS et par passage (première qui s'applique)

| Condition vue par le code | État | Motif (liste fermée) |
|---|---|---|
| aucune capacité `eos.*` dans la liste envoyée | `non_sollicite` | `non_prevu`, `ecarte_avant_envoi`, `complement_non_accepte` |
| appel dans la liste, nœud d'appel non exécuté | `non_sollicite` | `noeud_non_execute` |
| sortie sans tableau `resultats`, erreur « cannot be called by this workflow » | `appel_refuse` | `refus_politique` |
| sortie sans `resultats`, « Workflow is not active » | `erreur_technique` | `sous_workflow_inactif` |
| sortie sans `resultats`, autre erreur ou forme inconnue | `erreur_technique` | `appel_en_echec`, `forme_inconnue` |
| `resultats` présent, résultat de l'appel prévu absent | `erreur_technique` | `resultat_manquant` |
| `cc2.statut = refus` | `appel_refuse` | `refus_competence` |
| `cc2.statut` `indisponible`, `erreur`, absent ou inconnu | `erreur_technique` | `statut_erreur` |
| `cc2.statut = vide`, ou `ok` / `partiel` sans contenu utile (définition v1.3 §3) | `reponse_vide` | `vide`, `sans_contenu_utile` |
| `ok` / `partiel` avec contenu utile | `reponse_obtenue` | aucun |

**`contenu_exploite`** (état du tour, jamais d'un appel) : au moins un `reponse_obtenue` **et** au moins un passage EOS résolu dans les `passages_utilises` de la réponse effectivement servie. C'est une **exploitation déclarée par le modèle**, pas une preuve. Une prescription servie, une question permise ou rendue par EOS ne suffisent pas : `exploitation: non_etablie` (annotation QUALYS, Q-14). Attribution au passage initial ou complément : non établie.

Le message d'erreur sert à classer et n'est **jamais recopié**. La forme réelle de l'élément d'erreur est à établir par DEVOS sur fixture ; non reconnue, elle donne `erreur_technique`, jamais `non_sollicite`. Que les passages numérotés viennent tous d'EOS est à confirmer par DEVOS.

## 3. Trace et compatibilité

```
traces.v04.eos_appels = { version: 'nils.v04.eos_appels@1',
  passages: [ { passage: 'initial'|'complement', acces: 'non_execute'|'repondu'|'refus'|'erreur',
                appels: [ { capacite, etat, motif|null } ] } ],
  etat_tour, exploitation: 'declaree_passage'|'non_etablie'|'sans_objet', incident: bool }
```

- `etat_tour`, par priorité : `contenu_exploite`, `reponse_obtenue`, `reponse_vide`, `appel_refuse`, `erreur_technique`, `non_sollicite`. `incident` vrai dès qu'un passage a été refusé ou a échoué, même si l'autre a réussi.
- `acces` décrit le passage même sans appel EOS prévu.
- Drapeau : `savoir_modele_v04`, aucun drapeau neuf. Place : après `provenance`, avant `latence` ; `chiffres` reste dernière. Exception isolée : `{ version, erreur: 'trace_indisponible' }`.
- Motifs de journal : `v04:eos:appel_refuse`, `v04:eos:erreur_technique`.
- **Couverture : liste fermée conservée, pas de `non_abouti`** (la piste d'O1 §4 n'est pas retenue). Un appel EOS tenté sans résultat est « sollicité sans rien d'utile » : `non_couvert` (v1 §4 ; v1.3 §3, erreur comprise). Le code actuel compte les appels dans les résultats et publie `non_sollicite` : **défaut d'implémentation**. Correction : entrée facultative de `tracerProvenance` signalant l'appel tenté ; clés de `provenance` inchangées ; un `couvert` obtenu à l'autre passage prime. TP-05 reste vert, aucun attendu modifié.
- Lecture par QUALYS : un `non_couvert` avec `etat_tour` `appel_refuse` ou `erreur_technique` ne dit **rien** de la couverture du sujet ; le compter à part.

## 4. Critères et tests (hors ligne, fixtures synthétiques)

| N° | Cas | Attendu |
|---|---|---|
| TE-01 | aucun appel EOS (dont : autre compétence seule) | `non_sollicite`, couverture `non_sollicite` |
| TE-02 | refus au passage initial | `appel_refuse`, `incident`, motif, couverture `non_couvert` |
| TE-03 | initial réussi, complément refusé | `etat_tour` du succès, `incident` vrai |
| TE-04 | sous-workflow inactif ; erreur autre ; forme inconnue ; résultat manquant | `erreur_technique`, motif exact |
| TE-05 | `cc2.statut` refus, indisponible, erreur | selon §2 |
| TE-06 | `vide` ; `ok` sans contenu utile | `reponse_vide` |
| TE-07 | passage, prescription seule, question seule, sans passage déclaré | `reponse_obtenue`, `non_etablie` |
| TE-08 | passage déclaré et résolu ; numéro hors plage ; réponse de repli | exploité ; non ; non |
| TE-09 | refus d'un passage sans appel EOS prévu (mémoire seule) | `non_sollicite`, `acces: refus`, `incident` |
| TE-10 | message d'erreur porteur d'une sentinelle (identifiant, texte joueur) | sentinelle absente des traces et du journal |
| TE-11 | drapeau éteint ; exception forcée | sortie identique à l'octet ; autres traces intactes |

Non-régression : TP-01 à TP-05 (TP-06 à TP-14 si la base porte `provenance@2`) restent verts. Mutation à QUALYS : revenir au comptage par résultats doit faire échouer TE-02.

## 5. Lire les campagnes antérieures (sans les renoter ni les rouvrir)

| Trace ancienne | Lecture |
|---|---|
| ni `eos.*` au plan, ni complément EOS accepté | non sollicité |
| `eos.*` prévu ou complément accepté, résultat EOS présent dans les compétences | lire son statut selon §2 |
| `eos.*` prévu ou complément accepté, **aucune** entrée EOS | **indéterminé** (étiquette de lecture, pas un septième état) ; `couverture_eos = non_sollicite` n'y vaut rien |
| exécution examinée montrant le refus | appel refusé (prouvé : 251911, 251949, 252631) |
| `passages_utilises` vide ou `eos.resultats = 0` | n'établit ni absence d'appel ni absence de ressource EOS |

Rapporté par E0-H1 [déclaré] : 31 tours publics attendaient EOS, 2 refus prouvés, 29 indéterminés. Les constats conversationnels restent valables dans les conditions des essais (D-158) ; aucune conclusion sur la valeur d'EOS ne peut en être tirée.

## 6. Ouvert

- **TR-1** : la clé `eos_appels` ajoute une trace ; une ligne d'avenant AV-1 (à joindre à K13-1) est-elle requise ? Recommandation : oui. Décideur : ZEUS, ou Kris si AV-1 l'exige. **Ouvert.**
- **TR-2** : base du candidat (`main`, `provenance@1`, ou branche de l'étape 2) : ZEUS. Le candidat importé n'est pas modifié sur place.
- **TR-3** : anomalie `appel_en_echec` côté appelant (avec APP-4) : mission distincte.
- Effort indicatif DEVOS : 0,5 à 1 jour-agent [hypothèse].

# ENG-07 — Garde budgétaire du conducteur : appels de modèle indirects (compétences)

- **Version** : v1, 30/11/2026. **Auteur** : ATHÉNA. **Cadre** : GO 3, mandat de ZEUS ENG-07, D-075 (principe 6), D-078 (évaluation réelle prioritaire ; un appel modèle de compétence n'est plus un arrêt ; seul le plafond arrête).
- **Statut** : contrat de développement, **non gelé**. Les points marqués **[OUVERT]** demandent l'arbitrage de Kris (§6) ou de ZEUS.
- **Statuts des faits** : [V] lu dans le dépôt par ATHÉNA ; [D] déclaré par une source (citée) ; [I] inconnu. Aucun test, aucune commande exécutés.

## 0. Sources et limite de lecture

| Source | Statut |
|---|---|
| Nœuds « Garde budget (rédaction) » et « (reprise) » du candidat **v0.4.0** (`engine/conducteur/V04_28-11/candidat/workflow_conducteur_v0_4_0_cand.json` l. 691-717) : arrêt l. 50-51 du code, lecture de `Appels (initial)` et `Appels (complément)`, aucun nœud aval ne lit `$('Garde budget …')` ni `garde_budget_resultat` | [V] |
| Même code dans le candidat **v0.4.1 `715e4388…`** (`eng/q-v041-r2`) | [D DEVOS, `preparation/K2/campagnes/NOTE_APPELANT_CAMPAGNE.md` §4] |
| Les gardes viennent de l'export gelé sans modification (`V04_28-11/build/assembler_candidat.js` : seuls « Préparer la rédaction » et les nœuds v0.4 sont touchés) | [V] pour v0.4.0 ; « 45 nœuds gelés identiques » en v0.4.1 [D D-080] |
| `contrats/CONTRAT_CONDUCTEUR_CANDIDAT_v0_4_ET_CRITERES_v1.md` §2 l. 48 : `garde_budget.tarifs_indirects` déjà prévu (`{ haiku, sonnet, embedding_usd_par_million }`, lu dans `supervision.ia_tarifs` ; absent = refus) ; §5 l. 211 `traces.couts` | [V] |
| **Sources `engine/conducteur/V04_1/` absentes de la branche `eng/s2-campagnes`** | [V] : tout numéro de ligne v0.4.1 ci-dessous est à reconfirmer par DEVOS sur `eng/q-v041-r2` |

## 1. Compétences de l'Alpha et appels de modèle déclarés

| Compétence | `appels_llm > 0` ou `modele` non embedding ? | Source |
|---|---|---|
| `data` (analyse de carte, M2) | Non : `appels_llm:0` au contrat | [V `contrats/CONTRAT_DATA_ANALYSE_CARTE_M2_v1.md` l. 16] |
| `debrief` (RPC `proto_*`, lecture) | Non, « sans modèle » | [D `preparation/ENG-04/ECARTS_RECETTE_PRODUCTION_v1.md` l. 73] |
| `eos.consulter`, `eos.exercices` ; `eos.rechercher` (recette, 15 fiches) | Non : 0 LLM, 0 embedding | [D ENG-04 l. 60, 94 ; D `PREPARATION_INTEGRATION_COMPETENCES_RECETTE_v1.md` l. 22] |
| `memoire` (E1, `carnet_lire_pour_tour`, SQL) | Non | [D ENG-04 l. 57] |
| `calendrier` | **Oui : 1 appel Haiku déclaré** (`MODELE_DECLARE.calendrier` dans Appels de recette) ; branche à `null` en recette (`non_isole_en_recette`, EC-09) | [D PREPARATION_INTEGRATION l. 17, 49] |
| Hors Alpha, à venir : `regles` (1 Sonnet), `conseil.decider` (à inventorier), EOS ouvert (embedding, déjà tarifable) | Oui | [D même source §1.4-1.6] |

**Effet du blocage actuel.**
- Sur l'inventaire déclaré de l'Alpha, aucune compétence branchée ne déclare d'appel modèle : le blocage est aujourd'hui **latent**. Les répétitions à blanc ne l'ont pas exercé, parce que les bouchons rendent `appels_llm = 0` [D `REPETITION_A_BLANC.md` l. 15-16].
- **Risque [I]** : un appel `calendrier.*` refusé par Appels de recette porte-t-il quand même le `modele` déclaré ? Si oui, chaque tour qui sélectionne le calendrier s'arrête en `GARDE_BUDGET`, alors qu'aucun appel n'a été fait. Ce point est à vérifier dans le code d'Appels de recette (absent du dépôt) ou au premier tour réel.
- Le blocage devient **certain** dès qu'une compétence modèle est branchée (calendrier isolé, règles, conseil). La conversation est alors interrompue et ses mesures sont perdues (NOTE_APPELANT_CAMPAGNE §4), ce qui est contraire à D-078.
- **Fait aggravant [V]** : la garde s'exécute **après** `Appels (initial)` et `Appels (complément)`. Quand elle s'arrête, l'appel indirect est **déjà payé** ; l'arrêt ne fait qu'empêcher la rédaction, donc la mesure. L'arrêt n'économise rien.

## 2. Règle cible (drapeau `cout_indirect_v04` allumé)

Pour chaque résultat `r` de `Appels (initial)` et `Appels (complément)` :

1. **Embedding** (`r.embedding_paye === true` ou `modele` contenant « embedding ») : **inchangé**. Le coût vaut `tarif_embedding_usd_par_million × jetons.entree`, et l'arrêt s'applique si le tarif ou les jetons manquent.
2. **Appel modèle indirect** (`Number(r.appels_llm||0) > 0`, ou `r.modele` non vide et non embedding). On pose `n = max(1, Number(r.appels_llm)||0)` : un modèle déclaré compte au moins un appel, jamais zéro.
   - **(a) Tarif** : `garde_budget.tarifs_indirects[r.modele]` existe (clé = identifiant **exact** du modèle) **et** `r.jetons.entree` et `r.jetons.sortie` sont des nombres finis ≥ 0. Alors `cout = (entree × T.entree + sortie × T.sortie) / 1e6`. Les jetons de cache rendus (`cache_lecture`, `cache_ecriture`) sont comptés au tarif d'entrée, sauf tarif `cache_lu` ou `cache_ecrit` fourni. Base : `tarif`.
   - **(b) Forfait** : sinon, si `garde_budget.forfait_indirect_usd` est un nombre fini > 0, alors `cout = n × forfait`. Base : `forfait` (estimation).
   - **(c) Arrêt** : sinon, arrêt avec **le message actuel inchangé** : `appel de modèle indirect non tarifé (<compétence>) : coût inconnu`. La détection `garde_indirect_non_tarife` de l'appelant (`mesurer.js` l. 47) reste ainsi valable.
3. **Validité** : une entrée de `tarifs_indirects` **utilisée** dont `entree` ou `sortie` n'est pas un nombre > 0 provoque un arrêt (`tarif indirect invalide (<modèle>)`), sans repli silencieux sur le forfait. Un `tarifs_indirects` qui n'est pas un objet vaut absent. Un forfait ≤ 0, non numérique ou non fini vaut absent.
4. **Plafond par requête** : le coût indirect entre dans `engage`, comme aujourd'hui pour l'embedding. Les contrôles existants s'appliquent sans changement : `depense + engage + prevu + reserveReprise ≤ plafond_passe_usd`, `≤ restant_usd`, enveloppe ≤ 5 USD, `go_ref`, fraîcheur 15 min, configuration de rédaction. Si le total dépasse, c'est l'arrêt actuel.
5. **Trace** : `garde_budget_resultat.indirect` reçoit le détail, et `traces.v04.cout_indirect` (aucun texte) prend la forme `{ version: 'nils.v04.cout_indirect@1', etape, total_usd, estime: bool (au moins un forfait), appels: [{ competence, capacite, modele, base: 'tarif'|'forfait'|'embedding', n, jetons_entree, jetons_sortie, jetons_mesures, cout_usd }] }`. La valeur est celle de la **dernière** garde exécutée du tour : le même coût est vérifié par rédaction et par reprise, mais il n'est jamais additionné deux fois.
6. **Hors périmètre** : empêcher l'appel indirect **avant** qu'il ait lieu. Cela demanderait une nouvelle version d'Appels de recette ; c'est signalé, non traité. Sont aussi hors périmètre la lecture de `supervision.ia_tarifs` par le conducteur (c'est l'appelant qui fournit), le changement du modèle de rédaction et le changement de la règle d'embedding.

## 3. Où coder

- **Les deux gardes sont gelées** ([V] v0.4.0 ; [D] v0.4.1). On ne peut pas reprendre la voie d'ENG-06 telle quelle, parce qu'un nœud placé **après** la garde ne peut pas annuler l'exception qu'elle lève. La voie retenue est donc un **aiguillage**, sur le motif « (base) » déjà employé (`Préparer la rédaction (base)`, `Requête OpenAI (rédaction) (base)` [V]) :
  1. Le nœud gelé devient « **Garde budget (rédaction) (base)** », avec un code, un `id` et des paramètres identiques. Même traitement pour la reprise.
  2. Un nœud IF « **v0.4 Coût indirect ? (rédaction)** » est inséré après `Requête OpenAI (rédaction)`. Il lit le drapeau **validé** par `drapeaux.js`, à la même source que les autres nœuds v0.4 (DEVOS indique laquelle) ; il ne lit jamais le champ brut. Faux : « (base) ». Vrai : un nouveau nœud Code « **Garde budget (rédaction)** » (module `garde_cout_indirect.js`).
  3. Les deux branches rejoignent `Rédaction NILS (OpenAI)`. Même montage pour la reprise, vers `Reprise (OpenAI)`.
  4. Le nouveau nœud reprend l'intégralité des contrôles de la base. Chaque ligne recopiée porte la référence de sa ligne source. Seul le traitement du §2.2 à §2.5 diffère.
- **Drapeau éteint : transparent**. Le code gelé s'exécute tel quel, sans appel de modèle ajouté ni trace `cout_indirect`. Le décompte passe de 51 à **55 nœuds**, avec deux renommages.
- **V-0** : inchangé, drapeau éteint. Les tests V-0 rejouent la chaîne du gel. DEVOS vérifie qu'aucun test ne lit la garde par son ancien nom.
- **Liste fermée** : on ajoute `cout_indirect_v04` (utilisable en recette, pas réservé au banc), et `VERSION_DRAPEAUX` passe de `@3` (D-079) à `@4`. **[OUVERT, K-1]**
- **Condition de retrait (D-075, principe 6), toutes requises** :
  1. K-1 adopté, et V-0 non exigé pour le candidat suivant (K-3 d'ENG-06, s'il est tranché).
  2. Les tests du §4 passent.
  3. Au moins une campagne en recette, drapeau allumé, comporte un appel indirect réel tracé dans `cout_indirect`. L'écart entre le coût tracé et la consommation relevée chez le fournisseur est publié par QUALYS. Le seuil est **[OUVERT, K-2]**.
  4. Le candidat suivant intègre la règle du §2 **directement** dans la garde, sans « (base) » ni drapeau.
  - Retrait sans objet : si aucune compétence modèle n'est branchée dans l'Alpha, le drapeau reste éteint et est retiré avec son nœud.
- **Option écartée** : modifier directement la garde gelée. Ce serait possible seulement si Kris lève V-0 (K-3) et si la qualification cesse d'exiger l'identité des nœuds gelés. Ce n'est pas recommandé avant la fin de QUAL-V041.

## 4. Contrat de développement (DEVOS)

**Base** : le candidat corrigé `715e4388…` (`eng/q-v041-r2`). Sources dans `engine/conducteur/V04_1/`, sur cette branche seulement.

| Fichier | Changement |
|---|---|
| `src/garde_cout_indirect.js` (nouveau) | La règle du §2 ; fonction pure `coutIndirect(resultats, garde_budget) → {total, appels, arret?}`, testable hors n8n |
| `src/noeuds/n_garde_budget.js` (nouveau) | Le code du nœud (paramètre `ETAPE`), qui recopie les contrôles de la base et appelle le module |
| `src/drapeaux.js` | `cout_indirect_v04` ; version `@4` |
| `src/noeuds/n_validation.js` | `traces.v04.cout_indirect` si le drapeau est actif ; lecture de `$('Garde budget (reprise)')` si elle a été exécutée, sinon de `(rédaction)` ; absent si le drapeau est éteint |
| `build/assembler_candidat.js` | Renommages « (base) », IF et nouveaux nœuds, connexions |
| `tests/` | Tests ci-dessous ; preuves, manifeste, empreinte du candidat, rapport `RAPPORT_ENG-07.md` |

**Tests hors ligne (fixtures synthétiques)** :

| # | Cas | Attendu |
|---|---|---|
| T-1 | V-0 : drapeau éteint, 187 tours et fixtures existantes | Sorties identiques à `715e4388…` ; pas de `cout_indirect` ; messages d'arrêt identiques |
| T-2 | Drapeau allumé, aucun appel indirect | `garde_budget_resultat` identique à la base, sauf `cout_indirect` (total 0, `appels` vide) |
| T-3 | **Tarifé accepté** : `modele` présent dans `tarifs_indirects`, jetons 1000/200, tarif 1/5 | Accepté ; `indirect = 0,002` ; compté dans `cumul_reel_usd` ; base `tarif` |
| T-4 | Forfait : modèle sans tarif, `appels_llm = 2`, forfait 0,01 | Accepté ; 0,02 ; `estime = true` |
| T-5 | Tarif présent sans jetons, avec forfait / sans forfait | Forfait / arrêt |
| T-6 | **Sans tarif ni forfait** | **Arrêt**, message de la base à l'identique ; l'expression de `mesurer.js` l. 47 le reconnaît |
| T-7 | **Plafond par requête** : l'indirect fait passer le total juste au-dessus, puis juste au-dessous, de `plafond_passe_usd` | Arrêt « coût prévisionnel … > plafond » / accepté |
| T-8 | Valeurs invalides : forfait 0, négatif, `NaN`, chaîne ; entrée de tarif sans `sortie` ou à 0 ; `tarifs_indirects` non objet | Absent ou arrêt `tarif indirect invalide`, selon le §2.3 |
| T-9 | Embedding, drapeau allumé puis éteint | Inchangé ; jamais tarifé par `tarifs_indirects` |
| T-10 | `modele` non embedding avec `appels_llm = 0` ou absent | `n = 1` |
| T-11 | Rédaction puis reprise | Coût vérifié deux fois, tracé une seule fois |
| T-12 | Drapeau hors liste ou version | Refus selon la règle existante ; `cout_indirect_v04` accepté hors banc |
| T-13 | Réversibilité : allumé puis éteint | Sortie de « (base) » |
| T-14 | Topologie | Les deux nœuds « (base) » ont un code, un `id` et des paramètres identiques au gel (empreinte par nœud) ; 55 nœuds ; les autres nœuds gelés sont identiques |
| T-15 | `cout_indirect` | Aucun texte de message ni identité |

**Critères d'acceptation hors ligne** : T-1 à T-15 passent ; les 140 tests existants et le banc CONT (98 cas) passent sans régression ; le candidat est reproductible (empreinte stable sur deux assemblages) ; `V04_28-11/` et `contrats/` sont intacts. Ensuite : avis SECURITY sur le diff, puis requalification **différentielle** par QUALYS.

**Appelant de campagne** (`preparation/K2/campagnes/`, lot à rattacher par ZEUS) :
1. `Paramètres` : ajouter `tarifs_indirects` (lus en lecture seule dans `supervision.ia_tarifs`, `motif` = identifiant exact du modèle) et `forfait_indirect_usd`. Ce champ est distinct de `forfait_competence_llm_usd`, ou bien le remplace : **[OUVERT, ZEUS]**.
2. `Préparer` : les recopier dans `garde_budget`. La garde de campagne continue de refuser un `garde_budget` venu du corps de la requête.
3. Profils : `demo` et `demo_selection` reçoivent `cout_indirect_v04: true` ; `eteint` reste tout éteint (référence, donc arrêt maintenu).
4. `Mesurer` : utiliser `traces.v04.cout_indirect.total_usd` lorsqu'il est présent, **à la place** de `nLlm × forfait`, sans double compte. Le registre porte `cout_competences_estime_usd` et un indicateur d'estimation ; la détection `garde_indirect_non_tarife` est conservée.

## 5. Dépendances

- ENG-07 s'appuie sur `715e4388…` après le cycle de correction n° 1. Choix de **[OUVERT, ZEUS]** : intégrer ENG-07 avant la requalification complète, ou le livrer comme candidat suivant. L'étiquette de version (`0.4.1-cand` avec nouvelle empreinte, ou `0.4.2-cand`) suit ce choix. Recommandé : après QUAL-V041-r2, en candidat suivant.
- Lignes `supervision.ia_tarifs` des modèles indirects en EOS Recette : écriture réservée à Kris (§6, K-3).
- Vérification [I] du §1, `modele` sur un appel refusé : DEVOS ou premier tour réel.

## 6. Points pour Kris (à joindre à K2-1)

- **K-1 [OUVERT]** : ajouter `cout_indirect_v04` à la liste fermée, avec la ligne d'avenant AV-1 suivante : « coût des appels de modèle indirects compté par tarif (`tarifs_indirects`) ou par forfait (`forfait_indirect_usd`), sous le plafond par requête ; arrêt maintenu sans l'un ni l'autre ; nœud v0.4 derrière un aiguillage, garde gelée renommée « (base) » ; éteint : V-0 inchangé ; retrait : ENG-07 §3 ». **Recommandé : oui.**
- **K-2 [OUVERT]** : nature et valeur du forfait. Un forfait est une **estimation** : le plafond est respecté *au regard de l'estimation*, pas du coût réel. Recommandé : un forfait au moins égal au coût d'un appel au plafond de sortie du modèle déclaré le plus cher, avec priorité au tarif mesuré. Le seuil d'écart estimé/réel de la condition de retrait (3) est aussi à fixer.
- **K-3 [OUVERT]** : inscrire dans `supervision.ia_tarifs` (EOS Recette) les tarifs des modèles indirects (Haiku déclaré pour `calendrier`), sous leur identifiant exact.
- **K-4 [OUVERT]** : avenant au contrat v0.4 §2 l. 48 (contrat non gelé, réserve R-1). Les clés de `tarifs_indirects` deviennent l'**identifiant exact du modèle** (au lieu de `haiku`, `sonnet`), on ajoute `forfait_indirect_usd`, et l'embedding reste dans `tarif_embedding_usd_par_million` (existant). La raison : une clé de famille masquerait un changement de modèle (M6).

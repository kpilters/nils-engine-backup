# INT-G1 — Garde budgétaire du conducteur et lecture des filtres du Calendrier

- v1, 04/12/2026, ATHÉNA, mandat ZEUS (D-463, sous D-458 et D-462). Statut : contrat de développement, **non gelé**.
- [V] lu par ATHÉNA ; [D] déclaré ; [I] inconnu. Aucune exécution. `V04_2R_RC\candidat\` ni ouvert ni listé.
- Réf. C = `engine\conducteur\V04_2R_RAC\candidat\workflow_conducteur_v0_4_2r_rac_cand.json` (SHA-256 `8b00b568…905` [D D-459]).

## 1. Comportement établi

**La garde** [V C l. 691-693 rédaction, l. 706-708 reprise]. Pour chaque résultat de `Appels (initial)` et `Appels (complément)` : embedding : tarifé par `tarif_embedding_usd_par_million` ; sinon `appels_llm > 0` ou `modele` non vide : arrêt `appel de modèle indirect non tarifé (<compétence>) : coût inconnu`. Elle ne lit ni `tarifs_indirects` ni forfait. La règle ENG-07 (`preparation\ENG-07\`) n'est ni dans C (`cout_indirect` absent) ni dans le candidat `V04_2R` (`tarifs_indirects` absent) [V]. Le signalement de DEVOS est **confirmé à la lecture**.

**La voie directe ne passe pas par la garde** [V topologie]. Les gardes n'ont qu'une entrée chacune (`Requête OpenAI (rédaction)` / `(reprise)`, l. 1513-1531). La voie directe va `Appels (initial)`, `Choisir la voie`, `Voie directe ?`, `Sortie` (l. 1013-1033, 1371-1387). Condition existante (l. 235), décrite et non modifiée : `demande_simple`, **un seul** résultat, `calendrier`, statut `ok` ou `vide`, `texte_valide.texte` présent.

| Tour | Effet de la garde |
|---|---|
| Voie directe | non traversée ; réponse rendue |
| Aucun appel, ou aucun résultat avec modèle (compétences coupées, refus du Calendrier avant modèle) | passe |
| Calendrier avec modèle, hors voie directe : demande non simple, second besoin, statut `indisponible`, `refus` ou `erreur` après lecture des filtres | **arrêt après l'appel payé** ; tour libéré par l'entrée |
| Complément qui appelle le Calendrier après une première rédaction | arrêt à la rédaction suivante, rédaction et filtres déjà payés |

Conséquence : avec `identite_imposee_porte: false` (livré), la copie appelle le modèle puis rend `indisponible` [V sources de la copie] : tout tour Calendrier s'arrête. La voie directe suppose ce drapeau ouvert, sous les conditions d'INT-C1 §3.

## 2. Suivi du coût : **non exact aujourd'hui** [V `engine\entree_pilote\src`]

1. Voie directe : `n_preparer_cloture.js` ne chiffre que les `etapes`. Il n'y en a aucune : le tour est enregistré à **0 USD, coût réputé connu**, alors qu'un modèle a été payé.
2. `n_construire_appel.js` ne fournit pas `garde_budget.tarifs_indirects` : « Appels » (INT-D3) refuse le Calendrier avant appel (`tarif_indirect_absent`).
3. Tour libéré (arrêt de garde, erreur) : `tour_liberer` n'écrit aucun coût. La dépense est perdue pour le cumul et le tour suivant n'est pas refusé.
4. La copie rend `tokens_in/out = 0` quand l'usage manque (`n_sortie_cc2.js` l. 83) ; une erreur d'exécution de la copie donne dans « Appels » `appels_llm = 0` alors qu'un appel a pu partir.
5. En voie directe, aucun plafond par tour n'est contrôlé : seul le restant avant réservation (> 0,05 USD) l'est.

## 3. Voies

| Voie | Touche | Jugement |
|---|---|---|
| (a) sans nœud gelé : faire rendre à « Appels » `appels_llm: 0` / `modele: null`, ou déguiser en embedding | « Appels » | **Interdit** : masque un appel et fausse le coût. Aucun autre champ ne fait admettre l'appel par la garde. Aucune voie (a) n'ouvre la rédaction. |
| (b) entrée pilote : fournir le tarif, compter le coût indirect, déclarer inconnu ce qui l'est | `engine\entree_pilote\` seul | **Nécessaire dans tous les cas.** Rend la voie directe utilisable avec un coût compté. N'ouvre pas la rédaction après Calendrier. |
| (c) avenant aux deux gardes gelées | conducteur, 2 nœuds | Seule voie qui ouvre la rédaction. Deux formes : ENG-07 (aiguillage « (base) », drapeau, 55 nœuds sur sa base d'alors, forfait) ; ou **minimale** : dans les deux gardes, ajouter avant l'arrêt le cas `tarifs_indirects[modele]` avec jetons mesurés > 0, coût ajouté à `engage` ; sinon arrêt au message inchangé ; ni forfait ni autre changement. Rompt l'identité avec le gel : requalification différentielle. Product Owner. |
| (d) Calendrier sans lecture par modèle (filtres fournis ou par code) | copie, compréhension | Écartée : `parametres.comprehension` refusé, parité non établie, changerait le comportement conversationnel. |

## 4. Recommandation

**Faire (b) maintenant, sans toucher au conducteur, et soumettre au Product Owner l'avenant (c) minimal comme décision séparée.** La première conversation peut avancer sur la voie directe et les tours sans modèle indirect. Tant que (c) n'est pas arbitré, les autres tours Calendrier échouent après paiement : à annoncer dans la procédure unique, sans règle conversationnelle nouvelle.

**Choix ouverts**
- **O-1 [OUVERT, Product Owner]** : avenant (c) minimal aux deux gardes. Recommandé : oui. Sa rédaction et son développement attendent la réponse.
- **O-2 [OUVERT, Product Owner / ZEUS]** : coût des tours libérés. L'écrire demande une fonction d'état (migration) : non recommandée maintenant. Entre-temps, proposé à la procédure : après tout `erreur_conducteur`, le pilote arrête la session et rapproche la consommation chez le fournisseur.
- **O-3 [OUVERT, ZEUS]** : voie directe sans plafond préalable par tour (§2.5). Proposé : l'accepter pour le pilote (un appel, 400 jetons de sortie au plus), avec un plafond côté fournisseur.

## 5. Mandat DEVOS (prêt) : INT-G1-D, voie (b)

**Chemins** : `engine\entree_pilote\` (`src`, `build`, `tests`, `candidat` régénéré, `NOTICE.md`). Hors ligne, données inventées. Aucun changement au conducteur, à « Appels », à la copie, à la Passerelle ni au schéma.

1. `Paramètres pilote` : constante `modele_filtres` (emplacement ; même valeur que dans « Appels » et la copie).
2. `Construire l'appel` : `garde_budget.tarifs_indirects = { [modele_filtres]: { entree: max(T.entree, T.cache_ecrit), sortie: T.sortie } }`, `T` étant le tarif déjà lu, **seulement si** `modele_filtres` est le modèle de ce tarif. Sinon refus avant réservation (`tarif_indirect_inconnu`). Aucun tarif en dur, aucune requête nouvelle.
3. `Préparer la clôture`, pour chaque entrée `competence` de `journal.appels` (initial et complément) :
   - coût compté si `appels_llm = 1`, `modele` clé exacte des tarifs fournis, `mesure = true`, `jetons.entree > 0` et `jetons.sortie > 0` ;
   - zéro si `appels_llm` vaut 0 ou est absent, sans `modele`, hors cas suivant ;
   - **`cout_inconnu`** dans tous les autres cas, dont : `calendrier.*` avec motif `cc2_invalide…`, modèle différent de la clé (variante datée comprise), `appels_llm > 1`, embedding.
4. Le coût s'ajoute à l'unique entrée `cout` (aucun `cout_usd` sur les entrées `competence` : pas de double compte). Un tour inconnu garde la règle existante (tour suivant refusé).
5. `NOTICE.md` : limites §2.3 et §2.5, et le fait que le coût indirect est un **majorant** (tarif d'entrée le plus fort, cache non détaillé).

## 6. Critères vérifiables

| # | Attendu |
|---|---|
| C-1 | `tarifs_indirects` présent, bonne clé, valeurs du §5.2 ; `modele_filtres` absent ou différent : aucune réservation, aucun appel |
| C-2 | Voie directe inventée, jetons 1000/200, tarif entrée 2, sortie 10, écriture de cache 2,5 : `cout_usd = 0,0045`, connu |
| C-3 | Étapes conducteur et compétence dans un tour : somme exacte, chaque coût une fois |
| C-4 | Chaque cas inconnu du §5.3, jetons 0 ou absents compris : `cout_inconnu` ; jamais zéro réputé connu |
| C-5 | Refus avant modèle ou compétence sautée : coût indirect nul, non inconnu |
| C-6 | Les 12 essais existants passent [D 12/12] ; assemblage reproductible ; empreintes de C, de « Appels » et de la copie inchangées |
| C-7 | Hors ligne, code de `Choisir la voie` et des gardes extrait de C, résultats inventés : condition directe vraie et topologie sans garde ; rédaction avec `appels_llm = 1` : arrêt au message du §1 |

Ensuite : QUALYS vérifie C-1 à C-7 ; l'avis unique couvre l'entrée modifiée. **Non établi [I]** : exécution dans n8n ; conservation de `journal.appels` jusqu'à la sortie du candidat en voie directe (à vérifier en C-7) ; nom de modèle réellement rendu par le fournisseur (s'il diffère de la clé : coût inconnu, conversation arrêtée) ; égalité du tarif lu et du tarif saisi dans la copie.

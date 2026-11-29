# EVOLUTIONS_DIFFEREES_CONTRAT_TRANSVERSE_v1

**Version** 1.0 · 25/11/2026 · champs et mécanismes **différés** sur décision de Kris (GO T6 : « ne pas élargir le périmètre T6 ; documenter les champs et mécanismes différés »). Rien de cette liste n'est implémenté en T6.

## 1. Nature des informations (C3 / R10 — arbitrage « nature des chiffres »)
Étendre CC-2 pour typer chaque information : `officielle | calculee | declaree | hypothetique | illustrative | recommandee`.
- Un chiffre `illustrative` (exemple pédagogique clairement fictif) cesserait d'être traité comme une statistique inventée par la règle « chiffre introuvable » ; un chiffre `recommandee` (dosage de conseil : minutes, balles) serait distingué d'un fait de jeu. Aucune exemption numérique arbitraire (unité, seuil, absence de DATA) n'est introduite en T6 : la distinction viendra du typage, pas d'heuristiques.
- Toucherait : contrats CC-2 des enveloppes, « Préparer la rédaction » (déclaration par le rédacteur du type de chaque chiffre dans `chiffres_utilises`), `Valider` (contrôle par type). C'est une évolution de contrat, hors refonte du socle.

## 2. `nature` du résultat dans CC-2 (R11)
`nature: exercice | competition | carte | fait_calcule | passage` porté par chaque résultat CC-2. En T6, la nature est déduite de la capacité **en un seul endroit** du validateur (table `NATURE_RES`) ; dès que les enveloppes la portent, la table disparaît. Les anti-redites s'appuieront en plus sur la pertinence conversationnelle (synthèse, redemande, retour explicite du joueur — exemptions déjà en place).

## 3. Provenance communicable vs traçabilité interne (§ 3 du GO)
Chaque information applicable porterait : référence de l'entité concernée ; date et périmètre temporel ; nature (§ 1) ; **provenance métier communicable** (fédérale, classement officiel, déclaré par le joueur, cartes du joueur, calendriers publiés) ; **traçabilité technique interne non communicable** (`sources[]` actuel : fonctions, tables, fiches). La citation de source n'est plus interdite globalement : seule la référence technique interne reste tue. En T6, l'approximation est : `manques[]` et libellés de `calculs_conducteur` = communicables ; `sources[]` = interne.

## 4. Question de compétence généralisée (C1)
`question{id, texte, reponses[]}` dans CC-2 pour toute compétence (aujourd'hui : EOS seulement, drapeau `question_eos_permise`). Sans objet immédiat depuis que les questions ne sont plus contingentées, mais utile au suivi de parcours (état T3).

## 5. Calculs déterministes par compétence (C2/D6)
Extension du catalogue `calculs_conducteur` à l'arrivée de chaque compétence : écart de places au Mérite, jours avant une compétition, écart entre deux scores, compte de compétitions. Chaque calcul : libellé + valeur + provenance, versé au contrôle de fidélité.

## 6. Anti-redite M2 (L3C)
Rappeler la carte analysée (`derniere_analyse_carte`) n'est pas une redite quand le joueur y revient : exemption à écrire dans la couche B au moment du branchement M2 (constat M01#2 du banc T5).

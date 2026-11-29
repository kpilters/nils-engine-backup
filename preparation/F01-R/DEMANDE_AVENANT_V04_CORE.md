# Demande d'avenant au contrat v0.4 — à transmettre à CORE (D-046)

Préparée par ZEUS le 29/11/2026. Kris transmet ce texte à la session CORE, dans le même envoi que son prompt de passation (`PASSATIONS_PROMPTS_v2.md`), les questions Q-C1 à Q-C10 d'ATHÉNA (`extraits/EX-1A_CORE_CONVERGENCE.md` §17) et le prompt de QUALYS (`preparation/QUAL-SOCLE-01/QUESTIONS_JEV_CORE.md`).

## Avant l'envoi : le point `memoire` (vérifié par ZEUS)
Kris a demandé si l'Alpha a réellement besoin de `memoire`, que la feuille de route placerait en bêta B1.
- **Le plan v3.2 l'inclut dans l'Alpha A1** [V `C:\NILS\cadrage\PLAN_IMPORT_NILS_ENGINE_v3_2.md` l. 98] : « les compétences déjà intégrées : `data`, `debrief` en lecture, `eos` sur fiches fermées, `memoire` en lecture ». B1 reprend « la mémoire à leur niveau actuel » (l. 108).
- **Deux options pour Kris** :
  - **(a) Garder `memoire` en lecture dans A1**, comme le prévoit le plan. L'avenant doit alors résoudre E-1 **et** E-2.
  - **(b) Retirer `memoire` de A1** et la reporter en B1. Cette modification du périmètre A1 revient à Kris. E-2 cesse alors de bloquer l'Alpha, mais **E-1 reste nécessaire**, puisqu'il conditionne l'activation de toute nouveauté de v0.4.
- **Recommandation de ZEUS : (a).** La lecture `memoire` E1 est déjà qualifiée en recette. La retirer ferait de l'Alpha une régression par rapport au conducteur v0.3.2, alors que la mémoire est un marqueur fort de NILS. Le coût de E-2 se limite à un drapeau de contrôle du contexte (EX-1A §7).
- Si Kris retient (b), supprimer la partie E-2 du texte ci-dessous.

## Texte à coller dans la session CORE

```
DEMANDE D'AVENANT — CONTRAT DU CONDUCTEUR CANDIDAT v0.4 (461dccd6…)

Contexte : le programme NILS ENGINE reprend sous la coordination de ZEUS. Kris accepte
une proposition d'avenant au contrat v0.4, LIMITÉE à la résolution des écarts E-1 et E-2
que tu as déclarés (LISEZMOI_CONDUCTEUR_v0_4_0_cand.md §7). Aucune autre ligne du contrat
n'est rouverte. Ce n'est pas un GO d'import, ni de développement, ni d'essai.

Analyse transmise par ZEUS (à confirmer ou corriger) :
- E-1 et E-2 ne sont pas des défauts d'implémentation : ils viennent d'une tension interne
  au contrat. Il exige à la fois (i) un comportement identique au conducteur gelé v0.3.2
  quand les nouveautés sont désactivées (V-0), (ii) v = 2 pour les activer, alors que le
  nœud gelé refuse toute valeur autre que 1 (E-1), et (iii) un point de contrôle unique pour
  toutes les lectures, alors que le carnet reste lu par le nœud gelé (E-2). La ligne V-1
  « lecture hors du point de contrôle = 0 » n'est donc pas tenable à la lettre.
- Voie qui préserve le gel, identifiée par ATHÉNA : rendre contractuelle l'enveloppe v04
  que tu utilises (E-1), et ajouter un drapeau de contrôle du contexte mémoriel (E-2).

Ce qui est attendu de toi, dans un fichier
PROPOSITION_AVENANT_v0_4_E1_E2_<AAAA-MM-JJ>.md, déposé dans ton dossier NILS SHARED :
1. Le texte exact des lignes du contrat touchées, avant et après. Aucune autre ligne.
2. Pour E-1 : la règle contractuelle de l'enveloppe v04 (champ, valeurs, comportement
   quand elle est absente), et la preuve que V-0 reste tenu.
3. Pour E-2 : le drapeau de contrôle du contexte (nom, valeur par défaut, effet), et la
   nouvelle formulation de V-1 qui reste vérifiable.
4. L'effet sur les 97 tests hors ligne et sur l'empreinte daf83f8b… : faut-il une nouvelle
   empreinte ?
5. L'effet sur la lecture memoire E1 (compte et fiche courante, rôle de lecture, aucune
   écriture), qui fait partie de l'Alpha A1 du plan v3.2.
6. Les risques de régression, et ce que JEV doit contresigner.

Règles : statuts [VÉRIFIÉ] / [DÉCLARÉ] / [INCONNU] pour chaque affirmation. Aucun secret,
aucune donnée de joueur réel, aucun attendu de corpus scellé. Ne modifie pas le contrat
lui-même : c'est une proposition. ATHÉNA en vérifiera la cohérence, JEV contresignera si
besoin, Kris tranchera et gèlera.
```

## Suite prévue
1. Réception de la proposition dans NILS SHARED.
2. Lecture par ATHÉNA (sous RC-DP) : cohérence avec le contrat commun R4/AIG v2 et CC-1/CC-2.
3. Contresignature de JEV si les critères V-0 et V-1 changent.
4. Arbitrage et gel par Kris, consignés dans `DECISIONS.md`.

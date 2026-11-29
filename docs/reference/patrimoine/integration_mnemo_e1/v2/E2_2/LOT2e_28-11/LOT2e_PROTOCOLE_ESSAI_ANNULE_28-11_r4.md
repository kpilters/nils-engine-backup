# Lot 2e — protocole de l'essai annulé r4 (CORE, 28/11/2026) — liste blanche ASCII
**Statut : PRÉPARÉ, NON EXÉCUTÉ, NON RATIFIÉ.** Remplace en entier le protocole `bb437dc4…` et ses révisions r2/r3 (prédicat par exclusions, profil Recette/Production, T3e). Seule l'empreinte identifie une version.

## 1. Fichier
`LOT2e_ESSAI_ANNULE_prefixe_reserve_NON_LANCE_r6.sql` — SHA-256 `7ba2d7772c696a0dd5368829dd37213c57004e37552a794a0fb44e08815bd758` (remplace `d68c5a29…` ; l'ancienne référence `a0347799…` est supprimée de ce protocole). Un seul bloc `DO` terminé par une exception ; syntaxe PL/pgSQL contrôlée localement (analyseur PostgreSQL, 28/11). Aucun `VALIDATE CONSTRAINT`, aucune donnée historique modifiée.

## 2. Prédicat (C-2e-1, verdict SECURITY v4 §2) — un seul pour tous les environnements
`check (fiche_id is null or fiche_id = '_compte' or (char_length(fiche_id) between 1 and 100 and fiche_id ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$')) not valid`
Comparaison avec le prédicat positif v5 (UUID minuscule | FICHE-… | SYNTH-FICHE-…, ≤ 64) : la liste blanche de SECURITY est **plus large** (accepte `9abc`, `a_b`, UUID en majuscules) et **plus simple**, sans classe de locale (intervalles de points de code). Elle est retenue. Conséquences : la distinction Recette / Production tombe (le profil Production plus étroit, UUID minuscule seul, devient un durcissement facultatif, hors lot) ; la ligne historique du tour 9100015 (`E1A10000-…`, majuscules) **est conforme** : la question « décision sur la ligne héritée » est close ; `NOT VALID` est conservé par prudence de verrou et parce qu'aucun `VALIDATE` n'est joué ici (décision distincte).
`|` est refusé : les composants de `event_id` (`membre|fiche|composant|objet|tour|rang`) ne peuvent donc pas être ambigus côté `fiche_id` ; `membre_id` est protégé par les gardes de P1/P3/P5/P6/P8, la clé d'objet par son format. P2 n'est pas modifiée (alternative : encodage préfixé par la longueur, écartée car elle modifierait le corps ratifié).

## 3. Mesures en lecture seule le 28/11 (EOS Recette, aucune écriture)
- Dix tables portent `fiche_id` (neuf de type texte + `recette_fiches_eos`, de type uuid) : valeurs non nulles 1 / 3 / 15 / 49 / 4 / 0 / 54 / 40 / 18 / 15 ; **valeurs hors prédicat : 0 dans les dix** ; valeurs contenant `|` : 0.
- Table de vérité évaluée sur la base (expressions seules) : les **43** valeurs de la liste T3d sont refusées, les **12** valeurs de T3f sont acceptées (UUID 36 caractères, 100 caractères, `a_b`, `9abc`, `A.b:c-d`, UUID majuscules, `_compte`, `FICHE-…`, `SYNTH-FICHE-…`). Refusés notamment : U+00A0 en tête et au milieu, U+200B, U+FEFF, U+0085, U+2028, `chr(1)`, `chr(27)`, `chr(127)`, U+FF3F+`compte`, U+200B+`_compte`, `|`, `/`, `%`, `\`, 101 caractères, NFD, Cyrillique, chiffres arabes, emoji, tabulation, LF/CR de fin. Cette évaluation ne remplace pas l'essai : il insère réellement.
- Limites : vérifié sur PostgreSQL 17.12, base ICU en-US ; le prédicat n'utilise aucune classe de locale (intervalles ASCII) ; relevé « hors prédicat = 0 » à refaire en lecture seule avant tout dépôt sur une autre base (EOS PROD, Fanzone) : arrêt si ≠ 0 (C-2e-4).

## 4. Séquence et critères
| Phase | Contenu | Réussite |
|---|---|---|
| Préconditions | 57 tours ; 64 contraintes ; empreinte 69dde66c ou 379d73d7 ; séquence 88 ; **0 valeur hors prédicat** ; 3 `_compte` / 3 NULL ; ids fixtures libres ; contrainte absente | sinon arrêt |
| AVANT | `_x` accepté (absence de réservation), retiré | accepté |
| Ajout | contrainte `NOT VALID` ajoutée | 65 contraintes ; `convalidated = false` ; lignes inchangées (md5) ; définition contient `_compte` |
| T1–T2, T3a–c | `_compte` accepté ; `_x`, `_`, `_COMPTE`, `_compte2` refusés (23514, bonne contrainte) | conformes |
| T3d | **43** valeurs refusées (total attendu consigné) | `T3d_refuses = 43`, aucune acceptée à tort |
| T3f | **12** valeurs acceptées | `T3f_acceptes = 12`, aucune refusée à tort |
| T4–T7 | NULL accepté ; identifiants ordinaires acceptés ; UPDATE vers `_x` refusé, vers `_compte` accepté ; 57 lignes et séquence 88 intactes | conformes |
| Retrait | fixtures et contrainte supprimées | empreinte des contraintes = départ |
| Fin | exception `RESULTAT_ESSAI_2E_PREFIXE_RESERVE` : rollback forcé | `verdict_essai = CONFORME`, `conditions_d_arret_declenchees = []` |
Verrous, avant/après, critères d'arrêt : inchangés (r3 §5–§6) : `lock_timeout 3 s`, relevé commun + E1-13 v2 avant et après, arrêt au premier test faux.

## 5. Alignement amont (C-2e-5)
P1 applique le même prédicat (refus propre `fiche_invalide` au lieu d'une exception 23514) ; P3, P5, P6, P8 appliquent le même contrôle sur la fiche reçue, la clé `^[a-z0-9][a-z0-9_-]{0,63}$` et l'absence de `|` dans `membre` : voir `L6_EBAUCHE_SQL_NON_APPLIQUE_NON_RATIFIE_r6.sql`.

## 6. Ce que l'essai ne démontre pas
Rien sur le conducteur, JEV ni L6. La contrainte refuserait aussi des identifiants hors liste blanche que d'autres écrivains directs auraient posés : d'où le relevé C-2e-4 avant tout autre environnement.

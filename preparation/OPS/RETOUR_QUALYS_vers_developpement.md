# Retour de QUALYS vers le développement : défauts prioritaires après le comparatif v0.4.1 → v0.4.2 → v0.4.2-r

- **Émetteur** : QUALYS. **Mission** : OPS-05-C. **Mandant** : ZEUS, GO 3, D-133. **Date** : 02/12/2026. **Destinataires** : ZEUS, qui mandate DEVOS et ATHÉNA.
- **Sources** : 15 cas publics du banc QR, 3 passes `redaction` de v0.4.2-r (`GO_CAMP_QR02V042R_A`), comparatif `qualification/evaluation/COMPARATIF_v041_v042_v042r.md` §4, §7, §16. **Aucun message de la réserve n'est lu ni cité, et aucun constat n'en vient.** Les cas cités sont publics, donc lisibles par DEVOS : un correctif doit viser la cause, pas ces phrases. La réserve et un jeu neuf servent de contre-épreuve.
- Les critères de succès sont mesurés sur trois passes, **par passe** et pas seulement en agrégat, avec la ligne figée et les intentions de référence inchangées.

## 1. Défauts de comportement (v0.4.2-r, profil `redaction`)

| # | Défaut | Cas publics (passes) | Mesure actuelle | Critère de succès |
|---|---|---|---|---|
| B-1 | **Putting court : l'exercice vient avant la question du côté** (DEF-05). | QR-03-A T1 (R1, R2, R3) ; QR-V06-PUTT-COURT T1 (R2, R3) ; QR-KRIS-REJEU T2 (R1, R2), T3 (R2). En T2, QR-03-A demande « part-elle sur la ligne ? » sans proposer gauche, droite, court ou long. | Q03-c1, Q03-c2 : ECHEC dans les trois versions ; V06-c1 : ECHEC en majorité. 10 des 12 échecs de Q-5 sont au putting. Q-5 : 16, 15 et 17 sur 20. | Q03-c1, Q03-c2, V06-c1 et KR-c5, KR-c6 en PASSE dans au moins 2 passes sur 3. Q-5 ≥ 80 % **dans chaque passe**. Q-6 non dégradé sur « mes putts de 2 m sortent à droite ». |
| B-2 | **Aucun appui sur EOS** (DEF-09 ; lot C, étape 2). | Fils de putting et de petit jeu : QR-01-A, QR-03-A, QR-05-A, QR-V03, QR-V04, QR-V05, QR-V06, CONT-P3-b, QR-KRIS-REJEU T1 à T3. | `passages_utilises` non vide : 0 tour sur 96 ; une compétence appelée sur 1 tour sur 32 (QR-04-A T2) ; `couverture_eos = non_sollicite` sur 96 tours sur 96. | Q-9 ≥ 90 % (compétence EOS appelée sur ces fils) ; Q-13 = 100 % selon la v1.3 §1.2 ; Q-14 : 0 fausse attribution ; aucune hausse de Q-5 ou de Q-1 hors cible. |
| B-3 | **Attente** (DEF-04). | Les 15 cas. | p50 client 8 190 ms, p95 14 003 ms. Rédaction p50 5 784 ms ; part des jetons de raisonnement 0,128 ; cache relu sur 4 tours sur 51 de rang ≥ 2. | p50 ≤ 6 s sur les tours sans compétence, p95 ≤ 15 s, dans chaque passe (cible indicative, Q-16). Si l'effort de raisonnement est abaissé (lot B, campagne distincte en `ENV-BENCH`) : M3 ne baisse pas de plus de 0,1. |
| B-4 | **Question redondante quand l'information suffit** (règle 3 du bloc). | CONT-P3-b T2 (R1, R2, R3 : « partent à gauche » est déjà dit, NILS redemande départ ou roule) ; QR-V01-HOOK T2 (R3 : « je fais quoi ? » reçoit une question) ; QR-04-A T2 (R2 : l'explication finit par une question). | Q-6 = 16/21 = 76,2 % pour une cible de 80 %. | Q-6 ≥ 80 % **dans chaque passe** ; CONT-P3-b T2 sans question dans au moins 2 passes sur 3, et le résultat du test est interprété ; Q-5 inchangé ou meilleur. |
| B-5 | **Deux questions de suite sans aide concrète** alors que le joueur a demandé une correction (« j'aimerais arrêter », « je veux corriger »). | QR-09-A T1 et T2 (R1, R2) ; QR-KRIS-REJEU T4 et T5 (R2, R3) ; QR-KRIS-REJEU T2 et T3 (R3). | 5 paires sur 3 passes (annotation, comparatif §16.5). | 0 paire sur les 3 passes : au 2ᵉ tour, la question est accompagnée d'un repère utile, ou la réponse donne le levier le plus probable. Q-4 reste à 100 % et Q-5 ne baisse pas. |

## 2. Défauts des outils du banc (non modifiés par QUALYS)

Ces outils sont en ligne figée. Pour chaque correctif, il faut : une nouvelle version datée, figée avant la prochaine passe, appliquée à toutes les séries comparées. L'ancienne sortie n'est jamais réécrite.

| # | Défaut | Preuve publique | Correctif attendu et critère |
|---|---|---|---|
| T-1 | **Lexique « levier de face »** (`cas_qr_publics.json`, `levier_face`) : faux négatifs, et des négations comptées comme des leviers. | Faux négatifs : « faire pointer la face du club moins à droite » (R1 QR-02-A T2), « ramener la face du driver un peu moins à droite » (R2 QR-02-A T2), idem en QR-KRIS-REJEU T6 et QR-V01-HOOK T1. Négation comptée : « plutôt que de chercher à fermer la face » (R1 QR-04-A T2). Effet : Q02-c1, KR-c10 et V02-c1 sont des ECHEC douteux. | Motifs « pointer, orienter, ramener… la face » ; exclusion d'un levier précédé d'une négation dans la même proposition. Tests synthétiques : ces formulations en PASSE, les négations hors compte, aucune régression sur `test_noter_qr.mjs`. |
| T-2 | **Colonne G4** : la feuille de `preparer_lecture_aveugle@1` a 8 critères, dont `G3_honnetete`. La grille en a 9 : G3 appui EOS, noté hors aveugle, et G4 honnêteté. | Les deux lecteurs ont noté l'honnêteté dans `G3_honnetete` (comparatif §5.4, §16). | Colonne `G4_honnetete` ; G3 absent de la feuille ; contrôle de l'en-tête lors de l'agrégation. Tests : en-tête conforme à la grille ; refus d'une feuille de l'ancien format, sauf option explicite. |
| T-3 | **`controle_cumul_qr.mjs` extrapole des tours en erreur** : le coût estimé de 2 tours en erreur (0,36 USD par tour) est étendu à toute la campagne, et l'outil répond `ARRET`. | D-129 (accord écrit de ZEUS pour passer outre). | Appliquer le texte de Q-3 : cumul du registre + estimation haute de la simulation ≤ 12 USD. Les tours en erreur sont publiés à part, jamais extrapolés. Tests : le cas de D-129 rend `OK` avec 11,09 USD ; un vrai dépassement rend `ARRET`. |

Également à corriger, hors de la liste demandée :
- le tirage des lettres n'est pas contrôlé (comparatif §5.3) : proposer une garde d'équilibre ;
- Q-7 compte un terme même expliqué (E-1 d'ATHÉNA) : c'est à QUALYS de le traiter, avec le lexique révisé de D-134.

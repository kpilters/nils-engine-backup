# ETAT — NILS ENGINE (état courant)

Tenu par ZEUS. [V] vérifié ; [D] déclaré ; [I] inconnu. Historique : `preparation\ARCHIVES\ETAT_historique_jusqu_au_2026-12-03.md` et `ETAT_2026-12-03_avant_D-323.md` (non relus au démarrage).

## Reprise (03/12/2026, D-338 à D-353) — aucune délégation en cours

- **Cadre** : doctrine `preparation\MAINTENANCE\DOCTRINE_NILS_FACTORY.md`. Local : autonomie. Recette : GO GR-A jusqu'au 10/12, 0,50 USD ; MN-A en sommeil. Aucun GO de comparaison, K-J1 non accordé. Production et sensible : rien sans accord.
- **Priorités (Kris)** : (1) premiers essais conversationnels GraphRAG ; (2) comparaison ENGINE avec et sans JEV FLASH/FOCUS.
- **GraphRAG, bloqué** : fidélité non conforme sur les six fonctions (données, droits, RLS conformes), L-2 non faite (D-339). Contrôle complémentaire `GRAPHRAG\FID2\` suspendu (doute D-221, D-343). Règle de reprise : `GRAPHRAG\GR-FID2_regle.md` (D-344). QUAL-GR-D3 attend le fichier du comptage.
- **ENGINE/JEV, prêt jusqu'au GO** : banc S1 v1.1 accepté hors ligne (D-345) ; règles QUAL-J v3 + R4 + R5, script `@5` non figé (D-353) ; page du GO v2 (D-348), texte B.6 à compléter ; avis SECURITY (D-347, D-352).
- **Calendrier** [E] : GO le 07/12, campagne le 14/12 (limite 15/12), marge d'environ un jour.
- **En attente de Kris** : K-1 à K-4 (D-344) ; `GRAPHRAG\D3\comptage_kris.txt` ; ligne tarifaire ; développement hors ligne du lecteur d'exécutions (D-350, D-352). Plus tard : GO unique ; historique de `eng/v2-releve`.
- **Après réponse** : QUALYS (FID2, QUAL-GR-D3), SECURITY, POSÉIDON (séance de lecture), P-6, publication de `C8…` au plus tard le 10/12. ENGINE : contrat du lecteur, B.6, Q-LAN.
- **À la clôture** : effacer `scratchpad\jevhl\`, `echdep_heph\`, `devos_fid2\t1` à `t4`.

## Git [V jusqu'à D-337 ; D sur la suite]

- Copie principale sur `main`. Non commités : `.claude\*` (laissés à Kris), `preparation\GRAPHRAG\D3\` et `FID2\` (non qualifiés).
- Arbre `.worktrees\v2-releve` (`eng/v2-releve`) : S1, adaptateur et banc (`f21c3a7`), non fusionné ; fusion ou envoi bloqués (noms de données JEV dans l'historique : arbitrage de Kris).
- Arbre `.worktrees\app4` : travaux MNÉMO, non fusionnés.
- Ne pas commiter : `.claude\*`, `etudes\ATLAS-E02`, `.worktrees`.

## Recette

- `C8GrPyxjt2ZQcyGs` : état `1b13e9c8…faa3`, inactif, non publié ; P-1, P-2, P-4, P-5 satisfaites ; P-3, P-6 manquent.
- Sept comptes SYNTH-E1 : bail 2099, échéance non exécutée ; fiche valable jusqu'au 17/12.

## Chantiers

| Chantier | État | Suite |
|---|---|---|
| GraphRAG | installé ; fidélité non conforme sur les fonctions | reprise sous K-1 à K-4, L-2, P-6, publication, essais |
| ENGINE/JEV | étape 0 et banc acceptés hors ligne | outils distants, GO unique (visé 07/12), campagne |
| MNÉMO | PSYCHÉ ; MN-A en sommeil | échéance SYNTH-E1 après vérification |
| EOS, F01 à F03 | rattachés au GraphRAG et à l'hybride | — |

## Exigences produit à tenir

- Exercice restitué mot pour mot seulement s'il est demandé ou justifié par le diagnostic (D-214).
- Anti-recopie : seuil non définitif ; une réécriture au plus (A-3).

## Budget [D]

`ENV-QUALYS` 5,936486 USD sur 15 ; `ENV-BENCH` 0 sur 15 ; plafond OpenAI 50 USD par mois.

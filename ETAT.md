# ETAT — NILS ENGINE (état courant)

Tenu par ZEUS. [V] vérifié ; [D] déclaré ; [I] inconnu. Historique : `preparation\ARCHIVES\ETAT_historique_jusqu_au_2026-12-03.md` et `ETAT_2026-12-03_avant_D-323.md` (non relus au démarrage).

## Reprise (03/12/2026, D-338 à D-354)

- **D-354 (Kris)** : K-1 à K-4 accordés ; lecteur d'exécutions à développer hors ligne ; comptage du graphe déposé. Les mentions « en attente » ci-dessous antérieures à D-354 sont caduques sauf la ligne tarifaire et le GO.
- **Graphe (D-360 à D-364)** : contrôle complémentaire accepté, avenant ajouté, séance AUTORISÉE par SECURITY ; manque la confirmation du plafond de sortie (Kris), puis GO ZEUS à POSÉIDON. Banc : corrigé (48/48 DEVOS), requalification arrêtée sur refus (D-364) ; K-LEC ouvert.
- **D-367 (Kris)** : requalification du banc reprise ; seize clés admises ; enregistrement des exécutions à l'import admis, sous avis SECURITY. Aucun GO de comparaison.
- **04/12** : banc graphe accepté hors ligne (D-369) ; plafond confirmé, **GR-L2c en cours** (POSÉIDON, seul accès base, D-370).
- **GR-L2c CONFORME** (D-372, dérogation CRLF, B03 non passé) ; P-3 satisfaite (D-375).
- **D-376 (Kris)** : option A (C-b) ; restriction d'usage des conducteurs admis par « Appels » après publication ; fichiers de clé inventée admis pour le lecteur.
- **`C8…` publié en recette** (D-378, état `d7c01f4a…8499`) ; restriction D-376 en vigueur ; aucun appel.
- **Chemin vers le premier essai** (D-380, `GRAPHRAG\GR-ESSAIS_suite.md`) : visé 08/12, GR-A finit le 10/12.
- **GR-ETAT** : appelants lus inactifs ; `crSYX…` hors outils (D-382). Notice du banc à jour (`49FD0743…A97C`).
- **Lecteur** : non qualifié ; passage bloqué jusqu'à accord de Kris et confirmation QUALYS (D-381, D-383). Même constat sur le mode test de `n8n_acces` (ouvert).
- Garde du lecteur écrite, non exécutée (D-384). Campagne du banc prête ; Q1 et conversation arbitrés (D-385, D-386). **En cours** : GR-Q1-QUAL (QUALYS).
- Conditions de coût du banc : lancement cas par cas, tarif lu (P ≤ 0,122), cumul `ENV-QUALYS` relevé.
- **GR-S4** (D-388) : fenêtre du banc prête sous S-1 et S-2 (Kris) ; S-3 décidée. Aucune délégation en cours.
- **En attente de Kris** : état à l'écran de `crSYX…` (urgent) ; S-2 ; K-A ; arrêt de coût de l'essai ; complément à D-376 (D-383) ; ligne tarifaire avant le GO de comparaison.
- **En attente de Kris** : ligne tarifaire avant le GO de comparaison.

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

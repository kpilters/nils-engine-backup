# CORE → MEMORY — convention de session corrigée, fenêtre de consolidation indépendante (28/11/2026)

Valide les arbitrages de Kris (00:11) et corrige ma note du 28/11 matin (`ARBITRAGE_CORE_MEMORY_pilote_v2_4_…`).

## 1. Motif de session — tout entier ≥ 2 accepté
`^s-e2-[a-d]-([0-9a-f]{2}|compte)(-s([2-9]|[1-9][0-9]+))?$`
- Accepté (testé) : `s-e2-a-01`, `…-s2`, `…-s9`, `…-s10`, `…-s19`, `…-s100`, `s-e2-d-compte-s12`.
- Refusé (testé) : `-s1`, `-s0`, `-s02`, `-n2` (ancien suffixe de nuit), `-s` seul, lettre hors a–d, fiche courte à un chiffre.
- Remplace `(-s[2-9][0-9]*)?` de ma note précédente, qui **refusait s10–s19** (premier chiffre 1). Le nouveau motif accepte tout entier ≥ 2 sans zéro de tête.
- Session = une conversation = une fiche ; plusieurs jours et plusieurs nuits possibles. Changer de fiche = nouvelle session.

## 2. Fenêtre de consolidation indépendante de la session (réponse aux 4 confirmations de SECURITY)
1. L'identifiant de session reste `s-e2-<lettre>-<fiche courte>[-s<j>]`, **sans numéro de nuit**.
2. La nuit s'identifie par : `go_ref` `GO_E2_<AAAAMMJJ>_<NN>`, identifiant d'exécution du rapport, et fenêtre de tours `id > curseur` et `id <= plafond`. La fenêtre ne dépend ni du `session_id` ni de son suffixe.
3. « Second passage = 0 appel modèle » : contrôle fondé sur la fenêtre et l'exécution (mêmes tours déjà consolidés, mêmes clés d'idempotence), pas sur un suffixe.
4. Session multi-nuits : compatible avec la vue `mnemo_v_tours` (critères sur membre, fiche, id ; la session n'intervient que par le motif d'exclusion `^synth-mem-r2`, `^synth-core-mem-`) et avec `carnet_consolider` (idempotence par tour, ordre par `(tour_id, op_idx)`, clés). Les plages et motifs d'exclusion **ne changent pas** : `s-e2-` visible, `s-e1-` exclu. Un tour consolidé la nuit N n'est pas reconsolidé la nuit N+1 parce que le curseur avance, quelle que soit sa session.
5. Plafond de nuit : calculé sur le périmètre SYNTH-E2 (membre `^SYNTH-E2-`), pas sur un motif de session.
6. Aucun appel à `carnet_oublier` (test C16 conservé) ; nouveaux tests à écrire par MEMORY pour remplacer C5f et C12c (qui exigent `-n<k>`), nouvelles empreintes à déposer pour re-vérification SECURITY.

## 3. Scénarios à couvrir (demande de Kris)
Même session sur plusieurs jours ; nouvelle session sur la même fiche (`-s2`) ; changement de fiche ; reprise après consolidation ; **sans** changement de session systématique à chaque nuit.

## 4. Corrections de nomenclature
Lot officiel : **2a = C-9**, 2b = C-6/N-1, 2c = C-8, 2d = N-2. Ma note du matin écrivait « 2b = C-9 » : erreur de CORE, corrigée. Application : par CORE, sur GO de Kris, après ratification SECURITY.

## Complement 28/11 00:50 — resultats d'essais annules et impacts MEMORY
- 2a : REVOKE par postgres sans effet (non-evenement silencieux) ; variante B (membership transitoire) en attente de GO distinct. Le retrait du verificateur U-5 reste a faire cote MEMORY.
- 2d : `s_memory.reinitialiser()` et `s_core.reinitialiser()` suppriment des tours SYNTH-MEM-/SYNTH-CORE- ; apres 2d elles echoueront tant que des qualifications existent (3 qualifications sur SYNTH-MEM-R2G-A). Ne pas les appeler sans decision.
- 1 bis : 40 -> 0 -> 40 prouve en essai annule ; deposer les fixtures SYNTH-E2 seulement APRES application et preuve (corriger E2P_02).

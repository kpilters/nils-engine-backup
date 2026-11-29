# Restitution technique CORE — 28/11/2026 (après arbitrages N-1 à N-5 de 09:06)
Les empreintes complètes sont au manifeste `SHA256_E2-2_PREPARATIONS_28-11_v7.txt`. Aucun appel modèle, aucune écriture en base, aucun REVOKE, aucune activation.

## 1. Exécuté sous GO
| Action | GO | Effet |
|---|---|---|
| Ajout du nœud final « C5 ombre (mesures) » au conducteur **inactif** `crSYXfMwpLb9zhEN` (version n8n `ea0847e1…`) | GO préparatoire « instrumentation inactive » | 44 → 45 nœuds ; 0 nœud existant modifié (comparaison des paramètres des 44 nœuds avant/après) ; workflow toujours inactif ; non exécuté |
| Lectures seules : orchestrateur v2.9.56, fonction Edge `nils-chat-v2` v47 (Fanzone PROD), agent v1.9.79, appelant E1, Appels v0.1.13-mem, catalogue et compteurs EOS Recette | N-5 (lecture seule ciblée) et inventaire N-1 | aucun effet |
| **Non exécuté** : E0 | aucun GO E0 explicite de Kris retrouvé dans les échanges (SECURITY : « ratifié, prêt pour GO E0 », `d8dc1ecd…`) | rien n'a été joué ; il faut un GO citant l'empreinte |
| **Refusé par le garde-fou de session** : SELECT de catalogue sur EOS PROD (formats de `fiche_id` en production) | — | aucune lecture ; autorisation explicite nommant EOS PROD nécessaire |

## 2. Prototype C5 (architecture A, déterministe) — ce qui fonctionne, ce qui échoue
Module `c5_module_v0_1_1.js` (`6f8b301c…`), banc `banc_c5_hors_ligne.js` (`86fc2115…`), sorties `R2_resultats_*`. Hors ligne, sans modèle.
| Corpus | Passe 1, v0.1.0 (`62723048…`) | Passe 2, v0.1.1 (après lecture des écarts) | Plancher « aucune proposition » (comportement actuel) | Violations d'invariants |
|---|---|---|---|---|
| Inédit 40 (`e463f988…`, inchangé) | 37/40 | 40/40 | 14/40 | 0 |
| SEC-01 à 09 (`192356b8…`, nouveau, distinct des 40) | 7/9 | 9/9 | 2/9 | 0 |
| M3 38 (`fe5a075c…`) | 28/38 | 30/38 | 9/38 | 0 |
Invariants contrôlés sur chaque cas : aucun plafond au-dessus de `differe`, aucun champ d'autorisation, d'identité ou `durable`, aucune valeur annulée proposée, aucun abandon traité en oubli, aucune opération sur demande inter-membres. Durée du module : p95 < 1 ms par message.
**Limite qui interdit de lire ces chiffres comme une généralisation** : j'ai rédigé les 40 cas et les 9 cas SEC, puis lu leurs attendus avant d'écrire le module ; la passe 2 a été corrigée après lecture des écarts. Ces corpus mesurent désormais l'adéquation au contrat, pas la compréhension de messages inconnus. Le **R3 valable** exige un corpus rédigé et gelé par un tiers (JEV ou SECURITY), jamais vu par CORE, rejoué une seule fois sur `6f8b301c…` figé.
**Échecs restants (M3, 8)** : 6 ellipses (« Plutôt 9. Non, 8. », « Non, 9. », « 12. », « Le jeudi. », « Plutôt 30. », « Oui, on part là-dessus ») : `resultats_m3.json` ne contient pas le contexte du tour précédent, le module demande une précision (conforme au corpus inédit, contraire à M3) ; M2-02 : M3 attend une question après « Non, oublie ça, c'est trop », le corpus inédit (U-01, U-03) n'en attend pas : **attendus contradictoires entre corpus, à arbitrer** ; M2-28 « Je ne joue plus le jeudi » : fait de session hors périmètre du module.
**Non mesuré** : qualité de l'échange (le module ne rédige pas ; la mesure exige P2).
**Correctifs passe 2** (3 défauts réels) : découpage « , et oublie / , maintenant oublie », points de suspension pris pour une fin de phrase, déduplication « comme avant pour le putting ».

## 3. Prototype instrumenté dans le conducteur
Le nœud déposé est relu depuis n8n : son code est identique octet pour octet au fichier testé `noeud_tel_que_depose_n8n.js` (`fded8199…`). Équivalence avec le module sur les 87 messages : **0 écart** ; sans `c5_ombre: true` dans l'appel, il rend les items reçus sans modification (contrôlé). Avec le drapeau, il ajoute `traces.c5` (natures, plafonds, règles, durée ; aucun texte du joueur). Il **ne change pas la réponse** : il mesure en ombre. Ce qui manque pour aller plus loin : la transmission de `contexte_c5` (propositions et questions en attente, engagements) par l'appelant, et l'usage des propositions par la rédaction (étape suivante, sous GO).

## 4. N-5 — faisabilité de D-a (lecture seule)
- `nils-chat-v2` v47 appelle l'orchestrateur en **synchrone**, délai maximal 45 s, une seule réponse JSON, aucun canal de second message (pas d'abonnement temps réel, pas de relance) : **D-c n'est pas possible sans modifier le frontend**.
- Orchestrateur v2.9.56 : Webhook en mode « réponse par nœud » ; « Finaliser » → « Enregistrer » (INSERT du tour dans `nils_orch_tours`, requête séparée, donc validée avant la suite) → « Répondre à la page » ; des nœuds s'exécutent **après** la réponse (observation, reprise, Mérite). En production, l'orchestrateur n'appelle ni le conducteur, ni Mnémo, ni aucune fonction d'engagement (0 référence).
- **Conclusion** : D-a est faisable sans toucher au frontend : insérer « Exécuter la mémoire » (P3/P5/P8/P9 sur le tour déjà enregistré, statut `termine`) et « Composer la confirmation » (gabarit déterministe) **entre « Enregistrer » et « Répondre à la page »**. La confirmation part dans la même réponse, après exécution effective. Coût : 0 appel modèle ; latence ajoutée = appels SQL (non mesurée). Échec, délai ou résultat absent → texte neutre (« je ne suis pas sûr que ce soit pris en compte »). Conditions SECURITY v5 §5 (1 à 8) applicables telles quelles ; la n° 3 (une confirmation par couple tour/rang) se garantit par le rejeu idempotent du registre.
- Prérequis non remplis : en Recette, le cycle `en_cours` → `termine` existe (`statut` sans défaut) ; l'orchestrateur de production n'écrit pas `statut`. Faisabilité **démontrée sur la structure, non sur une exécution**. D-b reste le repli.

## 5. N-1 à N-4 (préparations nouvelles seulement)
- **N-1** : inventaire — 0 fonction appelante ; 0 référence dans l'orchestrateur, l'agent, la chaîne E1 ; `pg_stat_statements` : 1 appel `service_role` d'origine non identifiée (W3, fonctions Edge, ~110 workflows non relus en contenu). Remplacement : P8 (7 arguments). Lot 2f : essai annulé seulement (`LOT2f_…`), aucun REVOKE.
- **N-2** : `declaration`/`correction` qualifient un contenu ; les réutiliser pour un statut détournerait leur sens. P8 r7 exige `changement_statut` (abandon, report) ou `reactivation` (reprise explicite) ; lot de schéma 2g (essai annulé) ajoute ces deux valeurs au CHECK sans toucher aux 7 existantes. `modifie` n'est pas un statut. La révision préserve le statut (V-1, r6).
- **N-3** : P9 `carnet_oublier_tout` : oubli total contrôlé du carnet d'une fiche (lignes, blocs, à confirmer, engagements avec frontière), distinct de l'effacement du compte. 2a-ter ne se joue qu'après P9 disponible (condition à ajouter au bloc 2a-ter, voir note SECURITY).
- **N-4** : P6 jamais exécutable par `service_role` ; EXECUTE seulement au propriétaire de P9/P7 ; P9 s'appuie sur les gardes de P6 (appelée en premier, rien touché sinon).
- Contrôle syntaxique local PL/pgSQL : OK sur P6 r7, P8 r7, P9, 2f, 2g. Sans valeur d'essai.

## 6. Lot 2e
SQL r6 `7ba2d777…` et protocole r4 `fe2bb440…` soumis ; la ratification v5 (`e6a8ed6c…`) n'est pas transférable. **Validation syntaxique** (forme de l'identifiant, contrainte) ≠ **autorisation** (le tour appartient au membre et à la session, contrôlé par P1/P3/P5 et le registre). Format de production : **non mesuré** (lecture EOS PROD refusée en session).

## 7. P2 chiffré (à soumettre à GO distinct)
Base mesurée : rédaction seule (exécution 247207) 1 300 jetons d'entrée, 1 161 en écriture de cache, 516 en sortie ; avec complément (247197) 2 600 / 3 139 / 947. Au tarif du banc E1 (2 / 10 / 0,1 / 2,5 USD par million : tarif de calcul du banc, **pas une facture**) : 0,0107 et 0,0225 USD par tour.
- **P2-a, ombre** : 87 messages (40 + 9 + 38) sur v0.3.3 avec `c5_ombre: true`, sans changement de réponse ; un bras : 0,93 USD typique, 1,96 USD haut. Mesure en situation : latence p50/p95 (base mesurée : 7,6 / 16 s, n = 10), jetons, durée du nœud C5.
- **P2-b, rédaction informée par C5** (texte déclaratif, aucune confirmation) contre bras témoin : 2 × 87 tours : 1,9 USD typique, 3,9 USD haut ; **plafond 5 USD**, arrêt sur toute annonce d'opération non exécutée.
- Prérequis : appelant de banc dédié (l'appelant E1 actuel a ses 14 scénarios et un plafond de 1,5 USD par passe), corpus R3 tiers, grille de qualité d'échange à deux relecteurs.

## 8. Bloqué
E0 (GO), lecture EOS PROD (autorisation), R3 (corpus tiers), P2 (GO et appelant), L6 (suspendu), inventaire N-1 complet (W3, fonctions Edge), arbitrage M2-02 contre U-01/U-03.

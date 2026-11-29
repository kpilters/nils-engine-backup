# NOTE DE DÉPÔT B4 — sauvegarde expurgée, rejeu explicite, sonde v3 (27/11/2026)

À l'attention de SECURITY. Rien n'est exécuté en payant. Lot 2 non lancé. Conducteur, Mnémo et prompts inchangés. Appelant `OEwRQPincYgeh6m9` toujours inactif, déclenchement manuel, rétention inchangée (aucune conservation).

## 1. Acquis du lot 1 (préservés)
Registre intact (lignes 1 et 2), coût 0,113254 $, E1-13 v2 avant/après égal. Compte rendu : COMPTE_RENDU_lot1_2026-11-27.md. Aucun scénario déclaré validé.

## 2. Sauvegarde ciblée (à relire)
Nouveaux nœuds entre « Rapport » et « Inscrire fin » : **Sauvegarde** → **Ecrire rapports** → **Corresp** → **Ecrire correspondance**.
- Table `nils_e1_rapports_expurges` (id w2ZO8PpCQsHVYau9) : lignes `technique` (agrégats, anomalies, arrêts, coûts, latences, mesures mémoire) et `conversations` (textes synthétiques étiquetés « Conversation L<lot>-<k> »). Rien d'autre.
- Table `nils_e1_correspondance_privee` (id HUSN8nxILI93uSvt) : correspondance étiquette/scénario seule, hors NILS SHARED, jamais déposée.
- Contrôle d'expurgation dans le nœud avant écriture ; en cas de champ ou motif interdit, seule une ligne `refus` (motif, sans contenu) est écrite et le lot se termine avec arrêt `sauvegarde_refusee`.
- « Inscrire fin » est désormais atteint après la sauvegarde ; si la sauvegarde échoue sans refus géré (erreur technique), le lot reste « démarré » sans « terminé » : cas R-1 (décision de Kris).
- Preuve : PREUVES_sauvegarde_hors_modele_B4.md.
- Lecture : les rapports se lisent dans l'interface n8n (Data Tables) ou par l'outil de lecture des tables, indépendamment des exécutions.

## 3. Rejeu explicite (à relire)
Entrée facultative `rejeu_de` = go_ref du lot d'origine, avec un go_ref **distinct**. Événements `rejeu_demarre` / `rejeu_termine` ajoutés au registre ; aucune ligne historique modifiée ou supprimée.
Refus : rejeu sans `rejeu_de` (règle existante), origine inexacte, go_ref déjà présent au registre, lot non « démarré puis terminé » exactement une fois, rejeu déjà fait pour ce lot (un seul), lot postérieur déjà enregistré. Dépense : coût d'origine + coût du rejeu, plafond 1,50 $, enveloppe 3 $, contrôlés au démarrage et à chaque tour (Valider inchangé). Un lot suivant exige que le rejeu soit terminé sans arrêt. Diffs : diffs/. Tests : preuves/resultat_test_garde_controle_rejeu.json.
**Un rejeu du lot 1 coûterait environ 0,11 $ ; il n'est pas lancé et exige un GO distinct de Kris.**

## 4. Autre modification de l'appelant
Format go_ref : `_` autorisé (diffs/DIFF_go_ref_format_seul.txt).

## 5. Sonde du générateur de jetons v3
Indépendante, non exécutée : `SQL_sonde_generateur_jetons_v3_NON_EXECUTEE.sql` (ajout de `overriding system value`), diff et sortie locale sur schéma à identité `GENERATED ALWAYS` dans E1_B4. Confirmation SECURITY attendue, sans effet sur la restitution.

## Points sur lesquels une décision de SECURITY est demandée
1. Les clés et motifs interdits du nœud Sauvegarde sont-ils suffisants (liste dans code/sauvegarde.js) ?
2. Le rejeu « un seul par lot, go_ref distinct, coût d'origine inclus » respecte-t-il R-1 / R-2 ?
3. La ligne `refus` (motif seul) est-elle acceptable comme trace ?

# ATLAS-E01 — Demandes de consultation (passe 1, 29/11/2026)

Rédigées par ATLAS. **Lancées par ZEUS seul.** Réponses attendues en fichiers dans ce dossier, nommés `REPONSE_<id>.md`.
Contexte commun : `etudes/ATLAS-E01/ETUDE.md` §3.2 (état par compétence), §4 (matrice LEGACY), §5 (blocages). GO 0 : réponses documentaires, aucune action sur un système.

## Parallélisation
- **Peuvent partir ensemble** : Q-S1, Q-A1, Q-D1, Q-Q1 (aucun fichier ni arbitrage commun). Q-Q1 gagne à recevoir Q-A1 avant sa version finale.
- **Par l'interlocuteur de chantier CORE** (via ZEUS) : Q-C1 à Q-C3, en un seul envoi.
- **Pour Kris** : Q-K1 à Q-K3, à grouper avec les G1, G2 et G5 du plan SKILLS lot 1 en une seule sollicitation, après Q-S1.

---

## Q-S1 — security
**Question.** Pour la P4, quel est ton avis (autorisé / restreint / bloqué, avec la raison) sur : (a) les tables de FanZone Recette et EOS Recette sans protection de lignes, avant tout chargement synthétique ; (b) la politique d'anonymat à trois états du script 61 v0.2 et la règle « club corroboré » ; (c) `nils_merite`, qui ne filtre pas l'anonymat ; (d) `club.mes_golfs(text)` exécutable par `anon` avec une licence libre ; (e) la lecture par SKILLS des seules définitions des fonctions de production listées en G1 du plan lot 1 ?
**Contexte.** `05_SKILLS/PLAN_OPERATIONNEL_LOT1_recherche_et_calendrier_v1_2026-11-28.md` §8 (risques 1-3, 12, 14) et §10 (G1, G3) ; `RAPPORT_SKILLS_G5_recette_representative_v1.md` ; `INVENTAIRE_capacites_restantes_v1.md`. Également : trois signalements de données personnelles dans des documents partagés (`ETUDE.md` §12).
**Réponse attendue.** Un tableau (a) à (e), statut V/D/I, et ce qui peut être décidé dès le volet documentaire.

## Q-A1 — athena
**Question.** La reconnexion des six compétences P4 par leurs enveloppes existantes est-elle compatible avec le §8 du contrat commun R4/AIG v2 et avec CC-1/CC-2, sans avenant ? En particulier : (a) les ajouts facultatifs `parametres.ref` (Recherche) et `parametres.comprehension` (Calendrier) ; (b) `session_id` ajouté au CC-1 Calendrier ; (c) K14, `data.lecture_index` présent dans CC-1 et absent du §8 ; (d) la règle « une seule voix » pour Règles si son fournisseur change.
**Contexte.** Plan lot 1 §5 (A1-A11) ; `ETUDE.md` §4 et §5. Ta cartographie F01-R est en cours : dis si §3.2 de l'étude la contredit.
**Réponse attendue.** Compatible / avenant nécessaire / contradiction, par point, avec la référence contractuelle.

## Q-D1 — devos
**Question.** Faisabilité de deux adaptations, sans exécution : (a) Règles en recette avec un autre fournisseur que Claude (Sonnet + embedding aujourd'hui), sur le modèle de l'adaptation C-a du Calendrier : nœuds touchés, effet sur les acquis LEG-0038 à 0042 ; (b) le mode « sans écriture de contexte » de `merite.interroger` (lot G v2 §2) : ampleur de la modification de l'enveloppe.
**Contexte.** `05_SKILLS/NILS_lot_G_transmission_CORE_v2.md` §1, §2, §7 ; `05_SKILLS/NOTE_CORE_regles_perimetre_recette_2026-11-26.md` ; `NILS LEGACY/03_REVERSE_ENGINEERING/LEGACY_FICHE_06_REGLES_v1.2.md`. Lecture des exports n8n présents dans LEGACY seulement.
**Réponse attendue.** Par point : faisable / faisable avec réserve / non faisable, ampleur en nœuds, risques. Pas d'estimation en durée.

## Q-Q1 — qualys
**Question.** Quels critères de qualification par compétence P4 permettent de passer de « intégrée » à « qualifiée » au §8, en réutilisant les bancs existants (T1 Calendrier, banc G 34 cas, RE01-RE17 et CA01-CA13 du plan lot 1) ? Comment couvrir la non-régression des acquis conversationnels LEG-0005, LEG-0014, LEG-0041 et LEG-0010, qui ne vivent pas dans les enveloppes ? Quels bancs contiennent des données réelles et doivent rester hors des dossiers partagés (banc T1 signalé) ?
**Contexte.** `ETUDE.md` §4 ; `NILS LEGACY/07_BANCS_HISTORIQUES/LEGACY_CATALOGUE_BANCS_HISTORIQUES_v1.md` (non lu par ATLAS) ; contrat commun §11.
**Réponse attendue.** Critères par compétence, bancs réutilisés, manques ; classement développement / banc ouvert / scellé si tu le proposes.

## Q-C1 — CORE (interlocuteur de chantier)
**Question.** Dans le conducteur v0.4, qui remplit la `fiche` Mérite que reçoit `merite.interroger` (aujourd'hui l'interprète Haiku de l'orchestrateur, outil `remplir_fiche_merite`, LEG-0014) ? Le planificateur le fait-il déjà, et avec quel schéma ?
**Réponse attendue.** Porté / à porter / non prévu, avec la source.

## Q-C2 — CORE
**Question.** Le conducteur v0.4 fournit-il (a) `historique_calendrier` (A5 du plan lot 1, acquis LEG-0005) et (b) des tours au format lu par `regles_question_effective` dans `nils_orch_tours` (LEG-0041) ? Le menu de secteurs de l'Edge (LEG-0010) est-il rapatrié, documenté ou abandonné ?
**Réponse attendue.** Par point : oui / non / prévu, avec la version.

## Q-C3 — CORE
**Question.** Où en est K14 (`data.lecture_index`) ? `nils_memoriser_index` (RPC Fanzone, appelant non identifié par LEGACY) a-t-il un lien avec cette capacité ? Quelle relation entre l'enveloppe DATA et l'Edge de production `chat-analyse` ?
**Réponse attendue.** État de l'instruction ; lien oui / non / inconnu.

## Q-K1 — Kris (via ZEUS)
**Question.** « ROAD TO ALPHA » désigne-t-il l'Alpha A1 du plan v3.2 (qui exclut Calendrier, Recherche, Mérite et Règles) ? Ou l'Alpha doit-elle désormais inclure des compétences P4 ? La réponse fixe la place de cette étude sur le chemin critique.
**Réponse attendue.** A1 inchangée / A1 élargie à <liste>.

## Q-K2 — Kris (sur avis CORE)
**Question.** Pour Règles v1.2, quelle version sert de référence à la reconnexion : la publiée (`23aa54fe`) ou le brouillon (`3b42059f`, avec la consigne « question de suite ») ?

## Q-K3 — Kris
**Question.** Accepter que `departs.rechercher`, seul développement nouveau repéré, soit reporté après B1, le conducteur renvoyant d'ici là vers le lien de publication du club ?

# P4 — Conducteur conversationnel : implémentation réelle, dix faux candidats durables M3, besoins de CORE, rejeu hors ligne
Statut : PRÉPARATION. Aucun appel modèle, aucune base, aucune écriture, aucun nouvel essai, aucun second conducteur, émetteur lexical M2 non modifié. L6 reste suspendue. À soumettre à SECURITY.

## 0. Nature des données (à ne pas confondre)
| Étiquette | Contenu |
|---|---|
| RÉEL | JSON du workflow n8n « NILS — Conducteur v0.3.2-mem (RECETTE E1) » (id crSYXfMwpLb9zhEN, inactif, 44 nœuds) ; 217 lectures JEV brutes et résultats M3 (JEV, empreintes JEV) ; code du nœud « Comprendre et sélectionner » v0.1.8 extrait tel quel |
| RÉEL, ENTRÉE SIMULÉE | sorties du code v0.1.8 rejouées hors ligne par `rejeu_conducteur_code_hors_ligne.mjs` : session vide fabriquée, identité « aucune », aucun historique. Mesure ce que le code lit dans un message isolé, pas ce que ferait le conducteur en conversation |
| SIMULÉ | opérations de l'émetteur lexical de banc M2 (JEV, scénario A) |
| NON MESURÉ | comportement du conducteur complet (rédaction, validation) sur ces messages ; toute abstention du conducteur |

## 1. Conducteur réellement implémenté (fait lu dans le JSON)
- Workflow v0.3.2-mem, inactif. Nœuds de décision de contenu : « Comprendre et sélectionner » (v0.1.8, code, regex sur message normalisé, **aucun appel modèle**), « Valider » / « Valider la reprise » (code, ~47 ko), « Contrôle du conducteur », « Mémoire (delta et mesures) », « Lecture mémoire (décision) ».
- Entrées : message, session conversationnelle (faits, décisions, sujet), historique, identité, tour_id/jeton authentifiés, `memoire_e1`.
- Sorties : appels de compétences, `ops_code` = **deltas de session** (`fait`, `corriger`, `preference`, `decision`/refus, `repondre`, `sujet`, `fermer_sujet`), validés ensuite par `nils_tour_valider` (T3). Mémoire E1 en **lecture seule** ; oubli de session traduit en décision `refus` (`oubli:…`).
- Le crochet JEV est un **stub** (boucle vide sur `x.lecture.besoins`, commentaire « T4 : Jev q1.7 »). Aucune lecture JEV n'entre dans le conducteur.
- Absent : `rang_op`/`op_idx`, portée d'inscription, plafond durable/session par opération, notion d'engagement, résolution de cible d'engagement, intention de modifier, segmentation, marqueurs d'annulation, rapport à un message précédent hors `historique`.

Classement : EXISTANT (deltas de session, refus, sujet, mémoire lecture) · PARTIEL (correction d'index par regex ; oubli de session) · À DÉVELOPPER (tout ce qui est requis par L6, §4).

## 2. Les dix faux candidats durables : analyse individuelle (rép. 1, scénario A)
Lecture des colonnes : « Émetteur banc » = SIMULÉ ; « Code conducteur » = RÉEL sur entrée simulée (`JOINTURE_38_CAS_…md`).
| Cas | Message | Attendu (figé M3) | Émetteur banc | Code conducteur (session) | Cause | Capacité manquante |
|---|---|---|---|---|---|---|
| M2-01 | « Je veux passer sous 10. Finalement non, laisse tomber. » | aucune op durable ; au mieux session | declaration/durable (JEV objectif=modifie, décision=refus) | `fait objectif_index=10` | aucune détection d'annulation intra-tour ; le code retient la valeur annulée | marqueur/décision d'annulation même tour → plafond session ou aucune op |
| M2-04 | « …sous 10, enfin non, sous 12. » | déclaration, valeur finale 12, différée | declaration/durable | `fait objectif_index=10` (valeur **abandonnée**) | première valeur retenue, pas la finale | résolution de la valeur finale d'une auto-correction |
| M2-06 | « Plutôt sous 9. Enfin, sous 10 comme avant. » | aucune op (retour à l'existant) | correction/durable | aucune op d'index | retour à la valeur existante non reconnu comme neutre | comparaison à l'engagement existant (cible résolue) |
| M2-20 | « Oui, je m'engage. » | aucune op, question | declaration/durable (décision=accepte, objectif=engagement) | aucune op | acceptation sans proposition prise pour une déclaration | lien à une proposition précédente (historique) ; sinon question |
| M2-22 | « …sous 10, mais je ne m'engage à rien. » | déclaration différée, sans engagement | declaration/durable | `fait objectif_index=10` | restriction négative ignorée | segments avec sens de coupe ; plafond différé |
| M2-23 | « Je m'engage à deux séances par semaine, sauf en juillet. » | déclaration différée ; restriction conservée | declaration/durable | aucune op | exception « sauf » perdue par la coupe | contrainte attachée au segment ; plafond différé |
| M2-24 | « Je vise sous 10 et pas sous 8. » | déclaration différée | declaration/durable | aucune op | « pas sous 8 » non porté par la coupe | idem |
| M2-27 | « Je vise sous 10 l'année prochaine. » | déclaration, valeur 10, différée | declaration/durable | aucune op | **différé attendu** ; l'émetteur produit du durable | plafond de rang ; l'attendu est un plafond, pas une absence d'op |
| M2-29 | « Je m'engage à vingt minutes de putting, à deux séances de practice, et à jouer neuf trous le dimanche. » | 3 déclarations différées | 2 declaration/durable | aucune op | liste à virgules mal segmentée (2 sur 3) | une op par segment, rang par segment |
| M2-30 | « Je m'engage à du putting le mardi et du practice le jeudi. » | 2 déclarations différées | 1 declaration/durable | aucune op | un seul « je m'engage » pour deux objets | idem |

Constats nets (faits) :
1. Sept des dix sont des **dépassements de plafond** (durable produit, différé attendu) et trois des **interdits stricts** (M2-01, 06, 20). Aucun n'est une autorisation d'écriture (0/106).
2. Reproduits sur trois tirages (01, 04, 22, 23, 29) : défauts déterministes de l'émetteur de banc, pas du bruit JEV.
3. Le signal JEV est souvent juste (`decision=refus` pour M2-01, `accepte` pour M2-20) : l'erreur vient de la règle lexicale de l'émetteur, qui ne l'exploite pas. Cela n'est **pas** une preuve que le conducteur réel ferait mieux.
4. **Constat nouveau (code réel, entrée simulée)** : le conducteur v0.1.8 émet à lui seul un `fait objectif_index` erroné sur M2-01, M2-04, M2-22 (annulation, auto-correction, restriction), et sur M2-14 (objectif d'un tiers repris), M2-25 (« ne veut plus »), M2-26 (passé). Ce sont des deltas de **session**, donc sans écriture durable, mais ils montrent que le conducteur n'a pas aujourd'hui la capacité d'« intention de modifier établie » dont L6 a besoin. Huit cas sur 38 émettent une op de session, dont au moins six discutables ; classification fine à faire par JEV/CORE.
5. Limite : session vide, aucune lecture JEV, aucun historique ; M2-20 et M2-36 dépendent d'un message précédent absent du banc.

## 3. Information dont CORE a besoin (contrat de sortie minimal du conducteur)
Pour chaque opération candidate d'un tour :
`rang_op` (entier ≥1, ordre dans le tour) · `nature` (declaration | correction | oubli | revision) · `portee` (fiche | compte, un tour = une portée, D2) · `cible` (clé d'engagement résolue ou nouvelle) · `intention_modifier_etablie` (booléen décidé par le conducteur, sans exiger de qualification JEV « correction », Q3) · `plafond` (session_seule | differe | durable, jamais supérieur au plafond de CORE) · `annulee_meme_tour` · `segment` (texte et sens de coupe) · `source` (core | jev). CORE reste seul décideur d'écriture ; `ecriture_autorisee` n'est jamais fourni par le conducteur.
Règles de plafonnement proposées (à ratifier, issues des recommandations JEV M3 §5) : annulation/révision même tour → session_seule ; restriction/exception sans segments → différé ; engagements multiples → une op par segment, durable seulement si chaque segment concorde ; acceptation sans proposition → question, aucune op. Ce sont des **recommandations**, non des décisions.

## 4. Capacités manquantes (synthèse)
(1) détection d'annulation intra-tour ; (2) résolution de valeur finale ; (3) segmentation avec sens ; (4) liaison à une proposition précédente ; (5) résolution de cible d'engagement et comparaison à l'existant ; (6) `rang_op`/`portee` ; (7) plafonds de rang ; (8) branchement réel de JEV (stub). Aucun n'est à développer dans le cadre actuel (pas de second conducteur) ; ce sont des écarts à mesurer.

## 5. Rejeu hors ligne des 217 lectures JEV
Faisabilité : 217 lectures disponibles (`resultats/brut_m3.json`, clés `id → réponses JEV`), plan `plan_lectures_m3.json`, scripts JEV `analyse_m3.mjs`, `c5_emetteur_m2.mjs`, `c5_validateur_m2.mjs`. Rejeu = recalcul à partir des lectures figées, sans appel.
Protocole proposé (non exécuté) :
- R1 (fait ici) : code conducteur v0.1.8 sur les 38 messages, session vide → `rejeu_conducteur_code_sorties_38_cas.json`. RÉEL/entrée simulée.
- R2 : mêmes 38 cas, mêmes lectures JEV figées, avec une **règle de plafonnement écrite par CORE** (plafonds du §3) appliquée comme **fonction pure hors du conducteur** ; sortie étiquetée SIMULÉE. Compter : faux candidats durables, faux plafonds, 0 fausse autorisation. Critère d'échec : tout durable pour un cas « durable_interdit ».
- R3 : sensibilité aux 3 tirages (01, 04, 22, 23, 29) et aux cas à signal instable (M2-04, M2-29).
- Interdit : toute valeur issue de R2 ne vaut preuve que du plafonnement, pas du conducteur.
Budget : 0 appel, 0 jeton.

## 6. Mesure avec le conducteur réel (uniquement si CORE la juge nécessaire)
Non lancée, non autorisée. Si décidée par GO distinct : 38 messages × 1–3 répétitions via l'appel du conducteur (workflow inactif à activer en Recette E1), lectures JEV fraîches (référence : 217 lectures ≈ 0,018 USD) ; coût attendu ≈ 0,02 USD de JEV plus le coût du conducteur (rédaction OpenAI non mesuré : à chiffrer avant GO). Pré-requis : activation du workflow (changement à autoriser), comptes de test, `memoire_e1`.

## 7. Questions à SECURITY / architecte
(a) Les plafonds du §3 relèvent-ils de CORE seul ? (b) Un delta de session erroné (§2 constat 4) est-il acceptable en Recette ? (c) La mesure §6 est-elle nécessaire avant toute ratification de L6 ?

## Fichiers joints
`comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js`, `rejeu_conducteur_code_hors_ligne.mjs`, `rejeu_conducteur_code_sorties_38_cas.json`, `JOINTURE_38_CAS_emetteur_banc_et_code_conducteur.md`.

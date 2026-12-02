# V043-CADRAGE — Pilote du grand jeu : départ (driving), état réel

- **Version** : v1, 02/12/2026. **Auteur** : ATHÉNA. **Mandant** : ZEUS (GO 3, D-114). **Statut** : proposé.
- **Cadre** : préférence de Kris pour le départ, sous réserve de la richesse du patrimoine (D-106) ; F5-1 à F5-7 (D-103). Aucun contenu golfique n'est créé ici : le fond est validé par Kris.
- **Notation** : [V] vérifié par ATHÉNA dans le dépôt ; [D] déclaré par la source ; [H] hypothèse ; [I] inconnu. Aucune base interrogée, rien lu sur G:, aucune commande.

## 0. Conclusion

1. **Le dépôt ne contient aucune connaissance golfique structurée sur le départ** : ni fiche, ni arbre, ni cause, ni levier, ni exercice [V, recherches sur les termes départ, driver, driving, drive, trajectoires]. Il contient la méthode, des cas de test et des constats.
2. **Le résultat de GJ-0.2 est absent.** Seules la requête et l'avis SECURITY existent.
3. **La conduite de conversation au driver peut avancer sans ce contenu** (v0.4.3, famille technique, savoir du modèle tracé). **Le graphe du départ ne peut pas être rempli.**
4. **Plus petite intervention qui débloque** : Kris exécute GJ-0.2 (déjà autorisé, feu SECURITY donné).

## 1. Ce que le dépôt contient

| Élément | Preuve | Ce que cela vaut |
|---|---|---|
| Correspondance `depart` vers les branches vidéo `driving` (principale) et `bois_hybrides` | [V] `docs/reference/graphrag/01_SOCLE_migration_PROPOSITION_v3_1.sql` l. 64 ; `01_SOCLE_proposition_v3.md` l. 15 | proposition du 16/11 ; état en base [I] |
| Ontologie, plafonds (5 causes, 2 leviers, 2 familles, 4 réponses), consigne de 60 mots, statuts `propose` et `valide` | [V] même SQL l. 43-148 ; `REFERENCE_graphe-secteur-nils.md` | réutilisable pour le départ |
| Méthode en 7 étapes, éprouvée sur le putting | [V] `docs/reference/skills/graphe-secteur-nils/REFERENCE_graphe-secteur-nils.md` | référence documentaire, pas une procédure à exécuter |
| Exemple complet (squelette, matrice, corrections, branchement, banc) | [V] 9 documents de `docs/reference/graphrag/`, centrés sur le putting | modèle de forme seulement ; aucun contenu driving |
| Gabarit de conversion fiche vers graphe ; écarts E-1 à E-7 | [V] `METHODE_GRAND_JEU_v1.md` §1.5, §2 | proposé |
| Colonnes de `conseil_fiches` | [V] `SYNTHESE_ECARTS_v1.md` (via `ETUDE_GRAND_JEU_v1.md` §1.1) | structure, sans contenu |
| 166 fiches valides sur 193 ; secteurs hors putting et petit jeu servis « sur les fiches seules » | [D] `ETUDE_GRAND_JEU_v1_1.md` §1 | nombre au départ [I] |
| Cas d'usage de production : slice au drive, prise conseillée ; CC14, CC17 | [D] `ARCHITECTURE_conversation_commune_v1` l. 59, 227, 230 | cas, pas une fiche |
| Conducteur : mots techniques sans secteur `depart` ; catalogue de symptômes PUT et PJ seulement ; `sujet_compris` connaît `depart_driver` | [V] `CAUSES_DLG01_v1.md` §0.1 ; `ENG-09/CONTRAT_V042R_v1_1.md` S-f, TX-3 | aucun appel EOS possible au départ |
| Cas publics au driver : `QR-KRIS-REJEU` (tours 4 à 6), `QR-02-A`, `QR-04-A` (tour 1), `QR-09-A`, `QR-V01-HOOK` | [V] `qualification/banc_qr/cas_qr_publics.json` | mesurent la rédaction, pas un contenu validé |
| Requête GJ-0.2 v1.1 et feu SECURITY | [V] `REQUETE_GJ02_v1_1.md`, `SEC-NE-23_requete_GJ02.md` ; D-105 | prête |

## 2. Ce qui manque

| Manque | État |
|---|---|
| **Résultat GJ-0.2** | **Absent** : aucun fichier de résultat trouvé dans le dépôt par les noms ; `C:\NILS\depot_cartes\` ne contient ni le `.sql` ni `GJ02_conseil_fiches_agregats.csv` [V, liste des noms, 02/12] ; `ETAT.md` l. 23 le classe parmi les restes de Kris, état [I]. Une exécution déposée ailleurs : [I] |
| Préfixe des codes du départ, nombre de fiches, champs remplis | [I], donnés par GJ-0.2 |
| Texte des fiches pilotes (GJ-0.2c) | non demandé ; autorisation de Kris et avis SECURITY requis |
| Carte des liens de Kris pour le départ (point de départ de l'étape 1 de la méthode) | aucune dans le dépôt [V] |
| Causes, questions, leviers, exercices et sources du départ | absents |
| Graphe `kg_*` en EOS Recette ; signature de `kg_consulter` en service ; sortie de l'enveloppe `eos.consulter` | [I] (QF-G5, E-5) |
| Validation golfique | aucune ; Kris valide le fond, QUALYS la cohérence (F5-3) |

## 3. Préparable maintenant

| # | Travail | Responsable | Livrable et critère |
|---|---|---|---|
| D-a | Contrôle hors ligne d'un squelette : plafonds, 4 réponses, orphelins, contradictions, consigne ≤ 60 mots, source de chaque exercice, tout en `propose` ; testé sur données **synthétiques** | DEVOS (contrat court d'ATHÉNA) | chaque règle a un cas accepté et un cas refusé |
| D-b | Contrat `GJ-1` (conducteur), à trous : table trajectoire vers codes, `secteurDe`, secteurs de S-5, catalogue du complément, intention (E-2), politique de questions (E-3), drapeau et coupure | ATHÉNA | codes réels laissés vides ; avenant à arbitrer par Kris |
| D-c | Mesure de départ « graphe absent » : les cas driver du §1 joués dans les campagnes déjà prévues (OPS-04) | QUALYS | référence du bras sans graphe, sans coût de lot nouveau |
| D-d | Cas publics grand jeu et mesures M-0 à M-6 (`METHODE` §3.3), formulés sans réponse golfique attendue au-delà des lexiques existants | QUALYS | cas prêts, seuils `a_etalonner` |
| D-e | Conduite au driver sans fiche : au plus la question qui tranche, incertitude dite, provenance tracée (E5 AR-0, AR-QR-13, 19, 20) | via `PLAN_V043_v1.md` L1 à L6 | critères du plan |
| D-f | Relevé de structure en **EOS Recette** : présence des objets `kg_*`, comptes de nœuds par secteur et statut | POSÉIDON, après OPS-02 | agrégats seulement ; opération autorisée par `pg_acces` à confirmer [I] ; aucune production |

Gabarit du squelette départ v1, à remplir uniquement depuis une source : (1) leviers et familles ; (2) causes, leviers, règles ; (3) questions et réponses vers causes ; (4) symptôme, causes et poids, question d'entrée ; (5) écarts avec les fiches ; chaque ligne porte `source` et `validation: ouverte`. Périmètre visé [D D-106] : slice, hook, push, pull. Causes, questions et leviers : **vides**.

## 4. Bloqué, et par quoi

| Bloqué | Par | Débloqueur |
|---|---|---|
| Confirmation du départ comme pilote (repli sur les fers) | GJ-0.2 | Kris |
| Squelette rempli et codes de symptôme | GJ-0.2, puis GJ-0.2c | Kris ; SECURITY |
| Matrice d'exercices | squelette ; sources ; F5-4 sur la vidéo comme source interne ; liste du matériel | Kris |
| Installation en `propose` | lieu et exécutant [I] ; objets `kg_*` en recette [I] ; les droits de POSÉIDON excluent la création dans `public` (S1, D-112) | D-f, puis ZEUS ; Kris si intervention |
| Validation (`valide`) | liste des appelants directs de `kg_consulter` (E-6) ; GO explicite de Kris | Kris |
| Branchement au conducteur | v0.4.2-r étape 2 ; codes réels ; contrat GJ-1 et avenant | DEVOS ; ATHÉNA ; Kris |

## 5. Plus petite intervention extérieure

**Kris exécute `REQUETE_GJ02_v1_1.md`, mode A, une fois** (production, lecture seule, agrégats et codes), applique les contrôles du §5 et renvoie à ZEUS ce que liste son §6. La requête ne se modifie pas. Aucune autre décision n'est requise à ce moment. ZEUS mandate ensuite la lecture du CSV (réserve R5 de SECURITY sur `depot_cartes` : choix de Kris).

**Limite de la requête, constatée à la relecture** : D-106 prévoit le repli sur les fers s'il y a moins de 4 fiches du départ ayant une question **et** des réponses. Le bloc B5 compte les deux champs séparément. Avec N fiches valides du secteur, Q avec question et R avec réponses :
- si min(Q, R) < 4 : repli ;
- si Q + R − N ≥ 4 : départ confirmé ;
- sinon : indéterminé, à trancher à la lecture des textes (GJ-0.2c). Aucune nouvelle requête d'agrégats n'est proposée.

**Étape suivante, séparée** : GJ-0.2c, texte des seules fiches pilotes (10 à 15 au plus), requête préparée par ATHÉNA après lecture de B3, avec avis SECURITY et autorisation de Kris.

## 6. Points à arbitrer (aucun ne bloque le §3 ni GJ-0.2)

| Point | Défaut de préparation (réversible) | Moment de la décision de Kris |
|---|---|---|
| S3-G (graphe) ou S3-F (fiches par codes) | préparer au format graphe ; recommandation ATHÉNA et ZEUS : S3-G. **Ouvert** (D-106) | avant toute installation |
| Causes communes départ et fers | marquer chaque cause « commune possible », sans trancher. **Ouvert** | à la relecture du squelette |
| Vidéo comme source interne d'un exercice | aucune source vidéo tant que non tranché (F5-4). **Ouvert** | avant la matrice |

Formulation pour la première, le moment venu : « Veux-tu qu'au départ NILS raisonne comme au putting (il cherche la cause avec toi, puis propose un exercice relié à cette cause), plutôt qu'à partir de fiches lues une par une ? » Recommandation : oui.

## 7. Contradictions signalées à ZEUS

- **C-1** : la référence de méthode dit qu'un secteur ne sert les joueurs qu'une fois validé **et** ajouté à `graphe_secteurs_actifs`. Cet interrupteur est celui du Conseil ; un appel direct à `kg_consulter` pourrait l'ignorer [H, `METHODE` E-6]. La règle n'est donc pas garantie pour NILS ENGINE : à lever avant toute validation d'un nœud du départ.
- **C-2** : la référence admet un exercice sourcé par vidéo EOS ; F5-4 écarte les liens vidéo tant que les droits ne sont pas établis. Portée sur la source interne : ouverte.
- **C-3** : la référence prévoit des migrations sur EOS et un branchement par le Conseil. NILS ENGINE n'en reprend ni l'un ni l'autre : aucune production, aucun connecteur Supabase global (D-112).
- **C-4** : `METHODE_GRAND_JEU_v1.md` déclare absentes des références désormais présentes (méthode, D-103, D-104) [V]. Une relecture courte est à prévoir avec le contrat GJ-1.

## 8. Prochaine action proposée

ZEUS présente à Kris la seule exécution de GJ-0.2 ; mandate en parallèle D-c et D-d (QUALYS), D-a et D-b (ATHÉNA puis DEVOS), D-f (POSÉIDON, après OPS-02).

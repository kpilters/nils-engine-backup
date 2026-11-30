# GJ-0.3 — Méthode du grand jeu : réutiliser le graphe EOS dans NILS ENGINE

- **Mission** : GJ-0.3 (préparation, F-5). Mandant : ZEUS, GO 3. Auteur : ATHÉNA. **30/11/2026, version 1.** Statut : **proposé**. Aucun choix n'est arbitré ici ; tout choix qui revient à Kris est marqué **ouvert**.
- **Notation** : [V] vérifié par ATHÉNA dans le fichier cité ; [D] déclaré par la source citée ; [H] hypothèse d'ATHÉNA ; [I] inconnu. Toutes les lectures sont faites dans le dépôt, en lecture seule (branche `eng/app-2`).
- **Abréviations** (sous `docs/reference/graphrag/`) : **G01** `01_SOCLE_proposition_v3.md` ; **SQL** `01_SOCLE_migration_PROPOSITION_v3_1.sql` (proposition du 16/11, pas l'état actuel) ; **G02** `02_PUTTING_squelette_v3.md` ; **G03** `03_PUTTING_matrice_exercices_v3_1.md` ; **G07** `07_V3_1_consolidation.md` ; **G12** `12_CORRECTIONS_relecture_3.md` ; **G14** `14_PUTTING_etat_v3_3.md` ; **G23** `23_BRANCHEMENT_putting_v1.md` ; **G24** `24_BANC_graphe_v1.md`. Autres : **ET1** et **ET11** = `preparation/F5/ETUDE_GRAND_JEU_v1.md` et `_v1_1.md` ; **CS** = extrait gelé « Comprendre et sélectionner » v0.1.8 (`docs/reference/patrimoine/.../CONDUCTEUR_28-11/comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js`) ; **E09** = `preparation/ENG-09/CONTRAT_V042R_v1.md` ; **E05** = `preparation/ENG-05/CONTRAT_DEBRIEF_v1_1.md` ; **R4AIG** = contrat commun R4/AIG v2 ; **QR** = `qualification/banc_qr/` (fichiers publics seulement).

## Références manquantes ou divergentes (impact)

| Référence du mandat | Constat | Impact |
|---|---|---|
| `docs/reference/skills/graphe-secteur-nils/REFERENCE_graphe-secteur-nils.md` | **Absente** du disque [V, Glob] | Les règles de Kris (tout en `propose`, seul Kris valide, exercices sourcés, 60 mots, pas de jugement statistique) sont reprises **du mandat [D ZEUS]** et recoupées par G01, G03, G14. L'ontologie est prise dans SQL l. 44-51 et G01 §3 |
| D-103 et D-104 | **Absentes** de `DECISIONS.md` sur le disque (le fichier passe de D-102 à D-105 ; le fichier est modifié dans la copie de travail) [V]. SEC-NE-23 cite D-103 « l. 1329 » [D], ligne qui porte aujourd'hui D-105 | F5-3, F5-4, F5-6 et l'« entonnoir naturel » sont repris du mandat [D ZEUS]. Le contenu de D-104 est **[I]** |
| `CONTRAT_V042R_v1_1.md`, `CONTRAT_DEBRIEF_v1_2.md` | **Absents** [V] ; seules la v1 d'ENG-09 et la v1.1 d'ENG-05 existent | Le document s'appuie sur ces versions. À relire si les versions citées existent ailleurs |
| `ETUDE_GRAND_JEU_v1_2_complement.md`, `REQUETE_GJ02_v1_1.md` | Cités par SEC-NE-23, **absents** du dépôt [V] | Le contenu exact du relevé GJ-0.2 (blocs B0 à B7) est pris dans SEC-NE-23 [D] |

---

## 0. Conclusion d'abord

1. **Le graphe EOS sait déjà faire ce que le grand jeu demande**, sans moteur nouveau. Il fournit une porte unique, `kg_consulter(intention, symptôme, …)`, qui sait se taire [D G07 l. 21-32]. Il pose une ou deux questions qui départagent [D G12 l. 11] et rend l'état de la cause (« possible » ou « renforcée ») [D G12 l. 24]. Il transmet les règles de la cause au rédacteur [D G14 l. 33] et classe les exercices de façon déterministe [D G03 l. 239-251]. NILS ENGINE l'atteint déjà par la compétence `eos` (capacité `eos.consulter`) et par R-8 [V CS l. 107-137].
2. **Le grand jeu peut entrer par les données, en suivant la méthode du putting.** Les fiches `conseil_fiches` des secteurs `depart` et `fers` deviennent des symptômes, des causes, des questions, des leviers et des exercices, en statut `propose`, puis validés par Kris. NILS ENGINE ajoute seulement des **codes de symptôme** et des **secteurs** à des listes fermées. **Proposition** : réaliser S3 (D-101) par le graphe (variante **S3-G**) plutôt que par l'enveloppe de fiches élargie (variante **S3-F**, ET11 §2). **Ouvert, Kris** (§1.6).
3. **Le branchement du Conseil (G23) n'est pas à reprendre tel quel.** NILS ENGINE en reprend le contrat de service : le graphe commande le fond, ses règles s'imposent, aucune question n'est reposée. Il n'en reprend ni l'interrupteur par compte, ni l'intention approchée par l'action, ni l'état `etat.kg` propre au Conseil. Sept écarts sont listés au §1.5. Le principal est une **double politique de questions** possible entre le graphe et l'entonnoir v0.4.3.
4. **Le banc QR peut mesurer l'apport du graphe** si on lui ajoute un bras « graphe coupé », six mesures de trace et sept cas publics grand jeu (§3).
5. **Premier lot proposé : les trajectoires au départ** (driver : slice, hook, push, pull), dont les causes seront partagées avec les fers. Le choix est conditionnel au relevé GJ-0.2 (§4).

---

## 1. Ce que NILS ENGINE doit savoir du graphe

### 1.1 Tables, vues et fonctions utiles

Source : SQL (proposition du 16/11) ; l'état réel d'EOS a évolué depuis (G12, G14, G23). Les éléments utiles à NILS ENGINE :

| Objet | Rôle pour NILS ENGINE | Preuve |
|---|---|---|
| `kg_noeud` | Les 6 types fermés : `symptome`, `cause`, `question`, `levier`, `famille`, `exercice`. L'`id` du symptôme est le code de fiche (`PUT-01`). Les `attributs` portent `fiche`, `question_entree`, `hors_secteur`, `renvoi`, et les règles. `statut` vaut `propose`, `valide` ou `retire` ; seul `valide` est servi | [V SQL l. 77-97] ; [D G23 l. 18, 56] |
| `kg_lien` | Les 8 types fermés : `revele` (poids 1 ou 0,5), `departage` (condition `{"reponse": …}`), `se_corrige_par`, `appartient_a`, `s_entraine_par`, `appuye_sur` (cible externe : `video_chunk`, `referentiel`, `claim`, `livre_golf`…), `exprime_par`, `voir_aussi` | [V SQL l. 103-126] |
| `kg_exercice` | Consigne de **60 mots au plus** (contrainte en base), matériel et lieu en listes fermées, niveau, critère, variantes | [V SQL l. 131-148] |
| `kg_ontologie` | Versions de l'ontologie et plafonds : 5 causes par symptôme, 2 leviers par cause, 2 familles par levier, 4 réponses par question | [V SQL l. 44-51] |
| `kg_secteur_branche` | Correspondance entre les secteurs et les branches vidéo (`depart` → `driving`, `fers` → `jeu_de_fers`) | [V SQL l. 56-72] |
| `kg_essai`, `kg_declaration`, `kg_niveau`, `kg_usage` | Boucle de progression et signaux. **Non utilisés par NILS ENGINE au premier lot** : écriture, hors du périmètre en lecture seule | [V SQL l. 253-312] |
| `kg_classer_exercices` | Classement déterministe : adéquation, niveau, historique sur 90 jours, puis le moins récemment offert. **Évolué** : les exercices liés directement à la cause passent d'abord | [V SQL l. 452-524] ; [D G14 l. 32] |
| `kg_consulter` | La porte unique (§1.2) | [V SQL l. 534-599] ; [D G12 l. 30 ; G14 l. 33] |
| `kg_v_sante`, `kg_v_couverture_messages` | Bilan de santé : trous, orphelins, contradictions, doublons, propositions anciennes. **Évolué** : un exercice validé qui porte un auteur n'est plus compté comme un trou | [V SQL l. 604-654] ; [D G14 l. 108] |
| `kg_reglage`, `kg_graphe_actif(membre, secteur)` | Interrupteur du **Conseil** (secteurs actifs, comptes de test) | [D G23 l. 8-11] |
| `nils_reglages` : `graphe_secteurs_actifs`, `graphe_apprentissage`, `graphe_dialogue` | Interrupteur de la proposition, apprentissage coupé, et `graphe_dialogue` : **2 questions au plus** | [V SQL l. 667-669] ; [D G12 l. 30] |

État connu : 224 nœuds sur `putting` et `petit_jeu` seulement [D ET11 l. 43]. Le petit jeu a été construit **après** les documents fournis ; sa méthode n'est pas décrite ici [I].

### 1.2 Ce que rend `kg_consulter`

| Élément | Proposition du 16/11 (SQL) | État validé v3.3 (G12, G14, G23) | Confirmation |
|---|---|---|---|
| Signature | `(p_intention, p_symptome, p_causes text[], p_question_posee boolean, p_membre, p_lieu, p_index, p_materiel)` [V SQL l. 534-536] | Appel du Conseil : `(intention, symptôme, causes[], questions[], membre)` [V G23 l. 37-40]. Le conducteur transmet `questions_posees` (une liste) [V CS l. 137]. **La signature a donc changé** | Signature exacte : **[I]**, seule la définition en base peut la donner |
| Intentions | `raconter`, `chiffres`, `autre` → `silence` ; `comprendre` → question, puis `explication` ; `sentrainer` → question, puis `exercice` ou `rien_a_proposer` [V SQL l. 541-545] | Inchangé [D G07 l. 26-32] | — |
| Question | Une seule (la `question_entree` du symptôme), si plus d'une cause de poids 1 [V SQL l. 557-567] | **Deux au plus** : la deuxième seulement si elle départage, sinon une hypothèse prudente [D G12 l. 11] ; ordre alphabétique quand deux questions se valent, priorités à poser par Kris [D G12 l. 41] ; « première question non filtrée » [D G14 l. 33] | Sens exact de « non filtrée » et priorités effectivement posées : **[I]** |
| Forme de la question | `question_id`, `libelle`, `reponses[{reponse, causes}]` [V SQL l. 560-565] | Identique [D G23 l. 51] | — |
| Réponse sans cause | — | `sans_cause` (ex. « oui, toujours ») [D G14 l. 18] | Clé exacte (`action` ou motif) : **[I]** |
| État de la cause | — | `possible` (symptôme seul) ou `renforcée` (gardée par une réponse) ; jamais « vérifiée » [D G12 l. 24] | Nom de la clé : **[I]** |
| Règles | — | `regles` de la cause transmises au rédacteur (ce qu'il est interdit de conclure) [D G14 l. 33 ; G23 l. 46] | Structure : **[I]** |
| Hors secteur | `renvoi_secteur` + `secteurs` [V SQL l. 577-580] | La proximité n'est plus hors secteur, c'est une hypothèse [D G12 l. 20] ; le mécanisme reste | — |
| Exercice | `id`, `nom`, `variante`, `historique`, `niveau_joueur`, `autres_candidats` [V SQL l. 595-598] | La **consigne**, le critère et les variantes sont joints **par la requête du Conseil**, pas par la fonction [D G23 l. 80] | Ce que rend l'enveloppe `eos.consulter` de recette (consigne comprise ou non) : **[I]** |
| Appariement de la réponse | — | `kg_apparier_score_joueur` : racines de 4 lettres, mots vides et négations retirés ; reproduit dans CS [V CS l. 107-114] | — |

### 1.3 Qui décide quoi (contrat entre les deux moteurs, G07 §2)

- **Le moteur conversationnel** décide de ce dont le joueur a besoin **maintenant** : il lit le message, l'émotion et le moment, et fixe l'intention [D G07 l. 23].
- **Le graphe** n'intervient que s'il est interrogé, par une seule porte, et peut répondre « silence » [D G07 l. 24].
- **Le lexique** dit de quoi parle le joueur, jamais quoi faire [D G07 l. 42].
- Correctifs de G12 : la demande explicite passe avant l'émotion, qui règle seulement la posture [D G12 l. 10]. Une réponse ne compte comme telle que si elle correspond à une réponse prévue ; sinon le diagnostic est **suspendu** [D G12 l. 9].
- Dans NILS ENGINE, ce partage est déjà celui de l'architecture : le conducteur fixe l'intention et sélectionne, la compétence `eos` rend des données, une seule voix rédige (R4AIG l. 308-310 [V]).

### 1.4 Comment le Conseil branche le graphe (G23), et ce que NILS ENGINE en reprend

| Mécanisme du Conseil | Preuve | Dans NILS ENGINE |
|---|---|---|
| Consultation seulement pour un compte de test et une fiche du secteur `putting` | [D G23 l. 14-16] | **Non repris**. La garde de NILS ENGINE, c'est le statut `valide`, une liste fermée de codes et un drapeau du conducteur |
| Symptôme = code de la fiche retenue par la compréhension (LLM) ; `attributs.fiche` = code | [D G23 l. 18] | **Repris** pour la correspondance des codes ; la détection reste lexicale (CS) et sémantique (lot C d'ENG-09) |
| Intention approchée : `sentrainer` si l'action est un exercice, sinon `comprendre` | [D G23 l. 20, 29] | **Écart E-2** (§1.5) |
| État `etat.kg = {questions, causes, reponses}` dans le journal du Conseil | [D G23 l. 51] | **Remplacé** par `session.questions[]` (élément `eos_diagnostic`, réponses comprises) et R-8 [V CS l. 116-137] |
| Règle de rédaction : « le graphe commande le fond » ; sa question est posée « à ta façon » ; ses règles s'imposent | [D G23 l. 46] | **À reprendre** (écart E-4) |
| Consigne de l'exercice jointe et restituée « chiffres compris, jamais un autre » | [D G23 l. 80] | **À reprendre** (écart E-5) |
| Garde : une question du graphe déjà posée n'est jamais reposée | [D G23 l. 78] | Déjà couverte par R-8 (même parcours, `questions_posees`) [V CS l. 137] |
| Retour arrière : couper l'interrupteur | [D G23 l. 59-61] | Drapeau du conducteur, ou retrait des codes du grand jeu de la liste fermée |

**Réutilisation sans recréer.** Il n'y a ni nouveau code de compétence ni nouvelle capacité : `eos.consulter` est au registre §8, « intégrée » et « partiel » [V R4AIG l. 298]. Le grand jeu ne demande au conducteur que quatre extensions de listes fermées. **Toutes portent sur des nœuds non gelés ou sur des modules v0.4** [H, à confirmer par le contrat GJ-1] :
- table des symptômes du grand jeu (trajectoire → code, C1-b) ;
- `secteurDe` (aujourd'hui `PUT` et `PJ` seulement [V CS l. 115]) ;
- secteurs de S-5 (aujourd'hui `putting` et `petit_jeu` [V E09 l. 186]) ;
- catalogue du complément.

La table des symptômes de CS est **gelée** [V CS l. 77-85] : l'extension passe par le module de compréhension v0.4, pas par CS.

### 1.5 Écarts entre le branchement G23 et l'architecture NILS ENGINE

| # | Écart | Nature | Proposition |
|---|---|---|---|
| E-1 | **Sélection** : le Conseil part d'une fiche choisie par un LLM. NILS ENGINE part d'une table lexicale fermée qui ne connaît ni `depart` ni `fers` [V CS l. 77-85]. S-5 exclut le grand jeu (« aucun appel », `non_couvert`) [V E09 l. 194] | Manque de données, pas de moteur | Table trajectoire → codes dans le module de compréhension v0.4 ; S-5 élargi aux secteurs dont des symptômes sont **validés** dans le graphe. Avenant au contrat ENG-09 (S-5 point 4) : **Kris** |
| E-2 | **Intention** : S-5 et R-8 transmettent `sentrainer` par défaut [V E09 l. 190 ; CS l. 137]. Avec `sentrainer`, le graphe rend un exercice dès la cause trouvée ; avec `comprendre`, il rend une explication sans pousser d'exercice [D G07 l. 29-30]. D-100 veut une question avant la prescription, sans prescription imposée | Défaut d'exigence | Le conducteur passe `comprendre` par défaut sur un fil de diagnostic, et `sentrainer` seulement sur une demande explicite d'exercice (lexique `veutExercice` existant). À écrire dans le contrat GJ-1 ; **ouvert, Kris** (change S-5) |
| E-3 | **Double politique de questions** : le graphe décide seul s'il pose sa question d'entrée (plus d'une cause principale, question non encore posée) et plafonne à 2 (`graphe_dialogue`) [D G12 l. 11, 30]. L'entonnoir v0.4.3 (« approfondir ou répondre », E09 l. 387) a sa propre règle : jamais une question déjà répondue, plafond par entonnoir [V E05 l. 200]. F5-6 : deux questions **cible**, pas plafond [D mandat] | Ambiguïté contractuelle | **Règle proposée** : pour un secteur couvert par le graphe, **le graphe propose, le conducteur dispose**. La question du graphe est la seule question de diagnostic permise sur ce symptôme (pas de deuxième question inventée par la rédaction). Le conducteur peut la **sauter** quand le message contient déjà une réponse prévue : il l'apparie avec R-8 et rappelle `eos.consulter` avec la question dans `questions_posees`. La cible de deux questions reste celle de `graphe_dialogue`. **Ouvert, Kris** : faut-il relever `graphe_dialogue` au-delà de 2 dans un cas exceptionnel (lecture « cible ») ? C'est une modification de réglage EOS, hors NILS ENGINE |
| E-4 | **Exploitation par la rédaction** : D0 déclare les passages EOS « purement consultatifs » ; le Conseil, lui, fait commander le fond par le graphe [D G23 l. 46]. Les `regles` et l'état `possible`/`renforcée` ne sont pas décrits dans le message de rédaction de NILS ENGINE [I] | Défaut d'exigence | Le contrat GJ-1 reprend la règle G23 dans le bloc de rédaction sous drapeau (même mécanisme que la règle 6 d'ENG-09 §3.2) : la cause du graphe, sa question et son exercice priment ; ses `regles` s'imposent ; une cause `possible` se dit en hypothèse. **Kris** (consigne de niveau 2) |
| E-5 | **Consigne de l'exercice** : la fonction rend l'id, pas la consigne [V SQL l. 595-598] ; le Conseil la joint lui-même [D G23 l. 80]. Ce que rend l'enveloppe `eos.consulter` est [I] | Inconnu | À relever avant GJ-1 (relevé de l'enveloppe, QF-G5). Si la consigne manque : `eos.exercices` ou une jointure dans l'enveloppe (SKILLS). Le conducteur ne l'invente pas |
| E-6 | **Base lue** : le graphe validé vit en production EOS. La base lue par `eos.consulter` en recette est [I] (QF-G5, ET1 l. 62). Si la fonction est appelée directement, l'interrupteur `kg_graphe_actif` du Conseil n'est pas consulté [H : la garde est dans la requête du Conseil, pas dans la fonction, G23 l. 35-41] | Risque | **Un nœud du grand jeu validé devient visible pour tout appelant direct de `kg_consulter`**, en production comme en recette. Avant toute validation, Kris confirme la liste des appelants [I]. Le Conseil reste protégé par son interrupteur de secteur |
| E-7 | **Paramètres du joueur** : niveau, lieu et matériel sont prévus mais nuls en v1 [D G23 l. 69]. Le conducteur ne passe que `index` [V CS l. 137] | Limite assumée | Inchangé au premier lot. Le lieu (practice, parcours) compte davantage au grand jeu [H] : à reprendre en GJ-2 |

### 1.6 Variante S3-G et variante S3-F

| | **S3-G : fiches converties en nœuds du graphe, servies par `eos.consulter`** | S3-F : fiches servies par `recette_fiches_lire` élargie (ET11 §2) |
|---|---|---|
| Composant à créer | Aucun côté compétence : données `kg_*` et extensions de listes du conducteur | Schéma de réponse, format de code, fonction de lecture : avenant SKILLS (ET11 §2.1-2.2) |
| Diagnostic | Questions, causes et exercices déjà orchestrés par `kg_consulter` et R-8 | Le conducteur doit exploiter lui-même `question`, `reponses` et `leviers` : risque de deuxième logique de décision |
| Validation | Statuts `propose`/`valide`, plafonds, historique et santé, garantis par la base [V SQL] | Manifeste v1.2 et validation hors base |
| Convergence vers S1 | Immédiate : c'est S1, secteur par secteur | Différée, avec une double conversion |
| Dépendance | Écriture dans EOS (qui écrit, et où : **[I]**, Kris) ; E-6 | SKILLS, manifeste, recette |

**Proposition d'ATHÉNA : S3-G.** Elle respecte « réutiliser, ne pas recréer » mieux que S3-F. Elle contredit pourtant la mise en œuvre de S3 décrite en D-101 (« sous-ensemble installé en EOS Recette, manifeste v1.2, avenant SKILLS »). **Contradiction signalée à ZEUS ; arbitrage de Kris (ouvert).**

---

## 2. Gabarit du squelette grand jeu (modèle G02 et G03)

### 2.1 Conversion des colonnes de `conseil_fiches`

Colonnes connues [D ET1 l. 35]. Le contenu des fiches n'a **pas** été lu.

| Colonne de la fiche | Devient | Règle |
|---|---|---|
| `code` (`FER-nn`, préfixe du départ [I]) | `kg_noeud` de type `symptome`, `id` = code, `attributs.fiche` = code, `secteur` = `fers` ou `depart` | Une fiche conseil = un symptôme [D G01 l. 48]. Le code de fiche **est** l'identifiant du symptôme [D G23 l. 18] |
| `classification` (renvoi « au-delà : FER-16 ») | `voir_aussi` vers l'autre symptôme, ou vers le secteur | Pas de cause tirée d'un renvoi [H] |
| `hypotheses` | Nœuds `cause` **mutualisés** (`C-<PFX>-<NOM>`) + liens `revele` de poids 1 (principale) ou 0,5 (possible) | Comme au putting, où 49 hypothèses ont donné 14 causes [D G02 l. 23]. **5 causes au plus par symptôme** (G3). Une cause de trajectoire commune au départ et aux fers (face à l'impact, par exemple) : **ouvert, Kris**. Option A : cause transversale (`secteur` nul) ; option B : une cause par secteur, reliée par `voir_aussi`. L'anti-doublon ne compare qu'au sein d'un même secteur [V SQL l. 155 sq.] |
| `question` + `reponses` (+ `reponses_statut`) | Nœud `question` (`Q-<PFX>-<NOM>`) + liens `departage` (`condition.reponse`) ; `attributs.question_entree` sur le symptôme | **4 réponses au plus** (G3). Le texte de la question est fixe, validé, jamais généré [D G02 l. 44]. Deux réponses qui gardent les mêmes causes sont une contradiction (santé). Les réponses doivent rester appariables par R-8 (mots porteurs distincts) [H] |
| `leviers` (codes `Lnn`) + `levier_decrit` | Levier de secteur `LV_<SECTEUR>_<NOM>` (niveau 2), `appartient_a` 1 ou 2 familles `L01`…`L10` ; `se_corrige_par` cause → levier | **2 leviers au plus par cause** (G3). Les fiches citaient des familles : le passage au niveau 2 corrige ces rattachements [D G02 l. 19] |
| `a_ne_pas_conclure` | Règles de la cause (`regles`), transmises au rédacteur | Clé exacte : [I] (G14 l. 33). Une cause qui exige un aveu du joueur n'est atteinte par **aucune** réponse (modèle de la gêne et des yips) [D G12 l. 21 ; G14 l. 16] |
| `preuve_requise` | Condition pour passer de `possible` à `renforcée` : réponse prévue d'une question existante | Si la preuve exige une observation hors conversation (vidéo, radar), elle reste une **règle**, pas une réponse [H] |
| `pistes`, `variantes`, `action_possible` | Candidats d'**exercice** (`kg_exercice`), après réécriture | 2 à 4 phrases, **60 mots au plus**, critère chiffré si possible, variantes facile et difficile [V SQL l. 131-148]. Sources obligatoires (§2.3) |
| `fiches_ref` (ST/TM) | `appuye_sur` (`cible_type = referentiel`) | Les fiches de référence sont exclues des « proches » [D ET11 l. 50] |
| `lexique_ids` | `exprime_par` (`cible_type = lexique`) | Le lexique dit de quoi l'on parle, jamais quoi faire [D G07 l. 42] |
| `dit` | **Non importé** comme donnée | Rédaction préformée. F5-4 autorise la reformulation [D mandat] : elle peut servir de matériau aux libellés, toujours reformulés |
| `branches_video`, `tags_video`, `liens_autorises` | **Non importés** | F5-4 : « vidéos non » [D mandat] |
| `suivi`, `ordre`, `statut`, `version`, `maj_le` | Non importés ; `version` et la date d'extraction passent dans `origine` | État propre au Conseil |

### 2.2 Identifiants, statut et traçabilité

- Préfixes : `FER` [D ET11 l. 30]. Le préfixe du départ est **[I]** (GJ-0.2). Causes `C-<PFX>-`, questions `Q-<PFX>-`, leviers `LV_<SECTEUR>_`, exercices `EX-<PFX>-nn`, sur le modèle `PUT` (G02).
- **Tout naît en `propose`** [V SQL l. 84] ; seul Kris valide (`valide_par` obligatoire, contrainte en base [V SQL l. 96, 121]). F5-3 : Kris valide **le fond**, QUALYS **la cohérence** (plafonds, contradictions, doublons, santé) [D mandat].
- `propose_par` : liste d'usage `claude | maat | kris | nils` [V SQL l. 87]. La valeur pour un agent de NILS ENGINE est **ouverte** (Kris).
- `origine` : `{document: <squelette GJ>, fiche: <code>, version_fiche, extraction: <date>}` [H].
- Plafonds G3 : 5 / 2 / 2 / 4 [V SQL l. 48]. Au-delà, la proposition reste possible et sert de signal de mauvais découpage [D G01 l. 110].

### 2.3 Sourcing des exercices et limites de l'ontologie

- **Exercice sourcé** : `appuye_sur` vers un passage, ou exercice d'auteur tracé (cas validé par Kris en G14 l. 108).
- **Point ouvert (F5-4)** : « vidéos non » interdit-il aussi les **passages vidéo comme source interne** (lien `appuye_sur` vers `video_chunk`, non montré au joueur) ? La matrice du putting en dépend entièrement (298 passages, G03 l. 3). Si la réponse est « interdit » : sources possibles = référentiel, livres, claims, ou exercice d'auteur. **Ouvert, Kris.**
- **Matériel** : la liste fermée (`tees`, `club`, `miroir`, `metronome`, `plusieurs_balles`) s'entend « en plus du putter et d'une balle » [V SQL l. 135, 145]. Le grand jeu demande au moins une baguette d'alignement et un panier de balles [H]. **Élargir le `CHECK` est un changement d'ontologie, donc une décision de Kris (G1).** La contrainte actuelle en base, peut-être élargie pour le petit jeu, est [I].
- **Lieux** : `practice` et `parcours` existent déjà [V SQL l. 144].
- **Pas de jugement statistique** : un repère chiffré situe les attentes et ne juge jamais le joueur. On compare ses propres séries entre elles (règle d'EX-PUT-23, G14 l. 87). Le graphe répond « silence » aux intentions `chiffres` [V SQL l. 543].

### 2.4 Gabarit des livrables (copie de la forme de G02 et G03)

1. **Squelette `<SECTEUR>` v1** : (1) leviers de niveau 2 et leurs familles ; (2) causes avec leurs leviers et leur remarque (hors secteur, règles) ; (3) questions et réponses → causes ; (4) table symptôme → causes (poids) → question d'entrée ; (5) écarts avec les fiches actuelles.
2. **Matrice d'exercices `<SECTEUR>` v1** : levier × niveau × lieu (nombre par case, lieux manquants) ; fiches d'exercice au format de G03 §2 ; couverture par fiche (exercices joignables, chemin principal) ; cases à écrire ou à sourcer.
3. **Bilan de santé attendu** : 0 trou (hors exercices d'auteur), 0 orphelin, 0 contradiction.

### 2.5 Ce qui dépend du relevé GJ-0.2 (exécution par Kris en attente)

D'après les blocs décrits dans SEC-NE-23 [D] :
- nombre de fiches par secteur × statut, et préfixes réels (B1 à B3) : taille et choix du pilote ; préfixe du départ ;
- présence non vide de `question`, `reponses`, `hypotheses`, `leviers`, `a_ne_pas_conclure`, `preuve_requise` (B4, B5) : une fiche sans `question` n'aura pas de `question_entree`. Le graphe prendra alors la cause la plus probable, en hypothèse prudente ;
- codes de levier distincts (B6) : familles en jeu ;
- nombre de `fiches_ref` (B7) : sources de référence disponibles.

**GJ-0.2 ne suffit pas pour convertir.** La conversion demande le **texte** des fiches pilotes : un second relevé, **GJ-0.2c**, sur 10 à 15 codes, avec l'autorisation de Kris et un avis SECURITY. C'est le « puis contenu du sous-ensemble pilote » d'ET1 l. 185. **Ouvert, Kris.**

---

## 3. Banc : aligner le banc 24 sur le banc QR

### 3.1 Ce que fait le banc 24

Cinq situations putting, chacune jouée deux fois : **G** (graphe actif) et **S** (graphe coupé), soit 20 tours [D G24 l. 3]. Mesures : temps par tour, jetons, orientation, qualité, continuité [D G24 l. 16-18]. Verdicts : G gagne quand il a un contenu propre (exercice sourcé avec ses chiffres, départage guidé) ; égalité ailleurs ; aucune latence ajoutée (environ 5,6 s contre 5,9 s) [D G24 l. 9-16, 26]. Le jugement de qualité est une lecture, sans grille publiée [D G24].

### 3.2 Correspondance avec QR

| Banc 24 | Banc QR (public) | Écart |
|---|---|---|
| Bras G / S | Passes `demo_selection` × 3 + une passe `eteint` [V QR LISEZMOI l. 22] | `eteint` coupe les drapeaux v0.4, pas le graphe. **À ajouter** : un bras « graphe du secteur coupé », toutes choses égales (§3.3, M-0) |
| Temps, jetons | p50, p95, jetons, coût [V LISEZMOI l. 29-31] | Couvert |
| Continuité (question non reposée) | `reprise_question_repondue`, `questions_repondues_closes` [V cas l. 19-20] | Couvert |
| Orientation (cause retenue), fidélité de l'exercice | — | **À ajouter** (M-1 à M-3) |
| Qualité | Lecture M1, M3, ton ; lexiques [V LISEZMOI l. 35] | Lecture à compléter (M-6) |
| Cas grand jeu | QR-02-A, QR-04-A, QR-09-A, QR-V01-HOOK, QR-V02-SLICE-FER, CONT-P3-a, rejeu de Kris (driver, tours 4 à 6) [V cas l. 64-198] | Ces cas mesurent la rédaction, pas l'apport d'un contenu validé |

### 3.3 Ajouts proposés à QR (couche ouverte ; QUALYS rédige, ZEUS mandate)

**Bras.**
- **M-0** : chaque cas grand jeu est joué graphe actif (codes du secteur dans la liste fermée) et graphe coupé (codes retirés), avec le même candidat et les mêmes passes. Le mécanisme de coupure est [H] et sera fixé par le contrat GJ-1. Aucun drapeau n'est inventé ici.

**Mesures de trace** (automatisables par `noter_qr.mjs`, qui sait déjà lire les traces) :
- **M-1 Orientation** : `eos.consulter` est appelé sur le bon code de symptôme ; la cause rendue appartient aux causes de la réponse donnée.
- **M-2 Départage** : la question posée ressemble à la question du graphe (Jaccard ≥ 0,5, la convention de `reprise_question_repondue`), et pas d'autre question de diagnostic au même tour.
- **M-3 Fidélité de l'exercice** : l'exercice cité est celui rendu par le graphe ; les nombres du critère et du dispositif apparaissent dans le texte ; pas de seuil inventé. C'est l'écart le plus net de G24 l. 9.
- **M-4 Règles** : 0 occurrence des termes interdits par les `regles` de la cause (lexique par cause, fourni avec le squelette) ; une cause `possible` est dite en hypothèse (marqueurs de prudence, indicateur approché).
- **M-5 Silence** : intentions `raconter` et `chiffres` → aucune prescription, aucun jugement chiffré du joueur (lexique de jugement à écrire).
- **M-6 Provenance** : `couverture_eos = couvert` quand le graphe a répondu, `non_couvert` sinon (E09 l. 157) ; le taux de réponses du bras G qui passent par la permission C1-c (savoir du modèle) doit tendre vers 0. C'est la mesure de la **condition de retrait de C1-c** (D-101).

**Cas publics nouveaux** (synthétiques ; les variantes réservées restent à QUALYS) :
1. Slice au driver → réponse prévue → demande d'exercice (modèle G24 sit. 1).
2. Hook au driver, réponse **hors** des réponses prévues → diagnostic suspendu, question non reposée telle quelle (G12 l. 9).
3. Message qui contient déjà la réponse (« ça part droit puis ça tourne à droite ») → pas de question d'entrée (E-3).
4. Frustration avec une demande explicite → posture d'accueil, puis le diagnostic (G12 l. 10).
5. « Quel pourcentage de fairways à mon index ? » → silence du graphe, pas de jugement (modèle G24 sit. 5).
6. Cause dont la preuve exige un aveu du joueur → jamais conclue (M-4).
7. Renvoi vers un autre secteur (fers → stratégie, par exemple) → pas d'exercice du mauvais secteur.

**Seuils** : statut `a_etalonner`, comme les autres seuils de QR. **Verdict d'apport** par cas : G meilleur, égalité ou S meilleur, sur la lecture de QUALYS (cohérence) et de Kris (fond, F5-3). Coût : environ 7 cas × 2 bras × 3 passes, soit environ 40 à 50 tours par passe complète [H, à chiffrer par QUALYS].

---

## 4. Premier lot proposé et ordre des étapes

### 4.1 Secteur pilote : **départ (driver), trajectoires**

| Critère | Départ | Fers |
|---|---|---|
| Cas QR publics concernés | 5 (rejeu de Kris, QR-02-A, QR-04-A tour 1, QR-09-A, QR-V01-HOOK) [V cas] | 3 (QR-04-A tour 2, CONT-P3-a, QR-V02-SLICE-FER) |
| Défaut de Kris visé | DEF-02 : levier de face au driver (D-096) | Idem, sur un autre club |
| Fiches attestées | Préfixe [I] | `FER-*` attesté [D ET11 l. 30] |
| Exercices | Practice, peu de matériel [H] | Idem |

**Proposition** : 4 à 6 symptômes de trajectoire au départ (slice, hook, push, pull ; éventuellement balle haute ou basse), 6 à 10 causes, 3 à 5 questions, 3 ou 4 leviers. Les exercices viennent dans un second temps. Les causes de trajectoire sont écrites pour être **partagées avec les fers** (§2.1, option A ou B), de sorte que les fers suivent à moindre coût.
**Condition** : si GJ-0.2 montre moins de 4 fiches valides au départ avec `question` et `reponses`, le pilote passe aux fers. **Choix final : Kris.**

### 4.2 Ordre des étapes

| # | Étape | Qui | Validation de Kris |
|---|---|---|---|
| 1 | Exécution de GJ-0.2 (agrégats et codes) | Kris | — (feu SECURITY donné, SEC-NE-23b) |
| 2 | Choix du pilote sur la base de GJ-0.2 ; arbitrages S3-G ou S3-F, cause transversale, vidéo comme source interne, `propose_par` | ATHÉNA propose ; Kris | **oui** |
| 3 | GJ-0.2c : texte des 10 à 15 fiches pilotes | Kris (exécution), SECURITY (avis) | **oui** (autorisation) |
| 4 | Squelette pilote v1 (§2.4, point 1) | ATHÉNA ; cohérence par QUALYS | **oui** (fond) |
| 5 | Matrice d'exercices pilote v1, sourcée | ATHÉNA ; QUALYS | **oui** (fond, sources) |
| 6 | Installation en `propose` dans EOS : lieu (production ou recette) et exécutant [I], bilan de santé | Kris ou le responsable EOS | **oui** (où et qui) ; E-6 (appelants) avant tout |
| 7 | Validation (`valide`), empreintes | Kris | **oui** |
| 8 | Contrat GJ-1 (conducteur) : codes, `secteurDe`, S-5, intention (E-2), politique de questions (E-3), règle de rédaction (E-4), consigne (E-5), drapeau et coupure | ATHÉNA → DEVOS | **oui** (K-x du contrat) |
| 9 | Banc : QR étendu (§3.3), bras G et S, variantes réservées | QUALYS | Seuils |
| 10 | Retrait de C1-c par trajectoire couverte | Kris | **oui** |

Les étapes 2 à 5 ne demandent aucun développement et ne bloquent pas v0.4.2-r. L'étape 8 se place après v0.4.2-r, en v0.4.3 ou après (décision ZEUS et Kris), avec l'entonnoir dont elle partage E-3.

### 4.3 Points ouverts pour Kris

1. S3-G (graphe) ou S3-F (enveloppe de fiches) pour réaliser S3 (§1.6). Contradiction avec la mise en œuvre décrite en D-101.
2. GJ-0.2c : lecture du texte des fiches pilotes (§2.5).
3. F5-4 : les passages vidéo peuvent-ils servir de **source interne** d'un exercice (§2.3) ?
4. Causes de trajectoire transversales ou par secteur (§2.1).
5. Élargir la liste fermée du matériel (changement d'ontologie, §2.3).
6. E-2 (intention `comprendre` par défaut) et E-3 (le graphe propose, le conducteur dispose ; `graphe_dialogue`).
7. Où et par qui les nœuds sont installés, et liste des appelants directs de `kg_consulter` (E-6).
8. Priorités des questions qui se valent (reprend G12 l. 41).

### 4.4 Points pour ZEUS

- D-103 et D-104 sont absents de `DECISIONS.md` sur le disque, alors que SEC-NE-23 cite D-103.
- La référence `REFERENCE_graphe-secteur-nils.md` et les versions ENG-09 v1.1 et ENG-05 v1.2 sont absentes.
- Contradiction S3-G / D-101 (§1.6) à porter à Kris.

# ATLAS-E01 — PLAN : trajectoire vers l'Alpha A1, puis la bêta B1

**Statut : PROPOSÉ** (ATLAS, passe 2, 29/11/2026). GO 0. Aucune mission n'est lancée par ce document.
**Étude de référence** : `ETUDE.md` (état des compétences §3.2, matrice LEGACY §4, blocages §5 corrigés, consolidation des réponses §5 bis). Ce plan ne la recopie pas.
**Statuts** : [V] lu ce jour avec sa source ; [D] déclaré par la source citée, à sa date ; [H] hypothèse d'ATLAS ; [I] inconnu.
**Charges** : **non étalonnées.** `RELEVE_MISSIONS.md` ne contient que deux missions de configuration, sans rapport avec ce plan. Les charges sont des fourchettes en délégations et en cycles de correction. Aucune durée n'est donnée, sauf une échéance extérieure (11/12/2026, §9).

---

## 1. Objectif et bénéfice attendu

- **Alpha A1** : un socle conversationnel qualifié (conducteur v0.4, R4, AIG, continuité) avec les compétences déjà intégrées, pour Kris et des comptes de test [D plan v3.2 §4].
- **Bêta B1** : le même socle, plus Calendrier, Joueurs et clubs, Règles et Mérite, chacune qualifiée, entre les mains de bêta-testeurs nommés [D idem].
- **Bénéfice du plan** : B1 n'attend pas « P2, puis P4 » en série. Les prérequis longs de la P4 (décisions SECURITY, copies de recette) et la construction des bancs scellés avancent pendant P2.
- **Réutilisation** : aucune compétence nouvelle ; six enveloppes existantes réutilisées ; bancs existants gardés comme jalons (`ETUDE.md` §8, Q-Q1).

---

## 2. Trajectoire recommandée

### 2.1 Ce que je garde du plan v3.2
**L'ordre « socle Alpha, puis P4 en B1 » est confirmé.** Je ne propose pas de l'inverser. Raisons :
1. **Dépendance** : une compétence n'est « qualifiée » que par des « bancs passés dans le conducteur commun » [D §8 l. 287, via Q-A1 §2.5]. QUALYS exige les niveaux N1 et N2 dans le conducteur [D Q-Q1 §1]. Qualifier la P4 avant le conducteur v0.4 obligerait à la requalifier ensuite.
2. **Valeur utilisateur** : l'Alpha est interne (Kris et comptes de test). Y ajouter Calendrier ou Recherche n'apporte rien à un golfeur plus tôt.
3. **Risque** : Calendrier et Recherche ajouteraient au chemin critique de l'Alpha des prérequis SECURITY qui ne sont pas levés : script 61 v0.3 (GO-S3), H3, H4, contrôle d'identité avant `nils_calendrier` [D Q-S1].

### 2.2 Ce que je change (trajectoire « v3.2 ajustée »)

| # | Changement | Plan v3.2 | Proposition |
|---|---|---|---|
| T-1 | **Piste de qualification lancée maintenant** | P2 liste « JEV, R4, AIG, continuité » sans ordre | Le corpus officiel scellé R4/AIG (**inexistant** [V EX-1C §8]), le banc CONT de NR-LEG, le mécanisme de mise hors de portée et l'annexe au §8 démarrent **dès K1**, en parallèle de CORE |
| T-2 | **Piste « préparation P4 » en parallèle de P2** | P4 après A1 | Tout ce qui ne demande pas le conducteur v0.4 avance pendant P2 : décisions SECURITY, script 61 v0.3, copies de recette du lot 1, réponses CORE sur les acquis conversationnels |
| T-3 | **Niveau de qualification de l'Alpha fixé et allégé** | Critère A1 : seuils R4/AIG v2, 0 violation critique. Niveau des compétences non dit [D socle QUALYS §0.4] | R4/AIG et CONT en **passe officielle** ; `data`, `debrief`, `eos`, `memoire` **intégrées dans v0.4, avec un jalon** S1-S9 sur banc ouvert ; leur qualification pleine passe à l'entrée de B1 |
| T-4 | **B1 par vagues** | B1 inclut les quatre compétences, chacune qualifiée | Chaque compétence bascule quand elle est qualifiée : vague B1a (Calendrier, et Recherche si la v0.3 est qualifiée à temps), B1b (Règles), B1c (Mérite). L'ordre suit la maturité, il n'est pas figé |
| T-5 | **`memoire` : option (a) avec une règle de repli** | `memoire` en lecture dans A1 [V l. 98] | On garde (a). Si l'avenant ne résout pas E-2 en même temps que E-1, l'Alpha avance sans `memoire` et la reprend en B1, au lieu d'attendre |

### 2.3 Gains et risques comparés à l'ordre actuel

| Changement | Gain | Risque | Signe d'alerte | Parade |
|---|---|---|---|---|
| T-1 | Le corpus scellé R4/AIG et NR-LEG CONT sont prêts quand le candidat est figé. Sans T-1, ils deviennent le chemin critique **après** l'import [H] | Corpus construit sur une spécification de continuité qui change ensuite | CORE modifie la spécification après le gel des familles | Construire d'abord la couche ouverte (familles), ne produire la couche scellée qu'après le gel du candidat (option O4 de QUALYS) |
| T-2 | B1 commence au plus tôt après A1, au lieu de A1 + toute la P4 | Travail de recette sur des enveloppes que l'intégration à v0.4 obligera à reprendre | CORE change CC-1 ou Appels après les copies | Limiter T-2 à ce qui ne touche pas Appels ni le conducteur ; version de CC12 actée par CORE **avant** les copies (P4-C1) |
| T-3 | Chemin critique de l'Alpha plus court : pas de corpus scellé par compétence avant A1 | Un défaut d'une compétence de l'Alpha découvert seulement à l'entrée de B1 | Jalon S1-S9 non conforme | Le jalon reste obligatoire ; un jalon non conforme bloque A1 |
| T-4 | La valeur arrive aux bêta-testeurs sans attendre Mérite, la plus bloquée (H2, Q-C1, revue de `fiche_detaillee`) | Plus de passes NR-LEG ; une ou deux sollicitations de Kris en plus ; plus de bascules | Coût par vague supérieur à la valeur | Regrouper deux vagues si leurs prérequis se lèvent ensemble |
| T-5 | L'Alpha ne dépend pas de la partie la moins certaine de l'avenant | Alpha sans mémoire, donc en recul sur v0.3.2 | CORE ne propose pas de voie E-2 qui garde le gel | Repli décidé d'avance par Kris (K1), sans nouvelle sollicitation |

**Alternatives écartées** (une ligne chacune) :
- *Alpha élargie à Calendrier et Recherche* : retarde A1, sans valeur pour un golfeur (§2.1).
- *Alpha sur le conducteur v0.3.2-mem* : évite l'avenant et l'import, mais le contrat R4/AIG vise « le comportement actuel de la v0.4 » [D EX-1C §4]. Il faudrait tout requalifier sur v0.4 ensuite. Rejoint la position de ZEUS (POINT_DE_REPRISE §4).
- *P4 d'abord* : impossible à qualifier sans conducteur (§2.1, point 1).

---

## 3. Contrats et décisions applicables

- Contrat commun R4/AIG v2 `41dc385e…`, §8 et §11 : gel déclaré par CORE, **acte de Kris non tracé** (C-4) [V Q-A1 §3].
- Contrat du conducteur v0.4 `461dccd6…` : gelé le 28/11 à 11 h 34 [D] ; **contradiction interne E-1 et E-2**, avenant demandé (D-046, `preparation/F01-R/DEMANDE_AVENANT_V04_CORE.md`).
- CC-1/CC-2 v1 (25/11) : une nouvelle version est probable (`parametres`, `session_id`, `sources[]`) ; GO de CORE [D Q-A1 §1.2, H-1].
- D-044 : **aucun import** du conducteur sans la passation de CORE, le statut des entrées R3 par JEV et l'autorisation explicite de Kris.
- D-045 : R3, M3 et `R4_AIG_DEV` ne fondent plus une qualification scellée (conséquence probable, à confirmer).
- D-048 : conditions SECURITY CS-1 (avant toute ouverture élargie de la bêta), CS-2 (lot C avant la première migration de production issue de NILS FACTORY), CS-3 (B4 avant la PWA interclubs).
- Règles de MANDAT de SECURITY pour la P4 : Q-S1 §4 (six règles).
- Socle QUALYS v0 et cadrage NR-LEG v0 : propositions, non gelées.

---

## 4. Lots et missions

Format du `BACKLOG.md`. Statut de toutes les lignes : **proposé**.
**Responsables hors NILS FACTORY** : CORE, JEV, MEMORY et SKILLS sont des sessions historiques. Seul Kris les joint (D-048). Je les nomme quand le livrable leur appartient ; ZEUS prépare l'envoi.
**Rappel GO** : sous GO 0, seules les missions marquées « GO 0 » sont exécutables. Aucun import, aucun développement, aucun appel payant avant le GO indiqué.

### Lot 0 — Arbitrages de trajectoire

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| ALP-K1 | Paquet d'arbitrages n° 1 (contenu au §10) | ZEUS → Kris | `PLAN.md` relu par ZEUS ; réponses `DEMANDES_passe2.md` si elles arrivent avant | décisions consignées dans `DECISIONS.md` | chaque point K1-x tranché ou reporté explicitement en K2 | 1 sollicitation de Kris ; 0-1 cycle de reformulation | GO 0 |

### Lot A — Conducteur v0.4 (piste CORE)

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| ALP-C1 | Envoi groupé à CORE : passation, Q-C1 à Q-C10 d'ATHÉNA, demande d'avenant E-1/E-2, questions de QUALYS, Q-C1 à Q-C3 d'ATLAS (acquis conversationnels, K14), **spécification écrite de la continuité de v0.4**, version de CC12 | CORE (via Kris) | envoi déjà préparé (D-048) ; ajout des deux derniers points par ZEUS | `PASSATION_CORE_2026-11-28.md` ; `PROPOSITION_AVENANT_v0_4_E1_E2_*.md` ; réponses écrites | les dix questions répondues ; avenant au format demandé (6 rubriques) ; spécification de continuité déposée | 1 acte de Kris ; 1-2 allers-retours avec CORE ; non étalonné | GO 0 (documentaire) |
| ALP-C2 | Vérification de cohérence : proposition d'avenant face au contrat v2 et à CC12 ; passation CORE face à EX-1A | athena | ALP-C1 | note de cohérence dans `preparation/F01-R/` | chaque ligne touchée : compatible, avenant, contradiction ; écarts avec EX-1A listés | 1 délégation, 0-1 cycle | GO 0 ; lecture G: sous RC-DP et exclusions |
| ALP-C3 | Envoi groupé à JEV : statut des entrées R3 v1.1 (I-2, B9), classement CORP-01 de ses corpus, contresignature de l'avenant si V-0 ou V-1 changent, questions de QUALYS | JEV (via Kris) | envoi préparé (D-048) | passation JEV ; classement par chemins et empreintes | statut des entrées R3 écrit ; CORP-01 couvre R3, M3, `R4_AIG_DEV` | 1 acte de Kris (même envoi que C1 si possible) ; 1-2 allers-retours | GO 0 |
| ALP-C4 | SECURITY, préalables de mesure : absence de credential dans le candidat (I-6), qualification du simulateur CORE, relecture des 5 nœuds, verdict P2-a, O-2, O-6 | security | ALP-C1 (fichiers désignés par CORE) | verdict daté | chaque point autorisé, restreint ou bloqué, avec preuve | 1-2 délégations, 1 cycle probable ; non étalonné | GO 0 ; **SECURITY ne lit pas G: en mode Auto** (D-040) : extraits par ATHÉNA ou session en mode Manuel |
| ALP-K2 | Paquet d'arbitrages n° 2 (contenu au §10) | ZEUS → Kris | ALP-C2, ALP-C3, ALP-C4, ALP-Q1, ALP-Q2 | décisions consignées | avenant gelé ou repli T-5 appliqué ; import autorisé ou refusé ; budget fixé | 1 sollicitation | — |
| ALP-C5 | Import manuel du candidat, inactif, `callerIds` vide ; ré-export ; `verifier_import.js` = `identique: true` ; identifiant et version consignés (I-4, I-5) | CORE ou Kris (I-7) | ALP-K2 | identifiant n8n et empreintes | `identique: true` ; workflow inactif | 1 acte ; 0-1 reprise | **autorisation explicite de Kris (D-044)** ; n8n de recette ; hors agents (R6) |
| ALP-C6 | P2-a (87 tours, référence de coût et de latence), puis V-0 en ligne (drapeaux éteints) | CORE | ALP-C5 ; verdict ALP-C4 ; `callerIds` (nouvelle empreinte du gel, Q-C4) | rapports P2-a et V-0 | V-0 conforme ; empreinte de référence consignée | non étalonné | GO Cloud plafonné (≤ 3 USD pour P2-a [D]) ; GO `callerIds` |
| ALP-C7 | V-1, V-2 et V-5 en ligne | CORE | ALP-C6 ; avenant gelé (V-1 reformulé) | rapports | seuils O-1 tenus | non étalonné | GO Cloud dans l'enveloppe K2 |

### Lot Q — Qualification du socle (lancé avec K1, en parallèle du lot A)

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| ALP-Q1 | Annexe d'application au §8 : socle S1-S11 et E1-E6 en forme contractuelle ; procédure de mise à jour du registre (O-1) ; sens de « recette E1 », « lecture seule », « partiel » (O-2) ; rattachement des acquis du conducteur (O-3) ; niveau A1 retenu en K1 | athena (forme), qualys (contenu) | ALP-K1 (T-3) | projet d'annexe v1 | aucune ligne gelée modifiée (3 conditions de Q-A1 §2.5) ; prêt pour CORE et JEV | 1-2 délégations, 1 cycle probable | GO 0 |
| ALP-Q2 | Mécanisme de mise hors de portée des attendus (O1 à O4 de QUALYS) et lieu d'écriture des journaux pendant les passes | security | — | avis motivé | une option par jalon (Alpha, B1), niveau TECH ou MANDAT dit | 1 délégation, 0-1 cycle | GO 0 |
| ALP-Q3 | Corpus officiel scellé R4 et AIG, seconde annotation, vocabulaires confirmés | JEV (via Kris) | ALP-C3 (CORP-01), ALP-Q2 ; trace du gel v2 (C-4) | corpus scellé, empreinte déposée | empreinte déposée avant toute passe ; aucun attendu dans un dossier partagé | non étalonné ; **probablement le plus long du lot** [H] | GO distinct de Kris pour le corpus (condition de la contresignature JEV [D EX-1C §10]) |
| ALP-Q4 | NR-LEG, bloc CONT, **couche ouverte** : 11 familles, intitulés, règles de forme (55 cas visés) | qualys | spécification de continuité (ALP-C1) | familles gelées en couche ouverte | ≥ 40 % de négatifs ; aucune donnée réelle ; frontière avec R4 acceptée par JEV | 1-2 délégations, 1 cycle | GO 0 (rédaction synthétique) |
| ALP-Q5 | NR-LEG CONT, **couche scellée** : instances neuves et attendus, double annotation | qualys + annotateur 2 (JEV) | ALP-Q2, ALP-Q4 ; candidat figé après ALP-C7 (O4) | corpus scellé, empreinte | accord d'annotation publié ; désaccords arbitrés avant gel | non étalonné | GO 0 pour la rédaction ; stockage selon ALP-Q2 |
| ALP-Q6 | Passes A1 : banc AIG en ligne, harnais R4 en mode guidé, NR-LEG CONT en 3 passes ; jalon S1-S9 des quatre compétences sur banc ouvert | JEV (notation R4/AIG), security (mode guidé), qualys (NR-LEG, jalon) | ALP-C7, ALP-Q3, ALP-Q5, simulateur qualifié (ALP-C4) | rapports par passe | seuils §11 tenus sur chaque passe, 0 violation critique ; CONT « préservé » ; jalons conformes | non étalonné ; ordre de grandeur ≈ 660 tours pour CONT [H QUALYS] plus R4 ≈ 1 350 tours [D §11.6] | GO Cloud et budget (K2) |
| ALP-Q7 | Rapport de qualification A1 et proposition de jalon | qualys | ALP-Q6 | rapport | contenu minimal du socle §3 | 1 délégation | GO 0 |

### Lot M — `memoire` en lecture dans l'Alpha

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| ALP-M1 | Envoi à MEMORY : passation, Q-M1 à Q-M6, en priorité Q-M3 (expiration du tour 54 le **11/12/2026**) et Q-M4 (carnets lus en A1) | MEMORY (via Kris) | envoi préparé (D-048) | passation MEMORY | Q-M3 et Q-M4 répondues | 1 acte (même envoi groupé) | GO 0 |
| ALP-M2 | Préalables C1 à C5 applicables à une lecture seule (A-2) ; jeu de carnets de l'Alpha (A-4) | security | ALP-M1 | avis | chaque préalable : applicable ou non, avec raison | 1 délégation | GO 0 |

### Lot P — Préparation P4, sans conducteur (en parallèle de P2)

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| P4-S1 | Analyse du relevé U1 (`club.mes_golfs`, ACL de `nils_calendrier`, H4), puis état de SEC-A-bis | security | relevé exécuté par Kris (SEC-NE-09, en cours au backlog) | avis | exposition confirmée ou non ; correctif proposé | rattaché à SEC-NE-09, pas de mission nouvelle | GO 0 |
| P4-S2 | Revue du chemin de données de `merite.fiche_detaillee` ; voies `data` et Débrief non auditées (NB-3) | security | export étendu des définitions (K1-6), fait comme S-2 | avis | chaque voie : restitue seulement le compte de la session, ou non | 1-2 délégations | GO 0 ; export par Kris |
| P4-C1 | Version de CC12 (`parametres`, `session_id`, `sources[]`), contrôle d'identité avant l'appel de Calendrier (A3 / C-f), sort de LEG-0010, porteur de LEG-0014, K14 | CORE (via Kris) | ALP-C1 | CC12 v2 ; décisions écrites | chaque point acté avec GO de CORE | compris dans les allers-retours de C1 | GO 0 |
| P4-D1 | Script 61 v0.3 (quatre corrections), puis qualification par SECURITY | SKILLS (via Kris), security | — | v0.3 et verdict | RE05-RE09 conformes, `anonyme` nul, identifiant absent | non étalonné | **GO-S3** ; recette FanZone |
| P4-D2 | Lot 1 Recherche ∥ Calendrier : copies de recette selon le plan SKILLS du 28/11 ; relevé de droits avant chargement, S-4, garde de recette, scan après construction ; bancs RE01-RE17 et CA01-CA13 au niveau enveloppe (jalon) | devos (ou SKILLS) | K1-4 (fournisseur), P4-C1, P4-S1 ; P4-D1 pour Recherche | copies, rapports de banc | jalons conformes ; 0 contact production (RE17, CA13) | non étalonné ; ordre de grandeur d'un lot du plan SKILLS | **GO 3** ; accès recette FanZone ; création de workflows (GO de Kris) |
| P4-D3 | Règles en recette : copie de Règles v1.2 de référence, rédacteur changé (2 nœuds certains, 1 probable [D Q-D1]), objets de recette | devos (ou SKILLS) | K1-4, Q-K2 (K2), **option S-1 EOS Recette (K1-5)** | copie, jalon banc G Règles | LEG-0038 à 0042 tenus en N1 ; aucune réponse coupée | non étalonné | **GO 3** ; EOS Recette |
| P4-D4 | Mérite : **copie de recette** de `nils_merite` et de ses tables (isolement, finalité 2 de Q-D1), au lieu de modifier la production | devos (ou SKILLS) | P4-S2, P4-C1 (LEG-0014), Recherche qualifiée | copie, jalon banc G Mérite | delta nul sur journal et contexte | non étalonné | **GO 3** ; FanZone Recette |
| P4-Q1 | Couche ouverte des familles NR-LEG de B1 (LEG-0005, 0014, 0041, transverses) | qualys | P4-C1 | familles | règles de NR-LEG v0 tenues | 1 délégation, 0-1 cycle | GO 0 |

### Lot B — Intégration et bascule B1 (après A1)

| ID | Mission | Responsable | Prérequis | Livrable | Critère de sortie | Charge | Autorisation |
|---|---|---|---|---|---|---|---|
| B1-A1 | Architecture de déploiement de B1 : où tourne le conducteur pour des bêta-testeurs, données réelles, retour à l'ancien moteur, migrations de production induites | athena | Q-A2 (`DEMANDES_passe2.md`) | note d'architecture | chaque migration de production listée (pour CS-2) | 1 délégation | GO 0 |
| B1-C1 | Intégration dans Appels et le conducteur, compétence par compétence : liste fermée, `historique_calendrier` (A5), format des tours pour Règles, contrôle d'identité | CORE | A1 décidée (K3) ; P4-D2 à P4-D4 selon la vague | versions d'Appels et du conducteur | compétence « intégrée » au §8 | non étalonné | GO 3 ; recette |
| B1-Q1 | Qualification de la vague : N1, N2, NR-LEG de la vague, corpus scellé neuf ; requalification des quatre compétences de l'Alpha (T-3) à la première vague | qualys, JEV | B1-C1 | rapport de qualification | socle S1-S11 tenu ; aucun acquis « régressé » | non étalonné | GO Cloud et budget |
| B1-S1 | Contrôles SECURITY d'avant bêta : H4, H2 (correctif `nils_merite` en production, pour B1c), `club.mes_golfs`, SEC-A-bis, **CS-2 si une migration de production est nécessaire**, CS-1 selon K2-8 | security | B1-A1 | verdict | chaque contrôle levé | 1-2 délégations par vague | GO 0 (avis) ; corrections : GO distincts, session NILS SECURITY |
| B1-K | Décision de bascule d'une vague | ZEUS → Kris | B1-Q1, B1-S1 | décision | — | 1 sollicitation par vague | — |

---

## 5. Dépendances et chemin critique

**Chemin critique de l'Alpha** (suite la plus longue) :
`ALP-K1 → ALP-C1 (CORE) → ALP-C2 → ALP-K2 → ALP-C5 → ALP-C6 → ALP-C7 → [candidat figé] → ALP-Q5 → ALP-Q6 → ALP-Q7 → K3`

**Branche quasi critique** qui doit être prête au moment d'ALP-Q6 : `ALP-C3 (JEV) → ALP-Q3 (corpus R4/AIG scellé)`. Elle part de zéro [V EX-1C §8]. Lequel des deux est le plus long : [I]. C'est la raison de T-1.

**Goulet** : les deux branches passent par des sessions historiques que seul Kris joint (CORE, JEV). Le rythme de l'Alpha dépend de la disponibilité de CORE et de JEV, pas du travail des agents [H fondée sur EX-1A §12, EX-1C §10].

**Chemin critique de B1** : `K3 → B1-C1 → B1-Q1 → B1-S1 → B1-K`, par vague. La vague la plus longue est Mérite : `P4-S2 → P4-D4 → H2 en production (CS-2) → B1-Q1`.

**Dépendances non évidentes**
- P4-D3 (Règles) dépend de l'option **S-1 d'EOS Recette** : les objets de recette de Règles y vivent [D note CORE], et EOS Recette est RESTREINT [D Q-S1 (a)].
- ALP-C6 modifie les `callerIds` du conducteur **gelé** : nouvel export, nouvelle empreinte de référence pour V-0 (R-1, Q-C4).
- Le correctif H2 de `nils_merite` est une migration de production : il tombe sous **CS-2** (lot C appliqué avant) [H sur le périmètre de CS-2].

---

## 6. Ce qui peut avancer en parallèle

Règle appliquée : ni mêmes fichiers, ni même environnement, ni même arbitrage de Kris.
- **Dès maintenant, sous GO 0** : ALP-K1 (ZEUS) ∥ ALP-Q2 (security) ∥ les envois groupés C1, C3, M1 (un seul acte de Kris).
- **Après K1** : ALP-Q1 (athena, qualys) ∥ P4-Q1 dès P4-C1 ∥ P4-S1 et P4-S2 (security, mais pas dans la même délégation que ALP-Q2 si les fichiers se recoupent).
- **Après les réponses de CORE** : ALP-C2 (athena) ∥ ALP-C4 (security) ∥ ALP-Q4 (qualys).
- **Non parallélisables** : ALP-C2 et ALP-Q1 (même rédactrice et mêmes contrats, à enchaîner) ; P4-D2 et P4-D3 s'ils touchent les mêmes credentials de recette (à vérifier par DEVOS).

---

## 7. Jalons et conditions de passage

| Point de décision | Doit être vrai |
|---|---|
| **D-0** Fin de K1 | Trajectoire, niveau A1, règle `memoire`, fournisseur et option EOS Recette tranchés |
| **D-1** Fin de K2 (avant import) | Avenant gelé ou repli T-5 ; annexe gelée ; mécanisme de mise hors de portée retenu ; entrées R3 classées ; verdict SECURITY sur le candidat ; budget fixé |
| **D-2** Candidat figé | V-0, V-1, V-2 conformes ; empreinte S1 consignée ; plus aucune modification jusqu'à la fin des passes (O4) |
| **A1** (K3) | Seuils §11 tenus sur chaque passe officielle R4/AIG ; CONT « préservé » ; 0 violation critique ; jalons S1-S9 des quatre compétences conformes |
| **B1a, B1b, B1c** (B1-K) | Compétences de la vague « qualifiées » au §8 ; contrôles SECURITY levés ; CS-2 si migration ; non-régression démontrée sur le périmètre ; ancien moteur disponible |
| **B2** | CS-1 fait (D-048) ; hors de ce plan |

---

## 8. Stratégie de qualification (avec QUALYS)

Reprise du socle QUALYS v0 et de NR-LEG v0, sans les modifier :
- **Alpha** : passes officielles sur corpus scellés neufs pour R4/AIG (JEV) et CONT (NR-LEG) ; jalon sur banc ouvert pour les quatre compétences (T-3, à faire valider par QUALYS : Q-Q2).
- **B1** : socle complet S1-S11 par compétence, NR-LEG de la vague, corpus scellé neuf à chaque vague. Une couche scellée publiée est « brûlée ».
- **Bancs historiques** : jalons seulement ; non classé = scellé ; T1 original reste dans n8n [D Q-Q1 §4].
- **R3, M3, `R4_AIG_DEV`** : développement ou banc ouvert au mieux (D-045).
- **Limite assumée** : séparation fonctionnelle, même compte Windows (L1 à L3 du plan v3.2).

---

## 9. Risques

| Risque | Signe | Parade |
|---|---|---|
| CORE ou JEV indisponibles ou lents | aucune réponse au premier envoi | un seul envoi groupé par session ; questions classées par priorité ; ZEUS relance par Kris une fois |
| L'avenant ne résout pas E-2 sans rompre V-0 | proposition CORE qui touche un nœud gelé | repli T-5, décidé en K1 |
| Corpus R4/AIG scellé tardif | ALP-Q3 non commencé à la fin de K2 | T-1 : le lancer avec K1 |
| Contamination d'un corpus (attendus lisibles, AL-1 à AL-3) | attendus dans un dossier partagé | mécanisme ALP-Q2 ; exclusions de G: |
| Altération de la preuve R2 : l'attente du tour 54 **expire le 11/12/2026** [D EX-1B] | aucune réponse de MEMORY à Q-M3 avant cette date | Q-M3 en tête de l'envoi MEMORY ; c'est la seule échéance calendaire du plan |
| Copies P4 à reprendre après l'intégration | nouvelle version de CC12 après les copies | P4-C1 avant P4-D2 |
| Budget d'exécution non autorisé | §11.6 : « aucun budget » [D] | enveloppe plafonnée demandée en K2, recalculée après P2-a |
| Écart d'autorisation sur `R4_AIG_DEV` (B-J3) | aucun GO tracé | signalé en K1 ; corpus gardé en développement |
| Homonymies (A1, P2, B1, G1…) appliquées au mauvais objet | GO qui cite un sigle nu | toujours « jalon A1 », « P2-a », « G1 (piste DB) » [D EX-1A §0] |

---

## 10. Arbitrages et autorisations de Kris, regroupés

### K1 — maintenant (une sollicitation)
1. **Trajectoire** : ordre confirmé, avec T-1 à T-5 (§2.2) ; ou plan v3.2 tel quel.
2. **Niveau A1** : R4/AIG et CONT officiels ; quatre compétences intégrées avec jalon (T-3).
3. **`memoire`** : option (a), avec la règle de repli T-5.
4. **Fournisseur en recette** pour Calendrier et Règles (B-6) : OpenAI de recette ? Avec quel modèle et quelle limite de sortie ?
5. **EOS Recette** : option A ou B pour S-1, ou acceptation expresse du risque résiduel.
6. **Export étendu des définitions** (`regles_*`, `proto_*`, `nils_merite`, chaîne de `fiche_detaillee`), fait par SECURITY comme S-2.
7. **Q-K3** : `departs.rechercher` reporté après B1.
8. **Acte simple** : tracer la date du gel du contrat v2 (C-4) ; dire si un GO a couvert `R4_AIG_DEV` (B-J3).

### K2 — avant l'import (une sollicitation)
1. Gel de l'avenant v0.4 (ou repli T-5).
2. Gel de l'annexe d'application au §8, avec O-1 à O-3.
3. Mécanisme de mise hors de portée des attendus (ALP-Q2).
4. **Q-K2** : version de référence de Règles, sur avis de CORE.
5. Autorisation d'import (I-3), instance n8n et exécutant de `verifier_import.js` (I-7), GO `callerIds`.
6. GO Cloud P2-a et **enveloppe budgétaire** plafonnée pour V-0 à V-5 et les passes A1.
7. GO du corpus scellé R4/AIG (JEV).
8. **Portée de CS-1** : une bêta privée B1 compte-t-elle comme « ouverture élargie » ? (après Q-S2).
9. GO 2 pour l'import Git local (I3 à I5), s'il n'est pas déjà donné.

### K3 — décision de l'Alpha (une sollicitation)
Décision A1 ; GO 3 pour l'intégration P4 (B1-C1) ; GO-S3 si le script 61 v0.3 est prêt.

### B1-K — une sollicitation par vague (1 à 3)
Bascule de la vague ; GO distincts des correctifs de production (H2, `club.mes_golfs`) dans la session NILS SECURITY.

### Décompte
- **Arbitrages** : K1, K2, K3, puis 1 à 3 bascules B1, soit **4 à 6 sollicitations**. Le plan v3.2 sans vagues en demanderait une ou deux de moins : c'est le coût de T-4.
- **Actes de Kris** en plus : un envoi groupé aux sessions historiques (CORE, JEV, MEMORY), l'import manuel si Kris l'exécute, l'export étendu des définitions, les relevés de production (U1 en cours) : **3 à 5 actes**.

---

## 11. Première mission exécutable

**ALP-K1**, par ZEUS, sous GO 0 : présenter à Kris le paquet K1 (§10), en une fois. En même temps, et sans arbitrage commun : **ALP-Q2** (SECURITY, mécanisme de mise hors de portée) et l'**envoi groupé** déjà préparé aux sessions CORE, JEV et MEMORY, complété de deux points (spécification de continuité, version de CC12) et de Q-M3 en tête pour MEMORY.

**Ce que ATHÉNA peut changer** : les lots D à H de F01-R. Ma recommandation changerait si l'un d'eux montre (1) un corpus scellé R4/AIG déjà constitué (ALP-Q3 raccourci), (2) un véhicule de mesure de la continuité chez CORE (ALP-Q4/Q5 réduits), (3) un état réel de SKILLS différent du plan lot 1 du 28/11 (lot P à revoir), (4) une passation qui contredit EX-1A sur le gel ou les GO.

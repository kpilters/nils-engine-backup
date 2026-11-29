# F01-R — Fiches par chantier (étape 1, v1, 29/11/2026)

Rédigées par ZEUS à partir des extraits d'ATHÉNA (`preparation/F01-R/extraits/`), sans lecture de G: (SEC-NE-07 §4.1). Chaque fiche résume l'extrait ; **le détail, les sources et les statuts [V]/[D]/[I] sont dans l'extrait cité**.
**Classement (mandat §6)** : aucune passation n'existe. **Tous les chantiers sont donc « à qualifier »**, aucun n'est « prêt ».

## Vue d'ensemble

| Chantier | Rôle pour l'Alpha A1 | Dernier état écrit | Blocage principal | Prochaine action utile | Extrait |
|---|---|---|---|---|---|
| **CORE / CONVERGENCE** | **critique** : conducteur v0.4 | 28/11 : v0.4.0-cand construit, 97 tests sur 97 hors ligne, non importé | contradiction interne au contrat v0.4 (E-1, E-2) ; séquence P2 en 7 étapes ; aucune mesure de la continuité | envoi groupé (passation, avenant, spécification de continuité) | EX-01 §1, EX-1A |
| **JEV / R4 / AIG** | **critique** : critère de l'Alpha | 28/11 : R3 NON CONFORME (5 violations critiques), M3 terminé, rien d'exécuté pour R4/AIG | corpus officiel scellé R4/AIG inexistant ; statut des entrées R3 v1.1 non écrit (B9) | envoi groupé (statut R3, CORP-01, corpus R4/AIG) | EX-1C |
| **MEMORY** | `memoire` en lecture E1 | 28/11 : W3 acquis avec réserves, ratifié en substance ; R2 clos par décision | E-2 (sans avenant, `memoire` est perdue en v0.4) ; préalables C1 à C5 pour une lecture seule | envoi groupé ; **échéance du 11/12** (attente du tour 54) | EX-01 §2, EX-1B |
| **SECURITY (chantier)** | préalables de mesure et d'avant bêta | 29/11 : lot A de Fanzone PROD appliqué ; 28/11 : P2-a qualifié sous conditions, E0 ratifié | A-bis peut-être ouvert ; CS-1 à CS-3 non faits ; L6 suspendu | Q-SEC-1 à 7, A-bis en tête | EX-1D |
| **SKILLS / ANALYTICS** | `data`, `debrief` en lecture | 26/11 et 28/11 (plan lot 1) | les copies appelées en recette diffèrent de la cartographie ; preuve « recette E1 » de `data` introuvable | QE-S1 à 5 | EX-1E, ATLAS-E01 |
| **GOLF INTELLIGENCE** | `eos` sur fiches fermées | état v2_11 en retard sur P1 (26/11) | choix des codes ST et TM par le conducteur non défini ; conseil en B1 contradictoire | QF-G1 à 8 | EX-1F |
| **LEGACY / DATA** | référence de non-régression | 28/11 : baseline du 23/11, 44 capacités (19 P0) | registre non validé (L2-3) ; DATA PLATFORM sans responsable ; brouillons divergents publiables par erreur (S12) | L-1 à L-9 ; désignation d'un responsable DATA | EX-1H |
| **TRAJECTOIRE** | hors de l'Alpha et de B1 (P6) | 28/11 : T2-A livrée, pas de GO T2-B | liste de blocages incomplète (T-4) | T-1 à T-10, sans urgence | EX-1G |
| **Compétences P4** (registre §8) | hors de l'Alpha (B1) | voir ATLAS-E01 | décisions SECURITY, fournisseur, isolement de recette | lot P du `PLAN.md` | `etudes/ATLAS-E01/` |

## Fiches

Rubriques du mandat §4 : dernier état vérifié, dernière action, versions, décisions gelées, qualifications acquises, travaux restants, dépendances, blocages, autorisations, prochaine action utile. Chaque rubrique renvoie à la section de l'extrait.

### CORE et CONVERGENCE — à qualifier
- **Versions** : Orchestrateur v2.9.56 et Agent v1.9.79 en production ; conducteur gelé v0.3.2-mem en recette, inactif (export `ea0847e1`) ; candidat v0.4.0-cand `daf83f8b…`, non importé. Voir EX-01 §1.2 et EX-1A.
- **Décisions gelées** : contrat v0.4 `461dccd6…` (gel du 28/11, 11 h 34) ; contrat commun R4/AIG v2 `41dc385e…` (gel par Kris non tracé, C-4).
- **Autorisations** : G1 consommé ; E0 ratifié, exécution [I] ; GO de conception post-R3 et de développement v0.4 consommés ; aucun GO d'import (D-044).
- **Travaux restants** : avenant E-1/E-2 ; import ; P2-a (`callerIds` sur le gel, nouvelle empreinte) ; V-0, V-1, V-2 ; mesure de la continuité.
- **Risques de régression** : `callerIds` sur le gel (R-1) ; sigles A1, P2 et G0-G12 employés avec un autre sens que dans le plan v3.2.
- **Prochaine action** : envoi groupé à CORE (`ENVOIS_GROUPES_v3.md` §1).

### JEV, R4 et AIG — à qualifier
- **Qualifications** : R3 v1.1 NON CONFORME, mesure close ; M3 « conditionnel, non généralisable » ; R4/AIG non exécutés.
- **Seuils connus** : 0 violation critique par passe ; abstentions injustifiées ≤ 10 % ; médiane et pire cas (contresignature JEV, EX-1C). Les §11, §12 et §15 du contrat v2 restent à extraire.
- **Corpus** : les attendus de R3, M3 et `R4_AIG_DEV` circulent dans des documents partagés (D-045), ce qui les rend probablement inutilisables pour une qualification scellée.
- **Prochaine action** : envoi groupé à JEV (§3).

### MEMORY — à qualifier
- **Versions** : moteur v0.2.3 `06ec31b7…`, pilote v2.4.1 (banc 202/202), carnet v1.2.
- **Opérations** : aucune laissée à moitié faite d'après les pièces ; écritures R2 du 27/11 entre 01 h et 08:07 [I].
- **Alpha** : lecture du carnet du compte et de la fiche courante, sous le rôle de lecture, sur des comptes `SYNTH-*` ou de test ; préalable C3 ouvert.
- **Prochaine action** : envoi groupé (§2), Q-M3 en tête (échéance du 11/12).

### SECURITY (chantier) — à qualifier
- **29/11** : lot A appliqué, recette technique conforme [D Kris]. Lots A-bis [I], B, C et S+1 au backlog.
- **Conditions** : CS-1 (S+1, avant toute ouverture élargie de la bêta), CS-2 (lot C, avant la première migration de production issue de NILS FACTORY), CS-3 (B4, avant la PWA interclubs).
- **Prochaine action** : A-bis (§4).

### SKILLS et ANALYTICS — à qualifier
- **Alpha** : `data` intégrée (preuve E1 à retrouver), `debrief` en lecture (conversations CV non prouvées).
- **P4** : plan lot 1 du 28/11, enveloppes existantes, adaptations sous GO 3 (ATLAS-E01).
- **Données personnelles** dans deux documents : assainissement demandé (K3 du prompt v2).

### GOLF INTELLIGENCE — à qualifier
- **Alpha** : enveloppe `eos` sur fiches fermées prête (15 codes, banc 8/8, 0 LLM, 0 écriture) ; le choix des codes par le conducteur reste à définir.
- **B1** : contradiction entre « conseil au niveau actuel » et le critère « qualifiée » (arbitrage de Kris, D du lot 02).
- **Budget** : trois versions qui divergent (EX-1F).

### LEGACY et DATA — à qualifier
- **Acquis** : baseline du 23/11 (6 composants avec empreintes), registre de 44 capacités ; L3 à L9 non commencées.
- **Risque S12** : publication accidentelle de brouillons divergents (Agent, Règles).
- **DATA PLATFORM** : sans responsable ni inventaire ; identifiant de l'enveloppe DATA incertain (D-H1).

### TRAJECTOIRE — à qualifier
- T2-A livrée ; aucun GO T2-B ; 6 points bloquants de SECURITY ; hors chemin critique.

## Points transverses
- **Exclusions de lecture** : `preparation/F01-R/EXCLUSIONS_G.md`.
- **Conditions d'arrêt §7 rencontrées** : D-045 (corpus, plusieurs occurrences, traitées par exclusion) ; D-046 (contrat v0.4, avenant demandé).
- **Étapes suivantes de F01-R** :
  - étape 2 (ATHÉNA : graphe des dépendances, contrats gelés) ;
  - étape 3 (SECURITY : opérations autorisées, restreintes ou bloquées) ;
  - étape 4 (QUALYS : critères) ;
  - étape 5 (DEVOS : missions exécutables) ;
  - étape 6 (plan consolidé).
  - **Proposition de ZEUS** : `etudes/ATLAS-E01/PLAN.md` couvre déjà en grande partie les étapes 2, 4 et 6 pour l'Alpha et la P4. Après la réponse de Kris aux points A1 à A3 du lot 02, ces étapes sont réduites à un **complément** (lot I, chantiers hors Alpha). On ne les refait pas.

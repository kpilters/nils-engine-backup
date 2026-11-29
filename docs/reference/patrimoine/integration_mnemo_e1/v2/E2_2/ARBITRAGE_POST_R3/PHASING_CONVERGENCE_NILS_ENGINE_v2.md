# Phasing de convergence NILS ENGINE — v2 (CORE, 28/11/2026)

Ce document remplace la succession Φ0 à Φ6 du dossier v1 (§8.2). Le dossier lui-même reste intact.

Le phasing comporte **quatre branches parallèles**. Une étape n'attend une autre que si une **dépendance bloquante réelle** existe. Les dépendances bloquantes sont marquées ⛔. Les points de convergence sont nommés CV-1 à CV-4. Aucune date n'est engagée.

Légende : ✅ fait · ▶ prêt, attend un GO ou un avis · ◻ à préparer · ⏸ suspendu par décision.

---

## Branche A — Intelligence conversationnelle

| Étape | Contenu | Dépend de | État |
|---|---|---|---|
| A1 | **P2-a** : référence de coût et de latence du conducteur actuel | ⛔ verdict SECURITY ; ⛔ GO `callerIds` (F-1) ; ⛔ GO Cloud | ▶ |
| A2 | **Contrat conducteur v0.4** (conception) : signal `qualification` facultatif (A-1), lecture d'index avant sélection, récupération complémentaire contrôlée, bloc `propositions_memoire`, typologie d'ancrage, garde de retrait, blocs mémoriels typés | rien | ◻ maintenant |
| A3 | **Version candidate du conducteur** (recette, inactive), construite d'après A2 | ⛔ GO développement (F-2) ; A2 | ◻ |
| A4 | Qualification de la fonction A (aiguillage) : banc d'aiguillage, A-0 contre A-1, A-2 et A-4 | A3 ; ⛔ GO Cloud plafonné ; attendus d'aiguillage figés (JEV) | ◻ |
| A5 | Qualification de la fonction B : ablation corrigée (A0/C1, C1→C2→C3) sur R3 en non-régression, et rédaction comparée avec et sans le bloc | A3 ; ⛔ GO Cloud plafonné ; A1 souhaitable, pour disposer de la référence de coût, mais pas bloquant | ◻ |
| A6 | Corpus indépendant **R4** et banc d'aiguillage (JEV) | ⛔ commande F-3 ; **ne dépend pas d'A3** | ◻ en parallèle |
| A7 | Décisions D (conditionnel), JEV enrichi (A-2), approfondissement (A-4) | A4, A5, A6 | ◻ |

Ce qui **n'attend pas** R4 : A2, A3, A5 (R3 en non-régression), A4 sur les cas d'aiguillage existants, et toute la branche C.

---

## Branche B — Fondations mémorielles et transactionnelles

| Étape | Contenu | Dépend de | État |
|---|---|---|---|
| B1 | L6 r8.1 : avis SECURITY sur A, B, D, T-P3-CONC, T-P6-IDEM et la migration des clés ; puis essais annulés | ⛔ verdict SECURITY ; ⛔ GO essai ; ⛔ moyen d'exécution à deux sessions pour T-P3-CONC | ▶ soumis |
| B2 | P9 : convergence de la conception MEMORY (v1 et addendum 01) avec CORE. CORE confirme sur la base vivante (blocs, vue, `oubli_avant`) en lecture seule ; arbitrages D-1 à D-7 | conception MEMORY ✅ ; confirmation CORE (lecture seule, GO de lecture) | ◻ |
| B3 | **D-6** : inventaire des contextes. Le conducteur est fait (dossier v1 §4.3). Hors conducteur, avec SECURITY : NPE, Iris, Maât, Hermès, administration, tours ≤ T | ⛔ disponibilité SECURITY | ◻ maintenant |
| B4 | E2 : contributions qualifiées (socle unique). Leur format intègre la typologie d'ancrage (classes 1 à 4), le tour, le rang et la provenance | **CV-1** (format de proposition) | ◻ |
| B5 | Restitution : règle R-VR et adaptation de la réponse quand CORE refuse (séquence D-a) | A2 pour le format ; pas de dépendance à la qualification | ◻ |
| B6 | EOS PROD : lecture agrégée du lot 2e | ⛔ avis SECURITY ; ⛔ autorisation distincte ; garde-fou de session | ▶ soumis |
| — | L6 | ⏸ suspendu | ⏸ |
| — | E0 | ✅ exécuté, à ne pas rejouer | ✅ |

Ce qui **n'attend pas** l'arbitrage conversationnel : B1, B2, B3, B6, et B4 sur sa structure (tables, ordre, oubli). Seul le **format des propositions** entrant dans B4 converge avec A (CV-1). Il se fixe au niveau du contrat, sans attendre de qualification.

---

## Branche C — Universalité des compétences

| Étape | Contenu | Dépend de | État |
|---|---|---|---|
| C1 | Préparation (`PREPARATION_INTEGRATION_COMPETENCES_RECETTE_v1.md`) | rien | ✅ ce dépôt |
| C2 | Enveloppes de recette isolées, par ordre de priorité : Recherche, Calendrier, Règles, Mérite, EOS ouvert, conseil de jeu | ⛔ mission SKILLS (F-4) ; ⛔ avis SECURITY par compétence qui écrit ou lit des données personnelles ; données de recette (FanZone et EOS Recette) | ◻ |
| C3 | Branchement dans une **nouvelle version** d'Appels de recette (le gel actuel n'est pas touché) | C2 ; ⛔ GO | ◻ |
| C4 | **Jalon conversationnel transverse** : conversations multi-compétences, débrief, progression, échanges libres, absence d'intrusion, coût et latence | C3, et la version conducteur disponible (actuelle ou A3) ; attendus figés | ◻ |
| C5 | Référence de production : mesurer l'agent v1.9.79 sur les mêmes conversations (copie de banc, sans écriture, existante) | rien de nouveau ; ⛔ GO Cloud | ◻ |

Ce qui **n'attend ni** R4, **ni** A3 : C1, C2 et C3. C4 peut démarrer sur la version actuelle du conducteur, puis être rejoué sur A3.

---

## Branche D — TRAJECTOIRE (chantier indépendant)

| Étape | Contenu | Dépend de | État |
|---|---|---|---|
| D0–D3 | T0 à T3 : laboratoire hors ligne et synthétique (session TRAJECTOIRE) | GO T0 donné | en cours (TRAJECTOIRE) |
| D4 | Compatibilité du conducteur : blocs `trajectoire` et `rappel` vides par défaut, en-têtes de génération, contrôle logique | A2 (contrat), **CV-3** | ◻ conception CORE |
| D5 | T4 (S2) : intégration native en recette | ⛔ B2 et B4 qualifiés (P9, E2) ; ⛔ GO CORE, SECURITY et fondateur | ◻ |
| D6 | T5 (S5) : évaluation comparative C3 → C4 (ablation) | D5, A3 | ◻ |

**Aucun composant TRAJECTOIRE n'est développé dans CORE.** Les branches A à C fonctionnent sans D.

---

## Points de convergence

| Id | Convergence | Branches | Ce qui est figé ensemble | Condition |
|---|---|---|---|---|
| **CV-1** | Format de proposition et de contribution | A2 ↔ B4 | champs `nature`, `ref`, `valeur_finale`, `ancrage{classe, appui, question_id, ref, normaliseur}`, `risque_retrait`, tour et rang | revue SECURITY et MEMORY du contrat ; aucune qualification requise |
| **CV-2** | Conducteur candidat intégré | A3 ↔ C3 ↔ B5 | version candidate du conducteur, nouvelle version d'Appels, restitution | A3 et C3 disponibles ; avant la qualification C4 complète |
| **CV-3** | Contrat mémoriel typé | A2 ↔ D4 ↔ B2 | blocs, en-têtes, contrôle logique, suspension et coupure P9 | avis SECURITY (DA-2) |
| **CV-4** | Décision bêta du nouveau moteur | A, B, C | résultats A4, A5, C4 ; L6 et P9 selon leurs conditions ; sécurité | décision du fondateur |

---

## Dépendances bloquantes réelles (liste exhaustive)

1. **SECURITY** :
   - verdict P2-a (A1) ;
   - verdict L6 r8.1 (B1) ;
   - avis EOS PROD (B6) ;
   - avis sur le contrat mémoriel (CV-3) ;
   - avis par compétence (C2) ;
   - D-6 hors conducteur (B3).
2. **Fondateur** :
   - F-1 : `callerIds` et GO Cloud P2-a ;
   - F-2 : développement A3 ;
   - F-3 : commande R4 ;
   - F-4 : mission SKILLS ;
   - F-5 : conseil de jeu ;
   - F-6 : EOS ouvert ;
   - F-7 : textes synthétiques ;
   - les GO Cloud de chaque mesure.
3. **Techniques** :
   - moyen d'exécution à deux sessions pour T-P3-CONC (B1) ;
   - données de recette représentatives pour Recherche, Calendrier et Mérite (C2) ;
   - confirmation sur la base vivante pour P9 (B2).

**Pas une dépendance** : R4 n'est requis ni pour A2, A3 et A5, ni pour la branche C. L'arbitrage conversationnel n'est requis ni pour B1, B2, B3 et B6, ni pour la structure de B4.

---

## Actions immédiates possibles (sans GO supplémentaire, documentaires)

1. Transmettre à SECURITY la demande ciblée P2-a (texte prêt : addendum §4.3).
2. Rédiger le **contrat conducteur v0.4** (A2), qui inclut CV-1 et CV-3.
3. Préparer avec SECURITY la grille D-6 hors conducteur (B3).
4. Préparer les fiches de mission par compétence pour SKILLS (C2), dès que F-4 est décidée.

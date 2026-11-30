# Référence documentaire — méthode « graphe-secteur-nils »

- **Statut** : document de référence (méthode et ontologie), **pas un Skill** et pas une procédure à exécuter. Aucune migration en production (Kris, 30/11/2026 ; D-103 F5-5).
- **Origine** : `SKILL.md` du compte claude.ai de Kris, transmis par Kris le 30/11/2026 (copie reçue : `Downloads\SKILL_graphe-secteur-nils.md`). Renommé ici pour qu'aucun outil ne le prenne pour un Skill (règle A4-ter : aucun `SKILL.md` hors `.claude`).
- **Modification de ZEUS** : la référence du projet Supabase EOS citée ligne 8 de l'original est **masquée** (règle : aucune référence de projet dans le dépôt). Rien d'autre n'est changé.

---

---
name: "graphe-secteur-nils"
description: "Construire et brancher un secteur du graphe de connaissance NILS (petit jeu, stratégie, mental, data…) avec la méthodologie éprouvée sur le putting : squelette, exercices, validation EOS, branchement, banc."
---

# Construire un secteur du graphe de connaissance NILS

Méthodologie issue du secteur pilote **putting** (nov. 2026 — docs `claude/graphrag/01` à `24` du projet NILS). Un « thème » = un secteur de jeu (petit_jeu, strategie, mental…) ou un domaine transverse (data). Tout vit dans EOS (projet Supabase `<référence du projet EOS masquée>`), tables `kg_*`.

## Règles non négociables (décisions de Kris)
- **Tout entre en statut `propose` ; seul Kris valide** (`valide`, avec `valide_par`). Le graphe d'un secteur ne sert aux joueurs qu'une fois validé ET le secteur ajouté à `kg_reglage.graphe_secteurs_actifs`, d'abord sur comptes de test.
- **Ne jamais toucher aux secteurs validés** en travaillant un nouveau secteur : modifications strictement limitées au secteur en cours.
- **Chaque exercice est sourcé** : vidéo EOS (liens `appuye_sur`), fiche validée, ou création NILS assumée (notée comme telle). Jamais de source artificielle.
- **Jamais transformer une statistique de population en jugement sur un joueur** — les repères chiffrés portent la mention et la règle `a_ne_pas_conclure`.
- **Norme des textes** : consigne d'exercice ≤ 60 mots, phrases courtes, vocabulaire golfeur (voir `topics/vocabulaire-golf` : « face square » jamais « carrée », backswing/downswing gardés, traversée pour follow-through…).
- **Corrections d'abord, validation ensuite** : toujours appliquer les correctifs en EOS et vérifier AVANT de passer les statuts à `valide` (leçon du 16/11 : une validation partie avant les corrections à cause d'un timeout de confirmation).

## L'ontologie (fixe, décidée le 16/11)
Types de nœuds : `symptome`, `cause`, `question`, `levier`, `famille`, `exercice`.
Types de liens : `revele`, `departage`, `se_corrige_par`, `appartient_a`, `s_entraine_par`, `appuye_sur`, `exprime_par`, `voir_aussi`.
Plafonds : 5 `revele` par symptôme, 2 `appartient_a`, 2 `se_corrige_par`, 4 réponses par question de départage.
Correspondance fiches : chaque symptôme porte `attributs.fiche` = code `conseil_fiches` et `attributs.question_entree` = sa question d'entrée — c'est ce qui relie le graphe à la compréhension existante sans nouvelle détection.

## Les étapes

### 1. Squelette du secteur (doc `02_<secteur>_squelette`)
Partir de la carte des liens de Kris (symptômes ≠ causes, hypothèses départagées par une question, chaque problème relié à un levier). Lister : symptômes (formulations de joueur, « Je rate… »), causes (libellés d'explication), questions de départage (chaque réponse → causes), leviers, familles. Auditer contre l'existant EOS (fiches, vidéos) pour enrichir, jamais doublonner. Relecture de Kris avant toute migration.

### 2. Matrice des exercices (doc `03_<secteur>_matrice`)
Un exercice par cause au minimum (`se_corrige_par` / `s_entraine_par`), avec : consigne (≤ 60 mots), dispositif, critère de réussite observable sans jugement, variantes facile/difficile, matériel, lieu, niveau. Sourcer chaque exercice (chunks vidéo via `appuye_sur`, ou création NILS notée). Les repères chiffrés viennent de `reperes_externes` (copie du référentiel externe, avec secteur, source, fiabilité) — jamais inventés.

### 3. Migrations EOS
SQL sans commentaires via apply_migration (les confirmations destructives expirent en 120 s : prévenir Kris d'être présent). Ordre : nœuds → liens → exercices → attributs, tout en `propose`. Conformité : rejouer la migration sur une base locale de référence et comparer les empreintes md5 (nombre de lignes + md5 agrégé) entre EOS et la référence avant d'annoncer quoi que ce soit.

### 4. Relectures de Kris (docs `11`, `12`…)
Soumettre par lots : libellés, textes d'exercices, liens. Appliquer ses corrections exactement (pas de réécriture d'initiative : « il n'y a aucune raison de réécrire des exercices corrects, sourcés et conformes »). Vérifier `kg_v_sante` : zéro anomalie (un exercice validé avec auteur n'est pas un « trou »).

### 5. Validation
Sur GO explicite de Kris seulement : passer nœuds, liens, exercices à `valide`. Re-vérifier les empreintes et la santé après.

### 6. Branchement (réutiliser l'infrastructure, ne rien recréer)
Le branchement est DÉJÀ construit (Conseil de jeu v0.24+) : nœuds « Préparer le graphe », colonne `graphe` de « Contenus » (`kg_graphe_actif` + `kg_consulter` + consigne d'exercice jointe), « Injecter le graphe », état `kg` dans « Sortie conseil ». Pour un nouveau secteur : **une seule action** — l'ajouter à `kg_reglage.graphe_secteurs_actifs`, comptes de test d'abord (`comptes_test` = uuid Fanzone). Les symptômes frontières avec les secteurs voisins (liens `voir_aussi`) sont le point à tester en priorité.

### 7. Banc avant élargissement (doc `24` comme modèle)
5 situations en plusieurs tours, chaque situation jouée avec graphe actif (uuid de test) et graphe coupé (uuid hors comptes_test), mêmes messages. Mesures : temps par tour, tokens, orientation (bonne cause/question), qualité (norme, fidélité aux sources), continuité (pas de question reposée, état qui suit). L'entrée webhook de banc du Conseil se réactive le temps du banc puis se redésactive. Verdict chiffré avant d'élargir les comptes puis les joueurs.

## Journal
Chaque étape produit son doc numéroté dans `claude/graphrag/` (projet) et le dossier GraphRAG du PC de Kris, avec versions publiées, empreintes, et retour arrière (republier la version précédente, ou vider `graphe_secteurs_actifs`).

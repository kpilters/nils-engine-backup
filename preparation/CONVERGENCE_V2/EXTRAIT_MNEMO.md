# EXTRAIT-MNEMO : ce que la convergence reprend du dossier MNÉMO

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandat** CONV-ATHENA (GO 3, D-143, D-144). **Statut** : extrait de travail. Rien n'est ratifié ni modifié.
- **Source** : `NILS SHARED\03_MEMORY_PROGRESSION\MNEMO_HINDSIGHT\` (lecture seule). La note d'arbitrage s'y trouve [V Glob] ; aucune occurrence dans NILS LEGACY.
- **Notation** : [V] vu par ATHÉNA ; [D] déclaré par le dossier ; [R] ratifié ; [P] proposé ; [H] hypothèse ; [I] inconnu.
- Aucune donnée personnelle ni aucun secret rencontré dans les documents lus.

## 0. A3 (contrôle préalable) et intégrité

```
A3 — CONV-ATHENA — 03/12/2026 (heure non relevée : aucune horloge)
Etape 0 (ZEUS) : Skills inconnus : anthropic-skills:artifact-emulator (écart accepté, D-144 ; non appelé)
E1 : 8/8   E2 : omis (avis §1)   E3 : 0 (casse : sensible)   Classes [..] : 8/8
P-S : >=1 ; tronque : oui      P-L : >=1 ; tronque : non
C (S) : 10 motifs, 0 chemin      C (L) : 10 motifs, 0 chemin
Anomalies : aucune
Chemins trouves : aucun
Verdict : CONFORME (0)
```

**Intégrité : non vérifiée.** Les 10 fichiers du dossier sont présents [V Glob : 5 documents v1, addendum, note, 3 manifestes]. Aucune empreinte n'a été calculée. La commande du §2 de `SEC-MNEMO-LECTURE.md` reste à lancer par Kris.

| Fichier | SHA-256 **déclaré** par son manifeste |
|---|---|
| `MNEMO_ARCHITECTURE_CIBLE_v1.md` (ARCH) | `0b19fcd9d70a0fbf40bb185333c22e33d38f4ca4b9b07d9cc8de5077a5337380` |
| `MNEMO_CONTRATS_ENGINE_v1.md` (CONT-M) | `3b0c85dd657dd635034dc5972a4f6f9cf66125ffbf1f300b5d4983994a71b3ab` |
| `MNEMO_HINDSIGHT_COMPATIBILITE_v1.md` (COMP) | `371462603b5b5f45cac065a0631c50da32c2bcd297dbf0bd76c4d63ef7050dd3` |
| `MNEMO_HINDSIGHT_PROTOCOLE_POC_v1.md` (POC) | `161c2a7789536c7c8efc8a8a76cb9081e6ec2253ae6ed7e34317e9346580323c` |
| `MNEMO_PASSATION_ZEUS_v1.md` (PASS) | `4e2703ad91d4f4f9f7af5185705817e3fe8566c001969139708b78613e5f7194` |
| `ARBITRAGE_PO_SIMPLIFICATION_OUBLI_v1.md` (ARB) | `ec6c873bd456f50d46e17ff1b75535ba2cbd24f03cd01b50fd37ddefef9e1c1f` (texte identique à la référence du mandat de Kris [V]) |
| `ADDENDUM_01_..._SIMPLIFICATION_P9.md` (ADD) | `36911314236436bfaab43129f8c20ba43fd65dcee9f20b0e52b3a351003e9fcc` |

## 1. Acquis réutilisables [D, sauf mention]

| Acquis | État | Source |
|---|---|---|
| Moteur Mnémo v0.2.3 (`06ec31b7…`), pilote v2.4.1, banc 202/202 | candidat sur W3 ; le banc est une « référence de non-régression historique » | PASS §1 |
| Écriture du carnet par un seul chemin, `carnet_consolider` (R2 v3.4) | existant ; état de la base « à confirmer par CORE » | PASS §1 |
| Lecture E1 : carnet compact (compte et fiche) | existant ; seuil indicatif 1 500 tokens | CONT-M §1 |
| Oubli de ligne avec empreinte et refus de recréation | « déjà construite et testée » | ARB §3 |
| Étude Hindsight (commit `368d402d`, 1.3.1, MIT) : matrice de 32 capacités, aucune extension du code | cadrage, rien d'installé | COMP |
| Corpus `SYNTH-TRJ` v1.0 gelé, adverses ADV-01 à 12 | réutilisables par le POC | POC §3 |

**Décisions acquises DM-1 à DM-11** [R, déclarées Kris 02/12 ou TRAJECTOIRE v2.1 ; les orientations principales sont reprises au §4 du mandat] : Hindsight encapsulé, remplaçable, hors chemin critique, sans Reflect en dialogue ; un seul rédacteur du carnet (C5 pour les engagements) ; modèles Cloud ; dimensionnement « quelques centaines de joueurs » ; une banque par joueur ; Hindsight retenu seulement sur valeur démontrée.

## 2. Contrats ENGINE-Mnémo, confrontés à ENGINE (premier passage de H0 / DP-8)

MEMORY déclare n'avoir pas relu l'état d'ENGINE (CONT-M, en-tête). « Existant » y désigne EOS ou la recette, pas ENGINE.

| Id | Objet | Statut MNÉMO | Dans ENGINE |
|---|---|---|---|
| C-M1 | contributions qualifiées | proposé ailleurs | absent |
| C-M2 | `carnet_consolider` | existant | jamais appelé : le conducteur n'écrit rien [V SPEC_CONTINUITE v1.1 R-17] |
| C-M3 | lecture du carnet | existant | `memoire.lire` E1 dans la chaîne gelée, garde `controle_contexte` (AV-1 v1.2 gelé, D-082) [V] ; recette seule |
| C-M4 | oubli, frontière, génération | proposé | contrat v0.4 E2 et E6 (gelé) les cite ; non fournis en E1 [V] |
| C-M5 | contexte relié | proposé | bloc `trajectoire` typé, vide [V `controle_contexte.js`] |
| C-M6 | `mnemo_archives(membre, portees, intention, requete, periode, budget)` ; statut `ok, vide, indisponible, suspendu` ; éléments `verifie` ou `propose` | nouveau | bloc `rappel` typé, vide [V]. À inscrire comme **capacité du code `memoire`** (§8), par avenant ; aucun code nouveau |
| C-M7 | déclencheurs (nuit, événements) | existant / proposé | hors conducteur |
| C-M8 | tours lus (lignée) | proposé | absent |

**Ajouts à ratifier** K-1 (C-M6 au registre), K-2 (ligne D-6), K-3 (tours lus étendus), K-4 (oubli Hindsight dans l'opération CORE), K-5 (statut `propose` dans la consigne), K-6 (fournisseur Cloud et hébergement). **Invariants** IM-1 à IM-11 (CONT-M §5).

## 3. Protocole de POC (préparé, non exécuté ; aucun GO, mandat §10)

- **Variantes** : A0 (Mnémo actuel), H-R (rappel seul, aucun LLM à l'ingestion), H-F (complet hors conversation), H-F+M (carnet enrichi), H-MM facultatif.
- **Batteries** : valeur (tours TRAJECTOIRE), autorité (ADV), oubli O-1 à O-11 avec mots-témoins, non-régression 202/202.
- **Portes** : G-H1 oubli, G-H2 autorité, G-H3 isolation, G-H4 non-régression (bloquantes) ; G-H5 valeur (mieux qu'A0 sur trois critères sur six, ou H-R meilleur au rappel) ; G-H6 coûts et latence (informative).
- **Étapes** : P0 préenregistrement à P7 destruction ; puis H0 à H7 (PASS §6), un GO par étape.

## 4. Prérequis et coûts annoncés

| Sujet | Annonce [D] |
|---|---|
| POC | laboratoire sur W3, `hindsight-all` 1.3.1 figé, base pg0 jetable, données synthétiques, embedding multilingue Cloud ; environ 39 + 30 contributions ; LLM « de l'ordre de quelques dollars », à mesurer |
| Intégration | « l'adaptateur Mnémo est le seul développement significatif » ; aucune estimation en jours |
| Cible | PostgreSQL ≥ 15 et pgvector (projet Supabase dédié recommandé), serveur sur VPS ou W3 |
| Dépendances | DP-1 état déployé ; DP-2 extraits autorisés ; DP-3 tours lus ; DP-4 inventaire des lecteurs ; DP-5 K-1 ; DP-6 K-6 ; DP-7 GO du POC ; DP-8 registre ENGINE ; DP-9 arbitrages P9 D-1 à D-7 |
| Incertitudes | H-2 (extraction sans emprunt entre documents), cloisonnement des portées, qualité en français, absence d'état chez les fournisseurs, latence, fréquence des oublis, évolution rapide de Hindsight |
| Latence du rappel | cible indicative inférieure à 2 s (C-M6) |

## 5. Si P9 est simplifiée (S-1 à S-6 **non ratifiées**)

| Réf. | En une ligne | Arbitre | Statut |
|---|---|---|---|
| S-1 | quatre mécaniques pour l'Alpha à la place de P9 | Kris | non ratifiée |
| S-2 | procédures manuelles P-RAZ et P-EFF, registre des demandes | Kris | non ratifiée |
| S-3 | accepter les risques résiduels (ARB §6) | SECURITY | non ratifiée |
| S-4 | redéclaration simplifiée à la place des attentes et du rattrapage | CORE et SECURITY | non ratifiée |
| S-5 | P-EFF efface les sources, texte des tours compris ; liste fixe de tables | CORE et SECURITY | non ratifiée |
| S-6 | durée des sauvegardes et information des joueurs | SECURITY et Kris | non ratifiée |

Le rôle « CORE » est repris par NILS FACTORY (D-062). **Collision de noms** : « S-1 » désigne aussi le correctif de droits suspendu en EOS Recette, et S-5, S-6 des règles d'ENG-09. Proposition : écrire **ARB-S1 à ARB-S6**. De même, K-1 à K-6 doublent des codes d'arbitrage d'ENGINE, et « C5 » a plusieurs sens.

### 5.1 Les opérations

| Demande | Mécanique proposée (ARB) | Ce qu'ENGINE a aujourd'hui [V sauf mention] | Ce qui manque |
|---|---|---|---|
| Actualiser, corriger, remplacer | consolidation de nuit, la récence tranche ; « aucun » développement | le fil de session ; aucune écriture durable | la chaîne tour ENGINE vers consolidation [I] ; nuits manuelles, GO par nuit [D EX-1B] |
| Abandonner un objectif | statut C5, « immédiat » | intention `changement_statut:abandon` au contrat commun ; lecture sans statut (R-14.6) | écriture du statut et sa lecture |
| Désactiver (« ne plus utiliser ») | phrase E1, demande enregistrée, retrait la nuit, redite postérieure seule recréatrice | `oubli_session` ; l'historique n'est pas filtré ; une session neuve ressert le carnet | enregistrement de la demande. La redéclaration simplifiée concorde avec `oublie_durablement` (contrat commun §5.4) |
| Réinitialiser | P-RAZ : suspendre, masquer les tours, vider carnet, engagements, empreintes, journal, dérivés ; vérifier ; réactiver | rien ; `oubli_total` non exécutable (contrat commun §6) | drapeau `memoire_suspendue`, marque `masque_memoire`, script, registre |
| Effacer (RGPD), supprimer le compte | P-EFF : P-RAZ plus effacement des sources ; au plus un mois (point juridique à confirmer) ; suppression du compte en sus | rien | runbook, liste fixe des tables, traces fournisseurs, sauvegardes |

### 5.2 Protection contre la réintroduction par un traitement asynchrone

ARB prévoit : suspension, contrôle qu'aucune consolidation ne tourne (ou fenêtre hors nuit), effacement des sources, vérification, réactivation. **Lacunes relevées par ATHÉNA** [P] :

1. Un traitement lancé avant la suspension et qui écrit après la réactivation n'est refusé par aucune règle écrite. Parade minimale : P-RAZ ne supprime pas la ligne `carnet_joueur`, il la vide, **incrémente `version`** et avance `curseur_lecture` (colonnes vues dans le dépôt) ; `carnet_consolider` refuse déjà un conflit de version [D CONT-M §2 ; couverture de ce cas : I]. Il doit aussi refuser un joueur suspendu ou absent. Aucune génération ni borne de lignée n'est nécessaire.
2. Même contrôle à la publication pour tout autre écrivain : engagements, et plus tard adaptateur Hindsight (la suppression de banque couvre ses files [D COMP], pas un lot déjà lu par l'adaptateur).
3. En P-RAZ les sources restent : la protection repose sur le seul masque. La liste des lecteurs des tours doit le respecter.
4. L'historique et la session tenus par l'appelant survivent : **session neuve obligatoire** à la réactivation.
5. Une restauration de sauvegarde réintroduit : rejouer le registre des demandes avant de rouvrir.

### 5.3 Abandonner ou différer (si S-1) [D ARB §8, ADD §2-3]

- **Abandonner pour l'Alpha** : SQL P9 (sentinelles, frontière ordonnée (tour, rang)), borne de lignée, génération dans la clé d'ordre, reconstruction automatique v0.2.4, signature lexicale D-7, circuit des attentes et du rattrapage, scénarios P9 S1-S15 et T1-T15, tests B de P6 r8, O-8 à O-10 dans leur forme actuelle, DP-3 et DP-9.
- **Différer** : extraits autorisés D-1, C-M8, K-3, générations TRAJECTOIRE à cinq états, oubli fin dans Hindsight (O-1, O-2, O-4, O-5), TRAJECTOIRE ADV-06 et ADV-08 ordonnés.
- **Simplifier** : C-M4, K-2, K-4, IM-7, §3.3 point 1 de C-M6, G-H1 (0 mot-témoin après suppression de banque et reconstruction), liste D-6 réduite à la liste de P-EFF.
- **Conserver** : oubli de ligne, neutralisation de session, isolation, C-M1 à C-M3, C-M5 à C-M7, K-1, K-5, K-6, IM-1 à IM-6 et IM-8 à IM-11, O-3, O-6, O-7, O-11 réécrit, un test de bout en bout de P-RAZ et P-EFF.

Si S-1 est refusée, les cinq documents v1 s'appliquent tels quels [D ADD §4].

### 5.4 Incohérences à lever avant ratification

| N° | Constat |
|---|---|
| M-1 | ARB §7 : « Aucun changement du moteur », puis deux ajustements de Mnémo à planifier (suspension, redéclaration) |
| M-2 | C-M6 renvoie un champ `generation` que S-1 supprime ; l'addendum garde le contrat sans le redéfinir |
| M-3 | « Ne plus utiliser » ne touche pas Hindsight (ADD §2.1), alors qu'IM-8 et DM-4 demandent d'appliquer l'oubli aux dérivés : acceptable seulement tant que Hindsight est hors Alpha |
| M-4 | S-1 touche des textes gelés d'ENGINE : contrat v0.4 E2 et E6 (suspension P9, coupure (T, r)) et contrat commun §5.4 et §6 (P5, P9, `oubli_total`). **Un avenant, arbitré par Kris, sera nécessaire** |
| M-5 | « C5 existe », « consolidation qui existe déjà » : vrai au mieux en recette ; ENGINE n'a aucun chemin d'écriture |

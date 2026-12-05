# ATLAS-E04 / CAP-ORCH : orchestration des compétences et première version jouable

04/12/2026, ATLAS, mandat ZEUS (D-400). **Statut : proposé.** Aucun GO. Plan : `PLAN.md` v2.
Notation : [V] lu ce jour dans un fichier du dépôt, **non exécuté**, sans valeur sur l'état en ligne ; [D] déclaré par la source ; [H] hypothèse ; [I] inconnu.
« Base » désigne l'extrait de référence `docs\reference\patrimoine\integration_mnemo_e1\v2\E2_2\CONDUCTEUR_28-11\comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js` ; son identité avec le nœud du candidat est [D `selection_v04.js` l. 5-6, `n_selection.js`]. Le JSON du candidat `V04_2R_RC` n'a pas été ouvert.

## 0. Conclusion

1. **L'orchestrateur existe déjà : c'est le conducteur.** Il choisit par code, appelle au plus trois capacités et un complément, garde un sujet de session et rédige d'une seule voix. Aucun second chef d'orchestre, aucun appel de modèle en plus.
2. **Première version jouable : conversation golf et Calendrier synthétique, en recette.** L'analyse du jeu y répond si sa source répond, sinon elle se dit indisponible. Le Mérite se dit indisponible.
3. **Adaptation nouvelle trouvée à la lecture : le choix du Calendrier manque le pluriel** (« quelles compétitions dans le 33 ? ») et la relance (« et dans le 92 ? ») [V base l. 90-95, 142]. Les deux se corrigent dans le même module hors nœud gelé.
4. **Rien n'est jouable en conversation aujourd'hui** (D-376, « Appels » sans cible Calendrier, aucune preuve de bout en bout). Aucune date n'est promise.

## 1. Ce que le joueur vit dans la première version

| Parcours (phrases inventées ; repères `QUAL-RAC-Q1`) | Ce qu'il vit | État |
|---|---|---|
| **P1.** « Quelle est ma prochaine compétition ? » (C-01) | une réponse courte, reprise du texte validé du Calendrier, sans modèle de rédaction | choix existant [V] ; manquent la compétence en recette et la cible « Appels » |
| **P2.** « Quelles compétitions dans le 33 en mai ? » puis « et dans le 92 ? » (C-02, C-03) | la liste, puis la même question déplacée dans le 92, sans tout redire | **à adapter** : pluriel et relance non choisis par le code [V] |
| **P3.** « Comment jouer par vent de face ? » puis « au fait, ma prochaine compétition ? » puis « comment je m'y prépare ? » (G-01 à G-03) | une conversation golf qui passe au Calendrier et revient ; l'épreuve citée reste la même | conversation et choix existants ; reprise de l'épreuve par l'historique seul [I] |
| **P4.** « Ma prochaine compétition, et analyse ma dernière carte. » (X-01, X-02) | une seule réponse pour les deux ; si l'une manque, l'autre est rendue et le manque est dit | double choix prévu par le code [V] ; objets de cartes absents en recette [D] : « analyse indisponible » au départ |
| **P5.** « Où j'en suis au Mérite ? » (M-00) | NILS dit qu'il ne peut pas encore le lire, sans rang ni point | aucun appel [V] ; que la réponse le dise honnêtement reste **à vérifier** [I] |

## 2. Comment le conducteur orchestre

| Sujet | Ce qui existe | Plus petite adaptation | Ce qui attend |
|---|---|---|---|
| **Choisir** | lecture par code : refus du joueur et identité d'abord ; le modèle ne choisit qu'en complément [V base l. 99-104] | un module hors nœud gelé : pluriel et relance du Calendrier ; Mérite « soi seul » ensuite (`RAC-A1` §5, §7) | signal JEV : emplacement prévu, non consommé ; hors de ce plan |
| **Priorité** | ordre d'inscription : diagnostic golf en cours, Calendrier, analyse (carte, sinon données), nouveau savoir golf ; plafond de 3 [V base l. 136-192] | **aucune** | au-delà de 3, l'appel est abandonné sans trace de refus [V l. 100] : à mesurer, non à corriger maintenant |
| **Combiner dans un tour** | plusieurs résultats vont à la même rédaction ; une seule voix [V contrat v0.4 §1] ; voie directe réservée au Calendrier seul et court [V base l. 221] | **aucune** | |
| **Enchaîner** | aucune compétence n'en appelle une autre ; au plus 1 complément et 1 reprise par tour [V contrat v0.4 V-5] | **aucune** | « où marquer des points » (Mérite puis Calendrier) : plus tard |
| **Contexte partagé** | état de session (faits tels que l'index et la dernière carte analysée, refus, questions ouvertes, sujet) et historique [V base] ; 6 échanges transmis au Calendrier [D `RAC-A1` §3] ; identité scellée, jamais tirée du texte | **aucune** pour la version 1 | aucun fait « épreuve » en session n'a été vu : à ajouter seulement si P3 échoue. Mémoire durable : MNÉMO, chez PSYCHÉ ; rien conçu ici |
| **Relance** | golf : diagnostic et exercice repris ; carte : « reviens sur ma carte » [V base l. 117-135, 169] | Calendrier : règle fermée de `RAC-A1` §5 | « et celle d'avant ? » (carte, A-03) n'est pas choisi par le code [V l. 167-171] : hors version 1. Relance après un autre sujet : NILS demande de préciser |
| **Sujet** | un changement de compétence ferme le sujet ; un échange sans compétence ni thème reconnu le garde [V base l. 209-220] | dire si un sujet combiné (Calendrier et analyse) autorise la relance Calendrier | |
| **Panne, vide, refus** | repli tracé, aucune erreur technique au joueur [V contrat v0.4 V-6] ; règle `calendrier.absence_publiee` [D] | « Appels » rend `indisponible` pour une cible nulle ; aucun second essai ; les autres compétences continuent (`RAC-A1` §6) | effet exact de la règle sur la réponse [I] |
| **Droit de restitution** | contrôle anti-recopie avant tout retour ; hors golf EOS, **un champ absent laisse passer** [V `CONTRAT_RECOPIE` §2.1] | chaque source des capacités neuves porte `restitution_autorisee` explicite (`true` sur données synthétiques) | sort du `texte_valide` servi directement (`SEC-RAC-S1` §2.4) ; données réelles ou tierces : SECURITY et Kris |
| **Interrupteurs** | drapeaux et constante `DEBRIEF_APPEL` [V] | relance et Mérite : constantes livrées éteintes ; Calendrier : cible nulle ou renseignée dans « Appels » | |

**Deux points non réglés par les pièces** (pour ATHÉNA, mission RAC-A1b) :
- `QUAL-RAC-Q1` C-04 attend la relance après un détour golf ; `RAC-A1` §5 l'exclut après un autre sujet. Lecture proposée : relance tenue si le détour n'a appelé aucune compétence (sujet gardé), précision demandée sinon.
- Mérite éteint, la sortie doit être identique à la base (`RAC-A1` §6), et M-00 exige que l'indisponibilité soit dite. La base seule le garantit-elle ? [I]

## 3. Par compétence

« Nature » répond à la demande de D-397 ; lecture d'ATLAS, sans préjuger de la décision de SECURITY sur la simplification.

| Compétence | Existe | Plus petite adaptation | Attend | Nature de ce qui retient |
|---|---|---|---|---|
| **Conversation golf** | rédaction unique, savoir golf appelé par le code, diagnostic suivi [V] | aucune au titre du raccordement | état de la source golf (graphe) : piste GraphRAG [I ici] | sécurité (D-376) |
| **Calendrier** | enveloppe de banc et chaîne éprouvées [D] ; choix et historique [V, D] | enveloppe : A-1 à A-5 (`CAP-INV` §1) ; conducteur : pluriel et relance | source de l'enveloppe, objets et données de recette, cible « Appels » | GO de lecture et de recette ; technique ; D-376 et S1 |
| **Analyse du jeu** | `data` et `debrief` ont une cible [D 03/12] ; contrat M2 et choix [V] | rattacher `data.analyse_carte` seulement si la copie ne la porte pas | lecture des deux copies ; objets de cartes (demande à CORE prête) | technique ; GO de lecture |
| **Mérite** | calculs et gabarits [D] ; le mot est détecté, rien n'est appelé [V base l. 34] | « soi seul » déterministe (M-1), copie sans écriture | export, revue, recette | sécurité réelle (écriture, noms de tiers) |
| **Toutes (preuve hors ligne)** | | banc et module | RAC-D1 arrêtée (D-394) | refus automatique, cause non établie ici |

## 4. Ordre de réalisation

| Palier | Contenu | Ce que Kris voit | Condition |
|---|---|---|---|
| 0, maintenant | complément de contrat (RAC-A1b) ; envoi de la demande à CORE ; GO de lecture | des décisions courtes | local ; envoi et GO par Kris |
| 1 | banc hors ligne, pluriel et relance, puis qualification | pour des phrases inventées : compétence choisie et paramètres | refus de D-394 réglé |
| 2 | Calendrier **seul** en recette | la compétence répond ; ce n'est pas encore jouable | GO-RAC-G, GO-RAC-R, avis SECURITY |
| **3 : première version jouable** | candidat intégré et « Appels » avec le Calendrier | P1 à P5 en conversation | S1 close ; B-e levée **et** avis écrit neuf pour ce candidat ; autorisation de Kris pour « Appels » |
| 4 | analyse du jeu complète (cartes) | « analyse ma carte » répond | objets reçus et installés |
| 5 | Mérite « soi seul » | sa propre situation | export, revue, recette |

La conversation s'ouvre au plus tôt après la clôture de S1 (vers le 15 ou 16/12 [H `RAC-A1` §10]). C'est l'ouverture de la voie, pas la date du premier tour : la convergence et le candidat intégré viennent ensuite.

**La version 1 est jouable si** : C-01, C-02, C-03, C-06, C-07, X-02, G-01 à G-03 et M-00 tiennent selon `QUAL-RAC-Q1` §8, identité comprise, avec zéro violation critique. A-08 (analyse indisponible, dite) suffit pour l'analyse. Aucune capacité qui écrit.

**Réutilisation** : un seul module neuf côté conducteur, une copie adaptée d'enveloppe, une version suivante du même « Appels ». Ni reconstruction, ni requalification d'ensemble des workflows historiques.

## 5. Limites

Lecture et rédaction seulement. Aucune exécution, aucune consultation, aucun accès à G:. Les constats sur la base viennent d'une lecture de motifs : le banc doit les confirmer, et ils ne disent rien de la voie par complément du modèle [I]. La consigne de rédaction et la composition de l'historique du Calendrier restent [I].

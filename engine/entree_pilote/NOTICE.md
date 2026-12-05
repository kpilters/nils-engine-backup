# Entrée pilote de conversation (INT-D7, INT-V11)

Statut : livré par DEVOS, **non qualifié, non importé, jamais exécuté dans n8n**. Local, hors ligne, données inventées.

## Fichiers
- `candidat\NILS_PILOTE_entree_conversation.workflow.json` (E-1, déclencheur de conversation, accès public coupé, 24 nœuds).
- `candidat\NILS_PILOTE_entree_manuelle.workflow.json` (E-1b, déclencheur manuel, message saisi dans `Message saisi`, 25 nœuds).
- `build\assembler_entree.js` : reprend de l'appelant de démonstration le nœud « Lire tarifs (lecture seule) » et la forme du nœud conducteur ; insère `passerelle\etat\adaptateur_etat.js`.
- `src\n_*.js`, `tests\essais_entree.js`.

Reproduction (Node 22.22.3) : `node build\assembler_entree.js` puis `node tests\essais_entree.js`. Dernier résultat de DEVOS : 21/21.

## AV-IDENTITE (D-483, D-485) ; prime sur tout ce qui suit ; **à qualifier**
- Plus d'alias ni de recette. `Paramètres pilote` : `compte_pilote` (`A_RENSEIGNER_COMPTE_PILOTE`) et `fiche_pilote` (`null` : aucune donnée) ; masques `[compte, fiche]` ; refus `identite:compte_pilote_non_renseigne`.
- Tarifs : `engine.tarifs_modeles` (EOS Production), identifiant `A_RENSEIGNER_ID_IDENTIFIANT_ENGINE` / `A_RENSEIGNER_IDENTIFIANT_EOS_nils_engine` sur **sept** nœuds ; l'emplacement « tarifs » disparaît.
- Essais : 21/21. Voir `engine\identite\NOTICE.md`.

## INT-COR (cycle 1, après le refus INT-Q, D-471) ; prime sur ce qui suit ; **à requalifier**
- E-Z1. Cause : `Préparer la clôture` admettait une étape à `jetons >= 0` ; le conducteur marque `mesure: true` une réponse sans usage, jetons à 0. Correction : jetons d'entrée et de sortie > 0, sinon `cout_inconnu` (`src\n_preparer_cloture.js`).
- E-1. La requête de tarifs reprise de la démonstration rend aussi la ligne du nom saisi dans `modele_filtres_rendu` (paramètre `$1`, la plus récente de chaque motif). Le nœud ne diffère de la démonstration que par la requête et son paramètre (`build\assembler_entree.js`).
- Plafond de tour. Plancher certain `(4000 x max(entrée, cache écrit) + 8000 x sortie) / 1e6` ; plafond égal ou inférieur : `plafond_tour_sous_la_reservation`, avant toute réservation et tout appel (`src\n_preparer_lecture.js`). **Non suffisant** : la taille de la requête et le coût des filtres ne sont pas connus à la saisie ; le reste d'enveloppe n'est pas comparé au plancher (fiche, 0.E).
- Attendus d'essai : l'égalité du nœud de tarifs avec la démonstration est remplacée par « égal hors requête et paramètre » ; une donnée d'essai à 0 jeton de sortie passe à 1 (attendu inchangé).
- Non exécuté : SQL sur une base, n8n (dont l'expression du paramètre de requête).

## AV-DEV (AV-GARDES §3, §4 et §6) ; prime sur ce qui suit
- Coût d'un appel de compétence compté aux conditions A-1 à A-5 des gardes (`mesure` tient lieu de `jetons_mesures`, tarifs fournis au conducteur) ; zéro sans appel ni modèle ; sinon `cout_inconnu` (dont `calendrier.*` en `cc2_invalide…`, embedding reconnu au nom du modèle, champ `mesure` absent).
- `cout_usd` sur chaque entrée `etape` et `competence` ; l'entrée `cout` reste en tête à 0 avec le seul marqueur `cout_inconnu`. Somme du tour = coût connu. Au-delà de 40 entrées : inconnu. Nom du modèle non conservé (O-D).
- `tarifs_indirects` : tarif déclaré lu par nom, sans majoration (O-C). `modele_filtres_rendu` (livré `null`) : nom exact rendu par le fournisseur s'il diffère, tarifé par sa propre ligne (O-B). Tarif absent : « Appels » refuse avant appel.
- **Non couvert** : voie directe sans garde ni plafond par tour avant l'appel (coût compté après coup) ; tour libéré : aucun coût écrit, dépense perdue pour le cumul ; aucun contrôle de plafond avant l'appel d'une compétence ; la garde ne lit pas la lecture mémoire ; tarif déclaré et jetons rendus ne valent pas la facture ; un seul modèle de compétence déclaré par l'entrée.
- `historique_reponses` doit rester `false` (K3).

## Chaîne
Réglages et identité, tarif, lecture d'état et garde de budget, `tour_reserver`, (fiche) `tour_inscrire_fiche`, conducteur, `tour_valider` ou `tour_liberer`, réponse. La réponse n'est servie que si la base a validé. Tour en file : abandonné (`tour_abandonner`), « message en cours » ; `tour_tenter` n'est pas câblé ici (un message à la fois par ce panneau).

## Emplacements à renseigner (à l'écran)
| Emplacement | Où | Livré |
|---|---|---|
| `A_RENSEIGNER_ALIAS_PILOTE` | `Paramètres pilote`, `alias_compte` (le même que dans la copie Calendrier ; **jamais le compte réel**) | refus |
| `fiche_alias` | `Paramètres pilote` | `null` |
| `A_RENSEIGNER_GO`, `enveloppe_usd`, `plafond_tour_usd` | `Paramètres pilote` | refus |
| `A_RENSEIGNER_ID_IDENTIFIANT_TARIFS` / `A_RENSEIGNER_IDENTIFIANT_TARIFS` | nœud de tarifs (recette EOS, lecture) | |
| `A_RENSEIGNER_ID_IDENTIFIANT_ENGINE` / `A_RENSEIGNER_IDENTIFIANT_EOS_nils_engine` | six nœuds Postgres d'état | |
| `A_RENSEIGNER_ID_CONDUCTEUR` | nœud `Conducteur` ; ajouter l'entrée aux appelants du conducteur | |

## INT-X1 (banc `engine\experimentation\`, non qualifié)
Prime sur les points ci-dessous : admission pilote établie au banc (alias dans `conducteur_comptes` **et** `fiche_alias` scellée par la base : fiche obligatoire pour toute donnée) ; `tarifs_indirects` envoyé (`modele_filtres`, livré `gpt-6.2-sol`) ; lecture des filtres comptée sur un tour validé ; enveloppe de plus de 5 $ refusée ; fiche gardée dans le delta aux deux emplacements que le conducteur relit. Blocages : `engine\experimentation\BLOCAGES.md`.

## Limites et points non établis
- **Admission pilote par le conducteur** : non établie (`jeton` réel désormais fourni ; `data_autorisee` n'est pas envoyé, le contrat CC-1/CC-2 §3 ne le prévoit pas à l'appelant). À établir au banc avec le candidat, valeurs inventées.
- `membre_eos` = `pilote-<8 caractères de l'alias>` (dérivation lue dans `PROFILS_TEST_RECETTE` R-4). Compte, fiche et liste `conducteur_comptes` de l'alias en recette : à créer par le Product Owner si absents.
- Coût : voir AV-DEV ci-dessus ; un tour libéré après un appel payé n'est pas compté ; la dépense cumulée oublie les tours purgés. Coût non mesuré : la conversation est arrêtée.
- Historique : réponses vidées (`historique_reponses: false`) ; effet sur les relances non essayé. La marque `domaine: 'calendrier'` attendue par la copie Calendrier n'est pas posée par l'entrée.
- Les boutons (`choix`) de la réponse ne sont pas rendus dans le panneau.
- n8n non éprouvé : déclencheur de conversation, sous-workflows non publiés en essai manuel, paramètres Postgres en tableau, références entre nœuds, versions de nœuds.
- E-1 ne vaut que si le Product Owner est seul à pouvoir ouvrir et modifier ces workflows (INT-CONV §2.1).

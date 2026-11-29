# Avenant v1.1 au contrat d'ordre conversationnel (25/11/2026, après validation de Kris)
Complète `CONTRAT_ORDRE_CONVERSATIONNEL_ET_INTEGRITE_ECRITURES_v1.md` (inchangé sur le reste). Statut : candidat ; **aucune migration, aucune activation en production** (pas de GO). Intégré aux environnements de recette (projet « NILS EOS Recette »).

## 1. Identité complète : compte, fiche, session, tour, opération
- **Constat** (lecture seule, production EOS) : `nils_orch_tours` ne mémorise **pas la fiche** du tour (0 trace de « fiche » dans `lecture`, `plan`, `appels`) ; l'association compte → fiches vit côté FanZone. `membre_id` seul ne prouve donc pas quelle fiche est concernée.
- **Règle** : la porte d'identité du conducteur (qui connaît le lien compte ↔ fiche) **inscrit la `fiche_id` active sur le tour à sa réservation** (colonne candidate `nils_orch_tours.fiche_id`). La provenance d'une écriture est la fiche **du tour source**, jamais la fiche active du moment : un changement de fiche active ne réécrit pas le passé.
- **Vérification à l'écriture durable** : le tour existe ; son `membre_id`, sa `session_id` et sa `fiche_id` correspondent à l'enveloppe ; le tour est `en_cours` ou `termine`. Tour sans fiche (compte hors liste) : écriture sur un joueur refusée (`fiche_non_verifiable`).
- **Portée de l'ordre** : le registre est indexé par `(membre, fiche, composant, objet)`. Deux profils d'un même compte ne se comparent jamais entre eux.
- **« Profil »** : lu comme la fiche du joueur. Si « profil de style » doit être distingué, SECURITY et MEMORY le précisent ; l'enveloppe ajoutera alors un champ.
- **Reste à faire avec SECURITY** : contrôle d'appartenance fiche → compte au moment de l'inscription du tour (côté FanZone), et révocation d'une liaison : une écriture sur une fiche dont la liaison a été révoquée après le tour doit être refusée (cas non couvert par la recette).
- **Atomicité inter-bases** : le registre doit vivre dans la même base que l'écriture métier pour partager la transaction. D'après les migrations EOS préparées (carnet, 33C, comptes_test), les écritures concernées sont dans EOS, comme `nils_orch_tours` (à confirmer par SKILLS et MEMORY). Si un composant écrit dans FanZone, il faudra une décision séparée (assertion signée du tour ou copie de provenance) ; je n'ouvre pas ce chantier tant que le besoin n'est pas démontré.

## 2. Temporalité
- **Trois notions distinctes, trois champs** : l'ordinal `(tour_id, op_idx)` = ordre des corrections retenu par CORE ; la chronologie des faits = `fait_le` / date déclarée par le joueur, propre à chaque composant ; l'heure d'exécution SQL = journal technique seulement.
- Mnémo, NPE, DATA M3/M4 : l'ordinal décide **quelle correction l'emporte** ; il ne trie jamais une chronologie de faits (une correction tardive d'une date ancienne reste une correction récente).
- **Stabilité de `op_idx` au rejeu** : le delta est persisté au tour et rejoué depuis cette copie (pas régénéré par le modèle). Garde-fous testés : même tour, même objet, même contenu à un autre rang = `doublon` (pas de double application) ; même rang avec contenu différent = `conflit`.

## 3. Intégrité : concurrence et échecs partiels
- La fonction s'exécute **dans la transaction de l'écriture métier** et verrouille la ligne du registre de l'objet (`for update`) : deux écritures concurrentes sur le même objet sont sérialisées ; des objets différents ne se bloquent pas.
- Échec partiel testé : une écriture métier qui échoue annule aussi l'inscription de l'ordinal (0 ligne de registre, 0 événement) ; le rejeu est ensuite appliqué.
- Pas de nouveau système de versionnement : on n'ajoute ni numéro de version par objet ni horloge ; le tour existant suffit.

## 4. Restauration
- Contrôle `nils_ordre_controle_sequence()` : aucun ordinal enregistré ne doit dépasser la dernière valeur de la séquence des tours. Test : séquence reculée (restauration simulée) → `ok:false` ; relevée au-delà du maximum → `ok:true`.
- Procédure candidate après restauration d'EOS : relever la séquence au-delà du plus grand ordinal connu, puis exécuter le contrôle. Les ordinaux vivant dans EOS, la cohérence FanZone ↔ EOS se limite aux références d'ordinal copiées côté FanZone (aucune identifiée) : à recontrôler si un composant FanZone en stocke.
- Oubli et purge : l'oubli conserve **uniquement** l'ordinal de la pierre tombale (sans contenu) pour bloquer les rejeux ; la suppression de compte purge registre et événements (`nils_ordre_purger_compte`) et ne garde que l'identifiant dans `nils_comptes_supprimes`. Le `contenu_hash` des événements est un risque de ré-identification : à saler ou à purger à échéance (SECURITY).

## 5. Recette sur environnement de recette (SYNTH-*, modèle minimal de `nils_orch_tours`)
38 vérifications : **37 conformes** ; **1 attendu mal posé** de ma part (un rejeu du même ordinal avec un autre contenu doit donner `conflit`, pas `obsolete` ; le comportement obtenu était conforme à la règle) ; le cas voulu (tour ancien après passage par une autre fiche) a été rejoué : `obsolete`.
Couvert : récente avant ancienne ; deux sessions ; deux profils d'un même compte (objets indépendants, tour d'une autre fiche refusé) ; changement de fiche active ; rejeu exact ; même événement ×3 ; même ordinal contradictoire ; `op_idx` instable ; oubli puis rejeu ancien ; nouvelle déclaration après oubli ; purge de compte puis écriture ; ordinal falsifié (autre joueur, autre session, inexistant, absent, négatif, fiche absente, tour sans fiche) ; écritures indépendantes ; séquence reculée/relevée ; échec partiel avec annulation.
**Non couvert, à faire sur les vrais composants** : concurrence réelle à deux connexions ; suppression concurrente du compte (testée en séquence seulement) ; révocation de liaison de fiche ; rejeu du même tour après redémarrage du **workflow** (testé seulement par l'état en base) ; restauration réelle EOS/FanZone ; purge sur les vraies tables des composants.

## 6. Fichiers
- Candidat SQL : `ordre_conversationnel_candidat_v0_2.sql` (remplace v0_1 ; **appelant : `nils_ordre_appliquer(membre, fiche, composant, objet, session, tour_id, op_idx, nature, hash)`** ; non appliqué en production). Le SQL v0.4 de SKILLS et le kit Mnémo v1.2 doivent consommer cette signature.
- Environnement : tables et fonctions présentes dans « NILS EOS Recette » (le projet FanZone Recette n est pas concerné : il ne contient pas `nils_orch_*`).

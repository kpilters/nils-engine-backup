# Contrat commun — ordre conversationnel et intégrité des écritures (v1, 25/11/2026)
Propriétaire : CORE. Destinataires : SKILLS (Débrief, causes déclarées), MEMORY & PROGRESSION (Mnémo, déclarations, corrections, engagements), NPE (objectifs, événements de progression), DATA M3/M4 (restitution), SECURITY (identité, provenance, suppression).
Statut : **contrat candidat, non activé en production.** Aucune modification de production sans GO spécifique de Kris.

## 1. Décision
**Le socle existant suffit. Aucun nouveau moteur.** L'ordre conversationnel est l'**identifiant de tour `nils_orch_tours.id`**, complété par le **rang de l'opération dans le delta du tour (`op_idx`)**. L'ordinal est le couple `(tour_id, op_idx)`, comparé dans l'ordre lexicographique.

## 2. Examen du socle (lecture seule de la base EOS de production)
| Élément | Constat | Verdict |
|---|---|---|
| `nils_orch_tours.id` | colonne d'identité (séquence `nils_orch_tours_id_seq`), jamais remise à zéro, persistée ; attribuée à la réservation du tour ; 15 528 tours, 39 membres, 4 membres déjà sur plusieurs sessions | **Ordre global comparable entre sessions du même joueur et après redémarrage** |
| Ordre dans une session | `nils_tour_reserver` verrouille la ligne de session (`for update`) ; `_nils_tour_attribuer` ne lance que `min(id)` parmi les tours reçus ; un seul tour en cours par session | Ordre d'exécution = ordre des `id` dans une session |
| `client_msg_id` | unique par session (index partiel) ; sert à l'idempotence de la réception | Identité d'un message, **pas un ordre** |
| `nils_orch_etat.version`, `session.seq` | compteurs **par session** ; `seq` repart avec l'état ; états tronqués (12 faits, 50 deltas) | **Non comparables entre sessions : à ne pas utiliser** |
| `deltas_appliques` | idempotence par tour dans l'état de session, bornée aux 50 derniers | Insuffisante comme idempotence durable |
| `nils_session_fusionner` | gère `oublis` avec comparaison `tour_id`. Pour `fait`/`corriger`, **aucune comparaison d'ordinal** : le dernier appliqué gagne | Sûr dans une session (tours sérialisés), **sans protection pour les écritures durables hors état de session** (Mnémo, Débrief) : c'est le défaut observé par SKILLS |
| Date d'exécution SQL, date du fait déclaré | horloge d'exécution ≠ ordre de conversation ; date du fait = attribut métier distinct (`fait_le`) | **Ne jamais servir d'ordre** |

Limites assumées de l'ordinal : (a) c'est l'ordre de **réservation** du tour, pas l'ordre d'envoi côté client ; (b) entre deux sessions simultanées d'un même joueur, la séquence tranche l'ordre mais deux messages quasi simultanés restent ordonnés arbitrairement mais de façon stable et unique ; (c) une restauration de base à une date antérieure peut faire reculer la séquence : à traiter par SECURITY/OPS (relever la séquence au-delà du maximum après restauration).

## 3. Règles du contrat
1. **Attribution.** L'ordinal est attribué par CORE (conducteur) à partir du tour qu'il a réservé. Les `op_idx` suivent l'ordre des opérations du delta. Ni un modèle de langage ni le client ne fournissent ni ne modifient l'ordinal.
2. **Enveloppe.** Toute écriture portée par une compétence (CC-1) transporte : `compte_id` (= `membre_id`), `joueur_id`/fiche active, `profil` si pertinent, `session_id`, `tour_id`, `op_idx`, `composant`, `objet_cle`, `nature` (fait, correction, oubli), `contenu_hash`.
3. **Vérification à l'écriture** (dans la même transaction que l'écriture métier) : le `tour_id` existe, appartient au `membre_id` **et** à la `session_id`, est `en_cours` ou `termine`. Sinon refus `ordre_non_verifiable`.
4. **Identifiant d'événement** déterministe : `membre|composant|objet_cle|tour_id|op_idx`.
5. **Idempotence.** Même événement, même contenu : `doublon`, rien n'est réécrit. Même événement, contenu différent : `conflit` (refus, journalisé).
6. **Écriture obsolète.** Ordinal strictement inférieur au dernier appliqué pour le **même objet** : `obsolete` (refus, journalisé). Écritures sur des objets différents : jamais comparées, donc indépendantes.
7. **Oubli.** Un oubli enregistre son ordinal ; toute écriture d'ordinal inférieur ou égal sur l'objet est `obsolete` (aucune résurrection par rejeu). Une nouvelle déclaration explicite d'ordinal supérieur est appliquée et lève l'oubli.
8. **Suppression de compte.** Un compte supprimé refuse toute écriture (`compte_supprime`) ; la table de suppression est lue dans la même transaction.
9. **Absence d'ordre.** Dès activation : ordinal absent, invalide ou non vérifiable → **refus** (`ordre_absent`, `ordre_invalide`, `ordre_non_verifiable`). **Pas de retour silencieux au comportement v0.3.**
10. **Conversation poursuivie sans mensonge.** Le résultat porte `enregistre: true|false`. Quand `false`, le conducteur poursuit la conversation mais **ne dit jamais que l'information est enregistrée** ; il peut dire qu'il n'a pas pu la retenir. `obsolete` et `doublon` ne sont pas des erreurs visibles du joueur.
11. **Lecture (DATA M3/M4).** La restitution contextualisée et longitudinale lit la dernière valeur appliquée par objet et n'affiche pas les écritures refusées ; l'ordre d'affichage d'une histoire utilise l'ordinal, jamais la date d'exécution.
12. **Journal.** Chaque décision (appliquée, doublon, obsolète, conflit, refusé) est journalisée avec son motif, sans contenu personnel inutile ; purge alignée sur les oublis et la suppression de compte.

## 4. Mise en œuvre candidate
Fichier `ordre_conversationnel_candidat_v0_1.sql` (même dossier) : tables `nils_ordre_registre`, `nils_ordre_evenements`, `nils_comptes_supprimes` et fonction `nils_ordre_appliquer(...)` retournant `appliqué | doublon | obsolete | conflit | refuse` avec `enregistre`. **Préparé, non appliqué en production.** À brancher : le conducteur renseigne `tour_id` et `op_idx` ; chaque composant d'écriture appelle la fonction dans sa transaction ; le SQL v0.4 de SKILLS consomme l'ordinal fourni par CORE (sans l'accepter librement).

## 5. Recette (projet « NILS EOS Recette », données synthétiques `SYNTH-*`)
Tables minimales reproduisant `nils_orch_tours` (identité) ; 24 vérifications, **24 conformes**.
| Scénario demandé | Résultat obtenu |
|---|---|
| Correction récente exécutée avant une ancienne | récente appliquée ; ancienne `obsolete` |
| Deux sessions du même joueur | tour 3 (session 2) puis tour 8 (session 1) appliqués ; tour 7 de la session 2 `obsolete` |
| Rejeu après redémarrage | rejeu exact : `doublon` ; l'état est en base, aucun état en mémoire |
| Même événement plusieurs fois | 1 appliqué, 2 `doublon` |
| Même ordinal, contenus contradictoires | `conflit`, rien réécrit |
| Oubli suivi d'un rejeu ancien | rejeu plus ancien `obsolete` (antérieur à l'oubli) ; rejeu exact : `doublon`, pas de résurrection |
| Nouvelle déclaration explicite après oubli | appliquée |
| Suppression concurrente du compte | écriture après suppression `refuse : compte_supprime` |
| Ordinal falsifié ou d'un autre joueur | autre joueur, mauvaise session, tour inexistant : `ordre_non_verifiable` ; absent : `ordre_absent` ; négatif : `ordre_invalide` |
| Écritures indépendantes | deux objets différents appliqués quel que soit l'ordre des tours |
Correction de procédure : un cas « autre joueur » avait d'abord été refusé pour le motif `compte_supprime` (joueur supprimé par le scénario précédent) ; je l'ai rejoué avec un joueur non supprimé : `ordre_non_verifiable`, 0 écriture.

## 6. Limites et réserves (non démontré)
- Les tests tournent sur un **modèle minimal** de `nils_orch_tours`, pas sur la base de production ni sur le workflow du conducteur.
- **Concurrence réelle non testée** (deux connexions simultanées) : le verrou de ligne sur le registre la sérialise par conception ; à rejouer avec deux connexions.
- **Suppression concurrente** testée en séquence seulement.
- Seul `membre_id` est vérifié contre `nils_orch_tours`. L'appartenance du `joueur_id`/profil à ce compte repose sur la porte d'identité du conducteur ; SECURITY doit confirmer ce point.
- Le registre doit être purgé avec les oublis et la suppression de compte : règle à valider avec SECURITY et MEMORY.
- Le passage du code des composants (SKILLS v0.4, Mnémo, NPE) à ce contrat reste à faire et à qualifier.

## 7. Décisions attendues
1. Kris : accord sur le principe (ordinal = tour_id + op_idx ; refus si absent après activation).
2. Kris : GO spécifique pour appliquer le SQL candidat en production (non demandé aujourd'hui, après N8/T9).
3. SECURITY : confirmer vérification joueur/profil, purge du registre, comportement après restauration de base.
4. SKILLS / MEMORY / NPE : adopter l'enveloppe (§3.2) dans leurs candidats ; DATA M3/M4 : règle de lecture (§3.11).

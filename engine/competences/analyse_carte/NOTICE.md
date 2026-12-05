# Analyse de carte : copie adaptée pour la Passerelle (INT-D8)

Statut : livré par DEVOS, **non qualifié, non importé, jamais exécuté dans n8n**. Local, hors ligne, données inventées.

## Fichiers
- `candidat\NILS_ENGINE_DATA_analyse_carte_passerelle.workflow.json` : enveloppe inactive (7 nœuds), produite par l'assembleur, jamais retouchée à la main.
- `build\assembler_enveloppe.js` : lit l'export déposé et découpe la normalisation M2 pour l'insérer à l'octet.
- `src\n_controle_serveur.js`, `src\n_sortie_cc2.js` : code neuf ou réécrit ; le module INT-D1 y est inséré sans modification.
- `tests\essais_enveloppe.js` : 15 essais.

Reproduction (Node 22.22.3), `<export>` étant l'export DATA déposé sous `depot_cartes\skills\analystes\` :

    node build\assembler_enveloppe.js "<export>"
    node tests\essais_enveloppe.js "<export>"

Dernier résultat de DEVOS : 15/15 (INT-C3 : réassemblée avec le module `nils.passerelle.raccord@2`).

## Nœuds
| Nœud | Changement |
|---|---|
| `Appel de compétence`, `Lire l'appel (CC-1)` | identiques |
| `Appel valide ?` | paramètres identiques, déplacé |
| `Contrôle serveur` (neuf) | identité, capacité, paramètres `{date?}`, entrée de la Passerelle, avant toute lecture |
| `Passerelle (analyse_carte)` (neuf) | `{base:'fanzone', compte, fonction:'analyse_carte', args}` |
| `Sortie (CC-2)` | M2 à l'octet ; retours traduits ; `aucune_fiche_liee` et `fonction_non_ouverte` interceptés avant ; trace sans identifiant ni texte SQL ; `restitution_autorisee` explicite ; `lecture_seule: true` |
| `Sticky Note …` | texte remplacé |
| deux nœuds Postgres, `Contrôler l'identité`, `Autorisé ?` | retirés |

Réglages : aucune conservation (réussite, erreur, manuelle, progression), connecteur coupé, appelants en liste, inactif.

## Emplacements à renseigner (à l'écran)
| Emplacement | Où | Livré |
|---|---|---|
| `A_RENSEIGNER_COMPTE_PILOTE` | `Contrôle serveur` | refus tant qu'absent |
| `restitution_autorisee` | `Contrôle serveur` | `false` |
| `A_RENSEIGNER_ID_PASSERELLE` | nœud Passerelle | |
| `A_RENSEIGNER_ID_APPELS` | réglages (appelants) ; à ajouter aussi aux `callerIds` de la Passerelle | |

## INT-V11
Réassemblée avec le module à jour ; **aucun changement de comportement, `data` reste coupé** (cible nulle dans « Appels »). L'alias n'est pas étendu ici : la décision réserve l'association au compte réel à la seule copie du Calendrier ; ne pas saisir le compte réel dans cette copie. Essais rejoués contre la Passerelle v1.1 : 15/15.

## Limites et points ouverts
- I-ID : forme reprise d'INT-D5 (compte constant, confirmé par `session_id`). L'alias de l'option B n'est pas réalisé (INT-CONV §2.2 le réserve à la copie Calendrier) : sous B, cette copie refuse.
- `joueur.joueur_id` reste exigé par `Lire l'appel (CC-1)` mais n'est comparé à rien : la base choisit la fiche. Une session à suffixe de fiche est refusée ; forme envoyée par le conducteur pilote inconnue.
- Une demande de simulation de banc est refusée.
- `requete_id`, `sujet_id`, `chaine` de l'appel sont recopiés. `resultat` reprend des champs de la base tels que M2 les transmet (`perimetre`, `faits`, `limites`, `raison`) : contenu réel inconnu.
- Rôle `authenticated` accepté ou non par `nils_analyse_carte`, forme réelle du retour, comportement n8n du nœud d'exécution : non établis.
- Aucune authentification de l'appelant ici (appelant listé ; entrée authentifiée à construire).

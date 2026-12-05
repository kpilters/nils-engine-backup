# « Appels » : version suivante pour la première conversation (INT-D3)

Statut : livré par DEVOS, **non qualifié, non saisi, jamais exécuté dans n8n**. Local, hors ligne. Aucun commit.

## Fichiers
| Fichier | Rôle |
|---|---|
| `src\preparer_les_appels.js`, `src\cible_memoire_e1.js` | sources des deux nœuds modifiés |
| `noeuds\preparer_les_appels.js`, `noeuds\cible_memoire_e1.js` | codes à coller (produits par l'assembleur) |
| `patch\NILS_Appels_INT-D3.workflow.json` | workflow dérivé, inactif, sans identifiant réel ni URL |
| `build\assembler_appels.js` | lit l'export (lecture seule), insère `cc1_calendrier.js` sans le modifier, produit `noeuds\` et `patch\` |
| `build\verifier_saisie.js` | contrôle de la saisie et du retour sur exports téléchargés |
| `tests\essais_appels.js` | 17 essais sur retours inventés |
| `FICHE_SAISIE.md`, `NOTICE.md` | saisie, retour arrière, notice |

Reproduction (Node épinglé), `<export>` = l'export déposé sous `depot_cartes\skills\appels\` :

    node build\assembler_appels.js "<export>"
    node tests\essais_appels.js "<export>"

Dernier résultat DEVOS : 17/17. SHA-256 de l'export source : `f7bd8a98…83b4`.

## Nœuds modifiés
| Nœud | Changement |
|---|---|
| `Préparer les appels` | seule cible : copie Calendrier (emplacement) ; `data`, EOS (dont fiches), débrief : cibles nulles, identifiants retirés ; CC-1 du Calendrier par `cc1_calendrier.js` ; historique réduit aux questions, réponses vidées, `domaine: 'calendrier'` ; `requete_id` reconstruit sans la session conversationnelle ; refus avant appel si identité non prouvée, modèle non renseigné ou `garde_budget.tarifs_indirects[<modèle>]` absent ; aucune fixture servie |
| `Cible mémoire (E1)` | mémoire coupée : aucune enveloppe, aucun CC-1 |
| `Sticky Note e2adae01` | texte remplacé (cosmétique, facultatif à l'écran) |

## Nœuds inchangés (9)
`Appels du conducteur`, `Résultats`, `Temps restant`, `Budget épuisé ?`, `Sauté`, `Un appel à la fois`, `CC-1`, `Compétence`, `Lire la réponse`. Connexions inchangées.

- R-1 : `Lire la réponse` n'exige aucun `filtres.membre` ; il n'écarte qu'un membre rendu et discordant. Essai E12.
- Dans le **fichier dérivé seulement**, la ligne `const MANIF` de `Lire la réponse` est remplacée par un emplacement (identifiants de fiches EOS, inutiles tant qu'EOS est coupé). À l'écran, le nœud n'est pas touché. Reste dans ce nœud un uuid factice de simulation au banc.

## Réglages du dérivé
`active: false` ; conservation coupée (déjà coupée à l'export) ; `availableInMCP: false` ; appelants : existants conservés (emplacement) plus le nouveau conducteur (emplacement) ; `id`, `versionId`, `meta`, étiquettes retirés ; identifiants de nœuds neutralisés.

## Constats et limites
1. **Garde budgétaire (traité par AV-DEV, non qualifié)** : les deux gardes du candidat conducteur RAC arrêtaient tout tour avec rédaction après un appel de modèle d'une compétence. Avec l'avenant (D-466, `preparation\SOURCES\AV-GARDES.md`), un résultat est compté si `appels_llm = 1`, `modele_source = 'competence'`, tarif présent dans `tarifs_indirects` sous le nom exact, `jetons_mesures` vrai, jetons d'entrée et de sortie > 0, aucun jeton de cache ; sinon arrêt au message inchangé. Vérifié hors ligne seulement (code extrait et banc assemblé ; la voie directe ne passe pas par la garde). « Appels » : aucun fichier modifié hors cette notice.
2. `tarifs_indirects` indexé par l'identifiant exact du modèle (ENG-07) : l'entrée pilote doit le fournir ; non vérifié.
3. `domaine: 'calendrier'` est posé sur toutes les questions transmises : « Appels » ne connaît pas leur domaine. Les 2 dernières questions de la session, tous domaines, peuvent partir (masquées) au modèle de la copie (X-2, H-1).
4. Les appelants existants restent en liste et recevraient la nouvelle version une fois publiée ; `INT-CONV` §2.2 parle d'un appelant unique. À couvrir par l'avis.
5. La copie refuse une `session_fanzone` à suffixe de fiche ; « Appels » la transmet telle quelle. Forme émise par le conducteur en mode pilote : non vérifiée.
6. `identite_controle: 'ok'` dans « Appels » signifie « aucun membre contraire rendu », pas une preuve d'identité.
7. Les fixtures de banc ne sont plus servies (leur enveloppe est coupée) ; le refus du mélange fixture et réel reste.
8. `Lire la réponse` garde un modèle déclaré par défaut ancien pour le Calendrier ; il ne sert que si la copie ne trace pas son modèle, ce qu'elle fait d'après son code.
9. Non essayés : n8n, publication, réglages à la restauration, empreinte `3827ed9e…` (égalité de l'export déposé avec l'état en ligne non revérifiée).

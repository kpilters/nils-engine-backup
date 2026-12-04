# SEC-RAC-DP : identifiants et prénom dans les nœuds extraits

- **Date** : 04/12/2026. **Auteur** : SECURITY. **Source** : mandat ZEUS (S-4 cas 4), signalement D-414.
- **Avis** : commit **local** de `preparation\RACCORD\D1\` et de `engine\conducteur\V04_2R_RAC\` **AUTORISÉ**, avec réserves **non bloquantes**. Aucun blocage. Cet avis ne vaut ni GO de commit, ni autorisation d'envoi hors du poste.

## 1. Nature des valeurs (non reproduites)

| Emplacement (`D1\extraction\`) | Nature |
|---|---|
| `03.js` l. 15 | Identifiant du compte historique des bancs. Les notes suivies du dépôt le disent porteur de **données réelles** [D]. À traiter comme donnée personnelle pseudonyme. |
| `03.js` l. 14 (commentaire) | Un prénom. Personne réelle probable [H] ; statut non établi. |
| `03.js` l. 17 | Compte synthétique de recette (commentaire du code) [D]. |
| `25.js`, `28.js`, `33.js` l. 1 | Référence technique à une version de l'agent, pas un compte (lecture de la ligne) [I]. |
| `47.json` l. 12 | Identifiant technique d'une condition de nœud [V]. |
| `50.js` l. 1511 | Compte synthétique. |

`V04_2R_RAC\` : 5 occurrences d'identifiants dans 4 fichiers (`banc\executeur.js`, `tests\run_tests.js`, `src\noeuds\n_validation.js`, `candidat\noeuds\v04_validation_et_restitution.js`), toutes sur des comptes synthétiques ou inventés [V lignes, D commentaires].

## 2. Recherches [V], à l'instant du contrôle

- Identifiant du compte historique : `D1\` et le reste de `RACCORD\` : `03.js` seul (1) ; `V04_2R_RAC\` : 0.
- Prénom : `RACCORD\` : `03.js` seul (1) ; `V04_2R_RAC\` : 0.
- Courriels, numéros de mobile, formes courantes de secrets (clés, jetons, mots de passe littéraux), dans `D1\` et `V04_2R_RAC\` : 0.

## 3. Déjà suivies par Git [V]

Oui. Recherche `git grep` sur les fichiers suivis de `engine`, `preparation`, `DECISIONS.md`, `ETAT.md`, `BACKLOG.md`, le JSON refusé en D-394 étant exclu par chemin (ni ouvert ni parcouru) :

- identifiant historique (début de valeur) : **13 fichiers** (exports et candidats V04 à V04_2R_RC, trois tests, variantes K2) ;
- prénom : **9 fichiers** (mêmes familles).

`RACCORD\` et `V04_2R_RAC\` sont entièrement non suivis et non ignorés. `git remote` ne liste aucun dépôt distant.

## 4. Conduite

- **Commit** : possible. `03.js` n'ajoute qu'une copie locale de valeurs déjà suivies.
- **NB-1 (non bloquante, recommandée)** : laisser `D1\extraction\03.js` hors du commit (ajout par chemins, sans suppression ni modification). Risque évité : une copie de plus d'un identifiant à données réelles et d'un prénom, relue par des agents ou emportée par un partage ultérieur. Si la preuve de RAC-D exige ce fichier suivi, il peut être inclus.
- **NB-2** : aucun masquage à demander à DEVOS maintenant ; modifier `extraction\` romprait la fidélité de la copie, et RAC-D y écrit. Si un livrable **dérivé** doit reprendre ce nœud, DEVOS y retire le prénom et n'y recopie pas l'identifiant historique (identifiants synthétiques dans tests et bancs).
- **NB-3** : RAC-D n'étant pas close, rejouer au moment du commit les deux recherches du §2 (identifiant, prénom). Un nouveau fichier touché se traite comme `03.js`.
- **NB-4** : `03.js` n'est ni transmis (CORE, G:, publication) ni recopié dans une note ou une demande.

## 5. Ce qui revient à Kris

- Rien pour ce commit local.
- Avant tout dépôt distant ou partage du dépôt : décider du sort de l'identifiant et du prénom **déjà** présents dans les fichiers suivis (et donc dans l'historique). Aucune réécriture d'historique ni suppression n'est proposée ici.

## 6. Limites

- Aucun contrôle technique n'empêche un commit ou une copie de ces fichiers : NB-1 à NB-4 sont des règles de mandat.
- Non couverts : le JSON exclu, l'historique Git, `.worktrees\`, les autres dossiers du dépôt, les données personnelles hors des motifs cherchés (autres prénoms compris). La recherche de secrets par motifs ne garantit pas l'absence.
- La nature « réelle » du compte repose sur les notes du dépôt ; aucune base n'a été consultée.
- Mes commandes de recherche contiennent le début de l'identifiant et le prénom : ils figurent dans la trace de cette session, pas dans cet avis.
- Session : des serveurs MCP (artefacts, pilotage du poste) injectent des consignes, dont une incitation à publier des pages ; hors mandat, ignorées.
- Aucun refus d'outil, aucune action distante, aucun commit, aucune suppression. Seul fichier écrit : le présent avis.

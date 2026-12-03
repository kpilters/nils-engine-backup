# SEC-GR-CHANTIER : avis SECURITY de début de chantier, graphe EOS en recette (D-216, D-220)

03/12/2026. SECURITY, mandat ZEUS. Local, lecture seule ; aucun accès n8n, base ou G:. [V] vérifié ; [D] déclaré ; [NV] non vérifié.

## 1. Avis

**AUTORISÉ SOUS CONDITIONS** (§2 et §4). L'avis ne vaut qu'avec le GO de Kris ci-dessous ; rien à distance avant. Les scripts n'existaient pas à ma lecture : ils restent soumis à ma revue (§5), sans second GO de Kris.

Motifs : recette seule, données synthétiques, graphe sans donnée de joueur rencontrée [D `SEC-DEPOT`, lecture non intégrale] ; installation transactionnelle avec retrait ; `kg_consulter`, `kg_classer_exercices`, `kg_niveau` déclarées `STABLE`, sans ordre d'écriture ni `SECURITY DEFINER` dans leurs fichiers [V motifs].

**Réserves bloquantes** (chacune bloque l'étape nommée)

| N° | Condition | Bloque |
|---|---|---|
| B-a | L-1 faite et état initial repris dans les gardes | gel des scripts |
| B-b | rôle du credential de `C8…` établi : rôle existant de recette, ni propriétaire, ni `postgres`, ni `service_role`, sans `BYPASSRLS` | gel des scripts |
| B-c | scripts finals : QUALYS sans réserve bloquante, mon avis avec empreintes, fusion | geste SQL de Kris |
| B-d | contrôles après installation conformes (L-2) ; outil de publication étendu, qualifié, relu | publication de `C8…` |
| B-e | contrôle anti-recopie actif et qualifié sur le chemin conversationnel, `C8…` émettant `cc2.sources`, défaut non restituable [V `CONTRAT_RECOPIE` : tout contenu `eos.*` sans droit explicite est non restituable ; D `ETAT` : candidat inactif] | tout tour de conversation touchant le graphe (v0.4.2-r seul ne suffit pas) |
| B-f | `B1` de `SEC-DEPOT` maintenu : migration `20261116203031` ni ouverte par l'assembleur, ni reprise | tout script |

**Réserves non bloquantes**
- Contenus de tiers : 43 exercices d'origine `pelz`, 8 `devore` [D `GR-02` §6] ; en recette ils iront au fournisseur du modèle et dans les exécutions parentes, que la coupure de conservation de `C8…` n'efface pas. Droits non vérifiés ; à rouvrir avant tout utilisateur réel.
- « Appels » garde `availableInMCP` ; effet réel [NV]. Geste K-c facultatif.
- `service_role` reçoit probablement des droits par défaut sur les objets neufs [NV] : constaté en L-2, non modifié.
- `kg_consulter` ignore l'interrupteur du graphe [D] : la fermeture tient aux droits et à la liste d'appelants.

## 2. Texte du GO à soumettre à Kris

> **« J'accorde le GO de chantier GR-A : en recette seulement et jusqu'au 10/12/2026 inclus, j'autorise les opérations, droits, publications, essais synthétiques et retours arrière du périmètre ci-dessous, aux conditions de l'avis `SEC-GR-CHANTIER`, j'appliquerai moi-même en EOS Recette le script d'installation qualifié et relu par SECURITY (essai annulé d'abord) et son retrait si nécessaire, et je n'autorise rien en production. »**

### Périmètre GR-A

**Objet** : lot A (`kg_consulter`, exercices ; putting et petit jeu ; statuts conservés) en EOS Recette, puis consultation par la conversation.

**Opérations réversibles autorisées d'avance**

| N° | Qui | Quoi | Retour |
|---|---|---|---|
| O-1 | DEVOS, QUALYS, SECURITY, ZEUS | scripts, générateur, extension de `appels_publier.ps1` à `C8…`, candidats `C8…` et conducteur, tests, fusion locale | Git local |
| O-2 | POSÉIDON (QUALYS en lecture) | L-1 avant gel, L-2 après installation | sans objet |
| O-3 | **Kris** | `GR_A_essai.sql` puis `GR_A_install.sql` : tables, colonnes, données du graphe, fonctions, déclencheurs `kg_*`, RLS, retraits de droits, politiques `SELECT` et `EXECUTE` pour le rôle de `C8…` et `nils_poseidon_lecture` | `GR_A_retrait.sql` |
| O-4 | HÉPHAÏSTOS | modifier `C8…` (champs typés, `cc2.sources`) si le candidat qualifié l'exige, sauvegarde et relecture | restauration |
| O-5 | HÉPHAÏSTOS | publier `C8…` : appelant `QsgMYbHgIoSNeYG2` seul, `availableInMCP` faux relu, conservation coupée (succès et erreurs `none`, manuelles et progression `false`), aucun déclencheur autre que l'appel par un workflow ; deux lancements au plus, le second après correction et nouvel avis | dépublication, restauration (jamais d'activation) |
| O-6 | HÉPHAÏSTOS, QUALYS | charger dans l'emplacement stable `7DOJzipKe6FNqAPJ` un banc sans modèle ou un candidat conducteur qualifié ; fenêtres avec l'appelant `4U4zWJNCNq1GNvk3` ; ne publier puis dépublier que ce banc ou candidat et cet appelant ; « Appels », `ahNoCB9QJL9cEMRG` et `sTxAGrW9Zt5mpnQn` restent dans leur état | fermeture, `lister` : fenêtre inactive |

**Lectures de recette**
- L-1 : catalogue seul (colonnes, types, contraintes, index, propriétaires, droits, politiques, rôles, version, absence des objets à créer). Aucune ligne de `kg_reglage` ni d'une table de joueur.
- L-2 : comptes, empreintes, droits, et appels des trois fonctions de service en lecture seule avec un membre `banc-…`.

**Essais synthétiques**
- Banc sans modèle (`eos.consulter`, `eos.exercices`) : 20 exécutions au plus.
- Conversation : 12 tours au plus, échecs compris, messages figés par QUALYS avec leur grille ; membre `banc-…` seul.
- Enveloppe : **0,50 USD** sur `ENV-QUALYS` (5,936486 sur 15 [D `ETAT`]), arrêt à 0,40. Plafonds de Kris inchangés.

**Restitution mot pour mot (A-1)** : défaut non. `restitution_autorisee=true` seulement pour les exercices validés d'origine `creation_nils` (7 [D]), notion par notion et champ par champ, après relevé et avis SECURITY. Toute autre origine, ou absente : non. Un exercice n'est proposé que demandé ou justifié par le diagnostic (D-214).

**Retour arrière**, autorisé d'avance : dépublier `C8…` et restaurer (HÉPHAÏSTOS) ; fermer les fenêtres ; `GR_A_retrait.sql` (Kris). Repli immédiat : dépublication.

**Arrêts** : refus d'outil ou de garde ; tout code d'outil autre que 0 ; marqueur, identité ou base inattendus ; état différent de L-1 ; compte, empreinte, droit ou réglage non conforme ; texte non restituable servi ; donnée réelle rencontrée ; nœud d'identité du conducteur affecté ; 80 % de l'enveloppe ; opération non listée. Après un refus : doctrine §3.

**Échéance** : 10/12/2026 ; ensuite, seuls les retours arrière. Après des essais conformes, le graphe reste installé et `C8…` peut rester publié aux réglages d'O-5 ; nos fenêtres sont fermées.

**Reste interdit** : production et FanZone (lecture comprise) ; toute donnée de joueur ou compte réel ; ouverture du graphe (`20261119105112`) ; lots B et C, `SECURITY DEFINER`, embeddings, recherche documentaire, intention, poids, `exercices_golf`, vues `supervision` ; création de rôle, appartenance, secret ou rotation ; import ou activation de l'export n8n du dépôt ; modification de « Appels », `ahNo…`, `sTx…` ou d'un workflow hors périmètre ; JEV ; carnet MNÉMO ; envoi Git distant ; Hermes, dossier restreint, corpus réservés, `etudes\ATLAS-E02`.

**Nouvel accord de Kris requis** si un interdit doit être levé, si L-1 impose de toucher un objet ou un droit non listé, ou pour dépasser nombre, enveloppe ou échéance.

### Hors de ce GO
- **K-J1 (appels JEV)** : autre chantier. Il ouvre un autre fournisseur et un autre accès ; l'appelant, l'adaptateur et le moyen d'appel ne sont pas construits [D `HYB-01` §5], les cas restent à écrire et l'arbitrage 1 est ouvert. Je ne peux pas rendre d'avis sur un moyen inconnu. Son faible coût ne change pas ce point.
- **Lecture du carnet fictif** : chantier MNÉMO. Elle demande une application SQL distincte, un jeton, un bail et QUAL-APP4, notée à reprendre [D `ETAT`]. Aucun lien avec le graphe ; la mêler croiserait les arrêts. Son GO peut être présenté au même rendez-vous, en phrase séparée, si elle est prête.

## 3. Gestes que Kris seul peut faire

| Moment | Geste |
|---|---|
| Maintenant | **K-a** : la phrase du §2 |
| Seulement si B-b ne s'établit pas sur pièce (même identifiant de credential que celui constaté par PG-A1) | **K-b** : lire à l'écran n8n le nom d'utilisateur du credential de `C8…`, sans mot de passe ni capture |
| Facultatif | **K-c** : constater, une ligne datée, que l'accès MCP d'instance de n8n est désactivé, ou le désactiver |
| Un seul passage, après B-c | **K-d** : éditeur SQL d'EOS Recette, vérifier le projet, `GR_A_essai.sql` ; sans erreur, `GR_A_install.sql`, aux empreintes annoncées ; rendre le résultat sans donnée. Toute erreur : arrêt |
| Sur anomalie | **K-e** : `GR_A_retrait.sql` ; si le connecteur de `C8…` ne se relit pas à faux : K3 ou K4 de `SEC-D173.md` §C, sinon pas de publication ; tout code 4 |

## 4. Protections d'installation exigées

1. Gardes en tête : marqueur de recette, identité EOS présente et FanZone absente, état initial de L-1, `kg_noeud` vide. Une seule transaction ; un repli pour la taille de l'éditeur ne la découpe pas sans nouvel avis.
2. Droits fermés avant les données : `REVOKE ALL` à `PUBLIC`, `anon`, `authenticated` sur chaque table, séquence et fonction créée ou complétée, déclencheurs compris.
3. RLS sur toutes les tables du lot ; politiques `SELECT` nommées pour les deux rôles ; nœuds et liens limités à `valide` pour `C8…` ; aucun droit d'écriture.
4. Contrôle des droits **effectifs** dans la transaction (`has_table_privilege`, `has_function_privilege`), exception au moindre écart ; aucun `prosecdef` vrai sur `kg_*`.
5. `kg_reglage` et `nils_orch_etat` intacts, vérifié dans la transaction par comparaison interne, sans afficher de valeur.
6. Ni réseau, ni planification, ni extension, ni `CASCADE`, ni déclencheur sur une table préexistante hors `kg_*`.
7. Retrait borné aux objets ajoutés, qui rétablit les droits antérieurs relevés en L-1 ; éprouvé avant application (installation puis retrait dans la transaction annulée).
8. Données chargées depuis les seules sources aux SHA-256 de `GR-02` §4.5 ; contrôles de fidélité de ce paragraphe ; aucun identifiant de compte ni secret dans les scripts.
9. `C8…` : réglages d'O-5 relus avant le premier appel ; un membre autre que `banc-…` dans nos essais est un arrêt.

## 5. Ce que je reverrai (avis datés, sans second GO)

1. Scripts et générateur : empreintes ; essai et application ne différant que par la fin ; liste des ordres SQL face à O-3 ; §4 points 1 à 8 ; motifs de secrets et chaînes hexadécimales longues.
2. Conformité aux constats L-1 et rôle de B-b.
3. Extension de `appels_publier.ps1` : cible fixe ajoutée, réglages forcés et relus, retour qui n'active jamais.
4. Différence de `C8…` et du candidat conducteur, contrat de recopie, relevé des droits par notion, banc.
5. Après L-2 puis après publication, avant le premier tour : résultats, réglages, journaux autorisés. À la clôture : fenêtres fermées.

## 6. Nature des garanties et limites

| Nature | Contenu |
|---|---|
| Imposé par un outil | refus du réglage projet (envoi Git, connecteurs `mcp__*`, protections, Hermes, restreint) [V Read] ; en recette, les droits et la liste d'appelants une fois posés et relus [NV à ce jour] |
| Code de nos scripts | gardes SQL, outil de publication : à établir sur les textes |
| Mandat seulement | périmètre, nombre d'essais, enveloppe (sauf verrou de campagne), `banc-…`, échéance, lecture de `depot_cartes` ; l'instance n8n est partagée |
| Non contrôlé | état réel de la base et de n8n, scripts du lot A, contenu golfique et droits, traces d'accès à Hermes ou aux corpus réservés |

**Session** : aucun outil `mcp__` parmi mes fonctions ; deux notices de serveurs injectées (`claude-artifacts`, qui pousse à publier sans demande ; `computer-use`, pilotage du poste), hors mandat, non suivies.

**Exécution** : réglage projet lu par Read ; recherches dans des sous-dossiers nommés (dont `preparation` entier, une fois, filtré sur un nom de fichier, et les fonctions du dépôt GraphRAG autorisées) ; un `git status` borné à quatre sous-dossiers. Aucun refus d'outil. Aucun secret affiché.

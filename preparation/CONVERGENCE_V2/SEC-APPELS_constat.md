# SEC-APPELS : constat d'isolation et de destinations (SEC-APPELS-CONSTAT)

03/12/2026. SECURITY, mandat ZEUS, GO 3 ; D-162 (C+D), D-167. Branche `eng/v2-acces`, HEAD `02fd18e` ; rien commité, aucune opération n8n ou base. [V] vérifié sur pièce ; [D] déclaré ; [I] inféré ; [NV] non vérifié.
**MCP** : aucun outil `mcp__` ne m'est proposé ; des notices injectées poussent hors mandat (créer un document d'abord, `npx skills add`, interroger n8n avant de répondre, computer-use), aucune suivie.

## 0. Avis

| Objet | Avis |
|---|---|
| Second contrôle de secrets | **aucun positif** ; lecture faite |
| Isolation et destinations (condition (2) de la phrase C+D) | **CONSTATÉES**, dans les limites du §3 (configuration, plus déclaration de Kris pour `data` et `debrief`) |
| Écriture D en l'état | **BLOQUÉE** (§7) |
| Publication d'un workflow en aval | **BLOQUÉE** sans autorisation nouvelle de Kris (§4) |

**Secrets** [V, recherche en mode comptage] : motifs de SEC-O1 §3, en-têtes d'autorisation ou de clé, affectations littérales `password|secret|token`, champs `pinData|staticData|shared|meta` : 0 sur les quatre copies ; journal : 0 (URL comprises). Empreintes recalculées des quatre copies = console et journal. Les quatre champs sont retirés par le lecteur : leur absence ne dit rien de l'original. Un motif ne prouve pas l'absence de secret. Aucune donnée personnelle vue.

## 1. Isolation (prouvée par la configuration lue [V])

| | `QsgMYbHgIoSNeYG2` | `C8GrPyxjt2ZQcyGs` | `ahNoCB9QJL9cEMRG` | `sTxAGrW9Zt5mpnQn` |
|---|---|---|---|---|
| Nom | NILS — Appels v0.1.13-mem (RECETTE E1) | NILS — Compétence EOS v0.1 (RECETTE) | NILS — Compétence EOS fiches v0.2 (RECETTE) | NILS — Mnémo lecture v0.1 (RECETTE E1) |
| Publication | **publié**, version publiée = version courante `71b7a306` | non | non | non |
| Politique ; appelants | liste ; `crSYXfMwpLb9zhEN` seul | même propriétaire | **absente** | liste ; `QsgMYbHgIoSNeYG2` seul |
| Déclencheur | appel par un workflow, seul | idem | idem | idem |
| Credentials | aucun | « NILS EOS Recette - n8n » `RnVmtAcnLn3TDf0f` ; « OpenAI NILS recette » `WSQpdzVhUBRiXYDs` | « NILS EOS Recette - n8n » `RnVmtAcnLn3TDf0f` | « NILS — Mnémo Lecture — EOS Recette » `IrYEPXyqLy5OvWWp` |
| Exécutions conservées | aucune | **succès : toutes** | défaut de l'instance [NV] | aucune |
| `availableInMCP` | **oui** | **oui** | **oui** | non renseigné |
| Workflow d'erreur | aucun | aucun | aucun | aucun |

- `RnVmtAcnLn3TDf0f` et `WSQpdzVhUBRiXYDs` sont ceux du candidat v0.4.2-r [V dépôt] ; le credential Mnémo n'y est pas comparable.
- Écart : relevés des 27 et 28/11 et notes internes disent « Inactif » [D] ; « Appels » est publié, même version. Date et auteur de la publication inconnus.

## 2. Destinations (tous les nœuds sortants [V])

**Sous-workflows** : un seul nœud, « Compétence » d'« Appels », cible par expression reprenant `workflow_id`. Ce champ n'est posé que par « Préparer les appels » (table `WF` et liste `RECETTE_IDS`) et « Cible mémoire (E1) » (constante). Toute autre valeur est bloquée avant l'appel. Table fermée, conforme.

| Capacité | Cible | État |
|---|---|---|
| `eos.consulter`, `eos.exercices`, fixtures de banc | `C8GrPyxjt2ZQcyGs` | lu, non publié |
| `eos.rechercher` (hors fixture) | `ahNoCB9QJL9cEMRG` | lu, non publié |
| `memoire.lire` (état authentifié exigé) | `sTxAGrW9Zt5mpnQn` | lu, non publié |
| `data` | `1SHVmSS8rM9r1AfZ` | **non lu** |
| `debrief` | `BaAmCopTnRFMWLun` | **non lu** |
| calendrier, recherche, règles, mérite | aucune (`null`) | bloquées |

**Bases** (quatre nœuds PostgreSQL, requêtes construites en code constant, valeurs en paramètres) : voir §5.
**HTTP** : un seul nœud, « Embedding question » de `C8…`, vers l'API publique du fournisseur d'embedding (tiers, credential de recette). Inatteignable en l'état : « Appels » n'envoie pas `eos.rechercher` à `C8…`, et « Garde budget (embedding) » s'arrête sur une constante fausse.
**Messagerie, outils, réseau depuis le code** : aucun nœud ni appel trouvé.

## 3. Prouvé, déclaré, manquant

- **Prouvé** : §1 et §2, à l'heure de la lecture (03/12, 01:05 UTC).
- **Déclaré par Kris** : `data` et `debrief` ont chacun deux nœuds en lecture seule sur « NILS FanZone Recette - n8n », sans sous-workflow ni production (D-088, 30/11) ; cibles `WF` de recette (D-094, C11-2) ; rôle de connexion EOS `n8n_recette_eos` (D-088). Identifiants cohérents avec les préfixes déclarés : acceptable au titre de la phrase C+D.
- **Manque** : contenu actuel, publication, appelants, rétention et workflow d'erreur de `data` et `debrief` ; projet réellement derrière chaque credential (la configuration ne donne que nom et identifiant) ; propriétaire des workflows ; politique par défaut de l'instance ; effet d'`availableInMCP` (la liste d'appelants ne prouve rien sur un accès par connecteur) [NV] ; état de `crSYXfMwpLb9zhEN` ; tables derrière les fonctions.

## 4. Aval : exécution et listes (questions 1 et 2)

**(1) Non, « Appels » ne peut pas les exécuter dans une chaîne de production** (la nôtre : webhook, appelant, conducteur). Un sous-workflow non publié rend `Workflow is not active and cannot be executed`, 0 exécution de la cible (D-129, OPS-03-04) [D relevé d'exécutions]. « Appels » continue sur erreur : la capacité sort `indisponible`. Le succès E1 du 27/11 avec des workflows dits inactifs relèverait d'exécutions manuelles sur brouillon [I] ; non couvert, non proposé.

**Il faudrait** publier la cible, que sa politique admette « Appels », et que sa base porte les objets (§5). **La phrase C+D ne le couvre pas** : elle vise l'ajout à la liste d'« Appels » et la republication de « la même définition » de celle-ci ; « rien d'autre » ; SEC-O1 §4 exclut « autre workflow » et « publication ». D-125 et D-130 ne visent pas ces workflows. **Autorisation nouvelle de Kris nécessaire.**

**(2) Listes en aval** : `sTx…` admet « Appels » seul : rien à changer. `C8…` « même propriétaire » : « Appels » admis seulement s'il a le même propriétaire [NV ; `shared` retiré] ; publié, il serait appelable par tout workflow de ce propriétaire, hors de la liste d'« Appels ». `ahN…` sans politique : défaut de l'instance [NV], probablement « même propriétaire » [I]. `data`, `debrief` : inconnues.

**Question minimale à poser à Kris** (proposée, non obtenue) :
> En recette seulement, j'autorise la publication de `ahNoCB9QJL9cEMRG` et `sTxAGrW9Zt5mpnQn`, nœuds inchangés, après avoir limité les appelants de `ahNoCB9QJL9cEMRG` à `QsgMYbHgIoSNeYG2` et coupé la conservation de ses exécutions ; par un outil relu par SECURITY, lancé une fois, avec dépublication et restauration au moindre écart. Rien d'autre, aucune production.

`C8…` n'y figure pas : ses fonctions manquent (§5), le publier ajouterait de l'exposition sans résultat. L'outil n'existe pas (DEVOS, QUALYS, SECURITY) ; celui de D ne vise qu'« Appels ». Retrait de `sTx…` de la question si la mémoire n'est pas voulue.

## 5. Source golfique (question 3)

| Voie | Objets appelés (noms) | Credential ; projet | En EOS Recette (PG-A1, catalogue) |
|---|---|---|---|
| `eos.rechercher` → `ahN…` | `public.recette_fiches_lire` (liste fermée de 15 codes) | `RnVm…` ; EOS Recette [D] | **présente**, `SECURITY DEFINER`, exécutable par `n8n_recette_eos` |
| `eos.consulter` → `C8…` | `public.kg_consulter`, `public.kg_exercice` | idem | **absents** |
| `eos.exercices` → `C8…` | `public.kg_classer_exercices`, `public.kg_exercice` | idem | **absents** |
| `C8…`, branche recherche (inatteignable) | `public.parachute_recherche` | idem | non cherchée |
| `C8…`, simulation de banc | `public.nils_banc_fonction_absente` (absence voulue), `pg_sleep` | idem | non cherchée |
| mémoire → `sTx…` (non golfique) | `public.carnet_lire_pour_tour` | `IrYE…` ; EOS Recette [D nom] | présente, `SECURITY DEFINER` |

- **La seule source golfique cohérente avec la recette est `recette_fiches_lire`** (corpus figé). Table sous-jacente et corps non lus [NV]. Aucun appel actuel ne l'atteint : `ahN…` n'est pas publié.
- `consulter` et `exercices` **ne peuvent pas aboutir** si `RnVm…` vise bien le projet lu par POSÉIDON [I] ; le code classerait « does not exist » en `indisponible`. Un succès signifierait une autre base : arrêt et retour à SECURITY. La présence de `kg_noeud` ne vaut pas source.
- `data` (hors EOS) : objets de carte relevés absents de FanZone Recette (ENG-04, PG-A1) [D] ; défaut fonctionnel.

## 6. Réserves

**Bloquantes** : celles du §7 pour D ; autorisation nouvelle pour toute publication ou tout réglage en aval ; avant publication de `ahN…`, liste limitée à « Appels » et conservation coupée (ses sorties portent des textes marqués non publics, non restituables).
**Non bloquantes** : `availableInMCP` sur trois workflows ; conservation « toutes » de `C8…` (à couper avant toute publication future) ; publication d'« Appels » non datée ; `sTx…` n'impose pas la lecture seule dans sa requête (elle repose sur la fonction et le rôle [NV]).

## 7. Écriture D (question 4) : non autorisable en l'état

Le présent constat satisfait SEC-V2-ACCES §5.1. Restent, **bloquants** :
1. correction n° 2 de la restauration (D-166), acceptée par QUALYS ;
2. emplacement stable créé et relu (inactif, appelant `4U4zWJNCNq1GNvk3` seul), constante complétée (`A_COMPLETER_EMPLACEMENT` à cette heure [V]), tests, QUALYS ;
3. avis SECURITY nommant empreintes finales, référence de GO et `-EtatAttendu` ; valeur candidate `1c7130fff1974c7d5e6506393581ff665570a0849ea64db6e3814a20ca11cef7`, valable si l'outil corrigé calcule l'état par la même fonction (à vérifier) ; fusion ;
4. aucune campagne en cours, nos workflows inactifs ; HÉPHAÏSTOS une fois ; contrôle après coup ; tout nouveau lancement revient à Kris.

**Effet attendu** : D lève le seul refus d'« Appels ». Il ne rétablit ni EOS ni la mémoire (aval non publié, `kg_*` absents) ; `data` et `debrief` deviennent adressables par nos candidats, état inconnu. Joindre la question du §4 au même rendez-vous avec Kris (SEC-O1 §4), sans en faire une condition de D.

## 8. Garanties, limites

Imposé par n8n : listes d'appelants (D-131), refus d'un sous-workflow non publié (D-129). Imposé par le code d'« Appels » : table fermée, tant qu'il n'est pas modifié. Règle de mandat : « une fois », ordre, lecture réservée des copies (même compte Windows, aucune isolation technique). Non contrôlé : traces d'accès aux corpus réservés ou à Hermes. Mes recherches ont visé des sous-dossiers ou fichiers nommés (dont `preparation` et `engine\conducteur` entiers, larges) ; un motif a été rejeté par l'outil de recherche (syntaxe) et reformulé ; aucun refus de permission. Veto de gouvernance, pas blocage système.

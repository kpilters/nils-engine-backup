# SEC-KRIS07 : avis sur l'intervention n° 7 (D-125, D-160)

03/12/2026. SECURITY, mandat ZEUS, GO 3. Branche `main`, rien commité, aucune opération n8n ni PostgreSQL. [V] vérifié ; [D] déclaré ; [I] inféré ; [NV] non vérifié.
**MCP** : aucun outil `mcp__` proposé ; notices de connecteurs injectées (dont « créer un document en premier », `npx skills add`), non suivies.
« Autorisé » ne vaut qu'après la phrase de Kris. « Bloqué » est un veto de gouvernance, pas un blocage système.

| Point | Verdict |
|---|---|
| A-1, la garde constate l'absence d'`USAGE` | **Autorisé sous conditions** (révise SEC-PG-DIAG §3.3) |
| A-2, credential de recette via n8n | **Bloqué** |
| B, production | agent **bloqué** ; différer **autorisé** |
| C, lecteur `appels_lire.ps1` | **Autorisé sous conditions** |
| D, écriture sur « Appels » par HÉPHAÏSTOS | **Autorisé sous conditions** (révise SEC-O1 §2) ; bloquée jusqu'à E2 et E3 |
| E, P9 | point 1 d'ATHÉNA **non confirmé** ; point 2 **confirmé** |

## A. Droits en recette

**A-1** évite le geste avec le moins de risque. J'avais posé « repli, après capture » : un contrôle à chaque appel vaut mieux qu'une photographie (D-125, points 2 à 4).

Conditions :
1. Refus G4 si `EXECUTE` sur une fonction visée **et** `USAGE` sur `net` ou `cron` sont atteignables, pour le rôle ou tout rôle dont il est membre (`SET ROLE`), par OID. Non évaluable : refus. Diagnostic aligné ; rien d'autre ne change ; aucun droit en base.
2. Cycle minimal : DEVOS (module, tests hors ligne : `USAGE` direct, `PUBLIC`, appartenance) ; vérification courte QUALYS ; avis SECURITY sur diff et empreintes ; fusion ; POSÉIDON, quatre `verifier*`, une fois chacun, arrêts P-4. Ni contrat nouveau ni audit.
3. Ouvre `verifier`, `verifier_ecriture`, `lire`. **`executer` et `synthetique` restent fermés** jusqu'à la correction S-1 et un inventaire par `lire` (catalogue) des fonctions `SECURITY DEFINER`, déclencheurs et vues citant les deux fonctions, relu par SECURITY.
4. `USAGE` trouvé : retour à ZEUS, aucun droit touché.

Résiduel : `SECURITY DEFINER`, déclencheur ou vue peuvent atteindre `net.http_post` sans `USAGE` du rôle [I]. En `lire` et `verifier*`, `READ ONLY` ou `ROLLBACK` sont imposés par le script [V code] et devraient empêcher envoi et tâche [I] ; le risque réel est l'écriture validée (condition 3, règle de mandat pour `synthetique`). Aucun PostgreSQL n'a prouvé ce SQL [NV].

> **Phrase A** : « En recette seulement, j'accepte que la garde tolère le droit ouvert à tous d'exécuter `net.http_post` et `cron.schedule` tant qu'elle constate, à chaque appel, que ni les rôles NILS ni les rôles qu'ils peuvent prendre n'ont accès aux schémas `net` et `cron` ; d'abord en lecture et vérification, sous les conditions de SECURITY. »

**A-2 bloqué** : autre chemin vers une base que la garde ferme (D-160, aucun contournement), sans marqueur ni garde, droits du credential et conservation des résultats sur l'instance partagée [NV].

## B. GJ-0.2, production

- **Confirmé : aucun agent n'accède à la production, lecture comprise** (D-112 ; SEC-NE-23 [D]). Aucun nouveau rôle ni secret.
- Geste minimal : POSÉIDON §3.3. Un agent peut faire les contrôles **s'ils ne rendent que des comptes** (valeurs `secteur` et `statut` : compte hors liste fermée, sinon Kris les contrôle), avant toute lecture du fichier.
- **Différer : oui.** L'Alpha n'est pas bloquée au vu des priorités de D-158 [I] ; le pilote départ l'est [D].

## C. Export des quatre workflows

J'admets ce lecteur à la place de l'export par Kris. Il élargit la lecture hors périmètre (D-112) : phrase indispensable.

Conditions : HÉPHAÏSTOS §3.1 et tests §3.2 ; aucun code d'écriture ; `GET` seul, quatre identifiants constants, aucune redirection ; module réutilisé sans modification ; ni clé, ni adresse, ni hôte dans les sorties, erreurs comprises ; motifs de SEC-O1 §3 appliqués et `pinData`, `staticData`, `shared`, `meta` retirés avant écriture ; avis SECURITY sur fichier et empreinte, fusion ; un lancement ; **second contrôle de motifs par SECURITY**, puis lecture par SECURITY et DEVOS seuls. Donnée personnelle ou réservée : arrêt.
Résiduel : même compte Windows, clé plus large que le besoin [I], motifs non exhaustifs.

## D. Écriture sur « Appels »

Je révise le refus du lancement par un agent : cible déclarée de recette, changement réversible, Kris ne veut pas opérer. Le contrôle humain est remplacé par des verrous et un avis préalable.

Conditions bloquantes : E3 de SEC-O1 et HÉPHAÏSTOS §4, points 1 à 8 (empreintes de l'outil et de l'état relu, ajout figé, usage unique, restauration automatique, aucune campagne, contrôle après coup). Brouillon différent du publié, publication modifiée hors prévision, réglage refusé ou perdu : arrêt, restauration seule. `n8n_acces` non élargi.
La répétition sur un de nos workflows publiés n'est pas exigée (`modifier` refuse un workflow actif [V l. 1496]). Résiduel : effet du `PUT` sur un workflow publié et réglages réinitialisés [NV] ; « HÉPHAÏSTOS, une fois » est une règle de mandat, pas une isolation.

**Conditions de D-160, établies sur l'export** (avis écrit de SECURITY ; un critère non établi : arrêt) :
- *Isolation* : nom marqué recette ; seul déclencheur = appel par un workflow ; liste = `crSYXfMwpLb9zhEN` seul ; credentials des quatre fichiers désignés recette et, si comparables, identiques à ceux de nos candidats ; aucun workflow d'erreur inconnu.
- *Destinations* : inventaire de **tous** les nœuds sortants (sous-workflows, outils, HTTP, base, code réseau, messagerie) ; chaque cible constante ou résolue dans la table `WF` fermée ; hôtes classés sans être cités. Expression libre, cible nouvelle, hôte non attribuable à la recette : arrêt.
- *Limites* : l'export prouve la configuration n8n, pas le projet derrière un credential. `data` et `debrief`, non exportés, restent de recette sur déclaration (Kris, D-094), acceptable (D-125) si leurs identifiants sont inchangés.

**Fusion C et D** : **une autorisation, oui ; un seul outil, non.** Le lecteur se valide tout de suite ; l'écrivain dépend de l'état lu.

> **Phrase C+D** : « J'autorise HÉPHAÏSTOS, avec la clé en place : (1) à lancer une fois le lecteur validé par SECURITY, qui lit sans rien modifier les seuls workflows `QsgMYbHgIoSNeYG2`, `C8GrPyxjt2ZQcyGs`, `ahNoCB9QJL9cEMRG` et `sTxAGrW9Zt5mpnQn` et dépose des copies réduites hors dépôt ; (2) si SECURITY constate par écrit l'isolation de la recette et les destinations et valide l'outil d'écriture, à le lancer une fois à ma place dans le périmètre de SEC-O1 §4 : sauvegarde, ajout à la liste, relecture, restauration au moindre écart, la même définition pouvant être republiée si ce changement l'exige. J'accepte que la preuve de recette s'arrête à la configuration n8n et à mes déclarations pour `data` et `debrief`. Rien d'autre, aucune production. »

## E. P9 (D-158)

1. **E6 : lecture d'ATHÉNA non confirmée.** Le texte gelé coupe « dès qu'un oubli est qualifié à (T, r) » et suspend le carnet « jusqu'à la reconstruction P9 » [V contrat v0.4, l. 108-111], sans le réserver à une frontière durable. Les quatre premières situations ne sont pas des oublis ; pour l'exclusion durable, le conflit avec D-158 est réel. Le code ne suspend déjà pas (EC-8, écart déclaré). **Pas d'avenant immédiat exigé** : le « oui » de Kris consigne la dérogation pour l'Alpha synthétique ; la ligne A précède tout écrivain durable ou donnée réelle.
2. **S3/P2 : confirmé, intenables si l'on diffère.** **Je lève** P1 (condition de S3) et le « P2 » de l'avenant v2 (état de suspension lisible) **pour les seuls comptes synthétiques en recette**. **Je maintiens** : aucune promesse au-delà de la conversation, joueur informé que l'information peut revenir ; demande notée sans son texte ; aucun lecteur d'archives ; aucun écrivain durable sans refus essayé (P3) ; isolation entre joueurs. **Avant donnée réelle, bloquant** : une demande non appliquée ne ressert rien, ou le retrait avec refus de recréation est essayé ; R1 à R9 inchangées. Aucune lecture de carnet réel autorisée ici.

> **Phrase E** : « Oui à P9_ALPHA §6 pour l'Alpha sur comptes synthétiques : exclusion durable différée, dérogation à la suspension du carnet prévue en E6, demandes adressées à moi. »

## Pour Kris

**À autoriser, en une réponse** : « Oui phrase A. Oui phrase C+D. Oui phrase E. GJ-0.2 différé. »
**De ses mains : rien** avec cette réponse. Seulement s'il veut GJ-0.2 maintenant (geste B), ou si la restauration d'« Appels » échoue (reprise depuis la sauvegarde).

## Portée et écarts

SEC-NE-23 et E0-S1 non relus ; aucun script exécuté ; aucune trace d'accès examinée (aucune garantie sur les corpus réservés ni Hermes) ; état d'« Appels » inconnu ; les deux outils ne sont pas validés ici. Écart à la règle en tête : un `git ls-files` par motif de nom sans sous-dossier, pour situer le contrat v0.4 (noms seuls). Aucun refus d'outil ; aucun secret affiché.

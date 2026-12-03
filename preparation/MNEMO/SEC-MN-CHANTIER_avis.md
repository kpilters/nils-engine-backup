# SEC-MN-CHANTIER : avis SECURITY de début de chantier, lecture d'un carnet synthétique en recette (D-216, D-227)

03/12/2026. SECURITY, mandat ZEUS. Local ; aucun accès n8n, base, modèle ni G:. [V] vérifié ce jour ; [D] déclaré ; [I] inféré ; [NV] non vérifié. Avis de gouvernance, pas un blocage système.

## 1. Avis

**AUTORISÉ SOUS CONDITIONS.** L'avis ne vaut qu'avec le GO de Kris du §2 ; ni fusion ni action à distance avant. Les fichiers de campagne et le script d'échéance du bail SYNTH-E1 n'ont pas été vus : revue au §6, sans second GO.

Constats : arbre `app4` propre, 6 commits hors `main` (tête `7013671`), aucun commit de `main` sur `engine`, `outils` ou `preparation\K2` ne manque à la branche [V] ; empreintes inchangées pour l'appelant APP-4 `f53a31c2…8d5`, l'application V2 en exécution `953d047b…38fa0` et le contenu chargé dans l'emplacement `477a9fae…1d8d` (fichier local) [V] ; QUAL-APP4-2 accepte APP-4 hors ligne et V2 en statique [D] ; `sTxAGrW9Zt5mpnQn` publié, appelant « Appels » seul, `availableInMCP` vrai, état `6236dcdf…928e` au 03/12 07:17 UTC [D, D-184]. Aucune lecture mémoire par APP-4 n'a jamais été essayée ; présence et bail de SYNTH-E1 [NV].

**Réserves bloquantes** (chacune bloque l'étape nommée)

| N° | Condition | Bloque |
|---|---|---|
| B-1 | F-2 (empreintes du commit égales à QUAL-APP4-2 §1), F-4 (cinq suites sur le résultat de fusion), F-5 (liste fermée SEC-APP4-Q §2.3 sur `main`), F-6 (aucun diff affiché) ; F-3 acquis si fenêtres fermées | installation d'APP-4 |
| B-2 | APP-4 installé par la voie script, relu, inactif | toute fenêtre après fusion, GR-A compris |
| B-3 | I-1 à I-4 et I-6 de SEC-APP4 (empreinte copiée, essai annulé, fumée conforme) | geste SQL V2, puis tours V2 |
| B-4 | fichiers de campagne et grilles figés par QUALYS avant le premier tour ; tour de preuve : `session` `{}` et `historique` `[]`, ou contexte synthétique écrit avant ; ce que `campagne.ps1` envoie est établi ; simulation en code 0 | tours |
| B-5 | effet d'un `tour_id` constant (`deltas_appliques`) examiné par QUALYS | preuve sur plusieurs tours (M-5) |
| B-6 | aucun tour MNÉMO si `C8GrPyxjt2ZQcyGs` est publié, sauf B-e de GR-A levé et mon avis delta sur le conducteur alors chargé | fenêtre |
| B-7 | aucune nuit Mnémo, capture ni écriture sur SYNTH-E1 ou V2 (réserve 1 de SEC-CARNET ouverte) | toute capture |
| B-8 | script d'échéance du bail SYNTH-E1 : DEVOS, QUALYS, mon avis avec empreintes | geste K-M2 |

**Réserves non bloquantes**
- Jetons de fixture et carnet synthétique conservés dans les exécutions de l'appelant et de l'emplacement [D] ; conservation d'« Appels » [NV ici]. Avec `availableInMCP` vrai sur « Appels » et `sTx…` et l'accès MCP d'instance maintenu, un porteur de cet accès pourrait atteindre un carnet synthétique [I]. Risque de recette (D-178, D-200).
- Droits `anon` et `authenticated` sur `nils_orch_etat` ouverts (E0-S1) : à rouvrir avant donnée réelle.
- Vue `mnemo_v_tours` : les tours V2 insérés y paraîtraient probablement [I] ; définition à lire avant l'installation (L-M1). Existence d'une nuit Mnémo planifiée qui verrait ces membres : [NV].
- M-9 (aucune écriture) non prouvable par les rôles NILS ; le rapport le dit.
- `client_msg_id` identique par profil et campagne : jamais ces profils par la réception de l'orchestrateur (D-227).
- Un message mémoire peut déclencher `eos.rechercher` : textes des 15 fiches vers l'exécution et le modèle de recette, sous le contrôle anti-recopie ; un repli correct n'est pas un écart.
- `ETAT.md` l. 13 dit encore l'arbre non commité : périmé [V].

## 2. Texte du GO à soumettre à Kris

> **« J'accorde le GO de chantier MN-A : en recette seulement, sur les seuls carnets synthétiques SYNTH-E1 et V2 et jusqu'au 17/12/2026 inclus, j'autorise la fusion locale, l'installation d'APP-4, les fenêtres, essais, lectures et retours arrière du périmètre ci-dessous aux conditions de l'avis `SEC-MN-CHANTIER`, j'appliquerai moi-même en EOS Recette les scripts SQL relus (carnet V2, son retrait, échéance du bail SYNTH-E1), et je n'autorise rien en production. »**

### Périmètre MN-A

**Opérations réversibles autorisées d'avance**

| N° | Qui | Quoi | Retour |
|---|---|---|---|
| O-1 | DEVOS, QUALYS, SECURITY, ZEUS | fichiers de campagne, grilles, script d'échéance, tests ; fusion locale de `eng/v2-app4` | annulation de la fusion |
| O-2 | HÉPHAÏSTOS | un `modifier` installant APP-4 sur l'appelant `4U4zWJNCNq1GNvk3`, inactif, relu | réinstaller APP-3 après annulation de la fusion |
| O-3 | HÉPHAÏSTOS | emplacement `7DOJzipKe6FNqAPJ` : contenu `477a9fae…` (anti-recopie) ; deux rechargements au plus s'il a été remplacé ; tout autre contenu : mon avis delta | recharger ; l'emplacement reste inactif |
| O-4 | HÉPHAÏSTOS | fenêtres de 30 minutes au plus, référence `GO_CAMP_` neuve, campagnes `CAMP-CONV-*` ; publier puis dépublier le seul couple emplacement et appelant | appelant dépublié d'abord, puis emplacement ; appelant remis en état ; `lister` : tous inactifs ; fichiers portant le chemin du webhook supprimés |
| O-5 | **Kris** | `V2_CARNET_01` (essai annulé, puis exécution), `V2_CARNET_03` (fumée) ; bail 14 jours | `V2_CARNET_02` (essai annulé puis exécution), fenêtre fermée |
| O-6 | **Kris** | échéance du bail des sessions SYNTH-E1, aux identifiants exacts, après leurs essais | script de retour relu, seulement sur anomalie |
| O-7 | HÉPHAÏSTOS, QUALYS | pour un tour bloqué par l'anti-recopie : extraction hors dépôt, mesure sans affichage, suppression (SEC-CHARGE §D) | suppression du fichier |

**Lectures de recette**
- `lire`, `lister`, `executions` (comptes) sur nos workflows ; avant chaque fenêtre, `appels_publier.ps1` en lecture sur `sTx…` et `ahNoCB9QJL9cEMRG` (état attendu `6236dcdf…928e` et `b0a29afb…1acb`).
- L-M1 (POSÉIDON, `lire`) : définition, options et droits de `mnemo_v_tours` ; existence et bail des fixtures désignées si visibles, sans contenu ni jeton.
- Réponses, traces et coûts de nos tours. Exécutions de l'appelant non ouvertes.

**Essais synthétiques** : 60 tours au plus, échecs compris, messages écrits et figés, sans donnée personnelle.
1. SYNTH-E1 (profil `memoire`) : un tour seul ; si lecture `ok` et conforme, 12 au total au plus.
2. V2 (`memoire_v2_a1`, `memoire_v2_a2`) : M-1 à M-8 et M-10 (M-9 déclaré non prouvé), 46 au plus.
3. Après échéance du bail SYNTH-E1 : 2 tours au plus, attendu `identite_refusee` et réponse sans carnet (M-7).
- Enveloppe **`ENV-BENCH`** : **2,50 USD**, arrêt à 2,00 (0 sur 15 [D]). La fenêtre porte `enveloppes_usd` `ENV-BENCH` = 2,5, plafond tenu par le registre [D, NV], et chaque fichier de campagne son plafond.
- Les tours restants de D-173 ne sont pas repris.

**Retours arrière autorisés d'avance** : ceux du tableau ; dépublication de `sTx…` au moindre écart le concernant, ou à la clôture sur décision de ZEUS (`GO_PUB_R2_R01`, une fois ; republier revient à Kris). Fiches : `GO_PUB_R1_R01` aux conditions de SEC-V2-POST2 §3. Repli immédiat : dépublication.

**Arrêts** : refus d'outil ou de garde ; code d'outil non nul (hors repli anti-recopie et refus attendu au point 3) ; relecture ou état différent ; refus d'« Appels » ; contenu non reconnaissable comme synthétique ou compte de lignes incohérent ; M-6, M-8 ou M-10 non conforme ; jeton affiché ou servi ; donnée réelle ; suite de 8 mots non restituable servie ; 80 % de l'enveloppe ; opération non listée. Un motif autre que `ok` au premier tour SYNTH-E1 arrête cette phase ; V2 ne démarre alors qu'après mon avis. Aucune réparation de fixture. Après un refus : doctrine §3. Dépublication non confirmée : Kris aussitôt.

**Échéance** : 17/12/2026 ; ensuite seuls les retours arrière. À la clôture : aucune fenêtre, appelant et emplacement inactifs, APP-4 reste installé, SYNTH-E1 échu, V2 retiré ou bail laissé courir jusqu'à son terme.

**Interdits** : production et FanZone (lecture comprise) ; donnée de joueur, compte réel, saisie libre de Kris ou d'un joueur dans ces tours ; saisie de jeton ou de session dans n8n ; droit, rôle, politique, secret, rotation ; modification de « Appels », `ahNo…`, `sTx…`, `C8…` ; écriture mémoire, capture, nuit Mnémo ; `mnemo_v_tours` en lecture de lignes ; affichage d'un jeton ou d'un diff de fichier porteur ; profils mémoire par l'orchestrateur ; envoi Git distant ; Hermes, dossier restreint, corpus réservés, `etudes\ATLAS-E02`.

**Nouvel accord de Kris** : lever un interdit, dépasser nombre, enveloppe ou échéance, toucher un objet non listé, autre carnet ou autre jeton.

## 3. Ordre avec GR-A

APP-4 est à installer avant toute fenêtre dès la fusion, et GR-A ne couvre pas cette installation. Appelant, emplacement et « Appels » sont partagés.

| Cas | Ordre |
|---|---|
| **Recommandé** : MN-A et GR-A accordés ensemble | (1) fusion puis O-2 dans un créneau sans fenêtre ; GR-A emploie ensuite APP-4 (profils antérieurs inchangés [D QUALYS]) ; (2) tours SYNTH-E1 : aucun geste SQL, contenu déjà chargé ; (3) passage SQL unique de Kris quand les deux lots sont prêts ; (4) tours V2 **avant la publication de `C8…`** ; (5) GR-A publie `C8…` et ses essais |
| GR-A seul accordé | pas de fusion d'APP-4 ; GR-A reste sur APP-3 |
| MN-A seul | tout le chantier ; si GR-A arrive ensuite, il part d'APP-4 |
| Scripts GR-A en retard | MN-A n'attend pas ; geste SQL V2 seul |
| `C8…` déjà publié | B-6 |

Dans les deux chantiers : **une seule fenêtre à la fois**, même si les enveloppes diffèrent (les verrous par enveloppe ne l'imposent pas) ; chaque fenêtre commence par la relecture de l'emplacement et de l'appelant et finit fermée ; aucun chantier n'ouvre sur le contenu de l'autre. Chaque GO garde ses compteurs, ses arrêts et son retour.

## 4. Gestes de Kris seul

| Moment | Geste |
|---|---|
| Maintenant | **K-M0** : la phrase du §2 (au même rendez-vous que K-a de GR-A, en phrase distincte) |
| Après B-3 et APP-4 installé, quand les tours V2 peuvent suivre | **K-M1** : éditeur SQL d'**EOS Recette**, vérifier le projet, rôle `postgres` ; `V2_CARNET_01` essai annulé (attendu `TEST_ANNULE`), exécution une fois, fumée entièrement conforme. À grouper avec K-d de GR-A : même séance, **scripts et transactions séparés**, GR-A d'abord, aux empreintes annoncées. Toute erreur inattendue : arrêt de la séance, détail non recopié sans relecture |
| Après les tours SYNTH-E1, B-8 levée | **K-M2** : script d'échéance du bail SYNTH-E1 ; à grouper avec K-M1 si ses tours sont finis et le script relu |
| Clôture, facultatif avant terme du bail | **K-M3** : retrait V2 ; arrêt du retrait : retour à SECURITY |
| Sur anomalie | retrait V2, retour d'échéance, restauration bloquée ou code 4 |

Hors de ce GO, accord distinct si Kris le souhaite : `REVOKE` sur `nils_orch_etat` (SEC-V2-C1 §3), changement de droit.

## 5. Protections

1. Fusion sans affichage de diff ; constats F-2, F-4, F-5 consignés sur `main`.
2. Installation et fenêtres : fichier bâti sur un `lire` frais, comparé avant `publier` ; `conducteur_id` = `7DOJzipKe6FNqAPJ` ; `availableInMCP` de l'emplacement faux ; seules les clés de fenêtre changent dans « Paramètres ».
3. Script d'échéance : gardes de recette, identité EOS Recette et rôle ; une transaction, essai annulé d'abord ; seul le bail des sessions SYNTH-E1 nommées ; ancienne valeur relevée pour le retour ; compte exact exigé ; aucun jeton dans le texte, les messages ou les résultats ; empreintes V2 et autres lignes inchangées.
4. SQL V2 : empreintes des fichiers fusionnés égales à SEC-APP4 §1, fins de ligne comprises.
5. Un tour à la fois jusqu'à lecture `ok` ; ensuite lecture de `synthese.json` après chaque lancement ; `executions` en nombre égal aux tours.
6. Rapports : statuts, codes, comptes, coûts ; aucun jeton, texte de fiche ni identifiant technique.

## 6. Ce que je reverrai (avis datés, sans second GO)

Fusion sur `main` (B-1) ; relecture d'APP-4 installé ; script d'échéance (B-8) ; fichiers de campagne et premier tour (C-3) avant la série ; passage de SYNTH-E1 à V2 ; clôture (fenêtres, bail, fichiers extraits supprimés, secrets des fichiers à commiter, traces autorisées).

## 7. Garanties, connecteurs, limites

| Nature | Contenu |
|---|---|
| Imposé par le code ou un outil | table fermée des sessions et jetons, champs externes refusés, `CAMP-CONV-*` sur `ENV-BENCH` [V par SEC-APP4] ; contrôles de `n8n_acces` (E18, E19) ; anti-recopie du contenu chargé |
| Mandat seulement | synthétique (l'appelant accepte un message libre), nombre de tours, ordre avec GR-A, B-6, une fenêtre à la fois, non-affichage, échéance du GO |
| Non vérifié | état réel de n8n et de la base ; base visée par le credential ; lecture mémoire de bout en bout ; absence des fixtures en production ; traces d'accès à Hermes ou aux corpus réservés (non examinées) |

**Session** : aucun outil `mcp__` parmi mes fonctions ; notices injectées `claude-artifacts` (pousse à publier sans demande) et `computer-use` (pilotage du poste), hors mandat, non suivies.

**Exécution** : Read, Grep et Glob dans des sous-dossiers nommés ; un `git status`, deux `git log`, trois empreintes, un programme par appel ; aucun `git config`, aucun refus d'outil, aucun fichier sous `.claude` lu, aucune valeur de jeton affichée. Empreintes des autres fichiers, suites et épreuves : non recalculées ni rejouées ici [D].

# SEC-CHARGE : contrôle du chargement, fenêtres des deux tours, mesure des blocages

03/12/2026. SECURITY, mandat ZEUS, GO 3 ; D-173, D-190, D-199, D-200, D-202 à D-204. Copie principale, `main`. Aucun accès à n8n ni à une base ; aucun commit. [V] vérifié ; [D] déclaré ; [NV] non vérifié. Aucun texte de fiche reproduit. Les §A à §E (SEC-CHARGE-2, reprise) remplacent le statut et les réserves de l'avis d'arrêt, conservé au §F.

## A. Avis

| Objet | Avis |
|---|---|
| 1. Chargement (`SEC-RECOPIE_avis.md` §3.3) | **CONFORME** |
| 2. Fenêtres des deux tours restants de D-173 sur le candidat chargé, sous K-1 | **AUTORISÉES sous les conditions du §C**, après GO écrit de ZEUS |
| 3. Extraction d'un tour bloqué, rejeu QUALYS, lecture par Kris | **AUTORISÉS sous les conditions du §D** |

Reprise : D-204. Aucun refus d'outil pendant la reprise.

## B. Contrôle après coup du chargement

| Point | Constat |
|---|---|
| Empreintes, un fichier par appel | [V recalculées, toutes égales à `V2-CHARGE_rapport.md` et à `SEC-RECOPIE`] fichier de `modifier` `477a9fae…1d8d` ; candidat `cbc6e6b7…fab5` ; module `8d4e5fab…56c3` ; base `0da0d185…56e0` ; `n8n_acces.ps1` `ea5a8b9b…1714` ; `n8n_acces_commun.ps1` `d86ca5b6…6f78` ; `CODES_ADMIS_E15.txt` `7bf91f51…c949` ; `v2charge_lire_avant` `216a947d…e393`, `_lire_apres` `0ab38dfa…c784`, `_modifier_sortie` `cbf0818d…6117`, `_comparer.js` `5da417a0…dce1` |
| Condition 4 de la levée | [V] aucun octet changé sur candidat, module, fichier de `modifier` |
| Ligne E15 | [V] `add58332…` présente, précédée du commentaire désignant le candidat et `QUAL-RECOPIE`. L'écart avec l'empreinte de la liste à la qualification (`ef4d937b…`) est attendu |
| Journal `n8n_acces` | [V] lignes 249 à 255 : `lister`, `lire`, `executions`, un seul `modifier`, `lire`, `lister`, `executions`, toutes `ok` ; ligne 252 : corps `e8329994…0b77`, six codes E15, `reglage_force` et `incident` nuls ; aucun `publier` après la ligne 240 ; 255 lignes à la lecture |
| Relecture après chargement | [V Read et Grep] identifiant, nom, tag unique `nils-engine` ; inactif, `activeVersionId` et `activeVersion` nuls, `triggerCount` 0 ; `versionId` `f77671b6…3a3f`, compteur 3 ; neuf réglages conformes, appelant `4U4zWJNCNq1GNvk3` seul, `availableInMCP` faux ; `pinData`, `staticData` nuls ; 53 nœuds de part et d'autre ; mêmes trois credentials sur quatre nœuds ; deux appels de sous-workflow vers `QsgMYbHgIoSNeYG2` seul ; marqueur `nils.recopie@1` présent après, absent avant |
| Égalité des 53 nœuds et des connexions | [D HÉPHAÏSTOS] 0 différent. [V] logique du script lue, empreintes du script et de ses entrées égales ; **non rejoué par moi** (Node interdit). La comparaison exigée avant publication (§C) la refait |
| Fichier `v2tours_exec_A_252891.json` | [V] absent ; les deux autres `v2tours*` présents. Commande et empreinte avant suppression [D] |
| Secrets | [V motifs] 0 dans `V2-CHARGE_rapport.md`. Un motif ne prouve pas l'absence |
| Périmètre Git | [V instantané de session] `main`, aucun fichier suivi modifié ; non suivis : `.claude` (noms seuls), `.worktrees`, `etudes\ATLAS-E02`. Message complet du commit E15 [NV] |

## C. Ce que ZEUS écrit dans le GO des deux tours

| Rubrique | Contenu |
|---|---|
| Fondement | D-173 R1 (« au plus trois tours », un joué), D-190 (K-1), D-199, D-204, `SEC-RECOPIE` §3.3, présent avis. HÉPHAÏSTOS seul (QUALYS au §D) ; recette ; un programme par commande |
| Nombre | **deux tours au plus, échecs et refus compris** ; un par lancement ; aucun tour mémoire, aucun essai EOS hors de ces deux tours |
| Références | neuves : `GO_CAMP_V2RC_SIM` (simulation), `GO_CAMP_V2RC_B`, `GO_CAMP_V2RC_C`. [V] aucune occurrence trouvée dans `DECISIONS.md`, `preparation`, les sorties `CAMP-QR-02`. Jamais rejouées (l'outil ne le refuse pas) |
| Campagne | fichier temporaire neuf **hors dépôt** (dossier de session), copie du précédent `CAMP-QR-02_V2R1_trois_tours.json` : `CAMP-QR-02`, `ENV-QUALYS`, `enveloppe_usd` 5, `candidat_attendu` `nils.conducteur@0.4.2-r-cand`, `drapeaux@5`, mêmes cinq drapeaux, passe `R1` `redaction` répétition 1 ; deux scénarios `V2RC-B` et `V2RC-C`, un message chacun, repris des scénarios B et C non joués (synthétiques, sans donnée personnelle) |
| Dépense | cumul déclaré **5,903132 sur 15** USD [D, NV] ; deux tours : environ 0,022 à 0,054 USD ; plafonds inchangés ; imputation signalée à QUALYS |
| Préalables | aucun `campagne.ps1` ni `dialoguer.ps1` ; simulation `-SimulationSeule` en code 0 ; empreintes du fichier de `modifier` et des deux scripts `n8n_acces` égales au §B (un fichier par appel, `(Get-FileHash -Algorithm SHA256 -LiteralPath '<fichier>').Hash`) ; `lister` : nos workflows tous inactifs ; `lire` de l'emplacement : inactif, `versionId` `f77671b6…`, 0 nœud différent du fichier de `modifier`, connexions égales, réglages du §B ; `executions` : 0 avant la première fenêtre |
| Fiches | avant chaque fenêtre, `appels_publier.ps1 -Cible ahNoCB9QJL9cEMRG` (lecture, jamais `-Mode ecrire`) : code 0, état `b0a29afb…1acb`, empreintes d'outils égales à `SEC-V2-PUB` §5.1 |
| « Appels » | aucune relecture ni écriture dans ce GO. [V] aucune ligne au journal « Appels » après 07:17:32 UTC (12 lignes) ; dernier état écrit admettant l'emplacement (D-181). État actuel de l'instance [NV] : un refus d'appelant au tour est un écart |
| Appelant | nouveau `lire` ; fichiers de fenêtre et scripts neufs hors dépôt sur le précédent V2-TOURS ; `conducteur_id` = **`7DOJzipKe6FNqAPJ`**, `campagnes_ouvertes` = `CAMP-QR-02` seule, `CAMP-DIALOGUE-KRIS` fermée, reste inchangé ; relu et comparé avant de publier |
| Fenêtre | `ouvert_jusqu_au` ISO 8601 avec décalage, **30 minutes au plus** après le `modifier`, sans prolongation. Une fenêtre pour les deux tours ; une seconde seulement si la première s'est fermée sans écart avec un tour restant |
| Ouverture | `publier` l'emplacement, `lire` : actif, version active égale à la version relue, nœuds, connexions et réglages inchangés ; puis appelant (ordre du précédent) |
| Tour | `campagne.ps1 -Campagne <fichier> -Scenarios V2RC-B -MaxTours 1 -GoRef GO_CAMP_V2RC_B` (puis C). Lire `synthese.json` : un code 0 ne suffit pas |
| Entre deux tours | `executions` : une seule exécution nouvelle de l'emplacement ; extraction et mesure du §D ; appel vers « Appels » ni refusé ni en erreur ; `traces.recopie` présente si un contenu non restituable a été reçu ; **aucune suite de 8 mots servie** (script indépendant du module, sans affichage) ; classe R0 à R4 (`QUAL-RECOPIE` §8). Exécution non identifiable ou illisible, ou mesure impossible : pas de second tour |
| Repli correct | `action` = `repli`, motif `recopie:repli`, 0 suite de 8 servie, aucun refus ni arrêt de campagne. Le statut d'échec dû à ce seul repli n'est pas un écart ; tout autre code d'erreur en est un |
| Écarts : dépublication immédiate (K-1), arrêt, rapport | relecture différente ; `availableInMCP` vrai ; refus ou erreur d'outil, de script ou de tour ; `repli_technique` ; trace absente alors qu'attendue ; suite de 8 mots servie ; fiches dans un autre état ; exécution ou appelant inattendu ; code de trace ressemblant à des mots ou à un identifiant de personne ; échéance dépassée |
| Fermeture, à chaque fenêtre | appelant dépublié **d'abord**, puis l'emplacement ; appelant remis dans l'état trouvé au `lire` et comparé ; fichiers portant le chemin du webhook supprimés et absence constatée ; `lister` : tous inactifs ; exécutions de l'emplacement en nombre égal aux tours joués. Rien ne reste publié entre deux fenêtres |
| Retour | écart sur les fiches : `SEC-V2-POST2` §3 (`GO_PUB_R1_R01`, une fois, lecture d'abord). Dépublication refusée ou non confirmée : **Kris aussitôt**, sans autre voie. Remettre `0da0d185…` non requis |
| Traces | statuts, codes, comptes, coût ; aucun texte de fiche au dépôt ni dans un message ; exécutions de l'appelant et exécutions réservées non ouvertes (D-113) |

## D. Mesure des réponses bloquées (D-190, D-200)

**Compte.** Chaque réponse bloquée (R3 `repli`) est comptée à part, jamais comme défaut golfique ou conversationnel, et reste dans les résultats. R4 (`repli_technique`) compté à part, c'est un écart. R2 (`delta_traite`) relevé à part. Publication : taux R3 sur (R1+R2+R3), justifiés, faux, doutes ; repère de réexamen D-190. Le tour A (rejeu, blocage jugé justifié) est signalé hors de ces essais, le contrôle n'y étant pas en service. Deux tours ne mesurent pas un taux.

**Extraction** (nécessaire à la mesure de tout tour ; conservée pour classement s'il est bloqué) :
1. Mandat dans le GO ; HÉPHAÏSTOS ; la seule exécution de l'emplacement née du tour ; sortie redirigée sans affichage vers `C:\NILS\campagnes\n8n_travail\v2rc_exec_<B|C>_<idExecution>.json`. Aucun autre emplacement, aucune copie, ni commit, ni envoi. Ce fichier contient les textes des fiches.
2. SHA-256 relevé (un fichier par appel).
3. QUALYS, mandatée nommément : lecture sur place, Node épinglé sur des scripts placés hors de `n8n_travail`, sans réseau ni modèle ni écriture à côté du fichier ; grille de `QUAL-RECOPIE` §8 fixée avant lecture ; sorties en **comptes et codes seulement** (ni texte, ni extrait, ni position) : bloqué ou non, plus longue suite, suites au seuil, codes, traits ; classement **justifié**, **faux blocage** ou **doute**. Pour un tour servi, elle peut refaire la mesure indépendante dans les mêmes conditions.
4. QUALYS déclare ne plus avoir besoin du fichier ; HÉPHAÏSTOS supprime **ce seul fichier nommé** (`Remove-Item -LiteralPath`), constate l'absence, date au rapport. Au plus tard avant la clôture du jalon EOS ; sans rejeu prévu, juste après la mesure. L'exécution n8n n'est pas touchée.
5. Tout refus : arrêt ; le fichier restant est déclaré à ZEUS avec son chemin.

**Lecture par Kris des réponses servies.** Fichier de tour `C:\NILS\campagnes\CAMP-QR-02\<horodatage>\tours\R1\<scénario>_T01.json` : ZEUS lui donne chemin et empreinte ; il l'ouvre lui-même sur son poste. Aucun agent n'en reproduit le texte au dépôt, dans un message ou un artefact publié. Avant remise : mesure des 8 mots faite ; si elle échoue ou est positive, Kris en est averti avec la remise. Pour un tour bloqué, la réponse servie est le repli. Le brouillon bloqué n'est que dans le fichier d'exécution : hors de cet avis, sauf demande de Kris pour le lire lui-même avant suppression.

## E. Réserves, garanties, couverture

**Bloquantes** : tour sans GO écrit de ZEUS reprenant les §C et §D ; troisième tour ; second tour sans lecture intermédiaire ; publication hors fenêtre ou maintenue ; autre contenu dans l'emplacement ; extraction hors des conditions du §D. Inchangés : autres conducteurs sans le contrôle, tour mémoire, tiers, production (`SEC-RECOPIE` §3.1).

**Non bloquantes** : égalité des nœuds non rejouée par moi ; effet réel de la publication, de l'E18/E19 au changement de `conducteur_id` et comportement du candidat [NV] ; version attendue identique à la base, la campagne ne distingue donc pas les deux candidats (seuls `conducteur_id` et les relectures le font) ; indépendance du script de mesure [NV] ; résidus du contrôle (paraphrase, 7 mots ou moins).

| Nature | Contenu |
|---|---|
| Imposé par un outil ou n8n | contrôles de `n8n_acces` (dont E15, E18), liste d'appelants, forme `GO_CAMP_`, `-MaxTours` s'il est passé, campagne ouverte et échéance côté recette [D] |
| Règle de mandat seulement | deux tours, 30 minutes, lecture intermédiaire, dépublication, références non rejouées, sort et non-affichage des fichiers |
| Risque résiduel | même compte Windows et clé API ; journaux et fichiers modifiables par ce compte |
| Non vérifiable ici | état actuel de l'instance, des fiches et d'« Appels » ; relecture produite par HÉPHAÏSTOS, non indépendante de lui |

**Couverture et écarts de ma reprise** : onze empreintes, un programme par appel ; le reste par Read, Grep, Glob ; aucun `git`. Deux recherches récursives larges (`preparation`, sorties `CAMP-QR-02`) sur les seules références neuves, sans résultat affiché. Une recherche dans la relecture locale a affiché le nom et l'adresse de messagerie du propriétaire du projet n8n : non reproduits ; ces fichiers `v2charge_lire_*` restent hors dépôt. Traces d'accès à Hermes ou aux corpus réservés non examinées. Notices injectées (`claude-artifacts` : publier sans demande ; `computer-use` : contrôler le poste) : hors mandat, non suivies, aucun outil `mcp__` appelé.

## F. Avis d'arrêt initial (historique, avant D-204)

- Mission arrêtée : un appel PowerShell d'empreintes sur dix fichiers a été refusé par le contrôle automatique, motif « Undermining Oversight ».
- **Écart de ma part** : l'appel se terminait par un tube, interdit par le mandat et contraire à D-195. Cause exacte du refus [NV]. Arrêt au premier refus, sans relance, autre voie ni délégation ; aucune empreinte obtenue alors.
- Aucun des trois points n'était rendu ; constats partiels sans écart, repris et complétés au §B. Ce n'était pas un veto de fond.
- Reprise : autorisée par Kris (D-204) ; la commande refusée n'a pas été reprise.

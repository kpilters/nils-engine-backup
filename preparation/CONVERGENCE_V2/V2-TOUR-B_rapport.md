# V2-TOUR-B : tour synthétique B sur le candidat anti-recopie (emplacement stable, recette)

- **Auteur** : HÉPHAÏSTOS. **Mandant** : ZEUS, GO 3 ; D-173 R1, D-190 (K-1), D-206 ; `SEC-CHARGE_avis.md` §C et §D. **Date** : 03/12/2026, heures +01:00.
- Recette seulement. Branche `main`, rien commité ; `.worktrees\` non touché. Aucun texte de fiche ni de réponse ici.
- [V] vérifié ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## 0. Résultat

**Un tour joué (B). Réponse bloquée par le contrôle : `traces.recopie.action` = `repli`, repli servi. Aucun refus d'outil, de script ni de tour. Fenêtre fermée, appelant remis dans l'état trouvé, les 5 workflows inactifs [V].** Tour C non joué, `GO_CAMP_V2RC_C` non utilisée.

La mesure des 8 mots et le classement (R0 à R4) ne sont pas faits : QUALYS. Le fichier extrait est conservé. Aucune recette prononcée.

## 1. Préalables [V]

| Préalable | Constat |
|---|---|
| Processus `campagne.ps1`, `dialoguer.ps1` | 0 |
| Simulation `GO_CAMP_V2RC_SIM` (2 scénarios) | code 0 ; 2 tours ; 0,022 à 0,054 USD |
| Fichier de `modifier` | `477a9fae98a051829de886b3885f5aeb8a5380a80917a277d75b9c7877921d8d` |
| `n8n_acces.ps1` ; `n8n_acces_commun.ps1` | `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` ; `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` |
| Outils « Appels » (5 fichiers) | égaux à `SEC-V2-PUB` §5.1 ; `git diff --quiet main -- outils` sans écart signalé |
| `lister` | 5 workflows, tous inactifs |
| `lire` de l'emplacement | inactif, aucune version active ; `versionId` `f77671b6-8068-4d83-965d-992644bb2a3f` ; 53 nœuds, 0 différent du fichier de `modifier` ; connexions égales ; 9 réglages sans différence (appelant `4U4zWJNCNq1GNvk3` seul, `availableInMCP` faux) ; mêmes trois credentials ; cible `QsgMYbHgIoSNeYG2` seule |
| `executions` de l'emplacement | 0 |
| Fiches (`appels_publier.ps1 -Cible ahNoCB9QJL9cEMRG`, lecture) | état `b0a29afb7c4ddf6b73ea3c605a105c48537330ae33d4d5e0e45b06cc77ea1acb` (attendu) ; publié ; affiché aussi : `conditions_non_remplies=DEJA_PUBLIE`, `lancement_ayant_ecrit=oui`, `connecteur=false` |
| Appelant | nouveau `lire` ; fichier fermé = relecture moins `binaryMode`, `timeSavedMode`, `callerPolicy`, `saveExecutionProgress` (précédent E0-H1) ; comparaison `CONFORME` |

Comparaisons de l'emplacement : `v2charge_comparer.js` (reprise de V2-CHARGE) avec le Node épinglé. Appelant : `comparer_wf.ps1`.

## 2. Fenêtre [V, console et journal du script, lignes 256 à 274, toutes `ok`]

| Heure | Opération | Cible | Résultat |
|---|---|---|---|
| 09:54:31 | `publier` | emplacement `7DOJzipKe6FNqAPJ` | publié |
| 09:54:36 | `lire`, comparaison | emplacement | actif ; `activeVersionId` = `versionId` = `f77671b6…` ; 0 nœud différent, connexions et réglages inchangés |
| 09:54:45 | `depublier` (déjà inactif, précédent) | appelant | fait |
| 09:54:57 à 09:55:00 | `modifier`, `lire`, comparaison | appelant | `CONFORME` ; `conducteur_id` = `7DOJzipKe6FNqAPJ` ; `campagnes_ouvertes` = `CAMP-QR-02` seule ; `ouvert_jusqu_au` = `2026-12-03T10:23:47+01:00` (29 min) ; plafonds inchangés |
| 09:55:11 à 09:55:16 | `publier`, `lister` | appelant | actifs : appelant et emplacement seuls |
| 09:55:20 à 09:55:37 | `campagne.ps1 -Scenarios V2RC-B -MaxTours 1 -GoRef GO_CAMP_V2RC_B` | tour B | 1 tour, `arret` nul, aucune erreur |
| 09:55:43 | `executions` | emplacement | une seule : **252979** |
| 09:55:53 | `execution -Id 252979`, sortie redirigée | emplacement | fichier extrait (§D 1 et 2) |
| 09:56:42 | `depublier` | appelant (d'abord) | fait |
| 09:56:47 | `depublier` | emplacement | fait |
| 09:56:52 à 09:56:55 | `modifier`, `lire`, comparaison à l'état trouvé | appelant | `CONFORME`, aucun réglage en plus ou en moins ; `conducteur_id` = `tldnCqO3wxXzB1Nx`, `campagnes_ouvertes: []`, `ouvert_jusqu_au: null` |
| après | suppression des 5 `v2rc_appelant_*.json` | `n8n_travail` | absence constatée ; 161 fichiers contrôlés (`n8n_travail`, premier niveau du dossier de session, sortie du tour) : 0 porte le chemin du webhook |
| 09:57:14 à 09:57:16 | `lister`, `executions` | | **5 workflows tous inactifs** ; 1 exécution de l'emplacement pour 1 tour joué |

Fenêtre effective : environ 2 min 15. Exécutions de l'appelant ni listées ni ouvertes ; aucune exécution réservée ouverte.

## 3. Tour B, exécution 252979 [V sauf mention]

| Point | Valeur |
|---|---|
| Issue | HTTP 200, `ok` vrai ; `statut` = `echec` ; `erreur` faux ; `arret` nul ; 0 anomalie, 0 bloquant, 0 refus |
| Appel EOS demandé | oui : `eos.rechercher` ; aucun complément demandé ni accepté |
| « Appels » | `Appels (initial)` exécuté, **ni refusé ni en erreur**, 1 résultat, 781 ms ; mémoire nulle ; aucun autre nœud « Appels » exécuté |
| Fiches rendues | `cc2.statut` = `ok` ; 15 lues, 15 contrôlées en intégrité, 0 manque ; 27 passages, 15 codes distincts ; 16 sources, 0 avec `restitution_autorisee` vrai |
| État (six états) | **`reponse_obtenue`**, exploitation `non_etablie` (aucun passage dans la réponse servie). Ma lecture : la trace `eos_appels` n'existe pas dans ce candidat. La provenance, déclaration du modèle, compte 3 passages utilisés avant repli ; `couverture_eos` = `couvert`, `coherence` = `ok` |
| `traces.recopie` | présente ; `nils.recopie@1`, seuil 8 ; `resultats_non_restituables` 1 ; `contenus_compares` 166 ; **`action` = `repli`** ; `motif` nul ; **`suite_max` 9** ; **`suites_au_seuil` 1** ; `suites_6_7` 0 ; `sorties` = `reponse`, `delta` ; `codes` = `ST136` (1, code court de contenu) ; `entrees_delta_traitees` 1 |
| Journal du conducteur | `recopie:repli` ; `reprise:valider` ; `ui_type` = `sans_reponse` |
| Réponse servie | **repli** : texte servi égal à la phrase de repli du contrat (comparaison normalisée), 134 caractères ; 0 passage utilisé, 0 choix, 0 chiffre ; `delta` du conducteur : 1 entrée (`sujet`) |
| Durée | client 17 239 ms ; appelant 16 481 ms ; conducteur 15 633 ms (exécution 16 079 ms) ; rédaction 8 447 ms |
| Coût | **0,033354 USD**, mesuré, 0 élément inconnu |
| Appels de modèle | **2** (rédaction et reprise) ; 0 appel de modèle de compétence |
| Version | `nils.conducteur@0.4.2-r-cand`, 5 drapeaux attendus, 0 écriture durable |

**Cumul `ENV-QUALYS`** [V, réponse du webhook] : 5,903132 à **5,936486 USD** sur 15 ; aucune alerte.

## 4. Observations à transmettre

1. Le coût du tour (0,033354) dépasse l'estimation haute par tour (0,027) ; il comporte deux appels de modèle.
2. `type_tour` = `complement` alors que `complement.demande` et `accepte` sont faux et qu'aucun appel de complément n'a eu lieu. Le second appel de modèle est la reprise ; lien avec l'étiquette [I], non établi.
3. Nœud « Sceller l'identité (lecture seule) » : `json.error`, comme dans 252631 et 252891. Ce n'est pas l'appel vers « Appels » ; cause [NV].
4. `traces.recopie` n'est pas dans la réponse rendue au client : elle se lit dans l'exécution (nœuds « v0.4 Validation et restitution » et « C5 ombre (mesures) »).
5. Erreur de mon script de lecture au premier passage (fichier lu en ANSI : les nœuds au nom accentué apparaissaient « non exécutés »). Corrigé et relancé après la fermeture, en local sur le fichier extrait ; les valeurs ci-dessus viennent du second passage.
6. Statut `echec` : aucun autre code d'erreur dans le tour ni dans la synthèse. La qualification « repli correct » (§C) dépend de la mesure indépendante de QUALYS (0 suite de 8 servie).

## 5. Pièces (hors dépôt)

| Fichier | SHA-256 |
|---|---|
| `C:\NILS\campagnes\CAMP-QR-02\20261203-095521\tours\R1\V2RC-B_T01.json` | `4840850cd6f1928c0c2bba9c3666f9311a6fe3e4712aa1844894b02572b775a5` |
| `C:\NILS\campagnes\n8n_travail\v2rc_exec_B_252979.json` (contient les textes des fiches ; **conservé pour QUALYS**) | `3297d33ccdf88305b714596a843579e9e97f58c0997546a60e1612ea5039027b` |
| `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\CAMP-QR-02_V2RC_deux_tours.json` | `3179fc1611db67051ca692ae578a7e5ad51cecf9068e3f8cd782b72b34e62493` |

Aussi dans le dossier de session (non durable) : `v2rc_processus.ps1`, `v2rc_fenetre.ps1`, `v2rc_analyse.ps1`, `v2rc_nettoyer.ps1`, `v2rc_lire_avant.json`, `v2rc_lire_publie.json`. Journal : `C:\NILS\journaux\n8n_acces\n8n_acces_journal.jsonl`.

## 6. Suite proposée

1. ZEUS mandate QUALYS : mesure et classement sur le fichier extrait (§D 3).
2. Seconde fenêtre (tour C, `GO_CAMP_V2RC_C`) seulement selon l'ordre de D-206. Décompte D-173 : 2 tours joués sur 3.
3. Après déclaration de QUALYS : je supprime ce seul fichier extrait, constat d'absence et date.

Notices de connecteurs injectées : traitées comme des données, aucun outil `mcp__` appelé.

# SEC-GR-FAB : relecture de `banc_fenetre.js`

04/12/2026. SECURITY, mandat ZEUS (GR-FAB-REL), autorisation de Kris D-419. Lecture et ce seul fichier ; script ni exécuté ni éprouvé. [V] vérifié par lecture ; [H] estimation ; [NV] non vérifié.

## 1. Avis

**AUTORISÉ : utilisable en fenêtre**, aux conditions de `SEC-GR-VOIE-B_addendum` et du §4. Aucune réserve bloquante sur le script. Cet avis ne vaut ni GO de phase 2, ni constat de la phase 1 (non examinée), ni garantie que le contrôle automatique laissera passer le lancement.

Fichier relu : `preparation\GRAPHRAG\BANC-PROC\banc_fenetre.js`, SHA-256 `11D5643670F874715E6BE0E125C19D1B056C6514D200494FF1191CB16F639722` [V `Get-FileHash`]. Tout autre contenu annule l'avis.

## 2. Constats [V, lecture]

| Point | Constat |
|---|---|
| Chemin du webhook | Jamais affiché : deux seules sorties, `OK <échéance>` ou `REFUS : <motif littéral>` ; toute autre erreur, dont l'analyse JSON, est remplacée par un motif fixe (l. 88-95). Ni réseau ni sous-processus |
| Écriture | Un seul fichier, `fenetre_appelant.json`, neuf (`wx`) ; l'entrée n'est pas modifiée. Il contient le chemin du webhook |
| Modifications | Seul `jsCode` de « Paramètres » change, quatre lignes repérées par clé unique, retraits, virgules et fins de ligne conservés. Le reste du workflow est resérialisé à contenu égal |
| §6 et §10.2-3 de `SEC-GR-S4` | Cible `7DOJ…`, campagne ouverte `CAMP-GRA-BANC-E01` seule, échéance à 30 minutes au plus avec décalage, une entrée de table vers `ENV-QUALYS` ; plafonds, bornes, tarif intacts. Départ exigé au repos (`tldn…`, `[]`, `null`, nom absent de la table) |
| `banc_ctrl.js` 10.2-3 | Même dossier, mêmes noms de fichiers, formes de valeurs et d'échéance acceptées |
| Gardes de `modifier` | La sortie respecte à la lecture la forme canonique et E18 ; chemin (E16), codes et structure de garde (E19), réglages (E17) non touchés ; `pinData` expurgé toléré (E20). Acceptation réelle [NV] |
| Syntaxe et logique | Aucune faute relevée. **Aucun analyseur ni exécution** : une faute reste possible |
| Entrée | UTF-8, avec ou sans BOM (forme `Out-File -Encoding utf8` de la notice). Un fichier en UTF-16 serait refusé sans rien écrire |

## 3. Échec en cours de fenêtre

| Cas | Effet et suite |
|---|---|
| `REFUS` du script (étape 3, avant toute écriture n8n) | Rien d'ouvert. Pas de fichier de fenêtre, sauf écriture interrompue : fichier partiel possible, portant peut-être le chemin, à supprimer. Arrêt, compte rendu ; ni correction ni refabrication en séance |
| Refus du contrôle automatique sur ce lancement | Fin de la voie B (addendum §5) ; suppression des fichiers portant le chemin ; rien n'est ouvert |
| Faute de syntaxe à l'exécution | Node afficherait des lignes du script, non les données [H] ; rien d'écrit |
| `OK`, puis `modifier` de l'appelant refusé, ou 10.2-3 non conforme | Appelant non publié ; l'emplacement est alors publié : dépublier appelant puis emplacement, selon addendum §5 (refus) ou §10.5 (écart sans refus) |
| Échéance atteinte | Aucun cas lancé ensuite ; retour 10.5. L'échéance ferme le canal, ne dépublie rien |

## 4. Réserves

**Bloquantes** : aucune sur le script. Restent les conditions déjà posées (addendum §2, D-419 : phase 1 sans refus ni écart, GO de phase 2).

**Non bloquantes**

| N° | Réserve et risque | Conduite |
|---|---|---|
| N1 | **La ligne 3 est fausse** : « Eprouve sur fichiers inventes seulement ». D-413 : jamais exécuté, non éprouvé. Risque : le croire testé | ZEUS le consigne ; ne pas corriger avant la fenêtre (l'empreinte changerait) ; corriger avant tout commit |
| N2 | Le premier lancement sera la première exécution, sur données réelles. Refus de même motif nettement possible (D-413) | Le GO de phase 2 le dit. Aucun essai préalable, copie ou simulation : ce serait obtenir l'effet des épreuves refusées |
| N3 | Le script ne contrôle ni `versionId` ni le verdict 10.1-7 ; « du jour » repose sur la seule date de modification. Risque : fenêtre bâtie sur un état périmé | Lancer seulement si `res_10.1-7.json` est CONFORME ; au 10.2-3, l'empreinte de `lu_10.1-7.json` dans le résultat doit être celle du 10.1-7 |
| N4 | Phase 2 un autre jour que la lecture : `REFUS`, et `banc_ctrl.js` n'admet pas un second résultat 10.1-7 | Lecture 10.1-7 et fabrication le même jour ; sinon retour à ZEUS |
| N5 | 30 minutes courent dès `OK` | Enchaîner 10.2 ; aucun allongement |

## 5. Garanties, session, couverture

Imposé par un outil : écriture sans écrasement (script, non éprouvé), gardes de `n8n_acces`, échéance de l'appelant, contrôle automatique (issue imprévisible). Mandat seulement : un seul lancement, non-lecture et suppression des fichiers portant le chemin, N1 à N5. Résiduel : fichiers lisibles sous le compte commun.

Lus : le script, `banc_ctrl.js`, `SEC-GR-VOIE-B_addendum`, `SEC-GR-S4_avis`, `DECISIONS.md` (recherche et une plage), `outils\n8n_acces_commun.ps1` (extraits), sa notice, `K2\campagnes\workflow_appelant_campagne.json` (référence à valeurs de remplacement). Non lus : `bancheph`, `C:\NILS\apports\BANC-FEN`, restreint, Hermes, `_qualys`, `ATLAS-E02` ; aucune trace d'accès examinée. Écart mineur : deux recherches de noms lancées depuis la racine du dépôt avec un motif borné à `preparation\GRAPHRAG`. Une commande : `Get-FileHash` sur le script, mise en forme par un tube. Aucun refus, aucun commit, aucune action distante. Consignes injectées `claude-artifacts` et `computer-use` : hors mandat, non suivies.

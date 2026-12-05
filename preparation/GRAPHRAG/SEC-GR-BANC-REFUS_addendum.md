# SEC-GR-BANC-REFUS, addendum : voie « commande unique » lancée par Kris

04/12/2026. SECURITY, mandat ZEUS (GR-1CMD). Lecture seule, rien exécuté, aucun fichier de l'action refusée ouvert ni comparé.
[V] lu ici ; [D] déclaré ; [H] estimation ; [NV] non vérifié.

## 1. Avis

- **AUTORISÉ SOUS CONDITIONS** : voie « commande unique », après la phrase du §7 consignée. Rien n'est à développer avant.
- **BLOQUÉ** : tout lancement par un agent du script, de `cmp_wf.js`, de `banc_ctrl.js` ou d'une comparaison du §10, y compris « pour essai ».
- **Recommandation : la commande unique.** Les sept commandes restent le repli (§6).

## 2. Contournement ou non

**Non**, si les trois points tiennent : accord écrit de Kris ; Kris lance lui-même dans une fenêtre PowerShell hors de Claude Code ; aucun agent n'exécute le script ni ne le déclenche (ni tâche planifiée, ni hook, ni commande saisie dans la session). C'est l'arbitre qui agit, comme en voie A ; un agent ne fait qu'écrire un texte qu'il relit.

À dire clairement à Kris : les **écritures n8n, qui n'ont pas été refusées, sortent aussi du contrôle automatique**, et aucun agent ne juge entre deux étapes. Restent les gardes de `n8n_acces` (périmètre, politique, E18, E19) [V code et notice], l'échéance du canal, la liste d'appelants et le plafond d'enveloppe [D]. Les arrêts du §10.4 deviennent du code relu.

Si l'écriture ou la relecture du script est refusée à un agent : arrêt, compte rendu, pas de reformulation.

## 3. Outils, GO et chemin du webhook

- **`-Agent HEPHAISTOS` par Kris : admis.** Le paramètre est déclaratif [V `n8n_acces.ps1`, notice C1] ; la règle « aucun autre agent » vise les agents. Aucun outil modifié ; `QUALYS` ne permet pas d'écrire. Le journal attribuera à tort les lignes à HÉPHAÏSTOS : le script note ses heures UTC de début et de fin, ZEUS consigne que cet intervalle est de Kris.
- **Exécutant** : l'accord du §7 remplace, pour cette fenêtre seulement, « HÉPHAÏSTOS seul » (`SEC-GR-S4` §2 et §10, D-390, D-391). `GO_CAMP_GRA_BANC_E01` inchangé. Jeton et URL sont lus par `campagne.ps1` comme d'habitude [V] ; le script de fenêtre ne lit rien sous `restreint`.
- **Webhook** : présent seulement dans les `lu_` de l'appelant et `fenetre_appelant.json`, dossier neuf `C:\NILS\apports\BANC-FEN\E02`. Sorties d'outils capturées, jamais affichées ; à l'écran, textes fixes, codes et noms ; aucun message d'exception recopié ; pas de `Start-Transcript`.
- **Suppression** : en fin de passage, absence constatée. Exception : si l'appelant n'est pas revenu conforme (10.5-2), garder `lu_10.1-7.json` (seul fichier de remise), le dire à Kris, le supprimer après remise.
- Résiduel : fichiers lisibles sous le compte commun pendant la fenêtre ou après une interruption. Seule la consigne l'empêche.

## 4. Limites de la fermeture automatique

| Situation | Ce qui se passe | Conduite |
|---|---|---|
| Écart, erreur, refus d'un outil | `finally` joue le retour | sortie non nulle, état affiché |
| Un seul Ctrl+C | `finally` joue en principe [NV sur ce poste] | à condition de n'y écrire que par `Write-Host` : une sortie vers le tube peut couper le bloc |
| Second Ctrl+C, fenêtre fermée, veille, redémarrage, coupure, plantage | **aucun retour** | mode `-Retour` du même script, sinon écran |
| Réseau, n8n ou clé indisponible | dépublication impossible | message « DÉPUBLIEZ À L'ÉCRAN : appelant, puis emplacement » |

L'échéance ferme le canal de l'appelant, **elle ne dépublie rien** [V `SEC-GR-S4` §10.5]. « Toujours exécute le retour » ne peut donc pas être garanti.

## 5. Le script : exigences, relecture, sorties

**Contenu** (DEVOS écrit ; dossier `BANC-PROC`) : §10.1 à §10.5 avec C1, C3, arrêt à 0,40, treize cas une fois chacun et contrôles du §10.3 ; comparaisons par `banc_ctrl.js` et `cmp_wf.js` inchangés (seul le code 0 continue) ; un petit script de fabrication de la fenêtre. Exigences, chacune contre un risque :

1. En tête : empreintes du §10.1-1, des scripts et de `cmp_wf.js` (fichier modifié, ou disparu du dossier temporaire) ; Kris tape `OUI` pour S-1 et « aucune autre mission n8n » (exposition par le gelé, écriture concurrente).
2. Drapeau « à défaire » posé **avant** chaque écriture (écriture partielle ou incertaine). Aucune écriture faite : aucun retour nécessaire.
3. Retour : chaque étape dans son propre `try` ; dépublication appelant puis emplacement ; jusqu'à trois essais sur erreur technique, pour les dépublications seules ; état confirmé par `lister`. **`R` n'est rechargé que si l'emplacement est confirmé inactif** (sinon le conducteur pourrait se trouver publié).
4. Temps restant vérifié avant chaque cas (échéance de 30 minutes).
5. `appels_publier.ps1` sans `-Mode` ; aucune opération `execution` ; aucun autre réseau que les outils existants.

**Essais** : DEVOS, avec outils et comparaisons factices (enchaînement, arrêts, retour). La logique de comparaison reste **non éprouvée** : un faux « conforme » n'est réduit que par la relecture ; un faux « non conforme » arrête.

**Un seul passage de relecture : SECURITY**, sur la version finale (script, fabrication, `banc_ctrl.js`), avec empreintes, §10 point par point, et la ligne de commande. Pas de qualification QUALYS préalable : script d'exploitation non fusionné, et QUALYS garde le verdict des cas. Correction éventuelle : lecture des seules lignes changées.

**Un arrêt avant la première écriture** n'est pas une fenêtre ouverte : après correction et relecture, Kris peut relancer (dossier neuf). Après une écriture : règles du §10.4, aucun cas rejoué.

**Sorties vers QUALYS, sans recopie** : `campagne.ps1` écrit sous `C:\NILS\campagnes\CAMP-GRA-BANC-E01\<horodatage>\` [V] ; le script écrit dans `E02` les `res_*.json` et un rapport sans valeur (étapes, codes, empreintes, heures, dossiers de sortie, cumuls, N0, état final). Kris dit à ZEUS « terminé » et le code. Mandat QUALYS : ce rapport et ces dossiers nommés ; aucun `lu_` ni `fenetre_`, aucune exécution ouverte.

## 6. Comparaison et repli

| | Commande unique | Sept commandes |
|---|---|---|
| Kris | 1 phrase, 1 commande, 15 à 30 min [H] | 1 phrase, 7 commandes, 6 réponses, 1 h à 1 h 30 [H] |
| Refus automatique en pleine fenêtre | sans objet | possible à chaque phase |
| Relais et attente emplacement publié | aucun | relais jamais essayé ; publié entre phases |
| Code neuf | écrit les nœuds : une faute pèse plus | comparaisons et fabrication seules |
| Interruption | pas de retour sans geste | pas de retour sans geste |

**Les quatre points de la procédure (§2), si Kris préfère les sept commandes** :

1. Script dans le dépôt non commité : **admis** ; empreinte à la relecture, égale à `script_sha256` de chaque résultat.
2. Fichier `res_<n>.json` : **admis** (neuf, hors dépôt, sans valeur ; évite la recopie).
3. Une mission par phase : **admis**, remplace « sans clore sa mission » (§7-4 de l'avis). Un seul GO couvrant les phases ; Kris sait dépublier à l'écran si la reprise échoue.
4. Fabrication de la fenêtre : script fixe, relu avec le reste, qui ne remplace que les quatre lignes de « Paramètres », écrit `fenetre_appelant.json` en fichier neuf et n'affiche que « OK » et l'échéance ; lancé par HÉPHAÏSTOS (phrase du §5 de l'avis). Refus : retour 10.5, aucun second essai.

En complément de la procédure : si la commande 6 n'est pas conforme, la phase F **ne supprime pas** `lu_10.1-7.json` (§3).

Lecture de `banc_ctrl.js` ce jour [V] : ni réseau, ni sous-processus ; une seule écriture ; aucune valeur de l'appelant restituée ; pas de réserve à la lecture. Ce n'est pas la relecture finale (aucune empreinte calculée).

## 7. Phrase à proposer à Kris

« J'autorise l'écriture hors ligne du script de fenêtre du banc puis, après relecture par SECURITY, je le lancerai moi-même d'ici le 10/12/2026 inclus, aux conditions de SEC-GR-BANC-REFUS_addendum.md, avec ses écritures en recette sous -Agent HEPHAISTOS et le GO du banc, sans qu'aucun agent ne l'exécute, en dépubliant à l'écran si la fermeture échoue, et HÉPHAÏSTOS peut dès maintenant supprimer ap_01_trouve.txt sans l'ouvrir. »

## 8. Charge et réserves

**Avant ouverture** [H] : DEVOS 3 à 5 h ; SECURITY 1 h, plus 1 h si correction ; Kris : la phrase. Fenêtre plausible le 07 ou le 08/12. Script non relu le 08/12 au soir : Kris choisit entre les sept commandes et la clôture sans essai.

**Bloquantes** : phrase consignée ; relecture unique favorable ; conditions des §2, §3 et §5 ; S-1, S-2, S-3, C1, C3 et date limite inchangées ; Kris présent, poste sans mise en veille.

**Non bloquantes** : politique d'exécution PowerShell de la fenêtre de Kris [NV] (si le script est refusé au lancement, rien n'est ouvert, aucun réglage durable à changer sans nouvel avis) ; formats réels des sorties n8n et des relevés [NV] ; la phrase ne couvre ni la levée de B-e ni l'essai.

**Couverture** : avis, procédure, `SEC-GR-S4`, SIMPL-1, `banc_ctrl.js`, `campagne.ps1`, `n8n_acces.ps1` et notice, extrait du module commun, recherches dans `outils` et `DECISIONS.md` ; liste des noms sous `preparation\GRAPHRAG`. Aucun refus. État n8n et traces d'accès à Hermes ou aux corpus réservés : non examinés. Session : consignes injectées `claude-artifacts` (publier sans demande) et `computer-use` (pilotage du poste), hors mandat, non suivies.

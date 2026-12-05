# Fenêtre du banc GraphRAG : vos sept interventions

04/12/2026. HÉPHAÏSTOS, mission GR-PROC (D-397). **Proposé. Rien n'a été exécuté. Aucun accord n'est acquis.**
[D] déclaré par une pièce ; [H] estimation ; [NV] non vérifié.

## 1. Conclusion

- La fenêtre vous demande **7 commandes à lancer** et **6 réponses courtes**. Chaque commande compare des fichiers locaux et affiche un verdict. Elle ne touche ni n8n ni le réseau.
- Durée de présence : **1 h à 1 h 30** [H], sans interruption de la première à la septième commande.
- **Ne fixez pas encore de date ferme.** Le script est **non éprouvé** et quatre points restent à régler avant l'ouverture (§2).
- Échéance : le **10/12/2026 inclus**.
- Vous pouvez aussi clore **sans aucune intervention** (§7).

## 2. Préparation

**Votre accord**, à écrire tel quel si vous ouvrez la fenêtre (reprise de `SEC-GR-BANC-REFUS_avis.md` §5) :

> « J'autorise la reprise de la fenêtre du banc, au plus tard le 10/12/2026, aux conditions de SEC-GR-BANC-REFUS_avis.md. Je lance moi-même dans mon terminal les comparaisons et lectures par script du §10 de SEC-GR-S4_avis.md (10.1 points 6 et 7, 10.2, 10.5), avec cmp_wf.js inchangé et les scripts locaux préparés par HÉPHAÏSTOS et relus par SECURITY ; je rends les résultats affichés, que les agents peuvent lire pour continuer ou arrêter ; aucun agent ne lance ces scripts. HÉPHAÏSTOS exécute les autres étapes du §10, y compris la préparation des fichiers de fenêtre de l'appelant, et peut supprimer dès maintenant ap_01_trouve.txt sans l'ouvrir. Après tout nouveau refus, il s'arrête ; s'il reste une publication de la fenêtre, il peut seulement exécuter les dépublications du §10.5 point 1, si ce ne sont pas elles qui ont été refusées, puis il me rend compte. Aucun réglage ne change. »

La dernière autorisation (dépublier après un refus) peut être retirée ; vous dépublieriez alors vous-même à l'écran.

**Avant l'ouverture (aucun geste de votre part, sauf mention)**

| Prérequis | Qui |
|---|---|
| Accord consigné, avis inscrit, GO neuf de ZEUS à HÉPHAÏSTOS seul | ZEUS |
| `ap_01_trouve.txt` supprimé sans ouverture, absence constatée (sans réponse à ce sujet le 04/12 : ZEUS vous demande de le supprimer) | HÉPHAÏSTOS |
| `banc_ctrl.js` relu, empreinte notée ; les sept commandes confirmées | SECURITY |
| `cmp_wf.js` encore présent dans le dossier temporaire, empreinte `80CBC736…1DC1` (le script la revérifie) | HÉPHAÏSTOS |
| `crSYXfMwpLb9zhEN` toujours non publié (S-1) : confirmation d'une ligne | **vous** |
| Autres conditions inchangées : C1, C3, arrêt à 0,40 USD, `GO_CAMP_GRA_BANC_E01`, aucune autre mission n8n ni modification à l'écran | ZEUS, HÉPHAÏSTOS |

**Quatre points à faire trancher par SECURITY avant l'ouverture** (écarts entre ce qui est préparé et son avis §7) :

1. L'avis veut des scripts **hors dépôt** ; celui-ci est dans le dépôt (non commité), selon le mandat de ZEUS.
2. L'avis veut des comparaisons **sans aucune écriture** ; celle-ci écrit un fichier de résultat neuf (pour éviter les recopies).
3. L'avis veut qu'un résultat revienne à HÉPHAÏSTOS **sans clore sa mission** ; le §3 propose au contraire une mission par phase.
4. La **fabrication du fichier de fenêtre de l'appelant** revient à HÉPHAÏSTOS, mais sa méthode (sans afficher le chemin du webhook) n'est pas écrite. Aucun script n'est fourni pour elle. Elle doit être fixée dans son mandat.

**Script non éprouvé : ce que cela risque.** `banc_ctrl.js` et `cmp_wf.js` n'ont jamais été exécutés.
- Une erreur du script arrêterait la comparaison. À la commande 1, rien n'est ouvert ; plus tard, la fenêtre est perdue.
- Un faux « NON CONFORME » est possible (champ ajouté par n8n, format ou encodage inattendu). Il n'y a pas de second essai.
- Un faux « CONFORME » est possible si le script contient une faute. La relecture réduit ce risque sans le supprimer.
- Un essai préalable sur fichiers fictifs le réduirait ; il n'est ni fait ni autorisé à ce jour.

## 3. Comment vos résultats reviennent à l'agent

**Proposition : une mission d'agent par phase, les fichiers servant de mémoire.**

1. HÉPHAÏSTOS exécute une phase, écrit les fichiers dans `C:\NILS\apports\BANC-FEN\E02` (dossier neuf, hors dépôt), puis rend la main à ZEUS en disant quelle commande lancer.
2. Vous lancez la commande dans une fenêtre PowerShell ordinaire, **hors de Claude Code**.
3. Vous répondez seulement, par exemple : `5 : CONFORME`.
4. ZEUS relance HÉPHAÏSTOS. Il lit `res_<numéro>.json`, vérifie que les empreintes notées sont celles de ses fichiers et de celui du script relu, puis continue ou arrête. Votre message seul ne suffit pas.

Ce que cela implique :
- **30 minutes.** L'échéance court dès que HÉPHAÏSTOS écrit le fichier de fenêtre. Elle couvre votre commande 5, la relance de l'agent et les treize cas (durée [NV]). **Répondez en moins de 5 minutes** [H]. Si l'échéance passe : fermeture, sans second essai.
- **Entre deux phases**, l'emplacement `7DOJzipKe6FNqAPJ` reste **publié** depuis la fin de la phase C jusqu'à la phase E, donc pendant vos commandes 4 et 5. L'appelant, seul autorisé à l'appeler, est alors inactif. Il n'est publié que pendant la phase E, qui le dépublie avant de rendre la main.
- **Aucun mécanisme ne ferme tout seul.** L'échéance bloque le canal de l'appelant mais ne dépublie rien. Un agent n'agit que si vous écrivez. Si vous devez partir, écrivez `STOP` : ZEUS mandate la fermeture. En dernier recours, vous dépubliez à l'écran (appelant d'abord, puis emplacement).
- Ce relais n'a jamais été essayé [NV]. Il repose sur des règles de mandat. S'il n'est pas accepté, **ne pas ouvrir**.

## 4. Chronologie

| Ordre | Qui | Contenu | Publié à la fin |
|---|---|---|---|
| Phase A | HÉPHAÏSTOS | contrôles 10.1 (1 à 5), lecture de l'emplacement et de l'appelant, compte N0, simulation (point 8) | rien |
| **Commandes 1 et 2** | **Vous** | état trouvé conforme ? Une seule réponse | rien |
| Phase B | HÉPHAÏSTOS | charge le banc dans l'emplacement, relit | rien |
| **Commande 3** | **Vous** | banc bien chargé ? | rien |
| Phase C | HÉPHAÏSTOS | publie l'emplacement, relit | emplacement |
| **Commande 4** | **Vous** | publié sans changement ? | emplacement |
| Phase D | HÉPHAÏSTOS | dépublie l'appelant, fabrique le fichier de fenêtre (**les 30 minutes démarrent**), modifie, relit | emplacement |
| **Commande 5** | **Vous** | seuls les réglages de fenêtre ont changé ? | emplacement |
| Phase E | HÉPHAÏSTOS | publie l'appelant, 13 cas un par un, dépublie appelant puis emplacement, remet l'appelant, relit | rien |
| **Commande 6** | **Vous** | appelant revenu à l'état trouvé ? | rien |
| Phase F | HÉPHAÏSTOS | supprime les fichiers portant le chemin du webhook, recharge le conducteur d'origine, relit | rien |
| **Commande 7** | **Vous** | emplacement revenu à l'origine ? | rien |
| Phase G | HÉPHAÏSTOS, puis QUALYS | contrôles finals, rapport, verdict des cas | rien |

Fichiers que HÉPHAÏSTOS doit produire dans `E02` (noms imposés) : `lu_<numéro>.json` pour chaque comparaison, par `lire` redirigé avec `Out-File -Encoding utf8 -NoClobber`, et `fenetre_appelant.json`. Le numéro est celui du §10 (10.1-6, etc.).

## 5. Les sept interventions

**Règle commune.** La dernière ligne affichée est le verdict. **Seul `CONFORME` permet de continuer.** Pour `NON CONFORME`, `A JUGER`, `ERREUR`, `ARRET`, une erreur PowerShell ou aucun verdict : ne relancez pas, ne corrigez rien, n'ouvrez aucun fichier `lu_` ou `fenetre_`. Écrivez à ZEUS le numéro et le verdict. ZEUS fait exécuter la fermeture (10.5). Selon le moment de l'arrêt, les commandes 6 (si l'appelant a été modifié) et 7 (si l'emplacement a été modifié) vous seront encore demandées. Après un **refus** d'un agent, seules les dépublications sont permises ; la suite vous revient.

### Intervention 1 (10.1-6) : l'emplacement avant ouverture
Finalité : vérifier que l'emplacement est inactif et identique à la version d'origine attendue.
```powershell
& 'C:\NILS\outils-externes\node-v22.22.3\node.exe' 'C:\NILS\nils-engine\preparation\GRAPHRAG\BANC-PROC\banc_ctrl.js' '10.1-6'
```
Attendu : `VERDICT 10.1-6 : CONFORME` (53 nœuds, aucune différence, version attendue).
Arrêt : tout autre résultat. Rien n'est ouvert ; la fenêtre n'a pas lieu. Prévenez ZEUS.

### Intervention 2 (10.1-7) : l'appelant avant ouverture
Finalité : confirmer l'état au repos de l'appelant, qui servira à le remettre en place.
```powershell
& 'C:\NILS\outils-externes\node-v22.22.3\node.exe' 'C:\NILS\nils-engine\preparation\GRAPHRAG\BANC-PROC\banc_ctrl.js' '10.1-7'
```
Attendu : `CONFORME` (inactif, aucune campagne ouverte, échéance nulle, cible au repos).
Arrêt : tout autre résultat. Rien n'est ouvert ; prévenez ZEUS.

### Intervention 3 (10.2-1) : le banc chargé
Finalité : vérifier que le contenu chargé dans l'emplacement est exactement le banc qualifié.
```powershell
& 'C:\NILS\outils-externes\node-v22.22.3\node.exe' 'C:\NILS\nils-engine\preparation\GRAPHRAG\BANC-PROC\banc_ctrl.js' '10.2-1'
```
Attendu : `CONFORME` (inactif, nœuds, connexions et neuf réglages égaux).
Arrêt : ne laissez pas publier. Prévenez ZEUS ; le conducteur d'origine devra être rechargé (commande 7).

### Intervention 4 (10.2-2) : l'emplacement publié
Finalité : vérifier que la version publiée est celle relue, sans changement.
```powershell
& 'C:\NILS\outils-externes\node-v22.22.3\node.exe' 'C:\NILS\nils-engine\preparation\GRAPHRAG\BANC-PROC\banc_ctrl.js' '10.2-2'
```
Attendu : `CONFORME` (actif, version active égale à la version relue).
Arrêt : écrivez aussitôt à ZEUS, car **l'emplacement est publié** ; la dépublication doit être confirmée.

### Intervention 5 (10.2-3) : la fenêtre de l'appelant (urgente)
Finalité : vérifier, avant publication, que seuls les réglages de fenêtre prévus ont changé.
```powershell
& 'C:\NILS\outils-externes\node-v22.22.3\node.exe' 'C:\NILS\nils-engine\preparation\GRAPHRAG\BANC-PROC\banc_ctrl.js' '10.2-3'
```
Attendu : `CONFORME` (cible : emplacement ; seule campagne `CAMP-GRA-BANC-E01` ; une seule entrée ajoutée vers `ENV-QUALYS` ; échéance future de 30 minutes au plus). La ligne `minutes_restantes` indique le temps disponible.
Arrêt : écrivez aussitôt à ZEUS (emplacement publié, appelant à ne pas publier). Une échéance dépassée est un arrêt.

### Intervention 6 (10.5-2) : l'appelant refermé
Finalité : vérifier que l'appelant est inactif et revenu à l'état trouvé.
```powershell
& 'C:\NILS\outils-externes\node-v22.22.3\node.exe' 'C:\NILS\nils-engine\preparation\GRAPHRAG\BANC-PROC\banc_ctrl.js' '10.5-2'
```
Attendu : `CONFORME` (identique à l'état trouvé, campagne retirée, aucune échéance).
Arrêt : écrivez à ZEUS ; l'écart est signalé et l'appelant ne doit pas être publié. HÉPHAÏSTOS poursuit la fermeture (rechargement, suppression des fichiers). Vous pouvez demander une dernière vérification à l'écran que l'appelant est inactif. S'il ne peut pas supprimer les fichiers, il vous le demande.

### Intervention 7 (10.5-3) : l'emplacement rendu
Finalité : vérifier que le conducteur d'origine, avec son contrôle anti-recopie, est rechargé et inactif.
```powershell
& 'C:\NILS\outils-externes\node-v22.22.3\node.exe' 'C:\NILS\nils-engine\preparation\GRAPHRAG\BANC-PROC\banc_ctrl.js' '10.5-3'
```
Attendu : `CONFORME` (inactif, 53 nœuds sans différence, connexions et réglages égaux).
Arrêt : écrivez à ZEUS. L'emplacement ne doit être ni publié ni exécuté ; la levée de la protection ne peut pas être prononcée en l'état.

**Fin de fenêtre.** HÉPHAÏSTOS constate : tous les workflows du périmètre inactifs ; nombre d'exécutions de l'emplacement égal à N0 plus le nombre de cas lancés ; `C8…` dans le même état ; fichiers portant le chemin du webhook supprimés. L'emplacement conserve ses exécutions. QUALYS rend le verdict des cas. Une seconde fenêtre ne serait possible que pour des cas jamais lancés, si la première s'est fermée sans écart ; elle demanderait un nouveau dossier et un script adapté.

## 6. Après le banc, jusqu'à la clôture de GR-A (10/12)

| Étape | Qui | Remarque |
|---|---|---|
| Rechargement du conducteur d'origine | fait par la phase F et la commande 7 | |
| Verdict du banc, puis avis sur la levée de la protection (restriction D-376) | QUALYS, SECURITY | la levée **n'exige pas l'essai** ; elle n'est pas acquise |
| Essai de trois messages, si la protection est levée (visé le 08 ou 09/12 [H]) | HÉPHAÏSTOS, QUALYS ; vous lisez | nouvel avis, nouveau GO ; coût sous 0,40 à 0,50 USD avec les risques non couverts de `QUAL-GR-KA` §4 |
| Fermeture de l'essai | HÉPHAÏSTOS | |
| Si la protection n'est pas levée au 10/12 : dépublication de `C8…` par retour manuel | décision ZEUS, geste HÉPHAÏSTOS | les réglages antérieurs, plus ouverts, reviennent sur un workflow non publié ; la restriction **demeure** |

**Interventions supplémentaires pour l'essai.** Si la règle reste « Kris lance les comparaisons », comptez **environ 6 autres commandes** [H] : emplacement et appelant avant, emplacement publié, fenêtre de l'appelant, appelant refermé, emplacement après dépublication. Soit **environ 13 au total**. Ce nombre n'est pas arrêté : l'avis de l'essai n'est pas rendu, et la mesure faite après chaque tour pourrait aussi passer par un script [NV]. Votre phrase d'aujourd'hui ne couvre que le banc, et le script n'est pas prévu pour l'essai. Un outil de comparaison qualifié au dépôt pourrait réduire ces gestes ; il demande au moins un jour [H] et le passage du contrôle automatique n'est pas garanti.

## 7. Clore sans essai

| Voie | Vos interventions | Résultat |
|---|---|---|
| **Banc seul**, puis avis sur la protection, sans essai | les 7 commandes | verdict du banc ; levée possible si toutes ses conditions sont remplies |
| **Sans fenêtre** : ZEUS fait dépublier `C8…` et clôt GR-A | 0 commande ; une décision écrite (et la suppression de `ap_01_trouve.txt` si elle vous revient) | installation et publication constatées puis retirées ; banc non joué, protection non levée, essai non fait |

Dans la voie sans fenêtre, la restriction D-376 **ne s'éteint pas** : ni au 10/12, ni par la dépublication. Les conducteurs concernés restent bloqués sauf avis écrit de SECURITY, y compris pour la campagne S1. Les données du graphe restent installées ; leur retrait serait un autre geste de votre part. Après le 10/12, seuls les retours arrière restent permis sous GR-A.

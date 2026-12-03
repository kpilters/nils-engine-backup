# D-OUT-1 : contrat du lecteur d'exécutions du banc S1

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS, mission D-OUT-1-C. Document seul : aucun code, exécution, appel ni commit.
- **Autorité** (D-354, verbatim) : « J'autorise aussi le développement hors ligne du lecteur des exécutions ; son emploi attendra le GO de comparaison. »
- **Statut** : mandatable à DEVOS pour le développement hors ligne seulement. Aucun emploi réel, aucun GO.
- **Non accordé** : outil de fermeture des cibles ; modification d'un outil d'accès ou d'une politique existants ; clé ou droit nouveau.
- Sources : `SEC-HYB-PREP_avis` §5 (R-1 à R-8, S-3, S-4, W-3), `HYB-APPEL_contrat` v1.2 §11, `D-LEC_outils` §2.3, `QUAL-J_regles_R5` (R5-2, R5-3), `QUAL-X3` §7.
- Marques : [V] lu sur pièce ; [D] déclaré ; [I] inconnu ou inféré ; [H] proposition.

## 1. Objet et limites

Un script neuf qui lit les exécutions du banc S1, et celles du candidat S1 et d'« Appels » rattachées à ses tours, pour : le recoupement de fin de fenêtre (§11.1, L-10) ; les jetons d'où se tire le coût (L-7) ; la classe d'erreur (L-8, S-4) ; la présence d'une requête au modèle de rédaction (W-3) ; les états EOS et les passages (S-3, condition (c)) ; les exécutions en cours (retour arrière).

**Hors périmètre** : toute écriture distante ; lecture d'une définition de workflow (la relecture B-8 reste à Kris) ; relecture ou fermeture des cibles ; calcul du coût en USD (lanceur, avec le tarif) ; décision d'arrêt, de reprise ou `qualifierEchec` ; lanceur ; L-11 en campagne (il reste au lanceur, R5-2) ; purge.

## 2. Fichiers et réutilisation

Tous neufs, sous `C:\NILS\nils-engine\preparation\HYBRIDE\LECTEUR\`. PowerShell 5.1.

| Fichier | Rôle |
|---|---|
| `lire_executions_s1.ps1` | point d'entrée |
| `lire_executions_s1_commun.ps1` | requêtes, extraction en liste blanche, recoupement |
| `profil_s1.json` | noms de nœuds, chemins de champs, listes fermées de codes, motifs de classement ; aucun identifiant, hôte ni secret ; UTF-8 lu explicitement |
| `tests\tests_lecteur.ps1`, `tests\simulateur_transport.ps1`, `tests\jeux\` | épreuves sur données inventées |
| `LISEZMOI_LECTEUR.md` | notice, formes d'entrée et de sortie, empreintes, résultats |

Rien d'autre n'est créé ni modifié ; `outils\` reste intact.

**Réutilisation** : chargement par « dot-sourcing » de `outils\n8n_acces_commun.ps1`, qui ne déclare à l'import que des fonctions et des constantes [V en-tête et parties lues ; DEVOS le confirme sur le fichier entier, sinon arrêt]. Le lecteur épingle l'empreinte de ce fichier et refuse de démarrer si elle diffère.

- Admis : lecteurs typés (`Get-N8nBrut`, `Get-N8nChaine`, `Test-N8nType`, etc.), `Resolve-N8nRacine`, `Read-N8nCle`, `Read-N8nUrlBase`, `Invoke-N8nTransportReel` (méthode `GET` seulement), `Test-N8nSousDossier`, `Get-N8nSha256`.
- Interdits : `Invoke-N8nAcces`, `Invoke-N8nOperation`, `Send-N8n` (table sans pagination [V]) ; toute modification en mémoire de `TableApi` ou d'une autre variable du module ; `Read-N8nPolitique` (la politique n'est pas lue) ; les lectures sur `main`.

## 3. Entrées

| Paramètre | Règle |
|---|---|
| `-Agent` | `HEPHAISTOS` ou `QUALYS`, obligatoire, déclaratif et journalisé |
| `-Operation` | liste fermée : `fenetre`, `tour` |
| `-Liste`, `-ListeSha256` | fichier hors dépôt ; empreinte différente : refus sans requête |
| `-Envois` | fichier hors dépôt des envois inscrits |
| `-Fenetre` | nom d'une fenêtre de la liste ; ou `toutes` (opération `fenetre`) |
| `-Rang` | rang d'un envoi (opération `tour`) |
| `-DossierSortie` | hors dépôt et hors dossier restreint ; sinon refus |
| `-ReferenceGo` | obligatoire hors test, égale à `go_ref` de la liste |
| `-ModeTest`, `-RacineTest`, `-SimulateurTest` | comme `n8n_acces` : racine fictive hors dépôt, clé `CLE-FICTIVE-…`, transport simulé, aucun réseau |

- **Liste** (entrée fermée) : `{ go_ref, campagne, version_banc, workflows: { banc, candidat, appels }, borne_basse, marge_s, fenetres: [ { nom, debut, fin } ] }`. `borne_basse` est la date d'import du banc ; `marge_s` va de 0 à 300 ; dates UTC.
- **Envois** (entrée fermée) : `{ campagne, envois: [ { rang, fenetre, id, passe, emis_a, nature } ] }`, `nature` parmi `constat`, `refus_provoque`, `campagne`. Le lanceur (D-LAN) produit cette forme ; il n'est pas écrit.
- Clé et URL : hors test, au chemin constant du module existant, lues par le processus seul. Aucun paramètre ne les désigne. DEVOS et QUALYS n'exécutent jamais le mode réel.
- Hors test, `-ReferenceGo` est un garde-fou déclaratif, non une barrière : l'interdiction d'emploi avant GO est une règle de mandat.

## 4. Requêtes (table fermée, `GET` seulement)

| Requête | Cible |
|---|---|
| `/executions?workflowId={w}&limit=250&includeData=false[&cursor={c}]` | banc ; candidat (comptage et rattachement) |
| la même avec `&status=running`, puis `&status=waiting` | banc, candidat |
| `/executions/{e}?includeData=true` | exécution du banc ; exécution du candidat ou d'« Appels » **rattachée** |

- `{w}` vient de la liste ; `{e}` : chiffres, 20 au plus ; `{c}` : motif strict. Valeur non conforme : refus sans requête.
- « Appels » n'est jamais listé. Aucune définition de workflow n'est demandée.
- Pagination jusqu'à absence de curseur, sans supposer l'ordre. Plus de 20 pages, curseur répété ou doublon d'identifiant : `troncature`, jamais un succès.
- `workflowId` de chaque élément égal à la cible demandée ; sinon refus, rien restitué de l'élément.
- Aucune redirection. Aucune relance sur erreur ou refus. Seule attente admise : opération `tour`, exécution encore en cours, trois lectures au plus à 5 s.

**Rattachement.** Banc vers candidat, puis candidat vers « Appels » : par la référence de sous-exécution portée par le nœud appelant listé au profil [I : présence sur l'instance]. Repli temporel, pour le candidat seul : une et une seule exécution du candidat comprise dans l'intervalle de l'exécution du banc, et réciproquement ; marqué `rattachement: temporel` (choix C-2). Sinon `non_rattachee`, sans lecture de détail.

## 5. Sortie : liste blanche

La sortie est **construite champ par champ**. Chaque valeur est un nombre, un booléen, une date au format strict, une valeur d'une liste fermée, ou une chaîne égale à une valeur déjà fournie en entrée. Aucune chaîne lue dans une exécution n'est recopiée librement. Valeur inattendue : `null` et code `forme_inattendue`, sans écho. Absence : `non_mesure` ou `non_etabli`, jamais 0, « non » ni faux par défaut.

| Bloc | Champs |
|---|---|
| en-tête | version du lecteur, opération, `go_ref`, bornes ; empreintes du lecteur, du module chargé, du profil, de la liste, des envois |
| comptes | pages ; exécutions du banc listées, dans la fenêtre, hors de toute fenêtre depuis `borne_basse`, en cours ; envois inscrits, appariés, sans exécution ; exécutions sans envoi ; exécutions du candidat dans la fenêtre, rattachées, non rattachées |
| verdicts | `complet`, `troncature`, `recoupement`, liste de codes de manque |
| toute exécution lue | identifiant, rôle, statut (liste fermée), mode (liste fermée), début, fin ; `erreur` présente, classe d'erreur, `garde_budget` présent ; rang du nœud en erreur dans le profil, ou `hors_profil` |
| banc | `rang` apparié ; `id` et `passe` seulement s'ils égalent un envoi, sinon `id_non_inscrit` ; campagne et version conformes (booléens) ; code de refus du banc (liste fermée) ; `candidat_appele` : `oui`, `non`, `non_etabli` |
| candidat | rattachement ; statut du tour (`ok`, `refus`, `echec`) ; `data_autorisee` (booléen) ; `modele_redaction_appele` : `oui`, `non`, `non_etabli` ; nombre d'appels au modèle ; par appel : jetons d'entrée, de sortie, de cache lu, de cache écrit, modèle attendu (booléen) |
| EOS | capacités `eos.*` planifiées et complément accepté (noms de la liste fermée du profil) ; éléments rendus `{ capacite, statut }`, statut parmi `ok`, `erreur`, `vide`, `refus`, `indisponible`, `autre` ; `appels_muet` ; nombre de passages dans les résultats EOS ; nombre de `passages_utilises` ; `delta_eos` (booléen) |
| « Appels » | statut, classe d'erreur, origine : `cible_fermee`, `refus_appelant`, `delai`, `autre` |

- **Classes d'erreur** (liste fermée) : `garde_budget`, `cible_fermee`, `refus_appelant`, `refus_fournisseur`, `authentification`, `delai`, `autre`, `aucune`. Le message sert au classement et n'est jamais restitué, même tronqué (C-3). Motif non reconnu ou plusieurs motifs : `autre`. Un message portant `GARDE_BUDGET` pose `garde_budget`.
- `modele_redaction_appele: non` exige : exécution rattachée, terminée, données de nœuds lisibles et complètes, aucun nœud de modèle du profil exécuté. Tout doute : `non_etabli`. Candidat non appelé et établi tel : `non`.
- Les chaînes `cible_fermee` et `non` sont des preuves au sens de S-4 et W-3 : leurs conditions s'éprouvent avec mutations.
- **Support** : un JSON écrit atomiquement dans `-DossierSortie`, empreinte affichée. L'écran ne montre que codes, comptes, verdicts et empreintes. Un journal d'une ligne par lancement (date, agent, opération, comptes, code). Verrou d'instance unique dans ce dossier.

## 6. Recoupement et opération `tour`

| `recoupement` | Condition |
|---|---|
| `sans_ecart` | lecture complète, aucune troncature, aucune exécution en cours du banc ni du candidat, bijection exécutions du banc et envois par `(id, passe)` et nature, aucune exécution du banc hors fenêtre depuis `borne_basse`, aucune exécution du candidat non rattachée |
| `egal_en_nombre` | mêmes conditions, nombres égaux, mais `id` ou `passe` non lisibles : appariement non établi, publié comme tel |
| `ecart` | nombres ou appariement différents, exécution hors fenêtre, exécution du candidat non rattachée dans une fenêtre |
| `non_etabli` | lecture incomplète, troncature, exécution en cours, forme illisible |

Les refus du banc et les constats sont des envois et comptent. Un refus d'authentification, s'il ne crée pas d'exécution [I], paraît comme envoi sans exécution : `ecart`.

`tour` : l'exécution du banc de l'envoi `-Rang`, par `(id, passe)` ; à défaut, l'unique exécution débutée entre cet envoi et le suivant, à `marge_s` près, marquée comme telle. Zéro ou plusieurs : `non_etabli`. Même blocs de sortie.

## 7. Protections (SECURITY §5.1)

| Exigence | Traduction vérifiable |
|---|---|
| R-1 liste blanche | construction positive (§5) ; aucune copie d'objet dont on retire des champs |
| R-2 webhook | aucun accès aux données du nœud webhook ; aucun parcours générique de tous les nœuds qui lise des valeurs ; aucun objet d'exécution recopié ou sérialisé |
| R-3 rien de brut | ni disque, ni cache, ni journal ; aucun mode verbeux, de débogage ou d'export ; `GET` seuls ; `Set-PSDebug -Off` et valeurs par défaut de session vidées |
| R-4 erreurs | codes fixes ; jamais le message d'exception, le corps, l'objet d'erreur ni la requête, y compris ceux de l'analyse JSON, qui peuvent citer l'entrée [I] ; flux d'erreur compris |
| R-5 champs | §4 à §6 ; exécutions du candidat et d'« Appels » seulement rattachées ; aucun texte |
| R-6 témoin | §9 |
| R-7 | `n8n_acces` `execution` non appelé ; la notice interdit son emploi sur le banc et les exécutions liées |
| R-8 clé | aucune clé neuve, aucune portée élargie (voir C-4) |

« Reçu mais jamais restitué » : l'instance peut envoyer les en-têtes au processus [I] ; SECURITY l'admet sous ces conditions. Ce n'est pas une barrière technique. Garde ultime : si la sortie à écrire contient la clé ou l'URL de base, rien n'est écrit, code `fuite_detectee`.

## 8. Erreurs et codes de sortie

| Code | Sens | Cas |
|---|---|---|
| 0 | lecture complète ; `fenetre` : `sans_ecart` ou `egal_en_nombre` | |
| 3 | lecture faite, résultat défavorable ou incomplet | `ecart`, `non_etabli`, troncature, en cours, non rattachée, forme inattendue sur un champ demandé |
| 2 | refus de politique, sans requête quand il est connu avant | paramètre, chemin, empreinte, liste ou envois invalides (clé inconnue, doublon, campagne différente), fenêtre inconnue, mode réel sans `go_ref` égal, verrou pris |
| 1 | erreur technique | 401, 403 (arrêt immédiat, signalé comme refus d'instance), autre statut, redirection, connexion, JSON invalide ou trop grand, `data` en format texte, écriture impossible |

Après une erreur 1, aucune sortie partielle n'est présentée comme un résultat. Une exécution illisible isolée : élément `non_lisible`, `complet: false`, code 3.

## 9. Acceptation, hors ligne

Données et identifiants inventés ; aucun cas QUAL-J, aucun attendu ; clé, URL et racine fictives.

| Id | Critère vérifiable |
|---|---|
| LX-1 | seuls les fichiers du §2 sont créés ; `outils\` identique, empreintes avant et après |
| LX-2 | aucune connexion réseau ni lecture de `C:\NILS\restreint\` pendant les épreuves ; toutes les requêtes passent par le simulateur, qui échoue sur tout autre chose que la table du §4 |
| LX-3 | **témoin** : un secret fictif unique placé dans les en-têtes, le corps et le chemin du webhook, un objet d'erreur, un message de nœud, un nœud hors profil, un nom de nœud, un champ non listé d'un nœud listé, chaque champ listé de type chaîne, un curseur, un corps 401 et 500, un JSON invalide, des clés ne différant que par la casse, une exception du transport. Recherché, brut et échappé, dans les deux flux, la sortie, le journal et tout fichier de la racine de test : **zéro occurrence** |
| LX-4 | pagination : 0, 1, 250, 251 et 600 exécutions en pages désordonnées ; au moins 130 envois et constats appariés ; troncature, curseur répété et doublon détectés |
| LX-5 | recoupement : chaque ligne du §6 produite ; une exécution en trop, un envoi en trop, une exécution hors fenêtre, une en cours, aux bornes de `marge_s` |
| LX-6 | jetons présents, absents, partiels, non numériques, deux appels (complément) : jamais 0 par défaut |
| LX-7 | refus provoqué : `non` seulement dans le cas du §5 ; données absentes, exécution en cours, non rattachée ou nœud illisible : `non_etabli` |
| LX-8 | formes F0 à F7 de `QUAL-X3` sur jeux inventés : états, `appels_muet`, passages, `delta_eos`, origine de l'erreur ; origine ambiguë : `autre` |
| LX-9 | chaque cas du §8 produit son code ; aucune requête après un refus ou une erreur |
| LX-10 | module chargé à une empreinte différente : refus ; `TableApi` inchangée après exécution |
| LX-11 | notice à jour : commandes, formes, codes, empreintes, résultats, limites, « emploi après GO seulement » |

**QUALYS** : épreuves et témoin propres, mutations au moins sur : filtre des valeurs retiré ; message d'erreur restitué ; accès au nœud webhook introduit ; pagination arrêtée à la première page ; `non` par défaut ; jetons absents rendus 0 ; contrôle de `workflowId` retiré ; méthode autre que `GET`. Toute mutation non détectée est rapportée. **SECURITY** : contrôle du code après qualification, puis empreinte gelée. Tout changement ultérieur redonne qualification et contrôle.

## 10. À constater sous GO [I]

Rien de ceci n'est établi par les épreuves hors ligne.

1. La clé employée lit les exécutions du banc, du candidat et d'« Appels ».
2. Forme réelle : `data` en objet, noms et chemins des nœuds, types de `workflowId` et des identifiants, taille admise par l'analyse.
3. Limite 250, curseur, filtres de statut ; présence des exécutions en cours dans les listes.
4. Référence de sous-exécution ; exécutions du candidat et d'« Appels » enregistrées (réglages).
5. Jetons présents là où le profil les cherche ; trace d'un appel au modèle.
6. Forme d'une cible fermée et d'un refus d'appelant ; reconnaissance par les motifs.
7. Création ou non d'une exécution sur refus d'authentification.

La première forme réelle ne sera vue qu'à la fenêtre de constat, sans vidage brut permis. Les codes de manque doivent donc nommer l'élément du profil absent (par son rang). Un écart de forme demande une correction, une requalification et un nouveau contrôle : **risque sur le 11/12**, sans contournement par `n8n_acces` `execution`.

## 11. Choix ouverts et écarts

Les recommandations sont appliquées au développement ; leur confirmation est due avant le gel de l'empreinte.

| Id | Point | Recommandation | Autorité | État |
|---|---|---|---|---|
| C-1 | périmètre par liste d'identifiants gelée, sans contrôle du préfixe et du tag (aucune définition lue) | liste contrôlée par SECURITY avec celle de A-2 | SECURITY | ouvert |
| C-2 | repli de rattachement temporel pour le candidat | admettre, marqué | SECURITY, QUALYS | ouvert |
| C-3 | message d'erreur réduit à une classe ; L-8 parle d'une « lecture du message » | classe seule ; `autre` interdit `qualifierEchec` | SECURITY, QUALYS | ouvert |
| C-4 | R-8 parle d'une « clé d'API de lecture existante » ; `n8n_acces` n'a qu'un fichier de clé, employé aussi pour écrire [V] ; l'existence d'une clé de seule lecture est [I] (script de lecture d'« Appels » non lu) | employer le fichier de `n8n_acces`, `GET` seuls tenus par le code, et le dire au GO. Toute autre clé : décision de Kris, avant le développement du chemin correspondant | SECURITY ; Kris au GO | **ouvert** |
| C-5 | exécutant du lecteur | celui du lanceur (AP-9) ; QUALYS en lecture | Kris au GO | ouvert |

Écart d'effort : `D-LEC` chiffrait 0,5 pour DEVOS ; le rattachement et l'opération `tour` portent l'estimation à 0,5 à 0,75.

## 12. Mandat et effort [E, jours-agent]

**DEVOS**, local, hors ligne, 0 USD. Écrit seulement sous `LECTEUR\`. Lit : ce contrat et ses sources ; `outils\n8n_acces.ps1` et `n8n_acces_commun.ps1` ; sous `C:\NILS\nils-engine\.worktrees\v2-releve`, en lecture seule, `engine\conducteur\V04_2R_S1\candidat\workflow_conducteur_v0_4_2r_cand.json` et, dans `preparation\HYBRIDE\banc_s1\`, le gabarit, `src\garde_banc_s1.js`, `src\operateur_banc_s1.js` et la notice. Aucune configuration locale, politique réelle, clé ni cas QUAL-J. Le profil cite les empreintes des sources dont il tire ses noms. Un nœud ou un champ nécessaire introuvable dans ces sources : signalé, non inventé. La forme interne d'« Appels » n'est pas lue ici [I] : ses motifs restent à `autre` tant qu'aucune source autorisée ne les établit.

| Lot | Qui | Effort | Visé [H] |
|---|---|---|---|
| développement et épreuves | DEVOS | 0,5 à 0,75 | 08/12 |
| qualification et mutations | QUALYS | 0,25 à 0,5 | 09/12 |
| contrôle du code, C-1 à C-4 | SECURITY | 0,25 | 10/12 |

**Arrêts** : refus d'outil ; besoin de modifier `outils\`, une politique, le banc ou le candidat ; besoin d'une clé ou d'un droit ; secret ou donnée réelle rencontrés. Contestation : ZEUS saisit ATHÉNA.

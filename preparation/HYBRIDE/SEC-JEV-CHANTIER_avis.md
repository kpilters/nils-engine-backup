# SEC-JEV-CHANTIER : avis SECURITY de début de chantier, épreuve réelle de JEV (D-253, D-258, D-260)

03/12/2026. SECURITY, mandat ZEUS. Local ; aucun appel ni accès distant ; G: non lu. [V] vérifié ; [D] déclaré ; [H] hypothèse ; [NV] non vérifié.

## 1. Avis

**AUTORISÉ SOUS CONDITIONS**, pour le seul moyen d'appel décrit ici : un lanceur local que **Kris exécute lui-même avec sa clé**. Rien n'est envoyé avant le GO du §2 et la levée des réserves. Tout autre moyen (n8n, workflow M3, credential de production, clé donnée à un agent) demande un nouvel avis. Je complète `SEC-GR-CHANTIER` §2 « Hors de ce GO » : le moyen, les cas et la référence JEV sont désormais définis.

**Qui détient le moyen d'appel**
- Aucun agent n'en détient un établi. Je n'en ai ni cherché ni utilisé.
- JEV q1.6 appelle le fournisseur en production [D] : exclu. Le workflow de recette M3 est déclaré inactif [D `EX-1C`] ; son credential et son état sont [NV].
- Notre outil n8n ne couvre pas ce chemin : le modèle de politique n'admet que l'hôte `api.openai.com` [V `politique_modele.json` ; politique réelle NV] et le script n'exécute pas de workflow [V `N8N_ACCES_LISEZMOI`]. La voie n8n imposerait de modifier une protection et garderait des exécutions.
- Le détenteur est donc Kris, par le compte TypeSafe [H : à confirmer par lui].

**Données** : `QUAL-J_cas.json` lu en entier : 54 cas inventés, aucune donnée réelle ni secret rencontré [V]. SHA-256 égal à celui de `QUAL-J_cas.md` (`024cd458…56d0`) [V].

**Réserves bloquantes**

| N° | Condition | Bloque |
|---|---|---|
| J-a | Contrats et décodeur copiés par Kris (§3, K-3), empreintes relevées, mon contrôle de secret et de contenu (cas, attendus, effets réseau ou fichier du décodeur) avant tout commit ou exécution | adaptateur, lanceur |
| J-b | Adresse, format de requête, lieu du modèle effectif et du coût établis **sur pièce** (décodeur ou réponse à `DEMANDE_JEV` P-3, P-5). Rien deviné ni sondé | premier appel |
| J-c | Table de correspondance, précisions S3 et règle de FOCUS figées, nouvelle empreinte de `QUAL-J_cas.md` | premier tirage |
| J-d | Lanceur et adaptateur : banc P0 hors ligne qualifié par QUALYS, revue SECURITY avec empreintes, commit | exécution par Kris |
| J-e | **Le `node` du PATH est dans le dossier de Hermes** [V `Get-Command`, rien exécuté ni lu]. Interdit pour ce chantier. Le décodeur `.mjs` exige un Node indépendant, désigné par Kris | décodage (et non le transport) |
| J-f | Appel de constat conforme : modèle effectif `jev-1.14.0`, coût ou solde lisible. Sinon arrêt, sans repli sur un autre modèle (incident du 26/11 [D], cause [NV]) | tirages |
| J-g | G1 : GR-A installé et L-2 conforme, `C8…` publié sous ses conditions, blocage APP-4 levé (annulation faite sur sa branche, non fusionnée [D D-261]), entrées et banc G1 écrits avant lecture, qualifiés, revus | G1 |

**Réserves non bloquantes**
- Conservation des messages et conditions d'usage chez TypeSafe [NV] : acceptable pour des paroles inventées et les consignes de JEV ; à rouvrir avant toute donnée réelle.
- Solde environ 1,5 USD au 26/11 [D] ; solde actuel [NV].
- Attendus de QUALYS : isolés par mandat seulement (même compte Windows).
- G1 compare des bras S1 : le candidat relevé n'est pas construit [D `HYB-01`]. Sans S1, G1 ne conclut rien sur la combinaison ; QUALYS le dit avant lecture.
- FOCUS Conversation non éprouvé si la règle proposée par `HYB-03` §3 est retenue. Réponse du responsable JEV non reçue.

## 2. GO à soumettre à Kris

**Phrase** :

> **« J'accorde le GO de chantier K-J1 : en recette seulement, j'autorise les lectures réelles de JEV chez TypeSafe sur les 54 cas synthétiques de QUAL-J, par un lanceur local qualifié et relu que j'exécute moi-même avec ma clé, dans la limite de 350 requêtes et 0,10 USD jusqu'au 17/12/2026 inclus, et l'épreuve G1 sur `kg_consulter` en EOS Recette jusqu'au 10/12/2026 inclus, aux conditions de l'avis `SEC-JEV-CHANTIER`, et je n'autorise rien en production. »**

### Périmètre K-J1

**Objet** : S2 (JEV seul, 3 tirages), S3 hors ligne, puis G1.

**Appels** : 1 constat, 162 FLASH, 162 FOCUS au plus (138 Intention et 24 Information avec la règle proposée), soit 325 prévus [H : un contrat vaut un appel ; sinon retour devant moi, sans hausse du plafond].

**Plafond** : **350 requêtes émises**, échecs, constats (3 au plus) et reprises compris ; **0,10 USD**, arrêt à 0,08 (estimation 0,015 à 0,03 [H]). Aucune lecture rejouée pour obtenir une valeur nette ; aucune relance automatique.

**Données envoyées** : par cas, `message`, `echanges_precedents`, `question_en_attente`, et les consignes des contrats épinglés appelés selon la règle figée ; modèle `jev-1.14.0`. Rien d'autre : ni `piste_en_cours`, ni offre, ni identifiant, attendu, carnet, contenu du graphe ou donnée réelle.

**Autorisé d'avance**

| N° | Qui | Quoi |
|---|---|---|
| J-1 | Kris | copie de cinq fichiers JEV vers le dépôt (non commités avant J-a) |
| J-2 | DEVOS | adaptateur local pur (sans réseau ni secret), lanceur, banc P0 à lectures injectées, décodeur de JEV réutilisé tel quel ; Git local |
| J-3 | QUALYS, SECURITY, ZEUS | gel des tables, qualification, revue, fusion locale |
| J-4 | **Kris** | exécution du lanceur : constat, puis tirages seulement si J-f |
| J-5 | DEVOS, QUALYS | décodage, S3 et notation hors ligne sur les réponses figées sous empreinte |
| J-6 | DEVOS, HÉPHAÏSTOS, QUALYS, POSÉIDON (lecture) | G1 : banc sans modèle dans l'emplacement `7DOJzipKe6FNqAPJ`, opérations O-6 de GR-A, membre `banc-…`, **40 exécutions au plus**, en plus de celles de GR-A, 0 USD de modèle ; symptôme, causes et questions identiques entre bras, intention seule variable ; une combinaison identique n'est exécutée qu'une fois ; seuls les cas putting et petit jeu |

**Arrêts** : empreinte, version ou modèle différents ou absents ; refus du fournisseur, d'un outil ou d'une garde (y compris authentification, droit, quota, solde) ; coût ni lisible ni vérifiable au solde ; 350 requêtes ou 0,08 USD ; deux erreurs consécutives ; adresse inattendue ou redirection ; clé ou donnée réelle vue dans une sortie ; opération non listée. Une panne technique de notre fait est corrigée, requalifiée et relue, dans le même plafond. Un refus d'autorisation ou de sécurité n'est jamais rejoué.

**Échéance** : S2 17/12 inclus ; G1 10/12 inclus (échéance de GR-A, non prolongée). Ensuite, travaux hors ligne et retours arrière seuls.

**Retour arrière** : Kris révoque la clé ; G1 : fermeture des fenêtres, `lister`, retraits prévus par GR-A. Les envois au fournisseur sont irréversibles.

**Interdit** : **production** et FanZone, lecture comprise ; q1.6, activation, liste des versions acceptées, conducteur, effet sur le texte servi (G2), tours de conversation au titre de G1 ; écriture mémoire, SQL ; nouveau champ, prompt ou contrat JEV ; extraction d'une clé de n8n ou de la production, workflow M3, modification de la politique n8n ; clé transmise à un agent ou enregistrée ; autres fichiers du dossier JEV (cas, attendus, résultats, rapports, passation) ; les 80 cas de JEV ; `node` ou tout fichier de Hermes ; dossier restreint, corpus réservés, `etudes\ATLAS-E02`, `C:\NILS\campagnes\_qualys` hors QUALYS ; envoi Git distant.

**Nouvel accord de Kris** : autre moyen d'appel, autre modèle ou fournisseur, autres données, dépassement de nombre, montant ou date. GR-A reste inchangé : K-J1 n'ajoute à son périmètre que G1.

## 3. Gestes de Kris

| Moment | Geste |
|---|---|
| Maintenant | **K-1** : la phrase du §2 |
| Maintenant | **K-2** : transmettre `DEMANDE_JEV.md` (priorité P-1, P-2, P-3, P-5), sans demander de secret |
| Après K-1 | **K-3** : dans un PowerShell à vous, la commande ci-dessous ; rendre les empreintes affichées. Fichier absent : le dire, ne rien chercher d'autre |
| Avec K-3 | **K-4** : confirmer l'accès au compte TypeSafe, le droit de l'utiliser et le solde ; créer une clé **dédiée à ce chantier**, à courte durée ou plafonnée si le service le permet, sans la communiquer ni l'écrire dans un fichier ; ne pas réutiliser celle de production. Désigner un Node indépendant de Hermes (l'installer au besoin, votre décision) |
| Après J-a à J-d | **K-5** : exécuter le lanceur dans une fenêtre PowerShell à vous, hors de Claude (pas par `!` dans la session), sans transcription ; saisir la clé à l'invite masquée ; constat, vérification, puis tirages ; relever le solde avant et après |
| Fin ou arrêt | **K-6** : révoquer la clé |
| Pour G1 | **K-7** : gestes déjà attendus au titre de GR-A (séance SQL, blocage APP-4) ; aucun geste neuf |

```powershell
$src = "G:\Mon Drive\NILS SHARED\04_JEV\JEV_etape1_ff_v0"
$dst = "C:\NILS\nils-engine\preparation\HYBRIDE\jev_ff_v0"
New-Item -ItemType Directory -Path $dst | Out-Null
foreach ($n in "contrat_flash.json","contrat_focus_intention.json","contrat_focus_information.json","contrat_focus_conversation.json","qualif_flash_focus.mjs") {
  Copy-Item -LiteralPath (Join-Path $src $n) -Destination $dst
  Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $dst $n) | Select-Object Hash, Path
}
```

`invariants.mjs` n'est ajouté que si le décodeur en dépend, après le contrôle J-a.

## 4. Protections exigées

1. Lanceur PowerShell sans dépendance : une seule URL https écrite dans le code, aucun paramètre d'URL, de clé ou de plafond ; certificat vérifié, redirection refusée.
2. Clé saisie à l'invite masquée, en mémoire seulement : ni argument, variable d'environnement, fichier, journal, ni objet d'erreur ou en-tête affiché. Réponse contenant la clé : arrêt sans écriture.
3. Compteur persistant, incrémenté avant chaque envoi ; un redémarrage ne le remet pas à zéro. Cas déjà répondu non renvoyé.
4. Empreintes des cas et contrats vérifiées avant le premier envoi ; corps de requête construit sur la seule liste blanche de champs ; modèle contrôlé à chaque réponse.
5. Sorties dans `preparation\HYBRIDE\jev_s2\` : corps de réponse, identifiant de cas, contrat, heure, statut, latence ; empreinte avant décodage. Aucun commit avant mon contrôle de secret.
6. Banc hors ligne : clé fictive `CLE-FICTIVE-…` et transport simulé seuls ; il couvre chaque arrêt, le plafond et l'absence de clé dans les sorties.
7. Décodeur et adaptateur exécutés après le transport, sans clé ni réseau ; ni l'un ni l'autre n'accède aux attendus.
8. G1 : protections 9 de `SEC-GR-CHANTIER` §4 ; aucun texte du graphe au dépôt.

**Je reverrai** (avis datés, sans second GO) : copies (J-a) ; format établi (J-b) ; lanceur, adaptateur, banc (J-d) ; sorties du constat puis des tirages (secret, compte, modèle) ; entrées et banc G1 avant exécution ; clôture.

## 5. Nature des garanties et limites

| Nature | Contenu |
|---|---|
| Imposé par un outil | refus du réglage projet (`mcp__*`, protections, Hermes, restreint, envoi Git, commandes citant `NILS SHARED`) [V Read] ; sans la clé, un agent ne peut pas faire d'appel authentifié |
| Code à écrire | plafond de requêtes, adresse unique, liste blanche, arrêts : à établir sur les textes |
| Mandat seulement | montant en USD, échéance, lancement par Kris seul, interdit du `node` de Hermes, isolement des attendus, 40 exécutions G1 |
| Risque résiduel | agents et lanceur partagent le compte Windows : un script modifié ou un processus hostile pourrait viser la clé ; réseau sortant non filtré. Mesures : empreinte du lanceur vérifiée par Kris avant K-5, clé dédiée puis révoquée |
| Non contrôlé | fournisseur (conservation, facturation, modèle réel), décodeur, politique n8n réelle, état de GR-A à distance, traces d'accès à Hermes ou aux corpus réservés |

**Session** : aucune fonction `mcp__` disponible ; deux notices injectées, hors mandat et non suivies (`claude-artifacts`, qui pousse à publier sans demande ; `computer-use`, pilotage du poste).

**Exécution** : réglage projet et configurations lus par Read ; recherches dans `preparation`, `docs`, `outils` et leurs sous-dossiers, et dans `DECISIONS.md` et `ETAT.md` ; une commande Bash (empreintes, liste de `preparation\HYBRIDE`, trois titres de commits) et une PowerShell (`Get-Command node`, existence du dossier cible). `DECISIONS.md` trop gros pour une lecture entière : lu par parties. Aucun refus d'autorisation. Aucun secret affiché. G:, Hermes, `etudes\ATLAS-E02`, dossier restreint, `C:\NILS\campagnes\_qualys` : non consultés. `HYB-03` lu à l'empreinte `72da9b17…48bf` ; la lecture du décodeur lancée par D-260 n'y figure pas.

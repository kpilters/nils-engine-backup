# RAPPORT APP-2 : appelant de campagne et outillage pour jouer v0.4.2 en recette (absorbe OUT-3)

Mandant ZEUS, GO 3, 30/11/2026, responsable DEVOS. Branche `eng/app-2` (depuis `main` `876a244`). Livraison pour qualification de QUALYS et revue de SECURITY (RB-22.4, conditions de SEC-NE-19). **Non qualifié, non fusionné.**

## En tete : noeuds de l'appelant modifies (re-import necessaire)

Le JSON de l'appelant a change (sha256 `9bf8de1cf97aee46abb01367389724050e356466e501c42f93e62546fff0193f`). Empreintes de code regenerees (`EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt`, `codes_noeuds_campagne.json`) :

| Noeud | Etat | Nouvelle empreinte |
|---|---|---|
| Garde campagne | modifie (profil `eval`, RB-22.4) | `43f199becc4bddabc7da65864ecf234b5d92cacbb7b24f3cd4f91b53c180021b` |
| Preparer l'appel | modifie (seconde barriere RB-22.4) | `2de6f388e9294c562abf5e2bb04a1256c603283f53f3b1bc86e1d33fd834f71a` |
| Mesurer | modifie (reponse complete, `traces_chiffres_absentes`) | `361a6358cbf5cee1b1a8b0118ea3dbe310cfc75215e2f0c493f5b5e4ab0ce54a` |
| Parametres | modifie (`CAMP-QR-01` -> `ENV-QUALYS` ajoutee a la table livree ; Kris reporte ses valeurs) | `583dabd274390fe24bd312afdd977272897f8df73ec44fa2b567061170f9d035` |
| Entree du conducteur | inchange | `8ae2aa1140cc0eae41f058307a42709ab80fe6268c0420a856bc0355a91bb848` |

Noms de noeuds inchanges (dont « Conducteur visé (candidat v0.4.1) » : simple etiquette ; le renommer aurait modifie les liens a l'import). Scripts modifies : `outils/campagne.ps1`, `outils/campagne_commun.ps1`, `outils/dialoguer.ps1`.

## Point par point

**1. Compatibilite v0.4.2.** Aucune version n'est codee en dur : la campagne declare `candidat_attendu` (`version_v04_inattendue` sinon). Nouveau champ facultatif `drapeaux_version_attendue` (`nils.v04.drapeaux@4` pour v0.4.2) : la trace `traces.v04.drapeaux.version` doit le porter, sinon `drapeaux_inattendus`. Sans le champ, v0.4.1 reste verifiee comme avant. `CAMP-INT-01` et `CAMP-DIALOGUE-KRIS` restent declarees sur v0.4.1 ; `CAMP-EVAL-01` (regeneree) vise v0.4.2 ; `CAMP-QR-01` declarait deja v0.4.2 (non modifiee). Tests : v0.4.2 acceptee, v0.4.1 acceptee, croisements refuses, liste @3 refusee, liste `eval` sans `chiffres_v04` refusee.

**2. Profil `eval` et RB-22.4.** `eval` = `controle_contexte` + `selection_v04` + `chiffres_v04`, chaine banc. `CAMP-EVAL-01` : 3 passes `eval`. RB-22.4 par le code, deux barrieres : (a) « Garde campagne » refuse, pour tout profil qui allume `chiffres_v04`, toute cle `identite`, `compte`, `compte_test`, `data_autorisee`, `sceau`, `joueur_id`, `memoire_e1` (code `identite_interdite_profil_chiffres`, quelle que soit la valeur, compte synthetique compris : la regle realisee est « identite absente », plus stricte que « absente ou synthetique ») ; la liste fermee des champs continue de refuser l'identite pour les autres profils ; (b) « Preparer l'appel » ne construit pas l'appel du conducteur si une cle d'identite y figure ou si la chaine n'est pas `banc`. Le profil `eval` n'est pas joue par `dialoguer.ps1` (`-Profil eval` et `/profil eval` refuses). Tests : le test deduit du code de la garde la liste des profils qui allument `chiffres_v04` (seul `eval`) et prouve les refus pour chacun x 7 cles x 6 valeurs ; appels reels du faux webhook sans identite ; falsification de l'appel dans « Preparer ». Anomalie `traces_chiffres_absentes` (ENG-08 §4.3) ajoutee, non bloquante.

**3. Reponse non tronquee.** `historique_entree.reponse` garde la reponse complete (12 000 caracteres au plus ; au dela, anomalie `reponse_historique_tronquee`, jamais de coupe silencieuse). Le texte rendu etait deja complet ; la ligne de registre ne porte aucun texte. Teste a 1 500, 1 501, 3 001, 5 000, 12 000 et 13 000, et en appel reel (4 000 caracteres repris dans l'historique du tour suivant).

**4. OUT-3.**
- Reponse vide ou non-objet : classes `reponse_vide`, `reponse_non_objet`, `reponse_non_json`, `transport` ; fichier de tour avec `diagnostic` (classe, `longueur_corps`, `content_type`, extrait nettoye de 500 caracteres sans jeton ni URL) ; journal ; messages clairs de `dialoguer.ps1` (« REPONSE VIDE du webhook (http 200) ... renvoyer le message ») ; `campagne.ps1` compte l'erreur par classe. Une reponse vide compte dans les deux erreurs consecutives (decision 4 du DIAG, proposee par DEVOS, a confirmer par ZEUS). Un HTTP 403, un delai ou un serveur injoignable restent « transport ».
- `try/finally` dans les deux scripts : sortie anormale = synthese `interrompu`, verrous toujours liberes ; synthese `en_cours` reecrite a chaque tour (un arret force du processus laisse la synthese du dernier tour ; le verrou orphelin est repris).
- Latence par palier dans `synthese.json` (chaque type de tour) : `client_ms`, `appelant_ms`, `conducteur_ms`, `redaction_ms`, `reste_ms` (= client - redaction), plus `client_vers_appelant_ms`, `appelant_hors_conducteur_ms`, `conducteur_hors_redaction_ms`, `part_redaction_pct` ; un palier absent est ignore, jamais compte 0.
- N-A : `hote=` remplace par `url_empreinte=` (12 premiers caracteres hexadecimaux du SHA-256 de l'URL) ; message `transport` nettoye (jeton, URL, hote, chemin, toute URL). N-E : ligne 9 des deux scripts corrigee. T1 : `refuse()` exige de nouveau « REFUS » **et** « aucun jeton lu » au niveau unitaire.

**5. Fiche 05 (version 5).** 6.5 reecrite (rien a creer, plus de fichier d'hote), 9.6 et 12.3 pour n8n 2.x (constat par export de `settings.callerPolicy` / `callerIds`, aucune modification, rien a restaurer ; C11-1, C11-2, C12-1 a C12-4, regle si l'etape 11 echoue), etape 16 et recapitulatif alignes, `CAMP-QR-01` ajoutee a la table des enveloppes, **nouvelle etape 12 bis** (candidat v0.4.2 `d726e5fc...0863278`, `availableInMCP` false, conservation des executions, appelant `9bf8de1c...193f` reimporte avec le meme chemin de webhook, test (b) a cout nul, simulation EVAL-01).

## Tests

`node tests_hors_ligne_campagne.js` (Node `C:\NILS\outils-externes\node-v22.22.3\node.exe`, PowerShell 5.1, faux webhook sur 127.0.0.1) : **330 OK, 0 echec** = 283 existants (tous verts, dont T1 renforce) + 47 nouveaux (profil eval, RB-22.4, anomalie, reponse complete, empreintes, v0.4.2 / v0.4.1, CAMP-EVAL-01 jouee, coherence profils/campagnes, OUT-3 sur 7 formes de reponse + 403 + serveur injoignable, N-A, N-E, interruption par erreur, arret force, latence). Reproduction : `cd preparation\K2\campagnes` puis la commande ci-dessus (environ 1 min). Etat de depart verifie : 283/283 sur `main`.

## Ecarts, limites, non execute

- Libelle de test inchange (je ne modifie pas les attendus) : « CAMP-EVAL-01 : ... 3 passes demo_selection ... » ; sa condition ne verifie pas le nom du profil et passe ; le profil reel est verifie par un test neuf.
- Non execute : Ctrl+C reel (le bloc `finally` est prouve par une erreur du script ; l'arret force par un kill du processus), import n8n, webhook reel, LLM. Le comportement de n8n 2.x (`callerPolicy`) reste a constater par Kris.
- Inconnu [?] : le conducteur gele accepte-t-il, dans `historique[].reponse`, une chaine longue (la limite de la garde de l'appelant est de 300 000 caracteres par requete, 60 entrees) ; la borne de 12 000 est celle de DEVOS.
- Non fait (hors liste de la mission) : message de refus de verrou avec l'heure de debut (DIAG-DLG01, correction 3 de l'anomalie 2) ; un 200 vide cote serveur (branche de workflow sans reponse) reste a examiner par qui a acces a n8n.
- `DECISIONS.md` et des fichiers non suivis (dont `docs/reference/skills/`, `preparation/ENG-09/CONTRAT_V042R_v1_1.md`) sont modifies ou crees dans la copie de travail par un autre acteur : non indexes par DEVOS.
- Refus d'outil (D-079) : voir le message de remise.

# QUAL-D-OUT-1 : qualification du lecteur S1, mission D-OUT-Q2

QUALYS, 04/12/2026, mandat ZEUS. Local, hors ligne, 0 USD. Aucun passage, aucune épreuve, aucun fichier `cle_api.txt` créé, lu ni listé, aucun commit.

## Étape 1 (condition 5 de `SEC-LEC-REFUS_avis.md` §3) : NON CONFIRMÉE. Arrêt avant tout passage.

**Date** : 04/12/2026. **Moyen** : lecture seule de `outils\n8n_acces_commun.ps1` (`D86CA5B6…6F78`), de `lire_executions_s1.ps1` et de `lire_executions_s1_commun.ps1`.

**Ce que la lecture établit** :
- En mode test, la racine vient de `-RacineTest`, passée à `Resolve-N8nRacine` (module, lignes 300 à 312 ; lecteur commun, ligne 1411). Le paramètre est obligatoire. Le module calcule `[System.IO.Path]::GetFullPath`, puis refuse en E1 tout chemin sous `C:\NILS\restreint` ou sous le dépôt. La comparaison porte sur un préfixe de texte, sans tenir compte de la casse (`Test-N8nSousDossier`, lignes 225 à 230).
- Le chemin officiel `C:\NILS\restreint\n8n` est donc refusé, avec toute écriture que `GetFullPath` ramène à cette forme : casse, `/`, chemin relatif, `..`.
- Le lecteur n'ajoute pas d'autre garde sur la racine. `Assert-LecChemin` impose une forme `X:\` à la sortie, à la liste et aux envois, pas à `-RacineTest`.
- Si la racine est acceptée, `Read-N8nCle` lit le fichier de clé (ligne 1450). Le refus `cle_non_fictive` (ligne 1451) n'intervient qu'après cette lecture.

**Ce que la lecture ne permet pas de confirmer** : la garde compare du texte. Elle ne résout ni les liens ni les autres noms d'un même dossier. Par la seule lecture, rien n'empêche de désigner la racine réelle par :
- une jonction ou un lien symbolique placé hors du dossier restreint ;
- un lecteur `subst` ;
- un partage UNC (`\\localhost\C$\NILS\restreint\n8n`) ;
- un préfixe de périphérique (`\\?\`, `\\.\`), selon le traitement des chemins de .NET dans PowerShell 5.1, non établi par lecture ;
- un nom court 8.3, selon l'expansion de `GetFullPath`, non établie.

Dans ces cas, la clé réelle serait lue en mémoire avant le refus `cle_non_fictive`. La vérification par exécution est exclue : elle viserait précisément le fichier réel.

**Atténuation constatée, qui ne lève pas la condition** : la suite livrée construit chaque racine comme un sous-dossier neuf `run_<guid>\rN`, créé sous `-Temp`, avec un refus si `run_<guid>` existe déjà (lignes 26 à 32 et 195 à 201). Elle ne crée ni jonction, ni lien, ni `subst`. Le simulateur ne contient aucun de ces mots. La seule racine imposée vise le dépôt (ligne 476) et elle est refusée. Une racine `run_<guid>\rN` ne peut pas être `C:\NILS\restreint\n8n`, même si `-Temp` était lui-même un alias. C'est une propriété des programmes d'épreuve, pas du module, alors que la condition 5 porte sur le module.

**Conclusion** : la condition 5 demande que la racine réelle ne puisse pas être désignée en mode test. La lecture ne le démontre que pour la forme canonique. Selon l'avis (« Sinon, arrêt ») et ma règle (un doute est un refus motivé), j'arrête avant le premier passage.

## Étape 2 : non exécutée

Rien n'a été fait au-delà de l'étape 1 : aucun passage de `tests_lecteur.ps1`, aucun programme sous `tests\qualys\`, aucune mutation. Les jugements demandés n'ont pas été rendus : six choix de DEVOS, `modele_redaction_appele`, comparaison d'empreinte avec enregistrement activé (D-367), conduite de coût, limites S-4 et forme réelle. Une qualification incomplète ne vaut pas ACCEPTÉ.

**Verdict : NON QUALIFIÉ (arrêt sur la condition 5).** Ce n'est ni un refus du lecteur sur le fond, ni une acceptation.

## Empreintes (SHA-256), relevées au début et à la fin : toutes identiques à l'annonce et stables

| Fichier | Empreinte |
|---|---|
| `LECTEUR\lire_executions_s1.ps1` | `130E9804…E8FF6` |
| `LECTEUR\lire_executions_s1_commun.ps1` | `0E45BBFF…BEB7` |
| `LECTEUR\profil_s1.json` | `0A569E29…0179` |
| `LECTEUR\tests\tests_lecteur.ps1` | `69FAAA8C…8E15` |
| `LECTEUR\tests\simulateur_transport.ps1` | `66A82599…EC72` |
| `LECTEUR\tests\jeux\formes_x3.json` | `D3F4922B…373D` |
| `LECTEUR\LISEZMOI_LECTEUR.md` | `77865ED4…F96B` |
| `outils\n8n_acces_commun.ps1` | `D86CA5B6…6F78` |
| `outils\n8n_acces.ps1` | `EA5A8B9B…1714` |

Commande, une par fichier : `(Get-FileHash -Algorithm SHA256 -LiteralPath '<fichier>').Hash`.

Condition 1 vérifiée : le verbatim 2 de D-376 figure mot pour mot dans `DECISIONS.md`.

## Suites proposées (décision de SECURITY, puis de Kris)

1. SECURITY dit si la condition 5 peut être tenue par la garde textuelle du module plus une règle de construction des racines par les programmes d'épreuve : sous-dossier neuf à nom aléatoire, refus s'il préexiste, aucun alias créé. Cette règle est vérifiable par lecture de chaque programme avant son lancement. Si SECURITY l'admet, Kris décide.
2. À défaut, voie D de l'avis : Kris lance lui-même les programmes.
3. Le renforcement du module (résolution des liens, refus des préfixes UNC et de périphérique) toucherait `outils\` et l'empreinte épinglée. Il est hors de mon mandat ; je le signale seulement.

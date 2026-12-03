# SEC-LEC-C5 : condition 5 (racine de test du lecteur S1)

SECURITY, 04/12/2026, mandat ZEUS. Lecture et cet avis seulement : aucune épreuve, aucun passage, aucun appel, aucun commit, aucun réglage modifié ; aucun fichier de clé, d'URL, de configuration ou de politique réelle lu ou créé.

## Avis

- **BLOQUÉ en l'état** (veto maintenu, aucun outil ne l'impose) : tout passage de `tests_lecteur.ps1`, d'un programme sous `tests\qualys\` ou de tout lancement `-ModeTest`, tant que Kris n'a pas donné l'accord du §3 et que QUALYS n'a pas confirmé la condition 5 réécrite. La condition 5 fait partie de l'accord D-376 : ni ZEUS, ni QUALYS, ni moi ne la remplaçons seuls.
- **AUTORISÉ** dès maintenant : DEVOS écrit la garde et ses épreuves, sans rien exécuter (développement local).

## 1. Constat vérifié par lecture

- `Resolve-N8nRacine` (module, lignes 300 à 312) compare du texte après `GetFullPath` ; il refuse la forme textuelle du dossier restreint et du dépôt, rien d'autre.
- Le lecteur lit la clé (`lire_executions_s1_commun.ps1`, ligne 1450) avant le refus `cle_non_fictive` (ligne 1451). Par un alias, la clé réelle entrerait en mémoire. D'après le code lu, elle ne serait ni affichée ni transmise (code fixe, `Error` vidé, transport pas encore posé) : cela reste une lecture de secret.
- La suite construit ses racines sous un `run_<guid>` neuf, refusé s'il existe (lignes 26 à 32 et 195 à 201), n'y crée aucun lien, et le détruit en `finally` (lignes 949 à 956). La seule racine imposée vise le dépôt (ligne 476).

## 2. Voies

### (a) Contrôle textuel + règle de construction des racines

- La condition 5 **telle qu'écrite n'est pas remplie** et cette règle ne la remplira pas : elle porte sur ce que le mode test permet de désigner.
- La règle atteint l'objectif pour les seuls programmes relus : un sous-dossier neuf d'un `run_<guid>` neuf ne peut pas être la racine réelle, même si `-Temp` était un alias.
- Non couverts : un lancement `-ModeTest` hors de ces programmes, une erreur de relecture, l'usage du mode test après le gel. C'est une règle de mandat, sans barrière.

### (b) Garde dans le lecteur seul

Spécification minimale, dans `Invoke-LecLecture`, en `-ModeTest`, après la ligne 1411 et avant toute ouverture de fichier sous la racine ; `outils\` inchangé :

1. Texte brut de `-RacineTest` : forme `X:\` seulement, aucun autre `:`. Cela écarte UNC, `\\?\`, `\\.\`, chemins relatifs.
2. Liste d'admission : racine normalisée strictement sous `[Environment]::GetFolderPath('LocalApplicationData')` + `\Temp`, base normalisée de la même façon. Jamais tirée d'un paramètre ni de `TEMP`/`TMP`. Base vide : refus. Un lecteur `subst` ou réseau, sous une autre lettre, tombe ici sans détection particulière.
3. Aucun point de réanalyse sur chaque composant, de la racine du disque à la racine de test, puis sur les fichiers de clé et d'URL (attributs seulement). Dossier absent ou erreur de lecture des attributs : refus.
4. Refus en code 2, motif fixe, sans chemin dans le message.

**Suffit-elle ?** Oui pour le risque réaliste (erreur ou alias désigné par `-RacineTest`), toutes les formes relevées par QUALYS comprises (nom court 8.3 : hors base, il est refusé ; sous la base, il reste sous la base). **Ne couvre pas** :
- un lien physique (hardlink) vers le fichier réel placé sous le dossier temporaire : ce n'est pas un point de réanalyse ;
- un changement entre le contrôle et la lecture ;
- `-SimulateurTest`, script quelconque exécuté avant la garde, et tout programme qui ouvre le fichier sans passer par le lecteur ;
- un lecteur modifié ou muté ;
- `-Liste`, `-Envois`, `-DossierSortie`, au contrôle lui aussi textuel (`Assert-LecChemin`) ; en test, les programmes les placent dans leur propre racine ;
- `n8n_acces` et le module.

**Faut-il réécrire la condition 5 ?** Oui. Elle porte sur le module, qui ne change pas, et son « ne peut pas être désignée » absolu n'est démontrable pour aucune des voies.

### (c) Voie D : Kris lance lui-même

Aucun agent n'obtient l'effet, mais le code et le défaut sont les mêmes : lancé par Kris avec une mauvaise racine, il lirait aussi la clé. Charge à chaque passage et mutation ; QUALYS ne juge que sur sorties transmises. Repli seulement.

## 3. Recommandation unique : (b), avec la règle de construction de (a)

Motif : la qualification n'est pas faite, donc le lot coûte peu de reprise ; la garde refuse par défaut et vaut aussi hors des programmes d'épreuve ; la règle couvre ce que la garde ne voit pas.

Conditions **bloquantes** (les conditions 1 à 4 et 6 à 9 de `SEC-LEC-REFUS_avis.md` §3 demeurent) :
1. Accord de Kris reporté mot pour mot dans `DECISIONS.md`.
2. Lot DEVOS borné au lecteur et à ses épreuves ; module et profil inchangés ; nouvelles empreintes. Aucun passage, même de DEVOS, avant la condition 5.
3. **Condition 5 réécrite** : « Avant le premier passage, QUALYS confirme par lecture que le lecteur refuse en `-ModeTest`, avant toute ouverture de fichier sous la racine, les cas des points 1 à 4 du §2 (b) ; et que chaque programme d'épreuve, simulateur compris, construit ses racines comme sous-dossiers neufs d'un répertoire de passage à nom aléatoire, refusé s'il existe, sans lien ni alias vers l'extérieur de ce répertoire, et ne passe au lecteur aucun chemin tiré d'ailleurs, hormis les cas de refus textuel relus. Sinon, arrêt. »
4. Tout programme d'épreuve nouveau ou modifié est relu avant lancement ; pour ceux de QUALYS, la relecture est la sienne et son compte rendu le dit.
5. Épreuves de la garde sur cibles inventées seulement : UNC en `.invalid`, préfixe de périphérique et autre lettre sur chemins fictifs, dossier inexistant hors base, une jonction créée dans le répertoire de passage vers un autre dossier de ce même répertoire, retirée (sans récursion) avant la destruction. Jamais de cible visant le dossier restreint par alias, même pour prouver le refus. Aucun `subst`, partage ni hardlink créé.
6. La condition 6 s'étend à la garde : aucune mutation de celle-ci sans nouvel avis SECURITY.

**Qui vérifie** : QUALYS, indépendant de DEVOS (lecture puis épreuves) ; ZEUS reporte l'accord et les empreintes. SECURITY ne repasse que sur écart : garde différente de la spécification, autre périmètre, nouveau refus.

Réserves **non bloquantes** : si le dossier temporaire du compte contient un point de réanalyse, la garde refusera tout (non vérifié ; arrêt, pas d'assouplissement par un agent). Le comportement de `GetFullPath` sur les noms courts n'est pas établi par exécution ; en cas d'écart, la garde doit refuser. La notice signale les limites ci-dessus.

## 4. Accord à demander à Kris (complète D-376 et remplace sa condition 5)

> « Je complète D-376. DEVOS ajoute au lecteur S1 seul, sans modifier `outils\`, une garde qui refuse en mode test, avant toute lecture de clé, toute racine hors du dossier temporaire local de mon compte, en UNC ou préfixe de périphérique, ou passant par un point de réanalyse. La condition 5 est remplacée par celle de `SEC-LEC-C5_avis.md` §3, confirmée par QUALYS avant tout passage. J'autorise pour son épreuve une jonction entre deux dossiers du répertoire de passage, retirée avant sa destruction. J'accepte les limites du §2 (b), dont le lien physique et le contournement par un autre programme. Le reste de D-376 est inchangé ; tout nouveau refus arrête et me revient. »

Si Kris refuse : voie D.

## 5. Même constat pour `n8n_acces`

Oui, une suite est due : même `Resolve-N8nRacine` textuel, et la politique puis la clé sont lues (lignes 1575 et 1587) avant le refus de la ligne 1589, dont le commentaire envisage lui-même un lien vers la clé réelle.
À inscrire au backlog et à soumettre à Kris (touche `outils\` et une empreinte épinglée) ; D-376 et l'accord ci-dessus ne le couvrent pas ; non instruit davantage.

## Garanties et limites

- **Imposé par un outil** : rien de ce qui précède, hormis le refus du réglage sur ce nom pour les outils des agents (constat de l'avis précédent, réglage non relu ici). La garde, une fois écrite, serait un refus du programme, pas une isolation.
- **Règle de mandat** : le veto, les conditions, la construction des racines.
- **Risque résiduel** : même compte Windows ; les limites du §2 (b).
- **Lu** : les deux avis ; module, lignes 1 à 667 et recherche ciblée sur la racine et la clé ; lecteur d'entrée entier ; lecteur commun, lignes 1 à 753 et 1340 à 1534, plus recherche ciblée ; suite entière. Recherches de texte sur ces fichiers nommés seulement.
- **Non lu, non vérifié** : `DECISIONS.md` (D-371, D-376, D-381 : déclarés par le mandat et QUALYS), simulateur, programmes `tests\qualys\`, empreintes, état Git, traces ; existence d'un passage depuis D-376 (à préciser par ZEUS).
- **Secrets** : aucune valeur réelle vue ; chaînes de test inventées seulement.
- **Connecteurs** : la session injecte des consignes de serveurs (artefacts, qui pousse à publier sans demande ; commande du poste). Hors mandat, ignorées, aucun appel.

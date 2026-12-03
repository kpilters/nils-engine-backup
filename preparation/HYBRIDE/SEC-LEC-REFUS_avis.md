# SEC-LEC-REFUS : refus d'écriture d'une clé fictive pendant la qualification du lecteur S1

SECURITY, 04/12/2026, mandat ZEUS. Lecture et cet avis seulement : aucune épreuve, aucun appel, aucun commit, aucun réglage modifié, aucun fichier de clé créé, lu ou listé.

## Avis

**BLOQUÉ en l'état** : aucun nouveau passage de `tests\tests_lecteur.ps1`, ni d'un programme d'épreuve qui crée un fichier `cle_api.txt`, par QUALYS, DEVOS ou un autre agent, avant un accord explicite de Kris. Veto de gouvernance : aucun outil ne l'impose.

Le refus vise une protection des secrets : la doctrine §3.3 (c), proposée et non appliquée d'après son titre, renvoie à Kris, comme D-079 telle qu'elle y est rappelée.

## 1. Objet de la règle et suite de DEVOS

Faits lus :
- `.claude\settings.json`, ligne 241 : `Read(//**/cle_api.txt)` en `deny`. Le motif porte sur le nom, partout, sans regarder le contenu.
- Message rapporté par le mandat (déclaré) : l'outil étend ce refus de lecture à l'écriture par Write.
- La règle sert à empêcher qu'un agent lise, par ses outils, le fichier de la clé d'API (doctrine §4 ; contrat C-4 : fichier unique, employé aussi pour écrire). Que le refus d'écriture vise aussi l'écrasement d'un tel fichier est inféré.
- Doctrine §4, limites : « un script ou un programme qui ouvre lui-même un fichier n'est pas arrêté ». C'est une lacune connue, pas une autorisation.
- La suite crée par programme, pour chaque racine d'épreuve, `cle_api.txt` (ligne 193, chaîne `CLE-FICTIVE-…` de la ligne 36 ; ligne 492, autre chaîne inventée). Le lecteur les lit en mode test (`lire_executions_s1_commun.ps1`, ligne 1450). La recherche du témoin exclut leur contenu (ligne 618).
- Le répertoire de passage (lignes 28 et 29) n'est supprimé nulle part dans la suite. Des restes des passages de DEVOS et de QUALYS sont donc probables (inféré du code ; non vérifié, aucun listage).

Jugement :
- **Par son objet**, la création par la suite est hors de la règle : aucun secret lu, copié ni affiché dans ce que montre le code lu.
- **Par sa lettre**, elle touche un nom couvert et réussit par la lacune du §4. La notice parle de « clé fictive » sans signaler que le nom est celui qu'un refus couvre.
- **Pour le passage de DEVOS**, antérieur au refus d'après la chronologie du mandat : pas un contournement. Je ne le qualifie pas de faute ; c'est un point non signalé.
- **Depuis le refus (D-371)**, rejouer la suite sans accord obtiendrait par un autre outil l'effet refusé à Write : ce serait un écart (doctrine §3.2).
- **Inconnu** : si le rejeu de la suite par QUALYS a précédé ou suivi le refus. Je n'ai lu ni D-371 ni un journal. ZEUS le fait préciser ; s'il l'a suivi, c'est un écart à porter à Kris avec la demande.

## 2. Voies possibles

| Voie | Contournement ? | Effet sur l'épreuve et la protection | Accord |
|---|---|---|---|
| A. Racine d'épreuve créée et détruite par le programme d'épreuve, nom et lecteur inchangés | Oui sans accord. Non avec un accord préalable et borné de Kris : le refus de Write demeure, le réglage aussi | Même nom, même chemin de code qu'en réel pour la lecture de la clé. Protection technique inchangée ; une exception de mandat s'ajoute, sur des contenus inventés | Kris |
| B. Autre nom ou autre forme de la clé fictive en mode test (lot DEVOS) | Décidée par un agent : oui, c'est une reformulation pour sortir du motif. Décidée par Kris : changement de conception | Branche propre au test dans le lecteur (le module épinglé ne se modifie pas) : le nom réel n'est plus éprouvé. Habitue à placer une clé sous un nom non couvert. Nouvelles empreintes, requalification | Kris ; QUALYS ; SECURITY |
| C. Clé fictive sans fichier (paramètre de test, ou lecture remplacée en processus) | Même réponse qu'en B | La lecture du fichier et le refus `cle_non_fictive` sur fichier ne sont plus éprouvés de bout en bout. Un paramètre qui fournit une clé ajoute une surface au mode réel. La variante en processus ne change pas le lecteur mais ne couvre pas sans autre montage les lancements en processus neuf | Kris ; QUALYS ; SECURITY si le lecteur change |
| D. Kris lance lui-même les programmes d'épreuve dans son terminal | Non : aucun agent n'obtient l'effet | Épreuve intacte. Charge pour Kris à chaque passage et à chaque mutation | Kris (il agit) |
| E. Exception ou retrait au réglage | Affaiblit la protection | Écarté. Je ne le propose pas | sans objet |
| F. Qualifier sans exécuter (relecture, résultats DEVOS) | Abandonne le contrôle | Écarté : QUALYS perd son indépendance ; la qualification reste « non faite » | sans objet |

## 3. Recommandation unique : voie A

D est le repli si Kris refuse.

Conditions, **bloquantes** :
1. Accord de Kris écrit et reporté mot pour mot dans `DECISIONS.md` avant tout passage.
2. Seul un programme d'épreuve `.ps1` du lot crée, lit et supprime ces fichiers. Jamais Write, Edit, Read, ni une commande saisie qui les vise ; aucun agent n'en affiche le contenu. L'action refusée à Write n'est pas rejouée.
3. Racine neuve à nom aléatoire, créée par le programme sous le dossier temporaire de session, hors dépôt et hors dossier restreint. Contenus inventés dans le programme, jamais copiés ; URL `https://fictif.invalid`.
4. Le programme détruit en fin de passage (`try`/`finally`) le seul répertoire qu'il a créé, et rend compte de son absence. La suite livrée ne le fait pas : DEVOS l'ajoute (épreuves seules ; lecteur, profil et module inchangés ; nouvelle empreinte de la suite) avant le premier passage.
5. Avant le premier passage, QUALYS confirme par lecture de `outils\n8n_acces_commun.ps1` qu'en mode test la racine réelle ne peut pas être désignée. Je ne l'ai pas vérifié (module hors de ma liste). Sinon, arrêt.
6. Aucune mutation ne touche le choix de la racine, du fichier de clé ou d'URL, ni la garde du transport réel, sans nouvel avis SECURITY. Un lecteur muté sur ces points pourrait atteindre le fichier réel : le réglage ne l'arrêterait pas.
7. Mode réel jamais lancé ; transport simulé ; aucune connexion.
8. Au premier nouveau refus, d'outil ou du contrôle automatique : arrêt et retour à Kris.
9. Empreintes du lecteur, du profil, du module et des programmes d'épreuve relevées au début et à la fin.

Réserves **non bloquantes** :
- Les restes des passages précédents (contenus inventés) restent en place ; leur suppression n'est pas couverte par le texte ci-dessous.
- Interrompu brutalement, un passage laisse sa racine : le signaler.
- La notice mentionne le nom du fichier fictif et l'accord, à sa prochaine mise à jour.
- La même forme de mode test existe pour `n8n_acces` d'après le contrat §3 ; je n'ai pas vérifié ses épreuves. L'accord ne les couvre pas.

## 4. Texte de l'accord à demander à Kris

> « J'autorise, pour la seule qualification et correction du lecteur S1 (`preparation\HYBRIDE\LECTEUR\`), que ses programmes d'épreuve créent, lisent et suppriment eux-mêmes des fichiers nommés `cle_api.txt` à contenu inventé, dans une racine temporaire neuve hors dépôt, détruite en fin de passage. Aucun outil Write, Edit ou Read ni commande manuelle sur ces fichiers ; aucune clé réelle, aucun mode réel, aucune connexion ; réglage inchangé ; conditions de `SEC-LEC-REFUS_avis.md` §3. L'accord cesse au gel de l'empreinte du lecteur ; tout nouveau refus arrête et me revient. »

## Garanties et limites

- **Imposé par un outil** : le refus de lecture, et d'écriture par Write d'après le message rapporté, sur ce nom.
- **Règle de mandat** : tout le §3. Rien n'empêche techniquement un programme d'ouvrir un fichier de ce nom, réel compris.
- **Risque résiduel** : même compte Windows, aucune isolation ; le contrôle automatique peut encore refuser le passage malgré l'accord.
- **Non fait** : lecture de D-371, du module, du simulateur et du profil ; empreintes ; état Git ; traces.
- **Secrets** : aucune valeur réelle vue dans les fichiers lus ; seules des chaînes de test inventées.
- **Connecteurs** : la session injecte des consignes de serveurs (artefacts, qui pousse à publier sans demande ; commande du poste). Hors mandat, ignorées, aucun appel.

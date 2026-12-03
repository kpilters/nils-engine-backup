# D-LEC : module opérateur du banc S1 et outils existants (lecture seule)

DEVOS, mission D-LEC, mandat ZEUS, 03/12/2026, 0 USD. Pour X-12, X-13 et `HYB-APPEL` v1.2 §11.8. Aucun code écrit ni modifié, rien exécuté, aucun commit.
Marques : [V] lu dans le code ; [I] inconnu ou inféré (aucun état distant constaté) ; [E] estimé, en jours-agent.

## 0. Réponse

- **L-2 à L-4 : tenables sans changer le banc qualifié**, par du code du lanceur (non écrit). Un seul point sans fonction offerte : le report du refus provoqué.
- **Outils distants : insuffisants.** Trois manques fermes : (1) publier ou créer le banc par `n8n_acces` est refusé par sa conception ; (2) le recoupement d'une fenêtre de campagne dépasse la liste de 20 exécutions ; (3) aucune lecture d'exécution n'exclut la sortie du webhook. La fermeture des cibles `eos.*` n'est couverte qu'en partie, et sa couverture ne se connaîtra qu'avec la liste de la porte 2.

## 1. Module opérateur et L-2 à L-4

| N° | Ce que le module offre [V] | À la charge du lanceur | Banc à changer |
|---|---|---|---|
| L-2 | `autoriser`, `emettre`, `inscrire` exportées, pures, rendant chacune un état JSON | écriture atomique hors dépôt après `emettre` et avant le POST, puis après `inscrire` ; échec d'écriture : aucun envoi | non |
| L-3 | état entièrement lisible (`couples`, `arret`) ; `inscrire` sur un couple `en_cours` avec réponse nulle et sans coût pose l'arrêt `cout_inconnu`, que `qualifierEchec` ne lève pas ; le tour reste compté | voir ci-dessous | non |
| L-4 | des constats envoyés par le même lanceur sur le même état sont comptés (tours, coût, couples) sans retouche | verrou d'instance unique (création exclusive d'un fichier) ; report du refus provoqué | non |

Précisions [V] :

- **Ne pas s'appuyer sur `conduire` pour la boucle** : elle ne rend l'état qu'à la fin, et elle absorbe toute exception de `envoyer`. Appeler les trois fonctions directement.
- **Le module ne valide pas l'état chargé.** Un objet qui porte la bonne `campagne` et `couples`, mais sans `tours_emis`, `cout_usd` ni `arret`, passe `autoriser`. Le lanceur contrôle forme et types, refuse tout `en_cours` (`autoriser` ne regarde que le couple demandé), garde hors de l'état une marque durable « premier envoi fait » et n'appelle `etatInitial` qu'à une initialisation unique. Une copie ancienne mais valide de l'état n'est pas détectable par le module.
- **Rapprochement du coût** après interruption : aucune fonction n'ajoute le coût retrouvé ni ne rouvre la campagne. L-3 demande l'arrêt ; une reprise ne serait pas couverte.
- **Refus provoqué (X-12)** : état distinct à cumul 3,999999 passé à `budget`. Report possible ainsi : `emettre` sur l'état de campagne avant le POST (tour compté, couple pris), puis, si conforme, le lanceur écrit lui-même `couples[...] = 'refus'` et ajoute le coût relevé à `cout_usd`, sans `arret`. Si non conforme, le lanceur doit poser `arret` : une réponse servie passerait `inscrire` sans arrêt. Ne jamais inscrire une réponse falsifiée pour obtenir ce report.
- Même chose pour L-6 : sur un refus du banc, `inscrire` ne pose aucun arrêt ; le lanceur le pose.
- **À décider avant D-LAN** (ZEUS ; avis QUALYS et SECURITY) : ces écritures directes dans l'état sont-elles admises ? Sinon, une fonction à ajouter au module : empreintes du banc changées, requalification et avis [E DEVOS 0,25 ; QUALYS 0,25 ; SECURITY 0,1].

## 2. Outils existants

`n8n_acces.ps1` (« A ») agit seulement sur un objet dont le nom porte le préfixe NILS ENGINE avec tiret cadratin **et** le tag du périmètre ; un seul lot de 9 opérations [V]. `appels_publier.ps1` (« P ») vise trois cibles fixes, dont `C8…` [V]. La lecture d'« Appels » (« L », fonctions de `appels_lire_commun.ps1`) lit quatre objets fixes, « Appels » compris ; son script d'entrée n'a pas été lu. Aucune notice `.md` d'outil n'est nommée dans les scripts lus.

| Besoin | Existant | Manque ou réserve |
|---|---|---|
| lister les cibles `eos.*` et relever leur état | L : copie réduite d'« Appels » et des trois cibles, état et empreintes, GET seuls ; A `lister`, `lire` dans le périmètre | cible hors de ces deux ensembles : aucune lecture. Appartenance des cibles au périmètre de A [I] |
| fermer sans modifier « Appels » | A `depublier` (périmètre seul contrôlé) ; P `restaurer` pour ses trois cibles | P n'a pas de mode « dépublier » ; effet d'une cible dépubliée vu d'« Appels » [I] (X-3) |
| rétablir | A `publier` ; P `ecrire` | conditions du §2.1 |
| dépublier et rétablir `C8…` | P `restaurer` puis P `ecrire` | §2.1 |
| sauvegarder avant écriture | A `lire` (sortie à conserver hors dépôt) ; P sauvegarde ses cibles avant écriture | A n'a pas d'opération de sauvegarde ni d'empreinte d'état |
| importer le candidat S1 dans l'emplacement | A `modifier` (ou `creer`, inactif) | contrôles E9 à E20 sur le contenu ; conformité du candidat [I] |
| importer et publier le banc | **aucun** | §2.2 |
| régler les appelants du seul candidat S1 | A `modifier` : définition entière, réglages compris ; `callerIds` libre, `callerPolicy: any` refusé | pas d'opération limitée au réglage : fichier bâti depuis l'état relu, différence à contrôler (seul le banc ajouté) |
| relire le banc avant publication (B-8) | A `lire` | affiche le chemin du webhook et les motifs dans la sortie de l'agent ; relecture par Kris ou lecteur filtré |
| lire les exécutions, recoupement | A `executions` : identifiant, statut, dates, mode, sans données | **20 au plus, sans pagination ni avis de troncature** : §2.3 |
| lire le détail d'une exécution sans les en-têtes | **aucun** | §2.3 |
| retrait au retour arrière | A `depublier` le banc ; A `executions` ; A `modifier` avec la sauvegarde (conducteur et appelants) ; A `lire` | révocation de la clé : geste de Kris. A `supprimer` : effet sur les exécutions conservées [I], à ne pas employer sans mention au GO |

### 2.1 Fermeture et rétablissement : conditions [V sauf mention]

- **A ne sait pas rétablir tout ce qu'il sait fermer.** `publier` rejoue les contrôles E9 à E20 : types de nœuds, credentials et hôtes en liste blanche, enregistrement des exécutions à « all ». `C8…` tel que P le publie a l'enregistrement coupé : A refuserait de le republier. Règle proposée : aucune dépublication sans voie de rétablissement établie à l'avance pour la même cible.
- **P `restaurer`** exige la sauvegarde non publiée d'une écriture consignée au journal de P, son empreinte, l'empreinte de l'état actuel et une référence de GO neuve. Il dépublie, puis remet les réglages d'avant publication. Cible publiée autrement : refus. Définition changée depuis : dépubliée mais retour non confirmé (code 4).
- **P `ecrire` pour republier** : cible déjà écrite une fois, donc référence d'accord de Kris à usage unique (`-RelanceKris`), nouvelle référence de GO, empreinte relue par SECURITY et conditions préalables remplies. Il repose les réglages fixes de P ; l'empreinte d'avant fermeture peut ne pas se retrouver [I]. Chaque cycle consomme ces références : fermer une fois pour les deux fenêtres l'évite.
- La couverture de ces gestes par le futur GO (X-11) et par les mandats propres à P reste à écrire.
- **Brouillon différent de la version publiée** : une republication peut mettre en service le brouillon [I]. Le relevé doit le noter ; une telle cible ne se ferme pas sans arbitrage.

### 2.2 Banc : A ne peut ni le créer ni le publier [V]

Le webhook du banc exige un credential d'en-tête (E16) inscrit en politique (E10). La politique n'admet qu'un seul credential de ce type, à rôle « jeton » ; un second la rend invalide. Or `creer` refuse tout webhook portant le jeton, `modifier` refuse d'en changer le chemin (donc d'en ajouter un), et `publier` impose alors la structure et le code de l'appelant de référence de `main` (E19). `depublier`, `lire` et `executions` restent possibles si le banc porte préfixe et tag.

- **Voie recommandée, sans code** : Kris importe, renseigne, pose le tag, publie et dépublie en fenêtre depuis l'interface ; un agent relit. Effet à écrire au GO : la dépublication d'urgence par A reste possible [I sur l'instance].
- **Voie outil** : outil étroit neuf limité au seul banc [E DEVOS 0,5 ; QUALYS 0,25 à 0,5 ; SECURITY 0,25]. Assouplir E16, E19 ou la règle du jeton toucherait une protection : non recommandé, SECURITY.

### 2.3 Exécutions [V]

- Recoupement : la fenêtre de campagne porte 108 tours, jusqu'à 130 envois avec constats ; A n'en montre que 20. La fenêtre de constat tient dessous si elle compte moins de 20 envois, une liste pleine ne prouvant rien.
- Détail : A `execution` demande toutes les données et affiche l'exécution entière, sortie du webhook comprise. Seuls certains noms d'en-têtes sont expurgés ; un en-tête dédié nommé autrement s'afficherait. **Ne pas l'employer sur le banc** (E-3, B-3).
- Ce détail sert pourtant à L-7 (coût d'un tour sans jetons dans la réponse : le banc rend toujours `cout_usd: non_mesure`), L-8 (message d'erreur) et au refus provoqué (aucune requête au modèle de rédaction). Nécessité d'y lire aussi les exécutions du candidat [I].

## 3. Lots à mandater (aucun fait)

| Lot | Contenu | Quand nécessaire | Effort [E] DEVOS ; QUALYS ; SECURITY |
|---|---|---|---|
| D-OUT-1 lecture | liste paginée et comptée sur le banc, bornée à la fenêtre, exécutions en cours signalées ; détail en liste blanche de nœuds et de champs (statut, message expurgé, jetons, présence de l'appel au modèle) ; sortie du webhook jamais affichée, écrite ni journalisée ; GET seuls | **dans tous les cas** | 0,5 ; 0,25 ; 0,25 |
| D-OUT-2 fermeture | liste fermée des cibles du GO : relevé avec empreinte et version publiée, dépublication, republication de la même version, relecture, journal ; aucun PUT, « Appels » intouché | si la liste de la porte 2 dépasse ce que A ou P savent fermer **et** rétablir (voie sans code possible : gestes de Kris, relecture seulement là où A ou L lisent) | 0,5 ; 0,25 à 0,5 ; 0,25 |
| D-OUT-3 banc | outil du §2.2 | seulement si Kris ne fait pas les gestes | 0,5 ; 0,25 à 0,5 ; 0,25 |

Pour D-OUT-1, l'instance renvoie les en-têtes au processus avec les données [I] : SECURITY doit dire si « reçu mais jamais restitué » satisfait « n'extrait jamais ».

**Alerte d'effort** : §11.8 chiffre D-OUT à 0,25 à 0,5 pour DEVOS. D-OUT-1 et D-OUT-2 ensemble font environ 1 [E], en plus des lanceurs, sur le chemin critique du 11/12. D-OUT-1 peut se préparer avant la liste des cibles, si un mandat le permet (aujourd'hui « sous GO »).

## 4. À obtenir à la porte 2 [I]

Liste des cibles `eos.*` ; leur nom, tag, réglages, version publiée et brouillon ; voie par laquelle `C8…` a été publié et existence de sa sauvegarde au journal de P ; conformité du candidat S1 et du conducteur sauvegardé aux contrôles de A (**à éprouver avant la première écriture**, sinon la restauration peut être refusée) ; politique de A couvrant l'appel du candidat ; effet d'une cible dépubliée sur « Appels ».

## 5. Limites

Lecture des seuls fichiers nommés par le mandat. Non lus : gabarit et tests du banc, candidat S1, `appels_lire.ps1`, politique, fichiers de configuration locale. Aucun test exécuté : les conduites décrites sont déduites du code et restent à éprouver par QUALYS.

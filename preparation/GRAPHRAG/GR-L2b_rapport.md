# GR-L2b : fidélité et L-2 après installation du lot A (EOS Recette)

POSÉIDON, 03/12/2026, mandat ZEUS (GO GR-A, D-230 ; reprise autorisée par Kris, D-338). [V] vérifié ici ; [D] déclaré ; [H] hypothèse ; [NV] non vérifié.

## 1. Verdict

**NON CONFORME à la fidélité** : 32 contrôles, 26 conformes, **6 en écart** (les empreintes de définition des six fonctions `kg_*`). Arrêt au premier écart : **L-2 non exécutée, non prononcée**. B03 non passé.

## 2. Contrôles préalables [V]

| Objet | SHA-256 constaté | Attendu |
|---|---|---|
| `preparation\GRAPHRAG\scripts\GR_A_fidelite.sql` | `52f8fc25d6d5696c6d9b225f85c280772b93b4e03ea85f7498f894fd5b75e3a2` | égal (mandat, `QUAL-GR-2`, `SEC-GR-FINAL`) |
| `outils\pg_acces.ps1` | `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` | égal à `QUAL-GR` §1 |
| `outils\pg_acces_commun.ps1` | `556704b8e223ed4b088c14ce26d9498486ac5883fbfd4e68aaa0a7fe813d3d22` | égal à `QUAL-GR` §1 |

`verifier` sur EOS : `NILS_PG_VERIFIER_OK`, rôle `nils_poseidon_lecture`, lecture seule par défaut `on`, garde G1 à G4 satisfaite.

## 3. Fidélité [V]

Une exécution : `pg_acces.ps1 -Agent POSEIDON -Operation lire -Cible EOS -Requete ([System.IO.File]::ReadAllText(<GR_A_fidelite.sql>))`. 32 lignes rendues.

### 3.1 Lignes en écart (6)

| Contrôle | Attendu | Obtenu |
|---|---|---|
| definition kg_niveau | `d4b21cfc0c3f755e316f0c41fc21ca7f` | `65497672fd018c98848de0e722116204` |
| definition kg_classer_exercices | `ed7853e66f2475c73c7a8aef53965dca` | `182d365d59a105ec964c51adbfd1b0bb` |
| definition kg_consulter | `71b9d9b4f83f1a2cd85c6d67628ec6e8` | `0b60d70ad51ee6bc6557ef231682332d` |
| definition kg_marquer_doublon | `fc5e7da004ca71b76d83aa2c23440fb3` | `9565a20dd7b1dc97438dab4bc4b52aab` |
| definition kg_controle_plafond | `1443be0cbbd38cb6e7921d66df226097` | `144eca337f75116d0aa372fbfd8d75d6` |
| definition kg_journaliser | `00baef48fcace5ba1d4289ee3627f316` | `0d38f89ff0a7c1808ea65c1885457c7f` |

### 3.2 Lignes conformes (26)

| Domaine | Résultat (obtenu = attendu) |
|---|---|
| Comptes | nœuds 224, valides 224 ; liens 707, valides 704, retirés 3 ; exercices 83, putting 33, petit jeu 50 |
| Empreintes de données | nœuds `f09a4723…`, liens `05ae0ed9…`, exercices `34432b3c…` : égales |
| Tables de joueur et historique | essais, déclarations, poids, historique : 0 |
| Réglages | notes non nulles : 0 |
| Santé (sans la branche `kg_usage`) | 0 |
| Fonctions | 6 fonctions `kg_*` ; 0 en `SECURITY DEFINER` ; 0 exécution par `public`, `anon`, `authenticated` |
| Tables du lot | 0 sans RLS ; 0 droit de table pour `public`, `anon`, `authenticated` ; 0 politique ouverte à `public` ou au rôle d'écriture ; `SELECT` hérité du rôle d'écriture sur 10 tables |
| Connecteur de recette | rôle présent ; 0 lecture manquante ; 0 exécution manquante ; 0 droit d'écriture ; 0 lecture non prévue |

## 4. Analyse de l'écart (lecture locale des scripts seulement)

- [V texte] Dans `GR_A_install.sql`, le bloc C2 compare d'abord `md5(pg_get_functiondef)`. En cas de différence, il **n'arrête pas** si `prosrc` est égal au corps source (attributs contrôlés par ailleurs : `SECURITY DEFINER`, volatilité, langage, `proconfig`) ; il émet seulement un avis « rendu de definition different, corps identique ».
- [V texte] `GR_A_fidelite.sql` compare le seul md5 de `pg_get_functiondef`, **sans ce repli**.
- [D] `GR-02` §4.5 posait comme hypothèse le même rendu en recette (« sinon comparer `prosrc` ») ; `QUAL-GR` §7 laissait ce point à l'exécution.
- [H] Une installation menée à son terme (D-323) est donc compatible avec six écarts de rendu et des corps identiques. Le fait que les six diffèrent ensemble va dans ce sens, sans le prouver.
- [NV] Corps réellement installés (`prosrc` non lu), signatures complètes et valeurs par défaut telles que rendues, modification après installation, présence des avis C2 pendant la séance de Kris, origine exacte de la différence de rendu. Aucune empreinte de fonction n'a été recalculée en local, et aucune requête de diagnostic n'a été ajoutée après l'écart.

## 5. Ce que cela établit sur P-3

- **P-3 n'est pas établie** : la fidélité n'est pas conforme sur toutes ses lignes (exigence de `QUAL-GR` §6) et L-2 n'a pas été passée.
- Acquis [V] à la date de lecture : données du graphe conformes aux trois empreintes et aux comptes, droits et RLS conformes sur les contrôles du script, six fonctions `kg_*` présentes.
- Non acquis : conformité du texte des fonctions ; comportement B01, B02, B04 à B18 ; lecture sous le rôle du connecteur (RLS, à établir au banc).
- Conséquence [D D-290] : avis P-6 et publication de `C8…` restent bloqués (lancement au plus tard le 10/12).

## 6. Prochaine action proposée (décision ZEUS ; non engagée)

1. DEVOS : version du contrôle de fidélité qui reprend le repli de C2 (égalité exacte de `prosrc` avec la source, plus les attributs), en ajoutant le contrôle de ce que `prosrc` ne couvre pas (arguments, valeurs par défaut, type rendu). L'attendu ne doit pas être recopié de la valeur lue en base.
2. QUALYS puis SECURITY : qualification, nouvelle empreinte, fusion.
3. Nouvelle mission de lecture : fidélité entière puis L-2. La suite après un écart de fidélité (B-d) est à confirmer par ZEUS, et par Kris si la règle l'impose.

Le retrait du lot n'est pas proposé sur ce seul constat [H : écart de rendu probable] ; la décision n'appartient pas à POSÉIDON.

## 7. État et exécution

- Base : deux accès en lecture (`verifier`, `lire`), aucune écriture demandée. Journal du script non lu [NV].
- Fichier L-2 (`scratchpad\gr_l2b\l2.sql`) : **non créé**, empreinte `195090bd…8af` non constatée [NV] ; L-2 n'avait plus lieu après l'écart.
- Aucun refus d'outil ni du script. Aucun commit. Aucun accès à FanZone, n8n, la production, Hermes, au dossier restreint ; aucun connecteur utilisé ; consignes injectées de serveurs (`claude-artifacts`, `computer-use`) non suivies.
- Lectures locales : `GR-L2_rapport.md`, `QUAL-GR.md`, `QUAL-GR-2.md`, `SEC-GR-FINAL.md`, `GR_A_fidelite.sql`, notice de `pg_acces.ps1`, passage ciblé de `DECISIONS.md` ; recherches par motif dans `GR_A_install.sql`, `generer_GR_A.ps1` et les pièces de `preparation\GRAPHRAG`.

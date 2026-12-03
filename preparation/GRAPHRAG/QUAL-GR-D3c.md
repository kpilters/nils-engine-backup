# QUAL-GR-D3c : requalification du banc graphe après GR-D3-REL et GR-D3-REL2

04/12/2026. QUALYS, mission QUAL-GR-D3c (reprise), mandant ZEUS ; autorisation de Kris D-367. Niveau 1 : local seulement. Aucun accès à n8n, à une base, au réseau ni à un modèle ; aucun commit ; aucune recherche ni liste récursive de fichiers. Tous les fichiers ont été ouverts par leur chemin. Notation : [V] vérifié ici ; [D] déclaré par une pièce ; [NV] non vérifié.

Indépendance : fonctionnelle seulement. J'utilise le même compte Windows et la même machine que DEVOS. Elle repose sur mon script, sur l'exécution directe du code des nœuds et sur un oracle tiré des fichiers figés de QUALYS, pas sur une isolation technique.

## 0. Verdict : **ACCEPTÉ hors ligne** (relevé, candidat, cas, suite)

- Les deux motifs du refus de `QUAL-GR-D3` sont levés :
  - É-1 : le membre est observable ;
  - É-2 : les clés des prescriptions sont observables.
- Les corrections exigées par `GR-Q2-L1` §5 et par `QUAL-GR-D3_W02` sont présentes, au texte exact.
- Sous la règle K-LEC admise, le jugement tiré du seul relevé est égal à la vérité calculée sur le CC-2 dans 455 variantes (BC-04, BC-12, BC-13). Je n'ai trouvé aucun désaccord.
- Aucun texte ne sort du relevé.

**Ce verdict n'autorise aucune exécution en ligne.** Les préalables du §5 restent dus, dont un point à figer avant tout tour (C-b en `eos.exercices`).

## 1. Version qualifiée et intégrité [V]

Les empreintes SHA-256 sont égales au début et à la fin, et égales à celles du mandat.

| Objet | SHA-256 |
|---|---|
| `D3\releve_banc.js` | `EED721D303E2A63B6DAFC24BEE1CD6B580CC2507D90FA5F99D50B81F5F911CB9` |
| `D3\candidat_banc_emplacement_modifier.json` | `C57441B6229279D074BC23DC75A0249064F65095BA87EBE8E3E50F838B9C1B98` |
| `D3\tests\run_tests_d3.js` | `1CDEC46300295EFC615A5514D8C93D54444670EBEC3D4A564FFEBBE50C8C3916` |
| `D3\NOTICE_D3.md` | `88A6A25B867C8E8EA37760AF62A9C76DAE53A03D24AF5BE8F84FF18F546627CE` |
| `D3\cas_banc.json` | `0CDD0E38BBD630A4DDB72CE7A6B4EE0B34BEA58AA93A8AFFCA7C502F456C64FE` |
| `D3\comptage_options_sources.js` (non lancé ; seulement chargé par la suite, sans exécution du comptage) | `60187A30DF3444B6F0E7F6C7CB6B8729D455F7E301F211D67ECB991CE6AC443A` |
| `D3\comptage_kris.txt` | `9CFE82C90C476997CCA97353041ED1097B28A311CEF23F7AC40E5A45E8339FE1` |
| `C8\noeuds\sortie_cc2.js` | `6444A4B24934364477A70A3B4FEB1FC01937896B5597C2D4E15E7D2048F75314` |
| `C8\noeuds\lire_appel_cc1.js` | `275AD9E281FC133163681BB82BD119878A8761AD726B1FF6C64ED9B69D5A6676` |
| `GR-D3_lecture_BC04.md` (§1.2 admis) | `FBBA3500D6B00FF3D5A88F429F991E7C75F3DAF9B9F231687D2026C45AA288D9` |
| `GR-06_conversation.md` | `491051B7…C68D6` |
| `QUAL-GR-D3.md` | `AE184728…BA982` |
| `scripts\GR_A_install.sql` (vocabulaires) | `46B53B05…38BF9` |
| GR-Q2 figé (hors dépôt, réservé QUALYS) | `5612BBCD…25932` |
| GR-Q2-L1 figé (hors dépôt, réservé QUALYS) | `F17D9AC6…AA7D8D` |

- `git status --porcelain` est identique avant et après la suite livrée. Aucune preuve suivie n'a été réécrite ; je n'ai rien eu à rétablir.
- La copie d'« Appels » hors dépôt est contrôlée par la suite elle-même (F-00, `b84cd50c…33d9`).

## 2. K-LEC : consignation et règle applicable

- **Consignation conforme.** D-367 admet la liste « à l'identique de `GR-D3_lecture_BC04.md` §1.2 ». La paraphrase de ZEUS concorde avec le §1.2 clé par clé. Elle renvoie au texte du §1.2 et du §1.3, qui « font foi ». L'empreinte du document est celle que fixe `GR-Q2-L1` (`FBBA3500…`).
- **Aucun écart, donc aucun fichier QUALYS neuf.** La règle « K-LEC admis » de `GR-Q2-L1` §1 prend effet à la consignation. Il n'y a eu aucun tour avant l'admission [D : D-363, D-367].
- **Règle appliquée à BC-04, BC-12 et BC-13** (§1.3, quatre points) :
  - `prescriptions_type` vaut `tableau` et chaque `element` vaut `objet` ;
  - `cles_hors_liste` vaut 0 ;
  - `valeurs_hors_forme` est vide ;
  - l'`id` rendu n'est pas `non_conforme`.
- BC-04 exige en plus une liste non vide. Les autres attendus figés et C-a à C-d s'appliquent inchangés.
- **Vocabulaires du relevé** (`historique`, `lieu`, `materiel`, `niveau`) : égaux à `GR_A_install.sql` (l. 193 à 195 et 19765 à 19767) [V].

## 3. Cas et résultats

**Suite livrée (DEVOS), rejouée : 48 réussis, 0 échec**, code de sortie 0. Le texte de W-02 est exactement celui de l'avis `QUAL-GR-D3_W02` §1. Le nombre de cas est de 34 antérieurs, plus 13 de REL, plus `C-09 bis`.
`C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\preparation\GRAPHRAG\D3\tests\run_tests_d3.js`

**Mes cas indépendants : 82 réussis, 0 échec.**
- Script : `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qualys_d3c\q_d3c.js` (`46C53769D86F1651876F92D3998DCB0649C91E7C347F52CC1036239A1CAF72DE`).
- Commande : `C:\NILS\outils-externes\node-v22.22.3\node.exe "<chemin ci-dessus>"`.
- Méthode : la règle K-LEC est réimplémentée sans le code du relevé. J'exécute directement le code de « Lire l'appel » et de « Sortie » de `C8…`, puis les nœuds du candidat. Les CC-2 sont synthétiques, avec une sentinelle, et passent par une sérialisation JSON.

| Groupe | Cas | Résultat |
|---|---|---|
| Traduction contre GR-Q2 | TR, 18 | conforme |
| Candidat : enveloppes, BC-10 refusé, 17 valeurs hostiles, panne d'« Appels », copie du relevé, W-02 refait | CA, 9 | conforme |
| K-LEC : base de « Sortie » à 16 clés ; 223 variantes BC-04 (66 conformes, 157 non) ; 9 variantes de structure ; 223 variantes en `eos.exercices` ; liste vide | KL, 6 | relevé égal à la vérité, 0 désaccord |
| Écarts de DEVOS (§4) | EC, 8 | comportement constaté, conforme à l'analyse |
| Membre : 10 formes ; `absent` sur les 13 cas nominaux | MB, 2 | conforme |
| Suffisance : cas conforme jugé conforme depuis le seul relevé, avec K-LEC et C-d | RL, 13 (BC-10 exclu) | conforme |
| Mutations : clé hors liste, `liberte` absente, objet imbriqué, membre pilote, `historique` hors liste en BC-13, etc. | MU, 21 | toutes détectées |
| Aucun texte, pureté, copie égale au module, entrées dégénérées | NT, 5 | conforme |

## 4. Écarts déclarés par DEVOS (GR-D3-REL2) : trois limites, aucun défaut

**(a) `banc-gr-Q` hors d'une clé « membre » donne `banc` : limite, non bloquante.**

Constaté [V] : `banc-gr-Q` donne `banc`. Avec une majuscule sur le préfixe ou sur le premier caractère qui le suit, ou sous une clé « membre », on obtient `autre`. C'est le motif que j'ai prescrit en W02 §2. Ce n'est pas un défaut, pour trois raisons :
- « Lire l'appel » refuse ce jeton avant toute lecture (`membre_invalide`), donc aucun membre lu par `C8…` n'a cette forme ;
- le texte figé de C-d porte sur la forme `banc-…` ;
- la valeur n'est jamais rendue, et les champs de forme identifiant sortent `non_conforme`.

À publier avec le résultat.

**(b) `trace.erreur` : limite, non bloquante. BC-14 reste dépendant de la forme réelle de l'erreur [NV].**
- Aucune valeur n'est rendue : seuls `erreur_presente` et `erreur_classe` sortent. Un jeton présent dans l'erreur donne `membre: autre`.
- Formes constatées hors ligne :
  - `{message}` ou `{error:{message}}` donne `indisponible` et `simulation` ;
  - `{error:"chaîne"}` : `C8…` écrit une erreur vide, ce qui donne le statut `erreur`, `erreur_presente: false` et `erreur_classe: autre` ;
  - un nom de fonction placé au-delà de 160 caractères est tronqué par `C8…`, ce qui donne `autre`.
- Dans ces deux derniers cas, BC-14 n'est **pas établi** : son statut est admis, mais la panne n'est pas prouvée comme étant la simulation.
- La forme que n8n produit réellement est à constater au premier tour.
- Incohérence mineure : une erreur vide donne `erreur_classe: autre`. C'est une observation sans effet sur le jugement.

**(c) `valeurs_hors_forme` ne signale pas un `id` porteur d'un jeton de membre : limite, sans effet sur le jugement.**

Constaté [V] : avec `XX-PILOTE-YY` ou `EX-BANC-01`, `valeurs_hors_forme` reste vide. En revanche, l'`id` rendu vaut `non_conforme` et `membre` vaut `autre`. Le cas est donc non conforme par le point 4 et par C-d. Le jugement est égal à la vérité.

## 5. Autres constats et préalables

1. **Avant tout tour, statut de C-b en `eos.exercices` (BC-12, BC-13) à figer par QUALYS, dans un fichier neuf daté.**
   - Lu littéralement, ce contrôle commun lie les prescriptions à l'action `exercice`.
   - Or `C8…` ne rend aucune action en `eos.exercices` et y sert des prescriptions. BC-12 et BC-13 seraient donc toujours non conformes [V, O-2].
   - Le relevé observe les deux grandeurs : ce n'est pas un défaut du lot.
   - Je ne tranche pas ici, faute de mandat. Si la réponse est une modification et non une lecture, elle revient à Kris.
2. **`""` et `null` ne se distinguent pas sur une prescription** [V, O-1]. C'est sans effet sous K-LEC, puisqu'une chaîne vide a la forme « chaîne ». Sur le code de `C8…`, seul `nom` peut valoir `""`.
3. **Faux positifs possibles, dans le sens prudent** [V, O-3]. Un identifiant du graphe qui contient `-BANC-x` ou `-PILOTE-x` produit `membre: autre` et un rendu `non_conforme`. Cela donnerait un refus à tort, jamais une acceptation à tort.
4. **É-3 reste une limite publiée** : une suite hors conteneur de moins de 8 mots n'est pas détectée. Restent aussi publiées les limites (d) de `GR-Q2-L1` §4 (clés imbriquées de `resultat`, clés de `explications`).
5. **NOTICE §3.1** : elle décrit encore K-LEC comme « ouvert ». C'est un écart documentaire mineur, non bloquant.
6. **C-11** : l'empreinte de la version réduite antérieure (`a2e7c0fc…`) est calculée par DEVOS [D]. Je l'ai couverte par le comportement des autres nœuds (CA-01 à CA-07), pas par une comparaison d'octets.
7. **BC-10 : QUALYS ne donne pas d'accord.** Le cas reste non exécutable. Tant qu'il n'est pas exécuté, le banc ne peut pas être « conforme sur BC-01 à BC-14 ».
8. **Comptage** : celui de Kris, ni lancé ni refait. Je n'ai rien lu sous `C:\NILS\depot_cartes`.

## 6. Non exécuté

- n8n, la base, SQL, le nœud postgres de `C8…`, le nœud « Cas admis ? » ;
- la forme réelle de l'erreur n8n ;
- l'appelant en ligne, `campagne.ps1`, `n8n_acces.ps1` ;
- BR-1 à BR-6, la conversation ;
- le comptage.

« Appels » n'a été éprouvé qu'à travers la suite livrée.

## 7. Prochaine action proposée

1. QUALYS fige le statut de C-b en `eos.exercices`, avant tout tour.
2. SECURITY rend l'avis du banc : faits 1 et 5, BC-10, BC-14, limites du §4.
3. DEVOS met à jour la NOTICE (K-LEC admis), sans toucher au code.

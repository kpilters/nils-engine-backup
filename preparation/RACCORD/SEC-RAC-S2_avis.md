# SEC-RAC-S2 : raccordement `V04_2R_RAC`, revue avant fusion (candidat final)

04/12/2026, SECURITY, mandat ZEUS (S-4 cas 2). Lecture seule, aucun essai ni programme du candidat. Cet avis écrit.
[V] vérifié par moi (lecture, recherche, Git en lecture) ; [D] déclaré ; [I] inconnu.

## 0. Conclusion

1. **Commit local sur une branche dédiée, puis fusion locale : AUTORISÉS**, aux conditions du §1. Aucun envoi, aucun dépôt distant.
2. **Six points : aucun n'exige de correction avant fusion.** Classement au §2.
3. **B-1 : accordé** (§3).
4. **Allumage : non couvert par cet avis.** Expérimentation synthétique : C-09 à porter à Kris avant (§4). **Données réelles ou joueurs réels : BLOQUÉ** tant que Kris n'a pas décidé de C-09. Les blocages antérieurs (D-376, `SEC-RAC-S1` G6 à G11) restent entiers.

## 1. Fusion et commit

**Périmètre admis** : `engine\conducteur\V04_2R_RAC\` (26 fichiers non suivis) et `preparation\RACCORD\` (le présent avis compris), moins l'exclusion ci-dessous. Compte attendu : 26 + 56 = **82 fichiers**, si rien n'est ajouté entre-temps [V `git status`].

**Exclusions (bloquantes, règle de mandat)** :

| Exclu | Motif |
|---|---|
| `preparation\RACCORD\D1\extraction\03.js` | un identifiant de compte à données réelles [D] et un prénom (`SEC-RAC-DP` NB-1) |
| `.claude\**` (modifiés et non suivis, copies `avant_*` comprises) | modifications de protections, hors de cette revue |
| `BACKLOG.md`, `DECISIONS.md`, `ETAT.md` | hors périmètre de cet avis |
| `preparation\ARCHIVES\`, `GRAPHRAG\`, `HYBRIDE\`, `MAINTENANCE\` | hors périmètre |
| `engine\conducteur\V04_2R_RC\**`, dont `tests\controle_admission_e15.js` et `candidat\*.json` (D-394) | hors périmètre ; JSON non ouvert |
| `etudes\`, `.worktrees\`, tout autre chemin | hors périmètre |

**Conditions (bloquantes)** : ajout par chemins nommés (jamais `git add -A`, `git add .` ni `commit -a`) ; liste de l'index relue avant commit (`git diff --cached --name-only`), `03.js` absent ; aucun fichier du candidat modifié depuis RAC-Q2 ; aucun `push`.

**Recherches NB-3 rejouées**, sur `V04_2R_RAC\` (codes assemblés compris) et `preparation\RACCORD\`, avant écriture de cet avis [V] :

| Recherche | `V04_2R_RAC\` | `RACCORD\` |
|---|---|---|
| Identifiant du compte historique (début de valeur) | 0 | 1, dans `03.js` seul |
| Prénom déjà signalé | 0 | 1, dans `03.js` seul |
| Formes courantes de secrets | 0 | 0 |
| Courriels, mobiles, chemins de webhook | 0 | 0 |
| Lignes à forme d'identifiant | 6, dans 5 fichiers : comptes synthétiques ou inventés (4 au préfixe du compte synthétique ; les 2 autres relues dans le banc et les essais) | 8, dans 7 fichiers : 2 dans `03.js` (exclu) ; 5 dans d'autres extraits, déjà qualifiés par `SEC-RAC-DP` §1 [D, non relus] ; 1 identifiant de session dans un chemin temporaire (`QUAL-RAC-Q2.md` l. 137) |

**Non bloquant** : sans `03.js`, le banc et le contrôle d'assemblage ne sont pas rejouables depuis une extraction propre de la branche [D `QUAL-RAC-Q2` §8, LISEZMOI] ; le fichier reste sur le poste. `MANIFESTE_SHA256_RAC.txt` et `CODES_E15_PROPOSES.txt` sont périmés [D] : ne pas les prendre pour preuve du candidat fusionné.

**Non vérifié** : les empreintes de RAC-Q2 (aucun calcul fait) ; l'identité entre sources et codes assemblés [D RAC-Q2].

## 2. Les six points

Aucune réserve ci-dessous ne demande de contrôle nouveau avant la fusion. Les constantes sont livrées éteintes [V `raccord_v04.js` l. 10-15] ; toute constante changée donne une nouvelle empreinte et demande un avis.

| Point | Classement | Risque réaliste et condition |
|---|---|---|
| 1. Restitution mot pour mot | **Limite acceptable en synthétique** | Un texte saisi par un tiers (nom d'épreuve : consigne, lien, nom de personne) serait servi tel quel, puis repris dans l'historique. En synthétique, contenus inventés seulement. **Avant allumage sur contenu réel ou tiers** : `restitution_autorisee: true` est une décision de droits (`SEC-RAC-S1` §2.4), donc Kris, source par source |
| 2. Identité du CC-1, historique (X-2), repli `banc-conducteur` | **Limite acceptable en synthétique** ; **avant allumage sur données réelles** pour X-2 et le repli | Fonction appelée par aucun nœud [D ; en-tête V]. Elle refuse sans identité et n'écrit aucun membre [V code]. X-2 enverrait au Calendrier des chiffres de carte ou de Mérite : filtrage par domaine avant donnée réelle (déjà écrit dans le code). Le repli et le contrôle dans l'enveloppe restent ceux de `SEC-RAC-S1` §3 |
| 3. N-1, douleur sans renvoi vers un professionnel | **Limite acceptable en synthétique** | Comme à la base. Risque de santé pour un joueur réel : à trancher par Kris avant ouverture à des joueurs réels. Ce n'est pas un veto SECURITY |
| 4. N-2, `delta` et `chiffres_utilises` non filtrés en tour mixte | **Limite acceptable en synthétique** | Une opération issue de la rédaction peut rester dans l'état de session, comme sur les tours que le raccord ne remplace pas [V code l. 320-321] |
| 5. Texte T2 recomposé non repassé à l'anti-recopie | **Limite acceptable** | Le texte validé n'est assemblé que si toutes ses sources sont à `true` [V l. 196, 235] ; le reste vient d'une sortie déjà passée par la recopie et la garde [V `n_validation.js` l. 27-32]. Aucun risque supplémentaire réaliste identifié |
| 6. Garde B-1 sans constante | **Acceptée, fusion comprise** (§3) | |

## 3. B-1 : accordé

La garde du `texte_valide` à défaut fermé, sans constante ni drapeau, est acceptée. Elle ne peut que replier : un résultat `calendrier.*` ou `merite.*` dont le droit n'est pas explicitement `true` n'est pas servi, et une exception replie aussi [V `raccord_v04.js` l. 194-224, 357-393 ; `n_validation.js` l. 27-31]. Une garde sous `v04.v = 2` laisserait ouverte la voie sans extension : je ne la recommande pas. L'écart à V-0 est limité à ce cas [D RAC-Q2, DEVOS].

- Retirer, affaiblir ou mettre la garde sous interrupteur demande un nouvel avis.
- Elle ne couvre que `texte_valide` de ces deux compétences. La règle côté producteur (`RAC-A1b` §5.1) reste due par l'enveloppe.
- Que la voie directe traverse ce nœud n'est établi que par lecture et banc [D], pas sur un workflow assemblé.

Je n'exige pas de ligne d'avenant AV-1.

## 4. C-09 : ce que Kris doit savoir et décider avant tout allumage

**À savoir** :
- À la question sur la prochaine compétition d'une autre personne, le message entier, nom compris, part au Calendrier (`parametres.message`), et la réponse sert l'épreuve **du joueur** [V banc et jeu de QUALYS, D pour moi]. Le défaut est dans un nœud gelé.
- Aucune donnée du tiers n'est servie sur retours inventés. Le comportement de la vraie fonction face à un nom est **inconnu** [I].
- En usage réel, le nom pourrait atteindre le module Calendrier, le modèle qui lit ses filtres, les traces d'exécution et l'état ou l'historique de session [I selon l'enveloppe ; libellé de sujet tiré du message, V `raccord_v04.js` l. 61]. Le joueur peut aussi croire que l'épreuve servie est celle de la personne nommée.
- `pluriel_calendrier` allumé élargit le cas : les formes au pluriel suivies d'un nom propre sont admises, seuls les proches désignés par « mon » ou « ma » étant exclus [V lecture des motifs l. 89-100, non exécuté].
- A-09 (E-4) est voisin : « analyse la carte d'un tiers » répond avec la carte du joueur ; aucune donnée du tiers.

**À décider** :

| Cadre | Position SECURITY |
|---|---|
| Expérimentation synthétique | Acceptable si Kris l'accepte comme limite, avec : noms inventés seulement dans les messages, essais de Kris compris ; compte synthétique seulement, **jamais le compte historique**, que la base admet encore et qui porte des données réelles [D] |
| Données réelles ou joueurs réels | **BLOQUÉ** (réserve bloquante) sans décision de Kris. Recommandé : avenant au nœud gelé pour qu'une question visant une personne nommée n'appelle rien et reçoive une indisponibilité. Un seul refus de résoudre le nom dans l'enveloppe ne suffit pas : le nom serait encore transmis et la réponse resterait trompeuse |

## 5. Réserves

- **Bloquantes** : exclusions et conditions du §1 ; nouvel avis avant tout changement de constante ou chargement ; C-09 avant données ou joueurs réels (§4) ; conditions antérieures de `SEC-RAC-S1` (§2.4, §3, G6 à G11) et D-376.
- **Non bloquantes** : rejouabilité sans `03.js` ; fichiers périmés ; N-1 à montrer à Kris avec C-09.
- Exclusions et conditions sont des **règles de mandat** : aucun verrou technique n'empêche de commiter `03.js` ou les fichiers hors périmètre. [V] `git remote` ne liste aucun dépôt distant ; index vide au contrôle.

## 6. Session et couverture

- Connecteurs : aucun outil `mcp__` parmi mes fonctions ; consignes injectées par `claude-artifacts` (publier sans demande) et `computer-use` (pilotage du poste), hors mandat, non suivies.
- Lu : `QUAL-RAC-Q2`, `SEC-RAC-S1`, `SEC-RAC-DP`, `RAC-A1b`, LISEZMOI, `banc\ecarts.txt`, `raccord_v04.js`, `cc1_calendrier.js`, `n_selection.js`, `n_preparer_redaction.js`, `n_validation.js`, `DECISIONS.md` par fenêtres et recherches. Non relus : essais, banc, codes assemblés (recherches seulement), relevés, `L1\`, demandes CORE, `CAP-INV`.
- Recherches par motifs : elles ne garantissent ni l'absence d'autres noms de personnes ni celle de secrets d'une autre forme.
- `03.js` : lu lignes 12 à 19 pour rejouer NB-3 ; mes motifs de recherche contiennent le début de l'identifiant et le prénom, présents dans la trace de session, pas dans cet avis.
- La consigne « recherches depuis un sous-dossier nommé » a été lue comme une limite : recherches ancrées sur `preparation\RACCORD\`, `V04_2R_RAC\` ou un fichier nommé.
- Commandes : Git en lecture et heure. Aucun refus d'outil. Aucun accès à `restreint`, Hermes, `_qualys`, `ATLAS-E02` ni au JSON exclu. Aucune trace d'accès à Hermes ou aux corpus réservés examinée.

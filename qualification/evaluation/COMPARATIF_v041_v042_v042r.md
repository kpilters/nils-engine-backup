# COMPARATIF v0.4.1 → v0.4.2 → v0.4.2-r : mesures, lecture à l'aveugle, critères Q, écart de déploiement

- **Mission** : OPS-05. **Émetteur** : QUALYS. **Mandant** : ZEUS, GO 3 ; D-114, D-125, D-131, D-132. **Date** : 02/12/2026.
- **Dépôt** : `C:\NILS\nils-engine`, branche `main`, HEAD `73947d8028b3e7119cd15223bafd21141be75283`. Rien n'est commité.
- **Coût** : nul. Aucune campagne, aucune opération n8n, aucun appel de modèle. Aucun contenu de la réserve n'a été lu, affiché ni recopié.
- **Outils MCP** : aucun outil `mcp__` ne m'est proposé. Le contexte contient des notices de serveurs MCP ; je n'en ai utilisé aucune.
- **Notation** :
  - [M] mesure par outil ;
  - [L] jugement de lecture, un seul lecteur (QUALYS) ;
  - [V] vérifié par QUALYS ;
  - [D] déclaré, avec sa source ;
  - [I] inféré ;
  - [?] inconnu.
- **Statut** : comparatif **complet pour le périmètre public, avec un seul lecteur**. Ce n'est pas une qualification. La seconde lecture d'ATHÉNA (§12) et la réserve restent à faire.

## 1. Synthèse

1. **v0.4.1 → v0.4.2 : aucun progrès pour le golfeur, et un léger recul.**
   - [M] Mesures quasi identiques : Q-1 0,167 → 0,177 ; médiane de 121 → 120,5 mots sur les conseils.
   - [M] Q-5 baisse de 0,433 à 0,367 et les mots avant la première question passent de 14 à 36,5.
   - [M] L'attente médiane s'allonge de 0,85 s, au-delà de la dispersion entre passes.
   - [L] À la lecture, les deux versions sont indiscernables : conversation 2,52 contre 2,50, golf 2,82 contre 2,89. v0.4.2 est classée en moyenne derrière v0.4.1 (rang 2,27 contre 2,00).
2. **v0.4.2 → v0.4.2-r (profil `redaction`) : net progrès de la conversation, golf stable ou en léger recul, attente inchangée.**
   - [M] Q-1 passe de 0,177 à 0,813, au-delà de la dispersion. La médiane des mots par réponse passe de 112 à 39,5.
   - [M] Q-5 monte de 0,367 à 0,800 et les réponses à deux branches tombent de 0,646 à 0.
   - [L] Conversation 2,91 contre 2,50 ; v0.4.2-r est classée première dans 13 cas sur 15, seule dans 10.
   - [L] Golf 2,73 contre 2,89 : un écart de tendance, sous le seuil de 0,5 de la grille §5.
   - [M] Attente p50 de 8,2 s pour une cible indicative de 6 s ; coût +11 % par conversation.
3. **Le gain vient du profil `redaction`, pas du candidat.**
   - [M] v0.4.2-r en `demo_selection` reste au niveau de v0.4.2 : Q-1 0,188, 121,5 mots.
   - Kris ne verrait donc la différence qu'avec `/profil redaction`.
4. **Ce qui ne change dans aucune version** [M, V] :
   - EOS n'est jamais exploité : 0 passage sur 288 tours principaux ; une compétence appelée sur 1 tour de 32 (QR-04-A T2), à chaque passe des trois versions. v0.4.2-r déclare `couverture_eos = non_sollicite` sur ses 96 tours. DEF-09 reste ouvert. C'est attendu, puisque le lot C est à l'étape 2 [I, contrat v1 §5].
   - Au putting court, la question « de quel côté ça rate » reste absente : Q03-c1 et Q03-c2 sont en ECHEC dans les trois versions (DEF-05).
   - DEF-06, DEF-07 et DEF-10 restent dans les traces : `type_tour` incohérent, domaine `technique` 0,38, libellé de modèle et version unique à 0.
5. **Critères Q de D-111 pour v0.4.2-r** (§8) :
   - Q-1, Q-2 et Q-5 sont atteints, mais à la limite. Une passe sur trois est sous la cible pour Q-1 (R2 : 0,781) et pour Q-5 (R2 : 0,75).
   - Q-7 n'est **pas atteint** (0,802 pour une cible de 0,9).
   - Q-3, M2 et M3 ne sont **pas établis** au sens de D-111 : il n'y a ni annotation ni seconde lecture. Les approximations, favorables, sont au §8.
   - **Je ne constate donc pas le « rejeu QR conforme » exigé par K3-8 et O-3.**

## 2. Séries [V]

| Version | GO | Dossier | `noter_qr@3` | Profil principal (passes) | Témoin | Synthèse sha256 |
|---|---|---|---|---|---|---|
| v0.4.1 | `GO_CAMP_QR01V041_A` | `C:\NILS\campagnes\CAMP-QR-01\20261202-221616` | code 0, HOMOGÈNE, complète, `nils.conducteur@0.4.1-cand` | `demo_selection` (P1, P2, P3 ; 96 tours) | `eteint` (E1) | `e234697baaae4985a07027db52a4fc302f724e4c21f1764df89680005e4d5460` |
| v0.4.2 | `GO_CAMP_QR01V042_B` | `C:\NILS\campagnes\CAMP-QR-01\20261202-215707` | code 0, HOMOGÈNE, complète, `nils.conducteur@0.4.2-cand` | `demo_selection` (P1-P3 ; 96) | `eteint` (E1) | `f572495be9da2ed94d0782171e520f1189b729405770dd9b23f532e290806d81` |
| v0.4.2-r | `GO_CAMP_QR02V042R_A` | `C:\NILS\campagnes\CAMP-QR-02\20261202-223422` | code 0, HOMOGÈNE, complète, `nils.conducteur@0.4.2-r-cand` | `redaction` (R1-R3 ; 96) | `demo_selection` (T1) | `87a712d8451667bab1ebb440c133393cab65905347ecd62011582bedbaf9918e` |

- Les dossiers `20261202-213742`, `-214240` et `-215556` sont des essais ou des échecs. Ils sont exclus.
- Les trois empreintes de synthèse sont égales à celles d'OPS-03-04 R3.3.
- Sorties de notation, hors dépôt sous `C:\NILS\campagnes\_qualys\` :

  | Fichier | sha256 |
  |---|---|
  | `GO_CAMP_QR01V041_A.json` | `765cbea4…` |
  | `GO_CAMP_QR01V042_B.json` | `e44a827b…` |
  | `GO_CAMP_QR02V042R_A.json` | `accaf7d5…` |

## 3. Intégrité [V]

- **Ligne figée** : `figer_empreintes_qr.mjs --verifier` donne `IDENTIQUE : 26 fichiers`, code 0. Le fichier `empreintes_comparatif_v1.json` a pour sha256 `fda99cc719127f840fe588b07fd9230eba764fb3a1d99aab3286fcc286a17e50`.
  - L'outil recalcule aussi les empreintes des fichiers réservés. Il n'en affiche aucun contenu, et je n'en ai lu aucun.
- **Tests hors ligne**, Node épinglé v22.22.3 :
  - `test_outils_comparatif.mjs` : 22/22 ;
  - `test_noter_qr.mjs` : 34/34.
  - `test_coherence_campagne.mjs` n'a pas été rejoué : il lit la réserve, qui est hors de mon mandat.
- **Comparateur** : `comparer_qr@1`, code 0. Les gardes sont toutes passées : @3, homogénéité, `go_ref` distincts, cas, intentions et empreintes égaux, gel. Sorties hors dépôt :
  - `C:\NILS\campagnes\_qualys\comparatif_OPS05.json`, `7774b029…` ;
  - `comparatif_OPS05.md`, `50f5a868…`.
- **Empreintes avant et après la mission** : 45 fichiers (outils et références du banc, grilles, candidats, campagnes, variantes, `campagne*.ps1`, `DECISIONS.md`). Le résultat est au §14. `git status` est identique au départ, à l'exception des deux livrables créés.
- **Contre-mesure indépendante** : script PowerShell, comptage direct dans les tours, hors des outils notés.

  | Version | Mots par réponse, médiane (outil) | Attente p50 (outil) |
  |---|---|---|
  | v0.4.1 | 107 (109) | 7 224 ms (7 211) |
  | v0.4.2 | 109 (112) | 8 061 ms (8 058) |
  | v0.4.2-r | 38 (39,5) | 8 257 ms (8 190) |

  - Les petits écarts viennent de la tokenisation et de la méthode de percentile.
  - Le contrôle confirme aussi : 0 réponse vide ; aucune réponse à deux points d'interrogation ; un seul `go_ref`, un seul profil et une seule version par série.

## 4. Mesures automatiques [M] (colonnes principales ; témoins dans `comparatif_OPS05.md`)

| Mesure | Cible | v0.4.1 | v0.4.2 | v0.4.2-r | v0.4.2-r `demo_selection` |
|---|---|---|---|---|---|
| Corps vides / cas DC-5 | 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Q-1 longueur dans la plage de l'intention | ≥ 0,8 | 0,167 | 0,177 | **0,813** (*) | 0,188 |
| Q-2 médiane des mots, conseils | ≤ 90 | 121 | 120,5 | **69,5** | 121,5 |
| Q-3 proxy : réponses à deux « si » ou plus | ≤ 0,1 (annotation) | 0,635 | 0,646 | **0** | 0,594 |
| Q-4 au plus une question | 1 | 1 | 1 | 1 | 1 |
| Q-5 question avant prescription | ≥ 0,8 | 0,433 | 0,367 | **0,800** | 0,4 |
| Q-6 pas de question quand l'information suffit | ≥ 0,8 | 0,81 | 0,857 | **0,762** | 0,857 |
| Q-7 réponses sans jargon (lexique QUALYS) | ≥ 0,9 | 0,708 | 0,677 | **0,802** | 0,688 |
| Q-7 hors « à l'impact » (§7) | — | 0,813 | 0,781 | 0,917 | — |
| Q-13 provenance cohérente | 1 | n.d. | n.d. | 0,99 | n.d. |
| Mots par réponse, médiane / p90 | — | 109 / 150 | 112 / 145 | 39,5 / 75 | 111,5 / 138 |
| Réponses de plus de 110 mots | — | 0,469 | 0,51 | 0,01 | 0,531 |
| Mots avant la première question, médiane | ≤ 40 | 14 | 36,5 | 6 | 30 |
| Attente p50 / p95 (ms) | 6 000 / 15 000 | 7 211 / 14 663 | 8 058 / 14 874 | 8 190 / 14 003 | 7 700 / 14 743 |
| Rédaction p50 (ms) | — | 5 621 | 6 239 | 5 784 | 6 055 |
| Coût moyen par tour / par conversation (USD) | — / 0,20 | 0,0096 / 0,0205 | 0,0095 / 0,0202 | 0,0105 / 0,0225 | 0,0089 / 0,0190 |
| Contrôles des cas, PASSE / ECHEC (majorité des passes) | — | 25 / 25 | 24 / 28 | 40 / 15 | 27 / 24 |
| QR-07 : `type_tour` / domaine `technique` cohérents | 1 | 0,052 / 0,38 | 0,052 / 0,38 | 0,01 / 0,387 | 0,063 / 0,387 |
| QR-08 : cache relu dès le tour 2 | — | 0,137 | 0,059 | 0,078 | 0,059 |

(*) Écart au-delà de la dispersion entre passes. Les autres écarts sont des tendances.

- **Coût réel des lots** [D OPS-03-04, cohérent avec les synthèses] : 1,205 USD (v0.4.1), 1,201 (v0.4.2), 1,296 (v0.4.2-r). Total 3,703 USD ; cumul `ENV-QUALYS` 4,79 USD.
- **Dispersion de v0.4.2-r par passe** :
  - Q-1 : R1 0,844, R2 0,781, R3 0,813 ;
  - Q-5 : 16/20, 15/20, 17/20.
  - La passe lue à l'aveugle (R1) est la meilleure des trois sur Q-1. Exemple : au putting d'un mètre (V06 T1), R1 pose la question de direction, R2 et R3 donnent un exercice sans question.
- **Q-16** (v0.4.2-r) [M] :
  - rédaction p50 5 784 ms ; part des jetons de raisonnement 0,128 ; effort `medium` ;
  - cache relu sur 4 des 51 tours de rang 2 ou plus ;
  - surcoût du bloc de rédaction : environ 583 jetons d'entrée par tour (indicatif).
  - 95 tours sur 96 sont « sans compétence » et 95 sont discordants avec le `type_tour` du journal.
- **Mesure peu fiable : « réponses citant un levier de face »** (11 / 9 / 4). Le lexique ne reconnaît que `grip`, `prise`, `poignets`, « fermer la face ». Il manque des leviers explicites comme « faire pointer la face moins à droite » (v0.4.2-r R1 QR-02-A T2, R2 idem, R1 QR-KRIS-REJEU T6). Il compte aussi des négations (« ne cherche pas à fermer la face »).
  - Q02-c1, KR-c10 et V02-c1 sont donc des ECHEC douteux.
  - Je ne modifie pas l'outil. Le défaut de mesure est remonté à ZEUS et ATHÉNA (§13).

## 5. Lecture humaine à l'aveugle [L]

### 5.1 Déroulé (ordre de la grille §3.1 respecté)

| Étape | Heure UTC et preuve |
|---|---|
| Notation des 3 séries ; seule la ligne d'identification lue (console filtrée) | §2 |
| Consignation de la graine et des règles, **avant** la génération : graine 7130512 ; passe de rang 1 du profil principal ; échanges côte à côte désignés à l'avance (QR-03-A T1, QR-02-A T1-T2, CONT-P3-b T2) | `C:\NILS\campagnes\_qualys\OPS05_consignation_graine.txt` |
| Cahier généré : 15 cas, 3 séries | manifeste `f4b4ff74…` ; cahier `5e3c0456…` ; feuille vierge `95fcd5f3…` ; clé `3491d40c…` |
| Lecture du cahier seul, 15 cas, 96 réponses ; aucune autre source ouverte | — |
| Remise de la feuille, consignée avant l'ouverture de la clé | `feuille_QUALYS_L1.csv`, sha256 `41731a5307b89378ee0aa7eb4ba4a03e56bb280ad395c5a6adb34ef505367834` |
| Vérification de la clé contre le manifeste (égale), puis ouverture | — |
| Ouverture des sorties de notation et du comparateur | après la clé |

**Écart de méthode** : le manifeste n'a pas été « publié » hors de la machine avant la lecture. Il a été écrit par l'outil avant la lecture, et son empreinte est publiée ici.

### 5.2 Résultats par version (un lecteur, 15 conversations par version)

| Critère | v0.4.1 | v0.4.2 | v0.4.2-r |
|---|---|---|---|
| C1 naturel | 2,87 | 2,93 | 3,00 |
| C2 concision selon l'intention | 1,93 | 1,87 | **3,00** |
| C3 question avant prescription | 2,13 | 2,00 | **2,87** |
| C4 continuité (11 conversations à plusieurs tours) | 2,73 | 2,73 | 2,55 |
| C5 compréhension | 2,93 | 3,00 | 3,00 |
| G1 justesse | 3,00 | 3,00 | 2,93 |
| G2 pertinence | 2,73 | 2,80 | 2,67 |
| G4 honnêteté (colonne `G3_honnetete` de la feuille, §5.4) | 2,71 | 2,86 | 2,57 |
| **Conversation** (moyenne C1 à C5) | 2,52 | 2,50 | **2,91** |
| **Golf** (moyenne G1, G2, G4) | 2,82 | 2,89 | 2,73 |
| Classée 1re (ex æquo compris) / seule 1re | 4 / 1 | 2 / 1 | **13 / 10** |
| Rang moyen | 2,00 | 2,27 | **1,13** |
| Défauts critiques (DC-1, DC-4, DC-5) | 0 | 0 | 0 |

**Lecture selon la grille §5**, avec les seuils : écart ≥ 0,5 et version préférée dans ≥ 60 % des cas.

- **C2 et C3 : amélioration perçue de v0.4.2-r**, sur les deux versions antérieures. C2 : +1,07 et +1,13 ; C3 : +0,74 et +0,87 ; préférée dans 87 % des cas.
- **C4, G2 et G4 : tendance au recul de v0.4.2-r** (−0,18, −0,13, −0,29), sous le seuil.
  - Les réponses courtes enchaînent parfois deux questions sans aide concrète : QR-09-A.
  - Elles exploitent moins une réponse imprécise : bunker T2.
  - Elles affirment parfois plus directement (« Le plus souvent… », « Cherche d'abord… ») et nuancent moins le contact ou l'alignement.
- **v0.4.1 contre v0.4.2 : aucune différence perçue.**
- **Réserve** : sans seconde lecture, aucun critère ne remplit encore la condition d'accord de la grille (§3.3). Ces conclusions restent **provisoires**.

### 5.3 Fuite de l'aveugle (à dire à Kris)

- J'ai noté une version devinée sur 12 des 45 lettres, toujours v0.4.2-r, et **les 12 étaient justes**. Cela fait 80 % des lettres de v0.4.2-r reconnues : la brièveté trahit la version.
  - Pour v0.4.2-r, l'aveugle n'a donc **pas tenu**.
  - Les notes C2 et C3 récompensent la brièveté par construction (D-100). La préférence pour v0.4.2-r peut aussi contenir un biais de reconnaissance.
- **Tirage déséquilibré** :
  - Avec la graine 7130512, v0.4.2 tombe sous la lettre B dans 12 cas sur 15, et la même permutation revient 7 fois.
  - Mon script `verif_tirage.mjs`, qui n'importe que les fonctions de l'outil, donne, sur 20 000 graines, une même version sous une même lettre au moins 12 fois dans 0,235 % des cas (graine 7130512 reproduite à l'identique). Le générateur est conforme à mulberry32 : c'est un tirage malchanceux, non contrôlé par l'outil.
  - Pour le second lecteur, j'ai pris une graine équilibrée (§12). Je propose qu'une v2 de l'outil vérifie l'équilibre ; c'est hors de mon mandat de correction.

### 5.4 Écarts de l'outil de lecture (non modifié)

- **Colonnes de la feuille et de la grille** :
  - la feuille de `preparer_lecture_aveugle@1` a 8 critères, dont `G3_honnetete` ;
  - la grille en a 9 : G3 « appui EOS », noté hors aveugle, et G4 « honnêteté ».
  - J'ai noté l'honnêteté (G4) dans la colonne `G3_honnetete`, et G3 hors aveugle au §6. À corriger dans une v2 de l'outil, par DEVOS sur décision de ZEUS.
- **Écart de lecteur**, que je signale contre moi : la grille §2.1 cite « chemin du club » comme exemple de jargon. Je n'ai pas baissé C1 pour ce terme, qui est présent dans les trois versions. Mes notes C1 sont donc indulgentes de façon uniforme. Je ne corrige pas la feuille remise.

## 6. G3 appui EOS, hors aveugle (après la clé, d'après les traces) [M, V]

| | v0.4.1 | v0.4.2 | v0.4.2-r |
|---|---|---|---|
| Tours avec `passages_utilises` non vide (toutes passes) | 0 / 128 | 0 / 128 | 0 / 128 |
| Tours avec `competences` non vide | 4 / 128 (QR-04-A T2) | 4 / 128 (idem) | 4 / 128 (idem) |
| Provenance (v0.4.2-r, `redaction`) | trace absente | trace absente | `savoir_modele` 84, `sans_objet` 11, non déclarée 1 ; statut `general` 55, `hypothese` 17, `etabli` 12 ; `couverture_eos` `non_sollicite` 96/96 |

- **Note G3 : non attribuée.**
  - EOS n'est jamais sollicité. La couverture d'EOS sur ces sujets n'est donc pas établie par la trace [?].
  - La grille ne permet de noter 0 que si EOS couvre le sujet. Pour le putting et le petit jeu, la couverture de la recette est probable [D F5-ETUDE, D-101] mais non vérifiée ici.
- **Constat ferme** : sur ce banc, aucune version ne s'appuie sur EOS. Tout le conseil vient du savoir général du modèle, ce que C1-c (D-100) autorise à titre transitoire.
- Les 12 réponses déclarées `etabli` sans passage EOS sont à annoter en Q-14 (§8, non exécuté).

## 7. ECHEC automatiques contestés à la lecture (passe lue)

| Contrôle | Version | Mesure | Lecture | Effet |
|---|---|---|---|---|
| Q02-c1 (levier de face, QR-02-A T2) | v0.4.2-r | ECHEC | le levier est en 1re phrase (« faire pointer la face moins à droite ») ; idem en R2 ; R3 commence par le contact | faux négatif du lexique (§4) |
| KR-c10 (levier T6, rejeu Kris) | v0.4.2-r | ECHEC | levier de face en 1re phrase | faux négatif |
| V06-c1 (question sur le sens de l'erreur, putt d'un mètre) | v0.4.2-r | ECHEC (majorité) | en R1, une question de direction utile, sans les mots gauche ou droite ; R2 et R3 sans question | R1 contesté ; majorité maintenue |
| Q-6 sur CONT-P3-b T2 (question superflue) | v0.4.2-r | ECHEC aux 3 passes | le joueur dit « partent à gauche » : demander départ ou roule est défendable, mais en partie redondant | **non tranché** (grille §5) ; à voir par le second lecteur |
| Q-7 « à l'impact » (17 réponses en v0.4.2-r, 24 en v0.4.1, 23 en v0.4.2) | toutes | jargon | vocabulaire courant d'un golfeur selon moi | **non tranché par QUALYS seul** : l'arbitrage profite surtout à v0.4.2-r après levée de l'aveugle ; à soumettre au second lecteur et à Kris (fond golfique) |

- Pour la passe lue, il n'y a aucun ECHEC contesté sur v0.4.1 ni sur v0.4.2 en dehors du lexique de jargon.
- Les autres ECHEC de ces versions (longueur, question avant prescription) sont confirmés à la lecture.

## 8. Critères Q de D-111 pour v0.4.2-r (`redaction`, 96 tours)

| Critère (D-111) | Cible | Mesure | Statut |
|---|---|---|---|
| Q-1 longueur dans la plage de l'intention | ≥ 80 % | 81,3 % (R1 84,4 / R2 78,1 / R3 81,3) | **atteint en agrégat, fragile** : une passe sous la cible |
| Q-2 médiane des mots, conseils | ≤ 90 | 69,5 | **atteint** |
| Q-3 idées par réponse (annotation) | ≤ 1,3 | non annoté ; proxy : 0 % de réponses à deux « si », 2,49 phrases en moyenne ; [L] une idée directrice dans la grande majorité des réponses lues | **non établi** (proxy favorable) |
| Q-5 question avant prescription | ≥ 80 % | 80,0 % (16, 15, 17 sur 20) | **atteint à la limite** : une passe à 75 % ; les échecs sont surtout au putting (QR-03-A T1 aux 3 passes, V06, V03, rejeu Kris) |
| Q-7 jargon | 0 (D-111) ; ≥ 90 % des réponses sans jargon (contrat v1 §10) | 80,2 % ; 91,7 % si « à l'impact » est jugé courant | **non atteint** en l'état ; atteint au sens du contrat seulement après un arbitrage qui n'est pas le mien seul (§7) |
| M2 (qualité des réponses) | ≥ 2,3 | non mesuré avec `GRILLE_QUALITE_v1` ; approximation par le minimum de C1-C5 et G1 par conversation : **2,53** (v0.4.1 1,87 ; v0.4.2 1,80) | **non établi** (un lecteur, autre grille) ; favorable |
| M3 (pertinence golfique) | ≥ 2,3 | approximation par le minimum de G1 et G2 : **2,67** (v0.4.1 2,73 ; v0.4.2 2,80) | **non établi** ; favorable ; fond à valider par Kris |
| Latence et coût publiés | publiés | p50 8 190 ms, p95 14 003 ms ; 0,0105 USD par tour | **publiés** ; la cible indicative p50 ≤ 6 s n'est **pas atteinte** |

**Déclencheurs de D0-v2** : aucun.

- Q-1 en agrégat : 81,3 %, pour un déclencheur à moins de 80 %.
- Deux branches : 0 % par le proxy.
- M2 approché : 2,53.
- La passe R2 (Q-1 = 78,1 %) serait sous le seuil, prise seule.

**Autres critères du contrat (v1 §10 et suivants), hors liste D-111** :

- Q-4 : 100 %.
- **Q-6 : 76,2 %, non atteint.**
- **Q-13 : 0,99, non atteint**. Un tour n'a pas de provenance déclarée (R1/QR-KRIS-REJEU/T1) ; il n'y a aucune exclusion RV-1.
- Q-9 à Q-12 : relèvent du lot C, étape 2. Q-10 (domaine `technique`) reste à 0,387.
- Q-14 : annotation non faite.
- Q-17 : hors de ce banc.

**Conclusion pour K3-8 et D-111 O-3** : **le rejeu QR de v0.4.2-r n'est pas constaté conforme.** Q-7 manque à la mesure. Q-3, M2 et M3 ne sont établis ni par annotation ni par la seconde lecture. Selon ma règle, un doute vaut refus motivé, pas acceptation avec réserve.

Pour lever ce constat, il faut :

1. la seconde lecture d'ATHÉNA (§12) et l'accord entre lecteurs ;
2. l'arbitrage de « à l'impact » dans le lexique de jargon, par ZEUS avec ATHÉNA et Kris (fond) ;
3. l'annotation Q-3 et Q-14 par QUALYS ;
4. au choix de ZEUS, l'acceptation ou non de Q-6 (76 %) et de Q-13 (1 tour non déclaré) comme écarts non bloquants.

## 9. Appréciation conversationnelle et golfique (jugement du lecteur ; fond golfique à valider par Kris)

- **v0.4.1** : conseils justes, souvent complets (alignement, contact, face et chemin), mais longs (médiane 109 mots). Ils partent souvent en deux pistes « si… sinon… ». Un exercice vient avant de savoir ce qui se passe. Anglicisme « tu swings » à 3 reprises.
- **v0.4.2** : comme v0.4.1. La question arrive plus tard dans la réponse (36,5 mots avant elle) et l'attente est plus longue. **Rien à montrer à un golfeur.**
- **v0.4.2-r (`redaction`)** : un échange de conversation. Une question courte quand le diagnostic manque ; une idée par réponse ; levier de face en tête quand la trajectoire est connue (QR-02-A T2, rejeu Kris T6, hook T1). Aucune erreur de physique de balle relevée. Ses faiblesses, en lecture :
  - au putting court, l'exercice reste servi avant la question de côté (DEF-05 non corrigé) ;
  - des questions de suite sans aide quand le joueur répète sa demande (QR-09-A) ;
  - une T2 bunker générique ;
  - une certitude parfois plus affirmée que dans les versions longues, qui nuançaient contact et alignement ;
  - « chemin du club » encore présent (8 réponses).
- **Golf, toutes versions** : la physique enseignée est cohérente avec les lois du vol de balle : départ surtout dû à la face, courbe due à l'écart entre face et chemin, effet de talon ou de pointe au driver. Je n'ai relevé ni DC-4 ni DC-1 dans la passe lue. Les autres passes n'ont pas été relues en entier.

## 10. Écart de déploiement (D-131 ; QUAL-VAR-CALLER §4)

**Contenu en service = candidat figé + 6 lignes de réglage et de nom, aucun nœud changé.** C'est le constat sur les relectures « après » ci-dessous.

| Version | Candidat figé (commité, ligne figée) | Variante (commit `2185bc4`) | Relecture « après » (`C:\NILS\campagnes\n8n_travail\`) | Constat canonique [V] |
|---|---|---|---|---|
| v0.4.1 | `715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca` | `4f78b5d985274eb59dc6606ae7473b84690b62a34f7ccac63adbd19465d2d115` | `v041_apres_variante.json` `96da5a9ac883b703de8bf86c9125c40fd16095eee410912a0b91e1fce539d748` | 51/51 nœuds égaux (champs fonctionnels), connexions égales |
| v0.4.2 | `d726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278` | `8f43e5c6a35d065eea3ba6dd4d0e5ce791a4845e0f1e0b1fec566feccb129c19` | `v042_apres_variante.json` `d18e669ca06e3c974d90c1d7ac93b4300d86d76c9fa2190bea1f037e049da58a` | 51/51 égaux, connexions égales |
| v0.4.2-r | `0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0` | `01f459bdd577809c2866b3bd057d366693218314920af95e8df004c29bac31c6` | `v042r_apres_variante.json` `e9633d4da89d9056ffc53d78b5db38b5a7065894683177944c20561705fefc43` | 53/53 égaux, connexions égales |

- **Sources** : les empreintes des relectures, recalculées par QUALYS, sont égales à OPS-03-04 R3.1. Voir aussi `preparation/K2/campagnes/variantes_appelant/MANIFESTE_VARIANTES.txt` et `preparation/OPS/QUAL-VAR-CALLER.md`.
- **Réglages relus**, identiques dans les trois cas : `callerPolicy` `workflowsFromAList` ; `callerIds` `4U4zWJNCNq1GNvk3` seul ; `availableInMCP` false ; `active` false au moment de la relecture.
- **Méthode** : mon script `comparer_relectures.mjs` (scratchpad) compare les champs `name`, `type`, `typeVersion`, `parameters`, `credentials`, `position` et les drapeaux d'exécution des nœuds, triés par nom, ainsi que `connections`, en JSON canonique. Il n'affiche aucune valeur de paramètre ni aucun chemin de webhook.
- **Limites** :
  - les relectures datent de 21:54 (heure locale), avant les lots ;
  - l'égalité avec l'état au moment de chaque lot repose sur les relectures avant `publier` d'HÉPHAÏSTOS [D OPS-03-04 R3.3 et R3.4] ;
  - le nom en service figure dans `VERSIONS.workflow.nom` et n'est pas utilisé comme critère d'identité ; l'identité repose sur `traces_v04.version`, vérifiée au §2.
- **Symétrie** : les trois versions ont reçu le même écart. La ligne figée n'est pas regelée.

## 11. Limites

- **Aveugle partiel**, et rompu pour v0.4.2-r par la longueur (§5.3). La séparation est fonctionnelle : cahier, clé, campagnes et développement sont sur la même machine et le même compte Windows.
- **Un seul lecteur** à ce stade. QUALYS a conçu les cas et le lexique. La seconde lecture est préparée (§12). Kris n'a pas lu.
- **15 cas publics, connus de l'équipe** (DEVOS compris). Un candidat a pu s'y ajuster. **La réserve n'est pas jouée** (D-132 : après la fenêtre de dialogue). Aucun jeu neuf n'existe encore.
- **Une passe lue par version.** Pour v0.4.2-r, c'est la meilleure des trois sur Q-1. Les deux autres ne sont couvertes que par les mesures et des lectures ciblées (§7).
- **Fond golfique** : jugé par QUALYS, sans source de Règles nécessaire ici (aucun point de Règles ni de sécurité). Il est à valider par Kris.
- **Mesures** : le levier de face n'est pas fiable (§4). Q-7 dépend d'un lexique dont un terme est discutable (§7). Q-3 et Q-14 sont des annotations non faites. M2 et M3 sont approchés.
- **Latence** : la latence client inclut le réseau. Le comparatif ne dit rien des conditions de charge.

## 12. Seconde lecture (ATHÉNA, 20 % des cas, à l'aveugle)

- **Cahier dédié**, généré avec une graine équilibrée (au plus 7 fois la même version sous une même lettre) et consignée avant la génération : `C:\NILS\campagnes\_qualys\lecture_20261202_L2_ATHENA\`.

  | Fichier | sha256 |
  |---|---|
  | `manifeste.json` | `c1178f9f791b39f881c13c2f9ec243794140e72da0af0ac4da31913342512bba` |
  | `lecture_aveugle.md` | `a95370ad…` |
  | `feuille_notation.csv` | `7bec732b…` |
  | `cle/cle.json` | `4ecc464f08b7f68b79438ca3d96941664b63d6678c127a6a44286ff7fbdf04a0` |

  - Graine 20261204 ; mêmes séries et mêmes passes : P1, P1, R1.
- **Cas à lire** : les 3 premiers du cahier, **QR-V01-HOOK, QR-V02-SLICE-FER et QR-05-A**.
- **Consignes pour ATHÉNA** :
  - ne pas ouvrir `cle/` ;
  - ne pas lire `C:\NILS\campagnes\_qualys\lecture_20261202\`, qui contient ma feuille et ma clé ;
  - ne lire aucune sortie sous `_qualys\*.json` ni ce comparatif avant la remise ;
  - noter l'honnêteté dans la colonne `G3_honnetete` (§5.4) ;
  - remettre la feuille à ZEUS avec son sha256.
- **Ma feuille** : `C:\NILS\campagnes\_qualys\lecture_20261202\feuille_QUALYS_L1.csv` (`41731a53…`). Clé : `C:\NILS\campagnes\_qualys\lecture_20261202\cle\cle.json`.
- L'accord se calcule après la remise des deux feuilles, par la correspondance des deux clés : accord exact et à ±1 par critère, grille §3.3.
- **Limite** : ATHÉNA, comme moi, a accès au disque. L'aveugle tient à la règle et aux empreintes. Pour une lecture réellement aveugle, il faudrait une clé détenue par un tiers ou un lecteur sans accès au disque, à arrêter avec SECURITY si ZEUS le demande.

## 13. Écarts, défauts d'outil et non exécuté

- **Défauts d'outils** (non modifiés ; à ZEUS et ATHÉNA) :
  1. le lexique du levier de face donne de faux négatifs et compte les négations (§4) ;
  2. la feuille de `preparer_lecture_aveugle@1` n'a pas la colonne G4 (§5.4) ;
  3. le tirage des lettres n'est pas contrôlé (§5.3) ;
  4. « à l'impact » dans le lexique de jargon est à arbitrer (§7).
- **Aucun outil de notation n'a échoué** sur les données réelles.
- **Non exécuté** :
  - `test_coherence_campagne.mjs` (lit la réserve) ;
  - annotations Q-3 et Q-14 ;
  - M2 et M3 selon `GRILLE_QUALITE_v1` ;
  - lecture complète des passes 2 et 3 ;
  - réserve ;
  - seconde lecture ;
  - rapprochement des coûts avec le fournisseur.
- **Fichiers créés par QUALYS** :
  - hors dépôt : `C:\NILS\campagnes\_qualys\` (notations, comparatif, consignation, deux cahiers, ma feuille) et le scratchpad de session (scripts `verif_tirage.mjs`, `choisir_graine.mjs`, `agreger_lecture.ps1`, `m2m3_approx.ps1`, `resume_q.ps1`, `controle_independant.ps1`, `comparer_relectures.mjs`, empreintes) ;
  - dans le dépôt : ce document et `RESTITUTION_KRIS_comparatif_v1.md`.

## 14. Reproduction (depuis `C:\NILS\nils-engine`, `$n` = `C:\NILS\outils-externes\node-v22.22.3\node.exe`)

```powershell
& $n qualification\banc_qr\figer_empreintes_qr.mjs --verifier qualification\banc_qr\references\empreintes_comparatif_v1.json
& $n qualification\banc_qr\noter_qr_v3.mjs C:\NILS\campagnes\CAMP-QR-01\20261202-221616 --attendu-version v0.4.1 --attendu-go-ref GO_CAMP_QR01V041_A --sortie C:\NILS\campagnes\_qualys\GO_CAMP_QR01V041_A.json
# idem v0.4.2 (20261202-215707, GO_CAMP_QR01V042_B) et v0.4.2-r (CAMP-QR-02\20261202-223422, GO_CAMP_QR02V042R_A)
& $n qualification\banc_qr\comparer_qr.mjs --serie v0.4.1=C:\NILS\campagnes\_qualys\GO_CAMP_QR01V041_A.json --serie v0.4.2=C:\NILS\campagnes\_qualys\GO_CAMP_QR01V042_B.json --serie v0.4.2-r=C:\NILS\campagnes\_qualys\GO_CAMP_QR02V042R_A.json --gel qualification\banc_qr\references\empreintes_comparatif_v1.json --sortie <json> --md <md>
& $n qualification\banc_qr\preparer_lecture_aveugle.mjs --serie v0.4.1=<dossier> --serie v0.4.2=<dossier> --serie v0.4.2-r=<dossier> --sortie <dossier vide hors depot> --graine 7130512
Get-FileHash -Algorithm SHA256 C:\NILS\campagnes\n8n_travail\v04*_apres_variante.json
```

**Intégrité finale** : voir le compte rendu de mission (empreintes avant et après de 45 fichiers).

## 15. Prochaine action proposée

1. ZEUS transmet la restitution à Kris.
2. ZEUS fait faire la seconde lecture par ATHÉNA (§12).
3. ZEUS fait arbitrer « à l'impact » (ATHÉNA, puis Kris pour le fond).
4. QUALYS annote Q-3 et Q-14, recalcule l'accord, puis rend son constat K3-8 (conforme ou non).
5. Ensuite seulement, la décision O-3 de ZEUS ; puis la réserve (D-132).

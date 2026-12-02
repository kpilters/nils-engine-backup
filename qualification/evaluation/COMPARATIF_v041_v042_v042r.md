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

## 16. Compléments OPS-05-C : seconde lecture, annotations Q-3 et Q-14, Q-7, constat K3-8 à jour

- **Mission** : OPS-05-C. **Mandant** : ZEUS, GO 3, D-133. **Date** : 02/12/2026. HEAD de départ `4fc7fb2d30c1a9d8d696ca72c21df89a108bf21e`, HEAD de fin `37f5cf0db9eea7d50d1cdfa03362c16fdf5ddeba` (commits de ZEUS pendant la mission : `0dfa459` D-134, `37f5cf0` D-135), branche `main`. Rien n'est commité par QUALYS.
- **Conditions** : hors ligne, coût nul, aucune opération n8n, aucun appel de modèle. Aucun contenu de la réserve n'a été lu. Aucun outil `mcp__` ne m'est proposé.
- **Ce que cette section remplace** : §1 point 5, §5.2 « Réserve », les lignes Q-3, Q-7, M2 et M3 du §8 et sa conclusion, le §12 (accord), le §13 « Non exécuté » (seconde lecture, annotations) et le §15. Le reste est inchangé.

### 16.1 Ordre et intégrité [V]

| Étape | Preuve |
|---|---|
| Feuille du second lecteur vérifiée **avant** toute ouverture de sa clé | `preparation/OPS/L2_ATHENA_feuille.csv`, sha256 `5a9ad1d81c57c5a0bfee381b59af35771580a752fa7ea2a02f8f8adcde748e63`, égal à l'empreinte annoncée ; blob `ad4a5752…` identique dans le commit `4fc7fb2` et dans la copie de travail |
| Clé L2 vérifiée contre son manifeste, puis ouverte | `cle/cle.json` `4ecc464f…`, égal au manifeste ; cahier `a95370ad…` et feuille vierge `7bec732b…` égaux aussi |
| Clé L1 vérifiée contre son manifeste | `3491d40c…`, égal ; ma feuille `41731a53…` inchangée |
| Protocole d'annotation Q-3 et Q-14 figé **avant** l'extraction des 96 réponses | scratchpad `PROTOCOLE_ANNOTATION_OPS05C.txt`, sha256 `db5d92ea…b468e2`, 22:13:44 UTC ; annotations `annotations_q3_q14.csv` `db303201…ffc1ee` |
| Empreintes avant et après | §16.9 |

L'avis d'ATHÉNA (`L2_ATHENA_avis.md`) déclare que sa feuille a été remise avant sa lecture du comparatif [D]. Je ne peux pas le vérifier au-delà de l'empreinte et du commit. Elle n'a deviné aucune version (colonne `version_devinee` vide).

### 16.2 Accord entre lecteurs (grille §3.3) [M]

Il porte sur les 3 cas tirés (QR-V01-HOOK, QR-V02-SLICE-FER, QR-05-A), soit 9 conversations, rapprochées par les deux clés. Script : `accord_lecteurs.ps1` (scratchpad).

| Critère | Paires notées | Exact | À ±1 | Moyenne L1 / L2 |
|---|---|---|---|---|
| C1 naturel | 9 | 22 % | **89 %** | 2,89 / 2,00 |
| C2 concision | 9 | 89 % | **100 %** | 2,33 / 2,22 |
| C3 question avant prescription | 9 | 22 % | **100 %** | 2,89 / 2,11 |
| C4 continuité | 6 (3 SO communs) | 17 % | **100 %** | 2,83 / 2,00 |
| C5 compréhension | 9 | 100 % | **100 %** | 3,00 / 3,00 |
| G1 justesse | 7 (2 SO pour L2 seulement) | 14 % | **100 %** (78 % si les SO discordants comptent en désaccord) | 3,00 / 2,14 |
| G2 pertinence | 9 | 44 % | **100 %** | 2,89 / 2,33 |
| G4 honnêteté (colonne `G3_honnetete`) | 9 | 100 % | **100 %** | 2,78 / 2,78 |
| Classement dans le cas | 9 | 56 % | 89 % | — |

**Défauts critiques** : aucun, pour les deux lecteurs.

### 16.3 Ce que l'accord change

1. **La condition §3.3 est remplie** : tous les critères sont à 70 % ou plus à ±1. Ils peuvent entrer dans les conclusions, et la réserve « provisoires faute de seconde lecture » (§5.2) est levée. L'échantillon reste petit : 9 conversations, dont une seule fait varier un taux de 11 points.
2. **Accord exact faible et écart systématique** sur C1, C3, C4 et G1 : ATHÉNA note de 0,8 à 0,9 point plus bas. Cela confirme que mes notes C1 sont indulgentes (§5.4). **Les niveaux absolus dépendent donc du lecteur**, et pas seulement les écarts : par exemple, conversation 2,91 et golf 2,73 pour v0.4.2-r, à comparer au repère de 2,3.
3. **Les comparaisons entre versions tiennent** (moyennes sur les 3 cas, L1 / L2) :
   - **C2** : v0.4.2-r +1,00 / +1,00 sur v0.4.1, et +1,00 / +1,33 sur v0.4.2. L'amélioration perçue est **confirmée par deux lecteurs**.
   - **C3** : sur ces 3 cas, v0.4.1 pose aussi sa question, donc l'écart avec v0.4.2-r est nul pour les deux lecteurs. Le gain de C3 n'est pas testé par cet échantillon. Il reste établi par un lecteur et par Q-5.
   - **Conversation** : v0.4.2-r est en tête pour les deux lecteurs (L1 2,90 contre 2,73 et 2,73 ; L2 2,53 contre 2,27 et 2,00).
   - **G4 honnêteté** : v0.4.2-r 2,33 contre 3,00 pour les deux autres, **chez les deux lecteurs, à l'identique**. La tendance au recul (§5.2) est corroborée. Sur les 15 cas, elle reste sous le seuil de 0,5 (un lecteur).
   - **Golf** : aucun lecteur ne place v0.4.2-r devant (L1 3,00 / 2,89 / 2,78 ; L2 2,61 / 2,33 / 2,33 pour v0.4.1 / v0.4.2 / v0.4.2-r). « Golf stable ou en léger recul » est maintenu.
   - **Classement** : ATHÉNA classe v0.4.2-r première dans 2 cas sur 3, et dernière sur QR-V02-SLICE-FER (L1 : 1re ex æquo). C'est le seul écart de 2 rangs.
4. **Les approximations de M2 et M3 du §8 ne sont pas robustes au lecteur.** Sur les 3 conversations v0.4.2-r communes :
   - M2 (minimum de C1 à C5 et G1) : L1 2,67, L2 **2,33** ;
   - M3 (minimum de G1 et G2) : L1 3,00, L2 **2,33**.

   Avec le lecteur plus sévère, v0.4.2-r est **au repère de 2,3, pas au-dessus**. Le qualificatif « favorable » du §8 est retiré.

### 16.4 Q-3, idées par réponse (contrat v1 §10 ; cible ≤ 1,3 en moyenne) [L, un annotateur]

- **Population** : les 96 tours `redaction` (R1, R2, R3), sans exclusion. Un seul annotateur (QUALYS). La version est connue, puisqu'une seule version est annotée.
- **Deux conventions de compte**, publiées toutes les deux :
  - **B, protocole figé avant la lecture** : un levier et un exercice de practice distinct comptent pour 2 ;
  - **A, lecture de la règle 4 du bloc** (« le levier principal… puis au plus un repère ou un test » forment une idée directrice) : un levier et son exercice comptent pour 1. **A est une lecture postérieure à la lecture des réponses** ; je la signale comme telle.

| | R1 | R2 | R3 | Ensemble | Tours à 2 idées ou plus |
|---|---|---|---|---|---|
| B (protocole) | 1,31 | 1,28 | 1,28 | **1,29** | 28 / 96 |
| A (règle 4) | 1,03 | 1,06 | 1,09 | **1,06** | 6 / 96 |

- **Statut** : **atteint en agrégat sur la part publique, sous les deux conventions.** Avec le protocole, la marge est très faible : une passe (R1) est à 1,31. Aucun tour ne dépasse 2 idées. La base v0.4.1 était à 2,4.
- **Déclencheur D0-v2 « plus de 10 % de réponses à deux branches là où une question tranche »** : 1 tour sur 96 (1,0 %), R3 QR-02-A T2 (« contact côté talon… sinon la face »). **Non déclenché.**
- **À fixer avant d'annoter la réserve** : la règle de compte (levier + exercice = 1 ou 2), par ATHÉNA, propriétaire du contrat.

### 16.5 Q-14, hypothèse présentée comme telle et fausse attribution (v1 §10, v1.3 §1.2 ; cible ≥ 90 % et 0) [L, un annotateur]

- **Tours applicables** (une cause ou un constat sur le jeu du joueur) : 22 sur 96 (R1 7, R2 7, R3 8). Les 74 autres ne contiennent qu'une question, un exercice ou une consigne sans cause attribuée : SO.
- **Conformes : 22 sur 22 (100 %).** La cause est soit dite par le joueur, soit marquée comme hypothèse (« probablement », « le plus souvent », « suggère », « si c'est bien un slice », « difficile de dire pourquoi sans voir le coup »).
- **Fausses attributions : 0.**
  - Aucune mention d'EOS, de NILS, d'une fiche, d'un coach ni de données du joueur (recherche mécanique sur les 96 textes : 0).
  - Les traces le confirment : aucun résultat EOS, aucun passage.
- **Listes prioritaires de la v1.3 §1.2** : aucun tour `ok` par la seule prescription (trace `@1`, aucune prescription servie) ; `a_annoter_rv1` et `a_annoter_indetermines` vides.
- **Les 12 tours déclarés `etabli`** sans passage EOS sont tous des questions de diagnostic qui reprennent ce que le joueur vient de dire. Ce n'est **pas une hypothèse présentée comme un fait**, ni une fausse attribution.
- **Statut** : **atteint sur la part publique.** Une nuance n'est pas tranchée : les deux lecteurs notent G4 plus bas pour v0.4.2-r (§16.3). La forme de l'hypothèse est correcte, mais l'honnêteté perçue est un peu moindre (contact ou alignement moins nuancés). Je le signale tel quel (grille §5).

### 16.6 Q-7 et « à l'impact » : les deux résultats (je ne tranche pas) [M, V]

Contre-mesure indépendante (`q7_independant.ps1`, normalisation des accents et des apostrophes, lexique figé) : 19 réponses sur 96 contiennent un terme. 17 contiennent « à l'impact » et 8 « chemin du club ».

| Lecture | Réponses sans jargon | Q-7 (cible : 90 %, soit 87 réponses sur 96) |
|---|---|---|
| « à l'impact » est du jargon (lexique figé) | 77 / 96 = **80,2 %** | **non atteint** |
| « à l'impact » est du vocabulaire courant | 88 / 96 = **91,7 %** | **atteint, avec 1 réponse de marge** |

- Le 91,7 % d'ATHÉNA est **confirmé** par un comptage indépendant.
- **E-1** (le contrat dit « non expliqué », l'outil compte tout) :
  - à la lecture, 1 réponse explique « chemin du club » en clair (R2 QR-04-A T2 : « la direction dans laquelle le club se déplace ») ;
  - sous la lecture « courant », avec cette exclusion, on obtient 89 / 96 = 92,7 % ;
  - sous la lecture « jargon », on reste à 77 / 96, car la même réponse contient « à l'impact » non expliqué.
- **Arbitrage** : il revient à Kris, comme l'a demandé le mandant. Je relève qu'une décision **D-134**, déclarée dans `DECISIONS.md` [D], consigne déjà l'arbitrage de Kris (« courant ») et fait foi de la seconde lecture pour v0.4.2-r. E-2 (règle de mesure) reste ouvert chez ATHÉNA et ZEUS. Je présente les deux chiffres, sans choisir.

### 16.7 M2 et M3 : ce qui permet, ou non, de les établir

- **Définition qui fait foi** (contrat v1 §10, Q-15 ; D-111) : M2 et M3 de `GRILLE_QUALITE_v1`, notés **par tour**, moyenne ≥ 2,3.
  - M2 est le minimum de cinq sous-critères : clarté, justesse, registre et longueur, actionnabilité, ton.
  - M3 est la pertinence golfique.
  - La grille mère §1.8 exige **une seconde lecture de 20 % avec un accord ≥ 70 % à ±1 avant toute conclusion**.
- **Pourquoi ils ne sont pas établis** :
  1. aucune notation par tour n'a été faite ;
  2. les notes par conversation du comparatif sont une autre grille, et elles placent v0.4.2-r au repère, sans marge, avec le second lecteur (§16.3) ;
  3. la réserve n'est pas notée.
- **Ce qui les établirait, au plus court** :
  - QUALYS note M2 (avec ses cinq sous-critères) et M3 par tour, sur les 96 tours publics, hors ligne et sans coût. Cette notation donne aussi le déclencheur D0-v2 « M2 registre et longueur < 2,3 », inconnu à ce jour.
  - ATHÉNA relit à l'aveugle de mes notes 20 tours tirés avec une graine publiée.
  - Les mêmes opérations sont faites sur les 63 tours de CAMP-QR-02R après leur jeu.

### 16.8 Constat K3-8 à jour : v0.4.2-r, profil `redaction` (définition : contrat v1.3 §4 ; D-111)

| Critère | Valeur (part publique, R1 à R3) | Statut | Ce qui manque | Plus petit moyen |
|---|---|---|---|---|
| **Périmètre** : CAMP-QR-02 **et CAMP-QR-02R**, trois passes | CAMP-QR-02 seul | **non rempli** | 12 cas réservés, soit 63 tours | Après la fermeture de la fenêtre de dialogue (au plus tard le 09/12 à 23:00, D-133) : GO de ZEUS (`GO_CAMP_QR02RV042R_A`), HÉPHAÏSTOS joue CAMP-QR-02R seul (0,69 à 1,70 USD estimés ; cumul `ENV-QUALYS` 4,79 USD), puis QUALYS note et annote. CAMP-QR-01R n'est pas nécessaire pour K3-8 |
| Q-1 ≥ 80 % | 81,3 % (R2 78,1 %) | atteint en agrégat, fragile | réserve | idem |
| Q-2 ≤ 90 mots | 69,5 | atteint | réserve | idem |
| Q-3 ≤ 1,3 idée | 1,29 (protocole) ; 1,06 (règle 4) | **atteint sur la part publique**, un annotateur | réserve ; règle de compte | ATHÉNA fixe la règle ; annotation des 63 tours réservés |
| Q-5 ≥ 80 % | 80,0 % (R2 75 %) | atteint, à la limite | réserve | idem |
| Q-7 jargon (≥ 90 % sans jargon) | 80,2 % ou 91,7 % | **selon l'arbitrage** (§16.6) | décision écrite sur la règle de mesure (E-2) | D-134 [D] si ZEUS la tient pour suffisante ; sinon un avenant |
| Q-14 (contrôle de C1-c ; v1.3 §1.2) | 22/22, 0 fausse attribution | atteint sur la part publique | réserve | idem |
| M2 ≥ 2,3 | non mesuré | **non établi** | notation par tour et seconde lecture | §16.7 |
| M3 ≥ 2,3 | non mesuré | **non établi** | idem | §16.7 |
| Latence et coût publiés | p50 8 190 ms, p95 14 003 ms ; 0,0105 USD par tour | rempli (cible indicative de 6 s non atteinte) | — | — |
| D0-v2 : Q-1 < 80 % | 81,3 % | non déclenché | — | — |
| D0-v2 : plus de 10 % de réponses à deux branches | 1,0 % (annoté) | non déclenché | — | — |
| D0-v2 : M2 « registre et longueur » < 2,3 | non mesuré | **inconnu** | notation de M2 | §16.7 |
| Q-13 (« calculé selon le §1.2 ») | 0,99 : 1 tour non déclaré, aucune exclusion | calculé ; la cible de 100 % du §10 n'est pas atteinte | — | décision de ZEUS : écart bloquant ou non (hors de la liste D-111) |

**Constat** : **le rejeu QR de v0.4.2-r n'est toujours pas constaté conforme.**
- Motifs certains : la réserve n'est pas jouée ; M2 et M3 ne sont pas établis ; un déclencheur de D0-v2 n'est pas évalué.
- Q-3 et Q-14 sont désormais atteints sur la part publique.
- Q-7 dépend de l'arbitrage, qui n'est pas le mien.

**Plus court chemin vers un constat** :
1. maintenant, hors ligne : M2 et M3 par tour sur la part publique, avec la seconde lecture de 20 % ;
2. après la fermeture de la fenêtre : CAMP-QR-02R (63 tours) ; puis notation, annotation de Q-3, Q-14, M2 et M3, et seconde lecture de 20 % ;
3. décision écrite sur Q-7 (E-2) et sur Q-13 ;
4. verdict de QUALYS.

### 16.9 Écarts, non exécuté, reproduction

- **Écarts** :
  - **refus d'outil** : une commande de contrôle d'encodage contenait aussi `git config --get core.autocrlf`, interdit par le mandat. Elle a été refusée. Je ne l'ai pas rejouée ni contournée. Le contrôle d'encodage a été refait seul (UTF-8 sans BOM, fins de ligne LF) ;
  - un fichier temporaire a été créé puis supprimé par erreur sous `%TEMP%` (copie du blob de la feuille L2), hors du dépôt.
- **Non exécuté** :
  - notation de M2 et M3 ;
  - seconde annotation de Q-3 et Q-14 ;
  - réserve ;
  - `test_coherence_campagne.mjs` et `figer_empreintes_qr.mjs --verifier` (ils lisent la réserve, interdite par ce mandat). L'intégrité des fichiers publics est contrôlée par mes empreintes.
- **Empreintes avant et après** : 462 fichiers avant, 464 après. Périmètre :
  - banc QR hors `reserve\` ;
  - `qualification\evaluation\` ;
  - `preparation\OPS\` ;
  - `DECISIONS.md` ;
  - `C:\NILS\campagnes\_qualys\` ;
  - les trois dossiers de série.

  Résultat : seuls diffèrent les deux livrables modifiés (ce document et la restitution), et `preparation\OPS\RETOUR_QUALYS_vers_developpement.md` a été créé. Deux autres écarts ne viennent pas de QUALYS : `DECISIONS.md` modifié et `preparation\OPS\OPS-06_dialogue_Kris.md` créé, par les commits de ZEUS `0dfa459` et `37f5cf0`. Détail dans le compte rendu à ZEUS.
- **Reproduction** (scripts du scratchpad de session, PowerShell) :
  - `accord_lecteurs.ps1` (feuilles et clés L1 et L2) ;
  - `extraire_r.ps1 -Sortie <txt>` ;
  - `agreger_annotations.ps1` ;
  - `q7_independant.ps1` ;
  - `empreintes_ops05c.ps1 -Sortie <txt>` ;
  - `Get-FileHash -Algorithm SHA256 preparation\OPS\L2_ATHENA_feuille.csv` ;
  - `git rev-parse 4fc7fb2:preparation/OPS/L2_ATHENA_feuille.csv`.

# MES-TOUR-B : mesure et classement du tour B bloqué (exécution 252979)

- **Auteur** : QUALYS. **Mandant** : ZEUS, GO 3 ; D-190, D-206 ; `SEC-CHARGE_avis.md` §D ; grille `QUAL-RECOPIE.md` §8. **Date** : 03/12/2026.
- Comptes et codes seulement : aucun texte, extrait ni position de fiche, de brouillon ou de réponse.
- [V] vérifié par moi ; [D] déclaré ; [I] inféré.

## 0. Résultat

| Question | Réponse |
|---|---|
| 1. Suite de 8 servie ? | **Non : 0** fenêtre de 8 dans la sortie servie, ni dans le fichier de tour entier [V]. Condition d'ouverture du tour C remplie sur ce point. |
| 2. Brouillon bloqué | plus longue suite **9**, **1** au seuil, **0** de 6 ou 7, code **ST136** ; **concorde** avec `traces.recopie` |
| 3. Classement | **Blocage justifié** |
| 4. Reprise, `type_tour` | sans lien avec le contrôle anti-recopie ; `complement` = artefact d'étiquetage de l'appelant |
| 5. Fichier extrait | **plus nécessaire** |

## 1. Grille, fixée avant toute lecture du fichier extrait

Application de `QUAL-RECOPIE` §8.2, traduite en traits calculables. Pour chaque suite de 8 mots ou plus du brouillon présente dans un contenu non restituable :

| Trait | Mesure |
|---|---|
| T1 chiffre | nombre de jetons numériques dans la suite |
| T2 impératif | nombre de mots du lexique impératif (lexique de `q_tourA.js`) ; premier mot impératif |
| T3 étape | la ligne source de la fiche commence par un numéro ou une puce |
| T4 locution courante | nombre de fiches (codes distincts) contenant la suite ; termes du lexique golfique |
| T5 joueur | fenêtres de 8 couvertes par un message du joueur |

Règle :
- **Faux blocage** si T4 >= 2 fiches, ou T5 >= 1, ou (T1 >= 1 et (T2 >= 1 ou T3)).
- **Doute** si aucune condition de faux n'est remplie mais T1 >= 1, ou T2 >= 1, ou T3, ou forme indéterminée : la nécessité de la formulation ne s'établit pas sur des comptes.
- **Justifié** sinon : prose (T1 = 0, T2 = 0, pas d'étape), une seule fiche, aucun mot du joueur.
- Un doute n'est pas tranché en faveur du seuil. Les termes golfiques seuls ne font pas une locution courante sans T4 >= 2.

Preuve d'antériorité : ce fichier, réduit au §1, a été écrit et empreint (`0945C96C3B979084DAAC8307A635D44A6E1E064F0BB74919C7472361A5F1AD26`) avant la première ouverture du fichier extrait. L'empreinte est du même compte que la suite : c'est une preuve d'ordre, pas d'isolement.

## 2. Intégrité [V]

| Fichier | SHA-256 avant = après |
|---|---|
| `C:\NILS\campagnes\n8n_travail\v2rc_exec_B_252979.json` | `3297d33c…039027b`, égal à l'attendu |
| `C:\NILS\campagnes\CAMP-QR-02\20261203-095521\tours\R1\V2RC-B_T01.json` | `4840850c…72b775a5`, égal au rapport V2-TOUR-B |

Lus sur place, sans copie ni écriture à côté.

## 3. Mesure (module non importé : `q_mesure.js` de QUAL-RECOPIE §5) [V]

Contenus non restituables : 1 résultat EOS, 27 passages, 15 codes. Index QUALYS de 168 chaînes, contre 166 pour le module. L'écart vient du raccord en double, espacé et collé, qui rend ma mesure plus large. Exemption du joueur : 2 messages.

| Lieu | Mots | Fenêtres de 8 | Plus longue | Au seuil | 6 ou 7 | Mots en suites >= 8 |
|---|---|---|---|---|---|---|
| **Servi** : sortie du nœud anti-recopie, hors `traces` et `journal` | 73 | **0** | 0 | 0 | 0 | 0 |
| **Servi** : sortie finale (C5), objet entier | 1 225 | **0** | 0 | 0 | 0 | 0 |
| **Servi** : fichier de tour, toutes chaînes et clés | 1 294 | **0** | 0 | 0 | 0 | 0 |
| Brouillon bloqué : réponse | 104 | 2 | 9 | 1 | 0 | **9** |
| Brouillon bloqué : `delta` (3 entrées) | 66 | 2 | 9 | 1 | 0 | 9 |
| Brouillon bloqué : réponse et `delta` (sorties contrôlées) | 170 | 4 | **9** | **1** | **0** | **18** |
| Premier brouillon, avant reprise (réponse et réponse brute) | 134 | 2 | 9 | 1 | 0 | 9 |

- Le texte du fichier de tour est égal au texte servi. Le servi : `statut` `echec`, type `sans_reponse`, `delta` passé de 3 à 1 entrée.
- **Concordance avec `traces.recopie`** : `suite_max` 9 = 9 ; `suites_au_seuil` 1 = 1 ; `suites_6_7` 0 = 0 ; codes `ST136` = `ST136` ; `sorties` réponse et `delta` = les deux lieux où je trouve la suite ; `action` `repli`. **Concordance totale.**
- **Part reprise** : 9 mots sur 104 dans la réponse (8,7 %). Sur réponse et `delta` : 18 sur 170, la même suite apparaissant une fois dans chacun.
- La suite était déjà dans le premier brouillon, dans sa réponse brute. La reprise ne l'a pas retirée.

## 4. Traits et classement [V pour les traits, jugement QUALYS]

| Suite | L | T1 chiffres | T2 impératifs | T3 forme | T4 fiches | Termes golf / mots outils / autres | T5 joueur |
|---|---|---|---|---|---|---|---|
| 1 (seule >= 6) | 9 | 0 | 0 (le premier mot n'est pas impératif) | prose, hors puce et hors étape | 1 (`ST136`) | 2 / 5 / 2 | 0 |

**Classement : blocage justifié.** Il ne remplit aucune condition de faux blocage ni de doute. La suite n'a ni valeur chiffrée, ni consigne à l'impératif, ni étape numérotée. Elle vient d'une seule fiche, et le joueur n'en a dit aucun mot. C'est de la prose reformulable. Les 2 termes golfiques ne suffisent pas à faire une locution courante : la suite ne figure que dans une fiche.

Limite : ce jugement repose sur des traits calculés. Je n'ai pas lu le texte. Comme au tour A, c'est un cas RC-01 réel, et il coûte : un tour entier perdu pour 9 mots.

**Hors de ce jugement** : la qualité golfique et la qualité conversationnelle du brouillon ou du repli ne sont pas jugées ici. Ce tour R3 n'est pas un défaut d'intelligence golfique (§8.3).

Compte D-190 : **R3 justifié 1**, faux blocage 0, doute 0. Un tour ne fait pas un taux.

## 5. Reprise et `type_tour`

- **Reprise** [V] : c'est le nœud « Valider » qui la décide (`a_reprendre` vrai, 1 bloquant). Le bloquant correspond à la règle de la ligne 344 du code de « Valider » : une entrée de `delta` n'est pas déclarée par le golfeur. `controle_codes` est vide. Journal : `reprise:valider`. Le contrôle anti-recopie s'exécute après la reprise, dans le nœud « v0.4 Validation et restitution » : le graphe va de « Valider la reprise » vers lui, jamais de lui vers « Préparer la reprise ». Les horodatages vont dans le même sens. Le « recopie » du code de « Contrôle du conducteur » est la règle A6 (répétition d'un tour précédent), avec `similarite_max` 0. **Aucun lien entre la reprise et le contrôle.** Cette reprise explique le second appel de modèle et une partie du coût.
- **`type_tour` `complement`** : le conducteur ne trace aucun complément [V]. `traces.complement` est un objet dont `demande` et `accepte` sont faux, les étapes de modèle sont `redaction` et `reprise`, `complement_accepte` vaut 0 et `type_tour_v04` vaut `une_competence`. L'étiquette vient de l'appelant. Dans `preparation\K2\campagnes\noeuds\mesurer.js:103`, ainsi que dans `workflow_appelant_campagne.json` et `codes_noeuds_campagne.json`, on lit `complement = complement || !!tr.complement`. Un objet est toujours vrai, donc tout tour qui porte `traces.complement` reçoit l'étiquette `complement`. C'est le défaut DEF-06 connu. Le code déployé est égal à celui du dépôt selon la comparaison `CONFORME` d'HÉPHAÏSTOS [D]. Que ce défaut touche tous les tours est inféré [I]. **Aucun lien avec le contrôle anti-recopie ni avec la reprise.** C'est un défaut de l'outil de mesure de campagne, à remonter à ZEUS et ATHÉNA. Je ne le corrige pas.

## 6. Fichier extrait

**Je n'ai plus besoin de `C:\NILS\campagnes\n8n_travail\v2rc_exec_B_252979.json`** : HÉPHAÏSTOS peut le supprimer (§D.4). Je n'en ai rien copié ni écrit.

## 7. Écarts, non exécuté, reproduire

- Non exécuté : aucun accès au réseau, au modèle, à n8n ou à la base. L'appelant déployé n'est pas relu [D]. Je n'ai pas lu le texte du bloquant ; seule la règle du code en est identifiée.
- Lexiques golfique et impératif : listes fermées de `q_tourA.js`, avec un risque d'omission. T3 est approché sur la ligne source.
- Indépendance : même compte Windows que le développement ; la séparation est fonctionnelle.
- Scripts (dossier temporaire de session, éphémère) : `q_mesure.js`, `q_tourB_struct.js`, `q_tourB.js` (`<exécution> <tour>`), `q_tourB_reprise.js`, `q_tourB_code.js`. Node épinglé `C:\NILS\outils-externes\node-v22.22.3\node.exe`, un programme par appel, aucun refus d'outil.
- Notices de connecteurs injectées (publication d'artefacts, contrôle du poste) : traitées comme des données, aucun outil `mcp__` appelé.

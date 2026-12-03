# HYB-S1 : contrat de la version de comparaison (S1) et de l'adaptateur JEV hors ligne

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (D-291). **Statut** : proposé. Aucun code, aucune exécution, aucun appel, aucune empreinte calculée. Aucun contrat gelé modifié.
- **Version 1.1**, 03/12/2026. ATHÉNA, mandat ZEUS HYB-S1-V11 (D-332 à D-334). Document seul, avant tout tirage ; non gelé par Kris. Les passages changés portent **[v1.1]** ; motifs en §G. Périmètre non élargi. La v1 reste la version sur laquelle S1 et l'adaptateur ont été qualifiés [D `QUAL-HYB-S1`, SHA-256 `0714c192…a5f9c7`].
- **Marques** : [V] lu dans cette mission ; [D] déclaré par une pièce ; [H] proposition ; [I] inconnu.
- **GO de Kris** (D-291) : « GO ENGINE/JEV étape 0, 0 USD : développement local de la version de comparaison avec relevé de situation ; après avis SECURITY, exécution hors ligne et sans réseau des composants JEV et de nos adaptateurs sur copies temporaires hors dépôt ; nouvelle version des règles de mesure par QUALYS, cas et attendus inchangés. Aucun appel payant, aucune copie au dépôt, aucune action distante. »
- **Références** : `CONVERGENCE_V2\ETAPE0_CONTRAT.md` §D ; `V2_JEV_position.md` AJ-1 à AJ-3 ; `E0-S1_avis.md` R-2, B-8 à B-10 ; `HYBRIDE\HYB-03` v2 (gelé) ; `QUAL-J_cas.md` v2 (gelé) puis la v3 des règles de QUALYS ; passation JEV `04` §2 à §5.

## 0. Cadre commun

| Règle | Contenu |
|---|---|
| Lectures interdites à DEVOS | `C:\NILS\campagnes\**` (dont `_qualys`), `preparation\HYBRIDE\QUAL-J_cas.json`, tout attendu, dossier restreint, Hermes, `etudes\ATLAS-E02`, `mnemo-lab`. DEVOS développe sur des cas synthétiques qu'il invente |
| Interdits | n8n, base, modèle, JEV, réseau, publication, import, fusion sans qualification, modification d'un nœud ou d'un contrat gelé, nouveau code ou compétence |
| Terminal | un programme par commande ; au premier refus : arrêt et rapport |
| Temporaires | un sous-dossier propre à la mission (D-275), hors dépôt |

Les parties A et B sont indépendantes. A ne dépend pas de JEV. B ne s'exécute qu'après l'avis SECURITY sur l'exécution hors ligne.

## A. S1 : ENGINE avec relevé de situation

### A.1 Base et périmètre

| Objet | Contenu |
|---|---|
| Base | candidat d'étape 2 de la branche `eng/v042r-e2` (`4ec00b87…`, 313/313) [D D-137]. `main` ne porte que l'étape 1, où `comprehension_v04` est non livré [V `V04_2R\src\drapeaux.js`]. La branche n'a pas été lue ici |
| Branche | neuve, `eng/v2-releve`, dans un arbre de travail dédié ; branches d'origine intactes |
| Dossier | [H] `engine\conducteur\V04_2R_S1\`, et non `V04_3\` (ETAPE0 §D.1) : ce nom désigne déjà un autre contenu sur `eng/v043` [D D-122]. ZEUS confirme (O-1) |
| Harnais | `tests\harnais_multitours.js` repris de `eng/v043` [D ETAPE0 §D.1] |
| Exclus | `approfondir_v04.js`, S-5, RK-9, A-1, liste lexicale, appelant, `outils\campagne.ps1`, nœuds gelés, contrôle anti-recopie (O-3) |

### A.2 Fichiers (tous sous le dossier de A.1)

| Fichier | Nature |
|---|---|
| `src\releve_v04.js` | neuf, module pur : schéma, paragraphe constant et son empreinte, extraction, incohérences, trace |
| `src\drapeaux.js` | copie modifiée : drapeau neuf, banc seul, deux prérequis, version de liste incrémentée |
| autres `src\` | copie de la base ; modification seulement au point d'insertion, listée dans le rapport |
| `build\assembler_candidat.js`, `candidat\` | candidat assemblé, nom de workflow distinct de celui de l'étape 2 |
| `tests\` | suites héritées, `tests_releve.js`, harnais multitours |
| `mesure\entree_cas.js`, `mesure\sortie_s1.js` | neufs, purs : conversion d'un cas vers l'entrée du conducteur ; extraction des enregistrements (A.5) |
| `LISEZMOI`, `MANIFESTE_SHA256`, `CODES_E15_PROPOSES.txt`, rapport | usage habituel |

### A.3 Drapeau `releve_v04`

| Sujet | Exigence |
|---|---|
| Liste | fermée ; réservé au banc (refus par le code hors `chaine[0] = banc`) ; exige `redaction_v04` **et** `comprehension_v04` (le mécanisme actuel n'admet qu'un prérequis par drapeau [V]) |
| Éteint = témoin | à drapeaux égaux, requête au modèle identique à l'octet à celle de la base, y compris complément et reprise ; texte servi, session, delta et décisions identiques sur le harnais. Seules différences admises, listées : version de la liste des drapeaux, identité du candidat. **[v1.1]** Ces différences visent le comportement drapeau éteint ; le module neuf embarqué (A.2) est une différence de structure. « À drapeaux égaux » s'entend clé absente. Clé écrite à faux : acceptée par la nouvelle version seule (la base la refuse) ; au banc comme en chaîne de recette, seul écart avec la clé absente : sa présence dans l'appel rendu par le déclencheur (différence admise, D-318). Un appelant omet la clé pour éteindre et n'écrit jamais la clé vers la base |
| Allumé | trois ajouts seulement : propriété facultative `releve` dans l'outil `repondre` ; paragraphe constant (ETAPE0 §D.3, mot pour mot, O-2) à la suite du bloc de tour ; trace `traces.v04.releve`. **[v1.1]** « Facultative » dans un schéma converti strict : `releve` inscrite dans `required` avec un type admettant nul ; un relevé nul ou manquant ne bloque jamais (A.4, S1-6) |
| Interdits | nouvel appel, agent, base, droit, écriture durable ; `releve` lu par la sélection, `qualification` ou `traces.aiguillage` (`qualification_consommee = false`) ; texte du relevé dans la réponse servie, la session, le delta, l'historique ou la mémoire |
| Ordre | `releve` placé avant le texte dans le schéma converti. L'ordre réel de production par le fournisseur reste [I] |

### A.4 Schéma du relevé et trace

| Champ | Forme |
|---|---|
| `etabli` | liste de faits courts, 5 au plus |
| `ensemble` | phrase ou nul |
| `piste` | `etat` : `aucune`, `premiere`, `maintenue`, `enrichie`, `revisee`, `abandonnee` ; `texte` ou nul ; `statut` : `hypothese`, `etabli` ou nul |
| `manque` | nul, ou `information` et `changerait` |
| `eos` | `utile` : `oui`, `non` ; `attente` : `comprendre`, `sentrainer`, nul (nul si et seulement si `non`) ; `motif` |
| `suite` | `repondre`, `conseiller`, `faire_observer`, `demander` |

Aucun autre champ (AJ-1). La trace porte, **par appel au modèle** dans l'ordre (premier, complément, reprise) : `statut` (`rempli`, `absent`, `illisible`), valeurs, liste d'incohérences (dont plus de 5 faits, `utile` et `attente` discordants, `etat` et `texte` discordants). Longueurs bornées dans la trace, coupe signalée [H : 300 caractères par texte]. Le code signale et ne reprend rien. Un relevé absent ou illisible ne bloque pas la réponse.

### A.5 Entrée et sortie de mesure

**Entrée pivot** (noms de contexte de `QUAL-J_cas.md` §2) : `id`, `message`, `contexte` facultatif : `echanges_precedents`, `question_en_attente`, `offre_exercice_en_attente`, `piste_en_cours`. La forme exacte des valeurs dans le JSON gelé est [I] : DEVOS déclare la forme attendue par `entree_cas.js` ; QUALYS fournit la correspondance, ou une description des seules clés et types, sans contenu.

- Le contexte alimente l'historique et la session par les seules structures existantes de la base. Il n'entre jamais dans `message`.
- Une donnée sans structure d'accueil n'est pas inventée : elle est publiée par cas dans `ecarts_contexte`. En particulier, `piste_en_cours` n'a pas d'entrée connue : elle n'est visible que si les échanges la disent [I].

**Sortie**, une ligne par cas et par passe, sans notation, sans correspondance vers les valeurs notées, sans attendu : `id`, `passe`, `bras` (T ou R), candidat, drapeaux ; `ecarts_contexte` ; sélection et trace d'aiguillage ; texte servi ; relevé par appel (A.4) ; appariement de la réponse à la question en attente, question et offre en session après le tour ; appels EOS (capacité, intention, état) ; nombre d'appels, jetons, latence, coût, erreurs. Ce qui n'a pas été obtenu vaut `non_mesure`, jamais une valeur simulée.

**QUALYS** exécute les outils sur les 54 cas, dérive les valeurs notées et combine S3. Ses sorties vont hors dépôt.

### A.6 Local ou distant

| Local, dans le GO | Distant, **hors GO** |
|---|---|
| développement, candidat, V-0, suites, mutations | import du candidat |
| identité drapeau éteint contre témoin | **[v1.1]** moyen d'appel de banc selon `HYB-APPEL_contrat.md` (proposé ; choix AP-1 **ouvert**, Kris au GO ; APP-4 n'est pas repris, D-266), campagne et enveloppe |
| conversion des cas, requêtes construites et non envoyées, écarts de contexte | appels au modèle : schéma accepté, ordre relevé puis texte, taux de remplissage |
| S0 : rejeu de la sélection et de la trace | **S1 réel** : 54 cas, 2 passes, 108 tours, environ 1,3 USD, 2,9 au plus [H] |
| extraction éprouvée sur réponses de modèle inventées | EOS réel, X0 et X1, T contre R, latence et coût |

Aucun résultat local n'est une mesure de S1.

## B. Adaptateur JEV hors ligne

### B.1 Emplacements

| Objet | Où |
|---|---|
| Notre code | `preparation\HYBRIDE\adaptateur_jev\` : `requete.mjs`, `assemblage.mjs`, `table.mjs`, `p0.mjs`, `LISEZMOI` |
| Composants JEV (4 contrats, décodeur, tests ; 80 réponses et fixtures si l'avis les admet) | copie temporaire **hors dépôt**, dans le dossier et par le geste que fixe SECURITY |
| Requêtes construites, sorties contenant du texte JEV | même dossier temporaire ; jamais au dépôt ni dans un rapport |

Au dépôt : aucun contrat, décodeur, cas, consigne ou phrase JEV, aucun identifiant de workflow ni numéro d'exécution. Seuls les noms de champs et de valeurs déjà écrits dans `HYB-03` sont admis. Aucun calcul d'empreinte sur les fichiers JEV, leurs copies, ni un contenu qui les reprend (dont les requêtes et la somme `q_chk` de la passation).

Le dossier des composants est un paramètre obligatoire : chemin absent, situé dans le dépôt, ou lien qui y mène : refus. Aucun repli sur une autre source. Aucune écriture dans le dépôt à l'exécution. Aucun import réseau ni `fetch` ; aucune clé lue, aucune variable `TYPESAFE_API_KEY`. Node : celui que désigne SECURITY.

### B.2 Construction de requête (déclarée [D `04` §2], jamais constatée)

- Corps : `model` = `jev-1.14.0` ; `state` ; `questions` = la section des questions du contrat chargé, transmise sans réécriture, sans `seuils` ni métadonnée. Aucun autre paramètre. Ni adresse d'envoi, ni en-tête, ni authentification.
- Un FLASH par cas, et un FOCUS au plus, choisi par `HYB-03` §3 sur le seul contexte : `piste_en_cours` : Information ; offre en attente : Intention ; sinon Intention.
- **Composition de `state` : paramètre `composition` obligatoire, sans défaut. Arbitrage ouvert (O-4, Kris après SECURITY et QUALYS).**

| Valeur | Contenu de `state` |
|---|---|
| `liste_avis` | `message`, `echanges_precedents`, `question_en_attente` (liste de `SEC-JEV-CHANTIER` §2) |
| `convention_constantes` | la précédente, plus les constantes `onglet` et `theme_choisi`, seules constantes admises, et **[v1.1]** les mentions d'absence selon la règle ci-dessous ; ailleurs rien n'est inventé |

**[v1.1] Mentions d'absence (R-19 de `QUAL-J_regles_v3.md`).** Elles ne portent que sur les clés de la convention dont le contenu viendrait des échanges antérieurs ou de la question en attente, pour les seuls cas où ces deux contenus sont vides, avec un libellé unique (R-19.2). Elles ne portent jamais sur `en_cours`, `options_en_attente` ni sur aucune clé de piste, d'offre, d'options ou d'état tenu par le code ; ces clés ne reçoivent rien, dans aucune composition : ni valeur, ni « aucun », ni mention, ni clé vide (R-19.1, qui vise aussi attendu, identifiant, graphe, carnet et mémoire). Un fichier de paramètres qui nomme une telle clé, avec quelque valeur que ce soit, est refusé. Le code refuse au minimum `en_cours`, `options_en_attente`, `piste_en_cours` et `offre_exercice_en_attente` ; les autres clés de ces catégories relèvent de la vérification écrite de la liste nominative (R-19.3), sans laquelle `convention_constantes` ne sert à aucun tirage.


- Les libellés d'absence et les constantes JEV viennent d'un fichier de paramètres du dossier temporaire, pas du code. Valeur manquante : refus.
- `echanges_precedents` est mis à la forme déclarée (`golfeur`, `nils`). `piste_en_cours` et `offre_exercice_en_attente` ne sont jamais envoyées. Contexte jamais injecté dans `message`. Entrée avec clé inconnue : refus du cas.

### B.3 Décodeur et assemblage

- `decoderFlash` et `decoderFocus` sont importés de la copie, **tels quels**. Aucune réécriture, aucun correctif, aucune copie de logique. `valeurSure` n'est pas appelée.
- Forme assemblée : `statut` (`ok`, `indisponible`, `absent`), `flash`, `focus`, `model`, `revision`, les quatre gardes constantes, et `appels` : pour FLASH et FOCUS, statut propre, modèle lu, motif.

| Situation | Résultat |
|---|---|
| aucun appel pour la branche | `absent` (le décodeur ne le produit pas) |
| erreur, `answers` absent, exception du décodeur (dont `probabilities` vide) | branche `indisponible`, erreur comptée ; l'autre branche reste |
| statut global [H] | `absent` si les deux branches le sont ; `ok` si une au moins est `ok` ; sinon `indisponible` |
| `ok` sans aucun champ lisible | compté à part |
| réponse décodable avec `model` absent ou différent | arrêt, aucune bascule |
| `REVISION` du décodeur, `revision` ou `modele` d'un contrat différents de `ff-v0-2026-11-26` et `jev-1.14.0` | arrêt avant tout cas |
| nom de champ ou de valeur de la table absent des contrats (T6) | arrêt, aucune adaptation |
| valeur hors énumération du contrat chargé | champ absent, compté |

`model` est lu sur la réponse brute, `revision` sur le décodeur et les contrats. Gardes différentes des constantes : arrêt.

### B.4 Table

`table.mjs` applique `HYB-03` §2 avec les amendements T1 à T5 de `QUAL-J_cas.md` v2 §3 bis, qui priment, puis la v3 si elle les modifie avant la qualification. Sortie par cas : signaux `R`, rupture ou réponse, `N` ; intention (K1 à K9, ligne appliquée) ; `attente`, accompagner, offre, révision ; champs décodés conservés pour le recalcul T7 ; absences et conflits comptés. K3 : sans parcours tenu par le code, `comprendre`. S3, la notation et l'appel au graphe sont hors périmètre.

### B.5 Banc P0, lectures injectées

Lectures inventées par DEVOS, au dépôt, sans phrase JEV. Au minimum : juste ; faux et confiant ; non net ; bornes 0,70, 0,30 et écart 0,25 ; `absent` ; `answers` vide ; `probabilities` vide ; valeur hors énumération ; erreur ; FLASH ou FOCUS seul en panne ; modèle différent ; conflits T2 à T4 ; rupture après question ; chaque ligne K1 à K9 ; F1 à F3 ; les deux compositions. Sur la copie : tests JEV, puis décodage des 80 réponses et fixtures si l'avis l'admet, publié en comptes seulement, sans taux de qualité (corpus consommé).

## C. Acceptation, arrêts, découpage

### C.1 Critères vérifiables

| Id | Critère |
|---|---|
| S1-1 | suites de la base reproduites avant modification, puis sur le candidat ; toute divergence nommée et justifiée, aucun attendu hérité affaibli |
| S1-2 | éteint : égalité à l'octet des requêtes et des sorties sur le harnais, tous types de tour |
| S1-3 | refus hors banc, sans prérequis, ou drapeau inconnu |
| S1-4 | allumé : seuls les trois ajouts ; schéma converti conforme à A.4, `releve` facultatif et en tête |
| S1-5 | sentinelle placée dans chaque champ du relevé : **[v1.1]** parmi tout ce que le conducteur sert ou écrit (réponse servie, session, delta, historique, mémoire, traces), présente dans `traces.v04.releve` seulement. Hors de ce périmètre et déclarés : la réponse brute du modèle et son écho dans la requête de reprise. Dans les requêtes au modèle, la sentinelle n'apparaît qu'à cet emplacement d'écho ; banc et cas synthétiques seulement |
| S1-6 | relevé absent, illisible, incohérent, trop long : réponse identique, statut tracé |
| S1-7 | même nombre d'appels que le témoin à réponse de modèle égale ; `qualification_consommee = false` ; aucune écriture durable |
| S1-8 | `mesure\` : contexte hors `message`, écarts listés, aucune valeur notée ni attendu dans le code |
| S1-9 | mutations ciblées détectées : prérequis, banc seul, fuite du texte, drapeau éteint |
| J-1 | P0 complet conforme, sur copie, hors ligne ; chaque valeur recalculable depuis les champs conservés |
| J-2 | décodeur non modifié et seul décodeur appelé |
| J-3 | aucun champ envoyé hors B.2 ; aucune requête sans `composition`. **[v1.1]** Refus du fichier de paramètres éprouvé pour chaque clé nommée en B.2, avec plusieurs valeurs dont « aucun » et la chaîne vide ; aucune mention d'absence dès qu'un échange antérieur ou une question en attente existe. Tant que ce complément n'est pas qualifié, `convention_constantes` ne sert à aucun tirage ; `liste_avis` n'en dépend pas (R-19.5) |
| J-4 | chemins : dépôt, absent, lien : refus ; fichier inattendu dans le dossier : ignoré et signalé ; contrat illisible : arrêt |
| J-5 | contrôle des fichiers suivis et neufs : aucun contenu JEV interdit (B.1), vérifié par SECURITY |
| J-6 | aucun réseau : imports de notre code limités aux modules locaux de fichiers et de test ; `fetch` piégé dans P0, jamais appelé |

L'identité des copies JEV avec leur source **n'est pas prouvée** (aucune empreinte) : tout rapport le dit.

### C.2 Arrêts

Refus d'outil ou de permission ; base introuvable ou non reproductible ; nœud ou contrat gelé à modifier ; lecture d'un attendu ou d'un corpus interdit ; contenu JEV entré au dépôt ; secret ou donnée réelle rencontrés ; besoin d'un réseau, d'une dépendance à installer ou d'un geste distant ; cas d'arrêt de B.3. Rapport à ZEUS, sans contournement.

### C.3 Découpage et effort [H, jours-agent]

| Lot | Qui | Contenu | Dépend de | Effort |
|---|---|---|---|---|
| L1 | DEVOS | branche, base reproduite, drapeau, module, candidat, S1-1 à S1-7 | ce contrat | 1,5 |
| L2 | DEVOS | `mesure\`, harnais multitours, S1-8, S1-9 | L1 | 0,5 |
| L3 | DEVOS | adaptateur, table, P0 écrit | ce contrat | 0,75 |
| L4 | DEVOS | exécution sur copie temporaire, J-1 à J-4, J-6 | L3, avis SECURITY | 0,25 |
| L5 | QUALYS | qualification hors ligne de A et B, épreuves propres, T7 à blanc, S0 | L2, L4 ; v3 des règles | 1 |
| L6 | SECURITY | avis sur les deux livrables (B-8 à B-10, J-5), E15 | L5 | 0,25 |

Chaque lot est commité par fichiers nommés selon la décision de ZEUS ; aucune fusion avant L5 et L6.

## D. Choix ouverts

| Id | Point | Recommandation | Autorité |
|---|---|---|---|
| O-1 | nom du dossier S1 | `V04_2R_S1\` | ZEUS |
| O-2 | consigne D.3 (O-6 d'ETAPE0, confirmation non trouvée dans les pièces lues) | la reprendre mot pour mot, figée avant L5 | ZEUS ; Kris au gel |
| O-3 | contrôle anti-recopie, construit sur l'étape 1 [D D-196, D-198], absent de la base | hors L1 ; avis SECURITY avant tout import, mêmes protections pour T et R | ZEUS, SECURITY |
| O-4 | composition de `state` | **ouvert** ; `HYB-KJ1-REEX` recommande la convention avec constantes. **[v1.1]** (accord avec R-12 A-1) Toute valeur autre que `liste_avis` pour un envoi demande, avant tirage : un nouvel avis SECURITY ; une version de `HYB-03` §4 **ou** un amendement de `QUAL-J_regles_v3.md` qui la remplace expressément, soumis à Kris avec ce choix ; les gestes de R-19.3 et R-19.5. Aucune nouvelle version de `QUAL-J_cas.md` : la v3 prime sur son objet. `HYB-03` v2 n'est pas modifié ici | Kris, après SECURITY et QUALYS |
| O-5 | DEVOS lit-il `QUAL-J_cas.json` | non (entrée pivot) | ZEUS |
| O-6 | campagne distante S1 | à présenter après L6, avec budget | Kris |

## E. Contradictions et écarts à traiter

| N° | Constat | Conséquence | Qui |
|---|---|---|---|
| E-1 | S3 combine `fil` entre S1 et S2 (`QUAL-J` §3 bis), et le seuil d'apport porte sur CJ-2a ; le relevé n'a aucun champ `fil` (AJ-1) | la v3 doit dire comment le `fil` de S1 est obtenu ; ce contrat n'ajoute aucun champ | QUALYS |
| E-2 | `attente` du relevé dit l'utilité d'EOS ; QUAL-J en déduit « accompagner » | la v3 doit figer la dérivation de S1, dont l'appel retenu quand il y en a plusieurs | QUALYS |
| E-3 | `QUAL-J` v2 §4 et §5 et `HYB-03` §5 exigent les empreintes des contrats et du décodeur avant tirage ; D-291 interdit aux agents de les calculer | sans effet sur l'étape 0 ; bloque tout tirage tant que la v3 ou Kris ne règle pas qui les produit | ZEUS, QUALYS, SECURITY |
| E-4 | le gel `conv-gel@1` attend le format de `traces.v04.releve` et les drapeaux [D MESURE_GEL §5, §10] | DEVOS les rend dans son rapport L1 | ZEUS vers QUALYS |

## F. Hors périmètre

K-J1 et tout appel ; lanceur d'envoi ; G1, G2 ; consommation d'un signal JEV par ENGINE, liste des versions acceptées ; FOCUS Conversation hors P0 de forme ; mémoire, EOS modifié, appelant, production ; `valeurSure` et toute écriture.

## G. [v1.1] Changements et motifs

| Lieu | Changement | Motif | Effet sur le code qualifié |
|---|---|---|---|
| A.3, éteint | structure distinguée du comportement ; clé écrite à faux | `HYB-S1_revue` §2 ; `HYB-COMP` §5 ; D-318 ; constat `QUAL-HYB-S1` §2.2 [D] | aucun |
| A.3, allumé | forme de « facultative » en schéma strict | `QUAL-HYB-S1` E-2 ; compatible avec A.4 | aucun |
| S1-5 | périmètre écrit, emplacement unique de l'écho | ambiguïté : la lecture littérale incluait la réponse brute (`HYB-S1_revue` §3) ; les interdits d'A.3 sont inchangés. SECURITY peut demander le retrait de l'écho : nouvelle précision et requalification | aucun [D `QUAL-HYB-S1` S1-5] |
| A.6 | APP-4 remplacé par le renvoi à `HYB-APPEL` | D-266 | aucun |
| B.2, J-3 | mentions d'absence bornées, refus de paramètres | contradiction avec R-2.3 et R-12 A-1 (R-19) ; durcissement | adaptateur : à vérifier par DEVOS, modifier si absent, puis requalifier |
| D, O-4 | formalité alignée sur R-12 A-1 | deux rédactions divergentes (R-19.5) ; avis SECURITY, arbitrage de Kris et écrit préalable maintenus | aucun |

# HYB-S1-REV : revue d'architecture de la livraison S1 et de l'adaptateur JEV

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (D-302). **Statut** : avis ; ce n'est ni une qualification ni un verdict. Aucun code, aucune exécution, aucun commit, aucun contrat modifié.
- **Objet** : arbre `.worktrees\v2-releve`, branche `eng/v2-releve`, tête `890927b` [D mandat ; tête non constatée].
- **Références** : `HYB-S1_contrat.md` v1 ; `HYB-03` v2 §2 et §3 ; `QUAL-J_cas.md` v2 §3 et §3 bis ; `QUAL-J_regles_v3.md` révision 1.
- **Marques** : [V] lu dans cette mission ; [D] déclaré par DEVOS ou une pièce ; [I] inféré ; [H] proposition.

## 0. Synthèse

| Point | Avis |
|---|---|
| 1. Lectures de la table | trois lectures admises ; défauts du §3 sans écart sur les valeurs ; **un écart à corriger** (comptage des absences du FOCUS) |
| 2. 19 divergences | toutes rattachables au contrat sur les causes déclarées ; la n° 19 relève de A.2, non des différences listées en A.3 ; tests successeurs à écrire |
| 3. Écho du relevé en reprise | conforme à A.3 ; libellé de S1-5 à préciser |
| 4. `releve: {}` côté adaptateur | acceptable, sous conditions |
| 5. 80 réponses et fixtures | à écrire après avis, paramétré hors dépôt, comptes seulement |

## 1. Table (`table.mjs`)

| Lecture | Avis | Motif |
|---|---|---|
| C-1, T4 « sans suite » : rupture ; ou `repond_a = sans_objet` avec `decision = aucune` | **admise** | `HYB-03` §2 écrit « rupture ou sans_objet avec decision = aucune » : la phrase admet aussi que `aucune` porte sur les deux termes. Ambiguïté contractuelle, non défaut. La lecture de DEVOS respecte l'ordre de T4 (refus ou report, K2, sans suite, indéterminée) [V]. QUALYS doit écrire la même lecture dans son script T7 avant le premier appel |
| C-2, K3 : signal « réponse », question en attente, aucune offre | **admise** | « réponse à une question qui n'est pas une offre ». Le défaut « absent = réponse » vaut pour la valeur notée et ne doit pas alimenter K3 : il créerait une demande, contre « pas de demande » (§3) et K9 |
| C-3 : `aucune` est contraire à un accord | **admise** | valeur nette du même champ, différente d'un accord (T2). `accepte` et `travailler` restent tous deux des accords [V] |

**QUAL-J §3 (non lu par DEVOS)**, comparé ici au code [V] :

| Défaut du §3 | Code | Écart |
|---|---|---|
| pas de demande | tout absent : K9, `attente` nulle | aucun |
| réponse à la question | `reponse`, `par_defaut` signalé | aucun |
| pas de révision | `false` | aucun |
| signal absent compté, jamais rejoué | absences FLASH comptées | **écart T-1** |

**T-1, à corriger (défaut d'implémentation).** Quand le FOCUS est absent, en erreur ou indisponible, `famille` vaut nul (l. 42) et les lignes 47 et 48 posent des nuls **sans les inscrire dans `comptes.champs_absents`**, alors que les champs d'un FLASH en panne y sont inscrits. T1 (« tous ses champs ») et §3 (« il est compté ») demandent l'inscription. Correction attendue : inscrire les champs de la table pour la famille demandée (F1 : Information ; sinon Intention), avec un test par famille. Aucune valeur notée ne change. La façon dont `assemblage.mjs` expose la famille demandée n'a pas été lue.

**À faire aussi** : remplacer C-4 du `LISEZMOI` par la référence au §3 lu ici ; marquer C-1 à C-3 « admises par ATHÉNA, à reprendre par QUALYS ».

**Ambiguïté hors DEVOS (QUALYS).** Pour S3, `HYB-03` §2 dit « un `R` d'une source interdit l'exercice » ; `QUAL-J` §3 bis, qui prime, dit « un refus ou un report ». La table publie les deux (`signaux.R`, `exercice_interdit` = refus ou report) [V]. QUALYS dit lequel S3 lit, avant tirage. Aucun changement de code demandé.

## 2. Les 19 divergences héritées

Base : `DIFF_TESTS_S1.txt` [D]. Les tests, leurs preuves et la projection n'ont été ni lus ni exécutés par ATHÉNA.

| Cause | n° concernés | Découle du contrat |
|---|---|---|
| L, version de liste `@6` | 3, 4, 6 à 12, 14, 15, 17, 18 | oui : A.2 (version incrémentée), différence admise en A.3 |
| N17, liste à 17, banc seul | 5, 9, 11, 15, 16 | oui : A.3 (drapeau neuf, liste fermée, banc) |
| P, deux prérequis | 2, 3, 6, 8 | oui : A.3 (refus sans `redaction_v04` et `comprehension_v04`), S1-3 |
| ID, nom du workflow | 1, 13 | oui : A.2, différence admise en A.3 |
| M, cinquième module embarqué | 19 | **oui par A.2** (module neuf, insertion dans la requête) ; **non couverte** par les deux différences admises en A.3 |

- Aucune divergence déclarée n'apparaît étrangère au contrat. Cela ne prouve pas l'absence d'autre divergence : une boucle héritée s'arrête à la première [D].
- La projection remplace `drapeaux.js` par celui de la base : elle indique l'origine de 18 divergences, elle n'éprouve pas le candidat réel et ne remplace pas la suite.
- La n° 19 ne doit pas être effacée en recopiant le paragraphe ou le schéma hors de `releve_v04.js`.
- **Précision proposée (non appliquée, ZEUS)** : en A.3, « différences admises » vise le comportement drapeau éteint ; la composition des modules embarqués est une différence de structure découlant de A.2.

**Traitement, sans affaiblir aucun attendu** [H] (DEVOS écrit, QUALYS valide) :

1. Fichiers hérités intacts. Le résultat reste publié « 294/313, code 1 », jamais comme vert.
2. Fichier neuf de tests successeurs dans `V04_2R_S1\tests\`, un successeur nommé par n°, au moins aussi strict :
   - L : égalité exacte à `@6` ; toute normalisation ne remplace que la chaîne `@5` par `@6`, occurrences comptées.
   - N17 : liste exacte des 17 et ensemble exact des réservés au banc ; `releve_v04` refusé hors banc.
   - P : `releve_v04` seul refusé ; avec un seul des deux prérequis, refusé ; avec les deux, accepté. Les boucles de combinaisons couvrent tout l'espace : sans `releve_v04`, égalité à la base ; avec lui sans prérequis, refus ; avec prérequis, base plus les trois ajouts seulement.
   - ID : nom exact, sans `id`, inactif.
   - M : exactement cinq modules, liste nommée ; les quatre hérités inchangés, le cinquième égal à `src\releve_v04.js`.
3. Les successeurs parcourent leurs boucles **entières sur le candidat réel**.
4. Registre fermé des 19 : une vingtième divergence, une disparue ou un motif changé est un échec.

## 3. Reprise : renvoi de la sortie précédente avec le relevé

**Conforme à A.3.** La clause interdit le texte du relevé dans la réponse servie, la session, le delta, l'historique et la mémoire ; l'écho de reprise n'est aucun d'eux [D `LISEZMOI` conducteur]. C'est un comportement de la base, non un quatrième ajout. La mesure ne lit que le premier relevé (R-14.2, R-16.2).

**Ambiguïté contractuelle (S1-5).** « Présente dans `traces.v04.releve` seulement », lu à la lettre sur toutes les données d'exécution, ne peut pas être tenu : la réponse brute du modèle porte déjà le relevé. Précision proposée : le périmètre de S1-5 est ce que le conducteur sert ou écrit (les cinq lieux de A.3 et les autres traces) ; la réponse brute et l'écho de reprise en sont exclus et déclarés.

**Recommandation** : garder l'écho. Le retirer présenterait au modèle une sortie différente de la sienne et ajouterait un écart à la base. Conditions : sentinelle présente dans la requête de reprise **au seul emplacement de l'écho** (test) ; DEVOS déclare si la requête de complément porte le même écho [inconnu ici] ; banc et cas synthétiques seulement. **Ouvert** : SECURITY peut demander le retrait ; il faudrait alors une précision d'A.3 et une requalification.

## 4. Schéma `releve: {}` côté adaptateur gelé

**Acceptable.** La requête envoyée porte le schéma strict de A.4 [D ; insertion vue par recherche, V] ; la lecture sans contrainte sert l'exigence « un relevé absent ou illisible ne bloque pas la réponse » (A.4, S1-6) sans modifier l'adaptateur gelé. Le contrôle de forme passe au module, qui signale sans reprendre.

Conditions, à vérifier par QUALYS (`releve_v04.js` non lu par ATHÉNA) :
- `{}` porte sur la seule propriété `releve` ; les contraintes des autres propriétés sont inchangées ; drapeau éteint, la propriété n'existe pas ;
- S1-6 couvre aussi chaîne, nombre, tableau, objet profond et texte très long : réponse identique, statut tracé, bornes de la trace tenues ;
- aucune lecture de `releve` hors la trace (S1-5, au périmètre du §3).

L'acceptation du schéma strict par le fournisseur reste inconnue (distant, hors GO).

## 5. Décodage des 80 réponses et fixtures (B.5) : à faire par DEVOS

**Préalables** : avis SECURITY qui l'admet expressément (`SEC-JEV-HL_avis`, non lu ici) ; fichiers déposés dans le dossier temporaire par le geste et la personne que l'avis désigne. Sinon : rien, et « non exécuté » au rapport. Son périmètre et son confinement priment sur ce qui suit.

1. Un script neuf et pur au dépôt (`lecture_fixtures.mjs` [H]), générique : noms de fichiers, chemin vers l'objet `answers`, vers `model`, et correspondance de famille viennent d'un **fichier de paramètres du dossier temporaire**, jamais du code. Paramètre manquant : refus.
2. Il est essayé au dépôt sur des fixtures **inventées** par DEVOS.
3. La forme des fichiers JEV n'est examinée que dans le dossier temporaire, et seulement si l'avis autorise cette lecture. Tout nom de clé ou valeur absent de `HYB-03` n'entre ni au dépôt, ni au rapport, ni à la sortie du terminal.
4. Mêmes règles de dossier que B.1 et J-4. Décodeur de la copie importé tel quel ; `valeurSure` non appelée. Aucun réseau, aucune empreinte, aucune écriture au dépôt.
5. Les cas d'arrêt de B.3 s'appliquent, dont `model` absent ou différent. Si une fixture sans `model` provoque l'arrêt, le signaler à ZEUS : une exemption est un choix **ouvert**, non pris ici. Un écart à H-1 à H-3 est un arrêt.
6. Sortie : **comptes seulement** (éléments lus par famille ; `ok`, `indisponible`, `absent` ; exceptions ; champs nets, non nets, absents ; valeurs hors énumération ; `ok` sans champ lisible ; non décodés). Messages d'exception remplacés par un code : ils peuvent reprendre du contenu. Aucun détail par cas, aucun taux de qualité, aucun attendu ni fichier de notation de JEV ouvert.
7. Le passage de ces réponses par la table et le recalcul reste à QUALYS (R-11). Le rapport redit que l'identité des copies n'est pas prouvée. SECURITY contrôle J-5.

## 6. Dépendances restantes

| Point | Qui |
|---|---|
| Correction T-1, `LISEZMOI`, tests successeurs | DEVOS, mandat de ZEUS |
| Précisions A.3 et S1-5 (§2, §3) : version 1.1 du contrat ou décision tracée | ZEUS |
| C-1 à C-3 et `R` ou refus pour S3 dans le script T7 | QUALYS |
| Forme de l'appariement (A-9, R-13.4) : non trouvée dans les deux `LISEZMOI` ; sans elle, CJ-2a « non mesuré » | DEVOS vers ZEUS et QUALYS |
| 80 réponses et fixtures (J-1 complet) ; articulation avec le GO-0 de la v3 (R-11.3, A-5) | SECURITY, ZEUS, Kris |

## 7. Écarts d'exécution (ATHÉNA)

- Deux recherches du mot `releve` dans `src\noeuds\n_preparer_redaction.js` et `n_requete_openai.js` de l'arbre S1, fichiers **non nommés** à l'inventaire.
- `QUAL-J_cas.md` lu des lignes 1 à 95, au-delà des §3 et §3 bis (aucun attendu).
- Recherches de noms de fichiers limitées à `.worktrees\v2-releve` et `preparation\HYBRIDE\QUAL-J_regles*`.
- `QUAL-J_cas.json`, attendus, G:, `_qualys`, dossier restreint, Hermes, `etudes\ATLAS-E02`, `scratchpad\jevhl\` : non ouverts. Aucun refus.

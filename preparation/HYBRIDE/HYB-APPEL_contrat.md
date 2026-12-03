# HYB-APPEL : contrat du moyen d'appel de banc S1

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (D-313, D-314), doctrine MAINT-01. **Statut** : proposé. Document seul : aucun code, exécution, appel ni commit. Aucun contrat gelé modifié.
- **Marques** : [V] lu sur pièce dans cette mission (aucun code ni état distant constaté) ; [D] déclaré par une pièce ; [E] estimé ; [H] proposition ; [I] inconnu.
- **Objet** : exécuter en recette les 54 cas de `QUAL-J` sur S1 (`HYB-S1` A.5), rien d'autre. Étape 3 de `HYB-COMP`.

## 1. Quel moyen

| Candidat | Convient | Motif |
|---|---|---|
| Appelant existant (APP-3) | non, tel quel | inactif, vise un autre conducteur [D] ; `garde.js` et `preparer.js` : liste fermée de profils, aucun `releve_v04`, refus de champs, `session_id` fabriqué en `camp-` [V par `ETAPE0` §B.1, §C ; code non lu] ; transmission d'un historique et d'une session libres [I]. Le modifier touche un objet partagé |
| Harnais `harnais_multitours.js` | non en recette ; oui hors ligne | postgres, « Appels » et modèle simulés, horloge figée [V notice] ; il sert de banc d'essai du moyen neuf |
| **Workflow de banc neuf et étroit** `NILS ENGINE - Banc S1 (RECETTE, inactif)` [H] | **oui, retenu** | un cas, un appel, une ligne ; aucun objet existant modifié ; retrait par dépublication |

**Condition de réalisabilité, à constater avant tout import [I]** : (a) le candidat S1 admet le banc neuf comme appelant ; la liste d'appelants vit dans le réglage du candidat à l'import (`ETAPE0` §F E0-H3 [V]) ; (b) l'instance accepte l'appel avec les seuls identifiants de recette déjà en place ; (c) le candidat atteint « Appels » (F-2 [I]). Échec de (a) ou (b) : arrêt, retour à ZEUS ; aucun repli sur la modification d'un appelant ou d'« Appels » sans mandat. Si le mécanisme d'appel d'APP-3, lu par DEVOS, permet une copie réduite, elle est préférée à une écriture ex nihilo ; APP-3 lui-même reste intact. **APP-4 n'est pas repris** (D-266) : ni profil `memoire`, ni carnet, ni jeton, ni mémoire (D-246).

## 2. Contrat du banc

### 2.1 Entrée

Une requête : `{ campagne, id, passe, appel }`, entrée fermée, où `appel` est le rendu de `entree_cas.convertir(cas, { bras: "R", passe, drapeaux, date_ref })`, produit hors ligne par QUALYS. La forme exacte de `appel` et la liste des drapeaux sont celles du candidat figé ; DEVOS les décrit en clés et types.

| Contrôle du banc, avant tout appel | Refus si |
|---|---|
| drapeau `releve_v04` | **écrit à vrai par le banc**, constante du code ; la requête ne choisit aucun drapeau : l'ensemble reçu doit être égal à la table fermée du bras R (`redaction_v04`, `comprehension_v04`, `releve_v04`, plus ceux figés au gel) |
| provenance | `chaine[0]` différent de `banc` (posé par le banc) |
| campagne | différente du nom constant, inscrit et daté |
| identifiant | `id` hors des motifs de cas admis ; `passe` hors 1 et 2 ; couple (`id`, `passe`) déjà joué, hors échec technique nommé |
| compte | membre autre que le membre de banc synthétique désigné, posé par le banc, jamais par la requête |
| session | `session_id` fabriqué par le banc, unique par (`id`, `passe`), préfixe propre `s-banc-s1-` [H, à confirmer compatible avec la garde du candidat] |
| champs | `memoire_e1`, jeton, identité, `tour_id` d'authentification, `data`, clé inconnue |
| compteur | 130 tours émis ou coût cumulé 3,00 USD (propositions `HYB-COMP` §4) |

Le contexte (`echanges_precedents` dans l'historique, question dans `session.questions`) passe **tel que converti** : le banc ne le complète, ne le reformule ni ne le recopie dans `message`. L'horloge `date_ref` est identique entre les deux passes. Aucun état ne passe d'un appel à l'autre.

### 2.2 Sortie

Le banc rend la sortie brute du candidat, la durée et, si disponible, le coût et les jetons. Rien n'est réécrit, noté ni réessayé. QUALYS applique hors ligne `sortie_s1.extraire({ entree, sortie, candidat, origine: "reelle", cout_usd, erreur })` et obtient la ligne A.5 : `ecarts_contexte`, sélection et aiguillage, texte, relevé par appel, champ `question` (A-9), appels EOS, nombre d'appels, jetons, latence, coût, erreurs. Ce qui n'est pas obtenu vaut `non_mesure`. Le coût et les jetons lus dans l'exécution plutôt que dans la réponse sont relevés par QUALYS ou HÉPHAÏSTOS [I]. Sorties hors dépôt, figées sous empreinte avant toute lecture de S2 par un développeur (R-9.3).

### 2.3 Cas d'erreur

| Situation | Conduite |
|---|---|
| refus du banc | aucun appel, motif en code, compté à part |
| échec du candidat, délai, réponse illisible | ligne avec `erreur` ; aucune relance automatique ; deux erreurs consécutives : arrêt |
| échec technique de notre fait | nommé, corrigé, requalifié ; reprise de la tentative seulement, dans les 130 tours |
| refus d'outil, de fournisseur, de garde ou d'instance | arrêt, jamais rejoué |
| coût inconnu | arrêt |
| relevé absent ou illisible, appariement `non_mesure` | résultat valide, non rejoué (R-13, R-14, R-16) |

## 3. Protections

| Sujet | Exigence |
|---|---|
| Banc seul | `releve_v04` n'est écrit que par ce workflow ; il vise le seul identifiant du candidat S1, en constante. La base refuse la clé, même à faux (`v04:drapeau_inconnu`) [D] : il ne la vise jamais |
| Exposition | inactif hors fenêtre ; déclencheur authentifié par le mécanisme de recette existant, ou lancement manuel ; publication le temps des fenêtres seulement ; aucune planification |
| Données | 54 cas synthétiques et un tour de constat synthétique ; comptes et sessions de banc ; aucune écriture durable (`ecritures_durables` constaté à 0 si la sortie le porte, sinon [I]) |
| Secrets | aucun identifiant, hôte, jeton ni clé au dépôt : gabarit avec emplacements, renseignés à l'import ; aucune clé JEV, aucun contenu JEV |
| Interdits | production ; modification d'« Appels », d'un appelant, d'une liste partagée, d'un nœud gelé ; SQL ; graphe ; nouveau code ou compétence |
| Anti-recopie (O-3) | absent de la base : avis SECURITY avant tout import (`HYB-COMP` étape 6) |
| Retour arrière | sauvegarde avant toute écriture ; **1.** dépublier et désactiver l'appelant (le banc), constater qu'aucune exécution n'est en cours ; **2.** puis restaurer le conducteur dans l'emplacement et son réglage d'appelants ; **3.** relire, lister. Jamais l'ordre inverse : un banc actif sur la base enverrait une clé qu'elle refuse |

## 4. Maintenant, puis sous GO

| DEVOS, local et hors ligne, dès maintenant (sous mandat de ZEUS) | Attend le GO de chantier et l'avis SECURITY |
|---|---|
| `preparation\HYBRIDE\banc_s1\` [H] : gabarit de workflow sans identifiant, module pur de garde (2.1), assembleur, notice, description clés et types de `appel` | import, réglage des appelants du candidat, publication, tour de constat |
| tests sur cas **inventés** : chaque refus de 2.1, drapeaux, absence de relance, contexte hors `message`, égalité de l'`appel` transmis à celui reçu | constat de (a), (b), (c) ; ordre relevé puis texte, schéma accepté |
| chaîne locale : `entree_cas` puis garde puis nœuds du candidat sous harnais puis `sortie_s1` | campagne des 108 tours, relevé des coûts |
| plan de retour arrière écrit, essayable sans instance | tout geste distant |

Hors du banc : `src\`, `candidat\` et `mesure\` de S1 restent inchangés (candidat `7e546dcd…` [D]). Un besoin de les changer est un arrêt. Le compteur de campagne peut être tenu par l'opérateur (liste des exécutions) si le workflow ne peut le tenir sans écriture : le dire dans la notice [I].

## 5. Indépendance de QUALYS

- DEVOS ne lit ni `QUAL-J_cas.json`, ni attendus, ni liste scellée, ni `_qualys`, ni sorties S1 avant leur figement.
- QUALYS seul convertit les 54 cas (outils de DEVOS, non modifiés), prépare les requêtes hors dépôt, les contrôle contre la description de forme, relève les sorties et applique son propre recalcul (T7). Un cas refusé par la conversion remonte à DEVOS sous forme de nom de clé et type, sans contenu.
- QUALYS qualifie le banc avec ses propres épreuves, dont des mutations de la garde.
- Après la première sortie S1 sur les 54 cas, ni banc, ni candidat, ni correspondance A-9 ne changent pour un motif tiré du contenu des réponses.
- Limite : même compte Windows ; séparation fonctionnelle seulement.

## 6. Acceptation

| Id | Critère vérifiable |
|---|---|
| BA-1 | hors ligne : chaque ligne de refus de 2.1 et de 2.3 éprouvée ; aucun appel simulé après refus |
| BA-2 | l'`appel` transmis au candidat ne diffère de celui reçu que par les champs posés par le banc, listés (provenance, membre, session) |
| BA-3 | `releve_v04` à vrai sur tout appel émis ; aucun chemin ne l'émet vers un autre conducteur |
| BA-4 | chaîne locale : une ligne A.5 complète sur des cas inventés couvrant sans contexte, échanges, question en attente, offre, piste ; écarts listés |
| BA-5 | aucun identifiant, hôte, secret, cas QUAL-J ni attendu dans les fichiers (contrôle SECURITY) |
| BA-6 | aucun nœud d'écriture, de base, de mémoire ; aucune relance configurée |
| BA-7 | distant : un tour de constat synthétique, trace `traces.v04.releve` présente, candidat identifié par son empreinte relevée par QUALYS, champ `question` lisible ou `non_mesure` nommé |
| BA-8 | après fenêtre : banc inactif, état relu ; après chantier : retour arrière dans l'ordre du §3, constaté |

**Arrêts** : ceux de 2.3 ; condition (a) ou (b) non remplie ; membre non de banc ; contenu EOS ou graphe non prévu ; donnée réelle ou secret ; empreinte, version ou modèle différent ; emplacement de recette occupé (GraphRAG jusqu'au 10/12 [D]) ; coût inconnu ou plafond.

## 7. Effort [E, jours-agent]

| Lot | Qui | Effort | Dépend de |
|---|---|---|---|
| P1 banc, garde, tests locaux | DEVOS | 0,75 | ce contrat |
| P2 qualification hors ligne, conversion des 54 cas | QUALYS | 0,5 | P1 |
| P3 avis (avec O-3) | SECURITY | 0,25 | P2 |
| P4 import, réglage, constat, retour arrière | HÉPHAÏSTOS, QUALYS | 0,25 | GO, P3, emplacement |

Total 1,75, conforme à `HYB-COMP` étape 3. Coût local nul ; campagne dans l'enveloppe S1.

## 8. Partage avec le banc de conversation GraphRAG

Réutilisables comme **forme**, non comme composant commun : garde à entrée fermée, session de banc, compteur et arrêts, ordre de retour arrière. Leurs bancs, campagnes, candidats, enveloppes et verdicts restent distincts ; aucun des deux n'attend l'autre, hors le partage de l'emplacement de recette. L'existence et la forme du banc D3 n'ont pas été lues ici [I] (`GR-D2` le cite [V]). Aucune mutualisation de code dans ce chantier.

## 9. Choix ouverts et écarts

| Id | Point | Recommandation | Autorité |
|---|---|---|---|
| AP-1 | moyen d'appel (K-c de `HYB-COMP`) | workflow de banc neuf ; précise la « variante minimale » | Kris, dans le GO unique |
| AP-2 | dossier `banc_s1\`, nom du workflow, préfixe de session | ceux proposés | ZEUS |
| AP-3 | mandat de DEVOS pour P1 avant le GO | l'accorder (local seul) | ZEUS |
| AP-4b | mode de déclenchement et authentification | le plus fermé que le lanceur de campagne sache utiliser | SECURITY |
| AP-5 | membre de banc désigné et drapeaux témoins figés avec `releve_v04` | fixés au gel, avant le premier tour | ZEUS, QUALYS |

Écarts signalés :
- Le texte du GO proposé (`HYB-COMP` §4) dit « moyen d'appel de banc » : il couvre le banc neuf ; y ajouter « et réglage des appelants du seul candidat S1 ».
- `HYB-S1` A.6 nomme « appelant APP-4 sur `main` » comme voie distante : caduc (D-266). Précision à tracer par ZEUS ; contrat non modifié.
- `MANDAT_KRIS_REPRISE` §2 et §5 ne portent aucune autorisation d'appel pour S1 : le GO de chantier reste requis.
- `entree_cas` n'a pas de structure pour `offre_exercice_en_attente` ni `piste_en_cours` [V notice] : le banc n'en invente pas ; écarts publiés par cas.

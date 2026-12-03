# HYB-03 : intégration ENGINE, JEV et GraphRAG

- **Version** v2, 03/12/2026 (v1 même jour ; v2 : lecture du décodeur, HYB-03 bis). **Auteur** ATHÉNA. **Mandant** ZEUS (D-248, D-258, D-259, D-260). **Statut** : proposé. Aucun code, aucune exécution, aucun contrat gelé modifié. Rien ici n'est ratifié à la place du responsable historique de JEV ou de CORE.
- **Notation** : [V] lu sur pièce ; [D] déclaré par un document ; [I] inféré d'une lecture, non éprouvé ; [H] proposition ; [NV] non vérifié. `J\` = `G:\Mon Drive\NILS SHARED\04_JEV\JEV_etape1_ff_v0\`.
- **Lu sur G:** : les quatre contrats `J\contrat_flash.json`, `contrat_focus_intention.json`, `contrat_focus_information.json`, `contrat_focus_conversation.json` ; puis le décodeur `J\qualif_flash_focus.mjs`, nommé par ZEUS (D-258), lu en entier, non exécuté : aucun cas, attendu ni résultat intégré. Empreintes **non calculées** (aucune commande).

## 0. En bref

1. Les quatre contrats sont des **questionnaires** (champs, consignes, valeurs) [V]. Le décodeur fixe la réponse qu'il attend, les seuils, le « non net » et sa sortie (§1 bis) [V].
2. **Le format de requête reste non établi** : le décodeur ne construit aucune requête [V]. C'est le préalable technique restant de S2 (`DEMANDE_JEV.md`, P-3).
3. **Aucun champ FLASH ou FOCUS ne sépare à coup sûr « demande d'exercice », « demande d'explication » et « difficulté sans demande »** [V, I]. C'est la principale limite pour l'intention du graphe.
4. La règle de FOCUS proposée par QUALYS envoie Conversation dès qu'une question est en attente ; ce contrat ne porte ni correction, ni refus, ni report [V]. À remplacer avant le premier tirage (§3).
5. Le signal n'a **aucun consommateur** dans ENGINE. Le graphe peut être éprouvé avec de vraies lectures JEV sans toucher au conducteur (G1) ; l'effet sur le texte servi demande un lot et un GO distincts (G2).

## 1. Ce que disent les contrats

| Contrat (`version`) | Champs [V] |
|---|---|
| `flash-v0` | choix : `theme` (8), `secteur` (8), `intention` (7), `fil` (5), `parcours` (8), `porte` (9), `portee` (3), `emotion` (6), `repond_a` (10), `decision` (6) ; `noul` : `radar`, `demande_directe`, `suggestion_produit`, `plusieurs_demandes` |
| `focus-intention-v0` | `decision` (texte et valeurs identiques à FLASH), `objectif` (5), `refus_portee` (4) ; `noul` : `report`, `preference` |
| `focus-information-v0` | `correction` (6), `declaration` (8), `invalidation` (3), `role_mention` (7) ; `noul` : `valeur_incertaine` |
| `focus-conversation-v0` | `nb_demandes` (4), `nb_sujets` (4), `relation` (6), `reference` (4) ; `noul` : `dependance` |

Communs [V] : `revision` `ff-v0-2026-11-26`, `modele` `jev-1.14.0`, une seule variante `fr`. « Qualification facultative, jamais une autorisation » (FLASH) ; Information « ne fournit aucune valeur à écrire ».

| Sujet | Établi |
|---|---|
| **Entrées citées dans les consignes** [V] | `message`, `echanges_precedents`, `derniere_reponse_type`, `en_cours`, `question_en_attente` (valeur « aucune » citée par `repond_a`), `options_en_attente` |
| Types et valeurs admises de ces entrées | non décrits [V absence] |
| **Contexte absent des contrats** [V] | offre d'exercice en attente, piste ou hypothèse en cours, état du graphe. Seule la `question_en_attente` a été promise par CORE [D HYB-01] |
| **Sorties** | voir §1 bis |
| **Non net** | « aucun seuil réglé : lecture à seuils fixes », « non réglés sur un corpus » [V contrats] ; seuils au §1 bis [V décodeur]. « Non net = signal absent » [D CORE 27/11] |
| Valeurs, cibles, écritures | aucun champ n'extrait de valeur ni ne désigne de cible [V] |

## 1 bis. Ce que fait le décodeur (`qualif_flash_focus.mjs`)

| Sujet | Établi [V sauf mention] |
|---|---|
| Identité | `REVISION = ff-v0-2026-11-26`, comme les contrats ; aucun `import` : `invariants.mjs` n'est pas requis |
| Exports | `REVISION`, `SEUILS`, `NB_DEMANDES`, `CHAMPS`, `decoderFlash(reponse)`, `decoderFocus(famille, reponse)`, `valeurSure(message, lectureInfo)` |
| Champs lus | `CHAMPS` : mêmes noms que les quatre contrats (§1) |
| **Réponse attendue** | `{answers: {<champ>: A}}` ; choix : `A = {type: "choice", probabilities: {<valeur>: p}}` ; `noul` : `A = {type: "noul", noul: <nombre>}`. C'est ce que le décodeur lit ; la réponse réelle du fournisseur, ses autres clés et le modèle effectif : [NV] jusqu'au constat |
| Sens de `noul` | un nombre, grand pour oui, petit pour non ; probabilité du « oui » [I] |
| **Seuils** | `choix_min` 0,70 ; `ecart_min` 0,25 ; `noul_oui` 0,70 ; `noul_non` 0,30 ; `valeur_min` 0,85 |
| **Non net, choix** | net si p1 >= 0,70 **et** p1 - p2 >= 0,25 (p2 = 0 si une seule valeur). Sortie `{choix, candidat, p, ecart, net}` ; non net : `choix = null`, `candidat` reste renseigné ; `p`, `ecart` arrondis au millième, netteté calculée avant arrondi. Si les probabilités somment à 1 au plus, `ecart_min` n'est jamais contraignant [I] |
| **Non net, `noul`** | sortie `{p, v}` ; `v = true` si p >= 0,70, `false` si p <= 0,30, sinon `null` |
| Champ absent ou illisible | clé retirée de la lecture |
| `statut` | `indisponible` si pas de réponse ou pas de `answers`, avec `flash` et `focus` nuls ; sinon `ok`, **même si `answers` est vide**. `absent`, cité en commentaire d'en-tête, n'est produit par aucune fonction |
| Gardes, sur toute sortie | `ecriture_autorisee: false`, `fait_officiel: false`, `contraignant: false`, `facultatif: true` |
| Sortie FLASH | `{statut, flash, focus: null, gardes, signaux}` ; `signaux` (absent si indisponible) : `plusieurs_demandes`, `plusieurs_demandes_incertain`, `lectures_peu_nettes:` sur `theme`, `intention`, `fil`, `parcours`, `porte` seulement ; indice de doute, jamais une clarification automatique |
| Sortie FOCUS | `{statut, flash: null, focus: {famille, <champs>}, gardes}` ; famille inconnue ou `flash` : exception |
| Conversation seulement | post-traitement : `nb_demandes` devient une chaîne ou disparaît, `nb_demandes_lisible` ; `relation`, `reference` deviennent des chaînes de repli ; `dependance` non nette devient `false` ; `incoherences` signalées, non corrigées |
| `valeurSure` | garde d'écriture : valeur extraite du message original, seulement si Information est nette et concordante (rôle `nouvelle` à 0,85 au moins, ni invalidation, ni correction, valeur non incertaine, un seul nombre conforme, sans signe) ; sinon `null` avec motif. **Hors montage** : ni S2 ni le graphe n'écrivent de valeur |
| **Ce que le décodeur ne fait pas** | ne construit aucune requête ; ne réunit pas FLASH et FOCUS ; ne sort ni `model` ni `revision` ; ne contrôle ni le modèle, ni l'appartenance d'une valeur à l'énumération, ni la concordance du type avec le contrat |
| Fragilité | `probabilities = {}` provoquerait une exception [I, non exécuté] |

## 2. Table de correspondance (proposée [H], à figer avant tirage)

Écrite d'après les définitions des champs et les arbitrages existants. **Réserve d'indépendance** : j'ai lu `QUAL-J_cas.json` (messages et contexte, sans attendu) pendant la même mission ; QUALYS la relit.

Règles de lecture : un champ non net, absent ou en erreur ne vaut rien. Sur la sortie du décodeur : un choix vaut `champ.choix` non nul (**jamais `candidat`**), « vrai » vaut `champ.v === true`, « porte absente » vaut clé absente ou `choix` nul ; une valeur hors de l'énumération du contrat vaut absent ; `signaux` n'entre pas dans la table. `decision` de FLASH et de FOCUS Intention : si l'un des deux dit refus ou report, il prime ; accord retenu seulement sans valeur nette contraire.

**Signaux dérivés**

| Signal | Condition |
|---|---|
| `R` (refus, report, clôture) | `decision` dans `refus`, `plus_tard` ; ou `report` vrai ; ou `refus_portee` dans `proposition_en_attente`, `sujet_ou_secteur` ; ou `intention = refus_cloture` ; ou `fil = cloture` |
| rupture | `repond_a = autre_sujet` ; à défaut de `repond_a` utile (absent ou `sans_objet`), `fil = nouveau` |
| réponse | `repond_a` dans `question_en_attente`, `option_1` à `option_4`, `oui_non`, `ne_sait_pas`, `autre_precision` ; à défaut, `fil = reponse` |
| `repond_a` et `fil` contradictoires | signal absent, compté |
| `fil` dans `suite`, `aparte`, sans `repond_a` utile | ni réponse ni rupture : publié tel quel, noté comme absent |
| `N` (nouvel objet demandé) | rupture, et `demande_directe` vrai ou `porte` dans `corriger`, `plan` |

**Intention transmise à `kg_consulter`** (première ligne vraie)

| N° | Condition | Intention |
|---|---|---|
| K1 | `R` sans `N` | `autre` |
| K2 | offre en attente (contexte tenu par le code), pas `R`, `decision` dans `accepte`, `travailler` | `sentrainer` (`oui_non` seul ne suffit pas : il ne dit pas le sens) |
| K3 | réponse à une question qui n'est pas une offre | intention du parcours tenue par le code ; sans état : `comprendre` |
| K4 | `parcours = chiffres`, ou `porte` dans `analyser`, `lire_carte`, ou `intention = demande_chiffres` | `chiffres` |
| K5 | `theme` dans `merite`, `regles`, `navigation`, `hors_golf`, ou `parcours` dans `calendrier`, `regles` | `autre` |
| K6 | `porte` dans `raconter_trou`, `partager`, `decharger`, `debrief` ; ou, `porte` absente, `intention = raconte` ou `parcours` dans `debrief_partie`, `trou`, `emotion` | `raconter` |
| K7 | `porte = plan` et `demande_directe` vrai, pas `R` | `sentrainer` |
| K8 | `porte = corriger`, ou `parcours = conseil_jeu` | `comprendre` |
| K9 | sinon, ou lecture absente | `autre` (aucun silence rompu sans signal) |

Après `R` avec `N` : le nouvel objet est traité, `comprendre` au plus au même tour (GR-04 §5).

**Valeurs notées par QUAL-J**

| Valeur | Dérivation |
|---|---|
| `attente` | `comprendre` ou `sentrainer` selon la table ; sinon nulle |
| accompagner | `attente` non nulle |
| réponse ou rupture | signaux ci-dessus ; absent = réponse (défaut figé par QUAL-J §4) |
| offre : acceptée, reportée, refusée, sans suite | K2 ; `plus_tard` ou `report` ; `refus` ; rupture ou `sans_objet` avec `decision = aucune` |
| révision de piste | `correction` dans `desaccord`, `de_nils_sujet`, `de_lui_meme` ; ou `invalidation = sans_remplacement` ; ou `decision = refus` avec une piste en cours. Absent = pas de révision |

**Limites connues avant mesure**
- `porte = corriger` réunit défaut décrit et demande de correction : S2 ne distinguera pas « difficulté sans demande » de « demande de comprendre » [V, I].
- Une demande d'exercice peut être lue `corriger` : `sentrainer` serait manqué. Aucune liste de mots n'est ajoutée pour le rattraper.
- Un fait contraire sans désaccord exprimé peut n'être lu que comme `declaration` : révision manquée [I].
- Une relance qui ne change que de secteur est une `suite` pour `fil` [V].
- `refus_portee = maniere` ne ferme rien (« pas de long discours » n'est pas un refus d'aide) [H].

**S3** (union et accord figés par QUALYS) : à préciser avant tirage [H] : union de deux `attente` différentes non nulles = `comprendre` ; accord de deux valeurs différentes = nulle ; union réponse ou rupture = rupture si l'une la dit ; un `R` d'une source interdit l'exercice dans les deux règles.

## 3. Règle de choix du FOCUS (proposée [H])

Un FOCUS au plus, choisi par le code sur le seul contexte d'entrée, première ligne vraie.

| N° | Contexte | FOCUS | Cas QUAL-J |
|---|---|---|---|
| F1 | `piste_en_cours` | Information | J3 (8) |
| F2 | offre d'exercice en attente | Intention | J2 avec offre (3) |
| F3 | tout le reste, question en attente comprise | Intention | J1, J2 sans offre, E (43) |

Conversation n'est appelé sur aucun cas : ses champs n'alimentent aucune valeur notée. **Sa qualité ne sera donc pas éprouvée** ; il reste candidat pour les demandes multiples (`plusieurs_demandes`), à mesurer ailleurs. En mesure, 100 % des cas ont un FOCUS : ce n'est pas l'indicateur de recours à 25 % [D CORE]. QUAL-J §3 permet le remplacement avant le premier tirage seulement, avec nouvelle empreinte.

## 4. Où s'insèrent l'appel et l'adaptateur

| Pièce | Mesure S2, S3 | Plus tard, en conversation (non ouvert) |
|---|---|---|
| Appelant | un lanceur hors ENGINE (recette) ; ENGINE n'en a aucun [D] | l'appelant du conducteur, avant l'appel |
| Contrats | les quatre fichiers existants, épinglés par empreinte | idem |
| Décodeur | **celui de JEV, réutilisé tel quel**, non réécrit (`decoderFlash`, `decoderFocus`) | idem |
| Adaptateur (neuf, pur, sans appel) | contexte vers entrées JEV ; deux lectures décodées vers la table du §2 ; règles ci-dessous | lecture `{statut, flash, focus, model, revision}` [D] vers `{contrat, version, qualifie, champs}` [V] |
| ENGINE | inchangé | `v04.qualification`, drapeau, liste des versions acceptées : avenant, qualification, GO |

Entrées passées : `message` ; `echanges_precedents` et `question_en_attente` du cas ; « aucune » s'il n'y a pas de question. `en_cours`, `options_en_attente`, `derniere_reponse_type` absents des cas : non inventés, publiés en écart. `piste_en_cours` et `offre_exercice_en_attente` ne sont pas injectées : elles ne servent qu'au code (F1, F2, K2). Le format exact de la requête attend la réponse JEV (P-3).

Règles autour du décodeur [H] : (1) le lanceur conserve la réponse brute et contrôle lui-même le modèle effectif et la révision ; (2) FLASH et FOCUS gardent chacun leur `statut`, une panne de l'un n'efface pas l'autre ; (3) une exception du décodeur vaut lecture indisponible et compte comme erreur ; (4) un `statut = ok` sans aucun champ lisible est compté à part ; (5) `valeurSure` n'est pas appelée.

## 5. Épreuve S2 et S3 sur `QUAL-J_cas.json` (54 cas ; attendus non ouverts)

1. Préalables, tous figés : K-J1 ; empreinte du décodeur ; format de requête ; empreintes des contrats ; table (§2) et règle (§3) adoptées, nouvelle empreinte de `QUAL-J_cas.md` ; seconde annotation désignée.
2. Banc P0 de l'adaptateur sans appel : juste, faux et confiant, non net (dont les bornes 0,70, 0,30, 0,25), absent, `answers` vide, `probabilities` vide, valeur hors énumération, erreur ; aucune demande perdue, rien d'écrit (0 USD).
3. Un appel unique de constat (modèle effectif = `jev-1.14.0`, sinon arrêt).
4. S2 : 3 tirages ; FLASH et un FOCUS par cas, soit 162 FLASH, 138 Intention, 24 Information, si un contrat vaut un appel [H].
5. Décodage, table, sorties figées avec empreinte ; QUALYS note.
6. S3 hors ligne, dès que S1 existe.

Erreurs et arrêts : ceux de QUAL-J §4. Version ou empreinte différente, modèle inconnu, coût inconnu, deux erreurs consécutives, refus : arrêt.

**Critères d'acceptation du montage** : (a) chaque valeur notée se recalcule à partir des champs décodés conservés ; (b) aucun champ hors des quatre contrats ; (c) contexte jamais injecté dans `message` ; (d) aucune lecture rejouée pour obtenir une valeur nette ; (e) le texte des attendus n'est accessible ni au lanceur ni à l'adaptateur par leur mandat.

## 6. Épreuve réelle combinée avec le graphe, avant le gel de A

| Palier | Contenu | Dépend de | Établit | N'établit pas |
|---|---|---|---|---|
| S2, S3 | §5 | K-J1 | lecture JEV réelle et combinaison | le graphe |
| **G1** | `kg_consulter` en EOS Recette, mêmes cas couverts (putting, petit jeu), intention issue de S1 seul puis de S3 union et accord ; **symptôme, causes et questions posées identiques entre bras**, écrits par QUALYS avant lecture | GR-A installé ; autorisation d'appels de banc hors fenêtre GR-A (échéance 10/12 [D GR-06]) | effet réel de la compréhension combinée sur la sortie du graphe (silence, question, explication, exercice) | le texte servi ; l'appariement du symptôme par JEV |
| X0, X1 | conversation ENGINE sans puis avec graphe (GR-06), sans JEV | GR-A | apport du graphe | JEV |
| **G2** | conversation où l'intention combinée décide réellement de la consultation | consommateur à écrire (candidat neuf, avenant, qualification, SECURITY, GO) | l'intelligence combinée telle que servie | hors du présent périmètre |

Recommandation : S2, S3 et G1 sont le minimum avant le gel ; G2 est décidé par Kris au vu de G1. Sans G2, le rapport dit « combinaison éprouvée sur la décision, non sur la conversation ». Des lectures injectées ne valent pas épreuve de JEV.

## 7. K-J1 : GO de chantier JEV, périmètre à soumettre à SECURITY (**ouvert**, Kris)

| Rubrique | Proposition |
|---|---|
| Objet | lectures JEV réelles pour S2, constat préalable compris ; recette seule |
| Destinataire | fournisseur TypeSafe [D] ; modèle `jev-1.14.0` |
| Données envoyées | les 54 messages et contextes synthétiques de `QUAL-J_cas.json` et les consignes des contrats appelés (FLASH, Intention, Information) ; aucun attendu, aucune donnée réelle, aucun carnet, aucun contenu du graphe |
| Volume et coût | 1 constat, puis 324 appels au plus sous l'hypothèse du §5 ; environ 0,015 USD [H d'après 0,0068 USD pour 80 cas, D] ; plafond 0,10 USD |
| Gestes couverts | copie en lecture des contrats et du décodeur vers un emplacement désigné, avec empreintes ; adaptateur, lanceur et banc P0 ; workflow ou lanceur de recette **non publié** ; exécution ; arrêt et nettoyage |
| Secret | posé par Kris ou déjà détenu par l'instance ; jamais lu ni affiché par un agent |
| À examiner par SECURITY | conservation chez le fournisseur [NV] ; traces et exécutions conservées ; existence et droit d'usage d'un moyen d'appel (workflow M3 déclaré inactif [D]) ; solde (environ 1,5 USD au 26/11 [D]) ; incident de modèle du 26/11 [D] |
| Exclus | production, q1.6, activation, liste des versions acceptées, conducteur, écriture mémoire, SQL, nouveau champ ou prompt JEV |
| Durée | échéance à fixer par Kris |
| Hors K-J1 | G1 (appels au graphe) : à inscrire au même GO ou séparément ; G2 : GO distinct |

## 8. Écarts avec le contrat de signal côté ENGINE (`aiguillage.js`, V04_2R)

| N° | Constat [V sauf mention] | Conséquence ou conduite |
|---|---|---|
| E-1 | ENGINE lit `{contrat, version, qualifie, champs}` ; forme côté JEV `{statut, flash, focus, model, revision}` [D] ; le décodeur sort une lecture par appel, avec gardes, sans `model` ni `revision` [V] | adaptateur ; qui assemble la forme déclarée : [NV] (P-6) |
| E-2 | une seule paire `contrat@version` ; une lecture JEV utilise deux contrats | proposition : une paire pour la lecture, `version = ff-v0-2026-11-26`, FOCUS nommé dans `champs`. Libellé de `contrat` : **ouvert** (CORE, JEV) |
| E-3 | `qualifie` n'a aucun équivalent dans les contrats JEV | reste faux tant qu'aucune qualification contractuelle |
| E-4 | liste `QUALIFICATIONS_ACCEPTEES` vide ; consommation = `qualifie`, version listée et drapeau | S2 ne passe pas par ENGINE |
| E-5 | `champs` opaque, non filtré, copié seulement si consommé ; ni `statut`, ni modèle, ni « non net », ni gardes dans la trace | l'adaptateur borne les champs ; la lecture complète relève du journal `lecture.jev` [D], non construit |
| E-6 | `indices_qualification` ne change ni sélection, ni intention de trace, ni appel au graphe | aucun consommateur : G2 |
| E-7 | `intention` de la trace : 10 valeurs (contrat commun §9) ; FLASH `intention` : 7 autres ; `kg_consulter` : 5 autres | aucune fusion ni traduction implicite ; la table du §2 ne vise que `kg_consulter` |
| E-8 | `intentionDe` ne produit jamais `consultation_donnees`, `objectif_progression`, `operation_memoire` ; `domaineDe` jamais `strategie`, `progression`, `materiel` | écart interne à signaler à CORE ; aucune correction ici |
| E-9 | `competences[].origine` admet `qualification` au contrat §9 ; le module n'émet que `code` ou `complement` | cohérent avec « le code choisit » |
| E-10 | le signal arrive avec l'appel (`v04.qualification`) ; la trace est construite en validation ou en `aiguillage_seul` | l'appelant doit lire JEV avant ; G2 devrait le consommer avant la sélection : emplacement à définir par avenant |

## 9. Ouvert

| Sujet | Recommandation | Autorité |
|---|---|---|
| Format de requête (absent des contrats et du décodeur) | réponse JEV (P-3) ; à défaut, nouveau mandat nommant la pièce que le responsable désigne | Kris, ZEUS |
| K-J1 (§7) | accorder après avis SECURITY | Kris |
| Table (§2), précisions S3 | adopter avant tirage, après réponse JEV si elle arrive à temps | ZEUS, QUALYS ; champs : responsable JEV |
| Règle de FOCUS (§3) | remplacer celle de QUAL-J | ZEUS, QUALYS ; CORE |
| G2 avant le gel | décider après G1 | Kris |
| G1 et échéance GR-A du 10/12 | inscrire G1 au GO JEV | Kris |

**Missions suivantes** : transmission de `DEMANDE_JEV.md` v2 (Kris) ; avis SECURITY K-J1 ; QUALYS (relecture §2 et §3, entrées de G1) ; DEVOS (adaptateur, lanceur, P0) après GO.

## Écarts d'exécution (ATHÉNA)

Les points ci-dessous datent de la v1. HYB-03 bis : sur G:, seul `J\qualif_flash_focus.mjs` a été lu, sans recherche ni exécution ; aucun refus.

- **G:** : la première recherche de noms, depuis la racine de `NILS SHARED`, a été **récursive** : elle a listé des noms de fichiers d'autres dossiers (100 au plus affichés). Aucun contenu lu hors des quatre contrats. Contrôle des configurations ensuite : rien à la racine ni dans le dossier.
- Dossier JEV : noms listés ; non ouverts : `build_contrats_ff.py`, `qualif_flash_focus.mjs`, `invariants.mjs`, `test_ff.mjs`, `noter.py`, cas, résultats, rapport.
- **Dépôt** : une recherche de noms de fichiers par contenu (`aiguillage|kg_consulter`) **depuis la racine**, avec exclusions, contraire à la consigne ; chemins seuls, aucun fichier réservé affiché.
- ATLAS-E02, dossier restreint, corpus réservés, `C:\NILS\campagnes\_qualys` : non consultés. Une lecture refusée pour taille (`DECISIONS.md`), reprise par recherche ciblée ; aucun refus d'autorisation.

# SEC-NE-11 — Mise hors de portée des attendus et journaux des passes officielles (ALP-Q2)

**Émetteur** SECURITY · **Date** 29/11/2026 · **GO** 0 · **Délégation** ZEUS · **Mission** ALP-Q2 (D-049)
**Nature** : avis documentaire. Aucun corpus lu, créé ni déplacé ; aucun banc exécuté ; G: non lu ; aucun MCP, connecteur ni Skill utilisé ; aucune configuration modifiée.
**Sources lues (Read et Grep seulement)** : `preparation/QUAL-SOCLE-01/BANC_MULTITOUR_NR-LEG_cadrage_v0.md` (§6 en particulier), `SOCLE_QUALIFICATION_v0.md`, `BACKLOG.md` (section ROAD TO ALPHA), `DECISIONS.md` (D-028, D-030, D-045 à D-049, recherches ciblées), `preparation/F01-R/extraits/EX-1C_JEV_R4_AIG.md` (§0 tableau AL, §5 à §9), `C:\NILS\cadrage\08_MANDAT_ATLAS_ET_NE_PREP_01.md` §F (recherche ciblée).
**Statuts** : [V] vérifié par moi dans ces sources ; [D] déclaré par une source ; [I] inconnu ; [P] proposition.

---

## 0. Avis

**AUTORISÉ, sous conditions**, pour la **rédaction** des corpus scellés (ALP-Q3, ALP-Q5) selon le mécanisme du §2.
**BLOQUÉ** : **toute passe officielle** (ALP-Q6, B1-Q1) tant que les conditions bloquantes CB-1 à CB-8 (§6) ne sont pas prouvées. Ce blocage est un veto de gouvernance : il n'est imposé par aucun outil. Seul Kris peut l'arbitrer.

**Mécanisme retenu par jalon**

| Jalon | Mécanisme | Niveau |
|---|---|---|
| **Alpha A1** | **O4** (gel du candidat avant production des instances NR-LEG, empreintes avant, entre et après passes) **+ O1 renforcé** (rédaction hors dépôt et hors G:, empreintes de fichiers entiers déposées dans Git et chez Kris) **+ garde hors machine de la copie maîtresse pendant les passes** (variante légère de O3). R4/AIG (JEV) : rédigé **hors du W3** et hors du projet Claude de CORE dès le départ. **O2 non exigé.** | MANDAT + preuve (O4, empreintes) ; TECH vis-à-vis de la machine pendant la garde hors machine seulement |
| **B1** | **O3 complet + O4** : instances, attendus et seconde annotation produits **et** conservés hors de la machine ; seule l'empreinte est présente localement. Si Kris crée un compte ou un poste distinct pour les données réelles (D-024, R1), la garde y migre. | TECH vis-à-vis du compte Windows partagé ; MANDAT pour la discipline des auteurs |

**Raison centrale.** Un corpus scellé n'a besoin d'être confidentiel que de sa création à la fin des trois passes : il est brûlé à la publication (cadrage NR-LEG §5) [D]. Si le candidat est figé et prouvé identique **pendant toute cette fenêtre** (O4), une lecture des attendus par le développement ne peut plus modifier ce qui est mesuré : elle est détectable (empreinte S1 qui change) et annule la passe. O4 est donc le contrôle principal. Les mesures de confidentialité ne servent plus qu'à couvrir ce que O4 ne couvre pas (§1.2). C'est pourquoi O2 n'apporte presque rien à l'Alpha : il protège la même fenêtre que la garde hors machine, avec un outillage cryptographique à introduire (développement ou installation) et une clé qui revient sur la même machine.

---

## 1. Modèle de menace et ce que chaque mesure couvre

### 1.1 Contraintes constatées
- Un seul compte Windows pour tous les agents (R1-F00) [D DECISIONS l. 119-121 ; mandat §F1]. Les interdictions de Claude Code ne couvrent que certains outils ; un chemin construit par un shell les contourne (D-030) [V].
- NILS SHARED (G:) est un Drive synchronisé, lu par ATLAS et ATHÉNA en mode Auto (D-040, A1) [D].
- Aucune infrastructure nouvelle sans décision de Kris (mandat §F) [V] ; aucun cycle de qualification de NILS FACTORY (D-048) [V].
- Précédent : attendus R3 rédigés dans une conversation du même projet Claude que les sessions CORE ; résultats cas par cas dans des documents de G: (AL-1 à AL-3) [D EX-1C §6, D-045].

### 1.2 Menaces et couverture

| # | Menace | O4 | Garde hors machine / O3 | Ce qui reste |
|---|---|---|---|---|
| M1 | Le développement lit les attendus et **ajuste le candidat** avant ou pendant les passes | **Couvre** (toute modification change S1 et annule la passe) | Couvre la lecture elle-même pendant la garde | S1 doit inclure **tout** ce qui influe : workflows exportés, prompts, Appels, compétences, carnets et données de recette, fournisseur et modèle (voir M6) |
| M2 | Le candidat **reçoit les attendus à l'exécution** (fichier d'attendus passé au harnais, contexte, carnet `memoire`) | Ne couvre pas | Couvre si la copie n'est pas sur la machine | Séparation stricte instances / attendus (CB-4) |
| M3 | **Retouche des attendus après vue des sorties** | Ne couvre pas | Couvre en partie | Empreinte déposée avant la passe 1, ancrée hors machine (CB-3) |
| M4 | Auteur des instances qui **connaît le candidat** et écrit des cas complaisants | Aggrave (le candidat est connu à l'écriture) | Ne couvre pas | Couche ouverte gelée avant (familles, volumes, part de négatifs : ALP-Q4), seconde annotation hors développement, QUALYS indépendante de DEVOS |
| M5 | **Diffusion durable** (G:, Git, transcriptions, compte rendus) qui contamine les auteurs des corpus suivants | Ne couvre pas | Couvre la copie maîtresse, pas les transcriptions | Hygiène des comptes rendus (CB-6) ; transcriptions des sessions d'auteur traitées comme scellées (risque résiduel RR-2) |
| M6 | Dérive du **modèle LLM** chez le fournisseur entre passes | Partiel : l'identifiant de modèle est figé, pas ses poids | Sans objet | `trace.modele` relevé à chaque appel ; écart = passe annulée |

---

## 2. Rédaction, conservation, écartement, empreintes (question 2)

### 2.1 Corpus officiel R4/AIG (ALP-Q3, JEV)
- **Rédaction** : JEV, dans un **projet Claude dédié**, distinct de celui des sessions CORE et de toute session NILS FACTORY. Aucun fichier dans NILS SHARED, ni brouillon, ni copie [P ; critère ALP-Q3 « aucun attendu dans un dossier partagé » D].
- **Peut commencer avant le gel du candidat**, puisqu'il n'est jamais sur le W3. Ce découplage évite de mettre ALP-Q3, branche quasi critique, derrière ALP-C7. Contrepartie : pour ce corpus, la protection contre M1 repose sur la garde hors machine jusqu'au gel, puis sur O4.
- **Fichiers** : au moins deux, chacun d'un seul tenant : `instances` (tours d'entrée seuls, schéma à champs fermés, sans champ d'attendu ni commentaire) et `attendus` (attendus, alternatives listées avant gel). La seconde annotation et le fichier d'arbitrage sont des fichiers distincts.
- **Conservation** : Kris télécharge et conserve hors du W3 et hors de tout dossier synchronisé lu par les agents. Il calcule lui-même l'empreinte SHA-256 de chaque fichier.
- **Isolement de la conversation [I]** : je ne peux pas vérifier comment le produit Claude utilisé par JEV partage mémoire ou connaissances entre projets. Kris vérifie que ni mémoire inter-conversations ni fichiers de projet ne sont partagés avec le projet de CORE ; à défaut, il les désactive pour ce travail. C'est une action de Kris, pas une garantie que je peux donner.

### 2.2 NR-LEG CONT, couche scellée (ALP-Q5, QUALYS + JEV)
- **Préalable** : candidat figé (O4) **avant** la première instance, empreinte S1 déposée (BACKLOG : « candidat figé après ALP-C7 ») [D].
- **Rédaction par QUALYS (annotateur 1)** dans une **session dédiée lancée par Kris**, dont le répertoire de travail est un dossier scellé **hors de `nils-engine`, hors de `laboratory`, hors de G:**, par exemple `C:\NILS\scelle\ALP-Q5\` [P]. Kris confirme qu'aucun outil de synchronisation ne couvre ce dossier [I]. Ce n'est pas un sous-agent de ZEUS : le compte rendu d'un sous-agent et sa transcription circulent dans la session de ZEUS.
- **Seconde annotation (JEV)** : JEV reçoit de Kris le fichier `instances` seul, jamais les attendus de QUALYS. Il annote dans son projet dédié et remet à Kris. Arbitrage avant notation, par un fichier distinct, empreinte comprise [D cadrage §4].
- **Gel** : empreintes calculées par Kris ; puis Kris emporte la copie maîtresse hors de la machine et **supprime les copies locales** du dossier scellé. Il ne reste sur le W3 que les empreintes.

### 2.3 Écartement de CORE, DEVOS et des agents qui lisent G:
- **G:** : aucune pièce scellée n'y est jamais déposée ; ATLAS et ATHÉNA ne peuvent donc pas la lire là [V par construction si la règle est tenue ; MANDAT].
- **Dépôt Git** : aucune pièce scellée dans `nils-engine` (ALP-I0, ALP-I5 : « aucun attendu dans le dépôt ») [D]. Le dossier scellé étant hors du dépôt, aucune règle `.gitignore` n'est nécessaire.
- **Interdictions d'outils** : Kris peut ajouter, dans les réglages des sessions FACTORY, une interdiction Read/Edit/Glob/Grep sur `C:\NILS\scelle\**` [P]. C'est un **frein TECH partiel** : il ne couvre ni le shell, ni un chemin construit (R1, D-030). Je ne l'ajoute pas (changement de configuration).
- **CORE** : n'a ni accès au projet de JEV ni copie ; il ne reçoit rien avant publication.
- **DEVOS** : aucune mission de DEVOS ne vise le dossier scellé ; s'il était lu, O4 neutralise l'effet sur le candidat et la fuite est traitée selon le §5.
- **Ce qui n'est pas garanti** : un processus quelconque du compte peut lire le dossier scellé tant qu'il existe sur la machine (R1). La garde hors machine limite cette fenêtre à la rédaction et à l'annotation.

### 2.4 Dépôt de l'empreinte avant la passe
1. **Commit E0** (avant toute instance NR-LEG) : empreintes S1 du candidat figé.
2. **Commit E1** (au gel, avant la passe 1) : empreintes SHA-256 des fichiers entiers `instances`, `attendus`, seconde annotation, arbitrage ; taille ; date ; registre de garde (qui détient, depuis quand ; « chez Kris, hors machine », sans localisation précise).
3. **Ancrage hors machine** : Kris conserve les mêmes empreintes hors du W3, comme pour le manifeste du cadrage (D-029) [D]. Une date de commit Git local est falsifiable : seul cet ancrage la rend opposable.
4. **Pas d'empreinte par cas.** Une empreinte d'un attendu court (par exemple « refus ») permet de confirmer une supposition. On n'empreinte que des fichiers entiers. Si une empreinte par cas est demandée par JEV, elle doit être salée et le sel gardé avec le corpus.
5. **Commits E2, E3, E4** : empreintes S1 relevées après chaque passe, identiques à E0.

---

## 3. Journaux et sorties pendant les passes (question 3)

**Principe** : les journaux ne peuvent pas divulguer les attendus si le candidat et le harnais ne les reçoivent jamais. Le contrôle porte donc sur l'**entrée** du harnais, pas sur un filtrage des journaux.

| Lieu | Contenu | Règle |
|---|---|---|
| Harnais de passe | Lit le fichier `instances` seul | Schéma fermé vérifié avant la passe : aucun champ d'attendu, d'alternative ni de commentaire d'annotation (CB-4) |
| n8n de recette (journal d'exécutions) | Tours d'entrée, réponses, traces d'appel | Comptes de test et données synthétiques seulement (E2, E3) ; aucun branchement production ; pas d'attendu par construction. Lisible par quiconque a l'accès n8n de recette : acceptable, puisqu'il ne contient pas d'attendu et que le candidat est figé |
| Dossier de passe local | Sorties brutes, traces, horodatages, `trace.modele` | `C:\NILS\passes\<mission>\passe-<n>\`, **hors dépôt, hors G:, hors dossier scellé** [P] ; empreinte de chaque passe déposée à sa fin ; pas de réécriture d'une passe close |
| Dépôt Git | Sorties et traces | **Après les trois passes seulement**, après recherche de motifs de secret et de données réelles par SECURITY (fichier et ligne, jamais la valeur) |
| Notation | Comparaison sorties / attendus | **Après les trois passes**, quand la copie maîtresse revient. Les résultats cas par cas contiennent l'équivalent des attendus : ils ne vont ni dans G: ni dans un avis avant la publication, qui brûle le corpus |
| Fournisseur LLM | Prompts et réponses | Rétention côté fournisseur hors de notre contrôle [I] : admissible parce que tout est synthétique |

- **Opérateur du mode guidé** (SECURITY, EX-1C §8) [D] : reçoit `instances` seul. Si le mode guidé exige de connaître les attendus pour conduire la passe, ce point est à trancher par JEV avant le gel [I].
- **Secrets** : les données d'exécution n8n peuvent contenir des en-têtes ou des réponses de services. Leur export passe par la recherche de motifs avant tout dépôt.
- **Données réelles** : contrôle avant gel sur `instances` et `attendus` (cadrage NR-LEG §2.4) ; contrôle sur les sorties avant dépôt. Les carnets `memoire` lus pendant les passes sont ceux des comptes synthétiques de l'Alpha.

---

## 4. Corpus déjà exposés : R3, M3, `R4_AIG_DEV` (question 4)

- **Statut** : **brûlés pour la qualification.** Ils ne fondent plus aucune passe officielle ni le critère S11 [conséquence de D-045 et du socle §1, « corpus brûlé »]. R3 : attendus rédigés dans le projet de CORE, résultats cas par cas dans G: (AL-1) [D]. M3 : consommé et transmis à CORE (AL-2) [D]. `R4_AIG_DEV` : corpus de développement, attendus cités dans G: (AL-3) [D].
- **Usage permis** : banc ouvert, test de développement, jalon, non-régression du conducteur (dont la dépendance B9 aux entrées R3). Leur classement formel reste à JEV et QUALYS (CORP-01).
- **Lecture** : l'exclusion de lecture décidée par Kris (D-045) reste en vigueur jusqu'à ce classement. La raison n'est plus le scellé, mais (a) la présence de prénoms, déclarés fictifs, à vérifier, et (b) le risque de **contaminer les auteurs** des corpus neufs : un auteur qui a lu `R4_AIG_DEV` tend à reproduire ses cas.
- **Corpus neufs** : aucune instance officielle n'est dérivée, paraphrasée ou adaptée d'un cas de R3, M3 ou `R4_AIG_DEV`. JEV et QUALYS le déclarent au gel [MANDAT]. Le contrôle de similarité n'est possible qu'**après publication**, quand le corpus neuf est brûlé ; une proximité constatée alors requalifie le résultat en jalon.
- **Attendus R3 (`a01d78c7…`)** détenus par Kris et JEV : même sort. La remise confidentielle à SECURITY proposée pour vérifier 5 appréciations (EX-1C §5.2) [D] reste possible, mais seulement en lecture d'un banc brûlé.

---

## 5. Incident et retour arrière

- **Fuite constatée** (attendu vu par le développement, présent dans G:, dans le dépôt ou dans un compte rendu, avant la fin des trois passes) : le corpus est brûlé, les passes déjà faites valent jalon, des instances neuves sont nécessaires. Signalement à ZEUS sans recopie (fichier et ligne).
- **Empreinte S1 différente** avant, entre ou après les passes : passe annulée ; la correction du candidat impose un nouveau gel et, pour NR-LEG, des instances neuves.
- **Empreinte de corpus différente** au moment de la notation : notation impossible ; passe sans valeur.

---

## 6. Réserves

### 6.1 Bloquantes (pour toute passe officielle)

| # | Condition | Preuve attendue |
|---|---|---|
| CB-1 | Candidat figé et empreintes S1 déposées **avant** la première instance NR-LEG ; liste S1 complète (workflows exportés, prompts, Appels, compétences, données et carnets de recette, fournisseur et identifiant de modèle) | Commit E0 ; liste relue par QUALYS et SECURITY |
| CB-2 | Aucune pièce scellée dans G:, dans `nils-engine` ni dans un dossier synchronisé | Déclaration des auteurs ; contrôle par Kris du dossier scellé ; recherche par nom de fichier et empreinte dans le dépôt par SECURITY (sans ouvrir les pièces) |
| CB-3 | Empreintes de fichiers entiers déposées dans Git **et** conservées par Kris hors machine avant la passe 1 | Commit E1 ; confirmation de Kris |
| CB-4 | Fichier `instances` séparé, à schéma fermé, seul fichier lu par le harnais | Contrôle de schéma avant passe ; configuration du harnais relue |
| CB-5 | R4/AIG rédigé hors du W3, dans un projet sans partage avec celui de CORE | Déclaration de JEV ; vérification de Kris (§2.1) |
| CB-6 | Aucun compte rendu, avis, décision ou handback ne contient d'attendu : chemins et empreintes seulement | Relecture par ZEUS avant commit ; contrôle SECURITY par motifs avant passe |
| CB-7 | Comptes de test et données synthétiques seulement ; recette sans branchement production (E2, E3) | Contrôle avant gel ; export relu par SECURITY |
| CB-8 | Pour B1 : rédaction, seconde annotation et garde hors machine (O3) | Registre de garde |

### 6.2 Non bloquantes
- NB-1 : interdiction d'outils sur `C:\NILS\scelle\**` dans les réglages FACTORY (frein partiel, décision de Kris).
- NB-2 : O2 (chiffrement) facultatif si Kris préfère garder la copie maîtresse sur la machine. Dans ce cas : outil déjà installé, chiffrement et déchiffrement faits par Kris lui-même hors de toute session d'agent, phrase secrète jamais saisie dans une commande d'agent (elle finirait dans une transcription). EFS ne convient pas : il est lié au même compte Windows.
- NB-3 : publier dans le rapport de qualification la mention « séparation fonctionnelle, même compte Windows ; garde hors machine du … au … » (socle §3).

---

## 7. Ce que Kris doit faire lui-même

1. Choisir le lieu de garde hors machine et y tenir les copies maîtresses ; tenir les empreintes hors machine.
2. Lancer la session dédiée de QUALYS dans le dossier scellé ; confirmer que ce dossier n'est pas synchronisé.
3. Ouvrir ou vérifier le projet Claude dédié de JEV (isolement vis-à-vis de CORE, mémoire partagée).
4. Remettre les `instances` à JEV et à l'opérateur du mode guidé ; ramener les copies maîtresses pour la notation, après les trois passes.
5. Supprimer les copies locales du dossier scellé au gel.
6. Décider des transcriptions des sessions d'auteur (RR-2) et de NB-1.
7. Pour B1 : décider si un compte ou un poste distinct est créé (D-024, R1) ; sinon O3 par garde hors machine.
8. Donner le GO distinct du corpus R4/AIG (condition de la contresignature JEV) [D EX-1C §10] et le budget des passes.

---

## 8. Risques résiduels

- **RR-1 (R1)** : tant qu'une pièce scellée est sur la machine (rédaction, annotation, notation), tout processus du compte peut la lire. Garde hors machine et O4 en limitent l'effet ; rien ne l'empêche.
- **RR-2** : les transcriptions des sessions Claude Code de l'auteur (QUALYS) contiennent le texte écrit, dans le profil du même compte. Elles sont lisibles par tout processus du compte. Effet sur le candidat neutralisé par O4 ; effet de contamination d'auteurs futurs non couvert. Options pour Kris : les archiver hors machine après le gel, ou accepter le risque.
- **RR-3** : isolement du projet Claude de JEV non vérifiable par moi [I].
- **RR-4** : biais d'auteur (M4) : réduit par la couche ouverte gelée et la seconde annotation, non supprimé.
- **RR-5** : dérive du modèle chez le fournisseur sous un identifiant inchangé : non détectable par empreinte.
- **RR-6** : mes contrôles ultérieurs ne porteront que sur les traces autorisées ; ils ne prouvent pas l'absence d'un accès non journalisé.

---

## 9. Contrôle préalable de session (méthode SECURITY)

- **Consignes injectées constatées dans ma session** [V] : (a) instructions d'un serveur MCP « computer-use » (prise de contrôle du bureau, navigateur) ; (b) une note de mode Auto qui invite à lire et modifier les fichiers par le shell (`cat`, `sed`, heredocs) plutôt que par Read et Edit. La seconde pousse vers la voie que R1 laisse ouverte (R6). **Aucune n'a été suivie** : aucun MCP appelé, aucune lecture par shell.
- **État Git au départ** (instantané fourni) : `.gitignore`, `BACKLOG.md`, `DECISIONS.md` modifiés, non commités, hors de mon fait. Seule écriture de cette mission : le présent fichier.
- **Secrets** : aucun secret ni attendu de banc ne figure dans cet avis.

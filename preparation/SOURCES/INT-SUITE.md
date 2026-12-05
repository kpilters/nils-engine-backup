# INT-SUITE : Analystes, Index, Mérite, EOS et GraphRAG, conversations à plusieurs compétences

v1, 04/12/2026, ATHÉNA, mandat ZEUS, sous D-458. **Statut : proposé.** Complète `SRC-INT`, `INT-CONV`, `INT-C1`. Rédaction seule : rien exécuté, aucun contrat gelé modifié, aucun code §8 neuf, aucun GO, aucun comportement conversationnel figé.
Marques : [V] lu ce jour au dépôt, au lot de corrections ou dans l'export DATA, non exécuté ; [D] déclaré ; [H] hypothèse ; [I] inconnu. « Porte » : `nils_consultation.consulter` (migrations `01` FanZone et `02a` EOS, non appliquées).

## 0. Conclusion

1. Tout ce qui suit se construit hors ligne à partir de l'existant. Aucun geste du Product Owner ne retient les mandats ; plusieurs retiennent la mise en ligne (§7).
2. **Défaut à corriger** : le raccord envoie `data.dossier` à la mauvaise fonction (§1.1).
3. **Première couture à éprouver** : la copie Calendrier n'envoie au modèle que les questions marquées `domaine: 'calendrier'`, et ENGINE ne pose pas cette marque [D notice]. « Et dans le 92 ? » est tenu au banc du conducteur mais perdrait la demande précédente avec la copie réelle.
4. La conversation à plusieurs compétences n'a jamais été jouée avec le conducteur et les copies de compétences assemblés. INT-X1 le fait ; il ne dépend pas des points (6) à (8).
5. La première version d'« Appels » coupe `data`, EOS, mémoire et débrief (D-458). Chaque réouverture demande une version et un avis.

**Conditions communes aux mandats** : hors ligne, retours inventés (`fixture: true`), sans réseau, modèle, base ni n8n ; ne commencer qu'après le retour d'INT-D6 et d'INT-V11, puis **en série** pour tout ce qui touche `passerelle_cc2.js` ; dossiers de livraison proposés, confirmés par ZEUS ; ni branche ni commit ; recherches depuis un sous-dossier nommé ; sous-dossier temporaire par mission ; candidats inactifs, sans conservation d'exécution, connecteur coupé, appelants en liste, inactifs tels que livrés (emplacements à renseigner = refus) ; export contrôlé avant lecture (`pinData`, `staticData` vides, aucun secret), aucun identifiant ni nom reproduit ; QUALYS qualifie, SECURITY revoit identité et restitution ; arrêt au premier refus.

## 1. (6) Analystes de jeu et Index

Base : export DATA déposé et copie `engine\competences\analyse_carte\`. « Appels » n'a qu'une cible `data` : **une seule enveloppe** pour les cinq capacités de la liste CC-1 [V].

| Capacité | Entrée de la porte | Mode | Arguments | Écart avec l'original [V sauf mention] |
|---|---|---|---|---|
| `data.analyse_carte` | `analyse_carte` | L | `{date?}` | copie existante, inchangée |
| `data.ou_je_perds` | `ou_je_perds` | L | `{saisons}` | l'original met l'année courante par défaut : à reproduire dans la copie ; joueur imposé par la porte |
| `data.repartition_scores` | `repartition_scores` | A | `{debut?, fin?, portee?}` | portée absente : `NULL` à l'origine, `'tout'` à la porte ; équivalence [I] |
| `data.dossier` | **`dossier_joueur`** | A | `{}` | §1.1 |
| `data.lecture_index` | `lecture_index` | A | `{debut?, fin?, portee?, index_vise?, index_declare?}` | suspendue à l'origine parce qu'elle écrit ; le mode A annule. Les repères déjà vus ne sont donc plus retenus : répétition possible, à publier |

### 1.1 Défaut : `data.dossier`

L'original appelle `proto_dossier_joueur(compte)` [V export, nœud d'identité]. La porte offre cette fonction sous `dossier_joueur` ; son entrée `dossier` appelle `nils_dossier`, une autre fonction [V `01`]. `passerelle_cc2.js` route vers `dossier`, d'après `SRC-INT` §1.1 (« même objet »). Nature : ambiguïté du document, reprise dans le code et ses essais. Résolution : `dossier_joueur`. Le conducteur envoie parfois `index_declare` [V sélection] : accepté et ignoré, comme à l'origine ; sans cela le raccord refuse l'appel.

### 1.2 Index

- Seul `data.lecture_index` a une capacité au CC-1 ; il est **absent du §8** (écart K14, ouvert) et le conducteur ne le choisit pas [V]. La copie le sert sur appel de banc ; le choix par le conducteur n'est pas ajouté ici.
- `trajet_index` n'est pas atteignable : ni `fonction` ni `index_depart` au CC-1 de `data` [V]. Laissé fermé.
- `index_joue`, `index_par_mois`, `index_par_type`, `repere_index` : aucune capacité, aucun code créé (I-4).

### 1.3 Débrief

Hors de ces mandats : le conducteur prépare `{date?}`, `dossier_epreuve` attend `trn_id` et `type` (X-3, E-6). `mes_tournois` pourrait résoudre la date [H] : à instruire dans un avenant `ENG-05`, après une première conversation avec `data`.

### Mandats

| Mandat | Faire | Critères vérifiables |
|---|---|---|
| **INT-D10** (DEVOS) : analystes | corriger la route `data.dossier` (nouvelle version du raccord) ; enveloppe neuve sous `engine\competences\analystes\` couvrant `analyse_carte`, `ou_je_perds`, `repartition_scores`, `dossier` ; réassembler depuis la source, la copie `analyse_carte` restant en place | branche carte et normalisation M2 identiques à la copie à l'octet ; normalisation des autres `data.*` reprise de l'export à l'octet ; deux nœuds Postgres absents ; identité absente ou autre : refus sans appel ; `aucune_fiche_liee`, `fonction_non_ouverte` interceptés avant normalisation ; `dossier` jamais appelé ; trace sans identifiant ni texte SQL ; sources `lecture_seule: true`, `restitution_autorisee` booléen, `false` livré ; clés de nom, prénom, licence, courriel et identifiants, et valeurs au format uuid, retirées de `resultat` à toute profondeur (sentinelles) ; retours réels dits [I] |
| **INT-D11** (DEVOS) : Index | ajouter `data.lecture_index` à la même enveloppe | arguments hors liste ou mal formés : refus ; mode A attendu ; `ecritures: 0` ; limite « repères non retenus » dans `limites` ; `trajet_index` non émis ; aucune autre enveloppe ni le conducteur modifiés |

## 2. (7) Mérite « soi seul » : INT-D9 (reprise d'`INT-CONV` §8.2)

| Faire | Critères vérifiables |
|---|---|
| copie de l'export Mérite sous `engine\competences\merite\` ; deux nœuds Postgres supprimés ; entrée exactement `{sujet:'soi', nature:'situation'}` ; porte `merite` (mode A) avec fiche **constante** `{intention:'MY_RANKING', sujet:{type:'moi'}}` [H : effet en base] et question fixe ; gabarit « Format merite » inchangé ; avant le gabarit, nom du sujet retiré pour obtenir la forme « Tu » ; toute sortie portant un tableau de joueurs ou un nom : `indisponible` ; retirer choix, suggestions, `actions` de récupération de fiches, `journal_id`, `suivi`, `lignes`, `sujet`, `options` ; `lecture_seule: true`, écritures 0, erreurs sans texte SQL, `restitution_autorisee` booléen, `false` livré ; la copie n'écrit pas `engine.journal` | champ ajouté, autre sujet, nom en paramètre : refus sans appel ; statuts `ok`, `nc`, `a_preciser` (rendu `partiel`, sans bouton), `vide`, refus ; sentinelles de tiers et de nom absentes de toute sortie ; 0 écriture ; comparaison des chiffres avec l'original sur retour inventé |

`merite_soi` exige `restitution_gabarit` et reste éteint dans le candidat de la première conversation. La forme réelle du retour est [I] : le premier appel réel se fait en lancement manuel, hors conversation. K3 : avec `merite_soi`, le texte validé entre dans le contexte du modèle [V `RAC-A1` §7] ; à couvrir par l'avis.

## 3. (8) EOS, Conseil de jeu, GraphRAG par la Passerelle v1.1

Base [V] : code de l'enveloppe EOS de recette au dépôt (`preparation\GRAPHRAG\C8\noeuds\`), `02a`, Passerelle v1.1 (`emb` admis pour `conseil_contenus` seul, 8 à 4 096 nombres ; E-2 et E-8 levés [D essais CORE]).

| Capacité §8 | Existant (C8) | Par la porte `02a` | Écart |
|---|---|---|---|
| `eos.consulter` | `kg_consulter` plus fiche `kg_exercice` jointe | `kg_consulter` (L), mêmes paramètres | **sans la fiche** : un exercice sort `partiel`, aucune prescription fabriquée (logique C8) |
| `eos.rechercher` | embedding `text-embedding-3-small` puis `parachute_recherche` | embedding puis `conseil_contenus` (A) `{q, emb, branches, parb, nbv}` | pas une équivalence : référentiel et vidéos, pas de livres, pas de liste `ne_pas_citer`, pas de seuils C8 ; dimension des vecteurs en production [I] ; correspondance thème vers branches par `conseil_referentiel` [H] |
| `eos.exercices` | `kg_classer_exercices` | **absent** | `indisponible` |
| `conseil.decider` | moteur de production v0.23.6 | `conseil_referentiel` et `conseil_contenus` servent des données, **pas la décision** | non raccordé ; le moteur n'est pas sous `depot_cartes\skills\` |

**Choix ouvert E-α (ZEUS, revue SECURITY ; application : Product Owner)** : fiche d'exercice. (a) Recommandé : révision de `02a`, non appliquée et désormais à notre charge (D-458), qui reprend la jointure C8 dans `kg_consulter`, en fichier neuf, original conservé. (b) Passer par `conseil_contenus` avec l'objet `kg` : fiche rendue, mais `lieu`, `index`, `materiel` ignorés et service soumis à `kg_graphe_actif` [V]. (c) Rester en `partiel`.

**Anti-recopie, conservé sans exception** : aucun champ restituable établi (D-224). Toute source `eos` porte `restitution_autorisee: false`, y compris l'embedding et la recherche ; les contenus ne vont que dans `resultat`, `explications`, `prescriptions`, seuls comparés [V `RAC-A1b` §5] ; `texte_valide` nul ; `suggestions`, `actions`, `variantes`, `exemples` vides. L'anti-recopie n'établit pas le droit d'envoyer ces contenus au modèle : décision distincte (§7).

**Identité** : membre EOS en constante serveur de la copie, inscrit dans `comptes_alpha` d'EOS ; jamais pris de l'appel, jamais `banc-conducteur` ni autre valeur `banc-*` sur la base de production. Origine du pseudonyme réel [I].

**Production (rien ici)** : avant `02a`, requête de vérification de `PRECISIONS_catalogue_et_emb.md` §2 sur les quatre fonctions ; à intégrer à la procédure unique de SECURITY si elle n'y est pas. `kg_graphe_actif` qui écrirait rendrait `25006` en mode L.

### Mandats

| Mandat | Faire | Critères vérifiables |
|---|---|---|
| **INT-D12** (DEVOS) : EOS, graphe | raccord `base: eos` (module distinct ou version suivante) ; enveloppe neuve sous `engine\competences\eos\` : `Lire l'appel` et `Sortie` de C8, accès aux données remplacé ; `eos.consulter` vers `kg_consulter` ; `eos.exercices` : `indisponible` ; si E-α (a) accordé par ZEUS, fichier `02a` révisé et essai local si un moteur est disponible | membre absent, forgé ou fourni dans les paramètres : refus sans appel ; règles de validation C8 conservées (listes, tableau vide des causes) ; `compte_non_autorise`, `base_indisponible`, `25006` traduits ; exercice sans fiche : `partiel`, `prescriptions` vide ; toutes sources à `false` ; texte d'erreur SQL absent ; contre-épreuve : suite de 8 mots d'un contenu sentinelle jamais servie au banc du conducteur |
| **INT-D13** (DEVOS), après D12 : contenus et vecteur | `eos.rechercher` vers embedding puis `conseil_contenus` ; appel d'embedding écrit, jamais exécuté ; modèle, jetons et tarif en trace | requête à la copie de `Contrôler` v1.1 avec vecteur inventé de 1 536 nombres : admise ; `emb` invalide ou autre fonction : refus ; tarif ou identifiant absent : aucun appel ; rien d'autre que la question (courriels, téléphones, identifiants masqués) ne part à l'embedding ; mêmes critères de sources et d'anti-recopie ; écarts avec `parachute_recherche` publiés dans la notice |

Conseil de jeu : aucun mandat tant que le moteur n'est pas déposé. L'état de conversation du conseil sera porté par ENGINE [V `02a`], sans état concurrent d'`engine.orch_*`.

## 4. (9) Conversations à plusieurs compétences, conducteur commun

### 4.1 Ce qui marche déjà hors ligne [D `QUAL-RAC-Q2`, niveau trace, interrupteurs allumés au banc, retours écrits à la main]

41 parcours tenus sur 55. Tiennent : Calendrier et carte dans un même tour (X-01), l'une en panne (X-02) ; carte puis Calendrier puis relance (X-03) ; golf libre vers Calendrier et retour (G-01 à G-03) ; relance après un détour sans compétence (C-04a) ; aucun héritage en session neuve (C-05, CE-05) ; Mérite « soi » ou son absence dite (M-00, M-01).
Ne tiennent pas : C-04 tel qu'écrit, C-06 hostile en tour mixte, C-09 (tiers : l'épreuve du joueur répond), A-03 (« et celle d'avant ? »), A-07 (date impossible), CE-03. Non établis : toute rédaction par un modèle réel, « Appels », état persistant, enveloppes réelles.

### 4.2 Premiers parcours à jouer

| N° | Parcours | Ce qu'on observe | Exige |
|---|---|---|---|
| P1 | prochaine compétition ; recherche dans le 33 ; « et dans le 92 ? » ; « les 10 suivantes » | reprise des filtres par la copie réelle (§0.3), pagination, boutons | INT-D5 existant |
| P2 | Calendrier et carte dans une phrase ; puis une panne | une voix, aucun chiffre croisé | copies existantes |
| P3 | Calendrier, question de golf, retour au Calendrier ; « comment je m'y prépare ? » | changement et reprise de sujet | EOS `vide` admis |
| P4 | analyse de carte ; « où je perds des coups ? » ; « et celle d'avant ? » ; « que travailler ? » | suite sur les données, passage au conseil | D10 |
| P5 | « Où j'en suis au Mérite ? » ; « et l'an dernier ? » ; « ce trophée compte-t-il ? » | relance Mérite, croisement avec le Calendrier | D9 |
| P6 | symptôme au putting ; question du graphe ; réponse ; exercice ; autre secteur ; retour | continuité du diagnostic (reprendre les conversations 01, 04, 07 de `K2\appelant_demo`) | D12 |

### 4.3 Ce qu'ENGINE doit apprendre

| Capacité | Aujourd'hui | Manque constaté, à observer avant de régler |
|---|---|---|
| Comprendre | formes lexicales ; drapeau `comprehension_v04` nommé mais non livré [V] ; complément par modèle non mesuré | formulations libres non reconnues ; tiers confondu avec soi ; date abandonnée |
| Choisir | sélection gelée, 3 capacités au plus | Mérite limité à « soi » ; Index jamais choisi ; faux positifs sur un mot (« analysé ») |
| Enchaîner | appels indépendants dans un tour | aucun résultat ne nourrit un autre appel (épreuve vers Mérite, carte vers conseil, date vers débrief) |
| Changer de sujet | sujets tenus par la base | relance perdue après un détour qui appelle EOS ; sujet combiné sans reprise de période |
| Continuité | relance Calendrier seule ; 6 échanges d'historique ; delta de session | historique sans domaine ; pas de relance carte ni Mérite ; état sur `engine.orch_*` pas encore joué avec le delta réel ; mémoire absente (coupée) |

### 4.4 Méthode

Assembler, jouer, noter, ajuster. Pour chaque tour : phrase, compétences choisies, paramètres, retour, réponse, écart, et sa nature (implémentation, test, contrat, souhait de comportement). Un parcours n'est pas un verdict et n'ajoute aucune règle. Un ajustement répété et voulu par le Product Owner devient ensuite un mandat.
Paliers : E0 assemblé hors ligne sans modèle (INT-X1) ; E1 modèle réel, données inventées (décision de dépense) ; E2 en ligne, Calendrier seul (voie `INT-CONV`) ; E3 en ligne, plusieurs compétences (nouvelle version d'« Appels » et avis).

| Mandat | Faire | Critères vérifiables |
|---|---|---|
| **INT-X1** (DEVOS), dès le retour d'INT-D6 et V11, en parallèle de D10 à D13 s'il n'écrit que sous `engine\experimentation\` | banc de conversation : codes de nœuds du candidat, CC-1 construit comme le fera « Appels » (maquette déclarée), codes des copies de compétences, copies `Contrôler` et `Sortie` de la Passerelle, base inventée, état par le double de la migration `03` livré par V11 ; réutiliser le banc `V04_2R_RAC\banc\` sans le modifier ; jouer P1 à P3, puis P4 à P6 au fil des livraisons ; relevé lisible tour par tour | CC-2 issus des copies, aucun écrit à la main ; chaque couture rompue publiée sans correction du conducteur ni des copies ; P1 dit ce que la copie Calendrier reçoit au tour de relance ; aucune règle neuve ; rejouable à l'identique ; aucun réseau |

Prérequis d'INT-X1 à trancher par ZEUS : le banc existant exécute `D1\extraction\03.js` comme code [D `QUAL-RAC-Q2`]. DEVOS ne l'ouvre pas ; si l'exécution n'est pas admise dans son mandat, arrêt et retour. Aucun fichier de `V04_2R_RC\candidat\`.

**Choix ouvert H-1 (ZEUS, SECURITY, puis Product Owner si le comportement change)**, à instruire après P1 : (a) ENGINE marque le domaine de chaque échange ; (b) la copie lit les deux dernières questions de la session, tous domaines (X-2, plus de texte vers le modèle) ; (c) laisser tel quel. Préférence : (a).

## 5. Ordre d'émission

INT-D10, INT-D11, INT-D9, INT-D12, INT-D13 en série ; INT-X1 en parallèle. INT-D3 (« Appels ») reste attendu à part et doit tenir compte du §6, note R-1.

## 6. Notes de réalignement (contrats non gelés ; aucun texte modifié)

| N° | Texte devenu faux | Lecture à retenir |
|---|---|---|
| R-1 | `RAC-A1` §3.4 et §4, `filtres.membre` ; `RAC-A1c` §2, contrôle après lecture ; `INT-CONV` §2.2 et §4, traduction et contrôle du membre en retour ; `SRC-INT` D-3 | la base ne rend pas le membre (`INT-C1` §1) ; la copie retire `filtres` (D-457). Calendrier : identité imposée par la porte, quatre conditions, sous l'avis unique (accord D-458). La future version d'« Appels » ne doit exiger aucun `filtres.membre`, sinon tout retour réel est rejeté ; le refus `fixture` contre réel reste. `resultat` attendu : `{total, blocs, donnees}` [D notice] |
| R-2 | `INT-CONV` §0.5, §6 et critères de D7 ; `SRC-INT` §1.3 E-1, §3 (tableau) et I-3 : repli sur `engine.etat` | état unique `engine.orch_*` et `engine.tour_*` (migration `03`) ; `engine.etat` inutilisé ; repli abandonné (D-458). CC-1/CC-2 §3 se lit avec ces noms, mêmes réponses [D corrections] ; aucune note d'écart de repli à écrire. L'adaptateur INT-D4 est remplacé par la livraison V11 |
| R-3 | `RAC-A1` §9 : « aucune écriture avant la clôture de S1 » ; points 4 et 5 (contrôle `filtres.membre`, autres cibles inchangées) | modification à l'écran avant tout GO de S1, sauvegarde puis rétablissement ; `data`, EOS, mémoire, débrief coupés (D-458) |
| R-4 | `SRC-INT` §1.1 : « fonctions de même objet » pour `.dossier` ; E-2, E-8 ; `INT-CONV` §3, §9 : I-ID, G et phrase ouverts | §1.1 ci-dessus ; v1.1 lève E-2 et E-8 ; alias synthétique et construction du candidat accordés (D-458) |

## 7. Ce qui attend le Product Owner

Rien pour les mandats. Avant la mise en ligne des compétences de ce document, **un message** :

1. L'alias synthétique et le traitement d'identité, accordés pour la seule copie du Calendrier, sont-ils étendus aux copies `data`, Mérite et EOS ? Pour elles, aucun membre n'est contrôlé en retour : la borne est le compte unique actif. Sans accord, elles refusent.
2. Après la première conversation : nouvelle version d'« Appels » rouvrant `data`, puis Mérite, puis EOS, sous avis (un avis peut couvrir d'avance les fichiers prêts).
3. Contenus EOS (livres et vidéos de tiers) : peuvent-ils partir au modèle de rédaction, anti-recopie actif ?
4. Essais E1 : modèle réel sur données inventées, avec quel plafond de dépense ?

Gestes ensuite, selon la procédure unique : migrations et inscription du compte ; avant `02a`, la vérification EOS ; membre EOS saisi à l'écran. Dépôt du moteur Conseil de jeu seulement si `conseil.decider` est voulu.

## 8. Ouverts et limites

Ouverts : E-α, H-1, K14 (CORE étant clos, à porter par ZEUS puis Product Owner si le §8 doit bouger), I-4, X-3, droits des contenus EOS, §7 points 1 à 4. N-1 douleur : protections existantes conservées, aucune règle neuve (D-458).
Limites : retours réels des fonctions, comportement n8n, état d'« Appels » et de la production : [I]. Non lus : exports Mérite (contenu) et Débrief, moteur de conseil, `D1\extraction\03.js`, candidat `V04_2R_RC`. Les livraisons d'INT-D6 et INT-V11, en cours, ne sont pas prises en compte : un constat contraire rouvre le point touché.

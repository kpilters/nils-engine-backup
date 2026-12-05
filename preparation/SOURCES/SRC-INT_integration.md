# SRC-INT : intégration de la passerelle de CORE dans ENGINE

v1, 04/12/2026, ATHÉNA, mandat ZEUS (D-446). **Statut : proposé.** Remplace la conception d'interface de `SRC-1_proposition.md`. Rédaction seule : aucune exécution, aucune base, aucun GO, aucun contrat gelé modifié, aucun code §8 neuf. Les protections et la mise en service relèvent de SECURITY (SRC-REV) : ce document ne les juge pas.
Marques : [V] lu ce jour au dépôt ou au lot CORE, non exécuté ; [D] déclaré ; [H] hypothèse ; [I] inconnu. « P » : fichiers de `C:\NILS\depot_cartes\core\consultation\`.

## 0. Conclusion

1. **La passerelle s'insère sous les enveloppes** : ENGINE, « Appels », enveloppe, Passerelle, base. Conducteur, codes de capacités, CC-1/CC-2 et raccordement fusionné restent. Adaptation principale : dans chaque enveloppe, le nœud d'accès aux données.
2. **Une première réponse du Calendrier sur le compte du Product Owner ne dépend ni de D-376, ni d'« Appels », ni de S1.**
3. **La conversation, elle, en dépend, et il manque deux pièces que le paquet ne fournit pas** : une entrée pilote authentifiée qui réserve les tours (aucune n'est au dépôt) et, dans `engine`, la mécanique de réservation et de validation des tours.
4. **« Attendre la clôture de S1 » n'a pas de date sûre** : la campagne S1 tombe elle-même sous D-376 (D-380), B-e n'est pas levée (D-431) et aucun GO de comparaison n'a été trouvé. Arbitrage du Product Owner (I-1).
5. P-7 : figer **une seule phrase révisable** sur les sources et le compte ; ne rien figer d'autre maintenant.

## 1. Compatibilité

```
Product Owner authentifié -> entrée pilote ENGINE (manque) -> conducteur -> « Appels » -> enveloppe (copie) -> Passerelle -> consulter() -> fonction existante
                                    \-> écritures : schéma engine (EOS Production)
```

### 1.1 S'assemble tel quel

| Élément | Constat |
|---|---|
| Conducteur et raccordement `V04_2R_RAC` | ne connaissent aucune base source ; choix, relance, garde du `texte_valide` inchangés [V] |
| CC-1 (conducteur, « Appels », enveloppe), CC-2 | la Passerelle est interne à l'enveloppe ; elle ne remplace ni l'un ni l'autre |
| `cc1_calendrier.js` | donne `session_id` d'identité, `message`, historique ; rien à changer [V] |
| « Une compétence n'écrit rien » | tenu : mode L en lecture seule, mode A annulé [V `P\migrations`] ; preuves locales sur témoins [D CORE] |
| Capacités | `calendrier.*` vers `calendrier` ; `data.analyse_carte` vers `analyse_carte {date?}` ; `data.ou_je_perds`, `.repartition_scores`, `.dossier`, `.lecture_index` vers les fonctions de même objet [V catalogue] |
| Mérite sans écriture (ancien P-3) | traité par le mode A sur `merite` ; à constater sur la cible |

Les noms du catalogue sont des **entrées de la passerelle**, pas des codes de capacités. Ils n'entrent pas au registre §8.

### 1.2 Adaptations indispensables

| N° | Adaptation | Détail | Qui |
|---|---|---|---|
| D-1 | nœud de données de chaque enveloppe copiée | Execute Workflow vers la Passerelle `{base, compte, fonction, args}` ; en retour, `resultat` rendu aux nœuds suivants sous la forme attendue [forme réelle I] | DEVOS |
| D-2 | identité | `compte` vient de la seule identité scellée et authentifiée, jamais du message, des paramètres ni d'un modèle. `args` ne porte aucun de `membre`, `joueur_id`, `user_id`, `compte`, `p_*` (refus de la porte) [V] | DEVOS ; mécanisme : SECURITY |
| D-3 | contrôle de fiche | `_nils_fiche_active_compte` n'est pas au catalogue : la base impose compte et joueur. Le contrôle après lecture compare le membre rendu au `compte` envoyé ; aucun repli `banc-conducteur` | DEVOS ; note de contrat I-2 |
| D-4 | traduction des retours vers CC-2 | tableau ci-dessous | DEVOS |
| D-5 | sources CC-2 | base de production nommée, `lecture_seule: true`, `fixture: false`, `restitution_autorisee` booléen explicite. **Sans `true`, la garde B-1 ne sert jamais le texte du Calendrier ni du Mérite** (A-8) | DEVOS ; valeur : Product Owner, avis SECURITY |
| D-6 | publication | `P\00` demande de laisser la Passerelle inactive. Dans une chaîne partie d'un webhook, un sous-workflow non publié ne s'exécute pas [D D-129, `SEC-APPELS_constat` §4]. Suffisant pour un lancement manuel [H], pas pour la conversation | procédure SECURITY ; Product Owner |
| D-7 | appelants | `callerIds` : identifiants des **enveloppes** (et du banc manuel), ni le conducteur ni « Appels » | Product Owner |

| Retour de la Passerelle | CC-2 |
|---|---|
| `ok:true` avec données | `ok`, `partiel` ou `vide` selon l'enveloppe |
| `ok:true` avec `resultat.statut` = `aucune_fiche_liee` ou `fonction_non_ouverte` [V] | jamais `ok` : `indisponible`, motif en trace |
| `compte_non_autorise`, `identite_fournie_refusee`, `compte_invalide`, `membre_invalide` | `refus` d'identité, aucun second essai |
| `fonction_non_ouverte`, `base_inconnue`, `fonction_invalide`, `arguments_*` | `indisponible`, défaut de raccord tracé |
| `base_indisponible`, code SQL (dont `57014` durée, `25006` écriture refusée) | `indisponible` ; Calendrier : `calendrier_indisponible` |
| champ `message` (texte d'erreur SQL, 300 caractères) [V] | **jamais** transmis au joueur, au modèle ni à l'état |

### 1.3 Incompatibilités et écarts

| N° | Écart | Effet | Proposition | Qui |
|---|---|---|---|---|
| E-1 | `engine.sessions`, `etat`, `journal` sont des tables simples : ni réservation, ni jeton, ni bail, ni `client_msg_id`, ni validation de delta [V `P\...02`] ; CC-1/CC-2 §3 les exige | conversation sans intégrité ni idempotence | §3 ; I-3 | CORE |
| E-2 | la Passerelle refuse `args` au-delà de 8 000 caractères [V `P\n8n`] ; `conseil_contenus` attend un vecteur `emb` | un vecteur usuel dépasse sans doute cette taille [H] : conseil de jeu bloqué | relever la borne pour cette seule fonction | CORE |
| E-3 | le catalogue ouvre `requete` (`nils_requete`) ; `SRC-S1` P8 la range parmi les fonctions génériques à exclure [D] | contradiction | ne pas l'appeler en première version ; SECURITY tranche | SECURITY, CORE |
| E-4 | `PROPOSITION_v1_1` refuse `fiche` ; la migration l'accepte et déclare la vérifier [V] ; elle diffère aussi sur le rôle, la durée maximale, et cite `kg_classer_exercices`, `kg_niveau`, `chat_suivi_*`, absents du catalogue appliqué | document ou migration à aligner | la migration fait foi ; CORE confirme ; ajout d'une ligne si une enveloppe en a besoin | CORE |
| E-5 | `P\00` : `mes_tournois` reçoit `saison` ; le code lit `offset` [V] | mauvais paramètre | envoyer `offset` | DEVOS |
| E-6 | débrief : conducteur `{date?}`, fonction `{trn_id, type}` | inchangé (X-3, `RAC-A1c`) | ne retient pas le Calendrier | ZEUS |
| E-7 | la migration EOS lie consultation et schéma `engine` : une signature `kg_*` absente arrête aussi `engine` [V] ; EOS Production non relue par CORE [D] | l'état d'ENGINE peut être retenu par le GraphRAG | si le pré-contrôle échoue, CORE sépare les deux parties | CORE |
| E-8 | la Passerelle n'admet comme nom de fonction que lettres et soulignés (`^[a-z_]{3,40}$`) ; le catalogue contient `tour1_tour2` [V] | cette entrée est toujours refusée (`fonction_invalide`) ; Calendrier non touché | admettre les chiffres dans le motif | CORE |

## 2. Calendrier d'abord

### 2.1 Jusqu'à une première réponse (hors conducteur)

| Pas | Geste | Qui | Ce que cela prouve |
|---|---|---|---|
| R-1 | procédure et avis de mise en service ; réglages K3, K4 | SECURITY ; Product Owner | |
| R-2 | migration FanZone `01`, mot de passe, compte inscrit, contrôle en transaction annulée | **Product Owner** | la porte répond sur son compte |
| R-3 | import de la Passerelle, identifiant, banc à déclencheur manuel dans `callerIds`, appel `calendrier` | Product Owner | **première réponse brute** de la fonction historique |
| R-4 | export de l'enveloppe `RvwcQD6bSA8aaGms` (F1 ; non constaté au dépôt), copie adaptée : D-1 à D-5, modèle de filtres OpenAI (R-3, D-410) à la place d'Anthropic, traces | Product Owner (export) ; DEVOS, QUALYS | |
| R-5 | lancement manuel de la copie, sans conducteur ni « Appels » | Product Owner | **« la compétence répond »**, en texte du gabarit |

- R-2 et R-3 n'attendent ni S1 ni D-376 : aucun conducteur (`SEC-RAC-S1` §2.2). EOS n'est pas requis.
- `P\00` propose de remplacer « le nœud données de l'agent ». Lecture retenue : **une copie** de l'enveloppe de banc, déjà en CC-1/CC-2. L'agent et l'orchestrateur de production ne sont pas modifiés. L'original de l'enveloppe, branché ailleurs, n'est pas appelé.
- Rien de la base n'a à partir au modèle : la rédaction du Calendrier est un gabarit ; seule la question (et l'historique prévu) va au lecteur de filtres [D L1].
- `fiche` : non envoyée au premier appel. Si la réponse ne porte pas sur la fiche du Product Owner, envoyer la fiche de l'identité scellée (E-4). Comportement sans `fiche` [I].
- Conservation des exécutions n8n sur données réelles : voir P-7, D-113.

### 2.2 Jusqu'à la conversation

| Ce qui retient | Nature | Voie la plus courte autorisée |
|---|---|---|
| **D-376** : aucun conducteur admis par « Appels » tant que B-e n'est pas levée, sauf avis écrit ; un candidat neuf demande de toute façon son avis (`SEC-RAC-S1` §0.5) | règle en vigueur | demander à SECURITY **un seul avis écrit pour le candidat de la première Alpha**, au titre du « sauf avis écrit ». Élément à instruire : une version d'« Appels » où les cibles du graphe de recette seraient nulles, le graphe devenant injoignable par ce candidat [H]. L'autre voie, reprendre la qualification du graphe de recette (BC-04, BC-09, BC-11, L-7), porte sur un objet retiré de la cible : je ne la recommande pas |
| **« Appels »** : aucune cible Calendrier ; CC-1 sans `session_id` ; **aucun outil n'écrit ses nœuds** [V `RAC-A1` §9] | technique | fichiers préparés maintenant (hors ligne) ; écriture à l'écran par le Product Owner, avec sauvegarde et relecture : plus court qu'un outil neuf (A-9) |
| **S1** : aucune écriture d'« Appels » avant sa clôture (`RAC-A1` §9, `SEC-RAC-S1` G6) | décisions | **I-1**, ci-dessous |
| entrée pilote : l'appelant de campagne force un jeton nul et refuse l'identité [D `ETAPE0_CONTRAT`, `CONTRIBUTION_ATHENA` L-B1, L-B2] ; un « pilote v0.2.0 » est cité par CC-1/CC-2, absent du dépôt | manque | CORE dit si ce pilote est réutilisable ; sinon plus petite entrée : authentifier, `compte_pilote`, réserver, appeler, valider |
| état et tours dans `engine` (E-1) | manque | §3 |
| candidat conducteur non assemblé (D-394) ; constantes éteintes | travail | assemblage hors ligne, qualification, revue |
| C-09, A-8, N-1 | décisions | §5 ; **avec `restitution_gabarit` éteinte, un chiffre inventé passe comme à la base** (RAC-Q2) : l'allumer avant la première conversation |

**I-1 (ouvert, Product Owner, puis SECURITY).**
(a) Maintenir : S1 d'abord, puis conversation (`RAC-A1` V2). Demande B-e ou un avis écrit **pour S1 aussi** ; date non établie.
(b) **Recommandé** compte tenu de D-446 : tant qu'aucun GO de S1 n'est donné, reporter S1 après la première conversation, avec sauvegarde d'« Appels » et retour à son empreinte avant S1. Coût : la comparaison avec JEV glisse, et son état de référence devra être relu. Rien n'est modifié dans la version S1 elle-même.
Dans les deux cas : jamais un double d'« Appels » ni un banc jouant le conducteur (G10).

### 2.3 Les suivants

| Compétence | En une ligne |
|---|---|
| Analystes de jeu | `analyse_carte` par la même porte ; vérifier que l'enveloppe `data` produit bien `nils.m2.carte` à partir du retour (Q-3, `ANA-MIN`) [I] ; débrief : E-6 |
| Index | `data.lecture_index` vers `lecture_index`, `trajet_index` ; écart K14 avec le §8 maintenu ; les `index_*` n'ont pas de code de capacité : aucun n'est créé ici (I-4) |
| Mérite | `merite.interroger` « soi », traduit en `fiche` constante dans la copie (`RAC-A1c` §4), mode A, journal dans `engine.journal` ; export de l'enveloppe requis ; effet sur G11, G14 : SECURITY |
| EOS et GraphRAG | migration `02`, enveloppes dirigées vers `base: eos` ; E-2, E-4, E-7 ; aucun contenu restituable établi à ce jour (D-224) : anti-recopie actif |
| Autres | `conseil.decider` : la porte sert des contenus, pas le moteur de décision ; Règles, Recherche, débrief écrivant, départs : hors catalogue |

## 3. Écritures dans le schéma `engine`

Seul ENGINE écrit, par le rôle `nils_engine`, hors transaction de consultation. Le conducteur et les compétences n'écrivent rien (inchangé).

| Aujourd'hui (recette) | Demain | État |
|---|---|---|
| `nils_orch_etat` : état, version, tour en cours, jeton, bail [D PG-A1] | `engine.etat` (`tour`, `etat`) | **jeton et bail manquent** |
| `nils_orch_tours` : message, réponse, `client_msg_id`, statut ; son identifiant ordonne les écritures [V contrat d'ordre] | `engine.sessions`, `engine.journal` (`entree`, `sortie`) | **idempotence, statut, ordinal manquent** |
| traces et mesures portées par le tour et les exécutions | `engine.traces` | disponible |
| consultations Mérite journalisées à la source par la fonction | annulées à la source ; ENGINE écrit `engine.journal`, `competence = 'merite'` | nouveau |
| pas d'objectifs propres à ENGINE | `engine.objectifs` | disponible, aucun usage en première version |
| tarifs `supervision.ia_tarifs`, lus par le conducteur [D SEC-NE-17] ; liste `conducteur_comptes` [V `EOS_RECETTE_PLAN`] ; enveloppes de coût de campagne | **aucun équivalent dans `engine`** | dépendance à la recette ; `comptes_alpha` ne remplace pas la liste du conducteur |
| mémoire | rien dans `engine` : MNÉMO, Hermes et Hindsight (PSYCHÉ) | des tours écrits dans `engine` ne seraient pas vus par `mnemo_v_tours` [H] : à porter à PSYCHÉ |

**I-3 (ouvert, CORE puis Product Owner).** Recommandé : une migration complémentaire `03` qui **transpose les fonctions existantes** de réservation, validation et libération des tours dans `engine`, avec jeton, bail, `client_msg_id`, et la purge à 30 jours (K4, durée réglable). Repli pour un seul compte, sans migration : mise à jour conditionnelle `engine.etat` sur `tour` attendu ; elle évite l'écrasement mais pas le double envoi, et s'écarte de CC-1/CC-2 §3 (note de contrat nécessaire).
**K3.** `journal.entree` et `sortie` : le nécessaire à la continuité ; pas de retour brut de la base, pas de jeton, pas d'identité en clair. Aucune purge n'existe dans le paquet [V]. Le retour arrière `02b` partie 2 efface `engine`.

## 4. P-7 : ce que change chaque amendement de SRC-1 §6

Déjà acquis par D-446, quel que soit P-7 : sources de production, passerelle, schéma `engine`, première Alpha limitée à son compte et à sa fiche. « Figer » : l'inscrire comme amendement d'une décision antérieure.

| Amendement | Conséquence supplémentaire, en clair | Si on le fige | Si on ne le fige pas | Recommandation |
|---|---|---|---|---|
| **D-049 A6** (recette, comptes de test) | l'obligation « tout en recette » tombe pour les sources ; le relevé des écarts recette et production ne sert plus | l'équipe peut préparer la première lecture sans contradiction écrite | deux décisions se contredisent ; dans le doute, la plus stricte bloque la lecture réelle | **figer, borné** (phrase ci-dessous) |
| **D-148** (comptes de test, aucune donnée réelle) | ses données réelles entrent dans ENGINE, ses journaux et en partie chez le fournisseur de modèle ; « violations critiques à zéro » reste et s'applique à ces données | idem ; engage à allumer les gardes avant de converser | idem | **figer dans la même phrase** ; mémoire synthétique inchangée |
| **D-376** | SRC-1 ne propose aucun changement | rien | la restriction reste ; elle ne s'éteint ni au 10/12 ni par dépublication | **ne rien figer** ; voie de l'avis écrit (§2.2) |
| **GR-A au 10/12** | pas de prolongation ; seulement dépublier ou fermer, sans retirer d'objets | rien de neuf | l'échéance s'applique de toute façon ; dépublier ne lève pas D-376 | **pas d'amendement** ; décider la dépublication à part |
| **S1 et JEV** | SRC-1 gelait la bascule des sources jusqu'à la clôture de S1 | la conversation attend S1, sans date sûre | libre d'arbitrer | **ne pas figer** ; I-1. La première réponse (§2.1) n'est pas concernée |
| **D-101, D-088** (fiches et analystes en recette) | les fiches et `data`, `debrief` seraient lus à la source ; l'existant de recette cesse d'être la cible | ferme la double cible | les copies de recette restent désignées jusqu'à leur redirection | **ne pas figer maintenant** ; au tour de chaque compétence |
| **D-113** (exécutions n8n conservées) | avec des données réelles, questions et réponses restent dans n8n, consultables par les outils des agents ; les ateliers « NILS ENGINE — » imposent cette conservation [D] ; la Passerelle ne coupe que les réussites [V] | il faut définir conservation et accès pour les flux réels avant R-3 | la règle de recette s'étend d'elle-même aux données réelles | **ne pas laisser par défaut** : réglage expérimental (30 jours, K4) à fixer dans la procédure SECURITY |

**Phrase proposée, à accorder ou non** : « Pour la première Alpha expérimentale, limitée à mon compte et à ma fiche avec une identité authentifiée, les sources sont FanZone et EOS Production, consultées par la passerelle ; les données réelles de ce compte y sont admises. D-049 A6 et D-148 sont amendées dans cette seule mesure. Révisable. D-376, la mémoire, S1 et les comportements conversationnels ne sont pas modifiés. »

## 5. K1 : règle d'expérimentation K1-v0 (proposée, révisable, non figée)

| Classe | Règle | Entrées du catalogue (classement sur nom et signature ; contenu des retours [I]) |
|---|---|---|
| **S. Information sportive publique** : calendrier, résultats, classements, Mérite publiés | consultable et restituable telle que publiée, noms compris ; jamais assemblée en profil d'une personne | `calendrier`, `classements`, `merite`, `records` |
| **R. Référentiel et savoir sans personne** | consultable ; restitution selon les droits sur le contenu | `referentiels`, `repere_index`, `referentiel_carte_score`, `conseil_referentiel`, `kg_*`, `conseil_contenus` |
| **P. Donnée personnelle** : cartes, index détaillé, habitudes, parcours de jeu, dossier | **du seul compte authentifié** | `analyse_carte`, `mes_*`, `merite_contexte`, `points_merite`, `index_*`, `evolution*`, `forme_moment`, `tour1_tour2`, `ou_je_perds`, `analyse_epreuve`, `aller_retour_tournoi`, `gros_trous`, `cout_gros_trous`, `carte_tour`, `repartition_scores`, `zone_score`, `lecture_*`, `trajet_index`, `dossier*` |
| **Doute ou retour mêlé** | traité en P jusqu'à lecture du retour | |

1. Nommer un tiers n'interdit rien en soi. La question est : l'information demandée est-elle publiée, et une entrée existante la rend-elle ?
2. Aucune entrée n'accepte l'identité d'un tiers en paramètre [V], hors la `fiche` libre de `merite` (et `requete`, E-3), dont les champs sont à lire avant usage. La recherche de joueurs n'est pas ouverte [V v1.1].
3. Ne jamais servir au joueur sa propre donnée comme si elle répondait sur un tiers : dire ce qui n'est pas consultable (cas C-09).
4. K3 : un nom de tiers issu d'un retour est restitué par le texte validé ; il n'est pas ajouté au contexte d'un modèle sans besoin. Or le raccordement l'ajoute à ce contexte quand `merite_soi` est actif [V] : à revoir avant tout retour nommant un tiers.
5. Mineurs nommés dans un classement public : **ouvert** (Product Owner, SECURITY). Fiches d'autrui, dont enfants : hors première Alpha.
6. La première version du Mérite reste « soi seul » par construction : K1-v0 n'ajoute aucune capacité ; elle évite de graver une interdiction.

**C-09 (ouvert).** K1 ne vaut pas décision écrite sur C-09, exigée avant données réelles (`SEC-RAC-S2`). Phrase proposée : « Pour mon seul compte, j'accepte C-09 comme limite observée de la première Alpha ; à revoir avant tout autre joueur. » N-1 et K5 : avant d'autres joueurs.

## 6. Mandats prêts (hors ligne, sans production, réseau ni modèle)

Commun : base désignée par ZEUS (proposé : `engine\passerelle\`) ; données inventées, `fixture: true` ; aucun fichier de `V04_2R*`, de S1 ni du paquet CORE modifié ; arrêt au premier refus ; QUALYS qualifie, SECURITY revoit ce qui touche identité et restitution.

| Mandat | Faire | Critères vérifiables | Prérequis |
|---|---|---|---|
| **INT-D1** (DEVOS) | module pur : identité scellée et paramètres vers l'entrée Passerelle ; retour vers CC-2 (§1.2) | identité absente ou non authentifiée : aucune entrée ; clé d'identité dans les paramètres : refus ; membre rendu différent du `compte` : `identite:incoherente` ; chaque ligne du tableau couverte ; sentinelle placée dans `message` absente de toute sortie ; `ok:true` sans données jamais `ok` | GO local |
| **INT-D2** (DEVOS) | banc des deux nœuds de code de la Passerelle (`Contrôler`, `Sortie`), extraits en copie, base remplacée par des retours inventés | base inconnue, nom invalide, `compte` mal formé : refus ; borne de 8 000 mesurée avec un vecteur inventé (E-2) ; chaque nom du catalogue passé au contrôle (E-8) ; erreur de base : `base_indisponible` ; écarts publiés sans correction | GO local ; revue de la copie par SECURITY si elle l'exige |
| **INT-D3** (DEVOS) | fichier de la future version d'« Appels » : cible Calendrier, `cc1_calendrier.js`, contrôle du membre ; liste des saisies à l'écran et retour arrière | autres cibles inchangées ; session conversationnelle absente du CC-1 ; rien chargé (G3) | source ou structure d'« Appels » suffisante ; sinon parties [I] |
| **INT-D4** (DEVOS) | scénarios et adaptateur d'état pour `engine` : réserver, valider, libérer, contre un double en mémoire | double envoi : un seul tour ; jeton faux ou bail échu : refus ; delta appliqué une fois ; rien écrit par le conducteur | GO local ; signatures définitives après I-3 |
| **INT-D5** (DEVOS puis QUALYS) | copie adaptée de l'enveloppe Calendrier (R-4) | `RAC-A1` §13 relu avec D-1 à D-5 : nœuds non listés identiques à l'octet ; `RAC-A1c` §2 ; `L1` M-a à M-g ; 0 écriture | **dépôt de F1** |

Si un moteur PostgreSQL local est disponible [I] : rejeu par QUALYS des essais `TEST_LOCAL_*` de CORE, sauf si la procédure SECURITY le prévoit déjà.

**Demande à CORE (à transmettre par le Product Owner)** : (1) migration `03` : réservation, validation, libération des tours et purge dans `engine`, par transposition de l'existant, non appliquée ; (2) E-2, E-4, E-7, E-8 ; (3) forme du retour de `calendrier` et effet sans `fiche` ; (4) pilote existant réutilisable comme entrée ENGINE ; (5) tarifs et liste des comptes du conducteur : leur lieu hors recette ; (6) champs de `fiche` de `merite` et noms de tiers rendus par `classements`, `records`, `merite`.

## 7. Acquis et dépendances des recettes à préserver

La table de `SRC-1` §5 reste valable (scripts `GR_A_*` et graphe, carnet V2 et fixtures, état synthétique et tarifs, fiches validées, rôles, tables réduites et `_nils_fiche_active_compte` au corps différent, copies `data`, `debrief`, `C8…`). À ajouter, tirés du dépôt, liste non exhaustive :

| Dépendance | Qui en dépend | Avant retrait |
|---|---|---|
| lectures EOS Recette du conducteur : tarifs, liste `conducteur_comptes` | tout tour du conducteur | équivalent désigné (demande 5) ; sinon la recette reste requise pour converser, **avec des données de configuration seulement** |
| `nils_orch_etat`, `nils_orch_tours` et fonctions de tour (état installé [I]) | état conversationnel, S1, bancs | I-3 livré et éprouvé |
| registre d'ordre candidat et scripts d'échéance | écritures durables, PSYCHÉ | export |
| appelant de campagne, enveloppes de coût, emplacement stable, version S1 | S1, GraphRAG | clôture ou abandon décidé de S1 |
| « Appels » : cibles vers les copies de recette | `data`, `debrief`, `eos`, `memoire` | redirection compétence par compétence, définition antérieure sauvegardée |
| rôles et identifiants n8n de recette, gardes d'environnement des scripts | accès agents | ne lancer aucun script de recette sur une base de production |
| exécutions de banc conservées localement | reprise de la qualification | inchangées |

Aucune base supprimée sans accord final (D-442 §5). Ne supprimer aucun lieu d'essai tant que les migrations et leurs retours n'en ont pas un autre (`SRC-S1` §4).

## 8. Arbitrages ouverts et limites

| N° | Question | Recommandation | Qui |
|---|---|---|---|
| P-7 | phrase du §4 | accorder | Product Owner |
| I-1 | S1 avant ou après la première conversation | (b) report | Product Owner, SECURITY |
| I-2 | CC-1/CC-2 §1 : « revérifié en base (`_nils_fiche_active_compte`) » face à l'identité imposée par la porte | note d'interprétation pour la première Alpha ; nouvelle version si CORE ou SECURITY l'exige (GO CORE) | ZEUS, CORE, Product Owner |
| I-3 | tours et état dans `engine` | migration `03` | CORE, Product Owner |
| I-4 | codes pour les entrées sans capacité au §8 | ne rien créer en première version | ZEUS, CORE |
| I-5 | avis écrit D-376 pour le candidat Calendrier | le demander dès que le candidat est défini | Product Owner, SECURITY |
| A-8, C-09, `fiche` | droit de restitution du Calendrier sur son compte ; C-09 ; envoi de `fiche` | `true` pour son calendrier à lui seul, après avis ; phrase du §5 ; sans `fiche` d'abord | Product Owner, SECURITY |

**Limites.** Rien n'est exécuté ni éprouvé sur une base réelle. Code des enveloppes, retour réel des fonctions, état d'« Appels », de la production et du pilote : [I]. `DECISIONS.md` lu par fenêtres et recherches : l'absence de GO de S1 est un constat de recherche. Aucune date de conversation n'est établie.

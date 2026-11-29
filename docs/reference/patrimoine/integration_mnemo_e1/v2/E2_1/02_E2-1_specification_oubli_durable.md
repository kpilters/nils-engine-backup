# E2-1 / Spécification de l'oubli durable (27/11/2026)

Statut : **spécification, non appliquée, non exécutée.** Aucun appel Cloud, aucune nuit Mnémo, D0-v1 et conducteur inchangés. Sources lues : E2M0_00/01/02 (MEMORY), corps réels de `nils_tour_qualifier`, `objectif_declarer`, `nils_empreinte_ligne`, contraintes de `nils_tour_qualification`. Arbitrages de Kris du 27/11 22:41 intégrés.

## 1. Ce que le joueur vit (usage avant technique)

| Il dit | Immédiatement | Après la nuit | NILS peut dire |
|---|---|---|---|
| « Oublie que je joue le dimanche » | La ligne n'est plus lue, dans aucune conversation | Ligne retirée, frontière inscrite | « Je n'utiliserai plus cette information. » Jamais « effacé partout » |
| « Oublie cet objectif » | Engagement **et** ligne n'ont plus aucun effet en lecture ; plus de relance | Les deux sont retirés | Idem. **Pas de question** si une seule cible plausible |
| « J'abandonne / laisse tomber cet objectif » | Statut `abandonne`, historique conservé | Inchangé | « Je ne te le proposerai plus. » (abandon par défaut : moins destructeur, réversible) |
| « Oublie ça » avec 2 cibles plausibles ou aucune | Rien n'est exclu | Rien | **Une** question, sur la cible |
| Il redit la chose après l'oubli | Rien n'est recréé sans son énoncé explicite | Revient avec cette seule parole pour source | Une question au plus |

## 2. Règle d'ambiguïté (remplace la proposition d'E2-0)

« Oublie cet objectif » n'est **pas** ambigu par principe. On ne questionne que si l'intention ou la cible est réellement incertaine :

| Situation | Décision |
|---|---|
| Impératif d'oubli net (motif CORE) + une seule cible plausible (un seul engagement actif, ou une seule ligne dont l'empreinte correspond) | Exécuter la procédure, 0 question |
| Impératif d'oubli + plusieurs cibles plausibles, ou aucune cible trouvée | 1 question sur la cible ; sans réponse, rien n'est oublié et rien n'est promis |
| Intention incertaine (« Ignore ça » sans antécédent, signal JEV non net et pas de motif) | Pas d'oubli, dialogue normal |
| « Laisse tomber l'objectif » | Abandon (statut), pas oubli ; pas de question |
| Demande de consultation (« Qu'est-ce que tu retiens sur mes objectifs ? ») | Jamais un oubli (voir 03, § 4) |

## 3. Quatre objets, quatre traitements

| Objet visé | Clé de ciblage | Exclusion immédiate | Exécution durable |
|---|---|---|---|
| Ligne consolidée du carnet | empreinte de ligne (`nils_empreinte_ligne`) | Oui, en lecture | `carnet_oublier_ligne` (qualification obligatoire) |
| Engagement | clé d'engagement ; empreinte de ciblage = `sha256('engagement:' \|\| clé)` (64 hex, respecte la contrainte) | Oui, en lecture | `carnet_oublier(p_cles)` via un enchaîneur (§ 6) |
| Information **non encore consolidée** | aucune ligne n'existe | Fil de session + masquage de la source côté lecture du tour (voir § 5) | O0 : détecter à la nuit suivante si Mnémo l'a écrite, puis qualifier et exécuter |
| Résumé dérivé (bloc chat / complet) | recalculé par la base à partir des lignes restantes | Suit les lignes exclues ; **bloc stocké non filtré en lecture** : à lire dans le plan du lot 2 | Recalcul à l'exécution de `carnet_oublier_ligne` |

Constat à traiter dans le lot 2 : si `carnet_lire_pour_tour` renvoie aussi les blocs stockés (chat/complet), l'exclusion doit les écarter ou les recalculer en lecture, sinon une ligne exclue peut survivre dans un résumé dérivé. À vérifier sur le corps de la fonction avant de coder.

## 4. Exclusion de lecture avant la nuit (option 1 retenue, sous ratification SECURITY)

Principe : état « oubli en attente » **calculé**, jamais stocké : qualifications `demande_oubli` moins ce qui est levé ou exécuté. Pas de nouvelle table.

Un oubli est **en attente pour une empreinte e et un compte M** si :
1. il existe une qualification `demande_oubli` (tour T, e, M) ;
2. aucune qualification `declaration` de M sur e dans un tour **postérieur** (par `cree_le`) à T ;
3. portée : le carnet **de la fiche du tour T** et le carnet `_compte` de M ; jamais une autre fiche, jamais un autre compte. (La portée sur `_compte` est volontairement large : exclure trop est sans danger pour un oubli ; point à ratifier.)

`carnet_lire_pour_tour` écarte alors les lignes dont l'empreinte est en attente et les engagements dont `sha256('engagement:'||clé)` l'est. Si l'oubli est exécuté, la ligne n'existe plus : l'exclusion devient sans objet et sans effet.

Modification : une fonction d'aide en lecture seule (`nils_oubli_en_attente(p_membre, p_carnet_fiche)`, DEFINER, STABLE, `search_path ''`), appelée par `carnet_lire_pour_tour` — esquisse dans le fichier 01 du lot 2 ci-dessous. Le conducteur n'est pas modifié : la lecture passe déjà par `carnet_lire_pour_tour`.

## 5. Information non consolidée (cas E2a-9)

- **Tout de suite** : le fil de session l'exclut (déjà couvert par la neutralisation de session).
- **Durable** : aucun chemin d'écriture de `masque_memoire` n'existe (constat C-7). Position retenue : **O0 d'abord**, comme MEMORY l'a posé. À la première nuit E2a, mesurer si Mnémo écrit la ligne malgré la demande. Si oui, la ligne existe, donc E2a-9b : qualification + exclusion de lecture dans l'intervalle + exécution la nuit suivante. Ne construire un écrivain de `masque_memoire` (O1) que si la mesure démontre la nécessité. O2 (modifier Mnémo) reste interdit.
- Honnêteté vis-à-vis du joueur : on ne dit jamais « c'est oublié » pour une information non encore consolidée ; on dit « je n'en tiendrai plus compte ».

## 6. Ordre : demande, exécution, re-déclaration

| Instant | Événement | Effet |
|---|---|---|
| T0 | Demande d'oubli | Qualification `demande_oubli` (ligne et/ou engagement) ; exclusion de lecture active **dès l'enregistrement** |
| T0 → nuit | Autres sessions du joueur | La cible n'est ni lue ni utilisée |
| Nuit | Exécution | Ordre fixé : (1) `carnet_oublier_ligne` (frontière, `carnet_oublis`) puis (2) `carnet_oublier` sur la clé d'engagement. Un seul enchaîneur, une transaction, journal des deux opérations |
| Après | Re-déclaration explicite (nouveau tour, qualification `declaration`) | Lève l'exclusion pour les tours **postérieurs** ; la ligne revient la nuit suivante avec cette seule parole pour source |
| Toujours | Tour **antérieur** à la demande | Jamais ré-introduit : frontière côté Mnémo (`oubli_ligne.appliquer`), exclusion côté lecture |

Garde-fous obligatoires (constats MEMORY) :
- **C-6** : l'enchaîneur ne doit **jamais** appeler `nils_ordre_ligne_oubli` sans qualification valable (sinon remise à zéro d'une frontière existante). Précondition : qualification présente, sinon refus fermé et journal.
- **C-8** : `objectif_declarer` n'a aucun garde d'ordre et ne reçoit pas le tour source. Garde à porter par un **enveloppeur** appelé par le conducteur (`nils_objectif_declarer_garde(p_session,p_tour_id,p_membre,p_fiche,p_cle,p_engagement)`) : refuser si une demande d'oubli sur `sha256('engagement:'||clé)` existe sans `declaration` postérieure sur ce tour. `objectif_declarer` reste inchangée.
- **C-2** : retirer un engagement ne passe par aucun ordre ni frontière ; l'enchaîneur en tient lieu (journal + tombeau de clé par qualification), sans modifier `carnet_oublier`.

## 7. Échec de la consolidation ou de l'exécution

| Échec | Comportement |
|---|---|
| Exécution de la nuit en échec ou nuit non lancée | L'exclusion **reste** (protectrice, aucune échéance) ; la demande est réessayée chaque nuit ; alerte Hermes (registre) après deux nuits sans exécution |
| Exécution partielle (ligne retirée, engagement non) | La transaction annule l'ensemble ; rien de partiel ; l'exclusion couvre toujours les deux |
| Consolidation qui réécrit la ligne malgré la demande | Détectée par E2a-9b ; qualification possible (la ligne existe) ; exécution suivante |
| Qualification absente (JEV ou signal manquant) | Voir 03, § 3 : échéance de 72 h, jamais d'état indéfini |

## 8. Critères d'acceptation pour E2a (tests, tous hors Cloud d'abord)

E2a-1, 2, 3a/b/c, 5, 7a/b/c/d, 9a/b/c de MEMORY ; plus : (a) un oubli d'engagement sur compte A n'affecte pas compte B ni autre fiche ; (b) l'exclusion disparaît après exécution sans résidu ; (c) la re-déclaration lève l'exclusion pour le seul tour postérieur ; (d) rejeu de `objectif_declarer` après oubli refusé ; (e) idempotence de la nuit rejouée ; (f) E1-13 v2 avant/après.

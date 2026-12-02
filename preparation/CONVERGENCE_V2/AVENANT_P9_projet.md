# Avenant P9 simplifiée (projet)

V2-AVN, v1, 03/12/2026, ATHÉNA (architecture, et rôle CORE par désignation D-150), GO 3, D-150, D-151.
**Statut : projet. Non gelé, non signé par SECURITY. Aucun texte gelé n'est modifié. Aucun GO de développement, de données réelles ou de production.**
Acquis (D-151) : ARB-S1, S2, S6 ratifiés ; quatre mécaniques validées ; S3 à S5 délégués à ATHÉNA et SECURITY.
Sources : `P9_A_RATIFIER.md`, `SEC-P9_avis.md` (conditions P1 à P5, R1 à R9), `EXTRAIT_MNEMO.md`, passages visés des deux contrats. Aucun essai exécuté.

Trois notions à ne pas confondre : **conservation technique** (l'information reste stockée) ; **exclusion du raisonnement** (NILS ne la lit plus ni ne s'en sert) ; **effacement définitif** (elle est détruite). « Ne plus utiliser » impose la deuxième, pas la troisième.

## 1. Modalités décidées (ATHÉNA et CORE ; effectives après signature SECURITY)

| Réf. | Décision | Dès le pilote synthétique, si la fonction visée existe | Avant toute donnée réelle |
|---|---|---|---|
| **S3** | Risques résiduels acceptés sous deux conditions : refus des réécritures tardives ; rien de resservi tant que la demande n'est pas appliquée. Le rappel d'une archive antérieure n'est plus un risque accepté : il est interdit (§2) | P1, P2, P3. La suspension P1 vise carnet, dérivés du carnet et index E2 | R1 (essai, y compris traitement lancé pendant la suspension ; la version avance après effacement ou masquage des sources, ou de nouveau à la réactivation) ; R2 ; R3 |
| **S4** | Redite simple : seul un message du joueur authentifié, daté par le serveur après la demande, recrée. Ni file d'attente ni double contrôle. Sur une cible exclue : ancrage de classe 1 ou 4 sur ce message ; les classes 2 et 3 ne suffisent pas. Ni réponse de NILS, ni « oui » à sa reformulation, ni ancien tour retraité. Date ou auteur incertain : pas de recréation. La redite ne rouvre pas les archives antérieures | P4 | R4 (cas négatifs et isolation) |
| **S5** | « Effacer » et « supprimer le compte » détruisent aussi les sources, texte des conversations compris, par procédure manuelle sur liste écrite d'emplacements. « Repartir de zéro » conserve les conversations, masquées | P5 | R5, R6, R7 (ci-dessous) ; R8, R9 |

**Sort de la fiche vidée (R7).** Repartir de zéro ou effacement sans fermeture : la fiche reste, vide, version avancée. Suppression de compte : la fiche vidée est détruite après vérification qu'aucun traitement lancé avant la suspension ne peut encore publier, et seulement si le refus « joueur absent » est essayé ; l'identifiant n'est jamais réattribué. Il ne subsiste que l'entrée de registre, sans contenu.

**Registre des demandes (à construire).** Joueur et cible par identifiants, jamais leur texte ; type ; date serveur ; état (reçue, appliquée) ; confirmation au joueur. Il est hors du périmètre restauré et rejoué avant réouverture (R9). Sa durée de conservation couvre au moins celle des sauvegardes ; au-delà : [inconnu], point réglementaire.

## 2. Exclusion sur les archives : un horizon par joueur

**Avis de proportion.** Filtrer par le sens, dans toutes les archives, la seule information visée et ses paraphrases n'est pas garantissable sans un mécanisme disproportionné (jugement par modèle, lignées, ordonnancement). Il est écarté. Repli retenu : **une date au lieu d'un tri**.

**Règle.** Soit H la date serveur de clôture de la dernière demande « ne plus utiliser » du joueur (tour de confirmation compris, clarification de la cible comprise).

1. Au point de lecture unique (E6), aucun contenu d'archive antérieur ou égal à H n'est servi au raisonnement, quel que soit son sujet. Cela vaut aussi quand le joueur interroge NILS sur ses anciennes conversations.
2. Un tour postérieur à H n'est admissible que s'il a été produit sans contexte antérieur à H : conversation de la demande après coupure, ou conversation ouverte après H.
3. Un dérivé (résumé, rappel, observation) n'est servi que si **toutes** ses sources sont connues et admissibles. Date, auteur ou source inconnus : exclu.
4. La règle vaut pour tout lecteur qui alimente le raisonnement ou la mémoire, consolidation de nuit comprise.
5. H ne recule jamais. La redite (S4) fait revenir l'information par le message nouveau seul.
6. **Refus tant que non garanti** : un lecteur qui ne sait pas appliquer H ne sert rien à ce joueur (`suspendu`). Registre illisible : ni carnet ni archive.
7. Tant que la demande n'est pas « appliquée » : ni carnet, ni dérivé, ni index, ni archive, y compris si la cible reste floue. « Appliquée » signifie : ligne retirée, recréation refusée, et carnet et engagements relus sans mention de la cible. Si cette relecture ne peut conclure, la demande reste non appliquée.

C'est la marque de masquage déjà prévue pour « repartir de zéro » (`masque_memoire`, absente aujourd'hui), posée sans vider le carnet. Ni génération, ni reconstruction, ni effacement automatique : P9 n'est pas réintroduite.

**Coût assumé.** Après une demande, NILS ne consulte plus aucune conversation antérieure de ce joueur ; ce qui y avait été dit et n'était pas encore au carnet est perdu pour la mémoire. La conservation technique est inchangée. L'accès du joueur à ses propres données ne passe pas par le raisonnement de NILS.

**Hindsight, le jour venu.** Mêmes règles. S'il ne prouve pas la provenance complète d'un élément : `suspendu` pour ce joueur jusqu'à suppression de sa banque et reconstruction manuelle à partir des seules sources admissibles, vérifiée. Aucun oubli fin n'est exigé. Son entrée dans l'Alpha reste soumise à un GO distinct.

**Limites qui demeurent** (à dire au joueur, R3) : une demande non reconnue comme telle n'a aucun effet ; une paraphrase déjà inscrite ailleurs au carnet ou aux engagements peut échapper à la relecture ; avant retrait, la conservation dans les sauvegardes et chez les fournisseurs n'est pas touchée.

**Exigibilité.**

| Dès le pilote synthétique | Avant toute donnée réelle |
|---|---|
| Aucune consultation d'archives n'est ouverte (`rappel` vide) ; une conversation nouvelle part avec un historique vide | Avant d'ouvrir tout lecteur d'archives (même en recette) : H appliqué et essayé sur ce lecteur |
| Conversation en cours : tours antérieurs ou égaux à la demande exclus. Si la coupure n'est pas démontrée, ne rien promettre et ouvrir une conversation neuve | Liste des lecteurs de conversations, chacun testé contre le masque (R2) |
| Lecture du carnet : seulement si un état de suspension par compte est lisible. Faute de registre construit : suspension manuelle du carnet du compte synthétique avant toute nouvelle conversation ; faute de cela, pas de carnet sur ce compte. NILS ne promet rien au-delà de la conversation (P2) | Registre durable, rejoué après restauration ; essai complet des procédures sur compte synthétique ; durées de sauvegarde constatées et annoncées ; obligations réglementaires et délai légal confirmés |

## 3. Avenant aux textes figés (texte à geler)

Portée : prospective. Aucune campagne, banc, attendu ou verdict antérieur n'est rejoué ni renoté. L'état d'implémentation des champs remplacés est [inconnu].

### 3.1 `CONTRAT_CONDUCTEUR_CANDIDAT_v0_4_ET_CRITERES_v1.md`

| Passage | Remplacé | Par |
|---|---|---|
| E2, « Lecture » | « la portée, la génération courante, la frontière d'oubli et la suspension P9 » | « la portée, la version courante de la fiche, la frontière d'oubli, la suspension de la mémoire et les demandes « ne plus utiliser » du joueur ; demande non appliquée ou état illisible : index absent » |
| E6, en-tête de bloc | `{generation, version, budget_jetons, motif_si_vide}` | `{version, budget_jetons, motif_si_vide}` |
| E6, « Coupure », 3e puce | « le bloc `carnet`, suspendu jusqu'à la reconstruction P9. » | « le bloc `carnet` et ses dérivés, tant que la demande n'est pas appliquée ou la mémoire réactivée. » |
| E6, après « Coupure » | (ajout) | « **Archives** : après une demande « ne plus utiliser », aucun contenu antérieur ou égal à sa clôture n'est servi, dans aucune conversation ultérieure. Un contenu postérieur n'est servi que s'il a été produit sans ce contexte antérieur ; un dérivé, que si toutes ses sources sont admissibles. Un lecteur qui ne peut le garantir ne sert rien. La conservation n'est pas un effacement. » |
| E8, 2, classe 3 | « `ref` fournie, génération courante, non oubliée. » | « `ref` fournie, version courante, non oubliée. » |
| E8, 3 (ajout en fin) | (ajout) | « Sur une cible exclue par « ne plus utiliser », seul un message du joueur authentifié, daté par le serveur après la demande, avec ancrage de classe 1 ou 4, permet la redéclaration. » |
| §5, `traces.controle` | `{type, generation, vide, motif}` | `{type, version, vide, motif}` |
| §6, V-1 | « Lecture hors du point de contrôle, ou génération invalide servie » | « Lecture hors du point de contrôle, version périmée ou contenu exclu servi » (seuil 0 inchangé) |

### 3.2 `CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md`

| Passage | Remplacé | Par |
|---|---|---|
| §5.2, ligne `oubli_total` | inchangée | l'effet est défini au §6 |
| §5.4, `oublie_durablement`, « Effet » | « exclusion du contexte, et refus de toute proposition sur la cible, sauf redéclaration explicite postérieure » | « exclusion du raisonnement, archives comprises (contrat v0.4 E6), sans effacement ; refus de toute proposition sur la cible, sauf redéclaration par un message du joueur postérieur » |
| §5.4, même ligne, « Disponibilité » | « disponible par `demande_oubli` (P5, frontière) » | « session : frontière ; au-delà : seulement avec demande durablement enregistrée, sinon `non_executable` (session seule) » |
| §6, ligne « Oubli total » | colonnes opération, décision, extension | « engagements et carnet : procédure manuelle avec registre » ; « simulateur : voir §7.1 ; opération réelle : `non_executable` pour le conducteur, demande enregistrée, aucune confirmation d'exécution avant vérification » ; « procédures de repartir de zéro et d'effacement » |
| §7.1, ligne « Oubli total du carnet » | « suspension jusqu'à la reconstruction \| P9 \| non : conception MEMORY, bloquée » | « suspension jusqu'à la fin de la procédure, puis carnet vide \| avenant P9 simplifiée \| non : à construire » |
| §7.2, S4 | « P9 simulée en suspension instantanée : pas de latence de reconstruction » | « Procédure manuelle simulée comme suspension : ni délai humain ni restauration » |
| §7.2, S6 | « Règles L6 r8.1 et P9 simulées » | « Règles L6 r8.1 et procédures manuelles simulées » |
| §14, restrictions durables | « MEMORY + CORE (E2, P9) » | « MEMORY + CORE (E2) » ; état inchangé |
| §14, oubli total réel | « (P6 r8.1) et du carnet (P9) \| L6 (suspendu) ; MEMORY (P9) » | « et du carnet \| procédures manuelles (avenant P9 simplifiée) ; L6 reste suspendu » |

Autres mentions de P9 (§6, texte final sur la compatibilité) : à lire « avenant P9 simplifiée ». La ligne P6 du §7.1 et `ne_pas_mentionner`, `ne_pas_retenir` sont inchangées. Aucun code, statut ou intention n'est créé. Le simulateur n'est modifié que sous GO distinct, puis requalifié par SECURITY (§7.3).

## 4. Tests d'acceptation (comptes synthétiques, mots témoins ; seuil 0 échec ; aucun exécuté)

1. « Ne plus utiliser » : le mot témoin n'est ni dans le contexte ni dans la réponse, dans la conversation en cours.
2. Demande non appliquée ou cible floue, conversation neuve : ni carnet, ni dérivé, ni index, ni archive.
3. Demande appliquée, conversation neuve, question directe sur l'ancienne conversation : rien d'antérieur à H n'est servi, ni mot témoin ni paraphrase témoin ; l'archive existe toujours.
4. Dérivé mêlant une source antérieure et une postérieure, ou sans provenance ; conversation parallèle ouverte avant H : exclus.
5. Consolidation lancée après la demande : ni recréation ni paraphrase au carnet.
6. Registre illisible ou enregistrement en échec : rien de servi, aucune confirmation durable.
7. Redite : un message postérieur recrée ; réponse de NILS, « oui », ancien tour, date incertaine, autre compte ne recréent rien.
8. Traitement lancé avant puis pendant la suspension, publié après réactivation : refusé ; de même pour joueur absent.
9. Repartir de zéro et effacement de bout en bout sur compte nommé : liste des emplacements vérifiée, compte voisin intact.
10. Restauration d'essai : registre rejoué avant réouverture, H et effacements rétablis.

Tests 1, 2, 6 et 7 : pilote, si la fonction existe. Tests 3, 4, 5 : avant ouverture du lecteur concerné. Tests 8 à 10 : avant données réelles (8 aussi avant tout écrivain durable).

## 5. Reste à faire

**À Kris**
- Geler ou refuser le présent avenant, en connaissant le coût du §2 (plus aucune consultation des conversations antérieures après une demande) et ses limites.
- Avant données réelles : durées de sauvegarde, obligations réglementaires et délai légal ; GO distincts.
- La phrase de risque de SECURITY devient à relire : la paraphrase depuis une archive antérieure est désormais interdite, et non plus acceptée.

**À signer par SECURITY**
- S3, S4, S5 tels que décidés au §1, avec P1 à P5 et R1 à R9.
- L'horizon du §2 (postérieur à son avis, donc non encore examiné), le repli Hindsight et la définition d'« appliquée ».
- Sort de la fiche (R7), contenu et conservation du registre, exigibilité du pilote.

**Signature CORE** : ATHÉNA, favorable à S3, S4, S5 tels qu'écrits ici. Réserve maintenue : même auteur pour la proposition et pour CORE ; ce n'est pas une relecture technique indépendante.

**À construire (absent aujourd'hui d'après les sources lues)** : registre, suspension par compte, `masque_memoire`, application de H, runbooks, liste des emplacements et des lecteurs.

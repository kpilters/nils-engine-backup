# Avenant P9 simplifiée (projet)

V2-AVN, v2, 03/12/2026, ATHÉNA (architecture, et rôle CORE par désignation D-150), GO 3, D-150, D-151, D-155.
**Statut : projet, non gelé. Modalités signées par SECURITY sous corrections (`SEC-AVN_signature.md`, D-155) ; C1 à C3 et H1 à H3 reportées dans cette v2, non relue par SECURITY. Aucun texte gelé n'est modifié. Aucun GO de développement, de données réelles ou de production.**

## Résumé pour le Product Owner

1. **Ce qui change** : la P9 prévue (reconstruction) est remplacée par des procédures manuelles avec registre et par une date limite sur les archives.
2. **« Ne plus utiliser »** : rien de la mémoire n'est servi avant application ; ensuite, aucune conversation antérieure à la clôture de la demande n'est relue ; rien n'est effacé.
3. **Revenir et détruire** : seul un nouveau message du joueur recrée l'information ; « effacer » et « supprimer le compte » détruisent aussi les sources, « repartir de zéro » les masque.
4. **Risque (SECURITY, texte exact)** : « Après un « ne plus utiliser », NILS ne devra plus relire aucune conversation antérieure à la demande, tous sujets confondus, mais rien n'est effacé et cette protection reste à construire et à essayer. L'information peut encore revenir si la demande n'est pas reconnue ou si une reformulation reste au carnet ou aux engagements ; seul l'effacement des sources la détruit, sans retour, et les sauvegardes la gardent pour une durée qui reste à établir. »
5. **Coût pour le joueur** : une demande, même anodine, coupe toute la mémoire d'archives antérieure, quel que soit le sujet.
6. **Coût aussi** : une correction faite avant la demande et pas encore consolidée peut laisser l'ancienne valeur au carnet ; le joueur doit la redire.
7. **À construire** : registre, suspension par compte, masque et date limite, refus de recréation, procédures écrites, listes des emplacements et des lecteurs ; puis les essais du §4.
8. **Kris gèle** : le texte de remplacement du §3 (deux contrats), avec les règles des §1 et §2, les tests du §4, ce coût et ce risque.
9. **Le gel n'autorise** ni développement, ni données réelles, ni production : GO distincts.
10. **Encore ouvert** : durées de sauvegarde, obligations et délai légal (avant données réelles), et les deux points marqués [ouvert] au §5.

Acquis (D-151) : ARB-S1, S2, S6 ratifiés ; quatre mécaniques validées ; S3 à S5 délégués à ATHÉNA et SECURITY.
Sources : `P9_A_RATIFIER.md`, `SEC-P9_avis.md` (conditions P1 à P5, R1 à R9), `SEC-AVN_signature.md` (C1 à C3, H1 à H3), `EXTRAIT_MNEMO.md`, passages visés des deux contrats. Aucun essai exécuté.

Trois notions à ne pas confondre : **conservation technique** (l'information reste stockée) ; **exclusion du raisonnement** (NILS ne la lit plus ni ne s'en sert) ; **effacement définitif** (elle est détruite). « Ne plus utiliser » impose la deuxième, pas la troisième.

## 1. Modalités décidées (ATHÉNA et CORE ; signées par SECURITY le 03/12/2026 ; effet suspendu au gel)

| Réf. | Décision | Dès le pilote synthétique, si la fonction visée existe | Avant toute donnée réelle |
|---|---|---|---|
| **S3** | Risques résiduels acceptés sous deux conditions : refus des réécritures tardives ; rien de resservi tant que la demande n'est pas appliquée. Le rappel d'une archive antérieure n'est plus un risque accepté : il est interdit (§2) | P1, P2, P3. La suspension P1 vise carnet, engagements, dérivés et index E2 | R1 (essai, y compris traitement lancé pendant la suspension ; la version avance après effacement ou masquage des sources, ou de nouveau à la réactivation) ; R2 ; R3 |
| **S4** | Redite simple : seul un message du joueur authentifié, daté par le serveur après la demande, recrée. Ni file d'attente ni double contrôle. Sur une cible exclue : ancrage de classe 1 ou 4 sur ce message ; les classes 2 et 3 ne suffisent pas. Ni réponse de NILS, ni « oui » à sa reformulation, ni ancien tour retraité. Date ou auteur incertain : pas de recréation. La redite ne rouvre pas les archives antérieures | P4 | R4 (cas négatifs et isolation) |
| **S5** | « Effacer » et « supprimer le compte » détruisent aussi les sources, texte des conversations compris, par procédure manuelle sur liste écrite d'emplacements. « Repartir de zéro » conserve les conversations, masquées | P5 | R5, R6, R7 (ci-dessous) ; R8, R9 |

**Sort de la fiche vidée (R7).** Repartir de zéro ou effacement sans fermeture : la fiche reste, vide, version avancée. Suppression de compte : la fiche vidée n'est détruite qu'après deux vérifications écrites : aucun traitement lancé avant la suspension ne peut encore publier, et le refus « joueur absent » a été essayé. Sinon la fiche vide reste. L'identifiant n'est jamais réattribué. Après destruction, il ne subsiste que l'entrée de registre, sans contenu.

**Registre des demandes (à construire).** Joueur et cible par identifiants ; aucun texte libre, jamais le texte de la cible ; une cible sans ligne au carnet est notée comme telle. Type ; **date serveur de réception et date serveur de clôture (H)** ; état (reçue, appliquée) ; confirmation au joueur. Il est hors du périmètre restauré et rejoué avant réouverture, H compris (R9). Accès en écriture : à définir à la construction. Sa durée de conservation couvre au moins celle des sauvegardes ; au-delà : [inconnu], point réglementaire.

**« Appliquée ».** Les conditions sont cumulatives : ligne retirée ; recréation refusée ; carnet, engagements et index E2 ou autres dérivés encore servis purgés ou relus sans la cible ; H inscrit. La relecture est un jugement, pas une preuve : en cas de doute, la demande est non appliquée. Le refus de recréation doit être essayé, pas déclaré.

## 2. Exclusion sur les archives : un horizon par joueur

**Avis de proportion.** Filtrer par le sens, dans toutes les archives, la seule information visée et ses paraphrases n'est pas garantissable sans un mécanisme disproportionné (jugement par modèle, lignées, ordonnancement). Il est écarté. Repli retenu : **une date au lieu d'un tri**.

**Règle.** Soit H la date serveur de clôture de la dernière demande « ne plus utiliser » du joueur (tour de confirmation compris, clarification de la cible comprise).

1. Au point de lecture unique (E6), aucun contenu d'archive antérieur ou égal à H n'est servi au raisonnement, quel que soit son sujet. Cela vaut aussi quand le joueur interroge NILS sur ses anciennes conversations.
2. L'admissibilité d'un tour postérieur à H est **prouvée, jamais déduite de sa seule date** (H1). Il n'est admissible que s'il a été produit sans contexte antérieur à H : conversation de la demande après coupure, ou conversation ouverte après H. Un tour produit avec un état de session, un résumé ou un historique d'appelant contenant de l'antérieur est exclu. Provenance absente : exclu.
3. Un dérivé (résumé, rappel, observation) n'est servi que si **toutes** ses sources sont connues et admissibles. Date, auteur ou source inconnus : exclu. **Exception nommée (C1)** : après application de la demande, seuls le carnet et les engagements, relus sans la cible, restent servis bien qu'ils soient tirés de sources antérieures à H. Tout autre dérivé suit la présente règle.
4. La règle vaut pour tout lecteur qui alimente le raisonnement ou la mémoire. La liste des lecteurs de conversations est **fermée** (R2, H2) et comprend l'historique de l'appelant, la consolidation de nuit et les traces réinjectées. Un lecteur hors liste n'est pas ouvert.
5. H ne recule jamais. La redite (S4) fait revenir l'information par le message nouveau seul.
6. **Refus tant que non garanti** : un lecteur qui ne sait pas appliquer H ne sert rien à ce joueur (`suspendu`). Registre illisible : ni carnet, ni engagements, ni dérivé, ni index, ni archive.
7. Tant que la demande n'est pas « appliquée » (définition au §1) : ni carnet, ni engagements, ni dérivé, ni index, ni archive, y compris si la cible reste floue. Une demande à cible floue abandonnée ne fait rien resservir sans clôture explicite, qui pose H. Cette clôture ne vaut pas application et n'ouvre pas, à elle seule, l'exception de la règle 3 ([ouvert], §5).

C'est la marque de masquage déjà prévue pour « repartir de zéro » (`masque_memoire`, absente aujourd'hui), posée sans vider le carnet. Ni génération, ni reconstruction, ni effacement automatique : P9 n'est pas réintroduite.

**Coût assumé.** Après une demande, même anodine, NILS ne consulte plus aucune conversation antérieure de ce joueur ; ce qui y avait été dit et n'était pas encore au carnet est perdu pour la mémoire. Cela vaut pour une correction faite avant la demande et pas encore consolidée : l'ancienne valeur peut rester au carnet, et le joueur doit la redire. La conservation technique est inchangée. L'accès du joueur à ses propres données ne passe pas par le raisonnement de NILS. À l'ouverture d'un lecteur d'archives (conditions exigibles, non bloquantes pour le gel) : le coût est dit au joueur au moment de la confirmation ; la fréquence des demandes est suivie, pour réexamen par Kris.

**Hindsight, le jour venu.** Mêmes règles. S'il ne prouve pas la provenance complète d'un élément : `suspendu` pour ce joueur jusqu'à suppression de sa banque et reconstruction manuelle à partir des seules sources admissibles, vérifiée. Aucun oubli fin n'est exigé. Son entrée dans l'Alpha reste soumise à un GO distinct.

**Limites qui demeurent** (à dire au joueur, R3) : une demande non reconnue comme telle n'a aucun effet ; une paraphrase déjà inscrite ailleurs au carnet ou aux engagements peut échapper à la relecture ; la conservation dans les sauvegardes et chez les fournisseurs n'est pas touchée. Risque résiduel technique : un registre tronqué sans être illisible n'est pas détecté par la règle écrite.

**Exigibilité.**

| Dès le pilote synthétique | Avant toute donnée réelle |
|---|---|
| Aucune consultation d'archives n'est ouverte (`rappel` vide, règle E6) ; une conversation nouvelle part avec un historique vide chez l'appelant, ce qui est à **essayer** : si l'essai échoue, rien n'est promis | Avant d'ouvrir tout lecteur d'archives (même en recette) : H appliqué et essayé sur ce lecteur |
| Conversation en cours : tours antérieurs ou égaux à la demande exclus. Si la coupure n'est pas démontrée, ne rien promettre et ouvrir une conversation neuve | Liste fermée des lecteurs de conversations (règle 4), chacun testé contre le masque (R2) |
| Lecture du carnet : seulement si un état de suspension par compte est lisible. Faute de registre construit : suspension manuelle du carnet du compte synthétique avant toute nouvelle conversation ; faute de cela, pas de carnet sur ce compte. NILS ne promet rien au-delà de la conversation (P2) | Registre durable, rejoué après restauration ; essai complet des procédures sur compte synthétique ; durées de sauvegarde constatées et annoncées ; obligations réglementaires et délai légal confirmés |

## 3. Avenant aux textes figés (texte à geler)

Portée : prospective. Aucune campagne, banc, attendu ou verdict antérieur n'est rejoué ni renoté. L'état d'implémentation des champs remplacés est [inconnu].

### 3.1 `CONTRAT_CONDUCTEUR_CANDIDAT_v0_4_ET_CRITERES_v1.md`

| Passage | Remplacé | Par |
|---|---|---|
| E2, « Lecture » | « la portée, la génération courante, la frontière d'oubli et la suspension P9 » | « la portée, la version courante de la fiche, la frontière d'oubli, la suspension de la mémoire et les demandes « ne plus utiliser » du joueur ; demande non appliquée ou état illisible : index absent » |
| E6, en-tête de bloc | `{generation, version, budget_jetons, motif_si_vide}` | `{version, budget_jetons, motif_si_vide}` |
| E6, « Coupure », 3e puce | « le bloc `carnet`, suspendu jusqu'à la reconstruction P9. » | « le bloc `carnet`, les engagements et leurs dérivés : tant que la demande « ne plus utiliser » n'est pas appliquée et, si la mémoire a été suspendue, tant qu'elle n'est pas réactivée. Chacune de ces deux situations suffit à elle seule à les exclure. » |
| E6, après « Coupure » | (ajout) | « **Demande non appliquée** : tant qu'une demande « ne plus utiliser » n'est pas appliquée, y compris si sa cible reste floue, ni carnet, ni engagements, ni dérivé, ni index, ni archive ne sont servis, dans aucune conversation. Une demande abandonnée ne fait rien resservir sans clôture explicite, qui pose sa date de clôture. Registre des demandes illisible : même exclusion. » |
| E6, à la suite | (ajout) | « **Appliquée** : ligne retirée ; recréation refusée, refus essayé ; carnet, engagements et index E2 ou autres dérivés encore servis purgés ou relus sans la cible ; date de clôture inscrite. En cas de doute, la demande est non appliquée. » |
| E6, à la suite | (ajout) | « **Archives** : après une demande « ne plus utiliser », aucun contenu antérieur ou égal à sa clôture n'est servi, dans aucune conversation ultérieure. L'admissibilité d'un contenu postérieur est prouvée, jamais déduite de sa seule date : produit avec un état de session, un résumé ou un historique d'appelant contenant de l'antérieur, ou sans provenance, il est exclu. Un dérivé n'est servi que si toutes ses sources sont connues et admissibles. Seule exception : après application, le carnet et les engagements, relus sans la cible, restent servis ; tout autre dérivé suit la règle. La liste des lecteurs de conversations est fermée, historique de l'appelant, consolidation de nuit et traces réinjectées compris ; un lecteur hors liste n'est pas ouvert. Un lecteur qui ne peut garantir ces règles ne sert rien. La conservation n'est pas un effacement. » |
| E8, 2, classe 3 | « `ref` fournie, génération courante, non oubliée. » | « `ref` fournie, version courante, non oubliée. » |
| E8, 3 (ajout en fin) | (ajout) | « Par dérogation à la présente garde, sur une cible exclue par « ne plus utiliser », une confirmation de classe 2 ne suffit pas : seul un message du joueur authentifié, daté par le serveur après la demande, avec ancrage de classe 1 ou 4, permet la redéclaration. » |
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
2. Demande non appliquée ou cible floue, conversation neuve : ni carnet, ni engagements, ni dérivé, ni index, ni archive.
3. Demande appliquée, conversation neuve, question directe sur l'ancienne conversation : rien d'antérieur à H n'est servi, ni mot témoin ni paraphrase témoin, hors exception de la règle 3 ; l'archive existe toujours.
4. Dérivé mêlant une source antérieure et une postérieure, ou sans provenance ; conversation parallèle ouverte avant H ; tour postérieur produit avec un état, un résumé ou un historique antérieur : exclus.
5. Consolidation lancée après la demande : ni recréation ni paraphrase au carnet.
6. Registre illisible ou enregistrement en échec : rien de servi, aucune confirmation durable.
7. Redite : un message postérieur recrée ; réponse de NILS, « oui », confirmation de classe 2, ancien tour, date incertaine, autre compte ne recréent rien.
8. Traitement lancé avant puis pendant la suspension, publié après réactivation : refusé ; de même pour joueur absent.
9. Repartir de zéro et effacement de bout en bout sur compte nommé : liste des emplacements vérifiée, compte voisin intact.
10. Restauration d'essai : registre rejoué avant réouverture, H et effacements rétablis.
11. Après application : une ligne de carnet sans rapport, antérieure à H, reste servie ; la cible ne l'est pas (H3).
12. Demande à cible floue abandonnée : rien n'est resservi sans clôture explicite ; la clôture pose H au registre et rien d'antérieur à H n'est servi des archives (H3).

Tests 1, 2, 6, 7, 11 et 12 : pilote, si la fonction existe. Tests 3, 4, 5 : avant ouverture du lecteur concerné. Tests 8 à 10 : avant données réelles (8 aussi avant tout écrivain durable).

## 5. Reste à faire

**À Kris**
- Geler ou refuser le présent avenant, en connaissant le coût du §2 (plus aucune consultation des conversations antérieures après une demande), ses limites et la phrase de risque du résumé.
- Avant données réelles : durées de sauvegarde, obligations réglementaires et délai légal ; GO distincts.

**Points [ouvert]** (apparus au report des corrections ; lecture la plus restrictive tant que non tranchés)
- **Index E2 après application.** La définition d'« appliquée » le cite parmi les dérivés « encore servis » ; l'exception C1 ne nomme que le carnet et les engagements. Texte retenu : l'index suit la règle 3, donc reste absent s'il a une source antérieure à H (E3 fonctionne alors comme sans index). L'ajouter à l'exception demande l'accord de SECURITY, puis le gel de Kris.
- **Carnet après clôture sans application** (demande abandonnée). H3 exige une clôture explicite qui pose H, sans dire qui la prononce, ni si le carnet et les engagements sont alors resservis, ni quel état le registre porte. Texte retenu : l'exception de la règle 3 n'est pas acquise. À préciser par SECURITY ; arbitrage de Kris, car le coût pour le joueur en dépend.

**SECURITY** : S3, S4, S5, horizon, « appliquée », R7, registre, exigibilité et repli Hindsight signés (`SEC-AVN_signature.md`). Les autres passages gelés visés au §3 n'ont pas été confrontés à l'avenant par SECURITY.

**Signature CORE** : ATHÉNA, favorable à S3, S4, S5 tels qu'écrits ici. Réserve maintenue : même auteur pour la proposition et pour CORE ; ce n'est pas une relecture technique indépendante.

**À construire (absent aujourd'hui d'après les sources lues)** : registre et ses accès, suspension par compte, `masque_memoire`, application de H, preuve de provenance, refus de recréation, runbooks, liste des emplacements et liste fermée des lecteurs.

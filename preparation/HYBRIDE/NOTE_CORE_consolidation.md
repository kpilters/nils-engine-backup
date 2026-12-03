# Note de coordination au responsable historique de CORE : consolidation hybride et patrimoine EOS

- **De** : NILS FACTORY (rédaction ATHÉNA). **Transmise par** : Kris. **Date** : 03/12/2026, v2 (remplace la note v1 du même jour sur le graphe, non transmise).
- **Objet** : vous informer des arbitrages de Kris, des deux chantiers de recette, et vous poser des questions. **Cette note ne suppose aucun accord ni aucune validation de votre part** et ne modifie aucun contrat.
- **Notation** : [A] arbitré par Kris ; [V] lu sur pièce par NILS FACTORY ; [D] déclaré par un document ; [H] hypothèse ou proposition ; [NV] non vérifié. Aucune base interrogée et rien d'exécuté pour rédiger cette note.

## 1. Arbitrages de Kris du 03/12/2026

| Sujet | Arbitrage [A] |
|---|---|
| Référence JEV | **FLASH et FOCUS** |
| Répartition cible | **JEV comprend et qualifie ; le programme arbitre ; ENGINE juge et rédige ; EOS apporte le savoir golfique ; MNÉMO apporte la connaissance du joueur** |
| Mesure | évaluation combinée **avant le gel de la version A** |
| Difficulté technique avec JEV | **ne pas renoncer trop vite** : l'intelligence hybride doit être réellement éprouvée avant d'envisager un gel sans JEV |
| Reconstruction | **ne reconstruire ni dans ENGINE ni dans EOS les capacités déjà présentes dans JEV** |
| Exercices | proposer un exercice après un diagnostic, le donner après accord du joueur ; sur demande explicite, **pas de nouvelle confirmation** ; préserver la fluidité ; respecter les droits de restitution |
| Droits | aucune restitution mot pour mot d'un contenu tiers non autorisé |
| Production | aucune autorisation |

## 2. Les deux chantiers autorisés, en recette seulement

| | **GR-A : graphe EOS** | **MN-A : lecture d'un carnet** |
|---|---|---|
| Contenu | installation en EOS Recette de `kg_consulter` et des exercices (putting, petit jeu), puis consultation par la conversation | installation de l'appelant d'essai adapté, lecture de carnets synthétiques |
| Échéance | 10/12/2026 inclus | 17/12/2026 inclus |
| Plafonds | 0,50 USD ; essais synthétiques bornés | 60 tours, 2,50 USD |
| Données | synthétiques | deux seuls carnets synthétiques |
| SQL | appliqué par Kris après qualification et relecture de sécurité ; les gestes sont regroupés en une séance quand les scripts sont prêts | idem |
| Exclus | production ; ouverture du graphe ; recherche documentaire, vecteurs, intention `kg_intention`, banque d'exercices ; **JEV** ; carnet | production ; donnée de joueur ; écriture mémoire, capture, traitement de nuit |

Ils sont conditionnés à des avis de sécurité et à des arrêts au premier écart. Cette note ne rapporte aucun résultat d'exécution. **Aucun des deux n'autorise d'appel à JEV.**

## 3. Ce qui est établi sur l'existant

| Sujet | Constat |
|---|---|
| Hybride ENGINE et JEV | des pièces non reliées : contrats, décodeur, contrat d'intégration, emplacement dans ENGINE ; **aucun consommateur FLASH ou FOCUS** [V, D] ; la forme de réponse proposée côté JEV n'est pas celle qu'ENGINE lit [V, D] ; ENGINE n'a pas défini qui appelle JEV |
| Graphe | 224 nœuds dont 83 exercices ; 704 liens valides et 3 retirés [V exports] ; actif en production [D passation] ; non installé en EOS Recette avant GR-A [D, V] |
| `kg_consulter` | diagnostic golfique en SQL, sans modèle ; entrées : intention (`raconter`, `comprendre`, `sentrainer`, `chiffres`, `autre`), symptôme, causes, questions posées, contexte [V] |
| `match_coach_chunks_hybrid` | recherche documentaire d'extraits ; autre mécanisme, hors chantier |
| `kg_intention` | règle SQL sans appel de modèle sur une lecture JEV de forme antérieure à FLASH et FOCUS ; tourne à blanc en production ; ne lit pas FLASH ni FOCUS [V] |
| Intention servie au graphe aujourd'hui | calculée par le workflow à partir de mots : `sentrainer` ou `comprendre` seulement [V export] |
| Droits de restitution | le graphe ne porte aucun champ de droit ; **aucun champ établi comme détenu par NILS** : sur 541 champs de texte d'exercices, 58 d'origine tierce, 3 mêlés, 480 non établis ; les 7 exercices marqués « création NILS » ont tous un appui, dont deux sur un livre [V] |
| Passation | une migration reste exclue pour raison de sécurité ; correction demandée à la source par un signalement distinct |

## 4. Interface proposée (à examiner, non arrêtée)

1. **JEV comprend et qualifie** : lecture du message, signal « non net » traité comme absent ; JEV ne fixe ni cible, ni valeur, ni écriture.
2. **Le programme arbitre** : il aiguille, autorise, fixe l'intention transmise au graphe et décide de l'exercice.
3. **ENGINE juge et rédige**, d'une seule voix. Pas de chaîne « Conseil » complète derrière lui : elle doublerait compréhension, vérification et rédaction.
4. **EOS apporte le savoir** par `kg_consulter`, avec ses paramètres existants ; aucun vocabulaire ni code de compétence nouveau.
5. **MNÉMO apporte la connaissance du joueur** ; aucune écriture à partir d'une sortie de JEV ou du graphe sans les gardes existantes.
6. Une seule question par tour. La piste diagnostique a un seul porteur : le jugement d'ENGINE retient, le graphe propose.
7. Exercice : après diagnostic, offre courte puis don après accord ; sur demande explicite, don sans reconfirmation. L'appelant doit conserver l'offre en attente d'un tour à l'autre. Une offre refusée ou restée sans suite n'est pas répétée [H]. Un exercice non restituable reste choisi et il est reformulé.
8. Correspondance à écrire entre signaux FLASH et FOCUS et les cinq intentions de `kg_consulter` : refus et report prioritaires, « non net » égal à absent.

**Ne rien reconstruire** : pas de nouveau classifieur d'intention, de secteur, d'émotion, de portée ou de fil ; pas d'extension des listes lexicales qui approchent ce que JEV lit ; pas de second modèle de compréhension. Le code garde ses règles actuelles comme repli quand la lecture est absente.

## 5. Éprouver réellement l'hybride avant le gel de la version A

La mesure prévue compare, sur les mêmes messages synthétiques : le code seul, ENGINE, JEV seul (FLASH, puis un FOCUS au plus), leur combinaison, puis l'effet du graphe. Des lectures injectées ou rejouées ne valent pas épreuve de JEV.

Conditions que NILS FACTORY **propose** avant que Kris puisse envisager un gel sans JEV [H, soumises à son arbitrage] :

1. l'autorisation d'appeler JEV en recette est demandée assez tôt ; elle n'est pas donnée à ce jour ;
2. contrats FLASH et FOCUS, décodeur, adaptateur, choix du FOCUS et correspondance d'intention écrits et figés avant les tirages ;
3. une difficulté technique est nommée (accès, version du modèle, solde, interface, notre adaptateur), corrigée si elle est de notre fait, et une nouvelle tentative a lieu ; un refus d'autorisation ou de sécurité n'est jamais rejoué ;
4. les cas prévus sont réellement lus par JEV, en plusieurs tirages, et la combinaison est calculée ;
5. le rapport distingue **apport établi**, **apport non établi après mesure** et **non mesuré** ; « non mesuré » ne conclut rien sur JEV et revient devant Kris, sans repli automatique.

## 6. Questions

**Rôles et existant**
1. Tenez-vous le rôle CORE pour ces chantiers ? Qui tient le rôle JEV ?
2. Avez-vous un contrat, une décision ou une réserve sur ces points que nous n'aurions pas lus ?
3. Quelles capacités de JEV existent aujourd'hui et ne doivent pas être refaites ? Lesquelles sont documentées mais non fiables ?

**JEV**
4. FLASH et FOCUS `ff-v0-2026-11-26` est-elle la version exacte à épingler ? Que devient q1.6 en production ?
5. Quel contexte la lecture accepte-t-elle (question en attente, offre d'exercice en attente, échanges précédents) ?
6. Qui appelle JEV pour ENGINE, quelle forme de réponse fait foi, qui écrit l'adaptateur et qui choisit le FOCUS ?
7. Connaissez-vous des obstacles d'exécution (accès fournisseur, modèle inconnu, solde, latence) et leurs remèdes ?
8. Les conditions du §5 vous paraissent-elles suffisantes ? Qu'ajouteriez-vous ?

**Graphe et intention**
9. La signature actuelle de `kg_consulter` (huit paramètres [V]) est-elle la référence à geler ? Qui répond des évolutions du graphe ?
10. Qui calcule l'intention transmise au graphe ? `kg_intention` doit-il devenir décisif, être adapté à FLASH et FOCUS, ou rester une mesure ?
11. Quand le graphe est-il consulté, et avec quelle priorité face aux autres capacités ?
12. Où conserver entre deux tours les causes retenues, les questions posées et l'offre d'exercice ?
13. Sur demande explicite d'exercice avec plusieurs causes possibles, admettez-vous une seule question de départage avant l'exercice [H] ?
14. Les validations et liens créés hors migration sont-ils connus ? Existe-t-il une source à jour du petit jeu ? Les défauts signalés le 19/11 (question du graphe ignorée en mode conseil, cause par défaut sans appariement) [D, non revérifiés] sont-ils corrigés ?
15. Qui alimente la table des lectures JEV observées en production, et avec quelle version de lecture ?

**Droits et mémoire**
16. Qui a rédigé les contenus du graphe signés ou validés « kris » ? Existe-t-il une trace de l'origine, champ par champ ? La décision de droits revient à Kris seul.
17. Où écrire durablement cette décision, et sous quelle forme la servir (`cc2.sources`, `restitution_autorisee`, fermé par défaut) ?
18. Quelle priorité entre ce que dit le message, ce que MNÉMO sait du joueur et ce qu'EOS propose ? Avez-vous une réserve sur la lecture d'un carnet dans la conversation ?

## 7. Ce qui n'est pas demandé

Aucune reconstruction, aucun accès à la production, aucun nouveau contenu golfique. Les travaux déjà autorisés par Kris ne vous sont pas soumis pour autorisation. Votre réponse sera consignée telle quelle ; **l'absence de réponse ne vaudra pas accord**.

# ATLAS-E01 — Réponse Q-D1 (DEVOS)

Avis de faisabilité, GO 0, 29/11/2026. Aucune exécution, aucun code. Seuls `ETUDE.md`, `DEMANDES.md` et `sources/SRC_Q-D1.md` ont été lus. Rien n'a été ouvert sur G:.
Statuts : [V] lu dans le dossier d'extraits, [D] décrit l'état à la date du document, [H] hypothèse, [I] inconnu.
Tout ce qui suit repose sur des extraits [D] : je n'ai vu ni export n8n d'enveloppe ni corps de RPC.

---

## (a) Règles en recette avec un autre fournisseur que Claude

**Verdict : faisable avec réserve.**
Les réserves sont la qualité de rédaction, la détection des sorties coupées et le choix de la version de référence (voir les risques). Aucun point ne bloque.

### Correction de cadrage (hypothèse d'ATLAS infirmée en partie)
L'embedding **n'est pas un appel Claude**. Le nœud « Embedding de la question » est déjà un appel OpenAI `text-embedding-3-small` [D fiche 06]. Le conducteur de recette refuse la voie Claude, pas OpenAI. Le Calendrier de recette appelle déjà OpenAI. Le seul composant Claude de Règles est donc « Rédaction (Sonnet) ».

### Nœuds touchés
Le périmètre de la modification est une **copie de recette de Règles v1.2**. Le sous-workflow de production n'est pas modifié.

| Nœud | Touché ? | Nature |
|---|---|---|
| Rédaction (Sonnet) | **Oui, certain** | Appel HTTP Anthropic Messages remplacé par un appel HTTP OpenAI de recette. Même principe que C-a. |
| Sortie règles (réponse) | **Oui, certain** | La lecture du texte change. Anthropic renvoie `content[].text` et un `stop_reason`. OpenAI renvoie `output[]…text` et un statut ou une raison d'incomplétude. **Cette lecture porte aussi la détection de coupure** (erreur sur `max_tokens`, LEG-0042). Elle doit être recréée à l'identique. |
| Construire le prompt (code, 4 142 car.) | **Probable [H]** | Si le nœud assemble le corps de requête Anthropic (champ `system`, messages, `max_tokens` 2000), il faut le réécrire pour OpenAI. S'il ne produit que le texte des consignes, il reste inchangé. Le contenu n'est pas visible dans les extraits. |
| Embedding de la question | Non | Même modèle, même fournisseur. |
| Aiguillage, Selon la décision, Lire la requête, nœuds de sortie « précision » et « repli » | Non | Code déterministe, sans LLM. |
| Les 3 RPC Postgres (`regles_question_effective`, `regles_contexte`, `regles_mettre_en_attente`) | Hors sujet fournisseur | Repointage des credentials selon la note CORE (EOS Recette, production en lecture seule pour le contexte). Ce travail relève de B-1/B-2, pas du fournisseur. |

**Ampleur propre au fournisseur : 2 nœuds certains, 1 probable.** À cela s'ajoutent, hors fournisseur :
- la création de la copie des 13 nœuds ;
- le repointage du nœud d'appel de sous-workflow dans une copie de l'enveloppe `fs06y7Z7…`, car l'enveloppe actuelle appelle la production [D].

Écart avec C-a : le Calendrier impose une fonction et un schéma. Il lit un argument structuré, borné par un recoupement. Règles produit un **texte libre**, sans schéma ni recoupement. L'adaptation reste mécanique, mais elle ne s'accompagne d'aucune borne déterministe sur le contenu.

### Effet sur les acquis LEG-0038 à LEG-0042
Je n'ai pas lu le registre LEGACY. Le rapprochement ci-dessous vient de la description de ces acquis dans `ETUDE.md` §4 et dans la fiche 06 [D]. L'ordre exact des numéros est à vérifier par LEGACY.

| Acquis (selon ETUDE §4) | Effet | Pourquoi |
|---|---|---|
| Décision déterministe | Aucun | Le code ne change pas. |
| Silence fixe sans LLM | Aucun | Texte fixe, pas d'appel. |
| Précision avec mise en attente | Aucun côté code | Les RPC ne changent pas. |
| Reprise du fil (LEG-0041) | Aucun côté fournisseur | Dépend du format des tours dans `nils_orch_tours` (A de CORE, Q-C2). |
| « Seule source = extraits », rien hors extraits, ne jamais citer les « extraits » | **Code inchangé, comportement à requalifier** | Les protections sont dans le prompt. Le respect dépend du modèle. |
| Pas de réponse coupée (LEG-0042) | **Touché mécaniquement** | Voir la détection de coupure ci-dessus. |
| Épicène, 200 mots, 3 blocs (LEG-0043 et autres) | **À requalifier** | Dépend de la rédaction du modèle. |

Conséquence : les acquis déterministes restent **acquis**. Les acquis portés par le prompt (LEG-0040 pour la puce de suite, LEG-0043, les protections d'ancrage) sont **à requalifier** avec le nouveau fournisseur. La qualification obtenue avec Sonnet ne se transfère pas. Les résultats de recette ne diront rien de la rédaction par Sonnet en production.

### Embedding : faut-il recalculer le corpus ?
**Non, tant que l'embedding de la question reste `text-embedding-3-small`**, ce qui est le cas si seul le rédacteur change. Le corpus n'est de toute façon pas copié : la recette lit `regles_contexte` en production en lecture seule [D note CORE].

Un recalcul ne deviendrait nécessaire que si Kris refusait aussi OpenAI pour l'embedding en recette, ce qui n'est pas la contrainte actuelle. Dans ce cas :
- il faudrait copier `regles_chunks` (835 lignes, 22 Mo) et recalculer ses embeddings ;
- le seuil de `nils_reglages` serait à ré-étalonner, car l'ancrage (`ancre_suffisante`) dépend de la distance entre embeddings. Les silences et précisions changeraient alors aussi ;
- le périmètre minimal de la note CORE serait remis en cause.
Je ne recommande pas cette voie.

### Risques
1. **Troncature.** `max_tokens` 2000 sous Anthropic. Chez OpenAI, une limite de sortie peut inclure des jetons de raisonnement selon le modèle. Une réponse peut être coupée ou vide sans que le texte soit long. Le contrôle de coupure du LEG-0042 doit être rejoué sur ce cas [H].
2. **Dérive de rédaction** : épicène, 200 mots, trois blocs, « jamais parler des extraits ». Aucun recoupement déterministe ne la borne, contrairement au Calendrier.
3. **Référence brouillon ≠ publiée** (B-8). La copie doit partir d'une version fixée. L'export de LEGACY est une **reconstitution** de la version publiée (`…_RECONSTITUE`) ; sa fidélité à l'original n'est pas prouvée [D]. Le brouillon n'est pas exporté.
4. **« Une seule voix »** (Q-A1 d). Un texte produit par un autre modèle doit porter le modèle réellement appelé, comme C-c pour le Calendrier (`trace.modele`).
5. **Décision de fournisseur** : elle revient à Kris (B-6). Je n'ai fait que la faisabilité.

### Qui ne peut être confirmé qu'au volet réel
- L'export de l'enveloppe `fs06y7Z7…`, ainsi que le nœud d'appel et son paramétrage.
- Le contenu de « Construire le prompt » : forme du corps de requête, température, séquences d'arrêt.
- La version réellement publiée aujourd'hui, face à la reconstitution.
- Les corps des RPC `regles_*`.
- Les modèles et paramètres OpenAI autorisés en recette (existe-t-il un modèle compatible avec une sortie libre de 2000 jetons ?).

---

## (b) Mode « sans écriture de contexte » de `merite.interroger`

**Verdict : faisable avec réserve. La modification ne peut pas rester dans l'enveloppe seule.**

### Où se fait l'écriture
Le lot G v2 §2 [D] dit que l'écriture de `nils_m.contexte` se fait « uniquement par `nils_merite` » (upsert pour les résultats ok et nc). C'est la RPC qui écrit, pas un nœud de l'enveloppe. L'hypothèse d'ATLAS est donc **confirmée par la source documentaire**. Elle reste **à vérifier sur le corps de la RPC** (34 Ko, non lu).

Par ailleurs, le plan lot 1 §9 [D] indique que `nils_q_journal` est écrit « toujours » et que « le circuit historique ne peut pas tourner en lecture seule ». Le mode visé supprime donc **une** écriture sur deux.

Il y a un écart dans la source : le lot G parle d'une « prochaine étape côté enveloppe ». Cela ne tient que si la RPC offre déjà une entrée sans écriture, ou si l'enveloppe appelle une autre fonction. Rien ne le montre dans les extraits.

### Ce qu'il faut modifier
| Élément | Modification | Ampleur |
|---|---|---|
| Enveloppe, entrée CC-1 | Accepter `contexte.merite` et un indicateur de mode. | 1 à 2 nœuds [H] ; le nombre de nœuds de l'enveloppe est inconnu (export absent) |
| Enveloppe, appel de la RPC | Transmettre le contexte et l'indicateur. | 1 nœud [H] |
| Enveloppe, sortie | `resultat.suivi.merite` est déjà présent [D]. | 0, à vérifier |
| **RPC `nils_merite`** | Un paramètre (avec valeur par défaut = comportement actuel), ou une variante de fonction, pour sauter l'upsert. Si la RPC lit aussi son propre contexte, il faut en plus un paramètre en entrée pour que CORE le fournisse. | 1 fonction de 34 Ko ; l'ampleur réelle dépend de la structure (voir réserve) |

Ce que je ne sais pas, et qui change l'ampleur :
- si `nils_merite` lit elle-même `nils_m.contexte` pour résoudre les relances, ou si la fiche arrive déjà fusionnée de l'amont (l'interprète Haiku de l'orchestrateur) [I] ;
- si l'écriture est une seule instruction dans le corps ou une sous-fonction partagée ;
- le mécanisme d'appel (REST, droits, signature) et les autres appelants de la RPC.

### Deux finalités à ne pas confondre
- **Finalité 1, l'état tenu par CORE** (`session.etat.merite`, durée de vie 30 min / 10 tours). C'est celle du lot G §2.
- **Finalité 2, l'isolation de recette** (l'état `ecriture_prod_non_isolee` de `merite.interroger`).

Le mode « sans écriture de contexte » sert la finalité 1 seulement. Comme `nils_q_journal` est écrit « toujours », il **ne lève pas** `ecriture_prod_non_isolee`. Pour la finalité 2, il faut une copie de la RPC dans FanZone Recette avec ses tables (B-1/B-2). C'est le même schéma que pour le Calendrier, et alors le mode sans écriture n'est plus nécessaire en recette.

### Risques
1. **La RPC de production a plusieurs appelants.** Au moins l'orchestrateur appelle `nils_merite` (nœuds « nils_merite (Fanzone) » et « (relecture) » [D]). Toute modification doit conserver l'identité du comportement par défaut. Si une variante est créée par surcharge, le REST peut devenir ambigu (même nom, signatures différentes) [H]. Il faut la rejouer sur le banc G (34 cas).
2. **Modification en production** d'une fonction : GO distinct, SECURITY (la RPC ne filtre pas l'anonymat, B-5). Je recommande la copie de recette.
3. **Données personnelles dans le contexte** : `sujet` contient noms de joueurs ou de clubs. Si CORE les garde dans `session.etat`, c'est une question SECURITY.
4. **Qui fusionne `suivi.merite`** après chaque tour est un point CORE non tranché [D]. En attendant, l'enveloppe continue d'écrire.
5. **Sémantique des tours** (`n_tours`, âge, 30 min, 10 tours) : elle passe à CORE ; pas de régression silencieuse si CORE n'applique pas les mêmes bornes.

### Qui ne peut être confirmé qu'au volet réel
- Le corps de `nils_merite` : lecture du contexte, localisation exacte de l'upsert, appelants.
- L'export de l'enveloppe `fWz91XXZ…` (absent de LEGACY) : nombre de nœuds, mapping CC-1.
- Les droits d'exécution de la RPC et de ses tables.
- L'état réel des 3 lignes de `nils_m.contexte`.

---

## Prochaine action proposée
1. Obtenir des exports lecture seule des deux enveloppes (`fs06y7Z7…`, `fWz91XXZ…`) et des corps de `nils_merite` et des RPC `regles_*`.
2. Décision de Kris sur B-6 pour Règles. Si c'est OpenAI, demander aussi quel modèle et quelles limites de sortie sont autorisés en recette.
3. Pour Mérite, trancher d'abord la finalité (état CORE ou isolation de recette) : cela décide si on modifie une RPC ou si on la copie.

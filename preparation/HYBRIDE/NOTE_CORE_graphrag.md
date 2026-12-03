# Note de coordination à CORE : consolidation du patrimoine GraphRAG

- **De** : NILS FACTORY (rédaction ATHÉNA, sur mandat ZEUS). **À** : CORE (titulaire à désigner par ZEUS). **Date** : 03/12/2026, v1. **Statut** : prête à transmettre, non transmise.
- **Objet** : coordonner la consolidation demandée par Kris (D-216). Cette note informe et questionne. **Elle ne suppose aucun accord ni aucune validation de CORE**, et ne modifie aucun contrat.
- **Notation** : [V] lu sur pièce par NILS FACTORY ; [D] déclaré ; [H] hypothèse ; [NV] non vérifié. Aucune base interrogée, rien d'exécuté.

## 1. Ce qui est établi

| Sujet | Constat |
|---|---|
| Patrimoine | passation de 60 fichiers ; 59 lisibles, une migration bloquée par SECURITY (ne pas la diffuser) [D SEC-DEPOT] |
| Graphe | putting et petit jeu : 224 nœuds, 83 exercices, 707 liens dont **704 valides et 3 retirés** (la passation dit 707 valides) [V GR-02] |
| Production, recette | actif et ouvert en production depuis le 19/11 [D passation] ; non installé en EOS Recette [D, V catalogue par POSÉIDON] |
| Installation proposée | charger JSON et fonctions exportées, sans rejouer les 26 migrations ; lot A autour de `kg_consulter` (GR-02, **proposé**) |
| Intention | `kg_intention` : règle SQL sur lecture JEV, à blanc ; le workflow transmet au graphe `sentrainer` ou `comprendre` par mots (HYB-02) [V] |
| Droits | aucun champ de droit au graphe ; aucun contenu restituable établi à ce jour (GR-04) [V] |

## 2. Deux mécanismes, à ne pas confondre

| | `kg_consulter` | `match_coach_chunks_hybrid` |
|---|---|---|
| Rôle | diagnostic golfique structuré | recherche documentaire d'extraits vidéo |
| Moyens | SQL, sans modèle ni vecteur [V] | question et vecteur [V appel du nœud « Contenus »] ; définition non exportée [D] |
| Sortie | silence, sans cause, question, explication, exercice, renvoi de secteur, rien à proposer [V] | liste d'extraits notés [V] |
| Chantier actuel | oui (lot A) | **non** : définition, tables et vecteurs manquent ; droits non établis |

Ni l'un ni l'autre ne décide l'aiguillage ni l'intention du message.

## 3. Interface avec l'aiguillage (proposition de FACTORY, à examiner)

1. Le **code aiguille** ; le graphe est une capacité consultée, JEV un signal facultatif (HYB-01, arbitrage 2 **ouvert**).
2. Entrée du graphe : les paramètres existants de `kg_consulter` (intention parmi `raconter`, `comprendre`, `sentrainer`, `chiffres`, `autre` ; symptôme ; causes ; questions posées ; contexte). Aucun vocabulaire neuf, aucun code de compétence nouveau.
3. Le report des causes et des questions posées d'un tour à l'autre appartient à l'appelant [V signature] ; son existence dans ENGINE est [NV].
4. Une seule question par tour et par réponse ; la question du graphe ne s'ajoute pas à une autre.
5. Exercice seulement s'il est demandé, ou offert après diagnostic puis accepté (exigence D-214 ; détail GR-04 §5, **ouvert** sur un point).
6. Pas de chaîne « Conseil » entière derrière ENGINE : elle doublerait compréhension, vérification et rédaction (HYB-01).
7. L'émetteur de `eos.consulter` et `eos.exercices` dans ENGINE reste à établir [D GR-02].

## 4. Décisions qui relèvent de CORE

| N° | Décision | Position proposée |
|---|---|---|
| C-1 | Responsable des évolutions du graphe et de ses fonctions ; version de référence | patrimoine déployé exporté, figé par empreintes ; toute évolution à la source, puis reportée |
| C-2 | Qui fixe l'intention transmise au graphe, et à partir de quoi | code ; demande établie ; JEV en indice ; `kg_intention` non décideur |
| C-3 | Quand le graphe est consulté, et sa priorité face aux autres capacités | à écrire par CORE au contrat avant code |
| C-4 | Porteur de la piste diagnostique entre relevé ENGINE et graphe | le relevé juge, le graphe propose |
| C-5 | Droit d'écrire en mémoire à partir d'une sortie du graphe | rien sans les gardes existantes |
| C-6 | Forme de l'enveloppe EOS : champs typés et droits par source et par champ | `cc2.sources` avec `restitution_autorisee` ; fermé par défaut |
| C-7 | Sort de la recherche documentaire | chantier distinct, plus tard |

Les droits eux-mêmes se décident par Kris (A-1), non par CORE ni par FACTORY.

## 5. Questions

1. Qui tient le rôle CORE pour ce chantier ?
2. CORE a-t-il déjà un contrat, une décision ou une réserve sur le branchement du graphe que FACTORY n'aurait pas lus ? (rien trouvé par recherche de mots dans les réponses CORE du 30/11 [V GR-02])
3. La signature à huit paramètres de `kg_consulter` est-elle la référence à geler ?
4. Les validations et le lien créés hors migration sont-ils connus ? Existe-t-il une source écrite à jour pour le petit jeu ?
5. Quel composant calcule aujourd'hui l'intention transmise, et la règle `kg_intention` v2.1 est-elle vouée à devenir décisive ?
6. Qui alimente `nils_comprehension_obs`, et avec quelle version de lecture JEV ?
7. Où les causes retenues et les questions posées doivent-elles être conservées entre deux tours ?
8. Où écrire durablement la décision de droits d'un champ ?
9. Les défauts ouverts du petit jeu (question du graphe ignorée en mode conseil, cause par défaut sans appariement) [D, 19/11, non revérifiés] sont-ils corrigés ?

## 6. Ce qui n'est pas demandé

Aucune reconstruction, aucun accès à la production, aucune installation, aucun nouveau contenu. Les travaux locaux de préparation continuent ; l'installation en recette attend ses propres autorisations (GR-02 §5). Une réponse de CORE sera consignée telle quelle ; l'absence de réponse ne vaudra pas accord.

## Références

`C:\NILS\nils-engine\preparation\GRAPHRAG\GR-02_plan_installation.md` ; `C:\NILS\nils-engine\preparation\HYBRIDE\HYB-01_existant.md`, `HYB-02_intention.md`, `GR-04_droits_A1.md`.

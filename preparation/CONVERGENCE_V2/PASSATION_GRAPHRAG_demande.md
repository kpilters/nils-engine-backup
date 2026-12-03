# Graphe EOS : ce que NILS ENGINE cherche, et demande de passation

Préparé par ZEUS le 03/12/2026 (D-214), d'après `EOS_SOURCES.md` (ATHÉNA) et `docs/reference/skills/graphe-secteur-nils/REFERENCE_graphe-secteur-nils.md`. But : **réutiliser** le graphe construit avec NILS GOLF INTELLIGENCE, pas le reconstruire. Aucune donnée de joueur, aucun secret, aucun accès à la production demandé.

## 1. Emplacement historique (déclaré par la référence, non vérifié aujourd'hui)

- Documents numérotés `claude/graphrag/01` à `24` du projet NILS.
- « Le dossier GraphRAG du PC de Kris » (chemin exact inconnu de NILS ENGINE).
- Le graphe vit dans le projet EOS, tables `kg_*`.

## 2. Recherches déjà faites (ATHÉNA, 03/12)

- Cherché : le dépôt NILS ENGINE, puis `G:\Mon Drive\NILS SHARED\02_GOLF_INTELLIGENCE` et `…\05_SKILLS`, par noms de fichiers (extensions, numéros, mots du graphe, archives).
- Résultat : **aucun fichier d'installation du graphe trouvé par son nom** dans ces deux dossiers.
- Non cherché : `NILS LEGACY`, les autres dossiers de `NILS SHARED`, ton PC. Les recherches sur Drive ne garantissent pas la complétude.
- Vus mais non ouverts (autorisation non couvrante) : `05_SKILLS\EXPORT_DEFINITIONS_PROD_LOT1_v1\` ; `02_GOLF_INTELLIGENCE\EXPORTS_ANALYSE\` (dont `06_PATRIMOINE_EOS.jsonl`, `07_EXERCICES_EOS.jsonl`, `09_SCHEMA_LABORATOIRE.md`, `MANIFEST_EXPORT.md`).
- Déjà au dépôt (`docs/reference/graphrag/`) : `01_SOCLE` v3.1, `02`, `03`, `07`, `12`, `14_PUTTING_etat_v3_3`, `23_BRANCHEMENT`, `24_BANC`. Ils ne suffisent pas à installer le graphe.

## 3. Fichiers demandés

| Priorité | Fichier | À quoi il sert |
|---|---|---|
| 1 | `04_PUTTING_import_PROPOSITION_v3_1.sql` (données `putting_graphe`) | les nœuds, liens et exercices du putting |
| 1 | migration `kg_delta_v3_2_relecture_3` et la première validation (noms exacts non connus) | l'état intermédiaire |
| 1 | `14_DELTA_v3_3.sql`, puis les scripts `15`, `16`, `17`, `18_VALIDATION_…` | la version de clôture, dont `kg_consulter` et le classement des exercices |
| 1 | la migration de `kg_graphe_actif` et le réglage des secteurs (décrits au document `23`) | l'activation par secteur |
| 2 | scripts et documents du **petit jeu**, s'ils existent | second secteur ; **aucune source connue hors production** |
| 2 | tout script postérieur au 16/11 modifiant les fonctions `kg_*` | version réellement en service |
| 3 | `05`, `06`, `08` à `11`, `13`, `19` à `22`, et `outils/banc_conversationnel.py` | contexte et banc ; utilité à confirmer |

Le plus simple : **le dossier GraphRAG complet**, tel quel.

## 4. Dépôt

`C:\NILS\depot_cartes\graphrag\`. Un contrôle de secrets et de données personnelles précède tout usage.

## 5. Questions au responsable historique de NILS GOLF INTELLIGENCE (si le dossier est incomplet)

> 1. Où se trouvent les scripts d'installation du graphe putting (import et deltas v3.1 à v3.3, validations, activation par secteur) ? Peux-tu en transmettre une copie sans donnée de joueur ni identifiant ?
> 2. Le petit jeu a-t-il des scripts d'import reproductibles, ou n'existe-t-il que dans la base de production ?
> 3. Des fonctions `kg_*` ont-elles changé après le 16/11 ? Où est leur dernière version écrite ?
> 4. Le manifeste des quinze fiches cite un « EOS, projet laboratoire » : est-il distinct de la production, et contient-il le graphe ?
> 5. Quels contenus du graphe NILS possède-t-il en propre et a-t-il validés (consignes, valeurs, critères, variantes, questions), et lesquels viennent de tiers ?
> 6. Quels pièges connus faut-il éviter à la réinstallation ?

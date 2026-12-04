CORE,

Kris te demande une extraction ciblée de définitions SQL, sans aucune donnée, pour permettre à NILS FACTORY d'installer en RECETTE FanZone les objets du Calendrier qui n'y existent pas (installation faite plus tard par Kris lui-même, après revue de sécurité et de qualité). Aucune action en production, aucune écriture sur une base.
Si tu as déjà déposé ce lot, ne le refais pas : donne les empreintes et complète seulement ce qui manque. Ce lot est distinct de la demande sur les cartes.

1. SOURCE
Utilise d'abord tes extractions déjà faites : l'export de définitions du lot 1 (EXPORT_DEFINITIONS_PROD_LOT1_v1, 28/11/2026) et ton extraction du catalogue du 25/11/2026. Ne relis pas la production. Un objet absent de ces fichiers est listé comme manquant. Indique pour chaque objet le fichier et la date d'où il vient, et la base d'origine sans référence de projet.

2. OBJETS DEMANDÉS (avec leur fermeture de dépendances : fonctions, vues, types, tables, séquences, colonnes générées, extensions requises)
Fonctions : nils_calendrier (toutes signatures) ; compagnon.lieu_resoudre (toutes signatures).
Relations : celles que ces fonctions lisent, et au moins, si elles en font partie : club.calendrier ; departs.competitions ; les vues resultats.v_calendrier_* ; les tables de géographie et de clubs nécessaires à la résolution d'un lieu.
Si elle existe et que la fraîcheur du calendrier en dépend : nils_calendrier_collecte, définition seule.
Tables : colonnes, types, non nul, défauts, clés, contraintes, index ; RLS et droits en annexe séparée. Fonctions : signature, retour, langage, volatilité, SECURITY DEFINER ou non, search_path, corps complet.

3. À EXPLIQUER (sans aucune valeur de ligne)
a) Le paramètre de membre de nils_calendrier : nom, type, usage, comportement s'il est absent ou inconnu, et la table et les colonnes qui le relient au compte et à la fiche du joueur.
b) Toute écriture faite par ces fonctions ou leurs dépendances (journal, contexte, cache) ; s'il n'y en a pas, dis sur quoi tu t'appuies.
c) Les tables qui doivent contenir des lignes pour qu'une recherche réponde, avec les colonnes obligatoires et celles qui filtrent (date, lieu, formule, catégorie, trous, publication, rattachement du club).
d) Les listes de valeurs admises portées par le code ou les contraintes, hors tout nom de personne ou de club.
e) Les colonnes susceptibles de contenir une donnée personnelle ou un contact (noms de colonnes seuls).
f) Les droits d'exécution relevés dans tes fichiers, avec leur date.

4. RÈGLES
Aucune donnée de table, aucun exemple de ligne, aucune liste de clubs, de compétitions ou de lieux. Aucun secret, mot de passe, clé, jeton ni chaîne de connexion. Masque par <MASQUE:type> toute référence de projet, tout hôte, toute URL interne, tout identifiant de compte, de joueur, de membre ou de club, toute coordonnée, et tout littéral ressemblant à une donnée personnelle (y compris dans les commentaires et les valeurs par défaut) ; liste les masquages (objet, ligne, type) sans la valeur. N'invente rien, ne corrige ni ne réécris aucune définition.

5. LIVRABLE
Dossier C:\NILS\depot_cartes\core\calendrier\ (hors de tout dépôt Git, hors de C:\NILS\restreint) :
- 00_LISEZMOI.md : sources (fichiers, dates, requêtes d'extraction d'alors), objets fournis, MANQUANTS avec raison, masquages, ordre de création conseillé, et les réponses du point 3 ;
- 01_tables_calendrier.sql ; 02_fonctions_vues_calendrier.sql ; 03_types_extensions_calendrier.sql ; 04_annexe_rls_droits.sql ;
- SHA256_DEFINITIONS_CALENDRIER.txt.
UTF-8 sans BOM.

6. NE PAS FAIRE
Rien exécuter sur une base, rien installer, rien copier ailleurs, pas de script d'installation, aucune copie en bloc de l'export (seuls les objets du Calendrier et leurs dépendances ; rien pour la Recherche ou le Mérite).

Réponds à Kris en 10 lignes : objets fournis, manquants, écritures constatées, masquages, empreintes.

CORE,

Kris te demande une extraction ciblée de définitions SQL, sans aucune donnée, pour permettre à NILS FACTORY d'installer en RECETTE FanZone les objets de cartes et de débrief qui n'y existent pas (installation faite plus tard par Kris lui-même, après revue de sécurité et de qualité). Aucune action en production, aucune écriture sur une base.
Si tu as déjà déposé ce lot à la suite d'une demande du 30/11, ne le refais pas : donne les empreintes et complète seulement ce qui manque.

1. SOURCE
Utilise d'abord ton extraction du 25/11/2026 du catalogue de FanZone production (rapport INFRA_RECETTE_PHASE1_FanZone : 01_tables.sql, objs.json, 02b_colonnes_generees.sql). Ne relis pas la production. Un objet absent de ces fichiers est listé comme manquant.

2. OBJETS DEMANDÉS (avec leur fermeture de dépendances : fonctions, vues, types, tables, séquences, colonnes générées)
Tables et vues : resultats.cartes ; resultats.parcours ; resultats.statuts_carte ; public.ref_parcours_trous ; public.ref_ordre_trous ; public.ref_ordre_trous_club_manuel ; analytics.parcours_analytics ; analytics.cg_trou (toutes colonnes) ; analytics.repere_carte_palier ; vue analytics.cg_trou_joues.
Fonctions : public.nils_analyse_carte(uuid, date) ; analytics.analyse_carte_niveau1(uuid, date) ; analytics.calcul_carte(uuid, text, integer) ; analytics.carte_valeurs(uuid, text, text) ; analytics._sg et analytics._fr (toutes signatures) ; public.proto_entonnoir_reperes et public.proto_dossier_epreuve (toutes signatures).
Facultatives, si elles existent : public.proto_dossier_joueur, public.proto_diagnostic, public.proto_lecture_contexte.
Pour comparaison avec la recette : analytics.carte_du_jour(uuid, date), analytics.habitudes_joueur(uuid, date).
Types : analytics.acn_tj (absent de ton extraction du 25/11 d'après le rapport de chargement) et tout autre type d'analytics ou de resultats utilisé.
Tables : colonnes, types, non nul, défauts, clés, contraintes, index ; RLS et droits en annexe séparée. Fonctions : signature, retour, langage, volatilité, SECURITY DEFINER ou non, search_path, corps complet.

3. RÈGLES
Aucune donnée de table, aucun exemple de ligne. Aucun secret, mot de passe, clé, jeton ni chaîne de connexion. Masque par <MASQUE:type> toute référence de projet, tout hôte, toute URL interne, tout identifiant de compte ou de joueur, et tout littéral ressemblant à une donnée personnelle ; liste les masquages (objet, ligne, type) sans la valeur. N'invente rien.

4. LIVRABLE
Dossier C:\NILS\depot_cartes\core\ (hors de tout dépôt Git, hors de C:\NILS\restreint) :
- 00_LISEZMOI.md : source (fichiers, date, requêtes d'extraction d'alors), objets fournis, MANQUANTS avec raison, masquages, ordre de création conseillé, et la liste des tables qui doivent contenir des lignes pour que public.nils_analyse_carte réponde, avec les colonnes qui sélectionnent la version (sans aucune valeur de ligne) ;
- 01_tables_cartes.sql ; 02_fonctions_vues_cartes.sql ; 03_types_cartes.sql ; 04_annexe_rls_droits.sql ;
- SHA256_DEFINITIONS_CARTES.txt.
UTF-8 sans BOM.

5. NE PAS FAIRE
Rien exécuter sur une base, rien installer, rien copier ailleurs, pas de script d'installation.

Réponds à Kris en 10 lignes : objets fournis, manquants (dont analytics.acn_tj), masquages, empreintes.

# Prompt autonome pour CORE — définitions SQL des cartes, du débrief et de leurs dépendances (v1)

- **Émetteur** : ZEUS (NILS FACTORY), pour Kris. **Date** : 30/11/2026. **Décision** : D-107 (option A, voie 1).
- **Usage** : Kris copie le bloc ci-dessous tel quel dans la session CORE.

---

```
CORE,

Kris te demande une extraction ciblée de définitions SQL, sans aucune donnée, pour permettre à NILS FACTORY d'installer en RECETTE FanZone les objets de cartes et de débrief qui n'y existent pas (installation faite plus tard par Kris lui-même, après revue de sécurité et de qualité). Aucune action en production, aucune écriture où que ce soit.

1. SOURCE
Utilise d'abord ton extraction du 25/11/2026 du catalogue de FanZone production (rapport INFRA_RECETTE_PHASE1_FanZone : fichiers 01_tables.sql, objs.json, 02b_colonnes_generees.sql). Ne relis pas la production : extrais un sous-ensemble de ces fichiers. Si un objet demandé n'y figure pas, ne va pas le chercher : liste-le comme manquant (point 4).

2. OBJETS DEMANDÉS (et leur fermeture de dépendances : fonctions, vues, types, tables, séquences, colonnes générées appelés directement ou indirectement)
Tables et vues :
- resultats.cartes
- resultats.parcours
- resultats.statuts_carte
- public.ref_parcours_trous
- public.ref_ordre_trous
- analytics.parcours_analytics
- analytics.cg_trou (définition complète, toutes colonnes)
- analytics.repere_carte_palier
- vue analytics.cg_trou_joues
Fonctions :
- public.nils_analyse_carte(uuid, date)
- analytics.analyse_carte_niveau1(uuid, date)
- analytics.calcul_carte(uuid, text, integer)
- analytics.carte_valeurs(uuid, text, text)
- analytics._sg et analytics._fr (toutes signatures)
- public.proto_entonnoir_reperes et public.proto_dossier_epreuve (toutes signatures)
- si elles existent : public.proto_dossier_joueur, public.proto_diagnostic, public.proto_lecture_contexte (signalées comme facultatives)
Types :
- analytics.acn_tj (type composite : ton extraction du 25/11 ne l'a pas, d'après ton rapport) et tout autre type d'analytics ou de resultats utilisé par les objets ci-dessus.
Pour chaque table : colonnes, types, non nul, défauts, clés, contraintes, index ; politiques RLS et droits seulement en annexe séparée (information de sécurité). Pour chaque fonction : signature, type de retour, langage, volatilité, SECURITY DEFINER ou non, search_path, corps complet.

3. RÈGLES
- Aucune donnée de table, aucun exemple de ligne.
- Aucun secret, aucun mot de passe, aucune clé, aucun jeton, aucune chaîne de connexion.
- Masque toute référence de projet Supabase, tout hôte, toute URL interne et tout identifiant de compte ou de joueur qui apparaîtrait dans un corps de fonction ou un défaut : remplace par <MASQUE:type> et liste les masquages (objet, ligne, type) sans la valeur.
- Si un corps de fonction contient un littéral qui ressemble à une donnée personnelle, masque-le de la même façon.
- N'invente rien : ce qui n'est pas dans ton extraction est « manquant ».

4. LIVRABLE
Dossier C:\NILS\depot_cartes\core\ (hors de tout dépôt Git, hors de C:\NILS\restreint) :
- 00_LISEZMOI.md : source (fichiers et date de l'extraction du 25/11, requêtes d'extraction utilisées alors, en lecture seule), périmètre, liste des objets fournis, liste des MANQUANTS (avec la raison : absent de l'extraction, type non extrait, etc.), liste des masquages, ordre de création conseillé.
- 01_tables_cartes.sql : CREATE TABLE / colonnes générées / contraintes / index, dans l'ordre de dépendance.
- 02_fonctions_vues_cartes.sql : CREATE FUNCTION / CREATE VIEW, dans l'ordre de dépendance.
- 03_types_cartes.sql : CREATE TYPE (s'il y en a).
- 04_annexe_rls_droits.sql : politiques et GRANT des objets (séparé, pour revue de sécurité).
- SHA256_DEFINITIONS_CARTES.txt : empreinte de chaque fichier.
Fichiers en UTF-8 sans BOM.

5. NE PAS FAIRE
Ne rien exécuter sur une base (ni recette ni production). Ne rien installer. Ne pas copier les fichiers ailleurs. Ne pas écrire de script d'installation (NILS FACTORY s'en charge, avec garde de recette et retour arrière).

À la fin, réponds à Kris en 10 lignes : objets fournis, objets manquants (dont analytics.acn_tj : fourni ou non), masquages faits, empreintes des fichiers.
```

---

## Suite côté NILS FACTORY (pour mémoire, non transmise à CORE)
1. Kris confirme le dépôt (empreintes, liste des manquants).
2. SECURITY analyse `C:\NILS\depot_cartes\core\` (secrets, données, masquages) avant toute lecture par DEVOS.
3. Manquants (notamment `analytics.acn_tj`) : voie 2, export ciblé en lecture seule (modèle S-2), préparé par ATHÉNA et relu par SECURITY.
4. DEVOS écrit le script d'installation en recette (garde du marqueur de recette, `EXECUTE` limité à `n8n_recette_fz`, retour arrière, cartes synthétiques, contrôle de fumée) ; SECURITY et QUALYS relisent ; ZEUS présente le script qualifié à Kris avant toute application (D-103).

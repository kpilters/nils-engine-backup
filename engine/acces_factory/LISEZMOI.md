# ACC-FACTORY : préparation locale (mission ACC-PREP, D-486)

**Rien n'est installé, rien n'est connecté. Aucun SQL de ce dossier n'a été exécuté.** Référence : `preparation\SOURCES\ACC-FACTORY_proposition.md`.

## Fichiers

| Fichier | Contenu |
|---|---|
| `sql\01_P0.sql` | recherche de secrets avant création (attendu 0) |
| `sql\02_creation.sql` | rôle `nils_lecture`, vues, périmètre ; un seul fichier pour les deux bases |
| `sql\03_controle.sql` | contrôles après création ; produit les lignes à juger |
| `sql\04_constats.sql` | colonnes exposées, objets absents, filtre des mineurs |
| `sql\05_mineurs.sql` | rafraîchir, ouvrir, refermer |
| `sql\90_retour.sql` | suspension (sel conservé) ou suppression |
| `sql\recettes_01_politiques.sql`, `sql\recettes_90_retour.sql` | complément recettes (§9) |
| `PERIMETRE.csv` | chaque objet connu de `core\` : inclus ou exclu, motif (FanZone 61 inclus, EOS 10) |
| `TEXTES_A_APPLIQUER.md` | doctrine §8, définitions d'agents, ligne `.gitignore` |
| `tests\essais_hors_ligne.ps1` | essais contre psql simulé et cohérence du périmètre |
| `..\..\outils\pg_prod_lecture.ps1` | script neuf (`pg_acces*.ps1` inchangés) |

## Essais

```
powershell -NoProfile -NonInteractive -File C:\NILS\nils-engine\engine\acces_factory\tests\essais_hors_ligne.ps1 -Travail <dossier hors dépôt>
```

Résultat du 04/12/2026 : **68 réussis, 0 échec** (essais de développement, pas une recette). Le premier passage avait un échec (deux caractères non ASCII dans le script), corrigé.

**Non exécuté** : tout le SQL (épreuve 1 du §6 : PostgreSQL local jetable, avec rôles `anon`, `authenticated`, `service_role` et objets fictifs) ; la garde et les requêtes de catalogue sur un vrai PostgreSQL (syntaxe non vérifiée) ; tout `psql` ; les droits et le pooler du fournisseur.

## Script

`-Agent POSEIDON|DEVOS|QUALYS -Cible FANZONE|EOS -Operation verifier|lire|extraire|catalogue [-Requete | -Fichier <f.sql>]`.
`extraire` : une seule instruction `SELECT` ou `WITH`, sans point-virgule. Délais 15 s ; 60 s pour `extraire` et `catalogue`. Sortie 500 lignes (et 256 Ko) ; extrait 50 000 lignes. Purge à 30 jours des extraits, d'après la date portée par le nom, à chaque appel dont la politique est lisible. Le catalogue contient 9 fichiers ; les objets d'extension (fonctions, vues) et `vault` n'y sont pas.

Paramètres (déposés par Kris dans le dossier constant du script) : `pg_service.conf` (`sslmode=verify-full`, utilisateur `nils_lecture`), `pgpass.conf`, `supabase_ca.crt`, `politique_pg_prod.json` :

```json
{ "psql_chemin": "C:\\Program Files\\PostgreSQL\\16\\bin\\psql.exe",
  "services": { "FANZONE": "nils_prod_fanzone", "EOS": "nils_prod_eos" },
  "jugee": { "FANZONE": [], "EOS": [] },
  "dossier_journal": "<dossier hors dépôt et hors dossier restreint>" }
```

`jugee` : lignes `genre|objet` de `03_controle.sql` retenues par SECURITY. Toute ligne hors liste bloque chaque appel ; `definer_ecrit` n'est jamais admis. Des lignes venant d'extensions (vues ouvertes à `PUBLIC`) sont probables au premier contrôle [inconnu].

## Pseudonymes : ce qui assure leur stabilité

- Un **sel par base**, tiré une fois par `02_creation.sql` dans `nils_lecture_prive.sel`, illisible par le rôle. `regenerer()` refait les vues sans toucher au sel ; relancer la création échoue (le rôle existe), il ne peut donc pas être retiré au sort par mégarde.
- **Même formule partout** : `md5(sel || upper(btrim(licence)))` pour toute colonne de licence (`licence_p`, `licence_no_p`) ; `md5(sel || membre_id)` pour `membre_p`. Même pseudonyme d'une régénération à l'autre et entre objets d'une base. `joueur_id` (interne) est conservé.
- **Entre les deux bases : non.** Deux sels distincts. Aucun objet EOS du périmètre connu ne porte de licence ; un croisement futur demanderait que Kris recopie le sel (nouvel avis SECURITY).
- **Perte** : la suppression complète (retour B) ou une restauration qui perd `nils_lecture_prive` change tous les pseudonymes. Préférer la suspension.

## Mineurs : à dire à Kris AVANT installation

Aucune date de naissance dans les définitions disponibles : **un filtre par l'âge n'est pas établissable**. Un filtre **par libellés** l'est, posé par défaut :
- épreuves jeunes (type `03`, types `jeunes_*`, `cf_jeunes`, `ligue_jeunes`, calendrier `jeunes`, tranche d'âge ou nom) ;
- joueurs dont la catégorie porte un libellé jeune, ou ayant déjà un résultat dans une épreuve ou série jeunes (tous leurs résultats sont alors écartés, même adultes) ;
- lignes individuelles sans aucun identifiant de joueur (ni `joueur_id` ni licence) : écartées.

**Ce qu'il ne garantit pas** : un mineur n'ayant joué qu'en épreuves adultes, sans catégorie jeune, reste visible. Les libellés réels de catégorie sont inconnus (`04_constats.sql` §4). Il écarte aussi des adultes (anciens jeunes, U19 et U21). La liste des participants passés est rafraîchie par `regenerer()` ou `05_mineurs.sql` A ; épreuves, séries et catégories sont filtrées en direct. Les statistiques déjà agrégées (référentiels) incluent des jeunes. Ouverture : `05_mineurs.sql` B, par Kris, motif obligatoire.

## Écarts avec le SQL de la proposition (à juger par SECURITY)

1. Colonne `ecarter` du périmètre, colonnes écartées en plus du filtre par nom : `motif_anomalie`, `info_releves`, `demande_id`, `numero_carte`, `statut_texte`, `symptome`, `acces_competitions`.
2. La pseudonymisation passe avant la liste `garder` : `garder` ne peut pas rouvrir une licence.
3. `btrim` dans l'empreinte des licences.
4. Filtre des mineurs, vues filtrées en `security_barrier`, `identites` filtrée aussi.
5. `regenerer()` supprime toutes les vues avant de les refaire et rend une colonne `mineurs`.
6. Gardes d'entrée : refus sur une recette ou une base non reconnue.
7. `garder` contient des colonnes `nom` d'épreuves, clubs, ligues, communes, golfs et `conseil_leviers` : **contenu non contrôlé** (un nom d'épreuve peut porter un nom de personne).
8. Vues dérivées `analytics` et `compagnon.v_calendrier_federal` exclues (elles appellent des fonctions métier ou se refont en SQL).

## Compléments possibles (une ligne de périmètre puis `regenerer()`, après contrôle du contenu)

JSON de `analytics.parcours_analytics`, `club.analyse_carte_cache`, colonnes JSON de `public.nils_lecture_contexte` ; `compagnon.geo_alias.motif`, `eos.entonnoir_reperes.motif` ; JSON de connaissances EOS (`conseil_fiches`, `kg_noeud.attributs`, etc.). Tant qu'ils sont écartés, la lecture des connaissances EOS reste partielle.

## Gestes de Kris, groupés (séance unique, environ 1 h, estimation)

0. Avant : décision sur les mineurs (ci-dessus) et phrase d'accord ajustée ; avis SECURITY sur ce dossier ; épreuve 1 en local par QUALYS.
1. INC-BREVO A à D et contrôle 4.4.
2. Préalables dans `C:\NILS\depot_cartes\core\consultation\corrections\migrations\` : `01c` (FanZone), `02d` ou « sans objet » (EOS). Complément `01e`/`02e` pour les `definer_lit` : **non écrit**, il dépend de la liste constatée.
3. Sur chaque base : `01_P0.sql` (0 attendu) ; `02_creation.sql` (essai possible avec `rollback`) ; dans `psql`, `\password nils_lecture` puis l'échéance ; `03_controle.sql` ; `04_constats.sql`.
4. SECURITY juge les colonnes exposées et les lignes du contrôle ; Kris dépose paramètres et politique.
5. Applique les textes de `TEXTES_A_APPLIQUER.md` ; la ligne `.gitignore` est posée.
6. Vérifie sur son compte Anthropic : pas d'entraînement, durée de conservation.
7. Épreuve 3 : `verifier`, `catalogue`, noms de colonnes jugés, essai négatif sur une table de base (refus attendu). Écart : `alter role nils_lecture nologin;`.
8. **Bloquant (D-485 O-3, D-486)** : avant toute première lecture, Kris vérifie le rattachement à sa propre fiche (avenant d'identité).
9. Recettes (indépendant, au plus tôt) : `01_P0.sql` puis `recettes_01_politiques.sql`, liste relue.

## Ce qui reste à constater

Présence et colonnes réelles (surtout EOS, connues seulement par leurs noms) ; autres tables du Mérite, des classements, du graphe et des résultats de traitements ; valeurs de `categorie` ; vues de `postgres` et RLS ; droits de création et d'arrêt de session chez le fournisseur ; pooler ; durée des requêtes à travers les vues filtrées (délai 15 s) ; droits sur les vues matérialisées.

## Limites (règle seulement, non imposé)

Qui lance le script, destination des extraits, agrégats, non-réidentification. Même compte Windows : script modifiable, identifiant atteignable. Le SQL libre permet d'appeler une fonction ouverte à `PUBLIC` et de modifier les délais ; la doctrine l'interdit, le script ne le bloque pas. Une sortie de `lire` ou un extrait n'est pas filtré par contenu (seul le catalogue l'est, par motifs).

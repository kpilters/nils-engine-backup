# GR-FID2 : contrôle complémentaire des six fonctions kg_* (lecture seule)

DEVOS, 03/12/2026, mandat ZEUS. Local ; aucune base, aucun n8n, aucun réseau, aucun commit. **Proposé, non qualifié. Jamais exécuté sur PostgreSQL.**

## 1. Fichiers (`preparation\GRAPHRAG\FID2\`)

| Fichier | SHA-256 |
|---|---|
| `generer_GR_FID2.ps1` | `425fd8fc767c7001da71a3fa8c9d046fc44dd9547e949d4cbc1d9f55477b2fe8` |
| `GR_FID2_fonctions.sql` | `9cde1e896dfa454275a7c988580ba1a3da25d253f77e0da778d5eda8b1a395be` |
| `tests_statiques_GR_FID2.ps1` | `9834f73dcec6e4b1520f025287ac040a298c24336eb04d39fe39109b1b65174b` |
| `NOTICE_GR_FID2.md` | cette notice |

Source unique des attendus : `scripts\GR_A_install.sql`, SHA-256 `46b53b054bb660dc2312a18a8e738fe09442808a1d66e69d60e26902c7d38bf9` (`SEC-GR-FINAL` §2). Le générateur la refuse à toute autre empreinte. Aucun attendu ne vient d'une lecture en base ni de `GR-L2b_rapport.md`.

## 2. Ce que la sortie contient

Une ligne `BILAN` (39 contrôles), puis les lignes non conformes, puis les conformes. Colonnes : `controle, conforme, attendu, obtenu, diagnostic`. Conforme seulement si `BILAN` est `true` et qu'aucune mention de troncature n'apparaît.

Par fonction (6 lignes) :

| Ligne | Contenu comparé |
|---|---|
| 1 surcharges | exactement une fonction de ce nom dans `public`, et aucune dans un autre schéma |
| 2 corps `prosrc` | octets, caractères, nombre de CR (0) et de LF, md5, sha256 |
| 3 signature | nombre d'arguments et de défauts, variadique, noms, types d'entrée, tous les types, modes |
| 4 valeurs par défaut | arbre `proargdefaults` : nature de chaque nœud (`CONST`), type, caractère nul |
| 5 retour | type, retour d'ensemble, colonnes de table (nom et type) |
| 6 attributs | genre, langage, volatilité, strict, `SECURITY DEFINER`, leakproof, parallélisme, coût, lignes, support, transforms, `proconfig`, binaire, corps SQL analysé, propriétaire |

Ensemble (3 lignes) : 6 fonctions `kg_*` dans `public` ; 0 hors `public` ; 0 `SECURITY DEFINER`.

Les types sont comparés par nom de catalogue (`schéma.typname`), sans rendu. Les clauses absentes des en-têtes (`STRICT`, `SECURITY DEFINER`, `LEAKPROOF`, `PARALLEL`, `COST`, `ROWS`, `SUPPORT`, `SET`) donnent les valeurs par défaut de `CREATE FUNCTION`. Propriétaire `postgres` : l'installation l'impose comme exécutant (G1) et ne change aucun propriétaire.

## 3. Fins de ligne

- **Verdict strict, sans aucune normalisation** : `prosrc` égal à l'octet au corps de la source, en LF.
- Diagnostic seulement (`forme=`) : `LF_EXACT` ; `CRLF_UNIFORME` (égalité exacte avec la source dont chaque LF est remplacé par CRLF) ; `CR_AUTRE_TEXTE_EGAL_HORS_CR` (CR partiels ou isolés) ; `TEXTE_DIFFERENT`. Aucune de ces trois dernières formes n'est conforme.
- Le générateur vérifie qu'aucun saut de ligne ne se trouve dans un littéral ou un identifiant entre guillemets des six corps : une forme `CRLF_UNIFORME` n'y ajouterait donc des CR que hors littéraux. L'admettre serait une décision de contrat, non prise ici.
- [H, texte seul] Le repli C2 compare `prosrc` à un littéral collé dans le même script : une conversion LF vers CRLF de tout le script collé passerait C2, changerait le md5 de définition des six fonctions et laisserait les md5 de données. Cause non établie.

Autres diagnostics de la ligne 2 : md5 de `prosrc` sans CR, numéro de la première ligne différente (hors CR ; la ligne 1 est la ligne vide qui suit `AS $function$`), md5 de `pg_get_functiondef` et sa comparaison au md5 déclaré dans la source (`EGAL_AU_DECLARE`, `EGAL_AU_DECLARE_HORS_CR`, `DIFFERENT`). La ligne 4 rend `pg_get_function_arguments`. Aucune ligne ne lit une table du graphe ni de joueur ; le corps des fonctions n'est pas recopié.

## 4. Passage (mission de lecture distincte, après qualification)

`& 'C:\NILS\nils-engine\outils\pg_acces.ps1' -Agent POSEIDON -Operation lire -Cible EOS -Requete ([System.IO.File]::ReadAllText('C:\NILS\nils-engine\preparation\GRAPHRAG\FID2\GR_FID2_fonctions.sql'))`

## 5. Non prouvé

Sans PostgreSQL :
- la syntaxe et l'exécution de la requête ; une erreur ne rend aucun verdict ;
- la forme texte de `proargdefaults` (`{CONST ... :consttype N ... :constisnull true`), interne à PostgreSQL ; un format différent donnerait une ligne 4 non conforme ;
- que `NULL::type` soit stocké comme une constante nulle ; coût 100, lignes 1000 ou 0 et leur écriture en texte ;
- le droit du rôle `nils_poseidon_lecture` sur ces colonnes de catalogue [H : catalogue lisible par tous] ;
- la taille de sortie sous le plafond de la politique, non lue.

Hors du périmètre de ce contrôle : droits d'exécution (`proacl` exact ; `GR_A_fidelite.sql` contrôle `public`, `anon`, `authenticated` et le connecteur), déclencheurs liés aux fonctions, commentaires, données, comportement (L-2). Les empreintes décrivent l'état à l'instant de la lecture.

## 6. L-2 (`QUAL-GR.md` §6), lecture seule, non modifié

- Aucun cas B01 à B18 ne compare un rendu de définition de fonction.
- B09 attend le texte `["LV_PUT_LECTURE"]`, rendu `jsonb` par PostgreSQL, non éprouvé par C1 ; un seul élément [H : risque faible]. B04 à B08 et B10 à B18 reposent sur le comportement calculé par l'oracle ; C1 n'a éprouvé que `silence`, `sans_cause` et l'existence d'une action. B03 attend un message de refus.
- La dépendance reste : L-2 exige `GR_A_fidelite.sql` conforme sur toutes ses lignes. Ce contrôle complémentaire ne change pas ses six écarts ; il faut une décision écrite (ZEUS, ATHÉNA) avant L-2.

## 7. Tests

`& '...\FID2\tests_statiques_GR_FID2.ps1' -Travail <dossier neuf>` : 93 contrôles, 0 échec. Régénération identique, admission par `Test-PgTexteSql` (opération `lire`, hors connexion), texte non altéré par l'expurgation, lecture du seul catalogue, attendus recoupés avec les corps du bloc C2 et des valeurs écrites à la main, dix refus du générateur sur source altérée. La logique du verdict et des diagnostics n'est pas exécutée.

Génération : `& '...\FID2\generer_GR_FID2.ps1'`.

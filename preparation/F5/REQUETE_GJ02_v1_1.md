# GJ-0.2 — Requête v1.1 : `public.conseil_fiches`, EOS Production, lecture seule

- **Mission** : GJ02-v11 (F-5, D-103 F5-2). Mandant : ZEUS, GO 3. Auteur : ATHÉNA. **30/11/2026, version 1.1.** Statut : **proposé**.
- **Remplace, pour l'exécution**, le §2.2 à §2.4 de `preparation/F5/ETUDE_GRAND_JEU_v1_2_complement.md`. Ce fichier-là n'est pas modifié.
- **Applique** l'avis SECURITY `preparation/F5/SEC-NE-23_requete_GJ02.md` (AUTORISÉ SOUS CONDITIONS) : C1 à C5, R1, R2, R4.
- **Exécutant** : Kris seul. Aucun agent ne se connecte à la production.
- **Notation** : [V] vérifié par ATHÉNA ; [D] déclaré par la source ; [H] hypothèse ; [I] inconnu.

---

## 0. Ce qui change par rapport à la v1 (et rien d'autre)

| Réf. | Changement |
|---|---|
| C1 | Garde `g_prefixe` : le préfixe ne sort que d'un code conforme. Une seule ligne de la requête change. |
| R1 | Mode A : `set local lock_timeout = '5s';` ajouté après `set local statement_timeout`. |
| R2 | Mode A : la requête est enregistrée dans un fichier `.sql` (UTF-8 sans BOM), lancé par `\i`, précédé de `\encoding UTF8`. |
| C2 | Mode A par défaut. Mode B seulement sous les conditions (a), (b), (c). |
| C3, C4, C5, R4 | Ajoutés aux contrôles de Kris (§5). |

Diff exact de la requête (C1) :

```diff
-    case when cf.code::text ~ '^[A-Za-z]{1,8}-?[0-9]'
+    case when cf.code::text ~ '^[A-Za-z]{1,8}-?[0-9]{1,4}[A-Za-z]?$'
          then substring(cf.code::text from '^([A-Za-z]{1,8})')
          else '(sans_prefixe)' end                                     as g_prefixe,
```

Diff exact de l'enveloppe d'exécution, mode A (R1, R2) :

```diff
 \set ON_ERROR_STOP on
 \pset format csv
 begin transaction read only;
 set local statement_timeout = '30s';
+set local lock_timeout = '5s';
 \o C:/NILS/depot_cartes/GJ02_conseil_fiches_agregats.csv
--- coller ici la requête du §2.2, terminée par « ; »
+<requête v1.1, dans le même fichier .sql, lancé par \i après \encoding UTF8>
 \o
 rollback;
```

---

## 1. Préparation (une fois)

1. **Dossier de dépôt.** Dans PowerShell :
   `New-Item -ItemType Directory -Path C:\NILS\depot_cartes -Force`
   Ce dossier est hors du dépôt Git, hors de `C:\NILS\restreint\`, et ce n'est pas G:.
2. **Fichier `.sql`.** Kris crée lui-même le fichier, **hors du dépôt Git**. Emplacement proposé : `C:\NILS\depot_cartes\GJ02_requete_v1_1.sql` (**ouvert, Kris** : tout autre emplacement hors du dépôt Git, hors de `restreint` et hors de G: convient).
   - Ouvrir le Bloc-notes, coller **exactement** le bloc du §2 (de `-- GJ02 script v1.1` à `rollback;`), sans rien ajouter.
   - « Enregistrer sous », Encodage : **UTF-8** (pas « UTF-8 avec BOM »).
   - Vérifier l'absence de BOM :
     `[System.IO.File]::ReadAllBytes('C:\NILS\depot_cartes\GJ02_requete_v1_1.sql')[0..2]`
     Résultat attendu : les trois premiers octets **ne sont pas** `239 187 191`. Sinon, réenregistrer en UTF-8 sans BOM.
   - Vérifier à l'œil, dans le fichier, que les trois motifs `^[A-Za-zÀ-ÿ0-9_ -]{1,40}$` montrent bien `À-ÿ` (pas de `?` ni de caractères altérés).
3. **Aucun secret dans ce fichier** (C5) : il ne contient ni mot de passe, ni chaîne de connexion.

## 2. Fichier `.sql` à copier (mode A)

```sql
-- GJ02 script v1.1 - ATHENA - 30/11/2026 - mode A (psql), lecture seule
-- Lancer par : \encoding UTF8 puis \i <chemin de ce fichier>
\set ON_ERROR_STOP on
\pset format csv
begin transaction read only;
set local statement_timeout = '30s';
set local lock_timeout = '5s';
\o C:/NILS/depot_cartes/GJ02_conseil_fiches_agregats.csv
-- GJ02_conseil_fiches_agregats_LECTURE_SEULE v1 - ATHENA - 30/11/2026
-- EOS Production, lecture seule (D-103 F5-2). Une seule instruction SELECT.
-- Sortie : agregats et codes seulement ; aucune colonne de texte libre.
with b as (
  select
    cf.*,
    case when cf.code is null then '(nul)'
         when cf.code::text ~ '^[A-Za-z]{1,8}-?[0-9]{1,4}[A-Za-z]?$' then cf.code::text
         else '(code_non_conforme)' end                                as g_code,
    case when cf.code::text ~ '^[A-Za-z]{1,8}-?[0-9]{1,4}[A-Za-z]?$'
         then substring(cf.code::text from '^([A-Za-z]{1,8})')
         else '(sans_prefixe)' end                                     as g_prefixe,
    case when cf.secteur is null then '(nul)'
         when cf.secteur::text ~ '^[A-Za-zÀ-ÿ0-9_ -]{1,40}$' then cf.secteur::text
         else '(secteur_non_conforme)' end                             as g_secteur,
    case when cf.statut is null then '(nul)'
         when cf.statut::text ~ '^[A-Za-zÀ-ÿ0-9_ -]{1,40}$' then cf.statut::text
         else '(statut_non_conforme)' end                              as g_statut
  from public.conseil_fiches cf
),
champs as (
  select b.g_secteur, b.g_statut, v.champ, v.non_nul, v.non_vide
  from b
  cross join lateral (values
    ('classification',    b.classification    is not null, coalesce(btrim(b.classification::text)    not in ('', '""', '[]', '{}', 'null'), false)),
    ('hypotheses',        b.hypotheses        is not null, coalesce(btrim(b.hypotheses::text)        not in ('', '""', '[]', '{}', 'null'), false)),
    ('question',          b.question          is not null, coalesce(btrim(b.question::text)          not in ('', '""', '[]', '{}', 'null'), false)),
    ('reponses',          b.reponses          is not null, coalesce(btrim(b.reponses::text)          not in ('', '""', '[]', '{}', 'null'), false)),
    ('leviers',           b.leviers           is not null, coalesce(btrim(b.leviers::text)           not in ('', '""', '[]', '{}', 'null'), false)),
    ('levier_decrit',     b.levier_decrit     is not null, coalesce(btrim(b.levier_decrit::text)     not in ('', '""', '[]', '{}', 'null'), false)),
    ('pistes',            b.pistes            is not null, coalesce(btrim(b.pistes::text)            not in ('', '""', '[]', '{}', 'null'), false)),
    ('variantes',         b.variantes         is not null, coalesce(btrim(b.variantes::text)         not in ('', '""', '[]', '{}', 'null'), false)),
    ('a_ne_pas_conclure', b.a_ne_pas_conclure is not null, coalesce(btrim(b.a_ne_pas_conclure::text) not in ('', '""', '[]', '{}', 'null'), false)),
    ('preuve_requise',    b.preuve_requise    is not null, coalesce(btrim(b.preuve_requise::text)    not in ('', '""', '[]', '{}', 'null'), false)),
    ('action_possible',   b.action_possible   is not null, coalesce(btrim(b.action_possible::text)   not in ('', '""', '[]', '{}', 'null'), false)),
    ('fiches_ref',        b.fiches_ref        is not null, coalesce(btrim(b.fiches_ref::text)        not in ('', '""', '[]', '{}', 'null'), false)),
    ('lexique_ids',       b.lexique_ids       is not null, coalesce(btrim(b.lexique_ids::text)       not in ('', '""', '[]', '{}', 'null'), false)),
    ('version',           b.version           is not null, coalesce(btrim(b.version::text)           not in ('', '""', '[]', '{}', 'null'), false))
  ) as v(champ, non_nul, non_vide)
),
secondaires as (
  select b.g_secteur, v.champ,
         case when v.val is null then '(nul)'
              when v.val ~ '^[A-Za-zÀ-ÿ0-9_ -]{1,40}$' then v.val
              else '(valeur_non_conforme)' end as valeur
  from b
  cross join lateral (values
    ('reponses_statut',  b.reponses_statut::text),
    ('pistes_statut',    b.pistes_statut::text),
    ('variantes_statut', b.variantes_statut::text)
  ) as v(champ, val)
),
leviers as (
  select b.g_secteur, (m.t)[1] as levier
  from b
  cross join lateral regexp_matches(coalesce(b.leviers::text, ''), '\m(L[0-9]{2,3})\M', 'g') as m(t)
),
refs as (
  select b.g_secteur, (m.t)[1] as ref_code
  from b
  cross join lateral regexp_matches(coalesce(b.fiches_ref::text, ''), '\m([A-Z]{2,4}-?[0-9]{2,3})\M', 'g') as m(t)
)
select 'B0_total'::text as bloc, ''::text as secteur, ''::text as statut, ''::text as prefixe,
       ''::text as code, 'nb_fiches'::text as indicateur, count(*)::bigint as valeur
from b
union all
select 'B0_total', '', '', '', '', 'nb_codes_distincts', count(distinct b.code::text) from b
union all
select 'B0_total', '', '', '', '', 'nb_codes_non_conformes', count(*) filter (where b.g_code = '(code_non_conforme)') from b
union all
select 'B1_secteur_statut', b.g_secteur, b.g_statut, '', '', 'nb_fiches', count(*)
from b group by b.g_secteur, b.g_statut
union all
select 'B2_prefixe', b.g_secteur, '', b.g_prefixe, '', 'nb_fiches', count(*)
from b group by b.g_secteur, b.g_prefixe
union all
select 'B3_code', b.g_secteur, b.g_statut, b.g_prefixe, b.g_code, 'nb_lignes', count(*)
from b group by b.g_secteur, b.g_statut, b.g_prefixe, b.g_code
union all
select 'B4_statut_secondaire', s.g_secteur, s.valeur, '', '', s.champ, count(*)
from secondaires s group by s.g_secteur, s.valeur, s.champ
union all
select 'B5_champ', c.g_secteur, c.g_statut, '', '', c.champ || ':non_nul', count(*) filter (where c.non_nul)
from champs c group by c.g_secteur, c.g_statut, c.champ
union all
select 'B5_champ', c.g_secteur, c.g_statut, '', '', c.champ || ':non_vide', count(*) filter (where c.non_vide)
from champs c group by c.g_secteur, c.g_statut, c.champ
union all
select 'B6_levier', l.g_secteur, '', '', l.levier, 'nb_mentions', count(*)
from leviers l group by l.g_secteur, l.levier
union all
select 'B7_fiche_ref', r.g_secteur, '', '', r.ref_code, 'nb_mentions', count(*)
from refs r group by r.g_secteur, r.ref_code
order by 1, 2, 3, 4, 5, 6;
\o
rollback;
```

La requête proprement dite (de `-- GJ02_conseil_fiches_agregats_LECTURE_SEULE v1` à `order by 1, 2, 3, 4, 5, 6;`) est celle de la v1, à la seule ligne C1 près. Ses commentaires internes sont laissés tels quels ; la version 1.1 est portée par la première ligne du fichier.

## 3. Exécution — mode A (par défaut), psql

Prérequis [H] : psql 12 ou plus (format `csv`). Vérifier par `psql --version`.

1. **Connexion** (C5). Lancer psql **sans mot de passe dans la commande** ; psql le demande à l'invite. Ne pas mettre le mot de passe dans une URI, dans un fichier sous `C:\NILS\`, ni dans un fichier `pgpass` sous `C:\NILS\`. Si une variable d'environnement est utilisée malgré tout, elle est limitée à la session et effacée ensuite (`Remove-Item Env:PGPASSWORD`). Ne jamais copier ces éléments dans un message à un agent.
2. À l'invite psql, taper :
   ```
   \encoding UTF8
   \i C:/NILS/depot_cartes/GJ02_requete_v1_1.sql
   ```
   (Adapter le chemin si Kris a choisi un autre emplacement au §1.)
3. Sortie console attendue : `BEGIN`, `SET`, `SET`, puis `ROLLBACK`. Les données vont seulement dans le CSV.
4. Quitter : `\q`.

**En cas d'erreur** (le script s'arrête grâce à `ON_ERROR_STOP`) :
- taper `\o`, puis `rollback;`, puis `\q` ;
- supprimer le fichier partiel : `Remove-Item C:\NILS\depot_cartes\GJ02_conseil_fiches_agregats.csv` ;
- **ne pas corriger la requête à la main** ;
- appliquer C4 (§5, contrôle 8) avant toute transmission à ZEUS. ATHÉNA publie alors une v1.2.

## 4. Exécution — mode B (éditeur SQL Supabase), seulement sous C2

Le mode B n'est admis que si **les trois** conditions sont tenues. Sinon : mode A.

- **(a) Contrôle du type d'objet.** Exécuter **seule**, d'abord :
  `select c.relkind from pg_class c where c.oid = 'public.conseil_fiches'::regclass;`
  Poursuivre seulement si le résultat est `r` ou `p`. Toute autre valeur : **arrêt**, signaler la valeur de `relkind` à ZEUS.
- **(b) Limite de lignes.** Régler la limite d'affichage de l'éditeur sur « sans limite » [H : l'éditeur propose une telle limite]. Après l'export, la **dernière ligne** du fichier relève du dernier bloc attendu : `B7_fiche_ref`, ou `B6_levier` s'il n'y a aucune référence. Sinon : pas de dépôt.
- **(c) Pas d'assistant IA.** L'assistant IA de l'éditeur n'est pas utilisé (ni pour écrire, ni pour expliquer, ni pour corriger).

Puis : coller **la seule requête** (de `-- GJ02_conseil_fiches_agregats_LECTURE_SEULE v1` à `order by 1, 2, 3, 4, 5, 6;`, sans les lignes `\…`, `begin`, `set`, `rollback`), l'exécuter, exporter en CSV, enregistrer sous `C:\NILS\depot_cartes\GJ02_conseil_fiches_agregats.csv`.

Rappel : en mode B, la lecture seule tient à la construction de la requête, pas au moteur (SEC-NE-23 §1).

## 5. Contrôles de Kris avant dépôt (dans cet ordre)

Format attendu : CSV UTF-8, séparateur virgule, en-tête exactement `bloc,secteur,statut,prefixe,code,indicateur,valeur`, 7 colonnes. Taille attendue : moins de 1 500 lignes [H].

Les commandes PowerShell ci-dessous sont des **aides** ; elles affichent le résultat dans la console de Kris seulement. Préalable : `$f = 'C:\NILS\depot_cartes\GJ02_conseil_fiches_agregats.csv'`.

1. **Requête.** Le texte exécuté est celui du §2 (mode A) ou la seule requête du §2 (mode B), sans modification. En particulier : la ligne C1 lit `case when cf.code::text ~ '^[A-Za-z]{1,8}-?[0-9]{1,4}[A-Za-z]?$'` et, en mode A, la ligne `set local lock_timeout = '5s';` est présente.
2. **En-tête et forme.** En-tête exact ; chaque ligne a 7 champs ; `bloc` ne prend que les valeurs `B0_total` à `B7_fiche_ref`.
   - `Get-Content -Path $f -Encoding UTF8 -TotalCount 1`
   - `Get-Content -Path $f -Encoding UTF8 | Where-Object { ($_ -split ',').Count -ne 7 }` : 0 ligne attendue.
   - `Import-Csv -Path $f -Encoding UTF8 | Group-Object bloc | Select-Object Name, Count`
3. **Aucun texte.** Contrôle à l'éditeur de texte, pas au tableur. Aucune cellule ne dépasse 40 caractères, sauf `indicateur` de B5 (nom de champ plus `:non_nul` ou `:non_vide`). Aucune phrase, aucun nom de personne, aucune adresse, aucun identifiant de compte, aucun secret.
   - `Get-Content -Path $f -Encoding UTF8 | Where-Object { $_ -split ',' | Where-Object { $_.Length -gt 40 } }` : 0 ligne attendue.
4. **C3 — Valeurs distinctes.** Lire la liste des valeurs **distinctes** de `secteur` (bloc B1) et de `statut` (blocs B1 et B4). Chacune doit être un **mot-clé d'énumération** (par exemple `putting`, `valide`) : pas un nom, pas une phrase, pas une consigne.
   - `Import-Csv -Path $f -Encoding UTF8 | Where-Object { $_.bloc -eq 'B1_secteur_statut' } | Select-Object -ExpandProperty secteur | Sort-Object -Unique`
   - `Import-Csv -Path $f -Encoding UTF8 | Where-Object { $_.bloc -in 'B1_secteur_statut','B4_statut_secondaire' } | Select-Object -ExpandProperty statut | Sort-Object -Unique`
   - Puis exécuter :
     `Select-String -Path C:\NILS\depot_cartes\GJ02_conseil_fiches_agregats.csv -Pattern '@|://|www\.|http'`
     Résultat attendu : **0 ligne**.
   - **En cas de doute sur une seule valeur : pas de dépôt.** Supprimer le fichier (`Remove-Item $f`) et signaler à ZEUS « valeur suspecte, bloc X » **sans reproduire la valeur**. ATHÉNA resserre alors la garde.
5. **Marqueurs.** Noter le nombre de lignes contenant `_non_conforme`. Ce n'est pas un défaut : la garde a masqué une valeur. Ne pas chercher la valeur masquée.
   - `(Select-String -Path $f -Pattern '_non_conforme' -SimpleMatch).Count`
6. **Cohérence.** La somme de B1 égale le total B0 (`nb_fiches`). Comparer avec les valeurs déclarées : 193 fiches, dont 166 au statut valide [D, v1 K1]. Tout écart est **signalé, pas corrigé**.
   - `$c = Import-Csv -Path $f -Encoding UTF8`
   - `($c | Where-Object { $_.bloc -eq 'B0_total' -and $_.indicateur -eq 'nb_fiches' }).valeur`
   - `($c | Where-Object { $_.bloc -eq 'B1_secteur_statut' } | Measure-Object -Property valeur -Sum).Sum`
7. **C5 — Secret de connexion.** Aucun mot de passe ni chaîne de connexion à la production n'est écrit dans un fichier sous `C:\NILS\` (ni dans le `.sql`, ni dans le CSV), ni transmis à un agent.
8. **C4 — Messages d'erreur** (seulement si une erreur est survenue). Relire le message. Transmettre le code SQLSTATE et le message **seulement s'ils ne contiennent aucune valeur de données** ; sinon, transmettre **le seul code SQLSTATE**. (Pour afficher le SQLSTATE dans psql : `\set VERBOSITY verbose` avant `\i`, ou `\errverbose` juste après l'erreur.)
9. **R4 — Empreinte, en dernier.** Après les contrôles 2 à 7 (et C3), calculer :
   `Get-FileHash -Path $f -Algorithm SHA256`
   Le fichier n'est **plus modifié** ensuite (pas d'ouverture au tableur, pas d'enregistrement à l'éditeur).
10. **Dépôt.** Seulement `C:\NILS\depot_cartes\GJ02_conseil_fiches_agregats.csv`. Jamais dans le dépôt Git, ni dans `restreint`, ni sur G:.

## 6. Ce que Kris renvoie à ZEUS (sans aucune valeur de données)

- empreinte SHA-256 du CSV (contrôle 9) ;
- nombre de lignes du fichier, en-tête compris : `(Get-Content -Path $f -Encoding UTF8).Count` ;
- date et heure d'exécution, mode (A ou B) ;
- contrôles faits : 1 à 10, chacun « fait / conforme » ou « fait / écart » (écart décrit sans valeur, par exemple « cohérence B0/B1 : écart », « valeur suspecte, bloc B1 ») ;
- nombre de lignes `_non_conforme` (contrôle 5) ;
- en cas d'erreur : SQLSTATE (et message seulement s'il est sans valeur, C4) ; pas de CSV.

Ne pas renvoyer : le contenu du CSV, une valeur de `secteur`, `statut` ou `code`, une capture d'écran du résultat, un paramètre de connexion.

## 7. Points ouverts et réserves non intégrées

1. **Empreinte de référence du `.sql`** (R2, « comparer l'empreinte au texte publié ») : ATHÉNA n'exécute aucune commande et n'a pas calculé d'empreinte de référence. Elle dépend aussi des fins de ligne (CRLF du Bloc-notes). Le contrôle 1 reste donc une **relecture**. **Ouvert, ZEUS** : faire calculer une empreinte de référence sur un fichier normalisé, ou s'en tenir à la relecture.
2. **Emplacement du `.sql`** (§1.2) : proposé dans `C:\NILS\depot_cartes\`. **Ouvert, Kris.**
3. **R3** (exception B5 du contrôle 3 sans objet) : non intégrée ; le texte du contrôle 3 est repris de la v1. Sans effet sur la sûreté.
4. **R5** (lecture de `depot_cartes` par les agents : demande de permission ou réglage) : **choix de Kris**, non traité ici.
5. **R6** (code de forme `Mot12`) : couvert par le contrôle 3 ; pas de changement.

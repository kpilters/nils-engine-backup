# F5-ETUDE — Complément v1.2 : GJ-0.1b (LEG-0021, LEG-0031) et requête GJ-0.2

- **Missions** : GJ-0.1b et GJ-0.2 (F-5, D-103 F5-2). Mandant : ZEUS, GO 3. Auteur : ATHÉNA. **30/11/2026, version 1.2.** Statut : **proposé**. Complète `ETUDE_GRAND_JEU_v1.md` et `ETUDE_GRAND_JEU_v1_1.md`, qui ne sont pas modifiées.
- **Notation** : [V] vérifié par ATHÉNA ; [D] déclaré par la source ; [H] hypothèse ; [I] inconnu.
- **A3** : CONFORME (GJ-0.1, D-101). Étape 0 faite par ZEUS : aucun Skill inconnu.

---

## 1. GJ-0.1b : lignes LEG-0021 et LEG-0031

Source : `G:\Mon Drive\NILS LEGACY\08_REFERENTIEL_ACQUIS\LEGACY_REGISTRE_PATRIMOINE_FONCTIONNEL_v1.csv`, l. 22 et l. 32. Ces lignes sont aussi reprises dans le `.md` du même nom, l. 29 et l. 39. Lecture par Grep sur les deux identifiants seulement. L'en-tête du CSV n'a pas été lu : les intitulés de champ ci-dessous sont **déduits** [H].

| Champ [H] | LEG-0021 | LEG-0031 |
|---|---|---|
| Capacité | Injection du graphe de connaissances | Lexique de recherche en base |
| Promesse | « Le conseil s'appuie sur des repères validés » | « Enrichissement du lexique » |
| Source | Conseil de jeu v0.23.6 | Agent v1.9.79 |
| Preuve | [Code] Préparer/Injecter le graphe ; [Trace] RPC `kg_*` | [Code] Lexique (EOS) |
| Objets | `kg_consulter`, `kg_graphe_actif` | `lexique_recherche` |
| Portée | pilote putting | — |
| Criticité | P1 | P2 |
| Cible indicative | GRAPHE / CORE | GRAPHE |
| Limite | « Secteurs hors putting » | « Aucune » |

**Apport à l'étude**
1. **LEG-0021 confirme S3 par une seconde source indépendante.** L'injection du graphe dans le Conseil n'est qu'un « pilote putting » : sa limite déclarée est précisément « secteurs hors putting ». Cela rejoint RGI l. 53 (v1.1 §0.1). Pour le grand jeu, le Conseil de jeu ne disposait donc **que des fiches**. S3 reprend bien ce que la production faisait, sans perte de capacité graphe.
2. **Nom nouveau : `kg_graphe_actif`.** Il ne figurait pas dans l'inventaire K3 de la v1 (`kg_consulter`, `kg_classer_exercices`, `kg_niveau`, `kg_apparier_score_joueur`). Son rôle n'est pas décrit [I]. Le nom évoque un graphe « actif » par secteur ou par version [H]. **À vérifier dans GJ-0.3** si la convergence S1 (secteur grand jeu du graphe) est envisagée.
3. **LEG-0031 désigne une ressource à considérer pour GJ-0.3, sans l'imposer.** `lexique_recherche` est une recherche de lexique en base EOS, utilisée par l'Agent. `conseil_fiches` porte une colonne `lexique_ids` (v1 K1). Le lexique pourrait relier le vocabulaire du joueur (slice, hook, gratte…) aux fiches [H]. Criticité P2, aucune limite déclarée. **Hors premier lot.** Sa présence en EOS Recette est [I]. La colonne `lexique_ids` est comptée par la requête GJ-0.2 (§2, B5), ce qui mesurera son usage.
4. Les cibles « GRAPHE / CORE » et « GRAPHE » sont des **hypothèses du registre**, qui ne décide « ni suppression, ni migration ». Elles n'engagent pas NILS ENGINE.

**Écart de lecture (à signaler)** : le Grep qui cherchait les sources SQL de l'option A a aussi affiché trois autres lignes du `.md` du registre : la règle (l. 3), la couverture (l. 5) et LEG-0027 (l. 35). Elles **ne sont pas exploitées** ici. Aucune donnée personnelle ni aucun secret n'y figure.

Le point ouvert v1.1 §5.3 (autoriser GJ-0.1b) est **soldé**.

---

## 2. GJ-0.2 : requête pour Kris (EOS Production, lecture seule)

### 2.1 Cadre
- **Autorisation** : D-103, F5-2 (« relevé GJ-0.2 en lecture seule, oui »).
- **Exécutant** : Kris seul. Aucun agent ne se connecte.
- **Relecture SECURITY avant exécution** : prévue par la v1.1 (§4, GJ-0.2). **Ouvert, ZEUS** : la maintenir ou non.
- **Garanties de construction** :
  - une seule instruction `SELECT`, sans écriture ni appel de fonction utilisateur ;
  - seules les valeurs de `code`, `secteur` et des statuts sortent, **après une garde de forme** : toute valeur hors forme est remplacée par un marqueur `(…_non_conforme)` ;
  - les codes de levier (`Lnn`) et de fiche de référence sont extraits par motif de code ;
  - **aucun texte libre n'est restitué** : pas de `hypotheses`, `question`, `reponses`, `dit`, etc., seulement leur présence comptée.
- **Types des colonnes** : [I]. Le relevé ENG-04 ne donne que les noms. La requête est donc écrite **indépendante des types** (conversions `::text`).
- **Taille attendue** : moins de 1 500 lignes [H : 193 fiches déclarées].

### 2.2 Requête (à copier telle quelle)

```sql
-- GJ02_conseil_fiches_agregats_LECTURE_SEULE v1 - ATHENA - 30/11/2026
-- EOS Production, lecture seule (D-103 F5-2). Une seule instruction SELECT.
-- Sortie : agregats et codes seulement ; aucune colonne de texte libre.
with b as (
  select
    cf.*,
    case when cf.code is null then '(nul)'
         when cf.code::text ~ '^[A-Za-z]{1,8}-?[0-9]{1,4}[A-Za-z]?$' then cf.code::text
         else '(code_non_conforme)' end                                as g_code,
    case when cf.code::text ~ '^[A-Za-z]{1,8}-?[0-9]'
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
```

**Contenu des blocs**

| Bloc | Contenu |
|---|---|
| B0 | Total de fiches, nombre de codes distincts, nombre de codes non conformes |
| B1 | Fiches par secteur et par statut de validation |
| B2 | Préfixes de code par secteur. Ce bloc donne le préfixe du secteur « départ », encore [I] |
| B3 | Liste des codes par secteur et statut. `nb_lignes` > 1 signale un doublon |
| B4 | Répartition de `reponses_statut`, `pistes_statut` et `variantes_statut` par secteur |
| B5 | Présence des champs de diagnostic, par secteur et statut : non nul, puis non vide (`''`, `[]`, `{}`, `null` comptent comme vides) |
| B6 | Codes de levier `Lnn` cités, par secteur |
| B7 | Codes de fiche de référence cités dans `fiches_ref`, par secteur (ST/TM, entre autres) |

### 2.3 Exécution et format de sortie

- **Fichier** : `C:\NILS\depot_cartes\GJ02_conseil_fiches_agregats.csv`. Le dossier est à créer s'il n'existe pas. Il est **hors** de `C:\NILS\restreint\`.
- **Format** : CSV en UTF-8, séparateur virgule, une ligne d'en-tête exactement `bloc,secteur,statut,prefixe,code,indicateur,valeur`, 7 colonnes.
- **Mode A (recommandé), psql** :
  ```
  \set ON_ERROR_STOP on
  \pset format csv
  begin transaction read only;
  set local statement_timeout = '30s';
  \o C:/NILS/depot_cartes/GJ02_conseil_fiches_agregats.csv
  -- coller ici la requête du §2.2, terminée par « ; »
  \o
  rollback;
  ```
- **Mode B, éditeur SQL de Supabase** : coller **la seule requête** du §2.2, l'exécuter, puis utiliser l'export CSV de l'éditeur et renommer le fichier comme ci-dessus. La requête est en lecture seule par construction, même sous un rôle qui a des droits d'écriture.
- **En cas d'erreur** (colonne absente, type inattendu) : **arrêt**. Ne pas corriger la requête à la main. Transmettre le seul message d'erreur à ZEUS ; ATHÉNA publie une v1.1 de la requête.

### 2.4 Contrôles de Kris avant dépôt

1. **Requête** : le texte exécuté est celui du §2.2, sans modification.
2. **En-tête et forme** : l'en-tête est exact ; chaque ligne a 7 champs ; la colonne `bloc` ne prend que les valeurs `B0_total` à `B7_fiche_ref`.
3. **Aucun texte** : contrôle à l'éditeur de texte, pas au tableur, qui pourrait reformater des codes. Aucune cellule ne dépasse 40 caractères, sauf `indicateur` de B5 (nom de champ plus `:non_nul` ou `:non_vide`). Aucune phrase, aucun nom de personne, aucune adresse, aucun identifiant de compte, aucun secret.
4. **Marqueurs** : noter le nombre de lignes contenant `_non_conforme`. Elles ne sont pas un défaut ; elles prouvent que la garde a masqué une valeur. Ne pas chercher la valeur masquée.
5. **Cohérence** : la somme de B1 égale le total B0. Comparer avec les valeurs déclarées, 193 fiches dont 166 au statut valide [D v1 K1]. Tout écart est **signalé, pas corrigé**.
6. **Empreinte** : calculer le SHA-256 du fichier (`Get-FileHash -Algorithm SHA256`) et le transmettre à ZEUS avec la date et l'heure d'exécution, le mode (A ou B) et le nombre de lignes.
7. **Dépôt** : seulement dans `C:\NILS\depot_cartes\`. Jamais dans le dépôt Git ni dans `restreint`. Aucune copie sur G:.

### 2.5 Ce que la sortie permettra (GJ-0.2b, GJ-0.3, GJ-0.4)
- La liste fermée des préfixes et le préfixe « départ » pour le format de code (v1.1 §2.1).
- La couverture réelle du grand jeu (`FER-*` et départ) par statut, pour dimensionner le pilote GJ-0.4.
- Les fiches utilisables par R-8 (avec `question` et `reponses` non vides) ; les autres seront signalées `partiel` (v1.1 §2.5, cas 5).
- La comparaison des codes `PUT-xx` et `PJ-xx` du conducteur avec B3 (GJ-0.2b), sans contenu.

## 3. Points ouverts
1. Relecture SECURITY de la requête avant exécution (§2.1). **Ouvert, ZEUS.**
2. Les points v1.1 §5.1 (enveloppe) et §5.2 (questions discriminantes, tranché par D-103 F5-6 : cible de deux, pas plafond) sont inchangés ici.

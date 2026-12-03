# generer_GR_A.ps1 : generateur deterministe des scripts du lot A du graphe EOS (GR-03 bis puis ter, D-230, D-235).
# Local : aucun acces a une base ni au reseau. Lit les cinq JSON valides, six fichiers de fonctions et GR_A_etat_L1.json.
# Ne lit aucune migration. Ne calcule aucune empreinte : les md5 attendus sont ceux de GR-02 paragraphe 4.5
# (donnees) et la ligne 1 de chaque fichier de fonction (valeur declaree, recopiee telle quelle).
# Fichier en ASCII ; sorties en UTF-8 sans BOM, fins de ligne LF.
param(
    [string]$Depot = 'C:\NILS\depot_cartes\graphrag',
    [string]$Etat = '',
    [string]$Sortie = ''
)
$ErrorActionPreference = 'Stop'
if (-not $Etat) { $Etat = Join-Path $PSScriptRoot 'GR_A_etat_L1.json' }
if (-not $Sortie) { $Sortie = $PSScriptRoot }
$utf8 = New-Object System.Text.UTF8Encoding($false, $true)

function Read-Texte([string]$chemin) {
    $t = [System.IO.File]::ReadAllText($chemin, $utf8)
    if ($t.Length -gt 0 -and $t[0] -eq [char]0xFEFF) { $t = $t.Substring(1) }
    return $t
}
function Format-Lit([string]$s) { return "'" + $s.Replace("'", "''") + "'" }
function Format-Tableau($liste) {
    $l = @($liste | Where-Object { $null -ne $_ })
    if ($l.Count -eq 0) { return "array[]::text[]" }
    return "array[" + (($l | ForEach-Object { Format-Lit ([string]$_) }) -join ', ') + "]::text[]"
}
function Expand-Modele([string]$modele, [hashtable]$valeurs) {
    $r = $modele
    foreach ($k in ($valeurs.Keys | Sort-Object)) { $r = $r.Replace('{{' + $k + '}}', [string]$valeurs[$k]) }
    return $r
}

# ---------------------------------------------------------------- parametres L-1
$p = (Read-Texte $Etat) | ConvertFrom-Json
$l1 = [bool]$p.l1_integree
$roleC8 = [string]$p.role_c8
$schemaVector = [string]$p.schema_vector
if ($l1 -and -not $p.source_l1) { throw 'l1_integree=true exige source_l1.' }
$c8Etabli = [bool]$roleC8
if ($roleC8) {
    if (-not $p.source_role_c8) { throw 'role_c8 exige source_role_c8 (etablissement de B-b).' }
    if ($roleC8 -cnotmatch '^[a-z_][a-z0-9_]*$') { throw 'role_c8 : forme refusee.' }
    if (@('postgres','service_role','anon','authenticated','supabase_admin','nils_poseidon_lecture','nils_poseidon_ecriture') -contains $roleC8) { throw 'role_c8 : role interdit.' }
} else { $roleC8 = 'gr_a_role_c8_non_etabli' }
if ($schemaVector -cnotmatch '^[a-z_][a-z0-9_]*$') { throw 'schema_vector : forme refusee.' }
$lecture = 'nils_poseidon_lecture'

# ---------------------------------------------------------------- sources de donnees
$sources = [ordered]@{ ontologie = 'kg_ontologie'; noeuds = 'kg_noeud'; exercices = 'kg_exercice'; liens = 'kg_lien'; reglages = 'kg_nils_reglages' }
$json = @{}
foreach ($k in $sources.Keys) {
    $t = (Read-Texte (Join-Path $Depot ('graphes_valides_eos\' + $sources[$k] + '.json'))).Replace("`r`n", "`n").Trim()
    if ($t.Contains('$nils_kg$')) { throw "Delimiteur present dans la source $k." }
    $json[$k] = $t
}
$objets = @{}
foreach ($k in $sources.Keys) { $o = ConvertFrom-Json $json[$k]; $objets[$k] = @($o) }
function Assert-Compte([string]$nom, [int]$obtenu, [int]$attendu) { if ($obtenu -ne $attendu) { throw "Compte $nom : $obtenu au lieu de $attendu." } }
Assert-Compte 'noeuds' $objets.noeuds.Count 224
Assert-Compte 'noeuds valides' @($objets.noeuds | Where-Object { $_.statut -ceq 'valide' }).Count 224
Assert-Compte 'liens' $objets.liens.Count 707
Assert-Compte 'liens valides' @($objets.liens | Where-Object { $_.statut -ceq 'valide' }).Count 704
Assert-Compte 'liens retires' @($objets.liens | Where-Object { $_.statut -ceq 'retire' }).Count 3
Assert-Compte 'exercices' $objets.exercices.Count 83
Assert-Compte 'ontologie' $objets.ontologie.Count 1
Assert-Compte 'reglages' $objets.reglages.Count 3
$cles = @($objets.reglages | ForEach-Object { $_.cle })
foreach ($c in $cles) { if (@('graphe_apprentissage','graphe_secteurs_actifs','graphe_dialogue') -cnotcontains $c) { throw "Cle de reglage inattendue : $c" } }
$secteurs = @($objets.noeuds | ForEach-Object { $_.secteur } | Where-Object { $_ } | Sort-Object -Unique)
if (($secteurs -join ',') -cne 'petit_jeu,putting') { throw 'Secteurs inattendus dans kg_noeud.' }
$maxLien = ($objets.liens | Measure-Object -Property id -Maximum).Maximum
Assert-Compte 'identifiant de lien maximal' $maxLien 711

# md5 des donnees : GR-02 paragraphe 4.5, recopies.
$md5Noeuds = 'f09a4723edd1ec30a8452d1d43a9e245'
$md5Liens = '05ae0ed9e58a8fc9351898dcf2597558'
$md5Exercices = '34432b3ccd9aff6030138cb532fcafe6'

# ---------------------------------------------------------------- fonctions (texte exact)
$defsFonctions = @(
    @{ nom='kg_niveau'; sig='public.kg_niveau(text, text, numeric)'; lang='sql'; vol='s'; service=$true },
    @{ nom='kg_classer_exercices'; sig='public.kg_classer_exercices(text, text, text, numeric, text[])'; lang='sql'; vol='s'; service=$true },
    @{ nom='kg_consulter'; sig='public.kg_consulter(text, text, text[], text[], text, text, numeric, text[])'; lang='plpgsql'; vol='s'; service=$true },
    @{ nom='kg_marquer_doublon'; sig='public.kg_marquer_doublon()'; lang='plpgsql'; vol='v'; service=$false },
    @{ nom='kg_controle_plafond'; sig='public.kg_controle_plafond()'; lang='plpgsql'; vol='v'; service=$false },
    @{ nom='kg_journaliser'; sig='public.kg_journaliser()'; lang='plpgsql'; vol='v'; service=$false }
)
foreach ($f in $defsFonctions) {
    $t = Read-Texte (Join-Path $Depot ('sql_deployes_eos\fonctions\' + $f.nom + '.sql'))
    if ($t.Contains("`r")) { throw "Fin de ligne CR dans $($f.nom) : le texte exact ne serait pas conserve." }
    $nl = $t.IndexOf("`n")
    $m = [regex]::Match($t.Substring(0, $nl), 'md5\(def\)=([0-9a-f]{32})\s*$')
    if (-not $m.Success) { throw "md5 declare absent : $($f.nom)." }
    $f.md5 = $m.Groups[1].Value
    $f.texte = $t.Substring($nl + 1).TrimEnd("`n") + "`n"
    $debut = $f.texte.IndexOf('AS $function$') + 'AS $function$'.Length
    $fin = $f.texte.LastIndexOf('$function$')
    if ($debut -lt 20 -or $fin -le $debut) { throw "Corps introuvable : $($f.nom)." }
    $f.src = $f.texte.Substring($debut, $fin - $debut)
    if ($f.texte -match '(?i)security\s+definer') { throw "SECURITY DEFINER dans $($f.nom)." }
    if ($f.src.Contains('$nils_src$')) { throw 'Delimiteur present dans un corps.' }
    # E-6 : ni le role du connecteur ni le role de lecture n'ont USAGE sur le schema de vector ; non accorde par le lot.
    if ($f.service -and $f.texte -match ('(?i)embedding|<=>|<->|<#>|\bvector\b|\b' + $schemaVector + '\.')) { throw "Fonction de service dependante de vector : $($f.nom)." }
}

# ---------------------------------------------------------------- structure cible
$colNoeud = @(
    @('id','text',1,'text'), @('type','text',1,'text'), @('secteur','text',0,'text'), @('libelle','text',1,'text'),
    @('description','text',0,'text'), @('attributs','jsonb',1,"jsonb not null default '{}'::jsonb"),
    @('statut','text',1,"text not null default 'propose'"), @('version','int4',1,'integer not null default 1'),
    @('ontologie_version','int4',1,'integer not null default 1'), @('propose_par','text',1,'text not null'),
    @('origine','jsonb',0,'jsonb'), @('valide_par','text',0,'text'), @('valide_le','timestamptz',0,'timestamptz'),
    @('doublon_de','text',0,'text'), @('similarite_doublon','numeric',0,'numeric'),
    @('embedding','vector(1536)',0,($schemaVector + '.vector(1536)')),
    @('cree_le','timestamptz',1,'timestamptz not null default now()'), @('maj_le','timestamptz',1,'timestamptz not null default now()')
)
$colOnto = @(
    @('version','int4',1,'integer'), @('types_noeud','_text',1,'text[]'), @('types_lien','_text',1,'text[]'),
    @('plafonds','jsonb',1,'jsonb'), @('note','text',0,'text'), @('decide_par','text',1,'text'),
    @('decide_le','timestamptz',1,'timestamptz default now()')
)
$ctrOnto = @( ,@('kg_ontologie_pkey','primary key (version)') )
$ctrNoeud = @(
    @('kg_noeud_pkey','primary key (id)'),
    @('kg_noeud_type_check',"check (type in ('symptome','cause','question','levier','famille','exercice'))"),
    @('kg_noeud_secteur_fkey','foreign key (secteur) references public.conseil_secteurs(secteur)'),
    @('kg_noeud_statut_check',"check (statut in ('propose','valide','retire'))"),
    @('kg_noeud_ontologie_version_fkey','foreign key (ontologie_version) references public.kg_ontologie(version)'),
    @('kg_noeud_doublon_de_fkey','foreign key (doublon_de) references public.kg_noeud(id)'),
    @('kg_noeud_check',"check (statut <> 'valide' or valide_par is not null)")
)
function Get-Manquantes($cible, $initial, [string]$table) {
    $noms = @{}
    foreach ($c in $initial) { $x = $c.Split(':'); $noms[$x[0]] = $x }
    foreach ($n in $noms.Keys) { if (@($cible | ForEach-Object { $_[0] }) -cnotcontains $n) { Write-Warning "$table : colonne initiale hors cible : $n" } }
    $m = @()
    foreach ($c in $cible) {
        if (-not $noms.ContainsKey($c[0])) { $m += ,$c; continue }
        if ($noms[$c[0]][1] -cne $c[1]) { throw "$table.$($c[0]) : type initial $($noms[$c[0]][1]) different de la cible $($c[1])." }
        if ([int]$noms[$c[0]][2] -ne $c[2]) { Write-Warning "$table.$($c[0]) : NOT NULL initial different de la cible (non modifie)." }
    }
    return ,$m
}
$addNoeud = Get-Manquantes $colNoeud @($p.kg_noeud.colonnes) 'kg_noeud'
$addOnto = Get-Manquantes $colOnto @($p.kg_ontologie.colonnes) 'kg_ontologie'
function Get-ContraintesAjoutees($cible, $initial) {
    $couvertes = @()
    foreach ($c in @($initial)) { if ($null -ne $c) { $couvertes += [string]$c.nom; if ($c.equivaut) { $couvertes += [string]$c.equivaut } } }
    $m = @()
    foreach ($c in $cible) { if ($couvertes -cnotcontains $c[0]) { $m += ,$c } }
    return ,$m
}
$addCtrOnto = Get-ContraintesAjoutees $ctrOnto $p.kg_ontologie.contraintes
$addCtrNoeud = Get-ContraintesAjoutees $ctrNoeud $p.kg_noeud.contraintes
$addIdxNoeud = @($p.kg_noeud.index) -cnotcontains 'kg_noeud_type_secteur'

$tablesNeuves = @('kg_lien','kg_exercice','kg_historique','kg_essai','kg_declaration','kg_poids_version','kg_poids','nils_reglages')
$tablesLot = @('kg_ontologie','kg_noeud') + $tablesNeuves
$tablesLuesC8 = @('kg_noeud','kg_lien','kg_exercice','kg_essai','kg_declaration','kg_poids_version','kg_poids','nils_reglages')
# SEC-GR-REVUE paragraphes 2 et 3 point 1 : aucune lecture du connecteur sur ces trois tables.
$tablesNonLuesC8 = @('kg_historique','kg_ontologie','conseil_secteurs')
$sequences = @('kg_lien_id_seq','kg_historique_id_seq','kg_essai_id_seq','kg_declaration_id_seq')
$declencheurs = @(
    @('kg_noeud_doublon','kg_noeud','before insert or update of embedding','kg_marquer_doublon'),
    @('kg_lien_plafond','kg_lien','before insert or update of statut','kg_controle_plafond'),
    @('kg_noeud_hist','kg_noeud','after insert or update or delete','kg_journaliser'),
    @('kg_lien_hist','kg_lien','after insert or update or delete','kg_journaliser'),
    @('kg_exercice_hist','kg_exercice','after insert or update or delete','kg_journaliser')
)

# ---------------------------------------------------------------- requetes de fidelite (partagees)
$qNoeuds = "select md5(string_agg(concat_ws(chr(31), id, type, coalesce(secteur,''), libelle, statut), chr(10) order by id collate `"C`")) from public.kg_noeud"
$qLiens = "select md5(string_agg(concat_ws(chr(31), id::text, source, type, coalesce(cible,''), coalesce(cible_type,''), coalesce(cible_ref,''), trim_scale(poids)::text, coalesce(condition->>'reponse',''), statut), chr(10) order by id)) from public.kg_lien"
$qExercices = "select md5(string_agg(concat_ws(chr(31), noeud_id, consigne, coalesce(dispositif,''), coalesce(materiel_texte,''), difficulte::text, coalesce(duree_min::text,''), coalesce(critere_reussite,''), coalesce(variante_facile,''), coalesce(variante_difficile,''), array_to_string(lieu,','), array_to_string(niveau,','), array_to_string(materiel,',')), chr(10) order by noeud_id collate `"C`")) from public.kg_exercice"
# Sante : requete de kg_v_sante (version 20261116184543) sans la branche inutilise_90j, qui lit kg_usage (lot C, non installe).
# La vue elle-meme n'est pas creee.
$qSante = @'
select count(*) from (
 select n.id from public.kg_noeud n where n.statut = 'valide' and (
     (n.type = 'symptome' and not exists (select 1 from public.kg_lien l where l.source = n.id and l.type = 'revele' and l.statut = 'valide'))
  or (n.type = 'cause' and not coalesce((n.attributs->>'hors_secteur')::boolean, false) and not exists (select 1 from public.kg_lien l where l.source = n.id and l.type = 'se_corrige_par' and l.statut = 'valide'))
  or (n.type = 'levier' and not exists (select 1 from public.kg_lien l where l.source = n.id and l.type = 's_entraine_par' and l.statut = 'valide'))
  or (n.type = 'exercice' and not exists (select 1 from public.kg_lien l where l.source = n.id and l.type = 'appuye_sur' and l.statut = 'valide') and not (n.attributs ? 'auteur' and n.valide_par is not null)))
 union all
 select n.id from public.kg_noeud n where n.statut = 'valide' and n.type not in ('symptome','famille','question')
   and not exists (select 1 from public.kg_lien l where l.cible = n.id and l.statut = 'valide')
 union all
 select q.id from public.kg_noeud q
  join (select source, condition->>'reponse' as rep, array_agg(cible order by cible) as causes from public.kg_lien where type = 'departage' and statut = 'valide' group by 1, 2) a on a.source = q.id
  join (select source, condition->>'reponse' as rep, array_agg(cible order by cible) as causes from public.kg_lien where type = 'departage' and statut = 'valide' group by 1, 2) b on b.source = q.id and a.rep < b.rep and a.causes = b.causes
 union all
 select n.id from public.kg_noeud n where n.statut = 'propose' and (n.doublon_de is not null or n.cree_le < now() - interval '14 days')
) s
'@.Replace("`r`n", "`n")

# ---------------------------------------------------------------- blocs SQL
$entete = @'
-- {{NOM}} : lot A du graphe EOS, EOS RECETTE seulement (GO GR-A, D-230). Genere par generer_GR_A.ps1 : ne pas modifier a la main.
-- Etat initial L-1 integre : {{L1TXT}}. Role du connecteur etabli (B-b) : {{C8TXT}}.
-- A executer par Kris (postgres) dans l'editeur SQL, en un seul passage, apres qualification.
begin isolation level repeatable read;
set local lock_timeout = '5s';
set local statement_timeout = '300s';
set local search_path = public;
set local standard_conforming_strings = on;

'@

$gardeEnv = @'
-- G0 : parametres L-1 integres
do $nils_g0$
begin
  if not {{L1BOOL}} then
    raise exception 'GR-A G0 : etat initial L-1 non integre (GR_A_etat_L1.json). Arret, rien n''a ete modifie.';
  end if;
end
$nils_g0$;

-- G0b : role du connecteur de C8 etabli (B-b)
do $nils_g0b$
begin
  if not {{C8BOOL}} then
    raise exception 'GR-A G0b : role du connecteur de C8 non etabli (B-b, role_c8 vide). Arret, rien n''a ete modifie.';
  end if;
end
$nils_g0b$;

-- G1 : recette, identite EOS (convention de ROLES_EOS_RECETTE.sql), executant, version, role du connecteur
do $nils_g1$
declare v_ok boolean; r record;
begin
  if pg_catalog.to_regclass('public.nils_environnement_recette') is null then
    raise exception 'GR-A G1 : marqueur de recette absent. Arret.';
  end if;
  execute 'select exists (select 1 from public.nils_environnement_recette)' into v_ok;
  if not v_ok then raise exception 'GR-A G1 : marqueur de recette vide ou illisible. Arret.'; end if;
  if pg_catalog.to_regclass('supervision.ia_tarifs') is null or pg_catalog.to_regclass('public.nils_lecture_contexte') is not null then
    raise exception 'GR-A G1 : ce projet n''a pas l''identite d''EOS. Arret.';
  end if;
  if current_user <> 'postgres' then raise exception 'GR-A G1 : execution attendue en tant que postgres.'; end if;
  if current_setting('server_version_num')::int < 130000 then raise exception 'GR-A G1 : version de PostgreSQL non prevue.'; end if;
  select rolsuper, rolbypassrls into r from pg_roles where rolname = '{{C8}}';
  if not found then raise exception 'GR-A G1 : role du connecteur absent.'; end if;
  if r.rolsuper or r.rolbypassrls or pg_has_role('{{C8}}', 'postgres', 'member')
     or (exists (select 1 from pg_roles where rolname = 'service_role') and pg_has_role('{{C8}}', 'service_role', 'member')) then
    raise exception 'GR-A G1 : role du connecteur trop puissant (B-b).';
  end if;
  if not exists (select 1 from pg_roles where rolname = '{{LECTURE}}') then raise exception 'GR-A G1 : role de lecture absent.'; end if;
  if pg_catalog.to_regclass('public.kg_reglage') is null or pg_catalog.to_regclass('public.nils_orch_etat') is null then
    raise exception 'GR-A G1 : table preexistante attendue absente.';
  end if;
end
$nils_g1$;

'@

function Format-Photo([string]$table) {
    $m = @'
select md5(
    coalesce((select string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text) from public.{{T}} t), '')
 || '#' || coalesce((select string_agg(a.attname || ':' || a.atttypid::text || ':' || a.attnotnull::text, ',' order by a.attnum) from pg_attribute a where a.attrelid = 'public.{{T}}'::regclass and a.attnum > 0 and not a.attisdropped), '')
 || '#' || (select coalesce(c.relacl::text, '') || c.relrowsecurity::text || c.relforcerowsecurity::text || c.relowner::text from pg_class c where c.oid = 'public.{{T}}'::regclass)
 || '#' || coalesce((select string_agg(p.polname || ':' || p.polcmd::text || ':' || p.polroles::text, ',' order by p.polname) from pg_policy p where p.polrelid = 'public.{{T}}'::regclass), '')
 || '#' || coalesce((select string_agg(g.tgname, ',' order by g.tgname) from pg_trigger g where g.tgrelid = 'public.{{T}}'::regclass and not g.tgisinternal), ''))
'@
    return $m.Replace('{{T}}', $table).Replace("`r`n", "`n")
}
function New-Photos([string]$temp) {
    $s = "-- Photographie interne des objets a laisser intacts (aucune valeur affichee ; isolation repeatable read)`n"
    $s += "create temp table $temp (cle text primary key, valeur text) on commit drop;`n"
    foreach ($t in @('kg_reglage','nils_orch_etat')) { $s += "insert into $temp values ('$t', (" + (Format-Photo $t) + "));`n" }
    return $s + "`n"
}
function New-ControleIntact([string]$temp, [string]$tag) {
    $s = "do `$$tag`$`nbegin`n"
    foreach ($t in @('kg_reglage','nils_orch_etat')) {
        $s += "  if (select valeur from $temp where cle = '$t') is distinct from (" + (Format-Photo $t) + ") then`n    raise exception 'GR-A : $t n''est plus intacte.';`n  end if;`n"
    }
    return $s + "end`n`$$tag`$;`n`n"
}

function New-GardeTable([string]$table, $etatTable) {
    $ctr = @($etatTable.contraintes | Where-Object { $null -ne $_ } | ForEach-Object { [string]$_.nom + '|' + [string]$_.definition })
    $m = @'
  -- {{T}} : etat releve en L-1
  select c.oid, c.relrowsecurity, c.relforcerowsecurity, pg_get_userbyid(c.relowner) as prop, c.relacl, c.relowner into r
    from pg_class c where c.oid = to_regclass('public.{{T}}') and c.relkind = 'r';
  if not found then raise exception 'GR-A etat : table {{T}} absente.'; end if;
  if r.prop <> {{PROP}} or r.relrowsecurity <> {{RLS}} or r.relforcerowsecurity then raise exception 'GR-A etat : {{T}}, proprietaire ou RLS inattendu.'; end if;
  select coalesce(array_agg(a.attname || ':' || t.typname || case when t.typname = 'vector' then '(' || a.atttypmod || ')' else '' end || ':' || a.attnotnull::int), '{}') into v
    from pg_attribute a join pg_type t on t.oid = a.atttypid where a.attrelid = r.oid and a.attnum > 0 and not a.attisdropped;
  if not (v @> {{COLS}} and v <@ {{COLS}}) then raise exception 'GR-A etat : {{T}}, colonnes differentes de L-1.'; end if;
  select coalesce(array_agg(k.conname || '|' || pg_get_constraintdef(k.oid)), '{}') into v from pg_constraint k where k.conrelid = r.oid and k.contype <> 'n';
  if not (v @> {{CTR}} and v <@ {{CTR}}) then raise exception 'GR-A etat : {{T}}, contraintes differentes de L-1.'; end if;
  select coalesce(array_agg(i.relname::text), '{}') into v from pg_index ix join pg_class i on i.oid = ix.indexrelid
    where ix.indrelid = r.oid and not exists (select 1 from pg_constraint k where k.conindid = ix.indexrelid and k.conrelid = r.oid);
  if not (v @> {{IDX}} and v <@ {{IDX}}) then raise exception 'GR-A etat : {{T}}, index differents de L-1.'; end if;
  select coalesce(array_agg(p.polname::text), '{}') into v from pg_policy p where p.polrelid = r.oid;
  if not (v @> {{POL}} and v <@ {{POL}}) then raise exception 'GR-A etat : {{T}}, politiques differentes de L-1.'; end if;
  select coalesce(array_agg(case when a.grantee = 0 then 'PUBLIC' else g.rolname::text end || ':' || a.privilege_type || case when a.is_grantable then '*' else '' end), '{}') into v
    from aclexplode(coalesce(r.relacl, acldefault('r', r.relowner))) a left join pg_roles g on g.oid = a.grantee
    where a.grantee = 0 or g.rolname in ('anon', 'authenticated', '{{LECTURE}}', '{{C8}}');
  if not (v @> {{ACL}} and v <@ {{ACL}}) then raise exception 'GR-A etat : {{T}}, droits differents de L-1.'; end if;
  if exists (select 1 from pg_attribute a where a.attrelid = r.oid and a.attacl is not null) then raise exception 'GR-A etat : {{T}}, droits de colonne non prevus.'; end if;
  if exists (select 1 from pg_trigger g where g.tgrelid = r.oid and not g.tgisinternal) then raise exception 'GR-A etat : {{T}}, declencheur non prevu.'; end if;
'@
    return Expand-Modele $m @{ T=$table; PROP=(Format-Lit ([string]$etatTable.proprietaire)); RLS=([string]([bool]$etatTable.rls)).ToLower();
        COLS=(Format-Tableau $etatTable.colonnes); CTR=(Format-Tableau $ctr); IDX=(Format-Tableau $etatTable.index);
        POL=(Format-Tableau $etatTable.politiques); ACL=(Format-Tableau $etatTable.droits); LECTURE=$lecture; C8=$roleC8 }
}
function New-GardeEtatInitial([string]$tag, [string]$titre) {
    $s = "-- $titre`ndo `$$tag`$`ndeclare r record; v text[]; v_n bigint; x text;`nbegin`n"
    $absents = @($tablesNeuves) + @($sequences) + @('kg_lien_source','kg_lien_cible','kg_lien_unique','kg_essai_membre','kg_declaration_membre','kg_poids_une_seule_active')
    $s += "  foreach x in array " + (Format-Tableau $absents) + " loop`n"
    $s += "    if to_regclass('public.' || x) is not null then raise exception 'GR-A etat : objet % deja present.', x; end if;`n  end loop;`n"
    $s += "  if exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'kg\_%') then raise exception 'GR-A etat : fonction kg_* deja presente.'; end if;`n"
    $s += New-GardeTable 'kg_ontologie' $p.kg_ontologie
    $s += "`n"
    $s += New-GardeTable 'kg_noeud' $p.kg_noeud
    $s += @'

  select count(*) into v_n from public.kg_noeud;
  if v_n <> 0 then raise exception 'GR-A etat : kg_noeud non vide.'; end if;
  select count(*) into v_n from public.kg_ontologie;
  if v_n <> 1 or not exists (select 1 from public.kg_ontologie where version = 1) then raise exception 'GR-A etat : contenu de kg_ontologie inattendu.'; end if;
  select coalesce(array_agg(a.attname || ':' || t.typname || ':' || a.attnotnull::int), '{}') into v
    from pg_attribute a join pg_type t on t.oid = a.atttypid where a.attrelid = to_regclass('public.conseil_secteurs') and a.attnum > 0 and not a.attisdropped;
  if not (v @> {{CS}} and v <@ {{CS}}) then raise exception 'GR-A etat : conseil_secteurs, colonnes differentes de L-1.'; end if;
  if not exists (select 1 from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
      where i.indrelid = to_regclass('public.conseil_secteurs') and i.indisunique and i.indnkeyatts = 1 and i.indpred is null and a.attname = 'secteur') then
    raise exception 'GR-A etat : conseil_secteurs.secteur sans unicite.';
  end if;
  if exists (select 1 from pg_attribute a where a.attrelid = to_regclass('public.conseil_secteurs') and a.attnum > 0 and not a.attisdropped
      and a.attname <> 'secteur' and a.attnotnull and not a.atthasdef and a.attidentity = '') then
    raise exception 'GR-A etat : conseil_secteurs porte une autre colonne obligatoire.';
  end if;
  if not exists (select 1 from pg_extension e where e.extname = 'vector' and e.extnamespace = to_regnamespace('{{SV}}')) then
    raise exception 'GR-A etat : extension vector absente du schema attendu (aucune extension n''est creee).';
  end if;
  -- E-1 : cles etrangeres posees par d'autres tables que kg_noeud sur les tables completees (catalogue seul)
  select coalesce(array_agg(k.relnamespace::regnamespace::text || '.' || k.relname || '|' || c.conname || '|' || f.relname || '|' || c.confdeltype::text || c.confupdtype::text), '{}') into v
    from pg_constraint c join pg_class k on k.oid = c.conrelid join pg_class f on f.oid = c.confrelid
    where c.contype = 'f' and c.confrelid in (to_regclass('public.kg_noeud'), to_regclass('public.kg_ontologie'), to_regclass('public.conseil_secteurs'))
      and c.conrelid <> to_regclass('public.kg_noeud');
  if not (v @> {{FKR}} and v <@ {{FKR}}) then raise exception 'GR-A etat : cles etrangeres referentes differentes de L-1.'; end if;
  if not exists (select 1 from pg_trigger g where g.tgrelid = to_regclass('public.objectif_cellule') and g.tgname = 'objectif_cellule_controle_t' and not g.tgisinternal) then
    raise exception 'GR-A etat : declencheur de controle d''objectif_cellule absent.';
  end if;
end
'@.Replace('{{CS}}', (Format-Tableau $p.conseil_secteurs.colonnes)).Replace('{{SV}}', $schemaVector).Replace('{{FKR}}', (Format-Tableau $p.cles_referentes))
    return $s + "`n`$$tag`$;`n`n"
}

# ---------------- installation
$b = New-Object System.Text.StringBuilder
function Add-Sql([string]$s) { [void]$b.Append($s.Replace("`r`n", "`n")) }
Add-Sql $gardeEnv.Replace('{{L1BOOL}}', ([string]$l1).ToLower()).Replace('{{C8BOOL}}', ([string]$c8Etabli).ToLower()).Replace('{{C8}}', $roleC8).Replace('{{LECTURE}}', $lecture)
Add-Sql (New-GardeEtatInitial 'nils_g2' 'G2 : etat initial exact (L-1), kg_noeud vide')
Add-Sql (New-Photos 'gr_a_avant')
Add-Sql "insert into gr_a_avant select 'conseil_secteurs', coalesce(string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text), '') from public.conseil_secteurs t;`n`n"

Add-Sql "-- 2. Tables : completer kg_ontologie et kg_noeud, creer les autres`n"
foreach ($c in $addOnto) { $t = $c[3]; Add-Sql "alter table public.kg_ontologie add column $($c[0]) $t;`n" }
foreach ($c in $addCtrOnto) { Add-Sql "alter table public.kg_ontologie add constraint $($c[0]) $($c[1]);`n" }
foreach ($c in $addNoeud) { Add-Sql "alter table public.kg_noeud add column $($c[0]) $($c[3]);`n" }
foreach ($c in $addCtrNoeud) { Add-Sql "alter table public.kg_noeud add constraint $($c[0]) $($c[1]);`n" }
if ($addIdxNoeud) { Add-Sql "create index kg_noeud_type_secteur on public.kg_noeud(type, secteur) where statut = 'valide';`n" }
Add-Sql @'
create table public.kg_lien (
 id           bigserial primary key,
 source       text not null references public.kg_noeud(id),
 type         text not null check (type in ('revele','departage','se_corrige_par','appartient_a','s_entraine_par','appuye_sur','exprime_par','voir_aussi')),
 cible        text references public.kg_noeud(id),
 cible_type   text check (cible_type in ('video_chunk','referentiel','claim','livre_golf','livre_psy','lexique','secteur')),
 cible_ref    text,
 poids        numeric not null default 1.0,
 condition    jsonb,
 statut       text not null default 'propose' check (statut in ('propose','valide','retire')),
 propose_par  text not null,
 origine      jsonb,
 valide_par   text,
 valide_le    timestamptz,
 cree_le      timestamptz not null default now(),
 check ((cible is not null) <> (cible_ref is not null)),
 check ((cible_ref is null) = (cible_type is null)),
 check (statut <> 'valide' or valide_par is not null)
);
create index kg_lien_source on public.kg_lien(source, type) where statut = 'valide';
create index kg_lien_cible on public.kg_lien(cible, type) where statut = 'valide';
create unique index kg_lien_unique on public.kg_lien(source, type, coalesce(cible, cible_type||':'||cible_ref), coalesce(condition->>'reponse',''));
create table public.kg_exercice (
 noeud_id           text primary key references public.kg_noeud(id),
 consigne           text not null,
 dispositif         text,
 materiel           text[] not null default '{}',
 materiel_texte     text,
 difficulte         smallint not null default 1 check (difficulte between 1 and 3),
 lieu               text[] not null default '{}',
 niveau             text[] not null default '{}',
 duree_min          int,
 critere_reussite   text,
 variante_facile    text,
 variante_difficile text,
 check (lieu <@ array['green','practice','maison','parcours']),
 constraint kg_exercice_materiel_check check (materiel <@ array['tees','club','miroir','metronome','plusieurs_balles','marqueur_face']),
 check (niveau <@ array['debutant','intermediaire','confirme']),
 check (array_length(regexp_split_to_array(trim(consigne), '\s+'), 1) <= 60)
);
create table public.kg_historique (
 id bigserial primary key, table_nom text not null, cle text not null, operation text not null,
 avant jsonb, apres jsonb, par text, le timestamptz not null default now()
);
create table public.kg_essai (
 id              bigserial primary key,
 membre_id       text not null,
 session_id      text,
 exercice_id     text not null references public.kg_noeud(id),
 cause_id        text references public.kg_noeud(id),
 variante        text not null default 'standard' check (variante in ('standard','facile','difficile')),
 offert_le       timestamptz not null default now(),
 accepte         boolean,
 realise_le      timestamptz,
 reussites       int check (reussites >= 0),
 essais          int check (essais > 0),
 critere_atteint boolean,
 ressenti        text check (ressenti in ('facile','adapte','difficile')),
 utile           boolean,
 rappel_fait_le  timestamptz,
 test            boolean not null default false,
 check (reussites is null or essais is null or reussites <= essais)
);
create index kg_essai_membre on public.kg_essai(membre_id, exercice_id, offert_le desc);
create table public.kg_declaration (
 id bigserial primary key, membre_id text not null, levier_id text not null references public.kg_noeud(id),
 niveau text not null check (niveau in ('debutant','intermediaire','confirme')),
 dit text, declare_le timestamptz not null default now(), test boolean not null default false
);
create index kg_declaration_membre on public.kg_declaration(membre_id, levier_id, declare_le desc);
create table public.kg_poids_version (
 version int primary key, methode text not null default 'gain_moyen', calcule_le timestamptz not null default now(),
 active boolean not null default false, active_par text, active_le timestamptz, desactive_le timestamptz,
 check (not active or active_par is not null)
);
create unique index kg_poids_une_seule_active on public.kg_poids_version ((true)) where active;
create table public.kg_poids (
 version int not null references public.kg_poids_version(version), lien_id bigint not null references public.kg_lien(id),
 poids numeric not null, n_joueurs int not null, gain_moyen numeric not null, primary key (version, lien_id)
);
create table public.nils_reglages (
 cle text primary key, valeur jsonb not null, note text, maj_le timestamptz not null default now()
);


'@
Add-Sql "-- 3. Droits fermes avant les donnees`n"
foreach ($t in $tablesLot) {
    Add-Sql "revoke all on table public.$t from public, anon, authenticated;`n"
    Add-Sql "alter table public.$t enable row level security;`n"
}
foreach ($s in $sequences) { Add-Sql "revoke all on sequence public.$s from public, anon, authenticated;`n" }

Add-Sql "`n-- 4. Donnees : sources JSON validees, statuts, auteurs et dates repris tels quels`n"
Add-Sql "create temp table gr_a_src (nom text primary key, doc jsonb not null) on commit drop;`n"
foreach ($k in $sources.Keys) { Add-Sql ("insert into gr_a_src values ('$k', `$nils_kg`$" + $json[$k] + "`$nils_kg`$::jsonb);`n") }
$sourceDe = "from jsonb_populate_recordset(null::public.{0}, (select doc from gr_a_src where nom = '{1}')) s"
$cn = 'id, type, secteur, libelle, description, attributs, statut, version, ontologie_version, propose_par, origine, valide_par, valide_le, doublon_de, similarite_doublon, cree_le, maj_le'
$ce = 'noeud_id, consigne, dispositif, materiel, materiel_texte, difficulte, lieu, niveau, duree_min, critere_reussite, variante_facile, variante_difficile'
$cl = 'id, source, type, cible, cible_type, cible_ref, poids, condition, statut, propose_par, origine, valide_par, valide_le, cree_le'
$co = 'version, types_noeud, types_lien, plafonds, note, decide_par, decide_le'
$setOnto = @($addOnto | ForEach-Object { "$($_[0]) = s.$($_[0])" })
if ($setOnto.Count -gt 0) { Add-Sql ("update public.kg_ontologie o set " + ($setOnto -join ', ') + " " + ($sourceDe -f 'kg_ontologie','ontologie') + " where o.version = s.version;`n") }
foreach ($c in $addOnto) {
    if ($c[2] -eq 1) { Add-Sql "alter table public.kg_ontologie alter column $($c[0]) set not null;`n" }
}
$sect = Format-Tableau $secteurs
Add-Sql @"
do `$nils_secteurs`$
declare v text[];
begin
  select coalesce(array_agg(s order by s), '{}') into v from unnest($sect) s where not exists (select 1 from public.conseil_secteurs c where c.secteur = s);
  insert into public.conseil_secteurs (secteur) select unnest(v);
  -- trace des seuls secteurs inseres, lue par le retrait
  execute format('comment on table public.kg_lien is %L', jsonb_build_object('lot', 'GR-A', 'secteurs_inseres', to_jsonb(v))::text);
end
`$nils_secteurs`$;

"@
Add-Sql ("insert into public.kg_noeud ($cn)`n select $cn " + ($sourceDe -f 'kg_noeud','noeuds') + ";`n")
Add-Sql ("insert into public.kg_exercice ($ce)`n select $ce " + ($sourceDe -f 'kg_exercice','exercices') + ";`n")
Add-Sql ("insert into public.kg_lien ($cl)`n select $cl " + ($sourceDe -f 'kg_lien','liens') + " order by s.id;`n")
Add-Sql "select setval('public.kg_lien_id_seq', (select max(id) from public.kg_lien), true);`n"
# D-243 : les sources ne portent que cle et valeur ; note est chargee a NULL (controle C1 et fidelite).
Add-Sql ("insert into public.nils_reglages (cle, valeur, note)`n select s.cle, s.valeur, null " + ($sourceDe -f 'nils_reglages','reglages') + ";`n")

Add-Sql "`n-- 5. Fonctions : texte exact des fichiers exportes ; droits fermes aussitot`n"
foreach ($f in $defsFonctions) {
    Add-Sql $f.texte
    Add-Sql "revoke all on function $($f.sig) from public, anon, authenticated;`n`n"
}
Add-Sql "-- Politiques et droits de lecture, aux deux roles nommes`n"
foreach ($t in $tablesLot) {
    Add-Sql "grant select on table public.$t to $lecture;`n"
    Add-Sql "create policy ${t}_lecture_poseidon on public.$t for select to $lecture using (true);`n"
    if ($tablesLuesC8 -contains $t) {
        $cond = 'true'
        if ($t -eq 'kg_noeud' -or $t -eq 'kg_lien') { $cond = "statut = 'valide'" }
        Add-Sql "grant select on table public.$t to $roleC8;`n"
        Add-Sql "create policy ${t}_lecture_c8 on public.$t for select to $roleC8 using ($cond);`n"
    }
}
foreach ($f in $defsFonctions) { if ($f.service) { Add-Sql "grant execute on function $($f.sig) to $lecture, $roleC8;`n" } }

Add-Sql "`n-- 6. Declencheurs, apres le chargement (aucun historique fabrique)`n"
foreach ($d in $declencheurs) { Add-Sql "create trigger $($d[0]) $($d[2]) on public.$($d[1]) for each row execute function public.$($d[3])();`n" }

Add-Sql "`n-- 7. Controles en transaction : tout ecart leve une exception`n"
$c7 = @'
do $nils_c1$
declare v_n bigint; v_m text; v_s record; v jsonb;
begin
  if (select count(*) from public.kg_noeud) <> 224 or (select count(*) from public.kg_noeud where statut = 'valide') <> 224 then raise exception 'GR-A C1 : compte des noeuds.'; end if;
  if (select count(*) from public.kg_lien) <> 707 or (select count(*) from public.kg_lien where statut = 'valide') <> 704
     or (select count(*) from public.kg_lien where statut = 'retire') <> 3 then raise exception 'GR-A C1 : compte des liens.'; end if;
  if (select count(*) from public.kg_exercice) <> 83
     or (select count(*) from public.kg_exercice x join public.kg_noeud n on n.id = x.noeud_id where n.secteur = 'putting') <> 33
     or (select count(*) from public.kg_exercice x join public.kg_noeud n on n.id = x.noeud_id where n.secteur = 'petit_jeu') <> 50 then raise exception 'GR-A C1 : compte des exercices.'; end if;
  if (select count(*) from public.kg_essai) + (select count(*) from public.kg_declaration) + (select count(*) from public.kg_poids)
     + (select count(*) from public.kg_poids_version) + (select count(*) from public.kg_historique) <> 0 then raise exception 'GR-A C1 : table attendue vide.'; end if;
  if (select count(*) from public.nils_reglages) <> 3 then raise exception 'GR-A C1 : reglages.'; end if;
  if exists (select 1 from public.nils_reglages where note is not null) then raise exception 'GR-A C1 : note de reglage non nulle.'; end if;
  v_m := ({{QN}});
  if v_m is distinct from '{{MN}}' then raise exception 'GR-A C1 : empreinte des noeuds.'; end if;
  v_m := ({{QL}});
  if v_m is distinct from '{{ML}}' then raise exception 'GR-A C1 : empreinte des liens.'; end if;
  v_m := ({{QE}});
  if v_m is distinct from '{{ME}}' then raise exception 'GR-A C1 : empreinte des exercices.'; end if;
  -- egalite complete avec les donnees embarquees, dans les deux sens
{{EXCEPT}}
  v_n := ({{QS}});
  if v_n <> 0 then raise exception 'GR-A C1 : controle de sante, % ligne(s).', v_n; end if;
  -- fumee en lecture, membre fictif
  if public.kg_consulter('raconter', null) ->> 'action' is distinct from 'silence' then raise exception 'GR-A C1 : fumee raconter.'; end if;
  if public.kg_consulter('sentrainer', null, array[]::text[]) ->> 'action' is distinct from 'sans_cause' then raise exception 'GR-A C1 : fumee sans_cause.'; end if;
  for v_s in select id from public.kg_noeud where type = 'symptome' order by id loop
    v := public.kg_consulter('sentrainer', v_s.id, null, null, 'banc-gr-a');
    if v ->> 'action' is null then raise exception 'GR-A C1 : fumee, symptome % sans action.', v_s.id; end if;
  end loop;
end
$nils_c1$;

'@
$exc = ''
foreach ($x in @(@('kg_noeud',$cn,'noeuds'), @('kg_lien',$cl,'liens'), @('kg_exercice',$ce,'exercices'), @('kg_ontologie',$co,'ontologie'), @('nils_reglages','cle, valeur','reglages'))) {
    $a = "select $($x[1]) from public.$($x[0])"
    $z = "select $($x[1]) " + ($sourceDe -f $x[0], $x[2])
    $exc += "  if exists (($a) except ($z)) or exists (($z) except ($a)) then raise exception 'GR-A C1 : $($x[0]) differe de la source.'; end if;`n"
}
Add-Sql (Expand-Modele $c7 @{ QN=$qNoeuds; QL=$qLiens; QE=$qExercices; QS=$qSante; MN=$md5Noeuds; ML=$md5Liens; ME=$md5Exercices; EXCEPT=$exc.TrimEnd("`n") })

# fonctions
Add-Sql "do `$nils_c2`$`ndeclare r record;`nbegin`n"
foreach ($f in $defsFonctions) {
    $m = @'
  select md5(pg_get_functiondef(p.oid)) as m, p.prosrc, p.prosecdef, p.provolatile::text as vol, l.lanname::text as lang, p.proconfig into r
    from pg_proc p join pg_language l on l.oid = p.prolang where p.oid = to_regprocedure('{{SIG}}');
  if not found then raise exception 'GR-A C2 : {{NOM}} absente.'; end if;
  if r.prosecdef or r.vol <> '{{VOL}}' or r.lang <> '{{LANG}}' or r.proconfig is not null then raise exception 'GR-A C2 : attributs de {{NOM}}.'; end if;
  if r.m <> '{{MD5}}' then
    if r.prosrc is distinct from $nils_src${{SRC}}$nils_src$ then raise exception 'GR-A C2 : texte de {{NOM}} different de la source.'; end if;
    raise notice 'GR-A C2 : {{NOM}}, rendu de definition different, corps identique.';
  end if;

'@
    Add-Sql (Expand-Modele $m.Replace('{{SRC}}', '@@SRC@@') @{ SIG=$f.sig; NOM=$f.nom; VOL=$f.vol; LANG=$f.lang; MD5=$f.md5 }).Replace("`r`n", "`n").Replace('@@SRC@@', $f.src)
}
Add-Sql @'
  if (select count(*) from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'kg\_%') <> 6 then raise exception 'GR-A C2 : nombre de fonctions kg_*.'; end if;
  if exists (select 1 from pg_proc p where p.proname like 'kg\_%' and p.prosecdef) then raise exception 'GR-A C2 : SECURITY DEFINER sur une fonction kg_*.'; end if;
end
$nils_c2$;

'@
$c3 = @'
-- droits effectifs
do $nils_c3$
declare t text; ro text; pr text; v_privs text[] := array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'];
begin
  if current_setting('server_version_num')::int >= 170000 then v_privs := v_privs || 'MAINTAIN'::text; end if;
  foreach t in array {{LOT}} loop
    if not (select c.relrowsecurity from pg_class c where c.oid = to_regclass('public.' || t)) then raise exception 'GR-A C3 : RLS absente sur %.', t; end if;
    foreach pr in array v_privs loop
      foreach ro in array array['public','anon','authenticated'] loop
        if has_table_privilege(ro, 'public.' || t, pr) then raise exception 'GR-A C3 : % a % sur %.', ro, pr, t; end if;
      end loop;
      if pr <> 'SELECT' then
        foreach ro in array array['{{C8}}','{{LECTURE}}','nils_poseidon_ecriture'] loop
          if exists (select 1 from pg_roles g where g.rolname = ro) and has_table_privilege(ro, 'public.' || t, pr) then raise exception 'GR-A C3 : % a % sur %.', ro, pr, t; end if;
        end loop;
      end if;
    end loop;
    foreach pr in array array['SELECT','INSERT','UPDATE','REFERENCES'] loop
      foreach ro in array array['public','anon','authenticated'] loop
        if has_any_column_privilege(ro, 'public.' || t, pr) then raise exception 'GR-A C3 : droit de colonne de % sur %.', ro, t; end if;
      end loop;
      if pr <> 'SELECT' then
        foreach ro in array array['{{C8}}','{{LECTURE}}'] loop
          if has_any_column_privilege(ro, 'public.' || t, pr) then raise exception 'GR-A C3 : droit de colonne de % sur %.', ro, t; end if;
        end loop;
      end if;
    end loop;
    if not has_table_privilege('{{LECTURE}}', 'public.' || t, 'SELECT') then raise exception 'GR-A C3 : lecture manquante sur %.', t; end if;
  end loop;
  foreach t in array {{LUES}} loop
    if not has_table_privilege('{{C8}}', 'public.' || t, 'SELECT') then raise exception 'GR-A C3 : connecteur sans lecture sur %.', t; end if;
  end loop;
  foreach t in array {{NONLUES}} loop
    if has_any_column_privilege('{{C8}}', 'public.' || t, 'SELECT') then raise exception 'GR-A C3 : connecteur lit %.', t; end if;
  end loop;
  -- aucun beneficiaire non prevu sur les tables creees
  if exists (select 1 from unnest({{NEUVES}}) n join pg_class c on c.oid = to_regclass('public.' || n)
      cross join lateral aclexplode(c.relacl) a left join pg_roles g on g.oid = a.grantee
      where a.grantee = 0 or g.rolname not in ('postgres','service_role','{{C8}}','{{LECTURE}}','nils_poseidon_ecriture')) then
    raise exception 'GR-A C3 : beneficiaire non prevu sur une table creee.';
  end if;
  foreach t in array {{SEQ}} loop
    foreach ro in array array['public','anon','authenticated','{{C8}}','{{LECTURE}}'] loop
      if has_sequence_privilege(ro, 'public.' || t, 'USAGE') or has_sequence_privilege(ro, 'public.' || t, 'UPDATE') then raise exception 'GR-A C3 : % agit sur la sequence %.', ro, t; end if;
    end loop;
  end loop;
  foreach t in array {{SIGS}} loop
    foreach ro in array array['public','anon','authenticated'] loop
      if has_function_privilege(ro, t, 'EXECUTE') then raise exception 'GR-A C3 : % execute %.', ro, t; end if;
    end loop;
  end loop;
  foreach t in array {{SERVICE}} loop
    if not has_function_privilege('{{C8}}', t, 'EXECUTE') or not has_function_privilege('{{LECTURE}}', t, 'EXECUTE') then raise exception 'GR-A C3 : execution manquante sur %.', t; end if;
  end loop;
  foreach t in array {{TRIG}} loop
    if has_function_privilege('{{C8}}', t, 'EXECUTE') or has_function_privilege('{{LECTURE}}', t, 'EXECUTE') then raise exception 'GR-A C3 : execution non prevue sur %.', t; end if;
  end loop;
  if exists (select 1 from pg_proc p cross join lateral aclexplode(p.proacl) a left join pg_roles g on g.oid = a.grantee
      where p.pronamespace = 'public'::regnamespace and p.proname like 'kg\_%' and (a.grantee = 0 or g.rolname not in ('postgres','service_role','{{C8}}','{{LECTURE}}'))) then
    raise exception 'GR-A C3 : beneficiaire non prevu sur une fonction.';
  end if;
  if not has_schema_privilege('{{C8}}', 'public', 'USAGE') or not has_schema_privilege('{{LECTURE}}', 'public', 'USAGE') then raise exception 'GR-A C3 : USAGE sur public manquant (non accorde par ce script).'; end if;
  -- E-7 : le role d'ecriture des agents herite d'un SELECT (droits par defaut) ; aucune politique ne doit lui ouvrir de ligne
  if exists (select 1 from pg_policy p where p.polrelid in (select to_regclass('public.' || n) from unnest({{LOT}}) n)
      and (0 = any (p.polroles) or exists (select 1 from pg_roles g where g.rolname = 'nils_poseidon_ecriture' and g.oid = any (p.polroles)))) then
    raise exception 'GR-A C3 : politique ouverte a public ou au role d''ecriture.';
  end if;
end
$nils_c3$;

'@
$sigs = @($defsFonctions | ForEach-Object { $_.sig })
$sigService = @($defsFonctions | Where-Object { $_.service } | ForEach-Object { $_.sig })
$sigTrig = @($defsFonctions | Where-Object { -not $_.service } | ForEach-Object { $_.sig })
Add-Sql (Expand-Modele $c3 @{ LOT=(Format-Tableau $tablesLot); LUES=(Format-Tableau $tablesLuesC8); NONLUES=(Format-Tableau $tablesNonLuesC8); NEUVES=(Format-Tableau $tablesNeuves); SEQ=(Format-Tableau $sequences);
    SIGS=(Format-Tableau $sigs); SERVICE=(Format-Tableau $sigService); TRIG=(Format-Tableau $sigTrig); C8=$roleC8; LECTURE=$lecture })
Add-Sql (New-ControleIntact 'gr_a_avant' 'nils_c4')
$corpsInstall = $b.ToString()

# ---------------- retrait
$b = New-Object System.Text.StringBuilder
$r1 = @'
-- R1 : l'installation presente est exactement celle du lot A, sans ligne inattendue
do $nils_r1$
declare x text;
begin
  foreach x in array {{NEUVES}} loop
    if to_regclass('public.' || x) is null then raise exception 'GR-A retrait : table % absente. Arret.', x; end if;
  end loop;
  -- E-1 : aucune ligne d'objectif_cellule ne doit referencer le graphe (existence seule, aucune valeur lue ni affichee ;
  -- la cle etrangere, sans action a la suppression, ferait de toute facon echouer le retrait entier)
  if exists (select 1 from public.objectif_cellule where question_noeud is not null) then
    raise exception 'GR-A retrait : objectif_cellule reference un noeud du graphe. Arret, table non modifiee.';
  end if;
  -- E-2 : traces d'un chargement NPE
  if exists (select 1 from public.kg_noeud where id like 'SYNTH-NPE-%') then
    raise exception 'GR-A retrait : noeuds SYNTH-NPE presents (chargement s_npe pendant le chantier). Arret.';
  end if;
  if (select count(*) from public.kg_essai) + (select count(*) from public.kg_declaration) + (select count(*) from public.kg_poids)
     + (select count(*) from public.kg_poids_version) + (select count(*) from public.kg_historique) <> 0 then
    raise exception 'GR-A retrait : lignes inattendues (essais, declarations, poids ou historique). Arret.';
  end if;
  if (select count(*) from public.kg_noeud) <> 224 or ({{QN}}) is distinct from '{{MN}}' then raise exception 'GR-A retrait : kg_noeud differe du lot installe. Arret.'; end if;
  if (select count(*) from public.kg_lien) <> 707 or ({{QL}}) is distinct from '{{ML}}' then raise exception 'GR-A retrait : kg_lien differe du lot installe. Arret.'; end if;
  if (select count(*) from public.kg_exercice) <> 83 or ({{QE}}) is distinct from '{{ME}}' then raise exception 'GR-A retrait : kg_exercice differe du lot installe. Arret.'; end if;
  if (select count(*) from public.kg_ontologie) <> 1 then raise exception 'GR-A retrait : kg_ontologie differe. Arret.'; end if;
  if (select count(*) from public.nils_reglages) <> 3 or (select count(*) from public.nils_reglages where cle in ('graphe_apprentissage','graphe_secteurs_actifs','graphe_dialogue')) <> 3 then
    raise exception 'GR-A retrait : nils_reglages porte des lignes inattendues. Arret.';
  end if;
  if coalesce(obj_description('public.kg_lien'::regclass, 'pg_class'), '') not like '%"lot": "GR-A"%' then raise exception 'GR-A retrait : trace d''installation absente. Arret.'; end if;
end
$nils_r1$;
create temp table gr_a_trace on commit drop as
  select jsonb_array_elements_text(obj_description('public.kg_lien'::regclass, 'pg_class')::jsonb -> 'secteurs_inseres') as secteur;
do $nils_r1b$
begin
  if exists (select 1 from gr_a_trace where secteur <> all ({{SECT}})) then
    raise exception 'GR-A retrait : trace des secteurs inseres hors du lot. Arret.';
  end if;
end
$nils_r1b$;

'@
Add-Sql (Expand-Modele $r1 @{ NEUVES=(Format-Tableau $tablesNeuves); QN=$qNoeuds; QL=$qLiens; QE=$qExercices; MN=$md5Noeuds; ML=$md5Liens; ME=$md5Exercices; SECT=$sect })
Add-Sql (New-Photos 'gr_a_retrait_avant')
Add-Sql "-- Declencheurs puis fonctions, par signature`n"
foreach ($d in $declencheurs) { Add-Sql "drop trigger $($d[0]) on public.$($d[1]);`n" }
foreach ($n in @('kg_consulter','kg_classer_exercices','kg_niveau','kg_marquer_doublon','kg_controle_plafond','kg_journaliser')) {
    $f = $defsFonctions | Where-Object { $_.nom -ceq $n }
    Add-Sql "drop function $($f.sig);`n"
}
Add-Sql "-- Politiques et droits ajoutes sur les tables preexistantes`n"
foreach ($t in @('kg_noeud','kg_ontologie')) {
    Add-Sql "drop policy ${t}_lecture_poseidon on public.$t;`n"
    if ($tablesLuesC8 -contains $t) { Add-Sql "drop policy ${t}_lecture_c8 on public.$t;`n" }
}
Add-Sql "-- Tables creees, dans l'ordre des dependances`n"
foreach ($t in @('kg_poids','kg_poids_version','kg_declaration','kg_essai','kg_exercice','kg_lien','kg_historique','nils_reglages')) { Add-Sql "drop table public.$t;`n" }
Add-Sql "delete from public.kg_noeud;`n"
Add-Sql "delete from public.conseil_secteurs c where c.secteur in (select secteur from gr_a_trace);`n"
if ($addIdxNoeud) { Add-Sql "drop index public.kg_noeud_type_secteur;`n" }
$inv = @($addCtrNoeud); [array]::Reverse($inv)
foreach ($c in $inv) { Add-Sql "alter table public.kg_noeud drop constraint $($c[0]);`n" }
foreach ($c in $addNoeud) { Add-Sql "alter table public.kg_noeud drop column $($c[0]);`n" }
foreach ($c in $addCtrOnto) { Add-Sql "alter table public.kg_ontologie drop constraint $($c[0]);`n" }
foreach ($c in $addOnto) { Add-Sql "alter table public.kg_ontologie drop column $($c[0]);`n" }
Add-Sql "-- Droits et RLS anterieurs (L-1) ; service_role et les autres roles ne sont pas touches`n"
foreach ($t in @('kg_noeud','kg_ontologie')) {
    $e = $p.$t
    $droits = @($e.droits | Where-Object { $_ })
    foreach ($role in @($lecture, $roleC8)) {
        if ($droits -cnotcontains ($role + ':SELECT')) { Add-Sql "revoke select on table public.$t from $role;`n" }
    }
    foreach ($d in $droits) {
        $x = $d.Split(':')
        if (@('anon','authenticated','PUBLIC') -ccontains $x[0]) {
            $priv = $x[1]; $opt = ''
            if ($priv.EndsWith('*')) { $priv = $priv.TrimEnd('*'); $opt = ' with grant option' }
            if (@('SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN') -cnotcontains $priv) { throw "Droit L-1 inconnu : $d" }
            $qui = $x[0]; if ($qui -ceq 'PUBLIC') { $qui = 'public' }
            Add-Sql "grant $($priv.ToLower()) on table public.$t to $qui$opt;`n"
        }
    }
    if (-not [bool]$e.rls) { Add-Sql "alter table public.$t disable row level security;`n" }
}
Add-Sql "`n"
Add-Sql (New-GardeEtatInitial 'nils_r2' 'R2 : retour constate a l''etat initial (L-1)')
Add-Sql (New-ControleIntact 'gr_a_retrait_avant' 'nils_r3')
$corpsRetrait = $b.ToString()

$finEssai = "-- ===== FIN COMMUNE : ce qui suit differe entre essai et installation =====`n-- Essai : retrait dans la meme transaction, puis annulation.`n" +
    $corpsRetrait +
    "do `$nils_e1`$`nbegin`n  if (select valeur from gr_a_avant where cle = 'conseil_secteurs') is distinct from (select coalesce(string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text), '') from public.conseil_secteurs t) then`n    raise exception 'GR-A essai : conseil_secteurs non revenue a l''etat initial.';`n  end if;`nend`n`$nils_e1`$;`n" +
    (New-ControleIntact 'gr_a_avant' 'nils_e2') +
    "rollback;`nselect 'GR_A_essai : installation et retrait passes, transaction annulee' as resultat;`n"
$finInstall = "-- ===== FIN COMMUNE : ce qui suit differe entre essai et installation =====`ncommit;`nselect 'GR_A_install : installation validee' as resultat;`n"

$l1txt = 'NON (scripts bloques par la garde G0)'; if ($l1) { $l1txt = 'oui' }
$c8txt = 'NON (scripts bloques par la garde G0b)'; if ($c8Etabli) { $c8txt = 'oui' }
$tete = $entete.Replace("`r`n", "`n").Replace('{{L1TXT}}', $l1txt).Replace('{{C8TXT}}', $c8txt)
$communInstall = $tete.Replace('{{NOM}}', 'GR_A (essai et installation)') + $corpsInstall
$essai = $communInstall + $finEssai
$install = $communInstall + $finInstall
$retrait = $tete.Replace('{{NOM}}', 'GR_A_retrait') + $gardeEnv.Replace("`r`n", "`n").Replace('{{L1BOOL}}', ([string]$l1).ToLower()).Replace('{{C8BOOL}}', ([string]$c8Etabli).ToLower()).Replace('{{C8}}', $roleC8).Replace('{{LECTURE}}', $lecture) + $corpsRetrait + "commit;`nselect 'GR_A_retrait : retrait valide' as resultat;`n"

# ---------------- fermeture des droits du connecteur : PROPOSE, separe, repli si le retrait refuse (SEC-GR-REVUE paragraphe 3 point 2)
$b = New-Object System.Text.StringBuilder
$f1 = @'
-- PROPOSE : ni qualifie ni inclus dans l'essai. Repli seulement si GR_A_retrait refuse, apres depublication de C8.
-- Ne retire que SELECT et EXECUTE donnes par le lot au role du connecteur. Aucune ligne, table, fonction ni politique
-- n'est supprimee ; le role de lecture garde ses droits. Rejouable.
-- F1 : le lot A est present
do $nils_f1$
declare x text;
begin
  foreach x in array {{LUES}} loop
    if to_regclass('public.' || x) is null then raise exception 'GR-A fermeture : table % absente. Arret.', x; end if;
  end loop;
  foreach x in array {{SERVICE}} loop
    if to_regprocedure(x) is null then raise exception 'GR-A fermeture : fonction % absente. Arret.', x; end if;
  end loop;
  if coalesce(obj_description(to_regclass('public.kg_lien'), 'pg_class'), '') not like '%"lot": "GR-A"%' then raise exception 'GR-A fermeture : trace d''installation absente. Arret.'; end if;
end
$nils_f1$;

'@
Add-Sql (Expand-Modele $f1 @{ LUES=(Format-Tableau $tablesLuesC8); SERVICE=(Format-Tableau $sigService) })
Add-Sql (New-Photos 'gr_a_fermeture_avant')
foreach ($f in $defsFonctions) { if ($f.service) { Add-Sql "revoke execute on function $($f.sig) from $roleC8;`n" } }
foreach ($t in $tablesLuesC8) { Add-Sql "revoke select on table public.$t from $roleC8;`n" }
$f2 = @'

-- F2 : droits effectifs fermes ; tout ecart leve une exception
do $nils_f2$
declare x text;
begin
  foreach x in array {{TOUTES}} loop
    if has_any_column_privilege('{{C8}}', 'public.' || x, 'SELECT') then raise exception 'GR-A fermeture : le connecteur lit encore %.', x; end if;
  end loop;
  foreach x in array {{SERVICE}} loop
    if has_function_privilege('{{C8}}', x, 'EXECUTE') then raise exception 'GR-A fermeture : le connecteur execute encore %.', x; end if;
  end loop;
end
$nils_f2$;

'@
Add-Sql (Expand-Modele $f2 @{ TOUTES=(Format-Tableau (@($tablesLuesC8) + @($tablesNonLuesC8))); SERVICE=(Format-Tableau $sigService); C8=$roleC8 })
Add-Sql (New-ControleIntact 'gr_a_fermeture_avant' 'nils_f3')
$corpsFermeture = $b.ToString()

# ---------------- controle de fidelite en lecture (une seule instruction)
$lignes = New-Object System.Collections.Generic.List[string]
function Add-Ctl([string]$nom, [string]$attendu, [string]$requete) { $lignes.Add("select " + (Format-Lit $nom) + " as controle, " + (Format-Lit $attendu) + " as attendu, (" + $requete + ")::text as obtenu") }
Add-Ctl 'noeuds' '224' 'select count(*) from public.kg_noeud'
Add-Ctl 'noeuds valides' '224' "select count(*) from public.kg_noeud where statut = 'valide'"
Add-Ctl 'liens' '707' 'select count(*) from public.kg_lien'
Add-Ctl 'liens valides' '704' "select count(*) from public.kg_lien where statut = 'valide'"
Add-Ctl 'liens retires' '3' "select count(*) from public.kg_lien where statut = 'retire'"
Add-Ctl 'exercices' '83' 'select count(*) from public.kg_exercice'
Add-Ctl 'exercices putting' '33' "select count(*) from public.kg_exercice x join public.kg_noeud n on n.id = x.noeud_id where n.secteur = 'putting'"
Add-Ctl 'exercices petit jeu' '50' "select count(*) from public.kg_exercice x join public.kg_noeud n on n.id = x.noeud_id where n.secteur = 'petit_jeu'"
Add-Ctl 'essais, declarations, poids, historique' '0' 'select (select count(*) from public.kg_essai) + (select count(*) from public.kg_declaration) + (select count(*) from public.kg_poids) + (select count(*) from public.kg_poids_version) + (select count(*) from public.kg_historique)'
Add-Ctl 'reglages : notes non nulles' '0' 'select count(*) from public.nils_reglages where note is not null'
Add-Ctl 'empreinte noeuds' $md5Noeuds $qNoeuds
Add-Ctl 'empreinte liens' $md5Liens $qLiens
Add-Ctl 'empreinte exercices' $md5Exercices $qExercices
Add-Ctl 'sante (sans la branche kg_usage)' '0' $qSante
foreach ($f in $defsFonctions) { Add-Ctl ('definition ' + $f.nom) $f.md5 ("select md5(pg_get_functiondef(to_regprocedure('" + $f.sig + "')))") }
# pg_acces.ps1 refuse toute barre oblique inverse : starts_with au lieu d'un motif echappe.
Add-Ctl 'fonctions kg_*' '6' "select count(*) from pg_proc p where p.pronamespace = 'public'::regnamespace and starts_with(p.proname::text, 'kg_')"
Add-Ctl 'fonctions kg_* SECURITY DEFINER' '0' "select count(*) from pg_proc p where starts_with(p.proname::text, 'kg_') and p.prosecdef"
# E-7 : etat attendu, SELECT herite par le role d'ecriture des agents, sans politique.
Add-Ctl 'role d''ecriture des agents : SELECT herite (tables du lot)' ([string]$tablesLot.Count) ("select count(*) from pg_roles g, unnest(" + (Format-Tableau $tablesLot) + ") t where g.rolname = 'nils_poseidon_ecriture' and has_table_privilege(g.oid, to_regclass('public.' || t), 'SELECT')")
Add-Ctl 'politiques ouvertes a public ou au role d''ecriture' '0' ("select count(*) from pg_policy p where p.polrelid in (select to_regclass('public.' || t) from unnest(" + (Format-Tableau $tablesLot) + ") t) and (0 = any (p.polroles) or exists (select 1 from pg_roles g where g.rolname = 'nils_poseidon_ecriture' and g.oid = any (p.polroles)))")
Add-Ctl 'tables du lot sans RLS' '0' ("select count(*) from unnest(" + (Format-Tableau $tablesLot) + ") t left join pg_class c on c.oid = to_regclass('public.' || t) where c.relrowsecurity is not true")
Add-Ctl 'droits de table de public, anon, authenticated' '0' ("select count(*) from unnest(" + (Format-Tableau $tablesLot) + ") t, unnest(array['public','anon','authenticated']) r, unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) pr where has_table_privilege(r, 'public.' || t, pr)")
Add-Ctl 'execution par public, anon, authenticated' '0' ("select count(*) from unnest(" + (Format-Tableau $sigs) + ") f, unnest(array['public','anon','authenticated']) r where has_function_privilege(r, f, 'EXECUTE')")
Add-Ctl 'connecteur : lectures manquantes' '0' ("select count(*) from unnest(" + (Format-Tableau $tablesLuesC8) + ") t where not coalesce((select has_table_privilege(g.oid, to_regclass('public.' || t), 'SELECT') from pg_roles g where g.rolname = '" + $roleC8 + "'), false)")
Add-Ctl 'connecteur : droits d''ecriture' '0' ("select count(*) from pg_roles g, unnest(" + (Format-Tableau $tablesLot) + ") t, unnest(array['INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) pr where g.rolname = '" + $roleC8 + "' and has_table_privilege(g.oid, to_regclass('public.' || t), pr)")
Add-Ctl 'connecteur : lectures non prevues (historique, ontologie, secteurs)' '0' ("select count(*) from pg_roles g, unnest(" + (Format-Tableau $tablesNonLuesC8) + ") t where g.rolname = '" + $roleC8 + "' and has_any_column_privilege(g.oid, to_regclass('public.' || t), 'SELECT')")
Add-Ctl 'connecteur : role present' '1' ("select count(*) from pg_roles where rolname = '" + $roleC8 + "'")
Add-Ctl 'connecteur : executions manquantes' '0' ("select count(*) from unnest(" + (Format-Tableau $sigService) + ") f where not coalesce((select has_function_privilege(g.oid, to_regprocedure(f), 'EXECUTE') from pg_roles g where g.rolname = '" + $roleC8 + "'), false)")
$fid = "-- GR_A_fidelite : controle de fidelite en LECTURE, apres installation (L-2). Une seule instruction. Genere : ne pas modifier.`n" +
    "-- Ne lit ni kg_reglage ni table de joueur. L'egalite complete attributs, origine, condition, ontologie est controlee par l'installation.`n" +
    "-- Passage : pg_acces.ps1, operation lire, texte de ce fichier en -Requete. Role du connecteur etabli (B-b) : " + $(if ($c8Etabli) { 'oui' } else { 'NON (controles du connecteur non conformes)' }) + ".`n" +
    "select controle, attendu, obtenu, (obtenu is not distinct from attendu) as conforme from (`n" + ($lignes -join "`nunion all`n") + "`n) f`norder by conforme, controle;`n"

$fermeture = $tete.Replace('{{NOM}}', 'GR_A_fermeture (PROPOSE, separe)') + $gardeEnv.Replace("`r`n", "`n").Replace('{{L1BOOL}}', ([string]$l1).ToLower()).Replace('{{C8BOOL}}', ([string]$c8Etabli).ToLower()).Replace('{{C8}}', $roleC8).Replace('{{LECTURE}}', $lecture) + $corpsFermeture + "commit;`nselect 'GR_A_fermeture : droits du connecteur fermes' as resultat;`n"

foreach ($s in @(@('GR_A_essai.sql', $essai), @('GR_A_install.sql', $install), @('GR_A_retrait.sql', $retrait), @('GR_A_fidelite.sql', $fid), @('GR_A_fermeture.sql', $fermeture))) {
    $texte = $s[1].Replace("`r`n", "`n")
    if ($texte -match '\{\{[A-Z0-9_]+\}\}') { throw "Repere non remplace dans $($s[0]) : $($Matches[0])" }
    [System.IO.File]::WriteAllText((Join-Path $Sortie $s[0]), $texte, $utf8)
    '{0} : {1} octets' -f $s[0], $utf8.GetByteCount($texte)
}
'role du connecteur etabli : {0}' -f $c8Etabli
'L-1 integre : {0} ; colonnes ajoutees kg_noeud : {1} ; kg_ontologie : {2} ; contraintes ajoutees : {3}' -f $l1,(($addNoeud | ForEach-Object { $_[0] }) -join ','), (($addOnto | ForEach-Object { $_[0] }) -join ','), ($addCtrNoeud.Count + $addCtrOnto.Count)

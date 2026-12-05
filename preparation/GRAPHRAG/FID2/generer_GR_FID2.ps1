# generer_GR_FID2.ps1 : calcule les attendus des six fonctions kg_* depuis le TEXTE de GR_A_install.sql (source qualifiee)
# et ecrit le controle complementaire GR_FID2_fonctions.sql (lecture seule). Local : aucune base, aucun reseau, aucun git.
# Aucun attendu ne vient d'une lecture en base ni d'un rapport d'ecart. N'ecrit que dans -Sortie. Fichier ASCII.
param(
    [string]$Source = '',
    [string]$Sortie = '',
    # Empreinte de GR_A_install.sql gelee par SEC-GR-FINAL paragraphe 2. Le parametre ne sert qu'aux tests de refus.
    [string]$EmpreinteSource = '46b53b054bb660dc2312a18a8e738fe09442808a1d66e69d60e26902c7d38bf9'
)
$ErrorActionPreference = 'Stop'
if (-not $Source) { $Source = Join-Path $PSScriptRoot '..\scripts\GR_A_install.sql' }
if (-not $Sortie) { $Sortie = $PSScriptRoot }
$utf8 = New-Object System.Text.UTF8Encoding($false, $true)

function Get-Hex([byte[]]$octets, [string]$algo) {
    $h = [System.Security.Cryptography.HashAlgorithm]::Create($algo)
    try { return (([System.BitConverter]::ToString($h.ComputeHash($octets))) -replace '-', '').ToLower() } finally { $h.Dispose() }
}
function Get-Compte([string]$t, [char]$c) { return $t.Split($c).Count - 1 }

# Type tel qu'ecrit dans la source -> nom de catalogue (schema.typname). Liste fermee : tout autre type est refuse.
$types = @{
    'text' = 'pg_catalog.text'; 'text[]' = 'pg_catalog._text'; 'numeric' = 'pg_catalog.numeric'; 'integer' = 'pg_catalog.int4'
    'boolean' = 'pg_catalog.bool'; 'timestamp with time zone' = 'pg_catalog.timestamptz'; 'jsonb' = 'pg_catalog.jsonb'; 'trigger' = 'pg_catalog.trigger'
}
function Get-Type([string]$t) { if (-not $types.ContainsKey($t)) { throw "Type non prevu : $t" }; return $types[$t] }
function Join-Ou($liste) { $l = @($liste); if ($l.Count -eq 0) { return 'aucun' }; return ($l -join ',') }

# Fins de ligne : vrai si aucun saut de ligne ne se trouve dans un litteral, un identifiant entre guillemets ou un bloc $..$ du corps.
function Test-SansSautDansLitteral([string]$c) {
    $i = 0
    while ($i -lt $c.Length) {
        $x = $c[$i]
        $s = $(if ($i + 1 -lt $c.Length) { $c[$i + 1] } else { [char]0 })
        if ($x -eq '-' -and $s -eq '-') { $j = $c.IndexOf("`n", $i); if ($j -lt 0) { return $true }; $i = $j; continue }
        if ($x -eq '/' -and $s -eq '*') { throw 'Commentaire /* dans un corps : cas non prevu.' }
        if ($x -eq "'" -or $x -eq '"') {
            $j = $i + 1
            while ($true) {
                if ($j -ge $c.Length) { throw 'Litteral non referme.' }
                if ($c[$j] -eq $x) { if ($j + 1 -lt $c.Length -and $c[$j + 1] -eq $x) { $j += 2; continue }; break }
                if ($c[$j] -eq "`n") { return $false }
                $j++
            }
            $i = $j + 1; continue
        }
        if ($x -eq '$') { throw 'Signe $ dans un corps : cas non prevu.' }
        $i++
    }
    return $true
}

$octetsSource = [System.IO.File]::ReadAllBytes($Source)
$obtenue = Get-Hex $octetsSource 'SHA256'
if ($obtenue -cne $EmpreinteSource.ToLower()) { throw "Source differente de l'empreinte qualifiee : $obtenue" }
$src = $utf8.GetString($octetsSource)
if ($src.Contains("`r")) { throw 'Retour chariot dans la source.' }

# Proprietaire : l'installation impose current_user = postgres (G1) et ne contient aucun changement de proprietaire.
if (-not $src.Contains("if current_user <> 'postgres' then raise exception 'GR-A G1 : execution attendue en tant que postgres.'; end if;")) { throw 'Garde G1 sur l executant absente.' }
if ($src -match '(?i)\bowner\s+to\b|\balter\s+(function|routine)\b') { throw 'Changement de proprietaire ou de fonction dans la source.' }

$noms = @('kg_niveau', 'kg_classer_exercices', 'kg_consulter', 'kg_marquer_doublon', 'kg_controle_plafond', 'kg_journaliser')
if ([regex]::Matches($src, '(?im)^\s*create\s+(or\s+replace\s+)?(function|procedure)\b').Count -ne $noms.Count) { throw 'Nombre de definitions de fonctions different de six.' }

$fonctions = @()
foreach ($nom in $noms) {
    $marque = "CREATE OR REPLACE FUNCTION public.$nom("
    $d = $src.IndexOf($marque, [System.StringComparison]::Ordinal)
    if ($d -lt 0 -or $src.IndexOf($marque, $d + 1, [System.StringComparison]::Ordinal) -ge 0) { throw "Definition absente ou multiple : $nom" }
    $ouvre = 'AS $function$'
    $a = $src.IndexOf($ouvre, $d, [System.StringComparison]::Ordinal)
    $deb = $a + $ouvre.Length
    $fin = $src.IndexOf('$function$', $deb, [System.StringComparison]::Ordinal)
    if ($a -lt 0 -or $fin -le $deb) { throw "Corps introuvable : $nom" }
    if ($src.Substring($fin, 12) -cne ('$function$' + "`n;")) { throw "Clause apres le corps : $nom" }
    $corps = $src.Substring($deb, $fin - $deb)
    $lignesEntete = @($src.Substring($d, $a - $d).TrimEnd("`n").Split("`n"))

    $m = [regex]::Match($lignesEntete[0], '^CREATE OR REPLACE FUNCTION public\.' + $nom + '\((.*)\)$')
    if (-not $m.Success) { throw "Premiere ligne non reconnue : $nom" }
    $argNoms = @(); $argTypes = @(); $defTypes = @()
    if ($m.Groups[1].Value) {
        foreach ($arg in ($m.Groups[1].Value -split ', ')) {
            $x = [regex]::Match($arg, '^([a-z_]+) (text\[\]|text|numeric)( DEFAULT NULL::(text\[\]|text|numeric))?$')
            if (-not $x.Success) { throw "Argument non reconnu dans $nom : $arg" }
            $argNoms += $x.Groups[1].Value
            $argTypes += Get-Type $x.Groups[2].Value
            if ($x.Groups[3].Success) {
                if ($x.Groups[4].Value -cne $x.Groups[2].Value) { throw "Type du defaut different dans $nom." }
                $defTypes += Get-Type $x.Groups[4].Value
            } elseif ($defTypes.Count -gt 0) { throw "Argument sans defaut apres un defaut : $nom" }
        }
    }

    # Entete : liste fermee de lignes. Toute clause non prevue (STRICT, SECURITY, COST, SET, PARALLEL...) arrete le calcul.
    $retour = $null; $langage = $null; $volatilite = 'v'; $colNoms = @(); $colTypes = @()
    foreach ($l in @($lignesEntete | Select-Object -Skip 1)) {
        if ($l -cmatch '^ RETURNS TABLE\((.*)\)$') {
            $liste = $Matches[1]
            foreach ($col in ($liste -split ', ')) {
                $x = [regex]::Match($col, '^([a-z_]+) (.+)$')
                if (-not $x.Success) { throw "Colonne non reconnue dans $nom : $col" }
                $colNoms += $x.Groups[1].Value; $colTypes += Get-Type $x.Groups[2].Value
            }
            $retour = 'pg_catalog.record'
        } elseif ($l -cmatch '^ RETURNS (jsonb|trigger)$') { $retour = Get-Type $Matches[1] }
        elseif ($l -cmatch '^ LANGUAGE (sql|plpgsql)$') { $langage = $Matches[1] }
        elseif ($l -ceq ' STABLE') { $volatilite = 's' }
        else { throw "Clause d'entete non prevue dans $nom : $l" }
    }
    if (-not $retour -or -not $langage) { throw "Retour ou langage absent : $nom" }

    # Recoupement avec le bloc C2 de la meme source : corps, volatilite, langage, md5 declare du rendu.
    $sigTypes = @($argTypes | ForEach-Object { $_.Replace('pg_catalog._text', 'text[]').Replace('pg_catalog.', '') }) -join ', '
    $sig = "public.$nom($sigTypes)"
    if (-not $src.Contains("revoke all on function $sig from public, anon, authenticated;")) { throw "Signature non retrouvee : $sig" }
    $c2 = $src.IndexOf("if not found then raise exception 'GR-A C2 : $nom absente.'; end if;", [System.StringComparison]::Ordinal)
    if ($c2 -lt 0) { throw "Bloc C2 absent : $nom" }
    if (-not $src.Substring($c2, 600).Contains("if r.prosecdef or r.vol <> '$volatilite' or r.lang <> '$langage' or r.proconfig is not null then")) { throw "Attributs C2 differents de l'entete : $nom" }
    $md5Def = [regex]::Match($src.Substring($c2, 600), "if r\.m <> '([0-9a-f]{32})' then")
    if (-not $md5Def.Success) { throw "md5 de rendu declare absent : $nom" }
    $k = $src.IndexOf('$nils_src$', $c2, [System.StringComparison]::Ordinal) + '$nils_src$'.Length
    $z = $src.IndexOf('$nils_src$', $k, [System.StringComparison]::Ordinal)
    if (-not [string]::Equals($src.Substring($k, $z - $k), $corps, [System.StringComparison]::Ordinal)) { throw "Corps C2 different du corps de la definition : $nom" }

    if ($corps.Contains('\')) { throw "Barre oblique inverse dans un corps : $nom" }
    foreach ($ch in $corps.ToCharArray()) { if ([char]::IsSurrogate($ch)) { throw "Caractere hors du plan de base : $nom" } }
    if (-not (Test-SansSautDansLitteral $corps)) { throw "Saut de ligne dans un litteral de $nom : la forme CRLF ne serait pas equivalente." }

    $b = $utf8.GetBytes($corps)
    $lf = Get-Compte $corps ([char]10)
    $lignes = @($corps.Split([char]10) | ForEach-Object { (Get-Hex ($utf8.GetBytes($_)) 'MD5').Substring(0, 8) }) -join ','

    $tous = @(); $modes = @(); $tousNoms = @($argNoms)
    if ($colNoms.Count -gt 0) {
        $tous = @($argTypes) + @($colTypes)
        $modes = @($argTypes | ForEach-Object { 'i' }) + @($colTypes | ForEach-Object { 't' })
        $tousNoms = @($argNoms) + @($colNoms)
    }
    $colonnes = @(for ($i = 0; $i -lt $colNoms.Count; $i++) { $colNoms[$i] + ':' + $colTypes[$i] })
    $ensemble = ($colNoms.Count -gt 0)
    $attCorps = "octets=$($b.Length) car=$($corps.Length) cr=0 lf=$lf md5=$(Get-Hex $b 'MD5') sha256=$(Get-Hex $b 'SHA256')"
    $attSig = "nargs=$($argTypes.Count) ndefauts=$($defTypes.Count) variadique=0 noms=$(Join-Ou $tousNoms) entrees=$(Join-Ou $argTypes) tous=$(Join-Ou $tous) modes=$(Join-Ou $modes)"
    $attDef = "n=$($defTypes.Count) noeuds=$(Join-Ou @($defTypes | ForEach-Object { 'CONST' })) types=$(Join-Ou $defTypes) nuls=$(Join-Ou @($defTypes | ForEach-Object { 'true' }))"
    $attRet = "type=$retour ensemble=$(([string]$ensemble).ToLower()) colonnes=$(Join-Ou $colonnes)"
    # STRICT, SECURITY DEFINER, LEAKPROOF, PARALLEL, COST, ROWS, SUPPORT, TRANSFORM, SET : absents de l'entete, donc valeurs par defaut de CREATE FUNCTION.
    $lignesRendues = $(if ($ensemble) { 1000 } else { 0 })
    $attAttr = "genre=f langage=$langage volatilite=$volatilite strict=false secdef=false leakproof=false parallele=u cout=100 lignes=$lignesRendues support=0 transforms=aucun config=aucun binaire=aucun corps_sql=aucun proprietaire=postgres"

    foreach ($v in @($attCorps, $attSig, $attDef, $attRet, $attAttr, $lignes)) { if ($v.Contains("'")) { throw 'Apostrophe dans un attendu.' } }
    $fonctions += @{ nom = $nom; corps = $attCorps; sha = (Get-Hex $b 'SHA256'); shaCrlf = (Get-Hex ($utf8.GetBytes($corps.Replace("`n", "`r`n"))) 'SHA256')
        sig = $attSig; def = $attDef; ret = $attRet; attr = $attAttr; md5def = $md5Def.Groups[1].Value; lignes = $lignes }
}

$valeurs = @($fonctions | ForEach-Object {
    "('" + (@($_.nom, $_.corps, $_.sha, $_.shaCrlf, $_.sig, $_.def, $_.ret, $_.attr, $_.md5def, $_.lignes) -join "',`n  '") + "')"
}) -join ",`n "
$liste = "array['" + ($noms -join "','") + "']::text[]"
$total = $noms.Count * 6 + 3

$modele = @'
-- GR_FID2_fonctions : controle complementaire en LECTURE des six fonctions kg_*. Une seule instruction. Genere par generer_GR_FID2.ps1 : ne pas modifier.
-- Source des attendus : GR_A_install.sql, sha256 {{SOURCE}}. Ne lit que le catalogue systeme.
-- Ne remplace pas GR_A_fidelite.sql. Verdict strict : le corps doit etre egal a l'octet a la source (fins de ligne LF).
-- La colonne diagnostic est informative et ne rend jamais une ligne conforme.
with att(nom, a_corps, sha, sha_crlf, a_sig, a_def, a_ret, a_attr, md5_def, md5_lignes) as (values
 {{VALEURS}}
),
obt as (
 select p.proname::text as nom,
  concat_ws(' ',
   'octets=' || octet_length(convert_to(p.prosrc, 'UTF8')),
   'car=' || length(p.prosrc),
   'cr=' || (length(p.prosrc) - length(replace(p.prosrc, chr(13), ''))),
   'lf=' || (length(p.prosrc) - length(replace(p.prosrc, chr(10), ''))),
   'md5=' || md5(p.prosrc),
   'sha256=' || encode(sha256(convert_to(p.prosrc, 'UTF8')), 'hex')) as o_corps,
  encode(sha256(convert_to(p.prosrc, 'UTF8')), 'hex') as sha,
  encode(sha256(convert_to(replace(p.prosrc, chr(13), ''), 'UTF8')), 'hex') as sha_sans_cr,
  md5(replace(p.prosrc, chr(13), '')) as md5_sans_cr,
  replace(p.prosrc, chr(13), '') as texte_sans_cr,
  md5(pg_get_functiondef(p.oid)) as def,
  md5(replace(pg_get_functiondef(p.oid), chr(13), '')) as def_sans_cr,
  concat_ws(' ',
   'nargs=' || p.pronargs,
   'ndefauts=' || p.pronargdefaults,
   'variadique=' || p.provariadic::text,
   'noms=' || coalesce(nullif(array_to_string(p.proargnames, ','), ''), 'aucun'),
   'entrees=' || coalesce((select string_agg(n.nspname::text || '.' || t.typname::text, ',' order by u.rg) from unnest(p.proargtypes::oid[]) with ordinality u(ty, rg) join pg_type t on t.oid = u.ty join pg_namespace n on n.oid = t.typnamespace), 'aucun'),
   'tous=' || coalesce((select string_agg(n.nspname::text || '.' || t.typname::text, ',' order by u.rg) from unnest(p.proallargtypes) with ordinality u(ty, rg) join pg_type t on t.oid = u.ty join pg_namespace n on n.oid = t.typnamespace), 'aucun'),
   'modes=' || coalesce(array_to_string(p.proargmodes, ','), 'aucun')) as o_sig,
  concat_ws(' ',
   'n=' || p.pronargdefaults,
   'noeuds=' || coalesce((select string_agg(r.x[1], ',' order by r.rg) from regexp_matches(p.proargdefaults::text, '[{]([A-Z0-9_]+)', 'g') with ordinality r(x, rg)), 'aucun'),
   'types=' || coalesce((select string_agg(n.nspname::text || '.' || t.typname::text, ',' order by r.rg) from regexp_matches(p.proargdefaults::text, ':consttype ([0-9]+)', 'g') with ordinality r(x, rg) join pg_type t on t.oid = r.x[1]::oid join pg_namespace n on n.oid = t.typnamespace), 'aucun'),
   'nuls=' || coalesce((select string_agg(r.x[1], ',' order by r.rg) from regexp_matches(p.proargdefaults::text, ':constisnull (true|false)', 'g') with ordinality r(x, rg)), 'aucun')) as o_def,
  'rendu_arguments=' || pg_get_function_arguments(p.oid) as d_def,
  concat_ws(' ',
   'type=' || (select n.nspname::text || '.' || t.typname::text from pg_type t join pg_namespace n on n.oid = t.typnamespace where t.oid = p.prorettype),
   'ensemble=' || p.proretset::text,
   'colonnes=' || coalesce((select string_agg(p.proargnames[u.rg::int] || ':' || n.nspname::text || '.' || t.typname::text, ',' order by u.rg) from unnest(p.proallargtypes) with ordinality u(ty, rg) join pg_type t on t.oid = u.ty join pg_namespace n on n.oid = t.typnamespace where p.proargmodes[u.rg::int]::text = 't'), 'aucun')) as o_ret,
  concat_ws(' ',
   'genre=' || p.prokind::text,
   'langage=' || (select l.lanname::text from pg_language l where l.oid = p.prolang),
   'volatilite=' || p.provolatile::text,
   'strict=' || p.proisstrict::text,
   'secdef=' || p.prosecdef::text,
   'leakproof=' || p.proleakproof::text,
   'parallele=' || p.proparallel::text,
   'cout=' || p.procost::text,
   'lignes=' || p.prorows::text,
   'support=' || p.prosupport::oid::text,
   'transforms=' || coalesce(array_to_string(p.protrftypes::oid[], ','), 'aucun'),
   'config=' || coalesce(array_to_string(p.proconfig, ';'), 'aucun'),
   'binaire=' || coalesce(p.probin, 'aucun'),
   'corps_sql=' || coalesce(left(p.prosqlbody::text, 20), 'aucun'),
   'proprietaire=' || pg_get_userbyid(p.proowner)::text) as o_attr
 from pg_proc p
 where p.pronamespace = 'public'::regnamespace and p.proname::text = any ({{LISTE}})
),
lignes as (
 select v.controle, v.attendu, v.obtenu, v.diagnostic
 from att a
 left join obt o on o.nom = a.nom
 cross join lateral (values
  (a.nom || ' : 1 surcharges', 'public=1 tous_schemas=1',
   (select 'public=' || count(*) filter (where p.pronamespace = 'public'::regnamespace) || ' tous_schemas=' || count(*) from pg_proc p where p.proname::text = a.nom),
   (select 'schemas=' || coalesce(string_agg(p.pronamespace::regnamespace::text, ',' order by p.oid), 'aucun') from pg_proc p where p.proname::text = a.nom)),
  (a.nom || ' : 2 corps prosrc', a.a_corps, coalesce(o.o_corps, 'ABSENTE'),
   concat_ws(' ',
    'forme=' || coalesce(
      (select 'LF_EXACT' where o.sha = a.sha),
      (select 'CRLF_UNIFORME' where o.sha = a.sha_crlf),
      (select 'CR_AUTRE_TEXTE_EGAL_HORS_CR' where o.sha_sans_cr = a.sha),
      (select 'ABSENTE' where o.nom is null),
      'TEXTE_DIFFERENT'),
    'md5_sans_cr=' || coalesce(o.md5_sans_cr, 'aucun'),
    'premiere_ligne_differente_hors_cr=' || coalesce((
      select min(coalesce(e.rg, g.rg))::text
      from unnest(string_to_array(a.md5_lignes, ',')) with ordinality e(h, rg)
      full join unnest(string_to_array(o.texte_sans_cr, chr(10))) with ordinality g(t, rg) on g.rg = e.rg
      where o.nom is not null and e.h is distinct from left(md5(g.t), 8)), 'aucune'),
    'rendu_definition=' || coalesce(
      (select 'EGAL_AU_DECLARE' where o.def = a.md5_def),
      (select 'EGAL_AU_DECLARE_HORS_CR' where o.def_sans_cr = a.md5_def),
      'DIFFERENT'),
    'md5_definition=' || coalesce(o.def, 'aucun'))),
  (a.nom || ' : 3 signature', a.a_sig, coalesce(o.o_sig, 'ABSENTE'), ''),
  (a.nom || ' : 4 valeurs par defaut', a.a_def, coalesce(o.o_def, 'ABSENTE'), coalesce(o.d_def, '')),
  (a.nom || ' : 5 retour', a.a_ret, coalesce(o.o_ret, 'ABSENTE'), ''),
  (a.nom || ' : 6 attributs', a.a_attr, coalesce(o.o_attr, 'ABSENTE'), '')
 ) v(controle, attendu, obtenu, diagnostic)
 union all
 select 'ensemble : fonctions kg_* dans public', '6',
  (select count(*)::text from pg_proc p where p.pronamespace = 'public'::regnamespace and starts_with(p.proname::text, 'kg_')),
  (select coalesce(string_agg(p.proname::text, ',' order by p.proname::text), 'aucune') from pg_proc p where p.pronamespace = 'public'::regnamespace and starts_with(p.proname::text, 'kg_'))
 union all
 select 'ensemble : fonctions kg_* hors public', '0',
  (select count(*)::text from pg_proc p where p.pronamespace <> 'public'::regnamespace and starts_with(p.proname::text, 'kg_')),
  (select coalesce(string_agg(p.pronamespace::regnamespace::text || '.' || p.proname::text, ',' order by p.oid), 'aucune') from pg_proc p where p.pronamespace <> 'public'::regnamespace and starts_with(p.proname::text, 'kg_'))
 union all
 select 'ensemble : fonctions kg_* SECURITY DEFINER', '0',
  (select count(*)::text from pg_proc p where starts_with(p.proname::text, 'kg_') and p.prosecdef),
  ''
),
juge as (
 select controle, (obtenu is not distinct from attendu) as conforme, attendu, obtenu, diagnostic from lignes
)
select controle, conforme, attendu, obtenu, diagnostic from (
 select 0 as tri, 'BILAN' as controle,
  (count(*) = {{TOTAL}} and count(*) filter (where conforme) = {{TOTAL}}) as conforme,
  'lignes={{TOTAL}} conformes={{TOTAL}}' as attendu,
  'lignes=' || count(*) || ' conformes=' || count(*) filter (where conforme) as obtenu,
  'serveur=' || current_setting('server_version_num') || ' encodage=' || current_setting('server_encoding') as diagnostic
 from juge
 union all
 select 1, controle, conforme, attendu, obtenu, diagnostic from juge
) s
order by tri, conforme, controle;
'@

$sql = $modele.Replace("`r`n", "`n").Replace('{{SOURCE}}', $obtenue).Replace('{{VALEURS}}', $valeurs).Replace('{{LISTE}}', $liste).Replace('{{TOTAL}}', [string]$total) + "`n"
foreach ($ch in $sql.ToCharArray()) { if ([int]$ch -gt 127) { throw 'Sortie non ASCII.' } }
$cible = Join-Path $Sortie 'GR_FID2_fonctions.sql'
[System.IO.File]::WriteAllText($cible, $sql, $utf8)
"ecrit $cible ($($sql.Length) caracteres, $total controles et un bilan)"

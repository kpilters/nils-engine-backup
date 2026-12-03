# tests_statiques_GR_A.ps1 : controles sur les TEXTES des scripts GR-A. Local, aucun PostgreSQL, aucune empreinte calculee.
# -Travail : dossier temporaire neuf ou vide pour les regenerations. ASCII.
param(
    [Parameter(Mandatory = $true)][string]$Travail,
    [string]$Depot = 'C:\NILS\depot_cartes\graphrag'
)
$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding($false, $true)
$ici = $PSScriptRoot
$gen = Join-Path $ici 'generer_GR_A.ps1'
$script:ko = 0
$script:n = 0
function Assert-Vrai([string]$nom, [bool]$ok) {
    $script:n++
    if ($ok) { "ok    $nom" } else { $script:ko++; "ECHEC $nom" }
}
function Read-Texte([string]$c) { return [System.IO.File]::ReadAllText($c, $utf8) }

$noms = @('GR_A_essai.sql', 'GR_A_install.sql', 'GR_A_retrait.sql', 'GR_A_fidelite.sql', 'GR_A_fermeture.sql')
$t = @{}
foreach ($f in $noms) {
    $octets = [System.IO.File]::ReadAllBytes((Join-Path $ici $f))
    Assert-Vrai "$f sans BOM" (-not ($octets[0] -eq 0xEF -and $octets[1] -eq 0xBB))
    $t[$f] = Read-Texte (Join-Path $ici $f)
    Assert-Vrai "$f sans retour chariot" (-not $t[$f].Contains("`r"))
}

# determinisme
$d1 = Join-Path $Travail 'regen'
[void](New-Item -ItemType Directory -Force $d1)
[void](& $gen -Depot $Depot -Sortie $d1)
foreach ($f in $noms) { Assert-Vrai "$f identique a une regeneration" ([string]::Equals((Read-Texte (Join-Path $d1 $f)), $t[$f], [System.StringComparison]::Ordinal)) }

# essai et installation ne different que par la fin
$marque = '-- ===== FIN COMMUNE'
$e = $t['GR_A_essai.sql']; $i = $t['GR_A_install.sql']
$pe = $e.IndexOf($marque); $pi = $i.IndexOf($marque)
Assert-Vrai 'marque de fin commune presente' ($pe -gt 0 -and $pi -gt 0)
Assert-Vrai 'tronc commun identique' ($pe -eq $pi -and [string]::CompareOrdinal($e, 0, $i, 0, $pe) -eq 0)
Assert-Vrai 'essai : aucun commit' ($e -notmatch '(?m)^\s*commit\s*;')
Assert-Vrai 'essai : un rollback' ([regex]::Matches($e, '(?m)^rollback;').Count -eq 1)
Assert-Vrai 'essai : le retrait entier est inclus' ($e.Substring($pe).Contains('drop table public.nils_reglages;') -and $e.Substring($pe).Contains('$nils_r2$'))
Assert-Vrai 'installation : un commit, aucun rollback' ([regex]::Matches($i, '(?m)^commit;').Count -eq 1 -and $i -notmatch '(?m)^rollback;')
foreach ($f in @('GR_A_essai.sql', 'GR_A_install.sql', 'GR_A_retrait.sql', 'GR_A_fermeture.sql')) {
    Assert-Vrai "$f : une seule transaction" ([regex]::Matches($t[$f], '(?m)^begin isolation level').Count -eq 1)
    Assert-Vrai "$f : garde G0 avant toute modification" ($t[$f].IndexOf('$nils_g0$') -gt 0 -and $t[$f].IndexOf('$nils_g0$') -lt $t[$f].IndexOf('$nils_g1$') -and $t[$f].IndexOf('create temp table') -gt $t[$f].IndexOf('$nils_g1$'))
    foreach ($tag in @([regex]::Matches($t[$f], '\$nils_[a-z0-9_]+\$') | ForEach-Object { $_.Value } | Sort-Object -Unique)) {
        Assert-Vrai "$f : delimiteur $tag apparie" (([regex]::Matches($t[$f], [regex]::Escape($tag)).Count % 2) -eq 0)
    }
}

# interdits
$interdits = [ordered]@{
    'cascade' = '\bcascade\b'; 'definition SECURITY DEFINER' = '(?m)^\s*(language\b.*)?security\s+definer'
    'reseau, planification, extension' = 'pg_net|net\.http|\bcron\.|dblink|create\s+extension|vault\.|https?://'
    'objets hors lot' = 'nils_comprehension_obs|exercices_golf|kg_intention|kg_graphe_actif|kg_secteur_branche|public\.kg_usage|kg_apparier|supervision\.v_|create\s+(or\s+replace\s+)?view'
    'comptes' = 'comptes_test|conducteur_comptes'; 'courriel' = '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}'
    'gestion de roles' = '\b(create|alter|drop)\s+role\b|\bpassword\b'
}
# Les ordres SQL sont cherches hors des litteraux de donnees ($nils_kg$) ; secrets et courriels le sont sur le texte entier.
foreach ($f in $noms) {
    $hors = [regex]::Replace($t[$f], '(?s)\$nils_kg\$.*?\$nils_kg\$', '')
    foreach ($k in $interdits.Keys) {
        $cible = $hors
        if ($k -ceq 'courriel' -or $k -ceq 'comptes') { $cible = $t[$f] }
        Assert-Vrai "$f : $k absent" ($cible -notmatch ('(?i)' + $interdits[$k]))
    }
}
"info  mentions de exercices_golf dans les donnees embarquees (installation) : $([regex]::Matches($t['GR_A_install.sql'], 'exercices_golf').Count)"
foreach ($f in @('GR_A_essai.sql', 'GR_A_install.sql', 'GR_A_retrait.sql', 'GR_A_fermeture.sql')) {
    $touche = @($t[$f] -split "`n" | Where-Object { $_ -match '^\s*(alter|update|insert into public|delete|drop|grant|revoke|create (trigger|policy)|truncate|comment)\b' -and $_ -match 'kg_reglage|nils_orch_etat' })
    Assert-Vrai "$f : aucun ordre de modification sur kg_reglage ni nils_orch_etat" ($touche.Count -eq 0)
}
Assert-Vrai 'fidelite : ne lit ni kg_reglage ni nils_orch_etat' (@($t['GR_A_fidelite.sql'] -split "`n" | Where-Object { $_ -notmatch '^--' -and $_ -match 'kg_reglage|nils_orch_etat' }).Count -eq 0)
$sansCom = (@($t['GR_A_fidelite.sql'] -split "`n" | Where-Object { $_ -notmatch '^--' }) -join "`n").Trim()
Assert-Vrai 'fidelite : une seule instruction en lecture' ([regex]::Matches($sansCom, ';').Count -eq 1 -and $sansCom.EndsWith(';') -and $sansCom -notmatch '(?im)^\s*(insert|update|delete|alter|create|drop|grant|revoke)\b')

# sources et fonctions reprises sans reecriture
foreach ($s in @('kg_noeud', 'kg_lien', 'kg_exercice', 'kg_ontologie', 'kg_nils_reglages')) {
    $src = (Read-Texte (Join-Path $Depot "graphes_valides_eos\$s.json")).Replace("`r`n", "`n").Trim()
    Assert-Vrai "installation : $s.json embarque tel quel" ($i.Contains('$nils_kg$' + $src + '$nils_kg$'))
}
$md5 = @('f09a4723edd1ec30a8452d1d43a9e245', '05ae0ed9e58a8fc9351898dcf2597558', '34432b3ccd9aff6030138cb532fcafe6')
foreach ($s in @('kg_niveau', 'kg_classer_exercices', 'kg_consulter', 'kg_marquer_doublon', 'kg_controle_plafond', 'kg_journaliser')) {
    $src = Read-Texte (Join-Path $Depot "sql_deployes_eos\fonctions\$s.sql")
    $nl = $src.IndexOf("`n")
    $md5 += [regex]::Match($src.Substring(0, $nl), 'md5\(def\)=([0-9a-f]{32})').Groups[1].Value
    Assert-Vrai "installation : texte exact de $s" ($i.Contains($src.Substring($nl + 1).TrimEnd("`n") + "`n"))
}
foreach ($f in $noms) {
    $hex = @([regex]::Matches($t[$f], '(?<![0-9a-fA-F])[0-9a-fA-F]{24,}(?![0-9a-fA-F])') | ForEach-Object { $_.Value } | Sort-Object -Unique)
    $autres = @($hex | Where-Object { $md5 -cnotcontains $_ })
    Assert-Vrai "$f : aucune longue chaine hexadecimale hors empreintes attendues ($($autres.Count))" ($autres.Count -eq 0)
}
$uuid = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'
$liens = Read-Texte (Join-Path $Depot 'graphes_valides_eos\kg_lien.json')
$horsRef = @([regex]::Matches($i, $uuid)).Count - @([regex]::Matches($liens, $uuid)).Count - @([regex]::Matches((Read-Texte (Join-Path $Depot 'graphes_valides_eos\kg_noeud.json')), $uuid)).Count - @([regex]::Matches((Read-Texte (Join-Path $Depot 'graphes_valides_eos\kg_exercice.json')), $uuid)).Count
Assert-Vrai 'installation : aucun UUID hors des sources du graphe' ($horsRef -eq 0)
$uuidHorsCible = @($liens -split "`n" | Where-Object { $_ -match $uuid -and $_ -notmatch '^\s*"cible_ref"' })
"info  UUID dans kg_lien.json : $(@([regex]::Matches($liens, $uuid)).Count), lignes hors champ cible_ref : $($uuidHorsCible.Count)"

# parametrage L-1 : variantes
$base = Read-Texte (Join-Path $ici 'GR_A_etat_L1.json')
function Test-Garde([string]$texte, [string]$tag, [string]$valeur) {
    return [regex]::IsMatch($texte, ('(?s)do \$' + $tag + '\$\nbegin\n  if not ' + $valeur + ' then\n    raise exception.*?\$' + $tag + '\$;'))
}
$etat = $base | ConvertFrom-Json
Assert-Vrai 'etat livre : L-1 integre et source citee' ($etat.l1_integree -eq $true -and [bool]$etat.source_l1)
Assert-Vrai 'etat livre : role du connecteur et piece du mandat (D-241)' ($etat.role_c8 -ceq 'n8n_recette_eos' -and $etat.source_role_c8.StartsWith('SEC-GR-REVUE'))
foreach ($f in @('GR_A_essai.sql', 'GR_A_install.sql', 'GR_A_retrait.sql', 'GR_A_fermeture.sql')) {
    Assert-Vrai "$f : aucun role fictif" (-not $t[$f].Contains('gr_a_role_c8_non_etabli'))
    Assert-Vrai "$f : garde G0 (L-1) ouverte" (Test-Garde $t[$f] 'nils_g0' 'true')
    if (-not $etat.role_c8) {
        Assert-Vrai "$f : role non etabli, garde G0b fermee avant G1" ((Test-Garde $t[$f] 'nils_g0b' 'false') -and $t[$f].IndexOf('$nils_g0b$') -lt $t[$f].IndexOf('$nils_g1$') -and $t[$f].Contains('gr_a_role_c8_non_etabli'))
    } else {
        Assert-Vrai "$f : role etabli et source citee, garde G0b ouverte" ((Test-Garde $t[$f] 'nils_g0b' 'true') -and [bool]$etat.source_role_c8)
    }
}

# ecarts de L-1
$r = $t['GR_A_retrait.sql']
$premierDrop = $r.IndexOf('drop trigger ')
Assert-Vrai 'E-1 : retrait garde objectif_cellule avant tout retrait' ($r.IndexOf('from public.objectif_cellule where question_noeud is not null') -gt 0 -and $r.IndexOf('from public.objectif_cellule where question_noeud is not null') -lt $premierDrop)
Assert-Vrai 'E-1 : cle etrangere referente controlee a l etat initial et au retour' ($i.Contains('public.objectif_cellule|objectif_cellule_question_noeud_fkey|kg_noeud|aa') -and $r.Contains('public.objectif_cellule|objectif_cellule_question_noeud_fkey|kg_noeud|aa'))
Assert-Vrai 'E-2 : retrait refuse les noeuds SYNTH-NPE' ($r.IndexOf("id like 'SYNTH-NPE-%'") -gt 0 -and $r.IndexOf("id like 'SYNTH-NPE-%'") -lt $premierDrop)
Assert-Vrai 'secteurs : retrait borne a la trace, trace controlee' ($r.Contains('$nils_r1b$') -and $r.Contains('delete from public.conseil_secteurs c where c.secteur in (select secteur from gr_a_trace);'))
Assert-Vrai 'L-1 : colonne embedding ajoutee puis retiree' ($i.Contains('alter table public.kg_noeud add column embedding extensions.vector(1536);') -and $r.Contains('alter table public.kg_noeud drop column embedding;'))
Assert-Vrai 'L-1 : aucune contrainte ni index de kg_noeud recree ou retire' ($i -notmatch 'alter table public\.kg_(noeud|ontologie) (add|drop) constraint' -and $r -notmatch 'alter table public\.kg_(noeud|ontologie) (add|drop) constraint' -and -not $i.Contains('create index kg_noeud_type_secteur') -and -not $r.Contains('drop index public.kg_noeud_type_secteur'))
foreach ($f in @('GR_A_essai.sql', 'GR_A_install.sql', 'GR_A_retrait.sql', 'GR_A_fermeture.sql')) {
    $touche = @($t[$f] -split "`n" | Where-Object { $_ -match '^\s*(alter|update|insert into|delete|drop|grant|revoke|create (trigger|policy)|truncate|comment)\b' -and $_ -match 'objectif_cellule|on schema|s_npe' })
    Assert-Vrai "$f : aucun ordre sur objectif_cellule, s_npe ni sur un schema (E-6)" ($touche.Count -eq 0)
}

# notes de reglage (D-243, E-QG-1) : sans source admise, chargees a NULL et controlees
Assert-Vrai 'etat livre : aucun texte de note de reglage' ($etat.PSObject.Properties.Name -cnotcontains 'notes_reglages')
foreach ($f in @('GR_A_essai.sql', 'GR_A_install.sql')) {
    Assert-Vrai "$f : note de reglage chargee a NULL" ($t[$f].Contains("insert into public.nils_reglages (cle, valeur, note)`n select s.cle, s.valeur, null from jsonb_populate_recordset(null::public.nils_reglages, (select doc from gr_a_src where nom = 'reglages')) s;`n") -and [regex]::Matches($t[$f], 'insert into public\.nils_reglages').Count -eq 1)
    Assert-Vrai "$f : C1 refuse une note de reglage non nulle" ($t[$f].Contains("if exists (select 1 from public.nils_reglages where note is not null) then raise exception 'GR-A C1 : note de reglage non nulle.'; end if;"))
}
Assert-Vrai 'fidelite : controle des notes de reglage non nulles' ($t['GR_A_fidelite.sql'].Contains("select 'reglages : notes non nulles' as controle, '0' as attendu, (select count(*) from public.nils_reglages where note is not null)::text as obtenu"))

# lectures non prevues du connecteur (SEC-GR-REVUE paragraphe 3 point 1)
$nonLues = "array['kg_historique', 'kg_ontologie', 'conseil_secteurs']::text[]"
foreach ($f in @('GR_A_essai.sql', 'GR_A_install.sql')) {
    Assert-Vrai "$f : C3 refuse toute lecture du connecteur sur historique, ontologie, secteurs" ($t[$f].Contains("foreach t in array $nonLues loop`n    if has_any_column_privilege('n8n_recette_eos', 'public.' || t, 'SELECT') then raise exception"))
}
Assert-Vrai 'fidelite : controle des lectures non prevues du connecteur' ($t['GR_A_fidelite.sql'].Contains("unnest($nonLues) t where g.rolname = 'n8n_recette_eos' and has_any_column_privilege(g.oid, to_regclass('public.' || t), 'SELECT')"))
foreach ($f in @('GR_A_essai.sql', 'GR_A_install.sql')) {
    Assert-Vrai "$f : aucun droit au connecteur sur historique, ontologie, secteurs" ($t[$f] -notmatch '(?m)^grant [^;]*(kg_historique|kg_ontologie|conseil_secteurs)[^;]*n8n_recette_eos')
}

# fermeture des droits (proposee, separee)
$fe = $t['GR_A_fermeture.sql']
$ordres = @($fe -split "`n" | Where-Object { $_ -match '^\s*(alter|update|insert into public|delete|drop|grant|revoke|create (trigger|policy|table|function|index)|truncate|comment)\b' })
Assert-Vrai 'fermeture : onze retraits au seul connecteur, aucun autre ordre' ($ordres.Count -eq 11 -and @($ordres | Where-Object { $_ -cnotmatch '^revoke (select on table|execute on function) public\.[a-z_]+(\([^)]*\))? from n8n_recette_eos;$' }).Count -eq 0)
Assert-Vrai 'fermeture : un commit, aucun rollback' ([regex]::Matches($fe, '(?m)^commit;').Count -eq 1 -and $fe -notmatch '(?m)^rollback;')
$accordes = @($i -split "`n" | Where-Object { $_ -cmatch '^grant select on table public\.[a-z_]+ to n8n_recette_eos;$' } | ForEach-Object { $_ -replace '^grant select on table (\S+) .*$', '$1' } | Sort-Object)
$retires = @($ordres | Where-Object { $_ -cmatch '^revoke select' } | ForEach-Object { $_ -replace '^revoke select on table (\S+) .*$', '$1' } | Sort-Object)
Assert-Vrai 'fermeture : tables retirees egales aux tables accordees a l installation' ($accordes.Count -eq 8 -and ($accordes -join ',') -ceq ($retires -join ','))
Assert-Vrai 'fermeture : absente de l essai et de l installation' (-not $e.Contains('$nils_f1$') -and -not $i.Contains('$nils_f1$'))

$v = $base | ConvertFrom-Json
$v.l1_integree = $true; $v.source_l1 = 'variante de test'; $v.role_c8 = 'role_fictif_test'; $v.source_role_c8 = 'variante de test'
$v.kg_noeud.colonnes = @($v.kg_noeud.colonnes) + 'embedding:vector(1536):0'
$v.kg_noeud.contraintes = @([pscustomobject]@{ nom = 'kg_noeud_pkey'; definition = 'PRIMARY KEY (id)' })
$v.kg_noeud.droits = @('anon:SELECT', 'nils_poseidon_lecture:SELECT')
$v.kg_ontologie.rls = $false
$fv = Join-Path $Travail 'etat_variante.json'
[System.IO.File]::WriteAllText($fv, ($v | ConvertTo-Json -Depth 8), $utf8)
$d2 = Join-Path $Travail 'variante'
[void](New-Item -ItemType Directory -Force $d2)
[void](& $gen -Depot $Depot -Etat $fv -Sortie $d2)
$vi = Read-Texte (Join-Path $d2 'GR_A_install.sql')
$vr = Read-Texte (Join-Path $d2 'GR_A_retrait.sql')
Assert-Vrai 'variante : gardes G0 et G0b ouvertes' ((Test-Garde $vi 'nils_g0' 'true') -and (Test-Garde $vi 'nils_g0b' 'true') -and (Test-Garde $vr 'nils_g0b' 'true'))
Assert-Vrai 'variante : embedding present, ni ajoute ni retire' (-not $vi.Contains('add column embedding') -and -not $vr.Contains('drop column embedding'))
Assert-Vrai 'variante : cle primaire presente, ni ajoutee ni retiree' (-not $vi.Contains('add constraint kg_noeud_pkey') -and -not $vr.Contains('drop constraint kg_noeud_pkey'))
Assert-Vrai 'variante : droit anterieur rendu au retrait' ($vr.Contains('grant select on table public.kg_noeud to anon;'))
Assert-Vrai 'variante : RLS anterieure retablie' ($vr.Contains('alter table public.kg_ontologie disable row level security;'))
Assert-Vrai 'variante : role du connecteur repris' ($vi.Contains('create policy kg_noeud_lecture_c8 on public.kg_noeud for select to role_fictif_test using (statut = ''valide'');') -and -not $vi.Contains('gr_a_role_c8_non_etabli'))
function Test-Refus([string]$nom, $objet) {
    [System.IO.File]::WriteAllText($fv, ($objet | ConvertTo-Json -Depth 8), $utf8)
    $refuse = $false
    try { [void](& $gen -Depot $Depot -Etat $fv -Sortie $d2) } catch { $refuse = $true }
    Assert-Vrai $nom $refuse
}
$w = $base | ConvertFrom-Json; $w.source_l1 = ''
Test-Refus 'generateur : L-1 integre sans source refuse' $w
$w = $base | ConvertFrom-Json; $w.role_c8 = 'role_fictif_test'; $w.source_role_c8 = ''
Test-Refus 'generateur : role sans piece d etablissement refuse' $w
$w = $base | ConvertFrom-Json; $w.role_c8 = 'service_role'; $w.source_role_c8 = 'x'
Test-Refus 'generateur : service_role refuse' $w
$w = $base | ConvertFrom-Json; $w.kg_noeud.colonnes = @('id:uuid:1')
Test-Refus 'generateur : type initial divergent refuse' $w
$w = $base | ConvertFrom-Json; $w.role_c8 = ''; $w.source_role_c8 = ''
[System.IO.File]::WriteAllText($fv, ($w | ConvertTo-Json -Depth 8), $utf8)
[void](& $gen -Depot $Depot -Etat $fv -Sortie $d2)
foreach ($f in @('GR_A_install.sql', 'GR_A_fermeture.sql')) {
    Assert-Vrai "variante role non etabli : $f, garde G0b fermee" (Test-Garde (Read-Texte (Join-Path $d2 $f)) 'nils_g0b' 'false')
}
$w = $base | ConvertFrom-Json; $w.l1_integree = $false
[System.IO.File]::WriteAllText($fv, ($w | ConvertTo-Json -Depth 8), $utf8)
[void](& $gen -Depot $Depot -Etat $fv -Sortie $d2)
Assert-Vrai 'variante L-1 non integre : garde G0 fermee' (Test-Garde (Read-Texte (Join-Path $d2 'GR_A_install.sql')) 'nils_g0' 'false')

# GR_A_fidelite face au controle de texte de pg_acces.ps1, operation lire (fonction statique : ni connexion, ni parametres, ni psql).
# Charge en dernier : le fichier commun definit ses propres variables de script.
$fidelite = $t['GR_A_fidelite.sql']
Assert-Vrai 'fidelite : longueur admise par lire (100000 caracteres au plus)' ($fidelite.Length -le 100000)
. (Join-Path $ici '..\..\..\outils\pg_acces_commun.ps1')
$motif = ''
try { Test-PgTexteSql -Texte $fidelite -Operation 'lire' } catch { $motif = [string]$_.Exception.Message }
Assert-Vrai "fidelite : texte admis par le controle de lire $motif" ($motif -eq '')

"Total : $($script:n) controles, $($script:ko) echec(s)."
if ($script:ko -gt 0) { exit 1 }

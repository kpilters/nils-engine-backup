# tests_statiques_GR_FID2.ps1 : controles sur le TEXTE du controle complementaire. Local : aucun PostgreSQL, aucun reseau, aucun git.
# -Travail : dossier temporaire neuf ou vide. N'ecrit que dans ce dossier. Fichier ASCII.
param([Parameter(Mandatory = $true)][string]$Travail)
$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding($false, $true)
$ici = $PSScriptRoot
$gen = Join-Path $ici 'generer_GR_FID2.ps1'
$install = Join-Path $ici '..\scripts\GR_A_install.sql'
$racine = [System.IO.Path]::GetFullPath((Join-Path $ici '..\..\..'))
$script:ko = 0
$script:n = 0
function Assert-Vrai([string]$nom, [bool]$ok) {
    $script:n++
    if ($ok) { "ok    $nom" } else { $script:ko++; "ECHEC $nom" }
}
function Get-Sha([string]$t) {
    $h = [System.Security.Cryptography.SHA256]::Create()
    try { return (([System.BitConverter]::ToString($h.ComputeHash($utf8.GetBytes($t)))) -replace '-', '').ToLower() } finally { $h.Dispose() }
}
if ((Test-Path -LiteralPath $Travail) -and @(Get-ChildItem -LiteralPath $Travail -Force).Count -gt 0) { throw 'Dossier de travail non vide.' }
[void](New-Item -ItemType Directory -Force $Travail)

$fSql = Join-Path $ici 'GR_FID2_fonctions.sql'
$octets = [System.IO.File]::ReadAllBytes($fSql)
$sql = $utf8.GetString($octets)
Assert-Vrai 'sql sans BOM' ($octets[0] -ne 0xEF)
Assert-Vrai 'sql ASCII, sans retour chariot' (@($octets | Where-Object { $_ -gt 127 -or $_ -eq 13 }).Count -eq 0)
Assert-Vrai 'sql sans marque de modele restante' (-not $sql.Contains('{{'))

# determinisme
[void](& $gen -Sortie $Travail)
Assert-Vrai 'sql identique a une regeneration' ([string]::Equals($utf8.GetString([System.IO.File]::ReadAllBytes((Join-Path $Travail 'GR_FID2_fonctions.sql'))), $sql, [System.StringComparison]::Ordinal))

# fichiers figes : empreintes de SEC-GR-FINAL paragraphe 2
Assert-Vrai 'GR_A_install.sql a son empreinte gelee' ((Get-FileHash -Algorithm SHA256 -LiteralPath $install).Hash -ieq '46b53b054bb660dc2312a18a8e738fe09442808a1d66e69d60e26902c7d38bf9')
Assert-Vrai 'GR_A_fidelite.sql a son empreinte gelee' ((Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $ici '..\scripts\GR_A_fidelite.sql')).Hash -ieq '52f8fc25d6d5696c6d9b225f85c280772b93b4e03ea85f7498f894fd5b75e3a2')

# pg_acces, operation lire : controle de texte de l'outil, hors connexion (fonctions seules, aucun envoi)
. (Join-Path $racine 'outils\pg_acces_commun.ps1')
$admis = $true
try { Test-PgTexteSql -Texte $sql -Operation 'lire' } catch { $admis = $false; "info  refus : $($_.Exception.Message)" }
Assert-Vrai 'lire : texte admis par Test-PgTexteSql' $admis
Assert-Vrai 'lire : moins de 100000 caracteres (P1)' ($sql.Length -le 100000)
Assert-Vrai 'lire : aucune barre oblique inverse (P9)' (-not $sql.Contains('\'))
$residu = Get-PgResidu -Texte $sql
Assert-Vrai 'une seule instruction' ($null -ne $residu -and [regex]::Matches($residu, ';').Count -eq 1 -and $residu.TrimEnd().EndsWith(';'))
Assert-Vrai 'instruction de lecture (commence par with)' ($residu.TrimStart().StartsWith('with '))
Assert-Vrai 'aucun mot d ecriture hors litteraux' ($residu -notmatch '(?i)\b(insert|update|delete|merge|alter|create|drop|grant|revoke|truncate|copy|call|do|into|lock|for\s+share)\b')
Assert-Vrai 'aucune table du graphe ni de joueur' ($residu -notmatch '(?i)kg_|nils_|conseil_|public\.')
$rel = @([regex]::Matches($residu, '(?i)\b(?:from|join)\s+(pg_[a-z_]+)\b(?!\s*\()') | ForEach-Object { $_.Groups[1].Value.ToLower() } | Sort-Object -Unique)
Assert-Vrai 'relations lues : pg_language, pg_namespace, pg_proc, pg_type' (($rel -join ',') -ceq 'pg_language,pg_namespace,pg_proc,pg_type')

# l'outil expurge la sortie : les attendus affiches et un rendu type des arguments ne doivent pas etre alteres
$litteraux = (@([regex]::Matches($sql, "'[^'\r\n]*'") | ForEach-Object { $_.Value }) -join "`n") + "`nrendu_arguments=p_cause text, p_membre text DEFAULT NULL::text, p_index numeric DEFAULT NULL::numeric, p_materiel text[] DEFAULT NULL::text[]"
Assert-Vrai 'lire : attendus non alteres par l expurgation de l outil' ([string]::Equals((Hide-PgSecrets -Texte $litteraux), $litteraux, [System.StringComparison]::Ordinal))

# attendus ecrits ici a la main d'apres les entetes de la source (second chemin, independant de l'analyse du generateur)
$i = $utf8.GetString([System.IO.File]::ReadAllBytes($install))
$tx = 'pg_catalog.text'; $tab = 'pg_catalog._text'; $num = 'pg_catalog.numeric'
$trig = @{ sig = 'nargs=0 ndefauts=0 variadique=0 noms=aucun entrees=aucun tous=aucun modes=aucun'
    def = 'n=0 noeuds=aucun types=aucun nuls=aucun'; ret = 'type=pg_catalog.trigger ensemble=false colonnes=aucun'; lang = 'plpgsql'; vol = 'v'; lignes = 0 }
$att = [ordered]@{
    kg_niveau = @{ sig = "nargs=3 ndefauts=1 variadique=0 noms=p_membre,p_levier,p_index,niveau,source,jours_probants entrees=$tx,$tx,$num tous=$tx,$tx,$num,$tx,$tx,pg_catalog.int4 modes=i,i,i,t,t,t"
        def = "n=1 noeuds=CONST types=$num nuls=true"; ret = "type=pg_catalog.record ensemble=true colonnes=niveau:$tx,source:$tx,jours_probants:pg_catalog.int4"; lang = 'sql'; vol = 's'; lignes = 1000 }
    kg_classer_exercices = @{ sig = "nargs=5 ndefauts=4 variadique=0 noms=p_cause,p_membre,p_lieu,p_index,p_materiel,exercice_id,libelle,rang,adequation,niveau_joueur,niveau_ok,historique,variante,dernier_offert entrees=$tx,$tx,$tx,$num,$tab tous=$tx,$tx,$tx,$num,$tab,$tx,$tx,pg_catalog.int4,$num,$tx,pg_catalog.bool,$tx,$tx,pg_catalog.timestamptz modes=i,i,i,i,i,t,t,t,t,t,t,t,t,t"
        def = "n=4 noeuds=CONST,CONST,CONST,CONST types=$tx,$tx,$num,$tab nuls=true,true,true,true"; ret = "type=pg_catalog.record ensemble=true colonnes=exercice_id:$tx,libelle:$tx,rang:pg_catalog.int4,adequation:$num,niveau_joueur:$tx,niveau_ok:pg_catalog.bool,historique:$tx,variante:$tx,dernier_offert:pg_catalog.timestamptz"; lang = 'sql'; vol = 's'; lignes = 1000 }
    kg_consulter = @{ sig = "nargs=8 ndefauts=6 variadique=0 noms=p_intention,p_symptome,p_causes,p_questions_posees,p_membre,p_lieu,p_index,p_materiel entrees=$tx,$tx,$tab,$tab,$tx,$tx,$num,$tab tous=aucun modes=aucun"
        def = "n=6 noeuds=CONST,CONST,CONST,CONST,CONST,CONST types=$tab,$tab,$tx,$tx,$num,$tab nuls=true,true,true,true,true,true"; ret = 'type=pg_catalog.jsonb ensemble=false colonnes=aucun'; lang = 'plpgsql'; vol = 's'; lignes = 0 }
    kg_marquer_doublon = $trig; kg_controle_plafond = $trig; kg_journaliser = $trig
}
foreach ($nom in $att.Keys) {
    $e = $att[$nom]
    $m = [regex]::Match($i, "(?s)texte de $nom different")
    $z = $i.LastIndexOf('$nils_src$', $m.Index, [System.StringComparison]::Ordinal)
    $k = $i.LastIndexOf('$nils_src$', $z - 1, [System.StringComparison]::Ordinal) + 10
    $corps = $i.Substring($k, $z - $k)
    $b = $sql.IndexOf("('$nom',", [System.StringComparison]::Ordinal)
    Assert-Vrai "$nom : bloc d attendus present" ($b -gt 0)
    $v = @([regex]::Matches($sql.Substring($b, $sql.IndexOf("')", $b) - $b + 2), "'([^']*)'") | ForEach-Object { $_.Groups[1].Value })
    Assert-Vrai "$nom : dix valeurs" ($v.Count -eq 10)
    Assert-Vrai "$nom : sha256 du corps C2" ($v[2] -ceq (Get-Sha $corps) -and $v[1].EndsWith("sha256=$($v[2])"))
    Assert-Vrai "$nom : octets, caracteres, lignes" ($v[1].StartsWith("octets=$($utf8.GetByteCount($corps)) car=$($corps.Length) cr=0 lf=$($corps.Split([char]10).Count - 1) "))
    Assert-Vrai "$nom : sha256 de la forme CRLF, distinct" ($v[3] -ceq (Get-Sha ($corps -replace "`n", "`r`n")) -and $v[3] -cne $v[2])
    Assert-Vrai "$nom : empreintes de lignes" ($v[9].Split(',').Count -eq $corps.Split([char]10).Count)
    Assert-Vrai "$nom : signature" ($v[4] -ceq $e.sig)
    Assert-Vrai "$nom : valeurs par defaut" ($v[5] -ceq $e.def)
    Assert-Vrai "$nom : retour" ($v[6] -ceq $e.ret)
    Assert-Vrai "$nom : attributs" ($v[7] -ceq "genre=f langage=$($e.lang) volatilite=$($e.vol) strict=false secdef=false leakproof=false parallele=u cout=100 lignes=$($e.lignes) support=0 transforms=aucun config=aucun binaire=aucun corps_sql=aucun proprietaire=postgres")
    Assert-Vrai "$nom : md5 de rendu declare repris du bloc C2" ($i.Contains("if r.m <> '$($v[8])' then"))
}
Assert-Vrai 'bilan : 39 controles' ($sql.Contains("'lignes=39 conformes=39'"))
Assert-Vrai 'verdict : egalite stricte attendu/obtenu seulement' ([regex]::Matches($sql, ' as conforme\b').Count -eq 2 -and $sql.Contains('select controle, (obtenu is not distinct from attendu) as conforme, attendu, obtenu, diagnostic from lignes'))

# refus du generateur sur source alteree (copies dans -Travail)
function Test-Refus([string]$nom, [string]$texte, [bool]$avecEmpreinte, [string]$motif) {
    $f = Join-Path $Travail ($nom + '.sql')
    [System.IO.File]::WriteAllText($f, $texte, $utf8)
    $d = Join-Path $Travail ($nom + '_sortie')
    [void](New-Item -ItemType Directory -Force $d)
    $msg = ''
    try {
        if ($avecEmpreinte) { [void](& $gen -Source $f -Sortie $d -EmpreinteSource ((Get-FileHash -Algorithm SHA256 -LiteralPath $f).Hash)) }
        else { [void](& $gen -Source $f -Sortie $d) }
    } catch { $msg = $_.Exception.Message }
    Assert-Vrai "refus : $nom" ($msg -match $motif -and @(Get-ChildItem -LiteralPath $d).Count -eq 0)
}
function Edit-Unique([string]$t, [string]$de, [string]$vers) {
    $p = $t.IndexOf($de, [System.StringComparison]::Ordinal)
    if ($p -lt 0) { throw "Motif de mutation absent : $de" }
    return $t.Substring(0, $p) + $vers + $t.Substring($p + $de.Length)
}
Test-Refus 'empreinte_source' ($i + ' ') $false 'empreinte qualifiee'
$q = "p_index numeric DEFAULT NULL::numeric)`n RETURNS TABLE(niveau"
Test-Refus 'security_definer' (Edit-Unique $i " STABLE`nAS" " STABLE`n SECURITY DEFINER`nAS") $true 'non prevue'
Test-Refus 'strict' (Edit-Unique $i " STABLE`nAS" " STABLE`n STRICT`nAS") $true 'non prevue'
Test-Refus 'set_config_fonction' (Edit-Unique $i " STABLE`nAS" " STABLE`n SET search_path TO 'public'`nAS") $true 'non prevue'
Test-Refus 'defaut_non_nul' (Edit-Unique $i $q "p_index numeric DEFAULT 0)`n RETURNS TABLE(niveau") $true 'Argument non reconnu'
Test-Refus 'proprietaire' ($i + "alter function public.kg_niveau(text, text, numeric) owner to x;`n") $true 'proprietaire'
Test-Refus 'septieme_fonction' ($i + "create function public.kg_x() returns int language sql as 'select 1';`n") $true 'different de six'
Test-Refus 'corps_divergent_de_C2' (Edit-Unique $i "interval '120 days')," "interval '121 days'),") $true 'Corps C2 different'
Test-Refus 'retour_chariot' ($i + "`r`n") $true 'Retour chariot'
Test-Refus 'saut_dans_litteral' ($i.Replace("'intention : '||p_intention", "'intention :`n'||p_intention")) $true 'Saut de ligne dans un litteral'

"bilan : $script:n controles, $script:ko echec(s)"
if ($script:ko -gt 0) { exit 1 }
exit 0

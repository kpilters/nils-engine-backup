# lire_executions_s1_commun.ps1 -- fonctions du lecteur d'executions du banc S1 (missions D-OUT-1 et D-OUT-1b, contrat D-OUT-1_contrat.md v1 amende par D-OUT-1_arbitrages.md par. 3). PowerShell 5.1. Fichier ASCII.
# A charger par "dot-sourcing" ; aucun effet a l'import : fonctions et constantes seulement. Suppose outils\n8n_acces_commun.ps1 charge dans la meme portee.
# Regles : GET seulement ; sortie construite champ par champ ; aucune chaine lue dans une execution n'est recopiee ; aucun message d'exception, corps ou
# objet d'erreur n'est affiche ni ecrit ; le noeud webhook n'est jamais lu ; workflowData et pinData ne sont jamais lus.

$script:LecVersion = 'nils.s1.lecteur@2'
# E-5 : cles fixes du bloc "forme" (diagnostic des chemins du profil). Etats ranges du moins au plus defavorable : sur plusieurs occurrences, le plus defavorable l'emporte.
$script:LecClesForme = @('data', 'resultData', 'runData', 'dernier_noeud', 'erreur_message', 'erreur_noeud_nom', 'noeud_passages', 'passage_main', 'element_json',
    'sous_execution', 'sous_execution_id', 'sous_execution_workflow', 'jetons_entree_cache_inclus', 'jetons_sortie', 'jetons_cache_lu', 'jetons_cache_ecrit')
$script:LecEtatsForme = @('non_examine', 'present', 'absent', 'type_inattendu')
$script:LecEmpreinteModule = 'd86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78'
$script:LecAgents = @('HEPHAISTOS', 'QUALYS')
$script:LecOperations = @('fenetre', 'tour')
$script:LecNatures = @('constat', 'refus_provoque', 'campagne')
$script:LecPagesMax = 20
$script:LecJsonMax = 33554432
$script:LecEntreeMax = 4194304
$script:LecLecturesAttente = 3
$script:LecAttenteSecondes = 5
$script:LecNomJournal = 'lecteur_s1_journal.jsonl'
$script:LecNomVerrou = 'lecteur_s1.lock'
$script:LecMotifWorkflow = '^[A-Za-z0-9]{1,64}\z'
$script:LecMotifExecution = '^[0-9]{1,20}\z'
$script:LecMotifCurseur = '^[A-Za-z0-9+/=_-]{1,512}\z'
$script:LecMotifGo = '^[A-Za-z0-9][A-Za-z0-9 ._:()+/-]{0,119}\z'
$script:LecMotifCampagne = '^[A-Za-z0-9_-]{1,80}\z'
$script:LecMotifFenetre = '^[A-Za-z0-9_-]{1,40}\z'
$script:LecMotifId = '^[A-Za-z0-9][A-Za-z0-9_-]{0,60}\z'
$script:LecMotifVersion = '^[A-Za-z0-9._@-]{1,60}\z'
$script:LecMotifDate = '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,7})?Z\z'

# ---------------------------------------------------------------- utilitaires

function Stop-Lec {
    # Arret a code fixe. $Type : 'refus' (code 2) ou 'tech' (code 1). Le code ne contient jamais une valeur lue.
    param([string]$Type, [string]$Code)
    $e = New-Object System.Exception($Code)
    $e.Data['lec_type'] = $Type
    $e.Data['lec_code'] = $Code
    throw $e
}

function Get-LecSha256Octets {
    param([byte[]]$Octets)
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try { $h = $sha.ComputeHash($Octets) } finally { $sha.Dispose() }
    return (([System.BitConverter]::ToString($h) -replace '-', '').ToLowerInvariant())
}

function Assert-LecModule {
    # LX-10 : le module charge doit avoir l'empreinte epinglee.
    param([string]$Fichier)
    if (-not [System.IO.File]::Exists($Fichier)) { Stop-Lec 'refus' 'module_absent' }
    if ((Get-LecSha256Octets ([System.IO.File]::ReadAllBytes($Fichier))) -cne $script:LecEmpreinteModule) { Stop-Lec 'refus' 'module_empreinte' }
}

function Assert-LecChemin {
    # Chemin absolu local, hors depot et hors dossier restreint. Controle sur le texte du chemin, avant tout acces au fichier.
    param([string]$Chemin, [string]$Code)
    if ([string]::IsNullOrEmpty($Chemin) -or $Chemin -cnotmatch '^[A-Za-z]:[\\/]' -or $Chemin.Substring(2).Contains(':')) { Stop-Lec 'refus' $Code }
    try { $plein = [System.IO.Path]::GetFullPath($Chemin) } catch { Stop-Lec 'refus' $Code }
    if (Test-N8nSousDossier -Chemin $plein -Dossier $script:DossierRestreint) { Stop-Lec 'refus' $Code }
    if (Test-N8nSousDossier -Chemin $plein -Dossier $script:DepotRacine) { Stop-Lec 'refus' $Code }
    return $plein
}

function Test-LecSansReanalyse {
    # Garde de racine de test (SEC-LEC-C5, par. 2 (b), point 3). Attributs seulement : aucun fichier n'est ouvert.
    # Chaque composant, de la racine du disque a la racine de test, doit etre un dossier present sans point de reanalyse ; les fichiers de cle et d'URL
    # doivent etre presents sans point de reanalyse. Un composant absent ou illisible leve une exception : l'appelant refuse.
    param([string]$Racine)
    $courant = [System.IO.Path]::GetPathRoot($Racine)
    $dossiers = New-Object System.Collections.ArrayList
    [void]$dossiers.Add($courant)
    foreach ($segment in $Racine.Substring($courant.Length).Split('\')) {
        if ($segment.Length -eq 0) { continue }
        $courant = [System.IO.Path]::Combine($courant, $segment)
        [void]$dossiers.Add($courant)
    }
    foreach ($d in $dossiers) {
        $a = [System.IO.File]::GetAttributes($d)
        if ($a.HasFlag([System.IO.FileAttributes]::ReparsePoint) -or -not $a.HasFlag([System.IO.FileAttributes]::Directory)) { return $false }
    }
    foreach ($nom in @($script:NomFichierCle, $script:NomFichierUrl)) {
        $a = [System.IO.File]::GetAttributes([System.IO.Path]::Combine($Racine, $nom))
        if ($a.HasFlag([System.IO.FileAttributes]::ReparsePoint)) { return $false }
    }
    return $true
}

function Assert-LecRacineTest {
    # Garde de racine de test (SEC-LEC-C5, par. 2 (b)), -ModeTest seulement, avant toute ouverture de fichier sous la racine. Refus par defaut, motif fixe, sans chemin.
    # 1. texte brut de la forme X:\ et aucun autre ':' ; 2. racine normalisee strictement sous le dossier temporaire local du compte, dont la base n'est tiree
    # ni d'un parametre ni d'une variable d'environnement TEMP ou TMP ; 3. aucun point de reanalyse (Test-LecSansReanalyse).
    param([string]$Brut)
    if ([string]::IsNullOrEmpty($Brut) -or $Brut -cnotmatch '^[A-Za-z]:\\' -or $Brut.Substring(2).Contains(':')) { Stop-Lec 'refus' 'racine_test' }
    $admise = $false
    try {
        $local = [System.Environment]::GetFolderPath('LocalApplicationData')
        if (-not [string]::IsNullOrEmpty($local)) {
            $base = [System.IO.Path]::GetFullPath($local + '\Temp').TrimEnd('\') + '\'
            $plein = [System.IO.Path]::GetFullPath($Brut).TrimEnd('\')
            if ($plein.Length -gt $base.Length -and $plein.StartsWith($base, [System.StringComparison]::OrdinalIgnoreCase)) { $admise = Test-LecSansReanalyse $plein }
        }
    } catch { $admise = $false }
    if (-not $admise) { Stop-Lec 'refus' 'racine_test' }
}

function Read-LecOctets {
    param([string]$Fichier, [string]$Code)
    if (-not [System.IO.File]::Exists($Fichier)) { Stop-Lec 'refus' $Code }
    if ((New-Object System.IO.FileInfo($Fichier)).Length -gt $script:LecEntreeMax) { Stop-Lec 'refus' $Code }
    return , ([System.IO.File]::ReadAllBytes($Fichier))
}

function ConvertFrom-LecJson {
    # Analyseur a dictionnaires sensibles a la casse (deux cles ne differant que par la casse ne font ni erreur ni confusion).
    # Toute exception de l'analyseur peut citer l'entree : l'appelant la remplace par un code fixe.
    param([string]$Texte)
    Add-Type -AssemblyName System.Web.Extensions
    $s = New-Object System.Web.Script.Serialization.JavaScriptSerializer
    $s.MaxJsonLength = $script:LecJsonMax
    $s.RecursionLimit = 200
    return , ($s.DeserializeObject($Texte))
}

function ConvertFrom-LecEntree {
    param([byte[]]$Octets, [string]$Code)
    try { $t = $script:Utf8.GetString($Octets).TrimStart([char]0xFEFF); $o = ConvertFrom-LecJson $t } catch { Stop-Lec 'refus' $Code }
    if (-not (Test-N8nObjet $o)) { Stop-Lec 'refus' $Code }
    return $o
}

function ConvertTo-LecDate {
    # Date UTC au format strict ; sinon $null.
    param($V)
    if ($V -isnot [string] -or $V -cnotmatch $script:LecMotifDate) { return $null }
    $d = [DateTimeOffset]::MinValue
    $style = [System.Globalization.DateTimeStyles]::AssumeUniversal
    if (-not [DateTimeOffset]::TryParse($V, [System.Globalization.CultureInfo]::InvariantCulture, $style, [ref]$d)) { return $null }
    return $d.UtcDateTime
}

function Format-LecDate {
    param($D)
    if ($null -eq $D) { return 'non_etabli' }
    return ([DateTime]$D).ToString('yyyy-MM-ddTHH:mm:ss.fffZ', [System.Globalization.CultureInfo]::InvariantCulture)
}

function Test-LecEntier {
    param($V, [long]$Min, [long]$Max)
    if (-not (($V -is [int]) -or ($V -is [long]))) { return $false }
    return (([long]$V -ge $Min) -and ([long]$V -le $Max))
}

function Add-LecCode {
    # Code de manque : texte fixe (et rangs) construit par le lecteur, jamais une valeur lue.
    param($Codes, [string]$Code)
    if (-not $Codes.Contains($Code)) { [void]$Codes.Add($Code) }
}

function Get-LecRang {
    param($Liste, $Nom)
    if ($Nom -is [string]) {
        $i = 0
        foreach ($n in $Liste) { $i++; if (([string]$n) -ceq $Nom) { return $i } }
    }
    return 'hors_profil'
}

function Get-LecValeurListe {
    # Rend l'element de la liste fermee egal a $V (la valeur rendue vient de la liste, jamais de la lecture) ; sinon $null.
    param($Liste, $V)
    if ($V -is [string]) { foreach ($n in $Liste) { if (([string]$n) -ceq $V) { return [string]$n } } }
    return $null
}

# ---------------------------------------------------------------- entrees

function Test-LecCles {
    param($O, [string[]]$Cles)
    if (-not (Test-N8nObjet $O)) { return $false }
    $noms = @(Get-N8nNoms $O)
    if ($noms.Count -ne $Cles.Count) { return $false }
    foreach ($k in $Cles) { if ($noms -cnotcontains $k) { return $false } }
    return $true
}

function Read-LecListe {
    # Entree fermee du contrat, paragraphe 3.
    param([byte[]]$Octets)
    $o = ConvertFrom-LecEntree $Octets 'liste_invalide'
    if (-not (Test-LecCles $o @('go_ref', 'campagne', 'version_banc', 'workflows', 'borne_basse', 'marge_s', 'fenetres'))) { Stop-Lec 'refus' 'liste_invalide' }
    $go = Get-N8nChaine $o 'go_ref'; $camp = Get-N8nChaine $o 'campagne'; $ver = Get-N8nChaine $o 'version_banc'
    if ($null -eq $go -or $go -cnotmatch $script:LecMotifGo) { Stop-Lec 'refus' 'liste_invalide' }
    if ($null -eq $camp -or $camp -cnotmatch $script:LecMotifCampagne) { Stop-Lec 'refus' 'liste_invalide' }
    if ($null -eq $ver -or $ver -cnotmatch $script:LecMotifVersion) { Stop-Lec 'refus' 'liste_invalide' }
    $w = Get-N8nBrut $o 'workflows'
    if (-not (Test-LecCles $w @('banc', 'candidat', 'appels'))) { Stop-Lec 'refus' 'liste_invalide' }
    $wf = @{}
    foreach ($k in @('banc', 'candidat', 'appels')) {
        $v = Get-N8nChaine $w $k
        if ($null -eq $v -or $v -cnotmatch $script:LecMotifWorkflow) { Stop-Lec 'refus' 'liste_invalide' }
        $wf[$k] = $v
    }
    if ($wf['banc'] -ceq $wf['candidat'] -or $wf['banc'] -ceq $wf['appels'] -or $wf['candidat'] -ceq $wf['appels']) { Stop-Lec 'refus' 'liste_invalide' }
    $bb = ConvertTo-LecDate (Get-N8nBrut $o 'borne_basse')
    $marge = Get-N8nBrut $o 'marge_s'
    if ($null -eq $bb -or -not (Test-LecEntier $marge 0 300)) { Stop-Lec 'refus' 'liste_invalide' }
    $f = Get-N8nBrut $o 'fenetres'
    if (-not (Test-N8nType $f 'tableau') -or $f.Count -lt 1 -or $f.Count -gt 50) { Stop-Lec 'refus' 'liste_invalide' }
    $fen = New-Object System.Collections.ArrayList
    foreach ($x in $f) {
        if (-not (Test-LecCles $x @('nom', 'debut', 'fin'))) { Stop-Lec 'refus' 'liste_invalide' }
        $nom = Get-N8nChaine $x 'nom'
        $d = ConvertTo-LecDate (Get-N8nBrut $x 'debut'); $fi = ConvertTo-LecDate (Get-N8nBrut $x 'fin')
        if ($null -eq $nom -or $nom -cnotmatch $script:LecMotifFenetre -or $nom -ieq 'toutes' -or $null -eq $d -or $null -eq $fi -or $fi -le $d) { Stop-Lec 'refus' 'liste_invalide' }
        foreach ($a in $fen) {
            if ($a.Nom -ieq $nom) { Stop-Lec 'refus' 'liste_invalide' }
            # Deux fenetres, marges comprises, ne se recouvrent pas : une execution appartient a une fenetre au plus.
            if ($d.AddSeconds(-$marge) -le $a.Fin.AddSeconds($marge) -and $a.Debut.AddSeconds(-$marge) -le $fi.AddSeconds($marge)) { Stop-Lec 'refus' 'liste_invalide' }
        }
        [void]$fen.Add(@{ Nom = $nom; Debut = $d; Fin = $fi })
    }
    return @{ GoRef = $go; Campagne = $camp; VersionBanc = $ver; Workflows = $wf; BorneBasse = $bb; Marge = [int]$marge; Fenetres = $fen.ToArray() }
}

function Read-LecEnvois {
    param([byte[]]$Octets, $L)
    $o = ConvertFrom-LecEntree $Octets 'envois_invalides'
    if (-not (Test-LecCles $o @('campagne', 'envois'))) { Stop-Lec 'refus' 'envois_invalides' }
    if ((Get-N8nChaine $o 'campagne') -cne $L.Campagne) { Stop-Lec 'refus' 'campagne_differente' }
    $e = Get-N8nBrut $o 'envois'
    if (-not (Test-N8nType $e 'tableau') -or $e.Count -gt 1000) { Stop-Lec 'refus' 'envois_invalides' }
    $rangs = @{}
    $liste = New-Object System.Collections.ArrayList
    foreach ($x in $e) {
        if (-not (Test-LecCles $x @('rang', 'fenetre', 'id', 'passe', 'emis_a', 'nature'))) { Stop-Lec 'refus' 'envois_invalides' }
        $rang = Get-N8nBrut $x 'rang'; $passe = Get-N8nBrut $x 'passe'
        $fn = Get-N8nChaine $x 'fenetre'; $id = Get-N8nChaine $x 'id'
        $em = ConvertTo-LecDate (Get-N8nBrut $x 'emis_a')
        $nat = Get-LecValeurListe $script:LecNatures (Get-N8nBrut $x 'nature')
        if (-not (Test-LecEntier $rang 1 100000) -or -not (Test-LecEntier $passe 1 2) -or $null -eq $em -or $null -eq $nat) { Stop-Lec 'refus' 'envois_invalides' }
        if ($null -eq $id -or $id -cnotmatch $script:LecMotifId) { Stop-Lec 'refus' 'envois_invalides' }
        if (@($L.Fenetres | Where-Object { $_.Nom -ceq $fn }).Count -ne 1) { Stop-Lec 'refus' 'envois_invalides' }
        if ($rangs.ContainsKey([int]$rang)) { Stop-Lec 'refus' 'envois_doublon' }
        $rangs[[int]$rang] = $true
        [void]$liste.Add(@{ Rang = [int]$rang; Fenetre = $fn; Id = $id; Passe = [int]$passe; EmisA = $em; Nature = $nat })
    }
    $tri = @($liste.ToArray() | Sort-Object -Property @{ Expression = { $_.Rang } })
    return , $tri
}

function Assert-LecReferenceGo {
    # Hors -ModeTest : obligatoire et egale a go_ref. Garde-fou declaratif, non une barriere.
    param([string]$Reference, [string]$GoRef, [bool]$ModeTest)
    if (-not $ModeTest -and [string]::IsNullOrEmpty($Reference)) { Stop-Lec 'refus' 'reference_go' }
    if (-not [string]::IsNullOrEmpty($Reference) -and $Reference -cne $GoRef) { Stop-Lec 'refus' 'reference_go' }
}

# ---------------------------------------------------------------- requetes (table fermee, GET seulement)

function New-LecCheminListe {
    param([string]$Workflow, [string]$Statut, $Curseur)
    if ($Workflow -cnotmatch $script:LecMotifWorkflow) { Stop-Lec 'refus' 'workflow_non_conforme' }
    if (@('', 'running', 'waiting') -cnotcontains $Statut) { Stop-Lec 'refus' 'statut_non_conforme' }
    $c = '/executions?workflowId=' + $Workflow + '&limit=250&includeData=false'
    if ($Statut) { $c += '&status=' + $Statut }
    if ($null -ne $Curseur) {
        if ($Curseur -isnot [string] -or $Curseur -cnotmatch $script:LecMotifCurseur) { Stop-Lec 'refus' 'curseur_non_conforme' }
        $c += '&cursor=' + [System.Uri]::EscapeDataString($Curseur)
    }
    return $c
}

function New-LecCheminDetail {
    param([string]$Execution)
    if ($Execution -cnotmatch $script:LecMotifExecution) { Stop-Lec 'refus' 'execution_non_conforme' }
    return ('/executions/' + $Execution + '?includeData=true')
}

function Invoke-LecGet {
    # Seul point d'emission du lecteur. Aucune relance, aucune redirection ; aucun contenu de la reponse ni de l'exception ne sort.
    param($Ctx, [string]$Chemin)
    $req = @{ Methode = 'GET'; Url = ([string]$Ctx.Base + $Chemin); Chemin = $Chemin; Corps = $null; Entetes = @{ 'X-N8N-API-KEY' = [string]$Ctx.Cle; 'Accept' = 'application/json' } }
    $Ctx.Requetes++
    $rep = $null
    try { $rep = & $Ctx.Transport $req } catch { Stop-Lec 'tech' 'connexion' }
    if ($rep -isnot [System.Collections.IDictionary]) { Stop-Lec 'tech' 'reponse_inattendue' }
    $st = $rep['Statut']
    if (-not (Test-LecEntier $st 100 999)) { Stop-Lec 'tech' 'reponse_inattendue' }
    if ($st -eq 401 -or $st -eq 403) { Stop-Lec 'tech' 'refus_instance' }
    if ($st -ge 300 -and $st -lt 400) { Stop-Lec 'tech' 'redirection' }
    if ($st -ne 200) { Stop-Lec 'tech' 'statut_inattendu' }
    $txt = $rep['Corps']
    if ($txt -isnot [string]) { Stop-Lec 'tech' 'reponse_inattendue' }
    if ($txt.Length -gt $script:LecJsonMax) { Stop-Lec 'tech' 'json_trop_grand' }
    $json = $null
    try { $json = ConvertFrom-LecJson $txt } catch { Stop-Lec 'tech' 'json_invalide' }
    if (-not (Test-N8nObjet $json)) { Stop-Lec 'tech' 'reponse_inattendue' }
    return $json
}

function Get-LecIdentifiant {
    param($V)
    if ($V -is [string]) { if ($V -cmatch $script:LecMotifExecution) { return $V }; return $null }
    if (($V -is [int]) -or ($V -is [long]) -or ($V -is [decimal])) {
        $d = [decimal]$V
        if ($d -ge 0 -and $d -eq [decimal]::Truncate($d)) {
            $s = $d.ToString('0', [System.Globalization.CultureInfo]::InvariantCulture)
            if ($s -cmatch $script:LecMotifExecution) { return $s }
        }
    }
    return $null
}

function ConvertTo-LecElement {
    # Champs d'une execution : identifiant, statut, mode, debut, fin. Rien d'autre n'est lu.
    param($Profil, $Brut, $Codes)
    $el = @{ Id = (Get-LecIdentifiant (Get-N8nBrut $Brut 'id')); Statut = $null; Mode = $null; Debut = $null; Fin = $null; EnCours = $false }
    $el.Statut = Get-LecValeurListe (Get-N8nBrut $Profil 'statuts_execution') (Get-N8nBrut $Brut 'status')
    if ($null -eq $el.Statut) { Add-LecCode $Codes 'forme_inattendue:statut' }
    $el.Mode = Get-LecValeurListe (Get-N8nBrut $Profil 'modes_execution') (Get-N8nBrut $Brut 'mode')
    if ($null -eq $el.Mode) { Add-LecCode $Codes 'forme_inattendue:mode' }
    if ($null -ne $el.Statut -and $null -ne (Get-LecValeurListe (Get-N8nBrut $Profil 'statuts_en_cours') $el.Statut)) { $el.EnCours = $true }
    $d = Get-N8nBrut $Brut 'startedAt'
    $el.Debut = ConvertTo-LecDate $d
    if ($null -eq $el.Debut -and ($null -ne $d -or -not $el.EnCours)) { Add-LecCode $Codes 'forme_inattendue:debut' }
    $f = Get-N8nBrut $Brut 'stoppedAt'
    $el.Fin = ConvertTo-LecDate $f
    if ($null -eq $el.Fin -and ($null -ne $f -or -not $el.EnCours)) { Add-LecCode $Codes 'forme_inattendue:fin' }
    return $el
}

function Get-LecPages {
    # Pagination jusqu'a absence de curseur ; plus de 20 pages, curseur repete ou doublon : troncature.
    param($Ctx, $Profil, [string]$Workflow, [string]$Statut, $Codes, $Troncatures)
    $elements = New-Object System.Collections.ArrayList
    $vus = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
    $curseurs = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
    $illisibles = 0
    $curseur = $null
    $page = 0
    while ($true) {
        $json = Invoke-LecGet $Ctx (New-LecCheminListe -Workflow $Workflow -Statut $Statut -Curseur $curseur)
        $page++
        $Ctx.Pages++
        $data = Get-N8nBrut $json 'data'
        if (-not (Test-N8nType $data 'tableau')) { Stop-Lec 'tech' 'reponse_inattendue' }
        foreach ($x in $data) {
            if (-not (Test-N8nObjet $x) -or (Get-N8nChaine $x 'workflowId') -cne $Workflow) { Stop-Lec 'refus' 'workflow_different' }
            $el = ConvertTo-LecElement $Profil $x $Codes
            if ($null -eq $el.Id) { $illisibles++; Add-LecCode $Codes 'forme_inattendue:identifiant'; continue }
            if (-not $vus.Add($el.Id)) { Add-LecCode $Troncatures 'troncature:doublon'; continue }
            [void]$elements.Add($el)
        }
        $suivant = Get-N8nBrut $json 'nextCursor'
        if ($null -eq $suivant -or (($suivant -is [string]) -and $suivant -ceq '')) { break }
        if ($suivant -isnot [string]) { Stop-Lec 'refus' 'curseur_non_conforme' }
        if (-not $curseurs.Add($suivant)) { Add-LecCode $Troncatures 'troncature:curseur_repete'; break }
        if ($page -ge $script:LecPagesMax) { Add-LecCode $Troncatures 'troncature:pages'; break }
        $curseur = $suivant
    }
    return @{ Elements = $elements; Illisibles = $illisibles }
}

function Get-LecExecutions {
    # Liste d'une cible, puis les memes avec status=running et status=waiting.
    param($Ctx, $Profil, [string]$Workflow, $Codes, $Troncatures)
    $base = Get-LecPages $Ctx $Profil $Workflow '' $Codes $Troncatures
    $parId = New-Object 'System.Collections.Generic.Dictionary[string,object]' ([System.StringComparer]::Ordinal)
    $tous = New-Object System.Collections.ArrayList
    foreach ($el in $base.Elements) { $parId[$el.Id] = $el; [void]$tous.Add($el) }
    $illisibles = $base.Illisibles
    foreach ($s in @('running', 'waiting')) {
        $r = Get-LecPages $Ctx $Profil $Workflow $s $Codes $Troncatures
        $illisibles += $r.Illisibles
        foreach ($el in $r.Elements) {
            if ($parId.ContainsKey($el.Id)) { $parId[$el.Id].EnCours = $true }
            else { $el.EnCours = $true; $parId[$el.Id] = $el; [void]$tous.Add($el) }
        }
    }
    return @{ Tous = $tous.ToArray(); ParId = $parId; Illisibles = $illisibles }
}

function Get-LecDetail {
    param($Ctx, $Profil, [string]$Execution, [string]$Workflow, $Codes)
    $json = Invoke-LecGet $Ctx (New-LecCheminDetail $Execution)
    if ((Get-N8nChaine $json 'workflowId') -cne $Workflow) { Stop-Lec 'refus' 'workflow_different' }
    if ((Get-LecIdentifiant (Get-N8nBrut $json 'id')) -cne $Execution) { Stop-Lec 'tech' 'reponse_inattendue' }
    $data = Get-N8nBrut $json 'data'
    if ($data -is [string]) { Stop-Lec 'tech' 'data_format_texte' }
    $d = @{ Element = $null; ResultData = $null; RunData = $null; Lisible = $false; DataPresent = (Test-N8nProp $json 'data'); Data = $null }
    $d.Data = $data
    $d.Element = ConvertTo-LecElement $Profil $json $Codes
    if (Test-N8nType $data 'objet') {
        $rd = Get-N8nBrut $data 'resultData'
        if (Test-N8nType $rd 'objet') {
            $run = Get-N8nBrut $rd 'runData'
            if (Test-N8nType $run 'objet') { $d.ResultData = $rd; $d.RunData = $run; $d.Lisible = ($null -ne $d.Element.Statut) }
        }
    }
    return $d
}

function Get-LecDetailAttente {
    # Seule attente admise (operation tour) : execution encore en cours, trois lectures au plus a 5 s.
    param($Ctx, $Profil, [string]$Execution, [string]$Workflow, $Codes)
    $n = 0
    while ($true) {
        $locaux = New-Object System.Collections.ArrayList
        $d = Get-LecDetail $Ctx $Profil $Execution $Workflow $locaux
        $n++
        if (-not $d.Element.EnCours -or $n -ge $script:LecLecturesAttente) { break }
        Start-Sleep -Seconds $script:LecAttenteSecondes
    }
    foreach ($c in $locaux) { Add-LecCode $Codes $c }
    return $d
}

# ---------------------------------------------------------------- lecture des noeuds listes

function Get-LecPassages {
    # Passages d'un noeud LISTE (par son nom). Presence testee sur le nom seul.
    param($RunData, [string]$Noeud)
    if (-not (Test-N8nProp $RunData $Noeud)) { return @{ Present = $false; Lisible = $true; Passages = @() } }
    $v = Get-N8nBrut $RunData $Noeud
    if (-not (Test-N8nType $v 'tableau') -or $v.Count -eq 0) { return @{ Present = $true; Lisible = $false; Passages = @() } }
    foreach ($p in $v) { if (-not (Test-N8nObjet $p)) { return @{ Present = $true; Lisible = $false; Passages = @() } } }
    return @{ Present = $true; Lisible = $true; Passages = $v }
}

function Get-LecItems {
    # Champs json des elements de la premiere sortie d'un passage ; $null si illisible.
    param($Passage)
    $main = Get-N8nBrut (Get-N8nBrut $Passage 'data') 'main'
    if (-not (Test-N8nType $main 'tableau') -or $main.Count -lt 1) { return $null }
    $b = $main[0]
    if ($null -eq $b) { return , @() }
    if (-not ($b -is [System.Array])) { return $null }
    $l = New-Object System.Collections.ArrayList
    foreach ($i in $b) {
        $j = Get-N8nBrut $i 'json'
        if (-not (Test-N8nObjet $j)) { return $null }
        [void]$l.Add($j)
    }
    return , ($l.ToArray())
}

function Get-LecJson {
    # json du premier element du premier passage d'un noeud liste ; $null si absent ou illisible.
    param($RunData, [string]$Noeud)
    $p = Get-LecPassages $RunData $Noeud
    if (-not $p.Present -or -not $p.Lisible) { return $null }
    $it = Get-LecItems $p.Passages[0]
    if ($null -eq $it -or $it.Count -lt 1) { return $null }
    return $it[0]
}

function Test-LecErreurPresente {
    param($V)
    if ($null -eq $V) { return $false }
    if ($V -is [bool]) { return $V }
    if ($V -is [string]) { return ($V.Length -gt 0) }
    return $true
}

function Get-LecMessage {
    # Message servant au classement seulement ; jamais restitue.
    param($V)
    if ($V -is [string]) { return $V }
    $m = Get-N8nChaine $V 'message'
    if ($null -ne $m) { return $m }
    return ''
}

function Get-LecClasse {
    # Liste fermee. Motif non reconnu ou plusieurs motifs : autre.
    param($Profil, $Messages)
    $motifs = Get-N8nBrut $Profil 'motifs'
    $classes = New-Object System.Collections.ArrayList
    $gb = $false
    foreach ($m in $Messages) {
        $trouvees = New-Object System.Collections.ArrayList
        foreach ($c in (Get-N8nNoms $motifs)) {
            $liste = Get-N8nBrut $motifs $c
            foreach ($x in $liste) {
                if ($x -is [string] -and $x.Length -gt 0 -and ([string]$m).IndexOf($x, [System.StringComparison]::Ordinal) -ge 0) {
                    Add-LecCode $trouvees $c
                    if ('garde_budget' -ceq $c) { $gb = $true }
                }
            }
        }
        if ($trouvees.Count -eq 1) {
            $v = Get-LecValeurListe (Get-N8nBrut $Profil 'classes_erreur') $trouvees[0]
            if ($null -eq $v) { $v = 'autre' }
            Add-LecCode $classes $v
        } else { Add-LecCode $classes 'autre' }
    }
    $classe = 'autre'
    if ($classes.Count -eq 1) { $classe = [string]$classes[0] }
    return @{ Classe = $classe; GardeBudget = $gb }
}

function Get-LecErreur {
    # Presence d'erreur, classe, garde_budget, rang du noeud en erreur. $Noeuds : liste du profil ; $Message : noeuds dont l'erreur peut etre lue ; $Continue : noeuds en continueRegularOutput.
    param($Profil, $Detail, $Noeuds, $Message, $Continue, $Codes)
    if (-not $Detail.Lisible) {
        $p = 'non_etabli'
        if ('error' -ceq $Detail.Element.Statut -or 'crashed' -ceq $Detail.Element.Statut) { $p = $true }
        return @{ Presente = $p; Classe = 'non_etabli'; GardeBudget = 'non_etabli'; Rang = 'non_etabli'; Messages = @() }
    }
    $msgs = New-Object System.Collections.ArrayList
    $presente = $false
    $nomErreur = $null
    $rde = Get-N8nBrut $Detail.ResultData 'error'
    if (Test-LecErreurPresente $rde) {
        $presente = $true
        [void]$msgs.Add((Get-LecMessage $rde))
        $nomErreur = Get-N8nChaine (Get-N8nBrut $rde 'node') 'name'
    }
    foreach ($nom in $Message) {
        $p = Get-LecPassages $Detail.RunData $nom
        if (-not $p.Present) { continue }
        if (-not $p.Lisible) { Add-LecCode $Codes 'forme_inattendue:passages'; continue }
        foreach ($pa in $p.Passages) {
            $e = Get-N8nBrut $pa 'error'
            if (Test-LecErreurPresente $e) { $presente = $true; [void]$msgs.Add((Get-LecMessage $e)); if ($null -eq $nomErreur) { $nomErreur = $nom } }
            if ($Continue -ccontains $nom) {
                $items = Get-LecItems $pa
                if ($null -eq $items) { if (-not (Test-LecErreurPresente $e)) { Add-LecCode $Codes 'forme_inattendue:elements' }; continue }
                foreach ($j in $items) {
                    $ej = Get-N8nBrut $j 'error'
                    if (Test-LecErreurPresente $ej) { $presente = $true; [void]$msgs.Add((Get-LecMessage $ej)); if ($null -eq $nomErreur) { $nomErreur = $nom } }
                }
            }
        }
    }
    if ('error' -ceq $Detail.Element.Statut -or 'crashed' -ceq $Detail.Element.Statut) { $presente = $true }
    if (-not $presente) { return @{ Presente = $false; Classe = 'aucune'; GardeBudget = $false; Rang = $null; Messages = @() } }
    if ($null -eq $nomErreur) { $nomErreur = Get-N8nChaine $Detail.ResultData 'lastNodeExecuted' }
    $c = Get-LecClasse $Profil $msgs
    return @{ Presente = $true; Classe = $c.Classe; GardeBudget = $c.GardeBudget; Rang = (Get-LecRang $Noeuds $nomErreur); Messages = $msgs.ToArray() }
}

# ---------------------------------------------------------------- forme (E-5) : presence et type des chemins du profil ; aucun nom ni valeur lus ne sortent

function Resolve-LecChemin {
    # Suit un chemin du profil. Etat : present, absent, type_inattendu (un intermediaire n'est pas un objet).
    param($Objet, $Chemin)
    $o = $Objet
    foreach ($k in $Chemin) {
        if (-not (Test-N8nObjet $o)) { return @{ Etat = 'type_inattendu'; Valeur = $null } }
        if (-not (Test-N8nProp $o $k)) { return @{ Etat = 'absent'; Valeur = $null } }
        $o = Get-N8nBrut $o $k
    }
    return @{ Etat = 'present'; Valeur = $o }
}

function Test-LecNombreJetons {
    param($V)
    if (-not (($V -is [int]) -or ($V -is [long]) -or ($V -is [decimal]) -or ($V -is [double]))) { return $false }
    return (($V -ge 0) -and ($V -le 1000000000000) -and ([Math]::Floor([double]$V) -eq [double]$V))
}

function New-LecForme {
    $f = [ordered]@{}
    foreach ($k in $script:LecClesForme) { $f[$k] = 'non_examine' }
    return $f
}

function Set-LecForme {
    param($Forme, [string]$Cle, [string]$Etat)
    if ([array]::IndexOf($script:LecEtatsForme, $Etat) -gt [array]::IndexOf($script:LecEtatsForme, [string]$Forme[$Cle])) { $Forme[$Cle] = $Etat }
}

function Set-LecFormeChamp {
    # Champ d'un objet : note son etat ; rend $true seulement s'il est present et du type attendu (objet, chaine).
    param($Forme, [string]$Cle, $Objet, [string]$Nom, [string]$Type)
    if (-not (Test-N8nProp $Objet $Nom)) { Set-LecForme $Forme $Cle 'absent'; return $false }
    $v = Get-N8nBrut $Objet $Nom
    if (-not (Test-N8nType $v $Type)) { Set-LecForme $Forme $Cle 'type_inattendu'; return $false }
    Set-LecForme $Forme $Cle 'present'
    return $true
}

function Get-LecForme {
    # Types et presence seulement. Le noeud declencheur (webhook du banc, entree du candidat) n'est jamais lu.
    param($Profil, $Detail, [string]$Role)
    $f = New-LecForme
    if ($null -eq $Detail) { return $f }
    if (-not $Detail.DataPresent) { Set-LecForme $f 'data' 'absent'; return $f }
    $data = $Detail.Data
    if (-not (Test-N8nObjet $data)) { Set-LecForme $f 'data' 'type_inattendu'; return $f }
    Set-LecForme $f 'data' 'present'
    if (-not (Set-LecFormeChamp $f 'resultData' $data 'resultData' 'objet')) { return $f }
    $rd = Get-N8nBrut $data 'resultData'
    [void](Set-LecFormeChamp $f 'dernier_noeud' $rd 'lastNodeExecuted' 'chaine')
    $e = Get-N8nBrut $rd 'error'
    if ($null -ne $e) {
        if (-not (Test-N8nObjet $e)) { Set-LecForme $f 'erreur_message' 'type_inattendu' }
        else {
            [void](Set-LecFormeChamp $f 'erreur_message' $e 'message' 'chaine')
            if (-not (Test-N8nProp $e 'node')) { Set-LecForme $f 'erreur_noeud_nom' 'absent' }
            else {
                $n = Get-N8nBrut $e 'node'
                if (-not (Test-N8nObjet $n)) { Set-LecForme $f 'erreur_noeud_nom' 'type_inattendu' }
                else { [void](Set-LecFormeChamp $f 'erreur_noeud_nom' $n 'name' 'chaine') }
            }
        }
    } elseif ('error' -ceq $Detail.Element.Statut -or 'crashed' -ceq $Detail.Element.Statut) { Set-LecForme $f 'erreur_message' 'absent' }
    if (-not (Set-LecFormeChamp $f 'runData' $rd 'runData' 'objet')) { return $f }
    $run = Get-N8nBrut $rd 'runData'

    $noeuds = @(); $appelants = @(); $modeles = @()
    if ('banc' -ceq $Role) {
        $pb = Get-N8nBrut $Profil 'banc'
        $noeuds = Get-N8nBrut $pb 'noeuds_message'
        $appelants = @(Get-N8nChaine $pb 'appel_candidat')
    } elseif ('candidat' -ceq $Role) {
        $pc = Get-N8nBrut $Profil 'candidat'
        $decl = Get-N8nChaine $pc 'declencheur'
        $noeuds = @((Get-N8nBrut $pc 'noeuds') | Where-Object { $_ -cne $decl })
        $appelants = Get-N8nBrut $pc 'noeuds_appels'
        $modeles = Get-N8nBrut $pc 'noeuds_modele'
    } else { $noeuds = Get-N8nBrut (Get-N8nBrut $Profil 'appels') 'noeuds' }
    if (@($noeuds).Count -eq 0) { return $f }

    $ch = Get-N8nBrut $Profil 'chemins'
    $sousChemin = Get-N8nBrut $ch 'sous_execution'
    $trouves = 0
    foreach ($nom in $noeuds) {
        if (-not (Test-N8nProp $run $nom)) { continue }
        $trouves++
        $p = Get-LecPassages $run $nom
        if (-not $p.Lisible) { Set-LecForme $f 'noeud_passages' 'type_inattendu'; continue }
        Set-LecForme $f 'noeud_passages' 'present'
        foreach ($pa in $p.Passages) {
            if (Set-LecFormeChamp $f 'passage_main' $pa 'data' 'objet') {
                $dp = Get-N8nBrut $pa 'data'
                if (-not (Test-N8nProp $dp 'main')) { Set-LecForme $f 'passage_main' 'absent' }
                else {
                    $main = Get-N8nBrut $dp 'main'
                    if (-not (Test-N8nType $main 'tableau') -or $main.Count -lt 1) { Set-LecForme $f 'passage_main' 'type_inattendu' }
                    elseif ($null -ne $main[0]) {
                        if (-not ($main[0] -is [System.Array])) { Set-LecForme $f 'passage_main' 'type_inattendu' }
                        else {
                            foreach ($it in $main[0]) {
                                if (-not (Test-N8nObjet $it)) { Set-LecForme $f 'element_json' 'type_inattendu' }
                                else { [void](Set-LecFormeChamp $f 'element_json' $it 'json' 'objet') }
                            }
                        }
                    }
                }
            }
            if ($appelants -ccontains $nom -and $null -ne $sousChemin) {
                $s = Resolve-LecChemin $pa $sousChemin
                if ('present' -cne $s.Etat) { Set-LecForme $f 'sous_execution' $s.Etat }
                elseif (-not (Test-N8nObjet $s.Valeur)) { Set-LecForme $f 'sous_execution' 'type_inattendu' }
                else {
                    Set-LecForme $f 'sous_execution' 'present'
                    $cleId = Get-N8nChaine $ch 'sous_execution_id'
                    if (-not (Test-N8nProp $s.Valeur $cleId)) { Set-LecForme $f 'sous_execution_id' 'absent' }
                    elseif ($null -eq (Get-LecIdentifiant (Get-N8nBrut $s.Valeur $cleId))) { Set-LecForme $f 'sous_execution_id' 'type_inattendu' }
                    else { Set-LecForme $f 'sous_execution_id' 'present' }
                    [void](Set-LecFormeChamp $f 'sous_execution_workflow' $s.Valeur (Get-N8nChaine $ch 'sous_execution_workflow') 'chaine')
                }
            }
            if ($modeles -ccontains $nom) {
                # Memes passages que l'extraction des jetons : un passage en erreur ou sans reponse unique n'est pas examine.
                $items = Get-LecItems $pa
                if ($null -eq $items -or $items.Count -ne 1 -or (Test-LecErreurPresente (Get-N8nBrut $pa 'error')) -or (Test-LecErreurPresente (Get-N8nBrut $items[0] 'error'))) { continue }
                foreach ($champ in @('jetons_entree_cache_inclus', 'jetons_sortie', 'jetons_cache_lu', 'jetons_cache_ecrit')) {
                    $etat = 'absent'
                    foreach ($chemin in (Get-N8nBrut $ch $champ)) {
                        $x = Resolve-LecChemin $items[0] $chemin
                        if ('present' -ceq $x.Etat -and (Test-LecNombreJetons $x.Valeur)) { $etat = 'present'; break }
                        if ('absent' -cne $x.Etat) { $etat = 'type_inattendu' }
                    }
                    Set-LecForme $f $champ $etat
                }
            }
        }
    }
    if ($trouves -eq 0) { Set-LecForme $f 'noeud_passages' 'absent' }
    return $f
}

function New-LecBlocExecution {
    param($Element, [string]$Role, $Erreur, [bool]$Lisible, $Forme)
    if ($null -eq $Forme) { $Forme = New-LecForme }
    $b = [ordered]@{
        identifiant = $Element.Id; role = $Role; lisible = $Lisible; statut = $Element.Statut; mode = $Element.Mode
        debut = (Format-LecDate $Element.Debut); fin = (Format-LecDate $Element.Fin)
        erreur_presente = 'non_etabli'; classe_erreur = 'non_etabli'; garde_budget = 'non_etabli'; rang_noeud_erreur = 'non_etabli'
        forme = $Forme
    }
    if ($null -ne $Erreur) { $b['erreur_presente'] = $Erreur.Presente; $b['classe_erreur'] = $Erreur.Classe; $b['garde_budget'] = $Erreur.GardeBudget; $b['rang_noeud_erreur'] = $Erreur.Rang }
    return $b
}

# ---------------------------------------------------------------- banc

function Test-LecClesConnues {
    # Noms des noeuds executes seulement (aucune valeur lue) : tous au profil, casse exacte.
    param($RunData, $Noeuds)
    $noms = @(Get-N8nNoms $RunData)
    if ($noms.Count -eq 0) { return $false }
    foreach ($n in $noms) { if ($Noeuds -cnotcontains $n) { return $false } }
    return $true
}

function Get-LecBanc {
    param($Profil, $L, $Detail, $Codes)
    $pb = Get-N8nBrut $Profil 'banc'
    $noeuds = Get-N8nBrut $pb 'noeuds'
    $i = @{ Id = $null; Passe = $null; CampagneConforme = 'non_etabli'; VersionConforme = 'non_etabli'; CodeRefus = 'non_etabli'; CandidatAppele = 'non_etabli'; ReleveGardeBudget = $null }
    if ($null -eq $Detail -or -not $Detail.Lisible) { Add-LecCode $Codes 'candidat_appele_non_etabli'; return $i }
    $nGarde = Get-N8nChaine $pb 'garde'; $nRel = Get-N8nChaine $pb 'relever'; $nCand = Get-N8nChaine $pb 'appel_candidat'
    $rg = Get-LecRang $noeuds $nGarde; $rr = Get-LecRang $noeuds $nRel
    $g = Get-LecJson $Detail.RunData $nGarde
    $gardeRefuse = $false
    # Noeud present mais illisible, ou absent d'une execution reussie : jamais passe sous silence.
    if ($null -eq $g) {
        if (Test-N8nProp $Detail.RunData $nGarde) { Add-LecCode $Codes 'forme_inattendue:garde' }
        elseif ('success' -ceq $Detail.Element.Statut) { Add-LecCode $Codes ('profil_noeud_absent:banc:' + $rg) }
    }
    if ($null -ne $g) {
        $ok = Get-N8nBrut $g 'ok'
        if (($ok -is [bool]) -and $ok) {
            $i.CodeRefus = $null
            $id = Get-N8nChaine $g 'id'; $passe = Get-N8nBrut $g 'passe'
            if ($null -ne $id -and (Test-LecEntier $passe 1 2)) { $i.Id = $id; $i.Passe = [int]$passe } else { Add-LecCode $Codes ('profil_champ_absent:banc:' + $rg + ':couple') }
            $c = Get-N8nChaine $g 'campagne'
            if ($null -ne $c) { $i.CampagneConforme = ($c -ceq $L.Campagne) } else { Add-LecCode $Codes ('profil_champ_absent:banc:' + $rg + ':campagne') }
        } elseif (($ok -is [bool]) -and -not $ok) {
            $gardeRefuse = $true
            $r = Get-LecValeurListe (Get-N8nBrut $pb 'codes_refus') (Get-N8nBrut $g 'refus')
            $i.CodeRefus = $r
            if ($null -eq $r) { Add-LecCode $Codes 'forme_inattendue:code_refus' }
        } else { Add-LecCode $Codes 'forme_inattendue:garde' }
    }
    $rel = Get-LecJson $Detail.RunData $nRel
    if ($null -eq $rel) {
        if (Test-N8nProp $Detail.RunData $nRel) { Add-LecCode $Codes 'forme_inattendue:relever' }
        elseif ('success' -ceq $Detail.Element.Statut -and $null -ne $i.Id) { Add-LecCode $Codes ('profil_noeud_absent:banc:' + $rr) }
    }
    if ($null -ne $rel) {
        $v = Get-N8nChaine $rel 'version'
        if ($null -ne $v) { $i.VersionConforme = ($v -ceq $L.VersionBanc) } else { Add-LecCode $Codes ('profil_champ_absent:banc:' + $rr + ':version') }
        $c = Get-N8nChaine $rel 'campagne'
        if ($null -ne $c -and $c -cne $L.Campagne) { $i.CampagneConforme = $false }
        $e = Get-N8nBrut $rel 'erreur'
        if ($null -eq $e) {
            if (Test-N8nProp $rel 'erreur') { $i.ReleveGardeBudget = $false }
        } elseif ($null -ne (Get-LecValeurListe (Get-N8nBrut $pb 'erreurs_releve') $e)) {
            $i.ReleveGardeBudget = ($e -ceq (Get-N8nChaine $pb 'erreur_releve_garde_budget'))
        } else { Add-LecCode $Codes 'forme_inattendue:erreur_releve' }
    }
    if (($i.CampagneConforme -is [bool]) -and -not $i.CampagneConforme) { Add-LecCode $Codes 'campagne_non_conforme' }
    if (($i.VersionConforme -is [bool]) -and -not $i.VersionConforme) { Add-LecCode $Codes 'version_non_conforme' }

    if (Test-N8nProp $Detail.RunData $nCand) { $i.CandidatAppele = 'oui' }
    else {
        $dernier = Get-N8nChaine $Detail.ResultData 'lastNodeExecuted'
        $complet = (($null -ne $Detail.Element.Fin) -and (Test-LecClesConnues $Detail.RunData $noeuds) -and (Test-N8nProp $Detail.RunData (Get-N8nChaine $pb 'declencheur')) -and ($null -ne $dernier) -and (Test-N8nProp $Detail.RunData $dernier) -and -not (Test-N8nProp $Detail.RunData $nRel))
        if ($complet -and 'success' -ceq $Detail.Element.Statut) {
            $nRefus = Get-N8nChaine $pb 'reponse_refus'
            if ($gardeRefuse -and $dernier -ceq $nRefus -and -not (Test-N8nProp $Detail.RunData (Get-N8nChaine $pb 'entree_candidat'))) { $i.CandidatAppele = 'non' }
        } elseif ($complet -and 'error' -ceq $Detail.Element.Statut) {
            if ((Test-LecErreurPresente (Get-N8nBrut $Detail.ResultData 'error')) -and ((Get-N8nBrut $pb 'avant_candidat') -ccontains $dernier)) { $i.CandidatAppele = 'non' }
        }
    }
    if ('non_etabli' -ceq $i.CandidatAppele) { Add-LecCode $Codes 'candidat_appele_non_etabli' }
    return $i
}

# ---------------------------------------------------------------- candidat

function Test-LecCandidatComplet {
    # Donnees de noeuds lisibles et completes (condition de "non"). Tout doute : $false.
    param($Profil, $Detail)
    if ($null -eq $Detail -or -not $Detail.Lisible -or $null -eq $Detail.Element.Fin -or $Detail.Element.EnCours) { return $false }
    $pc = Get-N8nBrut $Profil 'candidat'
    if (-not (Test-LecClesConnues $Detail.RunData (Get-N8nBrut $pc 'noeuds'))) { return $false }
    if (-not (Test-N8nProp $Detail.RunData (Get-N8nChaine $pc 'declencheur'))) { return $false }
    $dernier = Get-N8nChaine $Detail.ResultData 'lastNodeExecuted'
    if ($null -eq $dernier -or -not (Test-N8nProp $Detail.RunData $dernier)) { return $false }
    if ('success' -ceq $Detail.Element.Statut) {
        if ((Get-N8nBrut $pc 'sorties_finales') -cnotcontains $dernier) { return $false }
        if (Test-LecErreurPresente (Get-N8nBrut $Detail.ResultData 'error')) { return $false }
    } elseif ('error' -ceq $Detail.Element.Statut) {
        if (-not (Test-LecErreurPresente (Get-N8nBrut $Detail.ResultData 'error'))) { return $false }
    } else { return $false }
    foreach ($t in (Get-N8nBrut $pc 'temoins_apres_modele')) {
        if ((Test-N8nProp $Detail.RunData (Get-N8nChaine $t 'temoin')) -and -not (Test-N8nProp $Detail.RunData (Get-N8nChaine $t 'modele'))) { return $false }
    }
    return $true
}

function Get-LecJeton {
    # Nombre entier positif ou nul ; absent : non_mesure ; autre forme : $null et code. Jamais 0 par defaut.
    param($Json, $Chemins, [string]$Champ, $Codes)
    foreach ($chemin in $Chemins) {
        $o = $Json
        $n = @($chemin).Count
        for ($k = 0; $k -lt $n; $k++) {
            if (-not (Test-N8nObjet $o)) { if ($null -ne $o) { Add-LecCode $Codes ('forme_inattendue:' + $Champ); return $null }; break }
            if (-not (Test-N8nProp $o $chemin[$k])) { $o = $null; break }
            $o = Get-N8nBrut $o $chemin[$k]
        }
        if ($null -eq $o) { continue }
        if (Test-LecNombreJetons $o) { return [long]$o }
        Add-LecCode $Codes ('forme_inattendue:' + $Champ)
        return $null
    }
    Add-LecCode $Codes 'jetons_non_mesures'
    return 'non_mesure'
}

function Test-LecCheminsAbsents {
    # Vrai seulement si le champ n'existe sur aucun des chemins ; un champ present, meme nul ou mal type, n'est pas absent.
    param($Json, $Chemins)
    foreach ($chemin in $Chemins) { if ('absent' -cne (Resolve-LecChemin $Json $chemin).Etat) { return $false } }
    return $true
}

function Get-LecFormeModele {
    # E-5 : liste fermee exact, suffixe_date, autre, absent. "modele_attendu" reste strict.
    param($Modele, [string]$Attendu)
    if ($null -eq $Modele) { return 'absent' }
    if ($Modele -isnot [string]) { return 'autre' }
    if ($Modele -ceq $Attendu) { return 'exact' }
    if ($Modele -cmatch ('^' + [regex]::Escape($Attendu) + '-[0-9]{4}-[0-9]{2}-[0-9]{2}\z')) { return 'suffixe_date' }
    return 'autre'
}

function Get-LecModele {
    param($Profil, $Detail, [bool]$Complet, $Codes, $Reserves)
    $pc = Get-N8nBrut $Profil 'candidat'
    $ch = Get-N8nBrut $Profil 'chemins'
    $noeuds = Get-N8nBrut $pc 'noeuds'
    $r = @{ Appele = 'non_etabli'; Nombre = 'non_etabli'; Appels = @() }
    if ($null -eq $Detail -or -not $Detail.Lisible) { Add-LecCode $Codes 'modele_redaction_non_etabli'; return $r }
    $appels = New-Object System.Collections.ArrayList
    $vu = $false; $douteux = $false
    foreach ($nom in (Get-N8nBrut $pc 'noeuds_modele')) {
        $p = Get-LecPassages $Detail.RunData $nom
        if (-not $p.Present) { continue }
        if (-not $p.Lisible) { $douteux = $true; continue }
        $vu = $true
        $rang = Get-LecRang $noeuds $nom
        foreach ($pa in $p.Passages) {
            $a = [ordered]@{ noeud_rang = $rang; jetons_entree_cache_inclus = 'non_mesure'; jetons_sortie = 'non_mesure'; jetons_cache_lu = 'non_mesure'; jetons_cache_ecrit = 'non_mesure'; modele_attendu = 'non_mesure'; modele_forme = 'absent' }
            $items = Get-LecItems $pa
            $j = $null
            if ($null -ne $items -and $items.Count -eq 1) { $j = $items[0] }
            if ($null -eq $j -or (Test-LecErreurPresente (Get-N8nBrut $pa 'error')) -or (Test-LecErreurPresente (Get-N8nBrut $j 'error'))) {
                Add-LecCode $Codes 'jetons_non_mesures'
            } else {
                foreach ($champ in @('jetons_entree_cache_inclus', 'jetons_sortie', 'jetons_cache_lu')) { $a[$champ] = Get-LecJeton $j (Get-N8nBrut $ch $champ) $champ $Codes }
                # E-4 : cache ecrit absent alors que les trois autres sont etablis : non_mesure et reserve, sans code de manque.
                $autres = (($a['jetons_entree_cache_inclus'] -is [long]) -and ($a['jetons_sortie'] -is [long]) -and ($a['jetons_cache_lu'] -is [long]))
                if ($autres -and (Test-LecCheminsAbsents $j (Get-N8nBrut $ch 'jetons_cache_ecrit'))) { Add-LecCode $Reserves 'cache_ecrit_absent' }
                else { $a['jetons_cache_ecrit'] = Get-LecJeton $j (Get-N8nBrut $ch 'jetons_cache_ecrit') 'jetons_cache_ecrit' $Codes }
                $m = Get-N8nBrut $j 'model'
                $a['modele_forme'] = Get-LecFormeModele $m (Get-N8nChaine $pc 'modele_attendu')
                if ($m -is [string]) {
                    $a['modele_attendu'] = ($m -ceq (Get-N8nChaine $pc 'modele_attendu'))
                    if (-not $a['modele_attendu']) { Add-LecCode $Codes 'modele_inattendu' }
                } elseif ($null -ne $m) { $a['modele_attendu'] = $null; Add-LecCode $Codes 'forme_inattendue:modele' }
                else { Add-LecCode $Codes ('profil_champ_absent:candidat:' + $rang + ':modele') }
            }
            [void]$appels.Add($a)
        }
    }
    if ($douteux) { $r.Appele = 'non_etabli' }
    elseif ($vu) { $r.Appele = 'oui'; if ($Complet) { $r.Nombre = $appels.Count } }
    elseif ($Complet) { $r.Appele = 'non'; $r.Nombre = 0 }
    $r.Appels = $appels.ToArray()
    if ('non_etabli' -ceq $r.Appele -or ('oui' -ceq $r.Appele -and -not $Complet)) { Add-LecCode $Codes 'modele_redaction_non_etabli' }
    return $r
}

function Get-LecCapaciteEos {
    # $null si la capacite n'est pas eos.* ; sinon @{ Nom = nom de la liste fermee, ou $null (forme inattendue) }.
    param($Profil, $V, $Codes)
    $pc = Get-N8nBrut $Profil 'candidat'
    if ($V -isnot [string]) { Add-LecCode $Codes 'forme_inattendue:capacite'; return @{ Nom = $null } }
    if (-not $V.StartsWith((Get-N8nChaine $pc 'prefixe_eos'), [System.StringComparison]::Ordinal)) { return $null }
    $n = Get-LecValeurListe (Get-N8nBrut $pc 'capacites_eos') $V
    if ($null -eq $n) { Add-LecCode $Codes 'forme_inattendue:capacite_eos' }
    return @{ Nom = $n }
}

function Get-LecTailleListe {
    # Compte seul. Liste absente (ou nulle) : 0 ; autre type : $null et code, jamais 0.
    param($V, [string]$Champ, $Codes)
    if ($null -eq $V) { return 0 }
    if (Test-N8nType $V 'tableau') { return [int]$V.Count }
    Add-LecCode $Codes ('forme_inattendue:' + $Champ)
    return $null
}

function Get-LecComptesEos {
    # E-1 : passages (cc2.resultat.passages, a defaut cc2.explications) et exercices (cc2.prescriptions) d'un element EOS.
    param($Resultat, $Codes)
    $c = @{ Passages = 'non_etabli'; Exercices = 'non_etabli' }
    $cc2 = Get-N8nBrut $Resultat 'cc2'
    if ($null -eq $cc2) { return $c }
    if (-not (Test-N8nObjet $cc2)) { Add-LecCode $Codes 'forme_inattendue:cc2'; $c.Passages = $null; $c.Exercices = $null; return $c }
    $q = Get-N8nBrut $cc2 'resultat'
    if ($null -ne $q -and -not (Test-N8nObjet $q)) { Add-LecCode $Codes 'forme_inattendue:resultat'; $c.Passages = $null }
    else {
        $ps = Get-N8nBrut $q 'passages'
        if ($null -eq $ps) { $ps = Get-N8nBrut $cc2 'explications' }
        $c.Passages = Get-LecTailleListe $ps 'passages' $Codes
    }
    $pr = Get-N8nBrut $cc2 'prescriptions'
    $c.Exercices = Get-LecTailleListe $pr 'exercices' $Codes
    return $c
}

function Get-LecEos {
    param($Profil, $Detail, $Final, [bool]$Complet, $Codes)
    $pc = Get-N8nBrut $Profil 'candidat'
    $noeuds = Get-N8nBrut $pc 'noeuds'
    $e = [ordered]@{ capacites_planifiees = 'non_etabli'; complement_accepte = 'non_etabli'; elements = 'non_etabli'; appels_muet = 'non_etabli'; passages_resultats = 'non_etabli'; exercices_resultats = 'non_etabli'; passages_utilises = 'non_etabli'; delta_eos = 'non_etabli' }
    if ($null -eq $Detail -or -not $Detail.Lisible) { return $e }
    $succes = ('success' -ceq $Detail.Element.Statut)

    # Capacites planifiees : sortie du tour ; a defaut (tour en erreur), noeud de selection.
    $source = $null
    if ($null -ne $Final) { $source = Get-N8nBrut (Get-N8nBrut $Final 'traces') 'besoins' }
    if ($null -eq $source -and -not $succes) { $source = Get-N8nBrut (Get-LecJson $Detail.RunData (Get-N8nChaine $pc 'selection')) 'appels' }
    if (Test-N8nType $source 'tableau') {
        $l = New-Object System.Collections.ArrayList
        foreach ($b in $source) {
            $c = Get-LecCapaciteEos $Profil (Get-N8nBrut $b 'capacite') $Codes
            if ($null -ne $c -and -not $l.Contains($c.Nom)) { [void]$l.Add($c.Nom) }
        }
        $e['capacites_planifiees'] = $l.ToArray()
    } elseif ($succes) { Add-LecCode $Codes ('profil_champ_absent:candidat:' + (Get-LecRang $noeuds (Get-N8nBrut $pc 'sorties_finales')[0]) + ':besoins') }

    # Complement accepte.
    $nc = Get-N8nChaine $pc 'complement'
    $p = Get-LecPassages $Detail.RunData $nc
    if ($p.Lisible -and ($p.Present -or $Complet)) {
        $l = New-Object System.Collections.ArrayList
        $ok = $true
        foreach ($pa in $p.Passages) {
            $items = Get-LecItems $pa
            if ($null -eq $items -or $items.Count -lt 1) { $ok = $false; continue }
            $d = Get-N8nBrut $items[0] 'complement'
            $acc = Get-N8nBrut $d 'accepte'
            if ($acc -isnot [bool]) { $ok = $false; Add-LecCode $Codes 'forme_inattendue:complement'; continue }
            if ($acc) {
                $c = Get-LecCapaciteEos $Profil (Get-N8nBrut (Get-N8nBrut $d 'appel') 'capacite') $Codes
                if ($null -ne $c -and -not $l.Contains($c.Nom)) { [void]$l.Add($c.Nom) }
            }
        }
        if ($ok) { $e['complement_accepte'] = $l.ToArray() }
    }

    # Elements EOS rendus par "Appels", passages et exercices dans leurs resultats.
    $elements = New-Object System.Collections.ArrayList
    $illisible = $false; $sansResultats = $false; $doutePassages = $false; $passages = 0; $douteExercices = $false; $exercices = 0; $appelsVus = 0
    foreach ($nom in (Get-N8nBrut $pc 'noeuds_appels')) {
        $p = Get-LecPassages $Detail.RunData $nom
        if (-not $p.Present) { continue }
        if (-not $p.Lisible) { $illisible = $true; Add-LecCode $Codes 'forme_inattendue:passages'; continue }
        foreach ($pa in $p.Passages) {
            $appelsVus++
            $items = Get-LecItems $pa
            if ($null -eq $items -or $items.Count -eq 0) { $sansResultats = $true; continue }
            foreach ($j in $items) {
                $res = Get-N8nBrut $j 'resultats'
                if (-not (Test-N8nType $res 'tableau')) { $sansResultats = $true; continue }
                foreach ($r in $res) {
                    if (-not (Test-N8nObjet $r)) { $illisible = $true; Add-LecCode $Codes 'forme_inattendue:resultat'; continue }
                    $cap = Get-N8nBrut $r 'capacite'
                    $c = Get-LecCapaciteEos $Profil $cap $Codes
                    if ($null -eq $c) { if ((Get-N8nChaine $r 'competence') -cne 'eos') { continue }; $c = @{ Nom = $null }; Add-LecCode $Codes 'forme_inattendue:capacite_eos' }
                    $cc2 = Get-N8nBrut $r 'cc2'
                    $st = Get-N8nBrut $cc2 'statut'
                    $statut = 'non_etabli'
                    if ($st -is [string]) {
                        $statut = Get-LecValeurListe (Get-N8nBrut $pc 'statuts_elements') $st
                        if ($null -eq $statut) { $statut = Get-N8nChaine $pc 'statut_element_autre' }
                    } elseif ($null -ne $st) { $statut = $null; Add-LecCode $Codes 'forme_inattendue:statut_element' }
                    else { Add-LecCode $Codes 'statut_element_absent' }
                    $cp = Get-LecComptesEos $r $Codes
                    [void]$elements.Add([ordered]@{ capacite = $c.Nom; statut = $statut; passages_resultats = $cp.Passages; exercices_resultats = $cp.Exercices })
                    # Un total n'est etabli que si tous les elements le sont.
                    if ($cp.Passages -is [int]) { $passages += $cp.Passages } else { $doutePassages = $true }
                    if ($cp.Exercices -is [int]) { $exercices += $cp.Exercices } else { $douteExercices = $true }
                }
            }
        }
    }
    if ($sansResultats) { Add-LecCode $Codes 'appels_sans_resultats' }
    $etabli = (-not $illisible) -and $Complet -and ($succes -or $appelsVus -gt 0)
    if ($etabli) {
        $e['elements'] = $elements.ToArray()
        if (-not $sansResultats -and -not $doutePassages) { $e['passages_resultats'] = $passages }
        if (-not $sansResultats -and -not $douteExercices) { $e['exercices_resultats'] = $exercices }
        if ($elements.Count -gt 0) { $e['appels_muet'] = $false }
        elseif (($e['capacites_planifiees'] -is [System.Array]) -and ($e['complement_accepte'] -is [System.Array])) { $e['appels_muet'] = (($e['capacites_planifiees'].Count + $e['complement_accepte'].Count) -gt 0) }
    }

    if ($null -ne $Final) {
        $pu = Get-N8nBrut (Get-N8nBrut $Final 'reponse_fanzone') 'passages_utilises'
        if (Test-N8nType $pu 'tableau') { $e['passages_utilises'] = $pu.Count }
        elseif ($null -ne $pu) { $e['passages_utilises'] = $null; Add-LecCode $Codes 'forme_inattendue:passages_utilises' }
        else { Add-LecCode $Codes ('profil_champ_absent:candidat:' + (Get-LecRang $noeuds (Get-N8nBrut $pc 'sorties_finales')[0]) + ':passages_utilises') }
        $delta = Get-N8nBrut $Final 'delta'
        if (Test-N8nType $delta 'tableau') {
            $de = $false
            foreach ($op in $delta) {
                if (-not (Test-N8nObjet $op)) { $de = $null; Add-LecCode $Codes 'forme_inattendue:delta'; break }
                $cle = Get-N8nBrut $op 'cle'
                if ($null -eq $cle) { continue }
                if ($cle -isnot [string]) { $de = $null; Add-LecCode $Codes 'forme_inattendue:delta'; break }
                if ($cle -ceq (Get-N8nChaine $pc 'delta_cle_eos') -or $cle.StartsWith((Get-N8nChaine $pc 'delta_prefixe_eos'), [System.StringComparison]::Ordinal)) { $de = $true }
            }
            $e['delta_eos'] = $de
        } elseif ($null -ne $delta) { $e['delta_eos'] = $null; Add-LecCode $Codes 'forme_inattendue:delta' }
        else { Add-LecCode $Codes ('profil_champ_absent:candidat:' + (Get-LecRang $noeuds (Get-N8nBrut $pc 'sorties_finales')[0]) + ':delta') }
    }
    return $e
}

function Get-LecCandidat {
    param($Profil, $Detail, $Codes, $Reserves)
    $pc = Get-N8nBrut $Profil 'candidat'
    $noeuds = Get-N8nBrut $pc 'noeuds'
    $complet = Test-LecCandidatComplet $Profil $Detail
    $final = $null
    $statut = 'non_etabli'; $data = 'non_etabli'
    if ($null -ne $Detail -and $Detail.Lisible -and 'success' -ceq $Detail.Element.Statut) {
        foreach ($nom in (Get-N8nBrut $pc 'sorties_finales')) { if (Test-N8nProp $Detail.RunData $nom) { $final = Get-LecJson $Detail.RunData $nom; break } }
        $rf = Get-LecRang $noeuds (Get-N8nBrut $pc 'sorties_finales')[0]
        if ($null -eq $final) { Add-LecCode $Codes ('profil_noeud_absent:candidat:' + $rf) }
        else {
            $s = Get-N8nBrut $final 'statut'
            if ($null -eq $s) { Add-LecCode $Codes ('profil_champ_absent:candidat:' + $rf + ':statut') }
            else {
                $statut = Get-LecValeurListe (Get-N8nBrut $pc 'statuts_tour') $s
                if ($null -eq $statut) { Add-LecCode $Codes 'forme_inattendue:statut_tour' }
                elseif ($null -ne (Get-LecValeurListe (Get-N8nBrut $pc 'statuts_tour_anormaux') $statut)) { Add-LecCode $Codes 'statut_tour_anormal' }
            }
            $da = Get-N8nBrut (Get-N8nBrut (Get-N8nBrut $final 'traces') 'identite') 'data_autorisee'
            if ($da -is [bool]) { $data = $da }
            elseif ($null -ne $da) { $data = $null; Add-LecCode $Codes 'forme_inattendue:data_autorisee' }
            else { Add-LecCode $Codes ('profil_champ_absent:candidat:' + $rf + ':data_autorisee') }
        }
    }
    if ($null -ne $Detail -and $Detail.Lisible -and -not $Detail.Element.EnCours -and -not $complet) { Add-LecCode $Codes 'candidat_donnees_incompletes' }
    $m = Get-LecModele $Profil $Detail $complet $Codes $Reserves
    return [ordered]@{
        statut_tour = $statut; data_autorisee = $data; modele_redaction_appele = $m.Appele; nombre_appels_modele = $m.Nombre; appels_modele = $m.Appels
        eos = (Get-LecEos $Profil $Detail $final $complet $Codes)
    }
}

# ---------------------------------------------------------------- rattachement

function Get-LecReference {
    # Reference de sous-execution d'un passage d'un noeud appelant liste.
    param($Profil, $Passage)
    $ch = Get-N8nBrut $Profil 'chemins'
    $chemin = Get-N8nBrut $ch 'sous_execution'
    if ($null -eq $chemin) { return @{ Presente = $false; Id = $null; Workflow = $null } }
    $o = $Passage
    foreach ($k in $chemin) { $o = Get-N8nBrut $o $k }
    if ($null -eq $o) { return @{ Presente = $false; Id = $null; Workflow = $null } }
    $id = Get-LecIdentifiant (Get-N8nBrut $o (Get-N8nChaine $ch 'sous_execution_id'))
    $wk = Get-N8nChaine $ch 'sous_execution_workflow'
    $w = Get-N8nBrut $o $wk
    if ($null -ne $w -and $w -isnot [string]) { $id = $null; $w = $null }
    return @{ Presente = $true; Id = $id; Workflow = $w }
}

function Resolve-LecCandidats {
    # Banc vers candidat : reference ; a defaut, repli temporel strict et reciproque (marque). Rend une table id banc -> @{ Mode ; Id }.
    param($Profil, $L, $Entrees, $Banc, $Candidats, $Codes)
    $pb = Get-N8nBrut $Profil 'banc'
    $res = @{}
    $prises = @{}
    $sansRef = New-Object System.Collections.ArrayList
    foreach ($x in $Entrees) {
        if ('non' -ceq $x.Info.CandidatAppele) { $res[$x.El.Id] = @{ Mode = 'sans_objet'; Id = $null }; continue }
        $res[$x.El.Id] = @{ Mode = 'non_rattachee'; Id = $null }
        if ($null -eq $x.Detail -or -not $x.Detail.Lisible) { continue }
        $p = Get-LecPassages $x.Detail.RunData (Get-N8nChaine $pb 'appel_candidat')
        $refs = New-Object System.Collections.ArrayList
        $presente = $false; $mauvaise = (-not $p.Lisible)
        foreach ($pa in $p.Passages) {
            $r = Get-LecReference $Profil $pa
            if (-not $r.Presente) { continue }
            $presente = $true
            if ($null -eq $r.Id -or ($null -ne $r.Workflow -and $r.Workflow -cne $L.Workflows['candidat']) -or -not $Candidats.ParId.ContainsKey($r.Id)) { $mauvaise = $true }
            elseif (-not $refs.Contains($r.Id)) { [void]$refs.Add($r.Id) }
        }
        if ($mauvaise -or ($presente -and $refs.Count -ne 1)) { Add-LecCode $Codes 'reference_candidat_non_conforme'; continue }
        if (-not $presente) { [void]$sansRef.Add($x); continue }
        $id = [string]$refs[0]
        if ($prises.ContainsKey($id)) {
            Add-LecCode $Codes 'reference_partagee'
            $res[$prises[$id]] = @{ Mode = 'non_rattachee'; Id = $null }
        } else { $prises[$id] = $x.El.Id; $res[$x.El.Id] = @{ Mode = 'reference'; Id = $id } }
    }
    $douteCandidat = (@($Candidats.Tous | Where-Object { $null -eq $_.Debut }).Count -gt 0) -or ($Candidats.Illisibles -gt 0)
    $douteBanc = (@($Banc.Tous | Where-Object { $null -eq $_.Debut }).Count -gt 0) -or ($Banc.Illisibles -gt 0)
    foreach ($x in $sansRef) {
        $b = $x.El
        if ($douteCandidat -or $douteBanc -or $null -eq $b.Debut -or $null -eq $b.Fin) { continue }
        $dedans = @($Candidats.Tous | Where-Object { $_.Debut -ge $b.Debut -and $_.Debut -le $b.Fin })
        if ($dedans.Count -ne 1) { continue }
        $c = $dedans[0]
        if ($null -eq $c.Fin -or $c.Fin -gt $b.Fin -or $prises.ContainsKey($c.Id)) { continue }
        $contenants = @($Banc.Tous | Where-Object { $_.Debut -le $c.Debut -and ($null -eq $_.Fin -or $c.Fin -le $_.Fin) })
        if ($contenants.Count -ne 1) { continue }
        $prises[$c.Id] = $b.Id
        $res[$b.Id] = @{ Mode = 'temporel'; Id = $c.Id }
    }
    return $res
}

function Get-LecAppels {
    # Candidat vers "Appels" : reference seulement ; "Appels" n'est jamais liste. Une entree par passage d'un noeud appelant.
    param($Ctx, $Profil, $L, $DetailCandidat, $Codes, [bool]$Attendre)
    $pc = Get-N8nBrut $Profil 'candidat'
    $noeuds = Get-N8nBrut $pc 'noeuds'
    $sortie = New-Object System.Collections.ArrayList
    if ($null -eq $DetailCandidat -or -not $DetailCandidat.Lisible) { return , @() }
    foreach ($nom in (Get-N8nBrut $pc 'noeuds_appels')) {
        $p = Get-LecPassages $DetailCandidat.RunData $nom
        if (-not $p.Present) { continue }
        if (-not $p.Lisible) { Add-LecCode $Codes 'appels_non_rattache'; continue }
        foreach ($pa in $p.Passages) {
            $b = [ordered]@{ noeud_rang = (Get-LecRang $noeuds $nom); rattachement = 'non_rattachee'; execution = $null; statut = 'non_etabli'; classe_erreur = 'non_etabli'; origine = 'non_etabli' }
            $msgs = New-Object System.Collections.ArrayList
            $e = Get-N8nBrut $pa 'error'
            if (Test-LecErreurPresente $e) { [void]$msgs.Add((Get-LecMessage $e)) }
            $items = Get-LecItems $pa
            if ($null -ne $items) { foreach ($j in $items) { $ej = Get-N8nBrut $j 'error'; if (Test-LecErreurPresente $ej) { [void]$msgs.Add((Get-LecMessage $ej)) } } }
            $presente = ($msgs.Count -gt 0)
            $lu = $false
            $r = Get-LecReference $Profil $pa
            if ($r.Presente -and $null -ne $r.Id -and ($null -eq $r.Workflow -or $r.Workflow -ceq $L.Workflows['appels']) -and -not $Ctx.AppelsLus.Contains($r.Id)) {
                [void]$Ctx.AppelsLus.Add($r.Id)
                if ($Attendre) { $d = Get-LecDetailAttente $Ctx $Profil $r.Id $L.Workflows['appels'] $Codes }
                else { $d = Get-LecDetail $Ctx $Profil $r.Id $L.Workflows['appels'] $Codes }
                $pa2 = Get-N8nBrut $Profil 'appels'
                $err = Get-LecErreur $Profil $d (Get-N8nBrut $pa2 'noeuds') @() @() $Codes
                $b['rattachement'] = 'reference'
                $b['execution'] = New-LecBlocExecution $d.Element 'appels' $err $d.Lisible (Get-LecForme $Profil $d 'appels')
                $b['statut'] = $d.Element.Statut
                if (-not $d.Lisible) { Add-LecCode $Codes 'execution_non_lisible:appels' }
                if ($d.Element.EnCours) { Add-LecCode $Codes 'execution_en_cours' }
                if ($d.Lisible -and -not $d.Element.EnCours) {
                    $lu = $true
                    if (($err.Presente -is [bool]) -and $err.Presente) { $presente = $true; foreach ($m in $err.Messages) { [void]$msgs.Add($m) } }
                }
            } else { Add-LecCode $Codes 'appels_non_rattache' }
            if ($presente) {
                $c = Get-LecClasse $Profil $msgs
                $b['classe_erreur'] = $c.Classe
                $o = Get-LecValeurListe (Get-N8nBrut $Profil 'origines_appels') $c.Classe
                if ($null -eq $o) { $o = 'autre' }
                # S-4 : "cible_fermee" est une preuve ; elle exige l'execution d'"Appels" rattachee et lue.
                if ('cible_fermee' -ceq $o -and -not $lu) { $o = 'autre' }
                $b['origine'] = $o
            } elseif ($lu) { $b['classe_erreur'] = 'aucune'; $b['origine'] = $null }
            [void]$sortie.Add($b)
        }
    }
    return , ($sortie.ToArray())
}

# ---------------------------------------------------------------- assemblage

function New-LecEntree {
    # Lecture d'une execution du banc.
    param($Ctx, $Profil, $L, $Element, $Codes, [bool]$Attendre)
    $d = $null
    if ($Attendre) {
        $d = Get-LecDetailAttente $Ctx $Profil $Element.Id $L.Workflows['banc'] $Codes
        foreach ($k in @('Statut', 'Mode', 'Debut', 'Fin', 'EnCours')) { $Element[$k] = $d.Element[$k] }
    } elseif (-not $Element.EnCours) {
        $d = Get-LecDetail $Ctx $Profil $Element.Id $L.Workflows['banc'] $Codes
        if ($d.Element.EnCours) { $Element.EnCours = $true }
    }
    if ($Element.EnCours) { Add-LecCode $Codes 'execution_en_cours' }
    elseif ($null -eq $d -or -not $d.Lisible) { Add-LecCode $Codes 'execution_non_lisible:banc' }
    $source = $d
    if ($Element.EnCours) { $source = $null }
    return @{ El = $Element; Detail = $source; Info = $null; Rang = $null; Appariement = 'aucun'; Envoi = $null }
}

function Get-LecBlocCandidat {
    param($Ctx, $Profil, $L, $Lien, $Candidats, $Codes, [bool]$Attendre)
    $b = [ordered]@{ rattachement = $Lien.Mode; execution = $null; statut_tour = 'non_etabli'; data_autorisee = 'non_etabli'; modele_redaction_appele = 'non_etabli'; nombre_appels_modele = 'non_etabli'; appels_modele = @(); eos = $null; appels = @() }
    if ('sans_objet' -ceq $Lien.Mode) { $b['modele_redaction_appele'] = 'non'; $b['nombre_appels_modele'] = 0; return $b }
    if ('non_rattachee' -ceq $Lien.Mode) { Add-LecCode $Codes 'candidat_non_rattache'; Add-LecCode $Codes 'modele_redaction_non_etabli'; return $b }
    $el = $Candidats.ParId[$Lien.Id]
    $d = $null
    if ($Attendre) {
        $d = Get-LecDetailAttente $Ctx $Profil $el.Id $L.Workflows['candidat'] $Codes
        foreach ($k in @('Statut', 'Mode', 'Debut', 'Fin', 'EnCours')) { $el[$k] = $d.Element[$k] }
    } elseif (-not $el.EnCours) {
        $d = Get-LecDetail $Ctx $Profil $el.Id $L.Workflows['candidat'] $Codes
        if ($d.Element.EnCours) { $el.EnCours = $true }
    }
    if ($el.EnCours) {
        Add-LecCode $Codes 'execution_en_cours'; Add-LecCode $Codes 'modele_redaction_non_etabli'
        $b['execution'] = New-LecBlocExecution $el 'candidat' $null $false
        return $b
    }
    if (-not $d.Lisible) { Add-LecCode $Codes 'execution_non_lisible:candidat'; $Ctx.Illisibles++ }
    $pc = Get-N8nBrut $Profil 'candidat'
    $noeuds = Get-N8nBrut $pc 'noeuds'
    $decl = Get-N8nChaine $pc 'declencheur'
    $message = @($noeuds | Where-Object { $_ -cne $decl })
    $err = Get-LecErreur $Profil $d $noeuds $message (Get-N8nBrut $pc 'noeuds_continue') $Codes
    $b['execution'] = New-LecBlocExecution $d.Element 'candidat' $err $d.Lisible (Get-LecForme $Profil $d 'candidat')
    $c = Get-LecCandidat $Profil $d $Codes $Ctx.Reserves
    foreach ($k in @($c.Keys)) { $b[$k] = $c[$k] }
    $b['appels'] = Get-LecAppels $Ctx $Profil $L $d $Codes $Attendre
    return $b
}

function Get-LecBlocBanc {
    param($Ctx, $Profil, $L, $Entree, $Lien, $Candidats, $Codes, [bool]$Attendre)
    $pb = Get-N8nBrut $Profil 'banc'
    $x = $Entree
    $err = $null
    $lisible = ($null -ne $x.Detail -and $x.Detail.Lisible)
    if ($null -ne $x.Detail) { $err = Get-LecErreur $Profil $x.Detail (Get-N8nBrut $pb 'noeuds') (Get-N8nBrut $pb 'noeuds_message') (Get-N8nBrut $pb 'noeuds_continue') $Codes }
    $ex = New-LecBlocExecution $x.El 'banc' $err $lisible (Get-LecForme $Profil $x.Detail 'banc')
    if (($x.Info.ReleveGardeBudget -is [bool]) -and $x.Info.ReleveGardeBudget) { $ex['garde_budget'] = $true }
    # id et passe : seulement s'ils egalent un envoi ; la valeur restituee est celle de l'envoi.
    $id = 'non_etabli'; $passe = 'non_etabli'
    if ($null -ne $x.Info.Id) {
        if ($null -ne $x.Envoi) { $id = $x.Envoi.Id; $passe = $x.Envoi.Passe } else { $id = 'id_non_inscrit'; $passe = 'id_non_inscrit' }
    }
    $banc = [ordered]@{ rang = $x.Rang; appariement = $x.Appariement; id = $id; passe = $passe; campagne_conforme = $x.Info.CampagneConforme; version_conforme = $x.Info.VersionConforme; code_refus = $x.Info.CodeRefus; candidat_appele = $x.Info.CandidatAppele }
    $cand = Get-LecBlocCandidat $Ctx $Profil $L $Lien $Candidats $Codes $Attendre
    return [ordered]@{ execution = $ex; banc = $banc; candidat = $cand }
}

function Test-LecDansFenetre {
    param($Debut, $Fenetre, [int]$Marge)
    if ($null -eq $Debut) { return $false }
    return (($Debut -ge $Fenetre.Debut.AddSeconds(-$Marge)) -and ($Debut -le $Fenetre.Fin.AddSeconds($Marge)))
}

function Get-LecFenetreDe {
    param($Debut, $Fenetres, [int]$Marge)
    foreach ($f in $Fenetres) { if (Test-LecDansFenetre $Debut $f $Marge) { return $f.Nom } }
    return $null
}

function Invoke-LecFenetre {
    param($Ctx, $Profil, $L, $Envois, [string]$Fenetre, $Codes, $Troncatures)
    $choisies = @($L.Fenetres | Where-Object { $Fenetre -ceq 'toutes' -or $_.Nom -ceq $Fenetre } | ForEach-Object { $_.Nom })
    $banc = Get-LecExecutions $Ctx $Profil $L.Workflows['banc'] $Codes $Troncatures
    $cand = Get-LecExecutions $Ctx $Profil $L.Workflows['candidat'] $Codes $Troncatures
    $entrees = New-Object System.Collections.ArrayList
    $hors = 0; $sansDebut = 0
    $tri = @($banc.Tous | Sort-Object -Property @{ Expression = { $_.Debut } }, @{ Expression = { $_.Id } })
    foreach ($el in $tri) {
        if ($null -eq $el.Debut) { $sansDebut++; continue }
        $f = Get-LecFenetreDe $el.Debut $L.Fenetres $L.Marge
        if ($null -eq $f) { if ($el.Debut -ge $L.BorneBasse) { $hors++ }; continue }
        if ($choisies -cnotcontains $f) { continue }
        $x = New-LecEntree $Ctx $Profil $L $el $Codes $false
        $x['Fenetre'] = $f
        $x.Info = Get-LecBanc $Profil $L $x.Detail $Codes
        [void]$entrees.Add($x)
    }

    # Appariement par fenetre : par (id, passe) et nature observable, puis en nombre pour les couples illisibles.
    $apparies = 0; $enNombre = 0; $sansExec = 0; $sansEnvoi = 0
    $nombreSeul = $false; $nature = $false
    $rangsSansExec = New-Object System.Collections.ArrayList
    foreach ($f in $choisies) {
        $restants = New-Object System.Collections.ArrayList
        foreach ($e in $Envois) { if ($e.Fenetre -ceq $f) { [void]$restants.Add($e) } }
        $illisibles = New-Object System.Collections.ArrayList
        foreach ($x in $entrees) {
            if ($x.Fenetre -cne $f) { continue }
            if ($null -eq $x.Info.Id) { [void]$illisibles.Add($x); continue }
            $trouve = $null
            foreach ($e in $restants) { if ($e.Id -ceq $x.Info.Id -and $e.Passe -eq $x.Info.Passe) { $trouve = $e; break } }
            if ($null -eq $trouve) { $sansEnvoi++; continue }
            $restants.Remove($trouve)
            $x.Envoi = $trouve; $x.Rang = $trouve.Rang; $x.Appariement = 'par_id'; $apparies++
            if ('refus_provoque' -ceq $trouve.Nature) {
                if ($x.Info.ReleveGardeBudget -isnot [bool]) { $nombreSeul = $true; Add-LecCode $Codes 'nature_non_etablie' }
                elseif (-not $x.Info.ReleveGardeBudget) { $nature = $true; Add-LecCode $Codes 'nature_differente' }
            }
        }
        if ($illisibles.Count -gt 0) {
            $n = [Math]::Min($illisibles.Count, $restants.Count)
            if ($illisibles.Count -eq $restants.Count) { foreach ($x in $illisibles) { $x.Appariement = 'par_nombre' }; $enNombre += $n; $nombreSeul = $true }
            elseif ($illisibles.Count -gt $restants.Count) { $sansEnvoi += $illisibles.Count - $restants.Count; $enNombre += $n }
            else { $sansExec += $restants.Count - $illisibles.Count; $enNombre += $n }
        } else {
            $sansExec += $restants.Count
            foreach ($e in $restants) { [void]$rangsSansExec.Add($e.Rang) }
        }
    }

    $liens = Resolve-LecCandidats $Profil $L $entrees $banc $cand $Codes
    $blocs = New-Object System.Collections.ArrayList
    foreach ($x in $entrees) { [void]$blocs.Add((Get-LecBlocBanc $Ctx $Profil $L $x $liens[$x.El.Id] $cand $Codes $false)) }

    $rattachees = @{}
    foreach ($k in @($liens.Keys)) { if ($null -ne $liens[$k].Id) { $rattachees[$liens[$k].Id] = $true } }
    $candDans = 0; $candRatt = 0
    foreach ($el in $cand.Tous) {
        $f = Get-LecFenetreDe $el.Debut $L.Fenetres $L.Marge
        if ($null -eq $f -or $choisies -cnotcontains $f) { continue }
        $candDans++
        if ($rattachees.ContainsKey($el.Id)) { $candRatt++ }
    }
    $candNon = $candDans - $candRatt
    $bancEnCours = @($banc.Tous | Where-Object { $_.EnCours }).Count
    $candEnCours = @($cand.Tous | Where-Object { $_.EnCours }).Count
    $candSansDebut = @($cand.Tous | Where-Object { $null -eq $_.Debut }).Count
    $bancNonLisibles = @($entrees.ToArray() | Where-Object { -not $_.El.EnCours -and ($null -eq $_.Detail -or -not $_.Detail.Lisible) }).Count
    $couplesIllisibles = @($Codes | Where-Object { $_ -clike 'profil_champ_absent:banc:*:couple' -or $_ -clike 'profil_noeud_absent:banc:*' -or $_ -ceq 'forme_inattendue:garde' }).Count

    if ($sansExec -gt 0) { Add-LecCode $Codes 'envoi_sans_execution' }
    if ($sansEnvoi -gt 0) { Add-LecCode $Codes 'execution_sans_envoi' }
    if ($hors -gt 0) { Add-LecCode $Codes 'execution_hors_fenetre' }
    if ($candNon -gt 0) { Add-LecCode $Codes 'candidat_non_rattache' }
    if ($bancEnCours + $candEnCours -gt 0) { Add-LecCode $Codes 'execution_en_cours' }

    $illisible = ($banc.Illisibles + $cand.Illisibles + $sansDebut + $candSansDebut + $bancNonLisibles + $couplesIllisibles + $Ctx.Illisibles)
    if ($Troncatures.Count -gt 0 -or $illisible -gt 0 -or ($bancEnCours + $candEnCours) -gt 0) { $rec = 'non_etabli' }
    elseif ($sansExec -gt 0 -or $sansEnvoi -gt 0 -or $hors -gt 0 -or $candNon -gt 0 -or $nature) { $rec = 'ecart' }
    elseif ($nombreSeul) { $rec = 'egal_en_nombre' }
    else { $rec = 'sans_ecart' }

    $inscrits = @($Envois | Where-Object { $choisies -ccontains $_.Fenetre }).Count
    $comptes = [ordered]@{
        pages = $Ctx.Pages; banc_listees = @($banc.Tous).Count; banc_dans_fenetre = $entrees.Count; banc_hors_fenetre = $hors; banc_en_cours = $bancEnCours
        envois_inscrits = $inscrits; envois_apparies = $apparies; envois_apparies_en_nombre = $enNombre; envois_sans_execution = $sansExec; executions_sans_envoi = $sansEnvoi
        candidat_dans_fenetre = $candDans; candidat_rattachees = $candRatt; candidat_non_rattachees = $candNon; candidat_en_cours = $candEnCours
    }
    return @{ Comptes = $comptes; Recoupement = $rec; Executions = $blocs.ToArray(); RangsSansExecution = $rangsSansExec.ToArray() }
}

function Invoke-LecTour {
    param($Ctx, $Profil, $L, $Envois, $Envoi, $Codes, $Troncatures)
    $f = @($L.Fenetres | Where-Object { $_.Nom -ceq $Envoi.Fenetre })[0]
    $suivant = @($Envois | Where-Object { $_.Rang -gt $Envoi.Rang })
    $bas = $Envoi.EmisA.AddSeconds(-$L.Marge)
    if ($suivant.Count -gt 0) { $haut = $suivant[0].EmisA.AddSeconds($L.Marge) } else { $haut = $f.Fin.AddSeconds($L.Marge) }
    $autres = @($Envois | Where-Object { $_.Rang -ne $Envoi.Rang -and $_.Fenetre -ceq $Envoi.Fenetre -and $_.Id -ceq $Envoi.Id -and $_.Passe -eq $Envoi.Passe }).Count
    $banc = Get-LecExecutions $Ctx $Profil $L.Workflows['banc'] $Codes $Troncatures
    $cand = Get-LecExecutions $Ctx $Profil $L.Workflows['candidat'] $Codes $Troncatures
    $dansFenetre = @($banc.Tous | Where-Object { Test-LecDansFenetre $_.Debut $f $L.Marge })
    $intervalle = @($dansFenetre | Where-Object { $_.Debut -ge $bas -and $_.Debut -le $haut })

    $lues = New-Object System.Collections.ArrayList
    $lire = {
        param($Elements, [bool]$Attendre)
        foreach ($el in $Elements) {
            $locaux = New-Object System.Collections.ArrayList
            $x = New-LecEntree $Ctx $Profil $L $el $locaux $Attendre
            $x.Info = Get-LecBanc $Profil $L $x.Detail $locaux
            $x['Codes'] = $locaux
            [void]$lues.Add($x)
        }
    }
    . $lire $intervalle $true
    $corr = @($lues.ToArray() | Where-Object { $null -ne $_.Info.Id -and $_.Info.Id -ceq $Envoi.Id -and $_.Info.Passe -eq $Envoi.Passe })
    if ($corr.Count -eq 0 -and $autres -eq 0) {
        $reste = @($dansFenetre | Where-Object { $_.Debut -lt $bas -or $_.Debut -gt $haut })
        . $lire $reste $false
        $corr = @($lues.ToArray() | Where-Object { $null -ne $_.Info.Id -and $_.Info.Id -ceq $Envoi.Id -and $_.Info.Passe -eq $Envoi.Passe })
    }
    $choisie = $null
    if ($corr.Count -eq 1) { $choisie = $corr[0]; $choisie.Appariement = 'par_id' }
    elseif ($corr.Count -eq 0 -and $intervalle.Count -eq 1) {
        $u = @($lues.ToArray() | Where-Object { $_.El.Id -ceq $intervalle[0].Id })[0]
        if ($null -eq $u.Info.Id) { $choisie = $u; $choisie.Appariement = 'par_intervalle' }
    }
    $blocs = New-Object System.Collections.ArrayList
    $lien = $null
    if ($null -eq $choisie) { Add-LecCode $Codes 'tour_non_etabli' }
    else {
        foreach ($c in $choisie.Codes) { Add-LecCode $Codes $c }
        $choisie.Envoi = $Envoi; $choisie.Rang = $Envoi.Rang
        $liens = Resolve-LecCandidats $Profil $L @($choisie) $banc $cand $Codes
        $lien = $liens[$choisie.El.Id]
        [void]$blocs.Add((Get-LecBlocBanc $Ctx $Profil $L $choisie $lien $cand $Codes $true))
    }
    if ($banc.Illisibles + $cand.Illisibles -gt 0) { Add-LecCode $Codes 'liste_incomplete' }
    $trouve = $(if ($null -eq $choisie) { 0 } else { 1 })
    $candRatt = $(if ($null -ne $lien -and $null -ne $lien.Id) { 1 } else { 0 })
    $comptes = [ordered]@{
        pages = $Ctx.Pages; banc_listees = @($banc.Tous).Count; banc_dans_fenetre = $dansFenetre.Count; banc_en_cours = @($banc.Tous | Where-Object { $_.EnCours }).Count
        envois_inscrits = 1; envois_apparies = $trouve; candidat_rattachees = $candRatt; candidat_en_cours = @($cand.Tous | Where-Object { $_.EnCours }).Count
    }
    return @{ Comptes = $comptes; Recoupement = $null; Executions = $blocs.ToArray(); RangsSansExecution = @() }
}

# ---------------------------------------------------------------- support

function Test-LecFuite {
    # Garde ultime : la cle ou l'URL de base ne sortent pas.
    param([string]$Texte, $Secrets)
    foreach ($s in $Secrets) {
        if ([string]::IsNullOrEmpty($s) -or $s.Length -lt 4) { continue }
        $j = ConvertTo-Json -InputObject ([string]$s) -Compress
        $j = $j.Substring(1, $j.Length - 2)
        foreach ($v in @([string]$s, $j, ([string]$s).Replace('/', '\/'))) {
            if ($Texte.IndexOf($v, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) { return $true }
        }
    }
    return $false
}

function Invoke-LecLecture {
    # Point d'entree. Rend @{ Code ; Lignes ; Requetes }. -Transport : -ModeTest seulement.
    param(
        [string]$Agent, [string]$Operation, [string]$Liste, [string]$ListeSha256, [string]$Envois, [string]$Fenetre, [string]$Rang,
        [string]$DossierSortie, [string]$ReferenceGo, [switch]$ModeTest, [string]$RacineTest, [scriptblock]$Transport,
        [string]$FichierEntree, [string]$FichierCommun, [string]$FichierModule, [string]$FichierProfil
    )
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    $VerbosePreference = 'SilentlyContinue'
    $DebugPreference = 'SilentlyContinue'
    $WarningPreference = 'SilentlyContinue'
    $InformationPreference = 'SilentlyContinue'
    $PSDefaultParameterValues = @{}
    $ctx = @{ Base = $null; Cle = $null; Transport = $null; Requetes = 0; Pages = 0; Illisibles = 0; AppelsLus = (New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)); Reserves = (New-Object System.Collections.ArrayList) }
    $codes = New-Object System.Collections.ArrayList
    $troncatures = New-Object System.Collections.ArrayList
    $lignes = New-Object System.Collections.ArrayList
    $secrets = @()
    $dossier = $null; $verrou = $null; $fichierSortie = $null; $comptes = $null; $recoupement = $null
    $code = 0; $motif = $null
    try {
        try {
            if (-not $ModeTest -and $Transport) { Stop-Lec 'refus' 'transport_simule' }
            # En test, une forme que la normalisation du module ne sait pas lire sort avec le motif fixe de la garde ; ses refus propres restent inchanges.
            try { $racine = Resolve-N8nRacine -RacineTest $RacineTest -ModeTest:$ModeTest }
            catch { if ($ModeTest -and -not $_.Exception.Data['n8n_type']) { Stop-Lec 'refus' 'racine_test' }; throw }
            if ($ModeTest) { Assert-LecRacineTest -Brut $RacineTest }
            if ($script:LecAgents -cnotcontains $Agent) { Stop-Lec 'refus' 'parametre_agent' }
            if ($script:LecOperations -cnotcontains $Operation) { Stop-Lec 'refus' 'parametre_operation' }
            $dossier = Assert-LecChemin $DossierSortie 'chemin_sortie'
            $fListe = Assert-LecChemin $Liste 'chemin_liste'
            $fEnvois = Assert-LecChemin $Envois 'chemin_envois'
            if ($ListeSha256 -cnotmatch '^[0-9A-Fa-f]{64}\z') { Stop-Lec 'refus' 'parametre_empreinte' }
            if ('fenetre' -ceq $Operation) { if ([string]::IsNullOrEmpty($Fenetre) -or $Rang) { Stop-Lec 'refus' 'parametre_fenetre' } }
            else { if ($Rang -cnotmatch '^[0-9]{1,6}\z' -or $Fenetre) { Stop-Lec 'refus' 'parametre_rang' } }
            if ([System.IO.File]::Exists($dossier)) { Stop-Lec 'refus' 'chemin_sortie' }
            try { [void][System.IO.Directory]::CreateDirectory($dossier) } catch { Stop-Lec 'tech' 'ecriture_impossible' }
            try { $verrou = New-Object System.IO.FileStream((Join-Path $dossier $script:LecNomVerrou), [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None) }
            catch { Stop-Lec 'refus' 'verrou_pris' }
            $oListe = Read-LecOctets $fListe 'liste_invalide'
            $shaListe = Get-LecSha256Octets $oListe
            if ($shaListe -cne $ListeSha256.ToLowerInvariant()) { Stop-Lec 'refus' 'empreinte_liste' }
            $oProfil = [System.IO.File]::ReadAllBytes($FichierProfil)
            $profil = ConvertFrom-LecEntree $oProfil 'profil_invalide'
            $L = Read-LecListe $oListe
            Assert-LecReferenceGo -Reference $ReferenceGo -GoRef $L.GoRef -ModeTest ([bool]$ModeTest)
            $oEnvois = Read-LecOctets $fEnvois 'envois_invalides'
            $env2 = Read-LecEnvois $oEnvois $L
            $envoi = $null
            if ('fenetre' -ceq $Operation) {
                if ($Fenetre -cne 'toutes' -and @($L.Fenetres | Where-Object { $_.Nom -ceq $Fenetre }).Count -ne 1) { Stop-Lec 'refus' 'fenetre_inconnue' }
            } else {
                $m = @($env2 | Where-Object { $_.Rang -eq [int]$Rang })
                if ($m.Count -ne 1) { Stop-Lec 'refus' 'rang_inconnu' }
                $envoi = $m[0]
            }
            $empreintes = [ordered]@{
                lecteur = (Get-LecSha256Octets ([System.IO.File]::ReadAllBytes($FichierEntree)))
                lecteur_commun = (Get-LecSha256Octets ([System.IO.File]::ReadAllBytes($FichierCommun)))
                module = (Get-LecSha256Octets ([System.IO.File]::ReadAllBytes($FichierModule)))
                profil = (Get-LecSha256Octets $oProfil)
                liste = $shaListe
                envois = (Get-LecSha256Octets $oEnvois)
            }
            if ($empreintes['module'] -cne $script:LecEmpreinteModule) { Stop-Lec 'refus' 'module_empreinte' }
            $cle = Read-N8nCle -Fichier (Join-Path $racine $script:NomFichierCle)
            if ($ModeTest -and -not $cle.StartsWith($script:PrefixeCleFictive, [System.StringComparison]::Ordinal)) { Stop-Lec 'refus' 'cle_non_fictive' }
            $url = Read-N8nUrlBase -Fichier (Join-Path $racine $script:NomFichierUrl)
            $ctx.Cle = $cle
            $ctx.Base = $url.Api
            $secrets = @($cle, $url.Api, $url.Racine)
            if ($ModeTest) {
                if ($null -eq $Transport) { Stop-Lec 'refus' 'transport_simule_requis' }
                $ctx.Transport = $Transport
            } else {
                $ctx.Transport = { param($Req) if ($Req.Methode -cne 'GET' -or $null -ne $Req.Corps) { throw 'methode' }; Invoke-N8nTransportReel -Req $Req }
            }
            if ('fenetre' -ceq $Operation) { $r = Invoke-LecFenetre $ctx $profil $L $env2 $Fenetre $codes $troncatures }
            else { $r = Invoke-LecTour $ctx $profil $L $env2 $envoi $codes $troncatures }
            $comptes = $r.Comptes
            $recoupement = $r.Recoupement
            foreach ($t in $troncatures) { Add-LecCode $codes $t }
            $complet = ($codes.Count -eq 0)
            if (-not $complet) { $code = 3 }
            if ($null -ne $recoupement -and @('sans_ecart', 'egal_en_nombre') -cnotcontains $recoupement) { $code = 3 }
            $fenetres = @($L.Fenetres | ForEach-Object { [ordered]@{ nom = $_.Nom; debut = (Format-LecDate $_.Debut); fin = (Format-LecDate $_.Fin) } })
            $sortie = [ordered]@{
                entete = [ordered]@{
                    version_lecteur = $script:LecVersion; operation = $Operation; agent_declare = $Agent; mode_test = [bool]$ModeTest; go_ref = $L.GoRef
                    produit_le = (Format-LecDate ([DateTime]::UtcNow))
                    bornes = [ordered]@{ borne_basse = (Format-LecDate $L.BorneBasse); marge_s = $L.Marge; fenetre_demandee = $(if ($Fenetre) { $Fenetre } else { $null }); rang_demande = $(if ($envoi) { $envoi.Rang } else { $null }); fenetres = $fenetres }
                    empreintes = $empreintes
                }
                comptes = $comptes
                verdicts = [ordered]@{ complet = $complet; troncature = ($troncatures.Count -gt 0); recoupement = $recoupement; manques = $codes.ToArray(); reserves = $ctx.Reserves.ToArray() }
                envois_sans_execution_rangs = $r.RangsSansExecution
                executions = $r.Executions
            }
            $texte = ConvertTo-Json -InputObject $sortie -Depth 30
            if (Test-LecFuite $texte $secrets) { Stop-Lec 'tech' 'fuite_detectee' }
            $octets = $script:Utf8.GetBytes($texte)
            $sha = Get-LecSha256Octets $octets
            try {
                $cible = Join-Path $dossier ('lecture_' + $Operation + '_' + $sha.Substring(0, 16) + '.json')
                $tmp = $cible + '.tmp'
                [System.IO.File]::WriteAllBytes($tmp, $octets)
                [System.IO.File]::Move($tmp, $cible)
                $fichierSortie = $cible
            } catch { Stop-Lec 'tech' 'ecriture_impossible' }
            [void]$lignes.Add('verdicts : complet=' + $complet.ToString().ToLowerInvariant() + ' troncature=' + ($troncatures.Count -gt 0).ToString().ToLowerInvariant() + ' recoupement=' + $(if ($recoupement) { $recoupement } else { 'sans_objet' }))
            [void]$lignes.Add('comptes : ' + (@($comptes.Keys | ForEach-Object { $_ + '=' + $comptes[$_] }) -join ' '))
            if ($codes.Count -gt 0) { [void]$lignes.Add('manques : ' + ($codes.ToArray() -join ' ')) }
            if ($ctx.Reserves.Count -gt 0) { [void]$lignes.Add('reserves : ' + ($ctx.Reserves.ToArray() -join ' ')) }
            [void]$lignes.Add('empreinte de la sortie (sha256) : ' + $sha)
        } catch {
            # R-4 : codes fixes ; jamais le message d'exception, le corps, l'objet d'erreur ni la requete.
            $d = $_.Exception.Data
            $fichierSortie = $null
            if ('refus' -ceq $d['lec_type']) { $code = 2; $motif = [string]$d['lec_code'] }
            elseif ('tech' -ceq $d['lec_type']) { $code = 1; $motif = [string]$d['lec_code'] }
            elseif ('refus' -ceq $d['n8n_type']) { $code = 2; $motif = 'racine_ou_url' }
            elseif ('tech' -ceq $d['n8n_type']) { $code = 1; $motif = 'cle_ou_url' }
            else { $code = 1; $motif = 'erreur_inattendue' }
            $lignes.Clear()
        }
        [void]$lignes.Insert(0, ('lecteur ' + $script:LecVersion + ' : code ' + $code + $(if ($motif) { ' motif=' + $motif } else { '' })))
        if ($null -ne $dossier -and [System.IO.Directory]::Exists($dossier)) {
            try {
                $j = [ordered]@{
                    date = (Format-LecDate ([DateTime]::UtcNow)); agent = (Get-LecValeurListe $script:LecAgents $Agent); operation = (Get-LecValeurListe $script:LecOperations $Operation)
                    comptes = $comptes; code = $code; motif = $motif; requetes = $ctx.Requetes
                }
                $lj = ConvertTo-Json -InputObject $j -Compress -Depth 5
                if (Test-LecFuite $lj $secrets) { throw 'fuite' }
                [System.IO.File]::AppendAllText((Join-Path $dossier $script:LecNomJournal), ($lj + "`n"), $script:Utf8)
            } catch {
                if ($null -ne $fichierSortie) { try { [System.IO.File]::Delete($fichierSortie) } catch { } }
                if ($code -ne 2) { $code = 1 }
                $lignes.Clear()
                [void]$lignes.Add('lecteur ' + $script:LecVersion + ' : code ' + $code + ' motif=journal_non_ecrit')
            }
        }
    } finally {
        if ($null -ne $verrou) { $verrou.Dispose() }
        $ctx.Cle = $null; $ctx.Base = $null; $secrets = $null
        $global:Error.Clear()
    }
    return @{ Code = $code; Lignes = $lignes.ToArray(); Requetes = $ctx.Requetes }
}

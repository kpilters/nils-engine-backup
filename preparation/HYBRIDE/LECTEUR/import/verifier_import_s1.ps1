# verifier_import_s1.ps1 -- regle QUALYS QUAL-IMP-S1 v1 (preparation\HYBRIDE\QUAL-D-OUT-1.md, Q3-8), mission IMP-S1. PowerShell 5.1. Fichier ASCII.
# Hors ligne : lit deux fichiers locaux au plus, n'ecrit aucun fichier, n'ouvre aucune connexion, ne lit aucune cle.
# Codes de sortie : 0 conforme ; 2 ecart ou refus (arret de l'import ou de la campagne) ; 1 erreur technique.
# Sortie : codes fixes, empreintes, noms de cles et rangs de noeuds. Aucune valeur lue dans un fichier, aucun message d'analyseur.
param(
    [string]$Etape,
    [string]$Source,
    [string]$Derive,
    [string]$IdBanc,
    [string]$Suffixe,
    [string]$Sha256F1,
    [string]$Relecture,
    [switch]$ModeTest,
    [string]$Sha256Source
)

$ErrorActionPreference = 'Stop'
Set-Variable -Name EmpreinteModule -Option Constant -Value 'd86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78'
Set-Variable -Name EmpreinteF0 -Option Constant -Value '7e546dcd5e277070dc9474e5eb8f9157cb83692945814b9551ebd9ccee7bdfd9'
$TailleMax = 8388608
$ClesRacine = @('name', 'nodes', 'connections', 'settings', 'active')
# R2.e : cle, valeur exigee dans F0, valeur exigee dans F1 ($null : identifiant du banc).
$Reglages = @(
    @('saveDataSuccessExecution', 'none', 'all'),
    @('saveDataErrorExecution', 'none', 'all'),
    @('saveManualExecutions', $false, $true),
    @('availableInMCP', $true, $false),
    @('callerIds', '', $null),
    @('binaryMode', 'separate', 'separate'),
    @('callerPolicy', 'workflowsFromAList', 'workflowsFromAList'),
    @('executionOrder', 'v1', 'v1'),
    @('executionTimeout', 150, 150),
    @('saveExecutionProgress', $false, $false)
)
$script:Ecarts = 0

function Stop-Imp {
    param([int]$Sortie, [string]$Code)
    $e = New-Object System.Exception($Code)
    $e.Data['imp_sortie'] = $Sortie
    throw $e
}

function Add-Ecart {
    param([string]$Regle, [string]$Texte)
    $script:Ecarts++
    Write-Output ('ECART ' + $Regle + ' : ' + $Texte)
}

function Get-Sha256Octets {
    param([byte[]]$Octets)
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try { $h = $sha.ComputeHash($Octets) } finally { $sha.Dispose() }
    return (([System.BitConverter]::ToString($h) -replace '-', '').ToLowerInvariant())
}

function Test-Egal {
    # Comparaison ordinale : -ceq compare selon la culture et ignore certains caracteres.
    param([string]$A, [string]$B)
    return [string]::Equals($A, $B, [System.StringComparison]::Ordinal)
}

function Resolve-Chemin {
    # Controle sur le texte du chemin, avant tout acces : absolu local ; jamais sous le dossier restreint ; hors depot si demande ; sous Temp en mode test.
    param([string]$Chemin, [string]$Role, [bool]$HorsDepot)
    if ([string]::IsNullOrEmpty($Chemin) -or $Chemin -cnotmatch '^[A-Za-z]:[\\/]' -or $Chemin.Substring(2).Contains(':')) { Stop-Imp 2 ('chemin_' + $Role + ' : chemin absolu local obligatoire.') }
    $plein = [System.IO.Path]::GetFullPath($Chemin)
    if (Test-N8nSousDossier -Chemin $plein -Dossier $script:DossierRestreint) { Stop-Imp 2 ('chemin_' + $Role + ' : emplacement interdit.') }
    if ($ModeTest) {
        $temp = [System.IO.Path]::Combine([System.Environment]::GetFolderPath('LocalApplicationData'), 'Temp')
        if (-not (Test-N8nSousDossier -Chemin $plein -Dossier $temp)) { Stop-Imp 2 ('chemin_' + $Role + ' : en mode test, sous le dossier temporaire seulement.') }
    }
    if ($HorsDepot -and (Test-N8nSousDossier -Chemin $plein -Dossier $script:DepotRacine)) { Stop-Imp 2 ('chemin_' + $Role + ' : le fichier doit etre hors du depot.') }
    return $plein
}

function Read-Octets {
    param([string]$Fichier, [string]$Role)
    if (-not [System.IO.File]::Exists($Fichier)) { Stop-Imp 2 ('fichier_' + $Role + ' : introuvable.') }
    if ((New-Object System.IO.FileInfo($Fichier)).Length -gt $TailleMax) { Stop-Imp 2 ('fichier_' + $Role + ' : trop grand.') }
    return , ([System.IO.File]::ReadAllBytes($Fichier))
}

function ConvertFrom-Octets {
    # Meme analyse que l'outil d'import (UTF-8 puis ConvertFrom-Json), sur les octets dont l'empreinte est prise.
    param([byte[]]$Octets, [string]$Role)
    try { $o = $script:Utf8.GetString($Octets).TrimStart([char]0xFEFF) | ConvertFrom-Json } catch { Stop-Imp 2 ('fichier_' + $Role + ' : JSON invalide.') }
    if (-not (Test-N8nObjet $o)) { Stop-Imp 2 ('fichier_' + $Role + ' : objet attendu.') }
    return $o
}

function Get-Canon {
    param($Objet, [string]$Cle)
    $v = Get-N8nBrut $Objet $Cle
    return (ConvertTo-N8nCanon -V $v)
}

function Get-EmpreinteCanon {
    param($Objet, [string]$Cle)
    return (Get-N8nSha256 -Texte (Get-Canon $Objet $Cle)).ToUpperInvariant()
}

function Format-Cle {
    param([string]$Nom)
    if ($Nom.Length -gt 80) { $Nom = $Nom.Substring(0, 80) }
    return (ConvertTo-Json -InputObject $Nom -Compress)
}

function Get-ClesDifferentes {
    # Noms des cles du premier niveau qui different entre deux objets : + ajoutee dans le second, - absente du second, ~ valeur differente.
    param($A, $B)
    if (-not (Test-N8nObjet $A) -or -not (Test-N8nObjet $B)) { return 'type different ou non objet' }
    $ka = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
    $kb = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
    foreach ($k in (Get-N8nNoms $A)) { [void]$ka.Add($k) }
    foreach ($k in (Get-N8nNoms $B)) { [void]$kb.Add($k) }
    $l = New-Object System.Collections.ArrayList
    foreach ($k in $ka) {
        if (-not $kb.Contains($k)) { [void]$l.Add('-' + (Format-Cle $k)) }
        elseif (-not (Test-Egal (Get-Canon $A $k) (Get-Canon $B $k))) { [void]$l.Add('~' + (Format-Cle $k)) }
    }
    foreach ($k in $kb) { if (-not $ka.Contains($k)) { [void]$l.Add('+' + (Format-Cle $k)) } }
    return ($l.ToArray() -join ' ')
}

function Compare-Partie {
    # Egalite des formes canoniques d'une partie (nodes, connections ou settings) ; en cas d'ecart, noms de cles et rangs de noeuds (a partir de 1) seulement.
    param($Ref, $Autre, [string]$Cle, [string]$Regle)
    if (Test-Egal (Get-Canon $Ref $Cle) (Get-Canon $Autre $Cle)) { return }
    Add-Ecart $Regle ('canon(' + $Cle + ') different.')
    $a = Get-N8nBrut $Ref $Cle
    $b = Get-N8nBrut $Autre $Cle
    if ($Cle -cne 'nodes') { Write-Output ('  cles : ' + (Get-ClesDifferentes $a $b)); return }
    if ($a -isnot [System.Array] -or $b -isnot [System.Array]) { Write-Output '  nodes : liste attendue des deux cotes.'; return }
    for ($i = 0; $i -lt [Math]::Max($a.Count, $b.Count); $i++) {
        if ($i -ge $a.Count) { Write-Output ('  noeud rang ' + ($i + 1) + ' : ajoute'); continue }
        if ($i -ge $b.Count) { Write-Output ('  noeud rang ' + ($i + 1) + ' : absent'); continue }
        if (-not (Test-Egal (ConvertTo-N8nCanon -V $a[$i]) (ConvertTo-N8nCanon -V $b[$i]))) { Write-Output ('  noeud rang ' + ($i + 1) + ' : cles : ' + (Get-ClesDifferentes $a[$i] $b[$i])) }
    }
}

function Test-ClesExactes {
    param($Objet, [string[]]$Attendues)
    if (-not (Test-N8nObjet $Objet)) { return $false }
    $h = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
    foreach ($k in (Get-N8nNoms $Objet)) { [void]$h.Add($k) }
    return ($h.SetEquals($Attendues) -and @(Get-N8nNoms $Objet).Count -eq $Attendues.Count)
}

function Test-ValeurExacte {
    # Types exacts : chaine, booleen, nombre entier.
    param($V, $Attendue)
    if ($Attendue -is [bool]) { return (($V -is [bool]) -and ($V -eq $Attendue)) }
    if ($Attendue -is [int]) { return ((($V -is [int]) -or ($V -is [long])) -and ($V -eq $Attendue)) }
    return (($V -is [string]) -and (Test-Egal $V $Attendue))
}

function Read-Source {
    # R1 : empreinte de F0 avant toute autre lecture.
    $f = Resolve-Chemin $Source 'source' $false
    $o = Read-Octets $f 'source'
    $attendue = $EmpreinteF0
    if ($ModeTest) { $attendue = $Sha256Source.ToLowerInvariant() }
    if (-not (Test-Egal (Get-Sha256Octets $o) $attendue)) { Stop-Imp 2 'R1 : SHA-256(F0) differente de la valeur attendue.' }
    return @{ Sha = $attendue.ToUpperInvariant(); Wf = (ConvertFrom-Octets $o 'source') }
}

function Read-DerivePublie {
    # F1 relu et rapproche de l'empreinte publiee dans la page du GO (R3).
    param([string]$Regle)
    if ($Sha256F1 -notmatch '^[0-9A-Fa-f]{64}\z') { Stop-Imp 2 'parametre : -Sha256F1 (64 chiffres hexadecimaux) obligatoire.' }
    $f = Resolve-Chemin $Derive 'derive' $true
    $o = Read-Octets $f 'derive'
    if (-not (Test-Egal (Get-Sha256Octets $o) $Sha256F1.ToLowerInvariant())) { Stop-Imp 2 ($Regle + ' : SHA-256 du fichier differente de SHA-256(F1) publiee.') }
    return , $o
}

function Invoke-Derive {
    param($F0)
    if ($IdBanc -cnotmatch '^[A-Za-z0-9]{1,64}\z') { Stop-Imp 2 'parametre : -IdBanc obligatoire (lettres et chiffres).' }
    if ($Suffixe -and $Suffixe -cnotmatch $script:MotifSuffixe) { Stop-Imp 2 'parametre : -Suffixe de forme non admise.' }
    $f = Resolve-Chemin $Derive 'derive' $true
    $octets = Read-Octets $f 'derive'
    $F1 = ConvertFrom-Octets $octets 'derive'

    # R2.a
    if (-not (Test-ClesExactes $F0 $ClesRacine)) { Add-Ecart 'R2.a' 'les cles du premier niveau de F0 ne sont pas les cinq de la regle.' }
    if (-not (Test-ClesExactes $F1 $ClesRacine)) { Add-Ecart 'R2.a' ('cles du premier niveau de F1 : ' + ((@(Get-N8nNoms $F1) | ForEach-Object { Format-Cle $_ }) -join ' ')) }
    # R2.b
    Compare-Partie $F0 $F1 'nodes' 'R2.b'
    Compare-Partie $F0 $F1 'connections' 'R2.b'
    # R2.c
    $n0 = Get-N8nBrut $F0 'name'
    $n1 = Get-N8nBrut $F1 'name'
    $nomAdmis = ($n0 -is [string]) -and ($n1 -is [string]) -and (Test-Egal $n0 $n1)
    if (-not $nomAdmis -and $Suffixe -and $n1 -is [string]) {
        # Effet de l'option -Suffixe de l'outil d'import (New-N8nCorps) : nom = prefixe + suffixe.
        if (Test-Egal $n1 ($script:Prefixe + $Suffixe)) { $nomAdmis = $true; Write-Output 'R2.c : nom de F1 = prefixe + -Suffixe (valeur a confronter au GO).' }
    }
    if (-not $nomAdmis) { Add-Ecart 'R2.c' 'F1.name differe de F0.name sans suffixe admis.' }
    # R2.d
    foreach ($w in @(@('F0', $F0), @('F1', $F1))) {
        $a = Get-N8nBrut $w[1] 'active'
        if (-not (Test-ValeurExacte $a $false)) { Add-Ecart 'R2.d' ($w[0] + '.active doit etre le booleen false.') }
    }
    # R2.e
    $s0 = Get-N8nBrut $F0 'settings'
    $s1 = Get-N8nBrut $F1 'settings'
    $dix = [string[]]@($Reglages | ForEach-Object { $_[0] })
    if (-not (Test-ClesExactes $s0 $dix)) { Add-Ecart 'R2.e' 'F0.settings n a pas exactement les dix cles de la regle.' }
    if (-not (Test-ClesExactes $s1 $dix)) { Add-Ecart 'R2.e' ('F1.settings n a pas exactement les dix cles ; ecart avec F0 : ' + (Get-ClesDifferentes $s0 $s1)) }
    foreach ($r in $Reglages) {
        $cle = [string]$r[0]
        $voulu1 = $r[2]
        if ($null -eq $voulu1) { $voulu1 = $IdBanc }
        $v0 = Get-N8nBrut $s0 $cle
        $v1 = Get-N8nBrut $s1 $cle
        if (-not (Test-ValeurExacte $v0 $r[1])) { Add-Ecart 'R2.e' ('F0.settings, valeur ou type non conforme : ' + $cle) }
        if (-not (Test-ValeurExacte $v1 $voulu1)) { Add-Ecart 'R2.e' ('F1.settings, valeur ou type non conforme : ' + $cle) }
    }
    # R2.f : E9 par la fonction de l'outil (New-N8nCorps) ; E17 par Test-N8nContenu sur les reglages de F1 avec une liste de noeuds vide,
    # pour n'executer ni E10 a E16, ni E18 a E20, qui demandent la politique.
    try { [void](New-N8nCorps -Brut $F1 -Suffixe '') }
    catch { if ($_.Exception.Data['n8n_type'] -cne 'refus') { Stop-Imp 1 'R2.f : controle E9 non execute.' }; Add-Ecart 'R2.f' ('refus ' + $_.Exception.Data['n8n_code'] + ' au controle E9.') }
    $reduit = [pscustomobject]@{ nodes = @(); connections = (New-Object PSObject); settings = $s1 }
    try { Test-N8nContenu -Wf $reduit -Etat $null -Operation 'creer' }
    catch { if ($_.Exception.Data['n8n_type'] -cne 'refus') { Stop-Imp 1 'R2.f : controle E17 non execute.' }; Add-Ecart 'R2.f' ('refus ' + $_.Exception.Data['n8n_code'] + ' au controle E17.') }

    if ($script:Ecarts -gt 0) { return }
    Write-Output 'R2 tenue (a a f).'
    Write-Output 'R3, empreintes a publier dans la page du GO :'
    Write-Output ('  SHA-256(F1)        = ' + (Get-Sha256Octets $octets).ToUpperInvariant())
    Write-Output ('  canon(nodes)       = ' + (Get-EmpreinteCanon $F1 'nodes'))
    Write-Output ('  canon(connections) = ' + (Get-EmpreinteCanon $F1 'connections'))
    Write-Output ('  canon(F1.settings) = ' + (Get-EmpreinteCanon $F1 'settings'))
}

function Invoke-Relecture {
    $F1 = ConvertFrom-Octets (Read-DerivePublie 'R4') 'derive'
    $f = Resolve-Chemin $Relecture 'relecture' $true
    $E = ConvertFrom-Octets (Read-Octets $f 'relecture') 'relecture'
    Compare-Partie $F1 $E 'nodes' 'R4'
    Compare-Partie $F1 $E 'connections' 'R4'
    Compare-Partie $F1 $E 'settings' 'R4'
    $a = Get-N8nBrut $F1 'name'
    $b = Get-N8nBrut $E 'name'
    if (-not (($a -is [string]) -and ($b -is [string]) -and (Test-Egal $a $b))) { Add-Ecart 'R4' 'cle "name" differente.' }
    if ($script:Ecarts -gt 0) { return }
    Write-Output 'R4 tenue : nodes, connections, settings et name de E egaux a ceux de F1.'
    Write-Output ('  canon(E.nodes)       = ' + (Get-EmpreinteCanon $E 'nodes'))
    Write-Output ('  canon(E.connections) = ' + (Get-EmpreinteCanon $E 'connections'))
    Write-Output ('  canon(E.settings)    = ' + (Get-EmpreinteCanon $E 'settings'))
}

$sortie = 0
try {
    if (@('source', 'derive', 'envoi', 'relecture') -cnotcontains $Etape) { Stop-Imp 2 'parametre : -Etape source, derive, envoi ou relecture.' }
    if ($ModeTest) {
        if (@('source', 'derive') -ccontains $Etape -and $Sha256Source -notmatch '^[0-9A-Fa-f]{64}\z') { Stop-Imp 2 'parametre : -Sha256Source obligatoire en mode test.' }
    } elseif ($Sha256Source) { Stop-Imp 2 'parametre : -Sha256Source n est admis qu en mode test.' }

    $racine = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($PSScriptRoot, '..\..\..\..'))
    $module = [System.IO.Path]::Combine($racine, 'outils\n8n_acces_commun.ps1')
    if (-not [System.IO.File]::Exists($module)) { Stop-Imp 2 'module : absent.' }
    if (-not (Test-Egal (Get-Sha256Octets ([System.IO.File]::ReadAllBytes($module))) $EmpreinteModule)) { Stop-Imp 2 'module : empreinte differente de la valeur epinglee.' }
    . $module

    if ($ModeTest) { Write-Output 'MODE TEST : ne vaut pas application de QUAL-IMP-S1.' }
    Write-Output ('QUAL-IMP-S1 v1, etape ' + $Etape)
    if (@('source', 'derive') -ccontains $Etape) {
        $lu = Read-Source
        Write-Output ('R1 tenue : SHA-256(F0) = ' + $lu.Sha)
        if ($Etape -ceq 'derive') { Invoke-Derive $lu.Wf }
    }
    elseif ($Etape -ceq 'envoi') {
        [void](Read-DerivePublie 'R3')
        Write-Output ('R3 tenue : SHA-256 du fichier a envoyer = SHA-256(F1) = ' + $Sha256F1.ToUpperInvariant())
    }
    else { Invoke-Relecture }
    if ($script:Ecarts -gt 0) { $sortie = 2; Write-Output ('VERDICT : ARRET (' + $script:Ecarts + ' ecart(s)). Sans relance ; retour a QUALYS puis a Kris.') }
    else { Write-Output 'VERDICT : CONFORME a cette etape.' }
} catch {
    $s = $_.Exception.Data['imp_sortie']
    if ($null -ne $s) { $sortie = [int]$s; Write-Output ('VERDICT : ARRET. ' + $_.Exception.Message) }
    elseif ($_.Exception.Data['n8n_type'] -ceq 'refus') { $sortie = 2; Write-Output ('VERDICT : ARRET. refus ' + $_.Exception.Data['n8n_code'] + ' du module.') }
    else { $sortie = 1; Write-Output 'VERDICT : ARRET. erreur technique inattendue.' }
}
exit $sortie

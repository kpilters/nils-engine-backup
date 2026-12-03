# tests_hors_ligne_app4_acces.ps1 -- APP-4 (E0-D1) : compatibilite E16 a E19 et C3 de l'appelant propose avec les controles de outils\n8n_acces_commun.ps1. PowerShell 5.1. Fichier ASCII.
# Hors ligne : aucune requete, aucune cle. Seul le controle de contenu (Test-N8nContenu) est appele ; les references "main" sont remplacees par des textes lus dans la copie de travail
# (reference proposee) ou au commit de depart (APP-3) par git show.
# Lancement : powershell -NoProfile -ExecutionPolicy Bypass -File preparation\K2\campagnes\tests_hors_ligne_app4_acces.ps1
$ErrorActionPreference = 'Stop'
$Depot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
. (Join-Path $Depot 'outils\n8n_acces_commun.ps1')
$Utf8 = New-Object System.Text.UTF8Encoding($false)
$Base = '63209ac'
$Camp = 'preparation/K2/campagnes/'

function Lire-Commit {
    param([string]$Fichier)
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = 'git'
    $psi.Arguments = '--no-replace-objects -C "' + $Depot + '" show ' + $Base + ':' + $Camp + $Fichier
    $psi.RedirectStandardOutput = $true; $psi.UseShellExecute = $false; $psi.CreateNoWindow = $true; $psi.StandardOutputEncoding = $Utf8
    $p = [System.Diagnostics.Process]::Start($psi)
    $o = $p.StandardOutput.ReadToEnd(); $p.WaitForExit()
    if ($p.ExitCode -ne 0) { throw 'git show en echec' }
    return $o
}
function Lire-Travail { param([string]$Fichier) return [System.IO.File]::ReadAllText((Join-Path $Depot ('preparation\K2\campagnes\' + $Fichier)), $Utf8) }

$script:Txt = @{
    N4 = (Lire-Travail 'workflow_appelant_campagne.json'); E4 = (Lire-Travail 'EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt')
    N3 = (Lire-Commit 'workflow_appelant_campagne.json'); E3 = (Lire-Commit 'EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt')
}
$Tmp = Join-Path ([System.IO.Path]::GetTempPath()) ('app4_acces_' + [guid]::NewGuid().ToString('N'))
[void](New-Item -ItemType Directory -Force -Path $Tmp)
$PolHash = [ordered]@{
    version = 1; tag = @{ id = 'TagNils01'; nom = 'nils-engine' }; prefixe = $script:Prefixe
    credentials = @(
        @{ id = 'RnVmtAcnLn3TDf0f'; nom = 'NILS EOS Recette - n8n'; type = 'postgres' },
        @{ id = 'JetonCred0001'; nom = 'NILS Campagne - jeton'; type = 'httpHeaderAuth'; role = 'jeton'; seulement_noeud = 'webhook' }
    )
    cibles_executeWorkflow = @(@{ id = 'QsgMYbHgIoSNeYG2'; nom = 'Appels' })
    tables_donnees = @(@{ id = 'TableReg0001'; nom = 'registre' })
    hotes_http = @('api.openai.com')
    plafonds_enveloppes = [ordered]@{ 'ENV-DEVOS' = 10; 'ENV-QUALYS' = 15; 'ENV-BENCH' = 15; 'ENV-KRIS' = 10 }
    bornes_jetons = @{ entree = 40000; sortie = 4000 }; fenetre_requete_usd = 5; dossier_journal = (Join-Path $Tmp 'journal')
}
$FPol = Join-Path $Tmp 'politique.json'
[System.IO.File]::WriteAllText($FPol, (ConvertTo-Json -InputObject $PolHash -Depth 10), $Utf8)
$script:PolObj = Read-N8nPolitique -Fichier $FPol

function New-Ctx {
    param([string]$Empreintes, [string]$Appelant)
    $script:RefE = $Empreintes; $script:RefA = $Appelant
    $sim = { param($Req) $id = ([string]$Req.Chemin) -replace '^/workflows/', ''; if ($Req.Methode -eq 'GET' -and $id -ceq 'ConducteurV042') { return @{ Statut = 200; Corps = (ConvertTo-Json -Depth 10 -Compress -InputObject ([ordered]@{ id = 'ConducteurV042'; name = ($script:Prefixe + 'Conducteur'); active = $false; tags = @(@{ id = 'TagNils01'; name = 'nils-engine' }); nodes = @(); connections = @{}; settings = @{} })) } }; throw ('requete non prevue : ' + $Req.Methode + ' ' + $Req.Chemin) }
    $script:Ctx = @{ Cle = 'CLE-FICTIVE-app4-0123456789abcdef'; Base = 'https://n8n.exemple.test/api/v1'; BaseRacine = 'https://n8n.exemple.test'; Pol = $script:PolObj; Transport = $sim
        EmpreintesRef = { $script:RefE }; AppelantRef = { $script:RefA }; CodesAdmisRef = { '' }; CodesAdmis = $null; E15Admis = (New-Object System.Collections.ArrayList); ReglageForce = $null; Sortie = (New-Object System.Collections.ArrayList); CacheE8 = @{}; IdCree = $null; IdWf = $null; NomWf = $null; ShaCorps = $null; Incident = $null; NbRequetes = 0 }
}

# Appelant complete comme a l'installation (credentials, chemin, Parametres), a partir du texte donne.
function New-Appelant {
    param([string]$Texte, [string]$Campagnes = '[]', [string]$Echeance = 'null', [hashtable]$Remplace = @{})
    $w = $Texte | ConvertFrom-Json
    $w.name = $script:Prefixe + 'Appelant de campagne'
    foreach ($n in $w.nodes) {
        if ($n.type -eq 'n8n-nodes-base.webhook') { $n.parameters.path = 'chemin-long-de-test-0123456789'; Add-Member -InputObject $n.credentials.httpHeaderAuth -NotePropertyName id -NotePropertyValue 'JetonCred0001' -Force }
        if ($n.type -eq 'n8n-nodes-base.postgres') { Add-Member -InputObject $n.credentials.postgres -NotePropertyName id -NotePropertyValue 'RnVmtAcnLn3TDf0f' -Force }
        if ($n.name -ceq $script:NomParametres) {
            $c = $n.parameters.jsCode.Replace('A_REMPLACER_PAR_ID_DU_CANDIDAT_IMPORTE', 'ConducteurV042').Replace('A_REMPLACER_PAR_ID_TABLE_REGISTRE_CAMPAGNES', 'TableReg0001')
            $c = $c.Replace('campagnes_ouvertes: [],', 'campagnes_ouvertes: ' + $Campagnes + ',').Replace('ouvert_jusqu_au: null,', 'ouvert_jusqu_au: ' + $Echeance + ',')
            foreach ($k in $Remplace.Keys) { $c = $c.Replace([string]$k, [string]$Remplace[$k]) }
            $n.parameters.jsCode = $c
        }
    }
    Add-Member -InputObject $w -NotePropertyName settings -NotePropertyValue ([pscustomobject]@{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true; callerPolicy = 'workflowsFromSameOwner'; availableInMCP = $false }) -Force
    return (ConvertFrom-Json -InputObject (ConvertTo-Json -InputObject $w -Depth 100 -Compress))
}
function Get-Code {
    param($Wf, $Etat, [string]$Operation)
    try { Test-N8nContenu -Wf $Wf -Etat $Etat -Operation $Operation; return 'OK' } catch {
        $d = $_.Exception.Data
        if ($d -and $d['n8n_type'] -eq 'refus') { return [string]$d['n8n_code'] }
        return ('EXC:' + $_.Exception.Message)
    }
}
$script:Ok = 0; $script:Ko = 0
function Verifier {
    param([string]$Nom, [string]$Obtenu, [string]$Attendu)
    if ($Obtenu -ceq $Attendu) { $script:Ok++; Write-Output ('OK     ' + $Nom + ' (' + $Obtenu + ')') } else { $script:Ko++; Write-Output ('ECHEC  ' + $Nom + ' : obtenu ' + $Obtenu + ', attendu ' + $Attendu) }
}

$quand = "'" + [DateTime]::UtcNow.AddDays(2).ToString("yyyy-MM-dd'T'HH:mm:ss'Z'") + "'"
$conv = "['CAMP-CONV-01','CAMP-CONV-KRIS','CAMP-CONV-MEM']"
try {
    New-Ctx $script:Txt.E4 $script:Txt.N4
    $a4 = New-Appelant $script:Txt.N4
    Verifier 'APP-4 contre la reference proposee : publier (E16 a E19, C3)' (Get-Code $a4 $a4 'publier') 'OK'
    $a3 = New-Appelant $script:Txt.N3
    Verifier 'E19/C3 : remplacement sur place de APP-3 par APP-4 (modifier), reference proposee' (Get-Code (New-Appelant $script:Txt.N4) $a3 'modifier') 'OK'
    $o = New-Appelant $script:Txt.N4 $conv $quand
    Verifier 'E18 : ouverture des campagnes CAMP-CONV-* sans les ajouter a campagne_enveloppe (modifier)' (Get-Code $o (New-Appelant $script:Txt.N4) 'modifier') 'OK'
    Verifier 'E18 : fenetre ouverte : publier' (Get-Code $o $o 'publier') 'OK'
    $i = New-Appelant $script:Txt.N4 $conv $quand @{ "'CAMP-INT-01': 'ENV-DEVOS'" = "'CAMP-INT-01': 'ENV-DEVOS', 'CAMP-CONV-01': 'ENV-BENCH'" }
    Verifier 'E18 : inscription explicite CAMP-CONV-01 vers ENV-BENCH admise' (Get-Code $i (New-Appelant $script:Txt.N4) 'modifier') 'OK'
    $p = New-Appelant $script:Txt.N4 '[]' 'null' @{ "'ENV-BENCH': 15" = "'ENV-BENCH': 16" }
    Verifier 'E18 : plafond ENV-BENCH au-dessus de la politique : refus' (Get-Code $p (New-Appelant $script:Txt.N4) 'modifier') 'E18'
    $t = New-Appelant $script:Txt.N4
    $modifie = 'non'
    foreach ($n in $t.nodes) { if ($n.name -ceq ('Pr' + [char]0x00E9 + "parer l'appel")) { $avant = [string]$n.parameters.jsCode; $n.parameters.jsCode = [regex]::Replace($avant, "tour_id: [0-9]+, jeton: '[^'\r\n]*'", "tour_id: 1, jeton: 'abcdef01-2345-4678-9abc-def012345678'"); if ($n.parameters.jsCode -cne $avant) { $modifie = 'oui' } } }
    Verifier 'E19 : la mutation de la table de reservation a bien pris' $modifie 'oui'
    Verifier 'E19 : table de reservation modifiee hors reference (saisie dans n8n) : refus' (Get-Code $t $t 'publier') 'E19'

    # Avant fusion : la reference de depart (APP-3) refuse APP-4.
    New-Ctx $script:Txt.E3 $script:Txt.N3
    Verifier 'E19 : APP-4 contre la reference APP-3 (avant fusion) : refus' (Get-Code (New-Appelant $script:Txt.N4) (New-Appelant $script:Txt.N3) 'modifier') 'E19'
    # C3 : APP-4 avec le code APP-3 reporte dans les noeuds = structure de la reference APP-3 (seul le code differe).
    $m = New-Appelant $script:Txt.N4; $r = New-Appelant $script:Txt.N3
    foreach ($n in $m.nodes) { if ($n.type -eq 'n8n-nodes-base.code' -and $n.name -cne $script:NomParametres) { foreach ($x in $r.nodes) { if ($x.name -ceq $n.name) { $n.parameters.jsCode = $x.parameters.jsCode } } } }
    Verifier 'C3 : structure APP-4 (code APP-3 reporte) conforme a la reference APP-3' (Get-Code $m $m 'publier') 'OK'
    # Apres fusion : APP-3 ne peut plus etre publie ni reecrit.
    New-Ctx $script:Txt.E4 $script:Txt.N4
    $a3 = New-Appelant $script:Txt.N3
    Verifier 'E19 : APP-3 contre la reference proposee (apres fusion) : publier refuse' (Get-Code $a3 $a3 'publier') 'E19'
} finally {
    Remove-Item -LiteralPath $Tmp -Recurse -Force -ErrorAction SilentlyContinue
}
Write-Output ([string]$script:Ok + ' OK, ' + [string]$script:Ko + ' echec(s)')
if ($script:Ko -gt 0) { exit 1 }
exit 0

# appels_publier_commun.ps1 -- fonctions de l'outil de publication de trois enveloppes en recette (mission V2-PUB ; D-169, D-171, D-173 : phrases R1 et R2 de Kris ;
# GR-PUB-C8 : GO GR-A, O-5, D-230, D-250).
# A charger par "dot-sourcing". PowerShell 5.1. Fichier ASCII. Aucun effet de bord a l'import : des fonctions et des constantes seulement.
# Trois cibles fixees dans le code. Appels emis, tous sur la seule cible demandee : GET ; POST activate (ecrire) ; POST deactivate (retour) ;
# PUT, sur les seules cibles des fiches et de la competence (reglages avant publication, retablissement ensuite). La cible memoire ne recoit jamais de PUT.
# Le retour (restauration automatique ou mode restaurer) n'active jamais. Ni suppression, ni autre workflow. n8n_acces n'est ni utilise pour ecrire, ni modifie.

. (Join-Path $PSScriptRoot 'appels_lire_commun.ps1')

$script:PublierCibleFiches = 'ahNoCB9QJL9cEMRG'
$script:PublierCibleMemoire = 'sTxAGrW9Zt5mpnQn'
$script:PublierCibleCompetence = 'C8GrPyxjt2ZQcyGs'
$script:PublierCibles = @($script:PublierCibleFiches, $script:PublierCibleMemoire, $script:PublierCibleCompetence)
# Cibles dont les reglages sont forces par un PUT avant publication.
$script:PublierCiblesReglees = @($script:PublierCibleFiches, $script:PublierCibleCompetence)
# Competence (O-5 et condition ajoutee, SEC-GR-REVUE paragraphe 1) : credential PostgreSQL exige, et liste fermee des types de noeuds admis
# (ceux de la copie lue le 03/12). Un type hors liste refuse la publication : un declencheur ne se reconnait pas toujours a son nom.
$script:PublierCredentialPostgres = 'RnVmtAcnLn3TDf0f'
$script:PublierTypePostgres = 'n8n-nodes-base.postgres'
$script:PublierTypesCompetence = @('n8n-nodes-base.executeWorkflowTrigger', 'n8n-nodes-base.code', 'n8n-nodes-base.if', 'n8n-nodes-base.httpRequest', 'n8n-nodes-base.postgres', 'n8n-nodes-base.stickyNote')
$script:PublierAppelant = 'QsgMYbHgIoSNeYG2'
$script:PublierModes = @('lire', 'ecrire', 'ecrire_connecteur_maintenu', 'restaurer')
$script:PublierMotifGoRef = '^GO_PUB_[A-Za-z0-9_-]{4,40}\z'
$script:PublierMotifRelance = '^KRIS_[A-Za-z0-9_-]{4,40}\z'
$script:PublierMotifSauvegarde = '^publication_[0-9]{8}T[0-9]{9}Z_(ahNoCB9QJL9cEMRG|sTxAGrW9Zt5mpnQn|C8GrPyxjt2ZQcyGs)_GO_PUB_[A-Za-z0-9_-]{4,40}_(ecriture|restauration)\.json\z'
$script:PublierChampsSauvegarde = @('id', 'name', 'active', 'isArchived', 'versionId', 'activeVersionId', 'nodes', 'connections', 'settings')
# Constat de SECURITY (mode ecrire_connecteur_maintenu seulement) : fichier du depot, nom, empreinte et ligne exacts.
$script:PublierMotifConstat = '^SEC-CONNECTEUR-ahNoCB9QJL9cEMRG[A-Za-z0-9_-]{0,40}\.md\z'
$script:PublierDossierConstats = Join-Path $script:DepotRacine 'preparation\CONVERGENCE_V2'
# Reglages poses avant publication sur la cible des fiches (R1) et sur la competence (O-5, memes valeurs) : appelant unique, conservation coupee,
# acces par connecteur coupe. Valeurs JSON brutes.
$script:PublierReglagesFiches = [ordered]@{
    callerPolicy             = '"workflowsFromAList"'
    callerIds                = '"QsgMYbHgIoSNeYG2"'
    saveDataSuccessExecution = '"none"'
    saveDataErrorExecution   = '"none"'
    saveManualExecutions     = 'false'
    saveExecutionProgress    = 'false'
    availableInMCP           = 'false'
}
# Noms de reglages que le mode lire peut restituer (vocabulaire fixe ; les autres sont seulement comptes).
$script:PublierNomsReglages = @('executionOrder', 'callerPolicy', 'callerIds', 'availableInMCP', 'saveDataSuccessExecution', 'saveDataErrorExecution', 'saveManualExecutions', 'saveExecutionProgress', 'executionTimeout', 'errorWorkflow', 'timezone', 'binaryMode', 'timeSavedMode', 'timeSavedPerExecution')

function Send-PubliEcriture {
    # SEUL point d'ecriture. La cible est reverifiee ici contre la liste fixe. Rend le statut HTTP (0 : transport en echec).
    param([string]$Action, [string]$Cible, [string]$Corps)
    if ($script:PublierCibles -cnotcontains $Cible) { Stop-N8nRefus 'P2' 'cible hors de la liste fixe ; aucune requete.' }
    if ($Action -ceq 'remplacer') {
        if ($script:PublierCiblesReglees -cnotcontains $Cible) { Stop-N8nRefus 'P2' 'aucune modification de definition ni de reglage sur cette cible.' }
        $methode = 'PUT'; $chemin = '/workflows/' + $Cible
    }
    elseif ($Action -ceq 'publier') { $methode = 'POST'; $chemin = '/workflows/' + $Cible + '/activate'; $Corps = '{}' }
    elseif ($Action -ceq 'depublier') { $methode = 'POST'; $chemin = '/workflows/' + $Cible + '/deactivate'; $Corps = '{}' }
    else { Stop-N8nRefus 'P1' 'appel non autorise.' }
    $req = @{ Methode = $methode; Url = ([string]$script:Ctx.Base + $chemin); Chemin = $chemin; Corps = $Corps; Entetes = @{ 'X-N8N-API-KEY' = [string]$script:Ctx.Cle; 'Accept' = 'application/json' } }
    $script:Ctx.NbRequetes++
    try { $rep = & $script:Ctx.Transport $req } catch { return 0 }
    if ($null -eq $rep -or $null -eq (Get-N8nProp $rep 'Statut')) { return 0 }
    return [int](Get-N8nProp $rep 'Statut')
}

function Test-PubliVide {
    # pinData et staticData : absent, null, objet vide, ou texte vide.
    param($V)
    if ($null -eq $V) { return $true }
    if ($V -is [string]) { return (@('', '{}', 'null') -ccontains $V.Trim()) }
    if (Test-N8nObjet $V) { return (@(Get-N8nNoms $V).Count -eq 0) }
    return $false
}

function Get-PubliCanonCle {
    # Valeur canonique d'un reglage ; "absent" si la cle n'existe pas (distinct de null).
    param($Reglages, [string]$Cle)
    if (-not (Test-N8nProp $Reglages $Cle)) { return 'absent' }
    return ('=' + (ConvertTo-N8nCanon -V (Get-N8nBrut $Reglages $Cle)))
}

function Get-PubliClesDifferentes {
    # Noms des reglages dont la presence ou la valeur different. Rendus un a un : a lire avec @(...).
    param($A, $B)
    $noms = @(@(Get-N8nNoms $A) + @(Get-N8nNoms $B) | Select-Object -Unique)
    return @($noms | Where-Object { (Get-PubliCanonCle $A $_) -cne (Get-PubliCanonCle $B $_) })
}

function Test-PubliDeclencheurs {
    # Le seul declencheur admis est l'appel par un autre workflow : publier un webhook ou une planification ouvrirait une autre entree.
    param($Wf)
    $appel = 0
    $noeuds = Get-N8nBrut $Wf 'nodes'
    foreach ($n in @($noeuds)) {
        $t = [string](Get-N8nChaine $n 'type')
        if ($t -ceq 'n8n-nodes-base.executeWorkflowTrigger') { $appel++; continue }
        if ($t -match '(?i)(trigger|\.webhook|\.cron|\.interval|\.start)\z') { return $false }
    }
    return ($appel -ge 1)
}

function Test-PubliTypesCompetence {
    # Competence : chaque noeud doit etre d'un type de la liste fermee (casse exacte).
    param($Wf)
    $noeuds = Get-N8nBrut $Wf 'nodes'
    foreach ($n in @($noeuds)) {
        if ($script:PublierTypesCompetence -cnotcontains [string](Get-N8nChaine $n 'type')) { return $false }
    }
    return $true
}

function Test-PubliCredentialPostgres {
    # Competence : un noeud PostgreSQL au moins ; chaque noeud PostgreSQL, et tout noeud portant un credential postgres, porte l'identifiant exige.
    param($Wf)
    $nb = 0
    $noeuds = Get-N8nBrut $Wf 'nodes'
    foreach ($n in @($noeuds)) {
        $estPostgres = ((Get-N8nChaine $n 'type') -ceq $script:PublierTypePostgres)
        $creds = Get-N8nBrut $n 'credentials'
        $porte = ((Test-N8nObjet $creds) -and (Test-N8nProp $creds 'postgres'))
        if (-not $estPostgres -and -not $porte) { continue }
        if (-not $porte) { return $false }
        $c = Get-N8nBrut $creds 'postgres'
        if (-not (Test-N8nObjet $c) -or (Get-N8nChaine $c 'id') -cne $script:PublierCredentialPostgres) { return $false }
        if ($estPostgres) { $nb++ }
    }
    return ($nb -ge 1)
}

function Get-PubliPrealables {
    # Conditions sur l'etat lu avant une publication. Rend la liste des conditions non remplies (vide : publication possible).
    param([string]$Cible, $Wf)
    $res = New-Object System.Collections.ArrayList
    $s = Get-N8nBrut $Wf 'settings'
    if (-not (Test-N8nObjet $s)) { [void]$res.Add('REGLAGES_ILLISIBLES') }
    elseif ($Cible -ceq $script:PublierCibleMemoire) {
        if ((Get-N8nChaine $s 'callerPolicy') -cne 'workflowsFromAList') { [void]$res.Add('POLITIQUE_NON_LISTE') }
        $c = Get-N8nChaine $s 'callerIds'
        if ($null -eq $c -or $c.Trim() -cne $script:PublierAppelant) { [void]$res.Add('APPELANTS_INATTENDUS') }
    }
    $p = Get-AppelsPublication $Wf
    if ($p.Publie -cne 'non') { [void]$res.Add($(if ($p.Publie -ceq 'oui') { 'DEJA_PUBLIE' } else { 'PUBLICATION_INCONNUE' })) }
    $arch = Get-N8nBrut $Wf 'isArchived'
    if ($null -ne $arch -and ($arch -isnot [bool] -or $arch)) { [void]$res.Add('ARCHIVE') }
    if (-not (Test-PubliVide (Get-N8nBrut $Wf 'pinData'))) { [void]$res.Add('DONNEES_EPINGLEES') }
    if (-not (Test-PubliVide (Get-N8nBrut $Wf 'staticData'))) { [void]$res.Add('DONNEES_STATIQUES') }
    if (-not (Test-PubliDeclencheurs $Wf)) { [void]$res.Add('DECLENCHEUR_NON_ADMIS') }
    if ($Cible -ceq $script:PublierCibleCompetence) {
        if (-not (Test-PubliTypesCompetence $Wf)) { [void]$res.Add('TYPE_DE_NOEUD_NON_ADMIS') }
        if (-not (Test-PubliCredentialPostgres $Wf)) { [void]$res.Add('CREDENTIAL_POSTGRES_NON_CONFORME') }
    }
    return , $res.ToArray()
}

function New-PubliCorps {
    # Corps du PUT : name, nodes, connections, settings recopies A L'OCTET du texte donne. $Modifs : reglages remplaces ou ajoutes (JSON brut) ;
    # $Omettre : reglages retires du corps.
    param([string]$Texte, $Modifs = $null, [string[]]$Omettre = @())
    $m = Select-AppelsMembres (Get-AppelsMembres $Texte) @('name', 'nodes', 'connections', 'settings')
    if (@($m).Count -ne 4) { Stop-N8nTech 'corps : champ manquant (name, nodes, connections, settings).' }
    $neufs = New-Object System.Collections.ArrayList
    foreach ($x in $m) {
        if ($x.Nom -cne 'settings' -or ($null -eq $Modifs -and $Omettre.Count -eq 0)) { [void]$neufs.Add($x); continue }
        $reg = New-Object System.Collections.ArrayList
        $vus = @{}
        foreach ($r in (Get-AppelsMembres $x.Valeur)) {
            if ($Omettre -ccontains $r.Nom) { continue }
            if ($null -ne $Modifs -and @($Modifs.Keys) -ccontains $r.Nom) { $vus[$r.Nom] = $true; [void]$reg.Add(@{ Nom = $r.Nom; CleBrute = $r.CleBrute; Valeur = $Modifs[$r.Nom] }) }
            else { [void]$reg.Add($r) }
        }
        if ($null -ne $Modifs) {
            foreach ($k in @($Modifs.Keys)) { if (-not $vus.ContainsKey($k) -and $Omettre -cnotcontains $k) { [void]$reg.Add(@{ Nom = $k; CleBrute = ('"' + $k + '"'); Valeur = $Modifs[$k] }) } }
        }
        [void]$neufs.Add(@{ Nom = $x.Nom; CleBrute = $x.CleBrute; Valeur = (ConvertTo-AppelsObjetTexte $reg.ToArray()) })
    }
    return (ConvertTo-AppelsObjetTexte $neufs.ToArray())
}

function Compare-PubliEtat {
    # Ecarts entre la reference (lecture avant ecriture, ou sauvegarde) et la relecture.
    # $Reglages : reglages attendus. $Publie : oui | non. $Connecteur 'maintenu' : availableInMCP n'a pas ete demande ; il doit etre
    # celui de la reference, ou la valeur false.
    param($Ref, $Lu, $Reglages, [string]$Publie, [string]$Connecteur = 'inchange')
    $e = New-Object System.Collections.ArrayList
    foreach ($d in @(@('name', 'nom'), @('nodes', 'noeuds'), @('connections', 'connexions'), @('isArchived', 'archive'))) {
        if ((Get-AppelsCanon $Ref $d[0]) -cne (Get-AppelsCanon $Lu $d[0])) { [void]$e.Add($d[1]) }
    }
    $sl = Get-N8nBrut $Lu 'settings'
    if (-not (Test-N8nObjet $sl)) { [void]$e.Add('reglages') }
    else {
        foreach ($k in (Get-PubliClesDifferentes $Reglages $sl)) {
            if ($k -ceq 'availableInMCP') {
                if ($Connecteur -ceq 'maintenu') { continue }
                [void]$e.Add('connecteur')
            }
            elseif (@('callerPolicy', 'callerIds') -ccontains $k) { [void]$e.Add($k) }
            elseif ($k -cmatch '^save') { [void]$e.Add('conservation') }
            else { [void]$e.Add('reglages') }
        }
        if ($Connecteur -ceq 'maintenu') {
            $v = Get-PubliCanonCle $sl 'availableInMCP'
            if ($v -cne (Get-PubliCanonCle (Get-N8nBrut $Ref 'settings') 'availableInMCP') -and $v -cne '=false') { [void]$e.Add('connecteur') }
        }
    }
    if (-not (Test-PubliVide (Get-N8nBrut $Lu 'pinData')) -or -not (Test-PubliVide (Get-N8nBrut $Lu 'staticData'))) { [void]$e.Add('donnees') }
    $act = Get-N8nBrut $Lu 'active'
    $avid = [string](Get-N8nChaine $Lu 'activeVersionId')
    if ($act -isnot [bool]) { [void]$e.Add('publication_illisible') }
    elseif ($Publie -ceq 'non') { if ($act -or $avid) { [void]$e.Add('publication_inattendue') } }
    else {
        if (-not $act -or -not $avid -or $avid -cne [string](Get-N8nChaine $Lu 'versionId')) { [void]$e.Add('publication') }
        $av = Get-N8nBrut $Lu 'activeVersion'
        if ($null -ne $av) { foreach ($k in @('nodes', 'connections')) { if ((Get-AppelsCanon $av $k) -cne (Get-AppelsCanon $Ref $k)) { [void]$e.Add('version_publiee'); break } } }
    }
    return , @($e.ToArray() | Select-Object -Unique)
}

function Read-PubliRelecture {
    # Relecture de la cible ; $null si elle echoue (l'etat est alors inconnu).
    param([string]$Cible)
    try { return (Get-AppelsWorkflow -Id $Cible) }
    catch { Write-N8nLigne ('relecture en echec : ' + (Get-AppelsMessage $_.Exception)); return $null }
}

function Test-PubliNonPublie {
    param($Lu)
    return ($null -ne $Lu -and (Get-AppelsPublication $Lu.Wf).Publie -ceq 'non')
}

function Invoke-PubliRetour {
    # Retour a un etat non publie, puis, sur les cibles reglees seulement, a la definition et aux reglages de reference. N'active jamais.
    # Le PUT de retablissement n'a lieu que sur une cible RELUE non publiee : sinon il remettrait en service des reglages plus ouverts.
    # $DefinitionIntouchable (mode restaurer) : pas de PUT si autre chose que les reglages geres par l'outil differe de la sauvegarde.
    # Rend @{ Ok ; Depublie ; Ecarts ; Lu }.
    param([string]$Cible, [string]$TexteRef, $Ref, [bool]$ActivationTentee, [string]$Connecteur, [bool]$DefinitionIntouchable = $false)
    $sr = Get-N8nBrut $Ref 'settings'
    $lu = Read-PubliRelecture $Cible
    if ($ActivationTentee -or -not (Test-PubliNonPublie $lu)) {
        $st = Send-PubliEcriture -Action 'depublier' -Cible $Cible
        Write-N8nLigne ('retour : depublication, statut HTTP ' + $st + '.')
        $lu = Read-PubliRelecture $Cible
    }
    if (-not (Test-PubliNonPublie $lu)) { return @{ Ok = $false; Depublie = $false; Ecarts = @('depublication_non_confirmee'); Lu = $lu } }
    $e = Compare-PubliEtat -Ref $Ref -Lu $lu.Wf -Reglages $sr -Publie 'non'
    if ($e.Count -eq 0 -or $script:PublierCiblesReglees -cnotcontains $Cible) { return @{ Ok = ($e.Count -eq 0); Depublie = $true; Ecarts = $e; Lu = $lu } }
    $sl = Get-N8nBrut $lu.Wf 'settings'
    if ($DefinitionIntouchable) {
        $autres = @($e | Where-Object { @('nom', 'noeuds', 'connexions', 'archive', 'donnees') -ccontains $_ })
        if (Test-N8nObjet $sl) { $autres += @(Get-PubliClesDifferentes $sr $sl | Where-Object { @($script:PublierReglagesFiches.Keys) -cnotcontains $_ } | ForEach-Object { 'reglage_non_gere' } | Select-Object -Unique) }
        else { $autres += 'reglages' }
        if ($autres.Count -gt 0) { return @{ Ok = $false; Depublie = $true; Ecarts = $autres; Lu = $lu } }
    }
    # En connecteur maintenu, availableInMCP n'est renvoye que si l'instance en a change la valeur.
    $omettre = @()
    if ($Connecteur -ceq 'maintenu' -and (Test-N8nObjet $sl) -and (Get-PubliCanonCle $sl 'availableInMCP') -ceq (Get-PubliCanonCle $sr 'availableInMCP')) { $omettre = @('availableInMCP') }
    $st = Send-PubliEcriture -Action 'remplacer' -Cible $Cible -Corps (New-PubliCorps -Texte $TexteRef -Omettre $omettre)
    Write-N8nLigne ('retour : retablissement (PUT), statut HTTP ' + $st + '.')
    $lu = Read-PubliRelecture $Cible
    if ($null -ne $lu -and -not (Test-PubliNonPublie $lu)) {
        $st = Send-PubliEcriture -Action 'depublier' -Cible $Cible
        Write-N8nLigne ('retour : nouvelle depublication, statut HTTP ' + $st + '.')
        $lu = Read-PubliRelecture $Cible
    }
    if (-not (Test-PubliNonPublie $lu)) { return @{ Ok = $false; Depublie = $false; Ecarts = @('depublication_non_confirmee'); Lu = $lu } }
    $e = Compare-PubliEtat -Ref $Ref -Lu $lu.Wf -Reglages $sr -Publie 'non'
    return @{ Ok = ($e.Count -eq 0); Depublie = $true; Ecarts = $e; Lu = $lu }
}

function Complete-PubliRetour {
    # Conclusion d'un retour : code attendu si confirme, code 4 sinon.
    param($Resultat, [int]$CodeConfirme, [string]$Sauvegarde)
    if ($Resultat.Ok) {
        Write-N8nLigne 'RETOUR CONFIRME : cible non publiee ; definition et reglages de reference relus. Arret.'
        return $CodeConfirme
    }
    Write-N8nLigne ('RETOUR NON CONFIRME : non_publie=' + $(if ($Resultat.Depublie) { 'confirme' } else { 'NON_CONFIRME' }) + ' ecarts=' + (@($Resultat.Ecarts) -join ',') + '. Arret : ne rien relancer ; prevenir ZEUS et Kris. Sauvegarde : ' + $Sauvegarde)
    return 4
}

function Save-PubliEtat {
    # Sauvegarde horodatee hors depot, jamais ecrasee : champs utiles recopies a l'octet. Motif de secret : aucun fichier (rend la liste des motifs).
    param([string]$Dossier, [string]$Texte, [string]$Cible, [string]$GoRef, [string]$Genre)
    $copie = ConvertTo-AppelsObjetTexte (Select-AppelsMembres (Get-AppelsMembres $Texte) $script:PublierChampsSauvegarde)
    $trouves = Find-AppelsSecrets -Texte $copie
    if ($trouves.Count -gt 0) { return @{ Motifs = $trouves; Texte = $copie; Chemin = $null; Sha = $null } }
    if (-not (Test-Path -LiteralPath $Dossier)) { [void](New-Item -ItemType Directory -Force -Path $Dossier) }
    $f = Join-Path $Dossier ('publication_' + (Get-AppelsHorodatage) + '_' + $Cible + '_' + $GoRef + '_' + $Genre + '.json')
    $sha = Write-AppelsFichierNeuf -Chemin $f -Texte $copie
    return @{ Motifs = @(); Texte = $copie; Chemin = $f; Sha = $sha }
}

function Get-PubliMarque {
    param([string]$Dossier, [string]$Nom)
    return (Join-Path (Join-Path $Dossier 'go') $Nom)
}

function New-PubliMarque {
    # Marqueur cree seulement s'il n'existe pas. Rend $false s'il existait deja.
    param([string]$Dossier, [string]$Nom)
    $d = Join-Path $Dossier 'go'
    if (-not (Test-Path -LiteralPath $d)) { [void](New-Item -ItemType Directory -Force -Path $d) }
    try { $fs = New-Object System.IO.FileStream((Join-Path $d $Nom), [System.IO.FileMode]::CreateNew) }
    catch { if (Test-Path -LiteralPath (Join-Path $d $Nom)) { return $false }; Stop-N8nTech 'marqueur impossible a creer.' }
    $fs.Dispose()
    return $true
}

function Test-PubliGoRefLibre {
    param([string]$Dossier, [string]$GoRef)
    if ($GoRef -cnotmatch $script:PublierMotifGoRef) { Stop-N8nRefus 'P3' '-GoRef obligatoire, de la forme GO_PUB_..., pour ecrire ou restaurer.' }
    if (Test-Path -LiteralPath (Get-PubliMarque $Dossier ($GoRef + '.consomme'))) { Stop-N8nRefus 'P3' 'reference -GoRef deja consommee (usage unique) ; aucune ecriture.' }
}

function Use-PubliGoRef {
    param([string]$Dossier, [string]$GoRef)
    if (-not (New-PubliMarque $Dossier ($GoRef + '.consomme'))) { Stop-N8nRefus 'P3' 'reference -GoRef deja consommee (usage unique) ; aucune ecriture.' }
}

function Test-PubliLancement {
    # Un lancement ayant ecrit par cible ; un nouveau seulement avec la reference de l'accord de Kris, a usage unique.
    param([string]$Dossier, [string]$Cible, [string]$RelanceKris)
    $deja = Test-Path -LiteralPath (Get-PubliMarque $Dossier ('publication_' + $Cible + '.ecrit'))
    if (-not $RelanceKris) {
        if ($deja) { Stop-N8nRefus 'P4' 'un lancement a deja ecrit sur cette cible ; nouveau lancement : accord de Kris (-RelanceKris).' }
        return
    }
    if ($RelanceKris -cnotmatch $script:PublierMotifRelance) { Stop-N8nRefus 'P4' '-RelanceKris : reference de la forme KRIS_...' }
    if (-not $deja) { Stop-N8nRefus 'P4' '-RelanceKris sans lancement anterieur ayant ecrit sur cette cible.' }
    if (Test-Path -LiteralPath (Get-PubliMarque $Dossier ($RelanceKris + '.relance'))) { Stop-N8nRefus 'P4' 'reference -RelanceKris deja consommee (usage unique).' }
}

function Test-PubliConstat {
    # Constat ecrit de SECURITY : l'accessibilite effective par connecteur ne cree pas d'exposition supplementaire non maitrisee (R1), pour CET etat.
    param([string]$Dossier, [string]$Nom, [string]$Empreinte, [string]$EtatAttendu)
    if ($Nom -cnotmatch $script:PublierMotifConstat -or $Empreinte -cnotmatch '^[0-9a-f]{64}\z') { Stop-N8nRefus 'P13' 'constat de SECURITY exige : -Constat (nom de fichier seul) et -EmpreinteConstat.' }
    $f = Join-Path $Dossier $Nom
    if (-not (Test-Path -LiteralPath $f -PathType Leaf)) { Stop-N8nRefus 'P13' 'constat introuvable.' }
    $octets = [System.IO.File]::ReadAllBytes($f)
    if ((Get-AppelsShaOctets $octets) -cne $Empreinte) { Stop-N8nRefus 'P13' 'empreinte du constat differente.' }
    $lignes = @(($script:Utf8.GetString($octets) -split "`n") | ForEach-Object { $_.TrimEnd("`r").TrimStart([char]0xFEFF) } | Where-Object { $_.Contains('CONSTAT_CONNECTEUR') })
    $voulue = 'CONSTAT_CONNECTEUR cible=' + $script:PublierCibleFiches + ' exposition=maitrisee etat=' + $EtatAttendu
    if ($lignes.Count -ne 1 -or $lignes[0] -cne $voulue) { Stop-N8nRefus 'P13' 'le constat ne porte pas, une seule fois, la ligne attendue pour cette cible et cet etat.' }
}

function Format-PubliConservation {
    # Conservation des executions et connecteur : vocabulaire fixe ; noms de reglages connus seulement.
    param($Wf)
    $s = Get-N8nBrut $Wf 'settings'
    if (-not (Test-N8nObjet $s)) { return 'reglages illisibles' }
    $parts = foreach ($d in @(@('succes', 'saveDataSuccessExecution'), @('erreur', 'saveDataErrorExecution'), @('manuelles', 'saveManualExecutions'), @('progression', 'saveExecutionProgress'), @('connecteur', 'availableInMCP'))) {
        $v = Get-PubliCanonCle $s $d[1]
        $t = 'autre'
        if ($v -ceq 'absent') { $t = 'absent' }
        elseif (@('="all"', '="none"', '=true', '=false', '="DEFAULT"') -ccontains $v) { $t = $v.Substring(1).Trim('"') }
        $d[0] + '=' + $t
    }
    $noms = @(Get-N8nNoms $s)
    $connus = @($script:PublierNomsReglages | Where-Object { $noms -ccontains $_ })
    return (($parts -join ' ') + ' cles_reglages=' + ($connus -join ',') + ' autres_cles=' + ($noms.Count - $connus.Count))
}

function Get-PubliTraces {
    # Lignes "avant_ecriture" que ecrire a consignees au journal pour CETTE sauvegarde (meme nom, meme empreinte).
    param([string]$Dossier, [string]$Nom, [string]$Sha)
    $res = New-Object System.Collections.ArrayList
    $f = Join-Path $Dossier $script:AppelsNomJournal
    if (Test-Path -LiteralPath $f -PathType Leaf) {
        foreach ($ligne in [System.IO.File]::ReadAllLines($f, $script:Utf8)) {
            try { $o = ConvertFrom-Json -InputObject $ligne } catch { continue }
            if ((Get-N8nChaine $o 'outil') -ceq 'appels_publier' -and @('ecrire', 'ecrire_connecteur_maintenu') -ccontains (Get-N8nChaine $o 'mode') -and (Get-N8nChaine $o 'resultat') -ceq 'avant_ecriture' -and
                (Get-N8nChaine $o 'sauvegarde') -ceq $Nom -and (Get-N8nChaine $o 'sauvegarde_sha256') -ceq $Sha) { [void]$res.Add($o) }
        }
    }
    return , $res.ToArray()
}

function Invoke-PubliEcrire {
    param($Dossiers, [string]$Cible, [string]$Mode, [string]$GoRef, [string]$EtatAttendu, [string]$RelanceKris, [string]$NomConstat, [string]$EmpreinteConstat, $Suivi)
    $reglee = ($script:PublierCiblesReglees -ccontains $Cible)
    $connecteur = 'inchange'
    # Le connecteur maintenu n'existe que pour les fiches (controle P2 a l'entree) : la competence est toujours demandee connecteur coupe (O-5).
    if ($reglee) { $connecteur = $(if ($Mode -ceq 'ecrire_connecteur_maintenu' -and $Cible -ceq $script:PublierCibleFiches) { 'maintenu' } else { 'coupe' }) }
    Test-PubliGoRefLibre -Dossier $Dossiers.Journal -GoRef $GoRef
    if ($EtatAttendu -cnotmatch '^[0-9a-f]{64}\z') { Stop-N8nRefus 'P5' '-EtatAttendu obligatoire : empreinte de l etat relu par SECURITY.' }
    Test-PubliLancement -Dossier $Dossiers.Journal -Cible $Cible -RelanceKris $RelanceKris
    if ($connecteur -ceq 'maintenu') { Test-PubliConstat -Dossier $Dossiers.Constats -Nom $NomConstat -Empreinte $EmpreinteConstat -EtatAttendu $EtatAttendu }

    $avant = Get-AppelsWorkflow -Id $Cible
    Write-N8nLigne ('avant : ' + (Format-AppelsEtat $Cible $avant.Wf))
    Write-N8nLigne ('avant : ' + (Format-PubliConservation $avant.Wf))
    $Suivi.EtatAvant = Get-AppelsEmpreinteEtat $avant.Wf
    if ($Suivi.EtatAvant -cne $EtatAttendu) { Stop-N8nRefus 'P5' 'l etat de la cible differe de l etat attendu ; aucune ecriture.' }
    $pre = Get-PubliPrealables -Cible $Cible -Wf $avant.Wf
    if ($pre.Count -gt 0) { Stop-N8nRefus 'P6' ('conditions non remplies : ' + ($pre -join ',') + ' ; aucune ecriture.') }

    # Reglages attendus une fois publie : cibles reglees, ceux du corps du PUT ; memoire, ceux lus (aucun PUT).
    $corps = $null
    $reglages = Get-N8nBrut $avant.Wf 'settings'
    if ($reglee) {
        $omettre = @()
        if ($connecteur -ceq 'maintenu') { $omettre = @('availableInMCP') }
        $corps = New-PubliCorps -Texte $avant.Texte -Modifs $script:PublierReglagesFiches -Omettre $omettre
        $c = ConvertFrom-Json -InputObject $corps
        foreach ($k in @('name', 'nodes', 'connections')) { if ((Get-AppelsCanon $c $k) -cne (Get-AppelsCanon $avant.Wf $k)) { Stop-N8nTech 'corps different de la lecture.' } }
        $sc = Get-N8nBrut $c 'settings'
        $touches = @(Get-PubliClesDifferentes $reglages $sc | Where-Object { @($script:PublierReglagesFiches.Keys) -cnotcontains $_ })
        if ($touches.Count -gt 0) { Stop-N8nTech 'reglages du corps differents de la lecture hors des reglages prevus.' }
        foreach ($k in @($script:PublierReglagesFiches.Keys)) {
            if ($omettre -ccontains $k) { if (Test-N8nProp $sc $k) { Stop-N8nTech 'corps : reglage a omettre present.' } }
            elseif ((Get-PubliCanonCle $sc $k) -cne ('=' + $script:PublierReglagesFiches[$k])) { Stop-N8nTech 'corps : reglage prevu absent ou different.' }
        }
        $reglages = $sc
    }

    $sv = Save-PubliEtat -Dossier (Join-Path $Dossiers.Sortie 'sauvegardes') -Texte $avant.Texte -Cible $Cible -GoRef $GoRef -Genre 'ecriture'
    if ($sv.Motifs.Count -gt 0) {
        foreach ($t in $sv.Motifs) { Write-N8nLigne ('  motif | noeud : ' + $t) }
        Stop-N8nRefus 'P7' 'motif de secret dans la definition : aucune sauvegarde, aucune ecriture.'
    }
    Write-N8nLigne ('sauvegarde=' + $sv.Chemin)
    Write-N8nLigne ('sauvegarde_sha256=' + $sv.Sha)
    # Le journal doit etre inscriptible avant d'ecrire : une erreur ici arrete avant toute ecriture.
    Write-AppelsJournal -Dossier $Dossiers.Journal -Champs ([ordered]@{ outil = 'appels_publier'; mode = $Mode; cible = $Cible; go_ref = $GoRef; relance_kris = $(if ($RelanceKris) { $RelanceKris } else { $null }); resultat = 'avant_ecriture'; etat_avant = $Suivi.EtatAvant; connecteur = $connecteur; constat = $(if ($connecteur -ceq 'maintenu') { $NomConstat } else { $null }); constat_sha256 = $(if ($connecteur -ceq 'maintenu') { $EmpreinteConstat } else { $null }); sauvegarde = (Split-Path -Leaf $sv.Chemin); sauvegarde_sha256 = $sv.Sha })
    Use-PubliGoRef -Dossier $Dossiers.Journal -GoRef $GoRef
    if ($RelanceKris -and -not (New-PubliMarque $Dossiers.Journal ($RelanceKris + '.relance'))) { Stop-N8nRefus 'P4' 'reference -RelanceKris deja consommee (usage unique).' }
    $marque = 'publication_' + $Cible + '.ecrit'
    $marqueNeuve = New-PubliMarque $Dossiers.Journal $marque

    # A partir d'ici, toute anomalie conduit au retour (depublication, retablissement).
    $activation = $false
    try {
        $suite = $true
        if ($reglee) {
            $st = Send-PubliEcriture -Action 'remplacer' -Cible $Cible -Corps $corps
            Write-N8nLigne ('reglages : PUT, statut HTTP ' + $st + '.')
            $lu = Read-PubliRelecture $Cible
            if ($st -ne 200 -and $null -ne $lu -and (Get-AppelsEmpreinteEtat $lu.Wf) -ceq $Suivi.EtatAvant) {
                if ($marqueNeuve) { Remove-Item -LiteralPath (Get-PubliMarque $Dossiers.Journal $marque) -Force }
                Write-N8nLigne 'ARRET : reglages refuses ou sans reponse ; etat relu inchange ; NON PUBLIE. -GoRef consommee.'
                return 1
            }
            if ($st -ne 200) { $suite = $false; Write-N8nLigne 'ECART : reglages refuses ou sans reponse, etat modifie ou inconnu.' }
            elseif ($null -eq $lu) { $suite = $false; Write-N8nLigne 'ECART : relecture impossible apres le PUT.' }
            else {
                $e = Compare-PubliEtat -Ref $avant.Wf -Lu $lu.Wf -Reglages $reglages -Publie 'non' -Connecteur $connecteur
                if ($e.Count -gt 0) {
                    $suite = $false
                    Write-N8nLigne ('ECART apres reglages : ' + ($e -join ',') + '.')
                    if ($connecteur -ceq 'coupe' -and $e -ccontains 'connecteur') { Write-N8nLigne 'NON PUBLIE : acces par connecteur non coupe. Sans constat ecrit de SECURITY, aucune publication.' }
                }
            }
        }
        if ($suite) {
            $activation = $true
            $st = Send-PubliEcriture -Action 'publier' -Cible $Cible
            Write-N8nLigne ('publication : statut HTTP ' + $st + '.')
            $lu = Read-PubliRelecture $Cible
            if ($null -eq $lu) { Write-N8nLigne 'ECART : relecture impossible apres la publication.' }
            else {
                $e = Compare-PubliEtat -Ref $avant.Wf -Lu $lu.Wf -Reglages $reglages -Publie 'oui' -Connecteur $connecteur
                if ($st -ne 200) { $e = @($e) + 'publication_refusee' }
                if (@($e).Count -eq 0) {
                    Write-N8nLigne ('apres : ' + (Format-AppelsEtat $Cible $lu.Wf))
                    Write-N8nLigne ('apres : ' + (Format-PubliConservation $lu.Wf))
                    $Suivi.EtatApres = Get-AppelsEmpreinteEtat $lu.Wf
                    Write-N8nLigne ('PUBLICATION CONFIRMEE : noeuds inchanges ; ' + $(if (-not $reglee) { 'reglages et appelants inchanges.' } elseif ($connecteur -ceq 'coupe') { 'appelant unique, conservation coupee, connecteur coupe.' } else { 'appelant unique, conservation coupee, CONNECTEUR NON DEMANDE (constat de SECURITY ' + $NomConstat + ').' }))
                    return 0
                }
                Write-N8nLigne ('ECART apres publication : ' + (@($e) -join ',') + '.')
            }
        }
    } catch {
        Write-N8nLigne ('ECART : ' + (Get-AppelsMessage $_.Exception))
    }
    try { $res = Invoke-PubliRetour -Cible $Cible -TexteRef $sv.Texte -Ref (ConvertFrom-Json -InputObject $sv.Texte) -ActivationTentee $activation -Connecteur $connecteur }
    catch { $res = @{ Ok = $false; Depublie = $false; Ecarts = @('retour_interrompu') }; Write-N8nLigne ('retour en echec : ' + (Get-AppelsMessage $_.Exception)) }
    if ($null -ne $res.Lu) { $Suivi.EtatApres = Get-AppelsEmpreinteEtat $res.Lu.Wf }
    return (Complete-PubliRetour -Resultat $res -CodeConfirme 3 -Sauvegarde $sv.Chemin)
}

function Invoke-PubliRestaurer {
    param($Dossiers, [string]$Cible, [string]$GoRef, [string]$EtatAttendu, [string]$Sauvegarde, [string]$EmpreinteSauvegarde, $Suivi)
    Test-PubliGoRefLibre -Dossier $Dossiers.Journal -GoRef $GoRef
    if ($EtatAttendu -cnotmatch '^[0-9a-f]{64}\z') { Stop-N8nRefus 'P5' '-EtatAttendu obligatoire : empreinte de l etat actuel (mode lire).' }
    # La sauvegarde est designee par son seul nom, dans le dossier constant, avec son empreinte.
    $m = [regex]::Match([string]$Sauvegarde, $script:PublierMotifSauvegarde)
    if (-not $m.Success -or $m.Groups[1].Value -cne $Cible -or $EmpreinteSauvegarde -cnotmatch '^[0-9a-f]{64}\z') { Stop-N8nRefus 'P8' '-Sauvegarde (nom de fichier seul, de la meme cible) et -EmpreinteSauvegarde obligatoires.' }
    $f = Join-Path (Join-Path $Dossiers.Sortie 'sauvegardes') $Sauvegarde
    if (-not (Test-Path -LiteralPath $f -PathType Leaf)) { Stop-N8nRefus 'P8' 'sauvegarde introuvable.' }
    $octets = [System.IO.File]::ReadAllBytes($f)
    if ((Get-AppelsShaOctets $octets) -cne $EmpreinteSauvegarde) { Stop-N8nRefus 'P8' 'empreinte de la sauvegarde differente.' }
    $texte = $script:Utf8.GetString($octets)
    try { $ref = ConvertFrom-Json -InputObject $texte } catch { Stop-N8nRefus 'P8' 'sauvegarde illisible.' }
    if ((Get-N8nChaine $ref 'id') -cne $Cible -or (Get-AppelsPublication $ref).Publie -cne 'non' -or -not (Test-N8nObjet (Get-N8nBrut $ref 'settings'))) { Stop-N8nRefus 'P9' 'la sauvegarde n est pas un etat non publie de la cible.' }
    $traces = Get-PubliTraces -Dossier $Dossiers.Journal -Nom $Sauvegarde -Sha $EmpreinteSauvegarde
    if ($traces.Count -eq 0) { Stop-N8nRefus 'P10' 'sauvegarde non consignee par une ecriture au journal de l outil ; aucune ecriture.' }
    $hors = @(Get-N8nNoms $ref | Where-Object { $script:PublierChampsSauvegarde -cnotcontains $_ })
    $etats = @($traces | ForEach-Object { [string](Get-N8nChaine $_ 'etat_avant') })
    if ($hors.Count -gt 0 -or $etats -cnotcontains (Get-AppelsEmpreinteEtat $ref)) { Stop-N8nRefus 'P11' 'la sauvegarde ne correspond pas a l etat d avant ecriture consigne ; aucune ecriture.' }
    $connecteur = $(if (@($traces | Where-Object { (Get-N8nChaine $_ 'connecteur') -ceq 'maintenu' }).Count -gt 0) { 'maintenu' } else { 'inchange' })

    $avant = Get-AppelsWorkflow -Id $Cible
    Write-N8nLigne ('avant : ' + (Format-AppelsEtat $Cible $avant.Wf))
    $Suivi.EtatAvant = Get-AppelsEmpreinteEtat $avant.Wf
    if ($Suivi.EtatAvant -cne $EtatAttendu) { Stop-N8nRefus 'P5' 'l etat de la cible differe de l etat attendu ; aucune ecriture.' }
    $e = Compare-PubliEtat -Ref $ref -Lu $avant.Wf -Reglages (Get-N8nBrut $ref 'settings') -Publie 'non'
    if ($e.Count -eq 0) { Write-N8nLigne 'RIEN A RESTAURER : cible non publiee, definition et reglages de la sauvegarde ; aucune ecriture, -GoRef non consommee.'; return 0 }
    Write-N8nLigne ('ecarts avec la sauvegarde : ' + ($e -join ',') + '.')
    # La depublication ne doit pas dependre de la sauvegarde de l'etat remplace : un motif de secret ou un echec d'ecriture ne la bloque pas.
    try {
        $sv = Save-PubliEtat -Dossier (Join-Path $Dossiers.Sortie 'sauvegardes') -Texte $avant.Texte -Cible $Cible -GoRef $GoRef -Genre 'restauration'
        if ($sv.Chemin) { Write-N8nLigne ('sauvegarde_etat_remplace=' + $sv.Chemin) } else { Write-N8nLigne 'etat remplace non sauvegarde : motif de secret.' }
    } catch { Write-N8nLigne 'etat remplace non sauvegarde : echec d ecriture.' }
    Write-AppelsJournal -Dossier $Dossiers.Journal -Champs ([ordered]@{ outil = 'appels_publier'; mode = 'restaurer'; cible = $Cible; go_ref = $GoRef; resultat = 'avant_ecriture'; etat_avant = $Suivi.EtatAvant; sauvegarde_sha256 = $EmpreinteSauvegarde })
    Use-PubliGoRef -Dossier $Dossiers.Journal -GoRef $GoRef
    try { $res = Invoke-PubliRetour -Cible $Cible -TexteRef $texte -Ref $ref -ActivationTentee $false -Connecteur $connecteur -DefinitionIntouchable $true }
    catch { $res = @{ Ok = $false; Depublie = $false; Ecarts = @('retour_interrompu') }; Write-N8nLigne ('retour en echec : ' + (Get-AppelsMessage $_.Exception)) }
    if ($null -ne $res.Lu) { $Suivi.EtatApres = Get-AppelsEmpreinteEtat $res.Lu.Wf; Write-N8nLigne ('apres : ' + (Format-AppelsEtat $Cible $res.Lu.Wf)) }
    return (Complete-PubliRetour -Resultat $res -CodeConfirme 0 -Sauvegarde $f)
}

function Invoke-AppelsPublier {
    # Rend @{ Code ; Texte ; Requetes }. Codes : 0 succes ; 1 echec technique sans changement ; 2 refus avant toute ecriture ;
    # 3 ecart apres ecriture, retour confirme (non publie, etat d'origine) ; 4 etat NON conforme ou non confirme (arret, ZEUS et Kris).
    # -ModeTest, -RacineTest, -SortieTest, -Transport : tests hors ligne ; ils n'existent pas dans appels_publier.ps1.
    param(
        [string]$Mode = 'lire', [string]$Cible, [string]$GoRef, [string]$EtatAttendu, [string]$Sauvegarde, [string]$EmpreinteSauvegarde,
        [string]$Constat, [string]$EmpreinteConstat, [string]$RelanceKris,
        [switch]$ModeTest, [string]$RacineTest, [string]$SortieTest, [scriptblock]$Transport
    )
    $ErrorActionPreference = 'Stop'
    New-AppelsContexte
    $code = 0
    $verrou = $null
    $d = $null
    $suivi = @{ EtatAvant = $null; EtatApres = $null }
    $codeRefus = $null
    try {
        $d = Resolve-AppelsDossiers -SortieTest $SortieTest -ModeTest:$ModeTest
        $d.Constats = $(if ($ModeTest) { Join-Path ([System.IO.Path]::GetFullPath($SortieTest)) 'constats' } else { $script:PublierDossierConstats })
        if ($script:PublierModes -cnotcontains $Mode) { Stop-N8nRefus 'P1' '-Mode lire, ecrire, ecrire_connecteur_maintenu ou restaurer.' }
        if ($script:PublierCibles -cnotcontains $Cible) { Stop-N8nRefus 'P2' '-Cible obligatoire : une seule des trois cibles fixes.' }
        $ecriture = (@('ecrire', 'ecrire_connecteur_maintenu') -ccontains $Mode)
        if ($Mode -ceq 'lire' -and ($GoRef -or $EtatAttendu -or $Sauvegarde -or $EmpreinteSauvegarde -or $Constat -or $EmpreinteConstat -or $RelanceKris)) { Stop-N8nRefus 'P1' 'le mode lire n accepte que -Cible.' }
        if ($ecriture -and ($Sauvegarde -or $EmpreinteSauvegarde)) { Stop-N8nRefus 'P1' '-Sauvegarde ne sert qu a restaurer.' }
        if ($Mode -ceq 'restaurer' -and $RelanceKris) { Stop-N8nRefus 'P1' '-RelanceKris ne sert qu a ecrire.' }
        if ($Mode -cne 'ecrire_connecteur_maintenu' -and ($Constat -or $EmpreinteConstat)) { Stop-N8nRefus 'P1' '-Constat ne sert qu au mode ecrire_connecteur_maintenu.' }
        if ($Mode -ceq 'ecrire_connecteur_maintenu' -and $Cible -cne $script:PublierCibleFiches) { Stop-N8nRefus 'P2' 'le mode ecrire_connecteur_maintenu ne vaut que pour la cible des fiches.' }
        $verrou = Lock-N8nAcces -Dossier $d.Journal
        Connect-Appels -RacineTest $RacineTest -ModeTest:$ModeTest -Transport $Transport
        if ($Mode -ceq 'lire') {
            $r = Get-AppelsWorkflow -Id $Cible
            Write-N8nLigne (Format-AppelsEtat $Cible $r.Wf)
            Write-N8nLigne (Format-PubliConservation $r.Wf)
            $suivi.EtatAvant = Get-AppelsEmpreinteEtat $r.Wf
            $pre = Get-PubliPrealables -Cible $Cible -Wf $r.Wf
            Write-N8nLigne ('conditions_non_remplies=' + $(if ($pre.Count) { $pre -join ',' } else { 'aucune' }))
            Write-N8nLigne ('lancement_ayant_ecrit=' + $(if (Test-Path -LiteralPath (Get-PubliMarque $d.Journal ('publication_' + $Cible + '.ecrit'))) { 'oui' } else { 'non' }))
        } elseif ($ecriture) {
            $code = Invoke-PubliEcrire -Dossiers $d -Cible $Cible -Mode $Mode -GoRef $GoRef -EtatAttendu $EtatAttendu -RelanceKris $RelanceKris -NomConstat $Constat -EmpreinteConstat $EmpreinteConstat -Suivi $suivi
        } else {
            $code = Invoke-PubliRestaurer -Dossiers $d -Cible $Cible -GoRef $GoRef -EtatAttendu $EtatAttendu -Sauvegarde $Sauvegarde -EmpreinteSauvegarde $EmpreinteSauvegarde -Suivi $suivi
        }
    } catch {
        $ex = $_.Exception
        if ($ex.Data['n8n_type'] -eq 'refus') { $code = 2; $codeRefus = [string]$ex.Data['n8n_code']; Write-N8nLigne ('REFUS ' + $codeRefus + ' : ' + (Get-AppelsMessage $ex)) }
        else { $code = 1; Write-N8nLigne ('ERREUR : ' + (Get-AppelsMessage $ex)) }
    } finally {
        if ($null -ne $d -and $null -ne $verrou) {
            try { Write-AppelsJournal -Dossier $d.Journal -Champs ([ordered]@{ outil = 'appels_publier'; mode = $(if ($script:PublierModes -ccontains $Mode) { $Mode } else { '?' }); cible = $(if ($script:PublierCibles -ccontains $Cible) { $Cible } else { '?' }); go_ref = $(if ($GoRef -cmatch $script:PublierMotifGoRef) { $GoRef } else { $null }); resultat = ('code_' + $code); refus = $codeRefus; etat_avant = $suivi.EtatAvant; etat_apres = $suivi.EtatApres }) }
            catch { Write-N8nLigne 'ERREUR : journal non ecrit.'; if ($code -eq 0) { $code = 1 } }
        }
        Unlock-N8nAcces -Verrou $verrou
    }
    $sortie = @{ Code = $code; Texte = ($script:Ctx.Sortie -join "`n"); Requetes = $script:Ctx.NbRequetes }
    $script:Ctx = $null
    return $sortie
}

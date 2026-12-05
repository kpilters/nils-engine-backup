# simulateur_transport.ps1 -- transport simule du lecteur S1 (tests hors ligne, donnees inventees, aucun reseau). Fichier ASCII.
# Echoue sur tout ce qui n'est pas la table du paragraphe 4 du contrat. Dot-source : definit New-LecSimTransport.
# Lance par le lecteur (-SimulateurTest) : lit le scenario designe par la variable d'environnement LEC_SIM_SCENARIO et rend le bloc de transport.

function New-LecSimTransport {
    # $Routes : chemin exact -> liste de reponses @{ statut ; corps ; lancer } (la derniere est repetee). Etat dans $global:LecSim.
    param($Routes, [string]$Base = 'https://fictif.invalid/api/v1')
    $global:LecSim = @{ Routes = $Routes; Base = $Base; Chemins = (New-Object System.Collections.ArrayList); Violations = (New-Object System.Collections.ArrayList); Rangs = @{} }
    return {
        param($Req)
        $s = $global:LecSim
        [void]$s.Chemins.Add([string]$Req.Chemin)
        $liste = '^/executions\?workflowId=[A-Za-z0-9]{1,64}&limit=250&includeData=false(&status=(running|waiting))?(&cursor=[A-Za-z0-9%_-]{1,1600})?\z'
        $detail = '^/executions/[0-9]{1,20}\?includeData=true\z'
        $entetes = @($Req.Entetes.Keys | Sort-Object) -join ','
        $ok = ($Req.Methode -ceq 'GET') -and ($null -eq $Req.Corps) -and ($Req.Url -ceq ($s.Base + $Req.Chemin)) -and ($entetes -ceq 'Accept,X-N8N-API-KEY') -and ([string]$Req.Entetes['X-N8N-API-KEY']).StartsWith('CLE-FICTIVE-') -and ((([string]$Req.Chemin) -cmatch $liste) -or (([string]$Req.Chemin) -cmatch $detail))
        if (-not $ok) { [void]$s.Violations.Add('hors_table'); throw 'simulateur : requete hors table' }
        $c = [string]$Req.Chemin
        $r = $null
        foreach ($k in $s.Routes.Keys) { if ($k -ceq $c) { $r = @($s.Routes[$k]); break } }
        if ($null -eq $r) {
            if ($c -cmatch '&status=(running|waiting)\z') { return @{ Statut = 200; Corps = '{"data":[],"nextCursor":null}' } }
            [void]$s.Violations.Add('route_absente')
            return @{ Statut = 404; Corps = '{}' }
        }
        $n = 0
        if ($s.Rangs.ContainsKey($c)) { $n = $s.Rangs[$c] }
        $s.Rangs[$c] = $n + 1
        if ($n -ge $r.Count) { $n = $r.Count - 1 }
        $x = $r[$n]
        if ($x.lancer) { throw ([string]$x.lancer) }
        return @{ Statut = [int]$x.statut; Corps = [string]$x.corps }
    }
}

if ($env:LEC_SIM_SCENARIO) {
    $scenario = [System.IO.File]::ReadAllText($env:LEC_SIM_SCENARIO, (New-Object System.Text.UTF8Encoding($false))) | ConvertFrom-Json
    $routes = @{}
    foreach ($p in $scenario.PSObject.Properties) { $routes[$p.Name] = @($p.Value) }
    New-LecSimTransport -Routes $routes
}

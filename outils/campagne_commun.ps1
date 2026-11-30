# campagne_commun.ps1 -- fonctions communes de campagne.ps1 et dialoguer.ps1 (NILS ENGINE, mission S2-CAMPAGNES).
# A charger par "dot-sourcing" (. .\campagne_commun.ps1). PowerShell 5.1. Fichier ASCII.
#
# Regles tenues ici :
#  - le jeton de campagne est lu dans un fichier HORS du depot ; il n'est jamais affiche, journalise ni ecrit ;
#    toute erreur reseau est nettoyee du jeton avant affichage ;
#  - la seule URL appelee est le webhook passe en parametre (https ; en -ModeTest : http sur 127.0.0.1 ou localhost seulement) ;
#    aucune redirection suivie (le jeton ne part jamais vers un autre hote) ;
#  - les sorties vont sous C:\NILS\campagnes\ (hors depot) ; en -ModeTest : toute racine hors depot ;
#  - ce fichier ne lit ni n'ecrit rien dans le depot, n'utilise aucune variable d'environnement de secret.

$script:DepotRacine = [System.IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$script:RacineSortiesOfficielle = 'C:\NILS\campagnes'
$script:Utf8SansBom = New-Object System.Text.UTF8Encoding($false)

function Get-Prop {
    param($Objet, [string]$Nom)
    if ($null -eq $Objet) { return $null }
    $p = $Objet.PSObject.Properties[$Nom]
    if ($null -eq $p) { return $null }
    return $p.Value
}

function Test-SousDossier {
    param([string]$Chemin, [string]$Dossier)
    $c = [System.IO.Path]::GetFullPath($Chemin).TrimEnd('\') + '\'
    $d = [System.IO.Path]::GetFullPath($Dossier).TrimEnd('\') + '\'
    return $c.StartsWith($d, [System.StringComparison]::OrdinalIgnoreCase)
}

function Assert-HorsDepot {
    param([string]$Chemin, [string]$Libelle)
    if (Test-SousDossier -Chemin $Chemin -Dossier $script:DepotRacine) { throw ("REFUS : " + $Libelle + " ne doit pas etre dans le depot Git.") }
}

function Lire-Jeton {
    # Lit le jeton dans un fichier hors depot. Ne l'affiche jamais. Retourne la chaine.
    param([string]$Fichier)
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { throw 'REFUS : fichier de jeton introuvable.' }
    $plein = (Resolve-Path -LiteralPath $Fichier).Path
    Assert-HorsDepot -Chemin $plein -Libelle 'le fichier de jeton'
    $t = [System.IO.File]::ReadAllText($plein, $script:Utf8SansBom).Trim()
    if ($t.Length -lt 16) { throw 'REFUS : jeton trop court ou fichier vide.' }
    if ($t -match '\s') { throw 'REFUS : le fichier de jeton doit contenir une seule ligne, sans espace.' }
    return $t
}

function Test-UrlWebhook {
    param([string]$Url, [switch]$ModeTest)
    $u = $null
    if (-not [System.Uri]::TryCreate($Url, [System.UriKind]::Absolute, [ref]$u)) { throw 'REFUS : URL du webhook invalide.' }
    if ($u.UserInfo) { throw 'REFUS : l URL ne doit contenir aucun identifiant.' }
    if ($u.Query) { throw 'REFUS : l URL ne doit contenir aucun parametre (le jeton ne passe jamais par l URL).' }
    $boucle = ($u.Host -eq '127.0.0.1' -or $u.Host -eq 'localhost')
    if ($ModeTest) {
        if (-not $boucle -or $u.Scheme -ne 'http') { throw 'REFUS : en -ModeTest, seule une URL http://127.0.0.1 ou http://localhost est admise.' }
    } else {
        if ($u.Scheme -ne 'https' -or $boucle) { throw 'REFUS : une URL https de recette est exigee (hors -ModeTest).' }
        if ($u.Host -match 'supabase|openai|anthropic') { throw 'REFUS : seul le webhook de campagne est admis.' }
    }
    return $u
}

function Resolve-RacineSorties {
    param([string]$Racine, [switch]$ModeTest)
    $plein = [System.IO.Path]::GetFullPath($Racine)
    Assert-HorsDepot -Chemin $plein -Libelle 'le dossier de sortie'
    if (-not $ModeTest -and -not (Test-SousDossier -Chemin $plein -Dossier $script:RacineSortiesOfficielle)) { throw ('REFUS : les sorties vont sous ' + $script:RacineSortiesOfficielle + '.') }
    return $plein
}

function Ecrire-Texte {
    param([string]$Chemin, [string]$Texte)
    $dir = Split-Path -Parent $Chemin
    if (-not (Test-Path -LiteralPath $dir)) { [void](New-Item -ItemType Directory -Force -Path $dir) }
    [System.IO.File]::WriteAllText($Chemin, $Texte, $script:Utf8SansBom)
}

function Ajouter-Journal {
    # Journal : evenements seulement (jamais de jeton, d URL, de texte de message ou de reponse).
    param([string]$Chemin, [string]$Ligne)
    $dir = Split-Path -Parent $Chemin
    if (-not (Test-Path -LiteralPath $dir)) { [void](New-Item -ItemType Directory -Force -Path $dir) }
    [System.IO.File]::AppendAllText($Chemin, ((Get-Date).ToString('s') + ' ' + $Ligne + "`r`n"), $script:Utf8SansBom)
}

function Lire-Campagne {
    param([string]$Fichier)
    $plein = (Resolve-Path -LiteralPath $Fichier).Path
    $c = [System.IO.File]::ReadAllText($plein, $script:Utf8SansBom) | ConvertFrom-Json
    if (-not ($c.campagne -match '^CAMP-[A-Z0-9-]{2,40}$')) { throw 'REFUS : fichier de campagne invalide (campagne).' }
    if (-not ([double]$c.enveloppe_usd -gt 0)) { throw 'REFUS : fichier de campagne invalide (enveloppe_usd).' }
    return $c
}

function Nouvel-Etat {
    param([string]$SessionId)
    return @{ session_id = $SessionId; session = (New-Object PSObject); historique = @(); tour = 0 }
}

function Envoyer-Tour {
    # Un tour = une requete. Retourne @{ ok; http; texte_brut; reponse; ms; transport }.
    # Met a jour l etat (session apres fusion T3, historique) seulement si le conducteur a repondu sans erreur.
    param([hashtable]$Etat, [string]$Message, [string]$Profil, [string]$Campagne, [string]$GoRef, [string]$Url, [string]$Jeton, [int]$TimeoutSec = 120)
    $Etat.tour = [int]$Etat.tour + 1
    $corps = [ordered]@{ campagne = $Campagne; go_ref = $GoRef; profil = $Profil; session_id = $Etat.session_id; tour_id = $Etat.tour; message = $Message; session = $Etat.session; historique = @($Etat.historique) }
    $json = ConvertTo-Json -InputObject $corps -Depth 40 -Compress
    $octets = $script:Utf8SansBom.GetBytes($json)
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $res = @{ ok = $false; http = 0; texte_brut = $null; reponse = $null; ms = 0; transport = $null }
    try {
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        $r = Invoke-WebRequest -Uri $Url -Method Post -Headers @{ 'X-NILS-Campagne' = $Jeton } -ContentType 'application/json; charset=utf-8' -Body $octets -UseBasicParsing -TimeoutSec $TimeoutSec -MaximumRedirection 0
        $res.http = [int]$r.StatusCode
        $res.texte_brut = $script:Utf8SansBom.GetString($r.RawContentStream.ToArray())
    } catch {
        $m = [string]$_.Exception.Message
        $resp = $_.Exception.Response
        if ($resp) { $res.http = [int]$resp.StatusCode.value__ }
        $res.transport = $m.Replace($Jeton, '<jeton>')
        if ($res.transport.Length -gt 200) { $res.transport = $res.transport.Substring(0, 200) }
    }
    $sw.Stop(); $res.ms = [int]$sw.ElapsedMilliseconds
    if ($res.texte_brut) {
        try { $res.reponse = $res.texte_brut | ConvertFrom-Json } catch { $res.transport = 'reponse non JSON' }
    }
    if ($res.reponse -and (Get-Prop $res.reponse 'ok') -eq $true) {
        $res.ok = $true
        $sa = Get-Prop $res.reponse 'session_apres'
        if ($null -ne $sa) { $Etat.session = $sa }
        $he = Get-Prop $res.reponse 'historique_entree'
        if ($null -ne $he) { $Etat.historique = @($Etat.historique) + @($he) }
    }
    return $res
}

function Get-Centile {
    param([double[]]$Valeurs, [double]$P)
    if (-not $Valeurs -or $Valeurs.Count -eq 0) { return $null }
    $s = @($Valeurs | Sort-Object)
    $i = [Math]::Min($s.Count - 1, [int][Math]::Ceiling($P * $s.Count) - 1)
    if ($i -lt 0) { $i = 0 }
    return $s[$i]
}

function Get-Verification {
    # Verifie une reponse de tour contre la campagne : version du candidat, drapeaux actifs attendus pour le profil. Retourne la liste des codes d arret (vide = conforme).
    param($Reponse, $Campagne, [string]$Profil)
    $arrets = @()
    $t4 = Get-Prop $Reponse 'traces_v04'
    if ($null -eq $t4) { return @('traces_v04_absentes') }
    if ((Get-Prop $t4 'version') -ne $Campagne.candidat_attendu) { $arrets += 'version_v04_inattendue' }
    $att = Get-Prop $Campagne.drapeaux_attendus_par_profil $Profil
    $d = Get-Prop $t4 'drapeaux'
    $act = @(Get-Prop $d 'actifs') | Where-Object { $_ } | Sort-Object
    $att2 = @($att) | Where-Object { $_ } | Sort-Object
    $erreurs = @((Get-Prop $d 'erreurs') | Where-Object { $_ })
    if ((($act -join ',') -ne ($att2 -join ',')) -or ($erreurs.Count -gt 0)) { $arrets += 'drapeaux_inattendus' }
    return $arrets
}

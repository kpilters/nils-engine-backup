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

function Test-IdSur {
    # N3 : un identifiant de passe ou de scenario sert a construire des chemins : lettres, chiffres, _ et - seulement, 40 au plus.
    param($Valeur)
    return (($Valeur -is [string]) -and ($Valeur -cmatch '^[A-Za-z0-9_-]{1,40}$'))
}

function Lire-Campagne {
    param([string]$Fichier)
    $plein = (Resolve-Path -LiteralPath $Fichier).Path
    $c = [System.IO.File]::ReadAllText($plein, $script:Utf8SansBom) | ConvertFrom-Json
    if (-not ($c.campagne -cmatch '^CAMP-[A-Z0-9-]{2,40}$')) { throw 'REFUS : fichier de campagne invalide (campagne).' }
    if (-not ($c.enveloppe -cmatch '^ENV-[A-Z0-9-]{2,30}$')) { throw 'REFUS : fichier de campagne invalide (enveloppe : ENV-<NOM> attendu).' }
    if (-not ([double]$c.enveloppe_usd -gt 0)) { throw 'REFUS : fichier de campagne invalide (enveloppe_usd).' }
    foreach ($p in @($c.passes)) { if ($null -ne $p -and -not (Test-IdSur $p.id)) { throw 'REFUS : fichier de campagne invalide (identifiant de passe).' } }
    foreach ($s in @($c.scenarios)) { if ($null -ne $s -and -not (Test-IdSur $s.id)) { throw 'REFUS : fichier de campagne invalide (identifiant de scenario).' } }
    return $c
}

function Prendre-Verrou {
    # N2 : un seul processus par campagne. Fichier de verrou dans le dossier de la campagne, ouvert sans partage (FileShare.None).
    param([string]$Dossier)
    if (-not (Test-Path -LiteralPath $Dossier)) { [void](New-Item -ItemType Directory -Force -Path $Dossier) }
    $f = Join-Path $Dossier 'verrou.lock'
    $fs = $null
    try { $fs = New-Object System.IO.FileStream($f, [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None) }
    catch { throw 'REFUS : verrou de campagne indisponible : une autre execution de cette campagne est probablement en cours.' }
    return @{ flux = $fs; chemin = $f }
}

function Liberer-Verrou {
    param($Verrou)
    if ($null -eq $Verrou) { return }
    try { $Verrou.flux.Dispose() } catch { }
    try { Remove-Item -LiteralPath $Verrou.chemin -Force -ErrorAction Stop } catch { }
}

function Nouvel-Etat {
    param([string]$SessionId)
    return @{ session_id = $SessionId; session = (New-Object PSObject); historique = @(); tour = 0 }
}

function Envoyer-Tour {
    # Un tour = une requete. Retourne @{ ok; http; texte_brut; reponse; ms; transport }.
    # Met a jour l etat (session apres fusion T3, historique) seulement si le conducteur a repondu sans erreur.
    param([hashtable]$Etat, [string]$Message, [string]$Profil, [string]$Campagne, [string]$Enveloppe, [string]$GoRef, [string]$Url, [string]$Jeton, [int]$TimeoutSec = 120)
    $Etat.tour = [int]$Etat.tour + 1
    $corps = [ordered]@{ campagne = $Campagne; enveloppe = $Enveloppe; go_ref = $GoRef; profil = $Profil; session_id = $Etat.session_id; tour_id = $Etat.tour; message = $Message; session = $Etat.session; historique = @($Etat.historique) }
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

function Get-Cout {
    # Cout d'un tour en quatre categories (D-082). present = faux si le cout est absent ou inexploitable (le total ou le nombre d'inconnus manque).
    param($Reponse)
    $c = Get-Prop $Reponse 'cout'
    $r = [ordered]@{ present = $false; total = 0.0; mesure = 0.0; calcule = 0.0; estime = 0.0; inconnu_n = 0 }
    if ($null -eq $c) { return $r }
    $t = Get-Prop $c 'total_usd'; $i = Get-Prop $c 'inconnu_n'
    if ($null -eq $t -or $null -eq $i) { return $r }
    $r.present = $true; $r.total = [double]$t; $r.inconnu_n = [int]$i
    foreach ($k in @('mesure', 'calcule', 'estime')) { $v = Get-Prop $c ($k + '_usd'); if ($null -ne $v) { $r[$k] = [double]$v } }
    return $r
}

function Test-CoutNonMesure {
    # B3 : un tour abouti dont le cout est absent, ou dont au moins un element est inconnu, arrete la campagne.
    param($Reponse)
    if ((Get-Prop $Reponse 'ok') -ne $true) { return $false }
    $c = Get-Cout -Reponse $Reponse
    return ((-not $c.present) -or ($c.inconnu_n -gt 0))
}

function Test-Interruption {
    # Codes d'erreur qui interrompent la conversation sans arreter la campagne (garde du conducteur : cout indirect non tarifable).
    param([string]$Code)
    return (@('garde_indirect_non_tarife', 'garde_embedding_non_tarife') -contains $Code)
}

function Get-Stats {
    param([double[]]$Valeurs)
    $n = @($Valeurs).Count
    if ($n -eq 0) { return [ordered]@{ n = 0; p50 = $null; p90 = $null; p95 = $null; max = $null } }
    return [ordered]@{ n = $n; p50 = (Get-Centile $Valeurs 0.5); p90 = (Get-Centile $Valeurs 0.9); p95 = (Get-Centile $Valeurs 0.95); max = ($Valeurs | Measure-Object -Maximum).Maximum }
}

function Get-LatenceParType {
    # Centiles de latence (client et appelant) sur les tours aboutis seulement, par type de tour.
    param($Lignes)
    $ab = @($Lignes | Where-Object { $_.ok -eq $true })
    $res = [ordered]@{}
    foreach ($t in @('tous', 'sans_competence', 'une_competence', 'plusieurs_competences', 'complement')) {
        if ($t -eq 'tous') { $sel = $ab } else { $sel = @($ab | Where-Object { $_.type_tour -eq $t }) }
        $cl = [double[]]@($sel | ForEach-Object { [double]$_.ms })
        $ap = [double[]]@($sel | Where-Object { $null -ne $_.appelant_ms } | ForEach-Object { [double]$_.appelant_ms })
        $res[$t] = [ordered]@{ client_ms = (Get-Stats $cl); appelant_ms = (Get-Stats $ap) }
    }
    return $res
}

function Add-Cout {
    param($Cumul, $Ligne)
    $Cumul.mesure_usd += [double]$Ligne.cout_mesure_usd; $Cumul.calcule_usd += [double]$Ligne.cout_calcule_usd; $Cumul.estime_usd += [double]$Ligne.cout_estime_usd
    $Cumul.inconnu_n += [int]$Ligne.cout_inconnu_n; $Cumul.total_usd += [double]$Ligne.cout_usd
}

function Round-Cout {
    param($Cumul)
    foreach ($k in @('mesure_usd', 'calcule_usd', 'estime_usd', 'total_usd')) { $Cumul[$k] = [Math]::Round([double]$Cumul[$k], 6) }
    return $Cumul
}

function Get-CoutCategories {
    param($Lignes)
    $o = [ordered]@{ mesure_usd = 0.0; calcule_usd = 0.0; estime_usd = 0.0; inconnu_n = 0; total_usd = 0.0 }
    foreach ($l in @($Lignes)) { Add-Cout -Cumul $o -Ligne $l }
    return (Round-Cout -Cumul $o)
}

function Get-CoutParConversation {
    # Un element par conversation (passe, scenario) : nombre de tours et cout par categorie.
    param($Lignes)
    $cv = [ordered]@{}
    foreach ($l in @($Lignes)) {
        $k = [string]$l.passe + '|' + [string]$l.scenario
        if (-not $cv.Contains($k)) { $cv[$k] = [ordered]@{ passe = $l.passe; scenario = $l.scenario; tours = 0; mesure_usd = 0.0; calcule_usd = 0.0; estime_usd = 0.0; inconnu_n = 0; total_usd = 0.0 } }
        $cv[$k].tours = [int]$cv[$k].tours + 1
        Add-Cout -Cumul $cv[$k] -Ligne $l
    }
    $sortie = @()
    foreach ($k in $cv.Keys) { $sortie += , (Round-Cout -Cumul $cv[$k]) }
    return $sortie
}

function Ecrire-Tour {
    # Fichier de tour (E4) : { client : message, passe, scenario, rang, profil, type de tour, latence client, ... ; reponse : reponse brute du webhook, conservee telle quelle }.
    param([string]$Chemin, $Client, $Res)
    $c = ConvertTo-Json -InputObject $Client -Depth 6 -Compress
    if ($Res.reponse -and $Res.texte_brut) { $t = '{"client":' + $c + ',"reponse":' + $Res.texte_brut.Trim() + '}' }
    else { $t = '{"client":' + $c + ',"reponse":null,"transport":' + (ConvertTo-Json -InputObject ([string]$Res.transport) -Compress) + '}' }
    Ecrire-Texte -Chemin $Chemin -Texte $t
}

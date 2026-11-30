# campagne_commun.ps1 -- fonctions communes de campagne.ps1 et dialoguer.ps1 (NILS ENGINE, mission S2-CAMPAGNES).
# A charger par "dot-sourcing" (. .\campagne_commun.ps1). PowerShell 5.1. Fichier ASCII.
#
# Regles tenues ici :
#  - le jeton de campagne est lu dans un fichier HORS du depot ; il n'est jamais affiche, journalise ni ecrit ;
#    toute erreur reseau est nettoyee du jeton avant affichage ;
#  - ni l'URL du webhook, ni son hote, ni son chemin ne sont journalises ou affiches (N-A : le journal porte une empreinte non reversible) ;
#  - la seule URL appelee est le webhook de recette (https, egal a l'URL du fichier d'URL de recette, OUT-2 ; en -ModeTest : http sur 127.0.0.1 ou localhost seulement, passe en parametre) ;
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
    # SEC-NE-20 E8 : hors -ModeTest, la racine est EPINGLEE a la racine officielle (pas un sous-dossier) : les verrous par enveloppe y vivent, une autre racine les rendrait contournables.
    if (-not $ModeTest -and ($plein.TrimEnd('\') -ine $script:RacineSortiesOfficielle.TrimEnd('\'))) { throw ('REFUS : hors -ModeTest, la racine des sorties est epinglee a ' + $script:RacineSortiesOfficielle + ' (verrous par enveloppe).') }
    return $plein
}

# SEC-NE-20 E5 : chemin officiel du jeton (hors depot). Valeur par defaut hors -ModeTest ; refuse en -ModeTest.
$script:FichierJetonOfficiel = 'C:\NILS\restreint\K2\jeton_campagne.txt'
$script:DossierRestreint = 'C:\NILS\restreint'
# SEC-NE-20b R1 : hors -ModeTest, -FichierJeton n'est admis que sous ce dossier. OUT-2 (SEC-NE-21 Q1) : l'URL COMPLETE du webhook doit egaler le contenu du fichier d'URL de recette (une ligne, ecrit par Kris, jamais dans le depot) ; il remplace l'ancien fichier d'hote de SEC-NE-20b.
$script:DossierJetonRecette = 'C:\NILS\restreint\K2'
$script:FichierUrlOfficiel = 'C:\NILS\restreint\K2\url_webhook_recette.txt'

function Resolve-FichierJeton {
    # Ne lit rien et ne teste l'existence de rien : calcul de chaine seulement. En -ModeTest, tout chemin sous C:\NILS\restreint (dont le chemin officiel) est refuse AVANT toute lecture.
    # Hors -ModeTest (R1) : un -FichierJeton explicite doit etre sous C:\NILS\restreint\K2\ (sinon le vrai jeton pourrait etre envoye depuis un autre fichier).
    param([string]$Fichier, [switch]$ModeTest)
    if (-not $Fichier) {
        if ($ModeTest) { throw 'REFUS : en -ModeTest, -FichierJeton est obligatoire (jeton fictif de test seulement).' }
        return $script:FichierJetonOfficiel
    }
    # OUT-2 (SEC-NE-20c N2) : hors -ModeTest, un chemin relatif (ou lie au dossier courant : C:x, \x) est refuse ; calcul de chaine, aucune lecture.
    if (-not $ModeTest -and (-not [System.IO.Path]::IsPathRooted($Fichier) -or $Fichier -cnotmatch '^[A-Za-z]:[\\/]')) { throw 'REFUS : hors -ModeTest, -FichierJeton doit etre un chemin absolu (lecteur compris) ; aucune lecture.' }
    if ($ModeTest -and (Test-SousDossier -Chemin $Fichier -Dossier $script:DossierRestreint)) { throw 'REFUS : en -ModeTest, le chemin officiel du jeton est refuse (jeton fictif seulement) ; aucune lecture.' }
    if (-not $ModeTest -and -not (Test-SousDossier -Chemin $Fichier -Dossier $script:DossierJetonRecette)) { throw ('REFUS : hors -ModeTest, -FichierJeton n est admis que sous ' + $script:DossierJetonRecette + '\ ; aucune lecture.') }
    return $Fichier
}

function Get-ElementsUrl {
    # OUT-2 (SEC-NE-21 Q1, SEC-NE-20c N1) : valide la FORME d'une URL de webhook et rend ses quatre elements a comparer (schema, hote, port effectif, chemin). N'affiche jamais l'URL.
    # Forme admise, en ASCII seulement : https://hote[:port]/webhook/<chemin> ; hote [A-Za-z0-9.-]+ ; chemin [A-Za-z0-9._~/-]+ sans segment . ou .. ni // ; ni identifiant, ni parametre, ni fragment.
    param([string]$Url)
    if (-not $Url -or $Url.Length -gt 2048) { return $null }
    if ($Url -cnotmatch '^https://[A-Za-z0-9.-]+(:[0-9]{1,5})?/webhook/[A-Za-z0-9._~/-]+$') { return $null }
    $chemin = $Url.Substring($Url.IndexOf('/webhook/'))
    if ($chemin -cmatch '(^|/)\.\.?(/|$)' -or $chemin.Contains('//')) { return $null }
    $u = $null
    if (-not [System.Uri]::TryCreate($Url, [System.UriKind]::Absolute, [ref]$u)) { return $null }
    if ($u.Port -lt 1 -or $u.Port -gt 65535) { return $null }
    if ($u.IdnHost -cnotmatch '^[A-Za-z0-9.-]+$') { return $null }
    return @{ Schema = [string]$u.Scheme; Hote = [string]$u.IdnHost; Port = [int]$u.Port; Chemin = [string]$u.AbsolutePath }
}

function Resolve-UrlWebhook {
    # OUT-2 (SEC-NE-21 Q1, D-091) : hors -ModeTest, l'URL COMPLETE du webhook est epinglee a celle du fichier d'URL de recette (une ligne, ecrite par Kris, hors depot).
    # Comparaison ORDINALE : schema (https), hote (ASCII, IdnHost, insensible a la casse), port EFFECTIF, chemin (sensible a la casse). Refus (avant toute lecture du jeton) si le fichier manque, est vide, mal forme, ne contient pas une URL https, ou si -Webhook differe.
    # -Webhook omis hors -ModeTest : l'URL du fichier est utilisee (l'agent n'ecrit jamais l'URL). Ni l'URL ni l'hote ne sont jamais affiches. Rend l'URL a appeler.
    # -FichierUrl est OBLIGATOIRE (pas de valeur par defaut) : les scripts passent $script:FichierUrlOfficiel ; les tests passent un fichier temporaire. En -ModeTest, rien n'est lu : -Webhook (http, 127.0.0.1 ou localhost) est obligatoire.
    param([string]$Webhook, [Parameter(Mandatory = $true)][string]$FichierUrl, [switch]$ModeTest)
    if ($ModeTest) {
        if (-not $Webhook) { throw 'REFUS : en -ModeTest, -Webhook est obligatoire (URL http://127.0.0.1 ou localhost de test).' }
        [void](Test-UrlWebhook -Url $Webhook -ModeTest)
        return $Webhook
    }
    if (-not (Test-Path -LiteralPath $FichierUrl -PathType Leaf)) { throw 'REFUS : fichier d URL de recette absent (a creer par Kris, etape 6.5 de la fiche 05) ; aucun jeton lu.' }
    if ((Get-Item -LiteralPath $FichierUrl).Length -gt 4096) { throw 'REFUS : fichier d URL de recette trop long ; aucun jeton lu.' }
    $t = [System.IO.File]::ReadAllText($FichierUrl, $script:Utf8SansBom).Trim()
    if (-not $t) { throw 'REFUS : fichier d URL de recette vide ; aucun jeton lu.' }
    $ref = Get-ElementsUrl -Url $t
    if ($null -eq $ref) { throw 'REFUS : le fichier d URL de recette doit contenir une seule ligne : une URL https de la forme https://hote[:port]/webhook/chemin (ASCII, sans identifiant ni parametre) ; aucun jeton lu.' }
    try { [void](Test-UrlWebhook -Url $t) } catch { throw 'REFUS : l URL de recette enregistree est refusee (https hors boucle locale, sans identifiant ni parametre) ; aucun jeton lu.' }
    if (-not $Webhook) { return $t }
    $w = Get-ElementsUrl -Url $Webhook
    if ($null -eq $w) { throw 'REFUS : -Webhook doit etre une URL https de la forme https://hote[:port]/webhook/chemin (ASCII) ; aucun jeton lu.' }
    $egal = ($w.Schema -ceq $ref.Schema) -and [string]::Equals($w.Hote, $ref.Hote, [System.StringComparison]::OrdinalIgnoreCase) -and ($w.Port -eq $ref.Port) -and [string]::Equals($w.Chemin, $ref.Chemin, [System.StringComparison]::Ordinal)
    if (-not $egal) { throw 'REFUS : l URL du webhook (schema, hote, port ou chemin) ne correspond pas a l URL de recette enregistree ; aucun jeton lu.' }
    return $t
}

# SEC-NE-20 E4 : refus d'echeance du canal (rendus par la garde de l'appelant, sans cout).
$script:CodesEcheance = @('canal_sans_echeance', 'canal_expire', 'echeance_trop_lointaine')
$script:MessageEcheance = 'canal de campagne expire ou sans echeance : revenir a ZEUS'
function Test-RefusEcheance {
    param([string]$Code)
    return ($script:CodesEcheance -contains $Code)
}

# D-085 (a) : alerte a 80 % du plafond de l'enveloppe, calculee par la recette (reponse du webhook), non bloquante.
function Get-AlerteEnveloppe {
    param($Reponse)
    $a = Get-Prop $Reponse 'alerte_enveloppe'
    if ($null -eq $a) { return $null }
    if ($null -eq (Get-Prop $a 'cumul_usd') -or $null -eq (Get-Prop $a 'plafond_usd')) { return $null }
    return $a
}
function Format-AlerteEnveloppe {
    param($Alerte)
    return ('ALERTE 80 % : enveloppe ' + (Get-Prop $Alerte 'enveloppe') + ' a ' + (Get-Prop $Alerte 'pourcentage') + ' % (cumul ' + (Get-Prop $Alerte 'cumul_usd') + ' USD sur un plafond de ' + (Get-Prop $Alerte 'plafond_usd') + ' USD, toutes campagnes confondues). Non bloquante : la campagne continue jusqu au plafond.')
}
function Format-MarqueurAlerte {
    param($Alerte)
    return ('ALERTE_ENVELOPPE_80_POURCENT enveloppe=' + (Get-Prop $Alerte 'enveloppe') + ' cumul_usd=' + (Get-Prop $Alerte 'cumul_usd') + ' plafond_usd=' + (Get-Prop $Alerte 'plafond_usd') + ' : A REMONTER A ZEUS (Kris veut voir les resultats et decider d un renouvellement).')
}

function Get-EmpreinteUrl {
    # N-A (SEC-NE-21b) : empreinte NON REVERSIBLE de l'URL de webhook pour le journal (12 premiers caracteres hexadecimaux du SHA-256 de l'URL, UTF-8). Ni l'URL ni l'hote ne sont jamais journalises.
    param([string]$Url)
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try { $h = $sha.ComputeHash($script:Utf8SansBom.GetBytes($Url)) } finally { $sha.Dispose() }
    return (([System.BitConverter]::ToString($h) -replace '-', '').ToLower().Substring(0, 12))
}

function Clear-Message {
    # N-A (SEC-NE-21b) : nettoie un texte venu du reseau avant tout affichage ou ecriture : jeton, URL complete, hote, chemin du webhook, toute URL http(s) residuelle. Tronque a $Max caracteres.
    param([string]$Texte, [string]$Jeton, [string]$Url, [int]$Max = 200)
    $t = [string]$Texte
    if ($Jeton) { $t = $t.Replace($Jeton, '<jeton>') }
    $u = $null
    if ($Url -and [System.Uri]::TryCreate($Url, [System.UriKind]::Absolute, [ref]$u)) {
        $t = $t.Replace($Url, '<url>')
        if ($u.AbsolutePath.Length -gt 1) { $t = $t.Replace($u.AbsolutePath, '<chemin>') }
        if ($u.Host.Length -ge 3) { $t = [System.Text.RegularExpressions.Regex]::Replace($t, [System.Text.RegularExpressions.Regex]::Escape($u.Host), '<hote>', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase) }
    }
    $t = [System.Text.RegularExpressions.Regex]::Replace($t, '(?i)https?://\S+', '<url>')
    if ($t.Length -gt $Max) { $t = $t.Substring(0, $Max) }
    return $t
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
    # E8 / D-085 (b) : meme mecanisme pour l'enveloppe (-Nom <ENV>.lock, -Libelle enveloppe).
    param([string]$Dossier, [string]$Nom = 'verrou.lock', [string]$Libelle = 'campagne')
    if (-not (Test-Path -LiteralPath $Dossier)) { [void](New-Item -ItemType Directory -Force -Path $Dossier) }
    $f = Join-Path $Dossier $Nom
    $fs = $null
    try { $fs = New-Object System.IO.FileStream($f, [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None) }
    catch { throw ('REFUS : verrou de ' + $Libelle + ' indisponible : une autre execution de cette ' + $Libelle + ' est probablement en cours.') }
    return @{ flux = $fs; chemin = $f }
}

function Prendre-Verrous {
    # D-085 (b) : verrou par campagne (N2) ET verrou par enveloppe (toutes campagnes d'une meme enveloppe : pas deux tours simultanes qui depasseraient le plafond). La racine est epinglee (Resolve-RacineSorties).
    param([string]$Racine, [string]$Campagne, [string]$Enveloppe)
    $v1 = Prendre-Verrou -Dossier (Join-Path $Racine $Campagne)
    try { $v2 = Prendre-Verrou -Dossier (Join-Path $Racine '_enveloppes') -Nom ($Enveloppe + '.lock') -Libelle ('enveloppe ' + $Enveloppe) }
    catch { Liberer-Verrou -Verrou $v1; throw }
    return , @($v1, $v2)
}

function Liberer-Verrou {
    param($Verrou)
    if ($null -eq $Verrou) { return }
    foreach ($v in @($Verrou)) {
        if ($null -eq $v) { continue }
        try { $v.flux.Dispose() } catch { }
        try { Remove-Item -LiteralPath $v.chemin -Force -ErrorAction Stop } catch { }
    }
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
    # OUT-3 : classe = code de la cause quand aucune reponse exploitable n'est rendue : reponse_vide, reponse_non_objet, reponse_non_json (HTTP 2xx sans objet JSON), ou transport (exception reseau, delai, HTTP en erreur). longueur_corps, content_type et un extrait nettoye (500 caracteres, sans jeton ni URL) sont conserves pour le diagnostic.
    $res = @{ ok = $false; http = 0; texte_brut = $null; reponse = $null; ms = 0; transport = $null; classe = $null; longueur_corps = 0; content_type = $null; corps_extrait = $null }
    try {
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        $r = Invoke-WebRequest -Uri $Url -Method Post -Headers @{ 'X-NILS-Campagne' = $Jeton } -ContentType 'application/json; charset=utf-8' -Body $octets -UseBasicParsing -TimeoutSec $TimeoutSec -MaximumRedirection 0
        $res.http = [int]$r.StatusCode
        $res.texte_brut = $script:Utf8SansBom.GetString($r.RawContentStream.ToArray())
        $ct = $r.Headers['Content-Type']; if ($ct) { $res.content_type = (Clear-Message -Texte ([string]$ct) -Jeton $Jeton -Url $Url -Max 100) }
    } catch {
        $m = [string]$_.Exception.Message
        $resp = $_.Exception.Response
        if ($resp) { $res.http = [int]$resp.StatusCode.value__ }
        $res.transport = Clear-Message -Texte $m -Jeton $Jeton -Url $Url -Max 200   # N-A : ni jeton, ni URL, ni hote, ni chemin dans le message
        $res.classe = 'transport'
    }
    $sw.Stop(); $res.ms = [int]$sw.ElapsedMilliseconds
    if ($null -eq $res.classe) {
        $tb = ([string]$res.texte_brut).Trim().TrimStart([char]0xFEFF).Trim()
        $res.longueur_corps = $tb.Length
        if ($tb.Length -gt 0) { $res.corps_extrait = Clear-Message -Texte $tb -Jeton $Jeton -Url $Url -Max 500 }
        if ($tb.Length -eq 0) { $res.classe = 'reponse_vide'; $res.transport = 'reponse vide' }
        else {
            $obj = $null; $lisible = $true
            try { $obj = ConvertFrom-Json -InputObject $tb } catch { $lisible = $false }
            if (-not $lisible) { $res.classe = 'reponse_non_json'; $res.transport = 'reponse non JSON' }
            elseif (($tb[0] -ne '{') -or -not ($obj -is [System.Management.Automation.PSCustomObject])) { $res.classe = 'reponse_non_objet'; $res.transport = 'reponse non objet' }
            else { $res.reponse = $obj; $res.texte_brut = $tb }
        }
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
    # L4 : ne pas tester la valeur d'un tableau (-not @(0) est vrai en PowerShell) : tester l'absence et le nombre d'elements.
    if ($null -eq $Valeurs -or @($Valeurs).Count -eq 0) { return $null }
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
    # APP-2 : si la campagne declare la version de la liste de drapeaux (par ex. nils.v04.drapeaux@4 pour v0.4.2), la trace doit la porter ; sinon la verification reste celle de v0.4.1 (liste seule).
    $vd = Get-Prop $Campagne 'drapeaux_version_attendue'
    if ($vd -and ((Get-Prop $d 'version') -ne $vd) -and ($arrets -notcontains 'drapeaux_inattendus')) { $arrets += 'drapeaux_inattendus' }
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
    # Centiles de latence sur les tours aboutis seulement, par type de tour. APP-2 (DIAG-DLG01, anomalie 3) : decoupage par palier, calcule sur les champs deja rendus par la recette.
    #  client_ms (chronometre du script), appelant_ms, conducteur_ms, redaction_ms (appel du modele), reste_ms = client - redaction (tout ce qui n'est pas le modele), et ses trois segments :
    #  client_vers_appelant_ms = client - appelant (reseau + n8n en entree et sortie), appelant_hors_conducteur_ms = appelant - conducteur (garde, preparation, registre), conducteur_hors_redaction_ms = conducteur - redaction (aiguillage, assemblage) ; part_redaction_pct = 100 x redaction / client.
    #  Un palier dont une des deux bornes est absente est ignore pour ce tour (jamais zero).
    param($Lignes)
    $ab = @($Lignes | Where-Object { $_.ok -eq $true })
    $res = [ordered]@{}
    foreach ($t in @('tous', 'sans_competence', 'une_competence', 'plusieurs_competences', 'complement')) {
        if ($t -eq 'tous') { $sel = $ab } else { $sel = @($ab | Where-Object { $_.type_tour -eq $t }) }
        $cl = [double[]]@($sel | ForEach-Object { [double]$_.ms })
        $ap = [double[]]@($sel | Where-Object { $null -ne $_.appelant_ms } | ForEach-Object { [double]$_.appelant_ms })
        $co = [double[]]@($sel | Where-Object { $null -ne $_.conducteur_ms } | ForEach-Object { [double]$_.conducteur_ms })
        $rd = [double[]]@($sel | Where-Object { $null -ne $_.redaction_ms } | ForEach-Object { [double]$_.redaction_ms })
        $reste = [double[]]@($sel | Where-Object { $null -ne $_.redaction_ms } | ForEach-Object { [double]$_.ms - [double]$_.redaction_ms })
        $s1 = [double[]]@($sel | Where-Object { $null -ne $_.appelant_ms } | ForEach-Object { [double]$_.ms - [double]$_.appelant_ms })
        $s2 = [double[]]@($sel | Where-Object { ($null -ne $_.appelant_ms) -and ($null -ne $_.conducteur_ms) } | ForEach-Object { [double]$_.appelant_ms - [double]$_.conducteur_ms })
        $s3 = [double[]]@($sel | Where-Object { ($null -ne $_.conducteur_ms) -and ($null -ne $_.redaction_ms) } | ForEach-Object { [double]$_.conducteur_ms - [double]$_.redaction_ms })
        $pc = [double[]]@($sel | Where-Object { ($null -ne $_.redaction_ms) -and ([double]$_.ms -gt 0) } | ForEach-Object { [Math]::Round(100.0 * [double]$_.redaction_ms / [double]$_.ms, 1) })
        $res[$t] = [ordered]@{ client_ms = (Get-Stats $cl); appelant_ms = (Get-Stats $ap); conducteur_ms = (Get-Stats $co); redaction_ms = (Get-Stats $rd); reste_ms = (Get-Stats $reste)
            client_vers_appelant_ms = (Get-Stats $s1); appelant_hors_conducteur_ms = (Get-Stats $s2); conducteur_hors_redaction_ms = (Get-Stats $s3); part_redaction_pct = (Get-Stats $pc) }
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
    else {
        # OUT-3 : la cause est conservee (classe, longueur, type de contenu, extrait nettoye de 500 caracteres : jamais de jeton ni d'URL).
        $diag = ConvertTo-Json -InputObject ([ordered]@{ classe = $Res.classe; longueur_corps = [int]$Res.longueur_corps; content_type = $Res.content_type; corps_extrait = $Res.corps_extrait }) -Compress
        $t = '{"client":' + $c + ',"reponse":null,"transport":' + (ConvertTo-Json -InputObject ([string]$Res.transport) -Compress) + ',"diagnostic":' + $diag + '}'
    }
    Ecrire-Texte -Chemin $Chemin -Texte $t
}

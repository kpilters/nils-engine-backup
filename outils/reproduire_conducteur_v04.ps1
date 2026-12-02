<#
.SYNOPSIS
  Reproduction locale du conducteur v0.4 : assemblage du candidat et tests hors ligne, dans une
  extraction neuve d'un commit de main. Mission ALP-I4-EXEC-PREP-2 (D-062, contrat 5.5.2,
  SEC-NE-16 par. 3, 4, 5, 6). EXECUTE PAR KRIS, HORS DE CLAUDE, apres l'autorisation de ZEUS.
  PowerShell 5.1. Fichier ASCII.

.DESCRIPTION
  Etapes (arret a la premiere erreur, EX-8) :
   1. parametres : Node absolu, existant, hors dossier "hermes" sauf le binaire de D-064 ; extraction neuve ; commit de main ;
   2. empreinte de node.exe egale a -NodeSha256 (avant toute execution) ; variables NODE_OPTIONS,
      NODE_PATH, C5_MODULE videes dans ce processus ; "--version" = v22.22.3 ;
   3. git clone --no-hardlinks puis checkout du commit (releve et affiche) ;
   4. empreintes COMPLETES des 4 entrees (export gele, candidat suivi, R3 v1.1, plan P2-a) ;
   5. manifeste AVANT (chemin, taille, SHA-256 ; hors .git) et git status --porcelain vide ;
      journaux et manifestes ecrits HORS de l'extraction ;
   6. recomptage EX-3 (SEC-NE-16 par. 3) avant CHAQUE lancement de Node ; toute occurrence hors des
      exceptions nommees arrete ;
   7. assemblage puis tests, chacun sous "node --permission" (lecture = extraction ; ecriture :
      assemblage = V04_28-11/candidat seulement ; tests = les 2 fichiers de preuves de
      V04_28-11/tests seulement), sauf -SansPermission ; entre les deux, les 2 fichiers de candidat/
      doivent etre identiques (taille, SHA-256) au manifeste AVANT (sinon arret EX-8) ;
   8. manifeste APRES : differences admises seulement pour les 2 fichiers de preuves de tests/ ;
      git status --porcelain limite a ces 2 chemins ;
   9. recapitulatif court a recopier a ZEUS.
  Le script n'ecrit rien dans le depot source. Il ne lance que 2 commandes Node (assemblage, tests).
  Les sorties completes de Node et les manifestes sont dans le dossier journal (hors extraction) :
  a ne pas faire lire aux agents pour la premiere execution.

.PARAMETER Node
  Chemin absolu de node.exe. Si le chemin contient "hermes" (casse ignoree), il est refuse, sauf s'il
  est exactement le binaire Node de Hermes autorise par D-064 (execution seule : seuls l'empreinte et
  l'execution de ce binaire sont utilisees, rien d'autre n'est lu dans ce dossier). Une copie du
  binaire hors de ce dossier est acceptee comme tout chemin ne contenant pas "hermes".
.PARAMETER VersionAttendue
  Version de Node attendue (defaut v22.22.3, D-064). Arret si "--version" differe.
.PARAMETER ReleverNode
  Mode de releve seul : calcule et affiche l'empreinte SHA-256 et la version du binaire -Node donne
  (une seule commande Node : --version), puis s'arrete. Aucun clone, aucun autre fichier lu.
.PARAMETER NodeSha256
  Empreinte SHA-256 (64 hexa) de node.exe, relevee par Kris (mode -ReleverNode).
.PARAMETER Commit
  Commit de main a extraire. Defaut : pointe actuelle de main dans le depot source. Doit etre un
  ancetre (ou egal) de main. Il est resolu, affiche et verifie apres le clonage.
.PARAMETER Depot
  Depot source. Defaut C:\NILS\nils-engine.
.PARAMETER Extraction
  Dossier de l'extraction neuve. Defaut C:\NILS\repro_v04. Ne doit pas exister.
.PARAMETER Journaux
  Dossier parent des journaux (hors extraction). Un sous-dossier horodate y est cree.
.PARAMETER SansPermission
  Desactive "--permission" si Node le refuse. Affiche alors "MODELE DE PERMISSIONS NON APPLIQUE".
  EX-4 est alors "TECH partiel" au sens de SEC-NE-16 : la decision revient a Kris. Exige -DecisionKris.
.PARAMETER DecisionKris
  Reference de la decision ecrite de Kris autorisant -SansPermission (tracabilite, recopiee dans le
  recapitulatif). Obligatoire avec -SansPermission ; caracteres A-Z a-z 0-9 . _ - espace, 80 max.
.PARAMETER EcritureDossierTests
  Repli : donne a la commande des tests le droit d'ecriture sur tests/ (dossier) au lieu des 2
  fichiers de preuves, si Node n'accepte pas un fichier dans --allow-fs-write.
.PARAMETER Profil
  Liste fermee : v0.4.0 (defaut : V04_28-11, candidat daf83f8b..., 97 tests), v0.4.1 (V04_1,
  candidat 715e4388..., 142 tests) ou v0.4.2 (V04_2, ENG-08 puis ENG-05 partie A, candidat d726e5fc..., 188 tests ; voir AfficherProfil) ou v0.4.2-r (V04_2R, ENG-09 etapes 1 et 2, candidat 4ec00b87..., 313 tests ; voir AfficherProfil). Chaque profil fixe en un seul endroit (table $Profils) dossier,
  noms de fichiers, empreinte du candidat, nombre de tests et dossiers de l'exception (ii). Les
  entrees externes (export gele, R3 v1.1, plan P2-a) sont communes. Toute autre valeur est refusee.
.PARAMETER AfficherProfil
  Affiche les valeurs resolues du profil -Profil, sans clone, sans Node, sans lecture de fichier.
.PARAMETER Recompter
  Mode de verification seule (aucun Node, aucun clone) : recompte EX-3 sur le dossier donne, qui
  doit contenir engine\conducteur\. Sert aux essais sur un dossier synthetique.
#>
[CmdletBinding(DefaultParameterSetName = 'Execution')]
param(
    [Parameter(ParameterSetName = 'Execution', Mandatory = $true)][Parameter(ParameterSetName = 'Relever', Mandatory = $true)][string]$Node,
    [Parameter(ParameterSetName = 'Relever', Mandatory = $true)][switch]$ReleverNode,
    [Parameter(ParameterSetName = 'Execution')][ValidatePattern('^v[0-9]+\.[0-9]+\.[0-9]+$')][string]$VersionAttendue = 'v22.22.3',
    [Parameter(ParameterSetName = 'Execution', Mandatory = $true)][string]$NodeSha256,
    [Parameter(ParameterSetName = 'Execution')][string]$Commit = '',
    [Parameter(ParameterSetName = 'Execution')][string]$Depot = 'C:\NILS\nils-engine',
    [Parameter(ParameterSetName = 'Execution')][string]$Extraction = 'C:\NILS\repro_v04',
    [Parameter(ParameterSetName = 'Execution')][string]$Journaux = 'C:\NILS\repro_journaux',
    [Parameter(ParameterSetName = 'Execution')][switch]$SansPermission,
    [Parameter(ParameterSetName = 'Execution')][string]$DecisionKris = '',
    [Parameter(ParameterSetName = 'Execution')][switch]$EcritureDossierTests,
    [Parameter(ParameterSetName = 'Recompter', Mandatory = $true)][string]$Recompter,
    [Parameter(ParameterSetName = 'Execution')][Parameter(ParameterSetName = 'Recompter')][Parameter(ParameterSetName = 'AfficherProfil', Mandatory = $true)][ValidateSet('v0.4.0', 'v0.4.1', 'v0.4.2', 'v0.4.2-r')][string]$Profil = 'v0.4.0',
    [Parameter(ParameterSetName = 'AfficherProfil', Mandatory = $true)][switch]$AfficherProfil
)

Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'

$CheminNodeHermes = 'C:\Users\KT Server\AppData\Local\hermes\node\node.exe'  # D-064 : seul chemin admis dans un dossier hermes
# Profils (liste fermee, un seul endroit) ; la validation de -Profil par ValidateSet refuse tout autre nom.
$Profils = @{
    'v0.4.0' = @{
        Dossier = 'V04_28-11'; Candidat = 'workflow_conducteur_v0_4_0_cand.json'
        CandidatSha = 'daf83f8b68bd41d53ef5cd5f4d4f62c36302930e3e796cb50ec02e55d0c1a24b'
        Preuves = 'PREUVES_TESTS_HORS_LIGNE_v0_4'; Tests = 97
        ExceptionII = @('V04_28-11', 'V04_1', 'V04_2', 'V04_2R')  # le comptage porte sur tout engine/conducteur : V04_1 present apres fusion (D-081, O-9), V04_2 apres fusion de ENG-08
    }
    'v0.4.1' = @{
        Dossier = 'V04_1'; Candidat = 'workflow_conducteur_v0_4_1_cand.json'
        CandidatSha = '715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca'
        Preuves = 'PREUVES_TESTS_HORS_LIGNE_v0_4_1'; Tests = 142
        ExceptionII = @('V04_1', 'V04_28-11', 'V04_2', 'V04_2R')  # le comptage porte sur tout engine/conducteur : V04_28-11 reste present, V04_2 apres fusion de ENG-08
    }
    'v0.4.2' = @{
        Dossier = 'V04_2'; Candidat = 'workflow_conducteur_v0_4_2_cand.json'
        CandidatSha = 'd726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278'
        Preuves = 'PREUVES_TESTS_HORS_LIGNE_v0_4_2'; Tests = 188
        ExceptionII = @('V04_2', 'V04_1', 'V04_28-11', 'V04_2R')  # le comptage porte sur tout engine/conducteur : V04_1 et V04_28-11 restent presents
    }
    'v0.4.2-r' = @{
        Dossier = 'V04_2R'; Candidat = 'workflow_conducteur_v0_4_2r_cand.json'
        CandidatSha = '4ec00b871a04a27e7968b2a207d57c073fea34c3ae3ad6b65287e79585f5873c'
        Preuves = 'PREUVES_TESTS_HORS_LIGNE_v0_4_2r'; Tests = 313
        ExceptionII = @('V04_2R', 'V04_2', 'V04_1', 'V04_28-11')  # ENG-09 etapes 1 et 2 : le comptage porte sur tout engine/conducteur ; ligne 70 de run_tests_hors_ligne.js identique dans les QUATRE lanceurs (RB-22.2)
    }
}
$P = $Profils[$Profil]
$RelV04 = 'engine/conducteur/' + $P.Dossier
$NomCandidat = $P.Candidat
$NomPreuves = $P.Preuves
$TestsAttendus = [int]$P.Tests
$RelExceptionII = @($P.ExceptionII | ForEach-Object { 'engine/conducteur/' + $_ + '/tests/run_tests_hors_ligne.js' })
$RelCond = 'engine/conducteur'

# Entrees (chemin relatif dans l'extraction -> empreinte complete attendue)
$Entrees = [ordered]@{
    'export gele'    = @('engine/conducteur/CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json', '792622d81923b5b3cbc1b848db16ac2426ad6560925abd97ea11798906f86394')
    'candidat suivi' = @(($RelV04 + '/candidat/' + $NomCandidat), $P.CandidatSha)
    'entrees R3 v1.1' = @('engine/conducteur/CONDUCTEUR_28-11/R3_RESULTATS/entrees_reference/R3_JEV_100_CAS_ENTREES_v1_1.json', '4a5d49ee5b0efb51e621eff5ed4dc0c7559c1e41b345d6815bc8100d73ddc9b7')
    'plan P2-a'      = @('engine/conducteur/P2A_28-11/plan_87_tours.json', '07d9bc7c3d50f98de30315ba78d6d57050f4bf1bc9c286dae895008e0e41f689')
}
$ShaCandidatAttendu = $Entrees['candidat suivi'][1]

# Seules differences admises apres execution (chemins exacts)
$RelCandidats = @(
    ($RelV04 + '/candidat/' + $NomCandidat),
    ($RelV04 + '/candidat/codes_noeuds_v04.json')
)
$Admis = @(
    ($RelV04 + '/tests/' + $NomPreuves + '.json'),
    ($RelV04 + '/tests/' + $NomPreuves + '.txt')
)

# ---------------- EX-3 : motifs (liste fermee, SEC-NE-16 par. 3) ----------------
$RelBanc = 'engine/conducteur/CONDUCTEUR_28-11/GEL_C5_v0_1_1/banc_c5_hors_ligne.js'
$ModulesReseau ='http|https|http2|net|tls|dns|dgram|child_process|worker_threads|cluster'
$Motifs = [ordered]@{
    'require-module-reseau' = ('\brequire\s*\(\s*[''"\x60](?:node:)?(?:' + $ModulesReseau + ')(?:/[^''"\x60]*)?[''"\x60]\s*\)')
    'import-module-reseau'  = ('\bimport\s+(?:[^;''"\x60]*?\sfrom\s+)?[''"\x60](?:node:)?(?:' + $ModulesReseau + ')(?:/[^''"\x60]*)?[''"\x60]')
    'fetch'                 = '\bfetch\b'
    'WebSocket'             = '\bWebSocket\b'
    'XMLHttpRequest'        = '\bXMLHttpRequest\b'
    'axios'                 = '\baxios\b'
    'undici'                = '\bundici\b'
    'this.helpers'          = '\bthis\s*\.\s*helpers\b'
    '$http'                 = '\$http\b'
    'globalThis'            = '\bglobalThis\b'
    'import('               = '\bimport\s*\('
    'process'               = '\bprocess\b(?:\s*\.\s*([A-Za-z_$][A-Za-z0-9_$]*)(?:\s*\.\s*([A-Za-z_$][A-Za-z0-9_$]*))?)?'
}

# Exceptions nommees (SEC-NE-16 par. 3) ; (i) et (iii) tiennent au perimetre (seuls les .js et les
# champs de code sont comptes : URL et champs type des noeuds HTTP, fichiers de preuves, hors perimetre).
function Get-Exception([string]$rel, [int]$ligne, [string]$motif, $mm, [bool]$estJs) {
    if ($estJs -and ($RelExceptionII -ccontains $rel) -and $ligne -eq 70) { return '(ii) run_tests_hors_ligne.js l.70' }
    if ($motif -ceq 'process') {
        # EX-3 v2 regle (3) : mot entier process compte, sauf dans un .js suivi de .argv/.exit/.hrtime/.version
        # (membre en mot entier, comparaison exacte), ou process.env.C5_MODULE dans le seul fichier du banc.
        $m1 = $mm.Groups[1].Value; $m2 = $mm.Groups[2].Value
        if ($estJs -and (@('argv', 'exit', 'hrtime', 'version') -ccontains $m1)) { return ('process.' + $m1) }
        if ($estJs -and $rel -ceq $RelBanc -and $m1 -ceq 'env' -and $m2 -ceq 'C5_MODULE') { return 'process.env.C5_MODULE du banc' }
    }
    return $null
}

# Recomptage EX-3 sur une racine d'extraction. Renvoie un objet : Hits (liste), Exemptes (nombre),
# Fichiers (.js), Blocs (blocs de code JSON), Statut.
function Recompter-Ex3([string]$racine) {
    $hits = New-Object System.Collections.ArrayList
    $script:ex3Exemptes = 0
    $script:ex3Hits = $hits
    $prefixe = $racine.TrimEnd('\') + '\'
    $dirCond = Join-Path $racine ($RelCond.Replace('/', '\'))
    if (-not (Test-Path -LiteralPath $dirCond -PathType Container)) {
        return [pscustomobject]@{ Hits = @('dossier engine/conducteur absent'); Exemptes = 0; Fichiers = 0; Blocs = 0 }
    }
    $nFichiers = 0
    $script:ex3Blocs = 0

    $scanner = {
        param([string]$texte, [string]$rel, [string]$etiquette, [bool]$estJs)
        $lignes = $texte -split "`n"
        for ($i = 0; $i -lt $lignes.Count; $i++) {
            $l = $lignes[$i]
            foreach ($nom in $Motifs.Keys) {
                foreach ($mm in [regex]::Matches($l, $Motifs[$nom])) {
                    $ex = Get-Exception $rel ($i + 1) $nom $mm $estJs
                    if ($ex) { $script:ex3Exemptes++ }
                    else { [void]$script:ex3Hits.Add($nom + ' | ' + $etiquette + ' | ligne ' + ($i + 1)) }
                }
            }
        }
    }

    $walk = {
        param($o, [string]$chemin, [string]$rel, [bool]$tout)
        if ($o -is [string]) {
            if ($tout) { $script:ex3Blocs++; & $scanner $o $rel ($rel + '#' + $chemin) $false }
        }
        elseif ($o -is [System.Array]) {
            for ($i = 0; $i -lt $o.Count; $i++) { & $walk $o[$i] ($chemin + '[' + $i + ']') $rel $tout }
        }
        elseif ($o -is [System.Management.Automation.PSCustomObject]) {
            foreach ($p in $o.PSObject.Properties) {
                $t2 = $tout -or ($p.Name -ceq 'jsCode')
                & $walk $p.Value ($chemin + '/' + $p.Name) $rel $t2
            }
        }
    }

    foreach ($f in (Get-ChildItem -LiteralPath $dirCond -Recurse -File -Force)) {
        $rel = $f.FullName.Substring($prefixe.Length).Replace('\', '/')
        $ext = $f.Extension.ToLowerInvariant()
        if ($ext -eq '.js') {
            $nFichiers++
            $txt = [IO.File]::ReadAllText($f.FullName, [Text.Encoding]::UTF8)
            & $scanner $txt $rel $rel $true
        }
        elseif ($ext -eq '.json') {
            $txt = [IO.File]::ReadAllText($f.FullName, [Text.Encoding]::UTF8)
            $toutCode = ($f.Name -ceq 'codes_noeuds_v04.json')
            if ($toutCode -or $txt.Contains('jsCode')) {
                try { $obj = $txt | ConvertFrom-Json }
                catch { [void]$hits.Add('json illisible | ' + $rel + ' | ' + $_.Exception.GetType().Name); continue }
                & $walk $obj '' $rel $toutCode
            }
        }
    }
    if ($script:ex3Blocs -eq 0) { [void]$hits.Add('aucun bloc de code JSON compte (perimetre vide) | ' + $RelCond) }
    if ($nFichiers -eq 0) { [void]$hits.Add('aucun fichier .js compte (perimetre vide) | ' + $RelCond) }
    return [pscustomobject]@{ Hits = @($hits); Exemptes = $script:ex3Exemptes; Fichiers = $nFichiers; Blocs = $script:ex3Blocs }
}

# Chemins : lecteur G: et imbrication (C4)
function Est-SurG([string]$c) { return ($c -match '^(?i)G:') }
function Est-DansOuEgal([string]$a, [string]$b) {
    return (($a.TrimEnd('\') + '\').StartsWith(($b.TrimEnd('\') + '\'), [StringComparison]::OrdinalIgnoreCase))
}

# D-064 : un chemin contenant "hermes" n'est admis que s'il est exactement le binaire Node autorise
# (comparaison insensible a la casse, chemin brut et chemin normalise). Fonction pure sur chaines :
# n'accede a aucun fichier.
function Test-CheminNodeAutorise([string]$chemin) {
    if ([string]::IsNullOrWhiteSpace($chemin)) { return $false }
    try { $norm = [IO.Path]::GetFullPath($chemin) } catch { return $false }
    foreach ($c in @($chemin, $norm)) {
        if ($c -match '(?i)hermes') {
            if (-not [string]::Equals($c, $CheminNodeHermes, [StringComparison]::OrdinalIgnoreCase)) { return $false }
        }
    }
    return $true
}
function Est-NodeHermes([string]$chemin) {
    return [string]::Equals($chemin, $CheminNodeHermes, [StringComparison]::OrdinalIgnoreCase)
}

# ---------------- affichage du profil (aucune lecture, aucun Node) ----------------
if ($PSCmdlet.ParameterSetName -eq 'AfficherProfil') {
    Write-Host ('Profil : ' + $Profil)
    Write-Host ('Dossier : ' + $RelV04)
    Write-Host ('Candidat : ' + $NomCandidat + ' | SHA-256 attendu : ' + $P.CandidatSha)
    Write-Host ('Preuves : ' + $NomPreuves + '.json / .txt | tests attendus : ' + $TestsAttendus)
    Write-Host ('Exception (ii) : ' + ($RelExceptionII -join ' ; ') + ' ligne 70')
    foreach ($n in $Entrees.Keys) { Write-Host ('Entree ' + $n + ' : ' + $Entrees[$n][0] + ' | ' + $Entrees[$n][1]) }
    exit 0
}

# ---------------- mode de verification seule ----------------
if ($PSCmdlet.ParameterSetName -eq 'Recompter') {
    if (-not [IO.Path]::IsPathRooted($Recompter)) { Write-Host 'REFUS : -Recompter doit etre un chemin absolu.'; exit 2 }
    $recFull = [IO.Path]::GetFullPath($Recompter)
    if (($Recompter -match '(?i)hermes') -or ($recFull -match '(?i)hermes')) { Write-Host 'REFUS : le chemin de -Recompter contient "hermes".'; exit 2 }
    if ((Est-SurG $Recompter) -or (Est-SurG $recFull)) { Write-Host 'REFUS : -Recompter ne s applique pas au lecteur G:.'; exit 2 }
    $rr = Recompter-Ex3 $recFull
    Write-Host ('EX-3 : ' + $rr.Fichiers + ' fichiers .js, ' + $rr.Blocs + ' blocs de code JSON, ' + $rr.Exemptes + ' occurrence(s) sous exception nommee, ' + @($rr.Hits).Count + ' occurrence(s) NON exemptee(s)')
    foreach ($h in ($rr.Hits | Select-Object -First 40)) { Write-Host ('  ' + $h) }
    if (@($rr.Hits).Count -eq 0) { Write-Host 'EX-3 : CONFORME'; exit 0 }
    Write-Host 'EX-3 : ARRET'; exit 1
}

# ---------------- mode de releve de Node (empreinte et version seulement) ----------------
if ($PSCmdlet.ParameterSetName -eq 'Relever') {
    if (-not [IO.Path]::IsPathRooted($Node)) { Write-Host 'REFUS : -Node doit etre un chemin absolu.'; exit 2 }
    if (-not (Test-CheminNodeAutorise $Node)) { Write-Host 'REFUS : chemin dans un dossier "hermes" autre que le binaire Node autorise par D-064.'; exit 2 }
    $nodeRel = [IO.Path]::GetFullPath($Node)
    if (-not (Test-Path -LiteralPath $nodeRel -PathType Leaf)) { Write-Host 'REFUS : node.exe introuvable.'; exit 2 }
    $shaRel = Get-FileHash -LiteralPath $nodeRel -Algorithm SHA256
    foreach ($nom in @(Get-ChildItem Env: | Where-Object { $_.Name -like 'NODE_*' } | ForEach-Object { $_.Name })) { Remove-Item -LiteralPath ('Env:' + $nom) -ErrorAction SilentlyContinue }
    $vRel = ([string](& $nodeRel --version | Select-Object -First 1)).Trim()
    Write-Host ('Chemin  : ' + $nodeRel)
    Write-Host ('SHA-256 : ' + $shaRel.Hash.ToLowerInvariant())
    Write-Host ('Version : ' + $vRel)
    exit 0
}

# ---------------- etat du recapitulatif ----------------
$R = [ordered]@{
    Decision = '(sans objet)'; Commit = '(non releve)'; NodeChemin = '(non lu)'; Node = '(non lu)'; NodeSha = '(non lue)'; Permission = '(non evalue)'
    Ex3 = 'non atteint'; Entrees = 'non atteint'; Assemblage = 'non atteint'; Tests = 'non atteint'
    ExitTests = 'non atteint'; Ex7 = 'non atteint'; Journal = '(non cree)'; Statut = 'ARRET'
}

function Afficher-Recap([string]$motif) {
    Write-Host ''
    Write-Host '################ RECAPITULATIF A RECOPIER A ZEUS ################'
    Write-Host ('Profil : ' + $Profil)
    Write-Host ('Commit extrait : ' + $R.Commit)
    Write-Host ('Node utilise : ' + $R.NodeChemin)
    Write-Host ('Node : ' + $R.Node + ' (attendu ' + $VersionAttendue + ') | SHA-256 node.exe : ' + $R.NodeSha)
    Write-Host ('Permissions : ' + $R.Permission + ' | decision Kris : ' + $R.Decision)
    Write-Host ('Entrees : ' + $R.Entrees)
    Write-Host ('EX-3 : ' + $R.Ex3)
    Write-Host ('Assemblage : ' + $R.Assemblage)
    Write-Host ('Tests : ' + $R.Tests + ' | code de sortie=' + $R.ExitTests)
    Write-Host ('EX-7 : ' + $R.Ex7)
    Write-Host ('Journal : ' + $R.Journal)
    if ($motif -ne '') { Write-Host ('ARRET : ' + $motif) }
    Write-Host ('STATUT : ' + $R.Statut)
    Write-Host '################ FIN DU RECAPITULATIF ################'
}

function Refuser([string]$motif) {
    Write-Host ('REFUS : ' + $motif)
    $R.Statut = 'REFUS'
    Afficher-Recap $motif
    exit 2
}

function Arreter([string]$motif, [int]$code) {
    $R.Statut = 'ARRET (EX-8)'
    Afficher-Recap $motif
    exit $code
}

function Get-Sha([string]$chemin) {
    return (Get-FileHash -LiteralPath $chemin -Algorithm SHA256).Hash.ToLowerInvariant()
}

# Manifeste : table chemin relatif ('/') -> 'taille sha', hors dossier .git de l'extraction.
function Get-Manifeste([string]$racine) {
    $t = @{}
    $prefixe = $racine.TrimEnd('\') + '\'
    $exclu = $prefixe + '.git\'
    foreach ($f in (Get-ChildItem -LiteralPath $racine -Recurse -File -Force)) {
        if ($f.FullName.StartsWith($exclu, [StringComparison]::OrdinalIgnoreCase)) { continue }
        $rel = $f.FullName.Substring($prefixe.Length).Replace('\', '/')
        $t[$rel] = ([string]$f.Length + ' ' + (Get-Sha $f.FullName))
    }
    return $t
}

function Ecrire-Manifeste($table, [string]$fichier) {
    $u = New-Object System.Text.UTF8Encoding($false)
    $lignes = @()
    foreach ($k in ($table.Keys | Sort-Object { $_ })) { $lignes += ($table[$k] + '  ' + $k) }
    [IO.File]::WriteAllText($fichier, (($lignes -join "`n") + "`n"), $u)
}

function Est-Admis([string]$rel) { return ($Admis -contains $rel) }

# Lance Node sans fenetre, sorties completes dans des fichiers ; renvoie le code de sortie.
function Lancer-Node([string[]]$arguments, [string]$dossier, [string]$sortie, [string]$erreur) {
    $liste = ($arguments | ForEach-Object { '"' + $_ + '"' }) -join ' '
    $p = Start-Process -FilePath $Node -ArgumentList $liste -WorkingDirectory $dossier -NoNewWindow -Wait -PassThru `
        -RedirectStandardOutput $sortie -RedirectStandardError $erreur
    $p.WaitForExit()
    return [int]$p.ExitCode
}

# Arrets EX-8 reperes dans les sorties (ERR_ACCESS_DENIED, ENOENT, erreur de connexion, exception).
function Chercher-Ex8([string[]]$fichiers) {
    $trouves = @()
    foreach ($f in $fichiers) {
        if (-not (Test-Path -LiteralPath $f)) { continue }
        $t = [IO.File]::ReadAllText($f)
        foreach ($m in @('ERR_ACCESS_DENIED', 'ENOENT', 'ECONNREFUSED', 'ECONNRESET', 'ENOTFOUND', 'EAI_AGAIN', 'ETIMEDOUT')) {
            if ($t.Contains($m)) { $trouves += $m }
        }
    }
    return @($trouves | Select-Object -Unique)
}

function Git-Ext([string[]]$arguments) {
    return (& git -c core.autocrlf=false -c core.hooksPath=NUL -C $Extraction @arguments)
}

# ---------------- 1. parametres ----------------
if (-not (Test-CheminNodeAutorise $Node)) { Refuser 'le chemin de Node est dans un dossier "hermes" autre que le binaire autorise par D-064.' }
if (-not [IO.Path]::IsPathRooted($Node)) { Refuser '-Node doit etre un chemin absolu.' }
$Node = [IO.Path]::GetFullPath($Node)
if (-not (Test-CheminNodeAutorise $Node)) { Refuser 'le chemin de Node est dans un dossier "hermes" autre que le binaire autorise par D-064.' }
$R.NodeChemin = $Node
if (Est-NodeHermes $Node) { $R.NodeChemin = $Node + ' (binaire Node de Hermes, execution seule (D-064))' }
if (-not (Test-Path -LiteralPath $Node -PathType Leaf)) { Refuser 'node.exe introuvable.' }
if ($NodeSha256 -notmatch '^[0-9a-fA-F]{64}$') { Refuser '-NodeSha256 doit comporter 64 caracteres hexadecimaux.' }
$NodeSha256 = $NodeSha256.ToLowerInvariant()
if (-not [IO.Path]::IsPathRooted($Depot) -or -not [IO.Path]::IsPathRooted($Extraction) -or -not [IO.Path]::IsPathRooted($Journaux)) { Refuser '-Depot, -Extraction et -Journaux doivent etre absolus.' }
$Depot = [IO.Path]::GetFullPath($Depot).TrimEnd('\')
$Extraction = [IO.Path]::GetFullPath($Extraction).TrimEnd('\')
$Journaux = [IO.Path]::GetFullPath($Journaux).TrimEnd('\')
if ($Extraction -match '(?i)hermes' -or $Journaux -match '(?i)hermes') { Refuser 'un chemin contient "hermes".' }
if ($Extraction.Contains(',')) { Refuser 'le chemin de l extraction ne doit pas contenir de virgule (syntaxe --allow-fs-*).' }
if (Test-Path -LiteralPath $Extraction) { Refuser 'l extraction existe deja (elle doit etre neuve).' }
if (($Journaux + '\').StartsWith($Extraction + '\', [StringComparison]::OrdinalIgnoreCase)) { Refuser 'le dossier des journaux doit etre hors de l extraction.' }
if (($Extraction -match '^\\\\') -or ($Journaux -match '^\\\\')) { Refuser 'les chemins UNC sont refuses pour -Extraction et -Journaux.' }
if ((Est-SurG $Extraction) -or (Est-SurG $Journaux)) { Refuser '-Extraction et -Journaux ne doivent pas etre sur le lecteur G:.' }
if ((Est-DansOuEgal $Extraction $Depot) -or (Est-DansOuEgal $Depot $Extraction)) { Refuser '-Extraction ne doit ni etre dans le depot source ni le contenir.' }
if ((Est-DansOuEgal $Journaux $Depot) -or (Est-DansOuEgal $Depot $Journaux)) { Refuser '-Journaux ne doit ni etre dans le depot source ni le contenir.' }
if ((Est-DansOuEgal $Journaux $Extraction) -or (Est-DansOuEgal $Extraction $Journaux)) { Refuser '-Extraction et -Journaux ne doivent pas etre imbriques l un dans l autre.' }
if ($SansPermission) {
    if ($DecisionKris -notmatch '^[A-Za-z0-9._ -]{1,80}$') { Refuser '-SansPermission exige -DecisionKris <reference de la decision ecrite de Kris>.' }
    $R.Decision = $DecisionKris
}
if (-not (Test-Path -LiteralPath (Join-Path $Depot '.git'))) { Refuser 'depot source introuvable (pas de .git).' }

try {
    # commit de main
    $tete = (& git -c core.autocrlf=false -C $Depot rev-parse --verify --quiet 'refs/heads/main^{commit}' | Select-Object -First 1)
    if (-not $tete) { Refuser 'la branche main est introuvable dans le depot source.' }
    $tete = ([string]$tete).Trim()
    if ($Commit -eq '') { $commitVoulu = $tete }
    else {
        if ($Commit -notmatch '^[0-9a-fA-F]{7,40}$') { Refuser '-Commit doit etre un identifiant hexadecimal de 7 a 40 caracteres.' }
        $c = (& git -c core.autocrlf=false -C $Depot rev-parse --verify --quiet ($Commit + '^{commit}') | Select-Object -First 1)
        if (-not $c) { Refuser 'commit inconnu dans le depot source.' }
        $commitVoulu = ([string]$c).Trim()
        & git -c core.autocrlf=false -C $Depot merge-base --is-ancestor $commitVoulu $tete
        if ($LASTEXITCODE -ne 0) { Refuser 'le commit demande n est pas un commit de main.' }
    }
    $R.Commit = $commitVoulu + ' (main = ' + $tete.Substring(0, 8) + ')'

    # ---------------- 2. node.exe : empreinte, environnement, version ----------------
    $shaNode = Get-Sha $Node
    $R.NodeSha = $shaNode
    if ($shaNode -ne $NodeSha256) { Refuser ('l empreinte de node.exe (' + $shaNode + ') differe de -NodeSha256. Rien n a ete execute.') }
    $nomsEnv = @(Get-ChildItem Env: | Where-Object { $_.Name -like 'NODE_*' } | ForEach-Object { $_.Name }) + @('C5_MODULE')
    foreach ($nom in $nomsEnv) {
        Remove-Item -LiteralPath ('Env:' + $nom) -ErrorAction SilentlyContinue
        if (Test-Path -LiteralPath ('Env:' + $nom)) { Refuser ('la variable ' + $nom + ' n a pas pu etre videe.') }
    }
    Write-Host ('Variables videes dans ce processus : toutes les NODE_* et C5_MODULE (' + $nomsEnv.Count + ' nom(s) traites).')
    $vOut = & $Node --version
    $v = ($vOut | Select-Object -First 1).ToString().Trim()
    $R.Node = $v
    Write-Host ('Node utilise : ' + $R.NodeChemin)
    Write-Host ('Version de Node : ' + $v)
    if ($v -ne $VersionAttendue) { Arreter ('version de Node differente de ' + $VersionAttendue) 1 }
    if ($SansPermission) {
        $R.Permission = 'MODELE DE PERMISSIONS NON APPLIQUE (-SansPermission) : EX-4 TECH partiel, decision de Kris'
        Write-Host '*** MODELE DE PERMISSIONS NON APPLIQUE (-SansPermission) ***'
    } else {
        $R.Permission = '--permission, lecture = extraction ; ecriture : assemblage = candidat/ ; tests = ' + $(if ($EcritureDossierTests) { 'tests/ (repli dossier)' } else { '2 fichiers de preuves' })
    }

    # journal hors extraction
    $horo = (Get-Date).ToString('yyyyMMdd_HHmmss')
    $journal = Join-Path $Journaux $horo
    if (Test-Path -LiteralPath $journal) { Refuser 'le dossier journal existe deja.' }
    New-Item -ItemType Directory -Path $journal | Out-Null
    $R.Journal = $journal
    Write-Host ('Journal : ' + $journal)

    # ---------------- 3. extraction neuve ----------------
    Write-Host ('Commit demande : ' + $commitVoulu)
    Write-Host 'Clonage (git clone --no-hardlinks)...'
    & git -c core.autocrlf=false -c core.hooksPath=NUL clone --quiet --no-hardlinks --no-checkout -- $Depot $Extraction
    if ($LASTEXITCODE -ne 0) { Arreter 'git clone a echoue' 1 }
    & git -c core.autocrlf=false -c core.hooksPath=NUL -C $Extraction checkout --quiet --detach $commitVoulu
    if ($LASTEXITCODE -ne 0) { Arreter 'git checkout du commit a echoue' 1 }
    $commitExtrait = ([string](Git-Ext @('rev-parse', 'HEAD') | Select-Object -First 1)).Trim()
    Write-Host ('Commit extrait : ' + $commitExtrait)
    if ($commitExtrait -ne $commitVoulu) { Arreter 'le commit extrait differe du commit demande' 1 }
    $R.Commit = $commitExtrait + ' (main = ' + $tete.Substring(0, 8) + ')'

    $dirV04 = Join-Path $Extraction ($RelV04.Replace('/', '\'))
    if (-not (Test-Path -LiteralPath $dirV04 -PathType Container)) { Arreter ('dossier ' + $P.Dossier + ' absent de l extraction') 1 }

    # ---------------- 4. entrees : empreintes completes ----------------
    $ecartsEntrees = @()
    foreach ($nom in $Entrees.Keys) {
        $rel = $Entrees[$nom][0]; $att = $Entrees[$nom][1]
        $f = Join-Path $Extraction ($rel.Replace('/', '\'))
        if (-not (Test-Path -LiteralPath $f -PathType Leaf)) { $ecartsEntrees += ($nom + ' : fichier absent de l extraction (' + $rel + ')'); continue }
        $o = Get-Sha $f
        if ($o -ne $att) { $ecartsEntrees += ($nom + ' : empreinte differente (obtenue ' + $o + ', attendue ' + $att + ')') }
        else { Write-Host ('Entree ' + $nom + ' : empreinte complete identique (' + $att.Substring(0, 8) + '...)') }
    }
    if ($ecartsEntrees.Count -gt 0) {
        foreach ($e in $ecartsEntrees) { Write-Host ('  ' + $e) }
        $R.Entrees = 'NON CONFORMES : ' + $ecartsEntrees.Count + ' ecart(s)'
        Arreter 'empreinte ou presence d une entree non conforme' 1
    }
    $R.Entrees = '4 sur 4 identiques (empreintes de 64 caracteres)'

    # ---------------- 5. manifeste avant, git status ----------------
    $st0 = @(Git-Ext @('status', '--porcelain', '--untracked-files=all'))
    if ($st0.Count -gt 0) { Arreter ('git status --porcelain non vide avant execution (' + $st0.Count + ' ligne(s))') 1 }
    $avant = Get-Manifeste $Extraction
    Ecrire-Manifeste $avant (Join-Path $journal 'manifeste_avant.txt')
    Write-Host ('Manifeste avant : ' + $avant.Count + ' fichiers (hors extraction : ' + $journal + ')')

    # ---------------- 6. EX-3 puis assemblage ----------------
    function Controle-Ex3([string]$moment) {
        $rr = Recompter-Ex3 $Extraction
        $txt = $rr.Fichiers.ToString() + ' fichiers .js, ' + $rr.Blocs + ' blocs de code, ' + $rr.Exemptes + ' occurrence(s) sous exception nommee, ' + @($rr.Hits).Count + ' hors exception'
        Write-Host ('EX-3 (' + $moment + ') : ' + $txt)
        if (@($rr.Hits).Count -gt 0) {
            $R.Ex3 = 'ARRET ' + $moment + ' : ' + $txt
            foreach ($h in ($rr.Hits | Select-Object -First 30)) { Write-Host ('  ' + $h) }
            [IO.File]::WriteAllLines((Join-Path $journal ('ex3_' + $moment + '.txt')), [string[]]$rr.Hits)
            Arreter 'recomptage EX-3 : occurrence hors exceptions nommees' 1
        }
        return $txt
    }
    $t1 = Controle-Ex3 'avant assemblage'
    $R.Ex3 = 'avant assemblage CONFORME (' + $t1 + ') ; avant tests non atteint'

    $permLec = '--allow-fs-read=' + $Extraction
    $prefAss = @(); $prefTests = @()
    if (-not $SansPermission) {
        $prefAss = @('--permission', $permLec, ('--allow-fs-write=' + (Join-Path $dirV04 'candidat')))
        if ($EcritureDossierTests) { $ecrTests = @(('--allow-fs-write=' + (Join-Path $dirV04 'tests'))) }
        else { $ecrTests = @(('--allow-fs-write=' + (Join-Path $dirV04 ('tests\' + $NomPreuves + '.json'))), ('--allow-fs-write=' + (Join-Path $dirV04 ('tests\' + $NomPreuves + '.txt')))) }
        $prefTests = @('--permission', $permLec) + $ecrTests
    }

    $argExport = '../CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json'
    $oA = Join-Path $journal 'assemblage_stdout.txt'; $eA = Join-Path $journal 'assemblage_stderr.txt'
    $codeAss = Lancer-Node ($prefAss + @('build/assembler_candidat.js', $argExport)) $dirV04 $oA $eA
    $R.Assemblage = 'code de sortie ' + $codeAss + ' ; empreinte du candidat non atteinte'
    Write-Host ('Assemblage : code de sortie ' + $codeAss)
    $ex8 = @(Chercher-Ex8 @($oA, $eA))
    if ($codeAss -ne 0) { $R.Assemblage = 'code de sortie ' + $codeAss + $(if ($ex8.Count) { ' ; ' + ($ex8 -join ',') } else { '' }); Arreter 'l assemblage a echoue' 1 }
    if ($ex8.Count -gt 0) { $R.Assemblage = 'code 0 mais motif EX-8 dans les sorties : ' + ($ex8 -join ','); Arreter 'motif EX-8 dans les sorties de l assemblage' 1 }
    $fCand = Join-Path $dirV04 ('candidat\' + $NomCandidat)
    if (-not (Test-Path -LiteralPath $fCand -PathType Leaf)) { $R.Assemblage = 'candidat non produit'; Arreter 'candidat non produit' 1 }
    $shaCand = Get-Sha $fCand
    if ($shaCand -eq $ShaCandidatAttendu) { $R.Assemblage = 'code 0 ; empreinte du candidat EGALE a l attendue (' + $shaCand.Substring(0, 8) + '...)' }
    else { $R.Assemblage = 'code 0 ; empreinte du candidat DIFFERENTE (obtenue ' + $shaCand + ')'; Arreter 'empreinte du candidat differente de l attendue' 1 }
    Write-Host ('Assemblage : ' + $R.Assemblage)

    # C3 : les 2 fichiers de candidat/ identiques au manifeste AVANT (taille, SHA-256)
    foreach ($rc in $RelCandidats) {
        $fc = Join-Path $Extraction ($rc.Replace('/', '\'))
        if (-not $avant.ContainsKey($rc)) { $R.Assemblage = $R.Assemblage + ' ; ' + $rc + ' absent du manifeste avant'; Arreter ('fichier de candidat/ absent du manifeste avant : ' + $rc) 1 }
        if (-not (Test-Path -LiteralPath $fc -PathType Leaf)) { $R.Assemblage = $R.Assemblage + ' ; ' + $rc + ' absent apres assemblage'; Arreter ('fichier de candidat/ absent apres assemblage : ' + $rc) 1 }
        $obs = ([string](Get-Item -LiteralPath $fc).Length + ' ' + (Get-Sha $fc))
        if ($obs -ne $avant[$rc]) { $R.Assemblage = $R.Assemblage + ' ; ' + $rc + ' DIFFERENT du manifeste avant'; Arreter ('fichier de candidat/ different de la version suivie : ' + $rc + ' (a remonter a ZEUS, sans ajustement)') 1 }
    }
    Write-Host 'Candidat/ : 2 fichiers identiques au manifeste avant (taille et SHA-256).'

    # ---------------- 7. EX-3 puis tests ----------------
    $t2 = Controle-Ex3 'avant tests'
    $R.Ex3 = 'CONFORME aux 2 recomptages (' + $t2 + ')'

    $oT = Join-Path $journal 'tests_stdout.txt'; $eT = Join-Path $journal 'tests_stderr.txt'
    $codeTests = Lancer-Node ($prefTests + @('tests/run_tests_hors_ligne.js')) $dirV04 $oT $eT
    $R.ExitTests = [string]$codeTests
    $R.Tests = 'code de sortie obtenu, fichier de preuves non lu'
    Write-Host ('Tests : code de sortie ' + $codeTests)
    $ex8t = @(Chercher-Ex8 @($oT, $eT))
    $fPreuves = Join-Path $dirV04 ('tests\' + $NomPreuves + '.json')
    if (-not (Test-Path -LiteralPath $fPreuves -PathType Leaf)) { $R.Tests = 'fichier de preuves absent'; Arreter 'fichier de preuves absent' 1 }
    try { $j = Get-Content -LiteralPath $fPreuves -Raw -Encoding UTF8 | ConvertFrom-Json }
    catch { $R.Tests = 'fichier de preuves illisible (' + $_.Exception.GetType().Name + ')'; Arreter 'fichier de preuves illisible' 1 }
    $total = [int]$j.total
    $res = @($j.resultats)
    $reussis = @($res | Where-Object { $_.ok -eq $true }).Count
    $echoues = @($res | Where-Object { $_.ok -eq $false }).Count
    $ignores = $total - $reussis - $echoues
    $noms = @($res | Where-Object { $_.ok -ne $true } | ForEach-Object { [string]$_.nom })
    $R.Tests = 'reussis=' + $reussis + ' echoues=' + $echoues + ' ignores=' + $ignores + ' (total=' + $total + ', attendu ' + $TestsAttendus + ')'
    if ($noms.Count -gt 0) { $R.Tests = $R.Tests + ' | non reussis : ' + ($noms -join ' ; ') }
    if ($ex8t.Count -gt 0) { $R.Tests = $R.Tests + ' | motif EX-8 dans les sorties : ' + ($ex8t -join ',') }
    $ex8Tests = ($codeTests -ne 0) -or ($ex8t.Count -gt 0)
    $testsOk = ($codeTests -eq 0) -and ($echoues -eq 0) -and ($ignores -eq 0) -and ($reussis -eq $total) -and ($total -eq $TestsAttendus) -and ($ex8t.Count -eq 0)

    # ---------------- 8. manifeste apres, EX-7 ----------------
    $apres = Get-Manifeste $Extraction
    Ecrire-Manifeste $apres (Join-Path $journal 'manifeste_apres.txt')
    $hors = @(); $changesAdmis = 0
    foreach ($k in $apres.Keys) {
        if (-not $avant.ContainsKey($k)) { if (Est-Admis $k) { $changesAdmis++ } else { $hors += ('AJOUTE   ' + $k) } }
        elseif ($avant[$k] -ne $apres[$k]) { if (Est-Admis $k) { $changesAdmis++ } else { $hors += ('MODIFIE  ' + $k) } }
    }
    foreach ($k in $avant.Keys) { if (-not $apres.ContainsKey($k)) { if (Est-Admis $k) { $changesAdmis++ } else { $hors += ('SUPPRIME ' + $k) } } }
    $st = @(Git-Ext @('status', '--porcelain', '--untracked-files=all'))
    $horsGit = @()
    foreach ($l in $st) {
        $s = ([string]$l)
        if ($s.Length -lt 4) { continue }
        $chemin = $s.Substring(3).Trim('"')
        if ($chemin.Contains(' -> ')) { $chemin = $chemin.Substring($chemin.IndexOf(' -> ') + 4).Trim('"') }
        if (-not (Est-Admis $chemin)) { $horsGit += $s }
    }
    $ex7 = ($hors.Count -eq 0) -and ($horsGit.Count -eq 0)
    if ($ex7) { $R.Ex7 = 'CONFORME (differences seulement dans les 2 fichiers de preuves admis : ' + $changesAdmis + ' modifie(s) ; git status limite a ces 2 chemins)' }
    else {
        $R.Ex7 = 'NON CONFORME : ' + $hors.Count + ' difference(s) de manifeste, ' + $horsGit.Count + ' ligne(s) de git status hors des 2 chemins admis'
        foreach ($h in $hors) { Write-Host ('  ' + $h) }
        foreach ($h in $horsGit) { Write-Host ('  git: ' + $h) }
    }

    if ($testsOk -and $ex7) {
        $R.Statut = ('CONFORME (codes de sortie 0, ' + $TestsAttendus + '/' + $TestsAttendus + ', EX-7 conforme)')
        if ($SansPermission) { $R.Statut = $R.Statut + ' ; MODELE DE PERMISSIONS NON APPLIQUE' }
        Afficher-Recap ''
        exit 0
    }
    if ($ex8Tests) { $R.Statut = 'ARRET (EX-8)'; Afficher-Recap 'code de sortie non nul ou motif EX-8 dans les sorties des tests'; exit 1 }
    $R.Statut = 'NON CONFORME'
    Afficher-Recap ''
    exit 1
}
catch {
    Arreter ('erreur de type ' + $_.Exception.GetType().Name + ' (ligne ' + $_.InvocationInfo.ScriptLineNumber + ')') 1
}

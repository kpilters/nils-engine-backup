# appliquer_maintenance.ps1 - Maintenance NILS FACTORY (MAINT-01 / MAINT-02 / MAINT-03)
# SUR LE DEPOT REEL : A LANCER PAR KRIS SEUL, avec Windows PowerShell 5.1. Aucun agent ne doit l'y lancer.
# Un agent ne peut l'essayer que sur une arborescence factice, sur mandat.
# Texte volontairement sans accents, pour un affichage correct sous Windows PowerShell 5.1.
#
# Le script ne touche jamais le reglage utilisateur, n'utilise pas le reseau,
# ne fait aucun commit et ne supprime que les fichiers temoins qu'il reconnait.
#
# Parametres d'essai, REFUSES sur le depot reel :
#   -ConfirmationEssai : remplace la confirmation tapee au clavier ;
#   -SimulerEcart      : avec -Mode Appliquer, provoque un ecart apres la copie
#                        pour essayer le retour arriere automatique.
# Ils exigent une arborescence situee hors du depot reel et portant le fichier
# ARBORESCENCE_FACTICE.txt avec le texte exact ARBORESCENCE FACTICE MAINT SANS VALEUR.

[CmdletBinding()]
param(
    [ValidateSet('Verifier', 'Appliquer', 'RetourArriere', 'Temoins', 'Nettoyer')]
    [string]$Mode = 'Verifier',

    [string]$Racine = 'C:\NILS\nils-engine',

    [switch]$ConfirmationEssai,

    [switch]$SimulerEcart
)

$ErrorActionPreference = 'Stop'

function Write-Bon([string]$Texte) { Write-Host "  OK     $Texte" -ForegroundColor Green }
function Write-Ecart([string]$Texte) { Write-Host "  ECART  $Texte" -ForegroundColor Red }
function Write-Alerte([string]$Texte) { Write-Host $Texte -ForegroundColor Red }

if (-not (Test-Path -LiteralPath $Racine -PathType Container)) {
    Write-Alerte "Dossier du projet introuvable : $Racine"
    exit 1
}
$Racine = (Resolve-Path -LiteralPath $Racine).ProviderPath.TrimEnd('\')

# Renvoie $null si l'arborescence peut servir a un essai, sinon le motif du refus.
# Au moindre doute (erreur de controle), c'est un refus.
function Get-MotifRefusEssai([string]$Chemin) {
    try {
        if ($Chemin -notmatch '^[A-Za-z]:\\.') { return "chemin non local ou racine de disque" }
        $essai = [System.IO.Path]::GetFullPath($Chemin).TrimEnd('\') + '\'
        $reel = 'C:\NILS\nils-engine\'
        $casse = [System.StringComparison]::OrdinalIgnoreCase
        if ($essai.StartsWith($reel, $casse) -or $reel.StartsWith($essai, $casse)) {
            return "-Racine designe le depot reel, un de ses dossiers ou un dossier qui le contient"
        }
        # Marqueur absent du depot reel : couvre les autres noms du meme dossier (lecteur substitue, nom court).
        $marqueur = Join-Path $Chemin 'ARBORESCENCE_FACTICE.txt'
        if (-not (Test-Path -LiteralPath $marqueur -PathType Leaf)) { return "marqueur ARBORESCENCE_FACTICE.txt absent" }
        if ("$(Get-Content -Raw -LiteralPath $marqueur)".Trim() -cne 'ARBORESCENCE FACTICE MAINT SANS VALEUR') { return "marqueur au texte inattendu" }
        # Aucun lien ni jonction : ni au-dessus de l'arborescence, ni dans ses dossiers vises.
        $aControler = @()
        $courant = Get-Item -Force -LiteralPath $Chemin
        while ($null -ne $courant) { $aControler += $courant; $courant = $courant.Parent }
        foreach ($relatif in @('.claude', 'preparation', '.worktrees')) {
            $dossier = Join-Path $Chemin $relatif
            if (Test-Path -LiteralPath $dossier) {
                $element = Get-Item -Force -LiteralPath $dossier
                if ($element.Attributes -band [System.IO.FileAttributes]::ReparsePoint) { return "lien ou jonction : $dossier" }
                $aControler += @(Get-ChildItem -Recurse -Force -LiteralPath $dossier)
            }
        }
        foreach ($element in $aControler) {
            if ($element.Attributes -band [System.IO.FileAttributes]::ReparsePoint) { return "lien ou jonction : $($element.FullName)" }
        }
        return $null
    } catch {
        return "controle impossible ($($_.Exception.Message))"
    }
}

if ($ConfirmationEssai -or $SimulerEcart) {
    $motif = Get-MotifRefusEssai $Racine
    if ($null -ne $motif) {
        Write-Alerte "Parametre d'essai refuse : $motif."
        Write-Alerte "Rien n'a ete modifie."
        exit 1
    }
    Write-Host "MODE D'ESSAI sur arborescence factice : $Racine" -ForegroundColor Yellow
}

$DossierClaude = Join-Path $Racine '.claude'
$DossierPrepare = Join-Path $Racine 'preparation\MAINTENANCE\maintenance_v1'

$SauveReglage = Join-Path $DossierClaude 'settings.json.avant_MAINT1'
$SauveAgents = Join-Path $DossierClaude 'agents.avant_MAINT1'
$SauveSkill = Join-Path $DossierClaude 'skills\zeus-delivery-review\SKILL.md.avant_MAINT1'
$ListeEmpreintes = Join-Path $DossierClaude 'maintenance_v1_empreintes.avant_MAINT1.txt'

# Les dix fichiers concernes. Remplacees = nombre de lignes actuelles que la copie preparee remplace.
function New-Element($Nom, $Prepare, $Actif, $Sauvegarde, $Remplacees) {
    New-Object PSObject -Property @{
        Nom        = $Nom
        Prepare    = Join-Path $DossierPrepare $Prepare
        Actif      = Join-Path $DossierClaude $Actif
        Sauvegarde = $Sauvegarde
        Relatif    = $Actif
        Remplacees = $Remplacees
    }
}

$Elements = @()
$Elements += New-Element 'Reglage du projet' 'reglage_projet.json.prepare' 'settings.json' $SauveReglage $null
$AttendusAgents = @(
    @('zeus', 5), @('security', 3), @('athena', 0), @('atlas', 0),
    @('devos', 1), @('qualys', 1), @('hephaistos', 2), @('poseidon', 2)
)
foreach ($a in $AttendusAgents) {
    $nom = $a[0]
    $Elements += New-Element "Agent $nom" "agent_$nom.md.prepare" "agents\$nom.md" (Join-Path $SauveAgents "$nom.md") $a[1]
}
$Elements += New-Element 'Skill de livraison' 'skill_zeus-delivery-review.md.prepare' 'skills\zeus-delivery-review\SKILL.md' $SauveSkill 9

function Get-Empreinte([string]$Chemin) {
    (Get-FileHash -LiteralPath $Chemin -Algorithm SHA256).Hash
}

function Read-Reglage([string]$Chemin) {
    ConvertFrom-Json -InputObject (Get-Content -Raw -Encoding UTF8 -LiteralPath $Chemin)
}

function Get-Comptes($Reglage) {
    "{0}/{1}/{2}" -f @($Reglage.permissions.allow).Count, @($Reglage.permissions.ask).Count, @($Reglage.permissions.deny).Count
}

# Controles avant application. N'ecrit rien. Renvoie $true si tout est conforme.
function Test-Preparation {
    $ecarts = 0
    Write-Host ""
    Write-Host "Verification (aucune ecriture) dans : $Racine"

    foreach ($e in $Elements) {
        try {
            if (-not (Test-Path -LiteralPath $e.Prepare -PathType Leaf)) {
                Write-Ecart "$($e.Nom) : fichier prepare absent ($($e.Prepare))"; $ecarts++; continue
            }
            if (-not (Test-Path -LiteralPath $e.Actif -PathType Leaf)) {
                Write-Ecart "$($e.Nom) : fichier actuel absent ($($e.Actif))"; $ecarts++; continue
            }
            $actuel = @(Get-Content -Encoding UTF8 -LiteralPath $e.Actif)
            $prepare = @(Get-Content -Encoding UTF8 -LiteralPath $e.Prepare)
            if ($actuel.Count -eq 0 -or $prepare.Count -eq 0) {
                Write-Ecart "$($e.Nom) : fichier vide"; $ecarts++; continue
            }
            if ($null -eq $e.Remplacees) {
                # Reglage : une seule ligne actuelle doit manquer (celle qui recoit une virgule).
                $manquantes = @($actuel | Where-Object { $prepare -cnotcontains $_ })
                if ($manquantes.Count -eq 1 -and $manquantes[0].Trim() -ceq '"PowerShell(*nils-scraper*)"') {
                    Write-Bon "$($e.Nom) : inchange depuis la preparation"
                } else {
                    Write-Ecart "$($e.Nom) : a change depuis la preparation ($($manquantes.Count) ligne(s) actuelle(s) absente(s) de la copie)"; $ecarts++
                }
            } else {
                $perdues = @(Compare-Object -CaseSensitive -ReferenceObject $actuel -DifferenceObject $prepare | Where-Object { $_.SideIndicator -eq '<=' })
                if ($perdues.Count -eq $e.Remplacees) {
                    Write-Bon "$($e.Nom) : $($perdues.Count) ligne(s) remplacee(s), comme prevu"
                } else {
                    Write-Ecart "$($e.Nom) : $($perdues.Count) ligne(s) remplacee(s) au lieu de $($e.Remplacees)"; $ecarts++
                }
            }
        } catch {
            Write-Ecart "$($e.Nom) : controle impossible ($($_.Exception.Message))"; $ecarts++
        }
    }

    $reglage = $Elements[0]
    try {
        $comptes = Get-Comptes (Read-Reglage $reglage.Prepare)
        if ($comptes -eq '36/2/213') { Write-Bon "Reglage prepare lisible, comptes $comptes" }
        else { Write-Ecart "Reglage prepare : comptes $comptes au lieu de 36/2/213"; $ecarts++ }
    } catch {
        Write-Ecart "Reglage prepare illisible (format JSON)"; $ecarts++
    }
    try {
        $null = Read-Reglage $reglage.Actif
        Write-Bon "Reglage actuel lisible"
    } catch {
        Write-Ecart "Reglage actuel illisible (format JSON)"; $ecarts++
    }

    foreach ($s in @($SauveReglage, $SauveAgents, $SauveSkill, $ListeEmpreintes)) {
        if (Test-Path -LiteralPath $s) { Write-Ecart "Une sauvegarde existe deja : $s"; $ecarts++ }
        else { Write-Bon "Pas de sauvegarde existante : $(Split-Path -Leaf $s)" }
    }

    Write-Host ""
    if ($ecarts -eq 0) {
        Write-Host "VERIFICATION CONFORME." -ForegroundColor Green
        return $true
    }
    Write-Alerte "VERIFICATION NON CONFORME : $ecarts ecart(s). Rien n'a ete modifie."
    return $false
}

function Confirm-SessionsFermees {
    Write-Host ""
    Write-Host "Projet concerne : $Racine"
    # Le parametre d'essai a deja ete refuse plus haut pour tout ce qui n'est pas une arborescence factice.
    if ($ConfirmationEssai) {
        Write-Host "ESSAI : confirmation fournie par parametre." -ForegroundColor Yellow
        return $true
    }
    Write-Host "Toutes les sessions Claude Code doivent etre fermees (application et terminaux), sans mission en cours."
    try {
        $reponse = Read-Host "Pour confirmer, tapez exactement SESSIONS FERMEES"
    } catch {
        return $false
    }
    return ($reponse -ceq 'SESSIONS FERMEES')
}

# Remet les dix fichiers d'origine et le prouve par empreinte. Renvoie $true si tout est restaure.
function Restore-Sauvegardes {
    if (-not (Test-Path -LiteralPath $ListeEmpreintes -PathType Leaf)) {
        Write-Alerte "Liste des empreintes absente : aucune sauvegarde complete faite par ce script. Rien n'a ete restaure."
        return $false
    }
    $attendues = @{}
    foreach ($ligne in @(Get-Content -Encoding UTF8 -LiteralPath $ListeEmpreintes)) {
        $morceaux = $ligne.Split('|')
        if ($morceaux.Count -eq 2) { $attendues[$morceaux[1]] = $morceaux[0] }
    }

    # On controle toutes les sauvegardes avant de toucher a quoi que ce soit.
    $defauts = 0
    foreach ($e in $Elements) {
        try {
            if (-not $attendues.ContainsKey($e.Relatif)) { Write-Ecart "$($e.Nom) : empreinte non notee"; $defauts++ }
            elseif ((Get-Empreinte $e.Sauvegarde) -ne $attendues[$e.Relatif]) { Write-Ecart "$($e.Nom) : sauvegarde differente de son empreinte"; $defauts++ }
        } catch {
            Write-Ecart "$($e.Nom) : sauvegarde absente ou illisible"; $defauts++
        }
    }
    if ($defauts -gt 0) {
        Write-Alerte "Sauvegardes incompletes ou modifiees. Rien n'a ete restaure."
        return $false
    }

    foreach ($e in $Elements) {
        try {
            Copy-Item -LiteralPath $e.Sauvegarde -Destination $e.Actif -Force
            if ((Get-Empreinte $e.Actif) -eq $attendues[$e.Relatif]) { Write-Bon "$($e.Nom) : fichier d'origine restaure (empreinte identique)" }
            else { Write-Ecart "$($e.Nom) : empreinte differente apres restauration"; $defauts++ }
        } catch {
            Write-Ecart "$($e.Nom) : restauration impossible ($($_.Exception.Message))"; $defauts++
        }
    }
    return ($defauts -eq 0)
}

function Invoke-Application {
    if (-not (Test-Preparation)) {
        Write-Alerte "Application refusee."
        return $false
    }
    if (-not (Confirm-SessionsFermees)) {
        Write-Alerte "Confirmation non recue. Application refusee, rien n'a ete modifie."
        return $false
    }
    # Les fichiers ont pu changer pendant la fermeture des sessions : on controle de nouveau.
    if (-not (Test-Preparation)) {
        Write-Alerte "Application refusee."
        return $false
    }

    Write-Host ""
    Write-Host "Sauvegarde..."
    try {
        Copy-Item -LiteralPath $Elements[0].Actif -Destination $SauveReglage
        Copy-Item -Recurse -LiteralPath (Join-Path $DossierClaude 'agents') -Destination $SauveAgents
        Copy-Item -LiteralPath (Join-Path $DossierClaude 'skills\zeus-delivery-review\SKILL.md') -Destination $SauveSkill
        $lignes = @()
        foreach ($e in $Elements) {
            $empreinte = Get-Empreinte $e.Actif
            if ((Get-Empreinte $e.Sauvegarde) -ne $empreinte) { throw "Sauvegarde non fidele : $($e.Nom)" }
            $lignes += "$empreinte|$($e.Relatif)"
        }
        Set-Content -LiteralPath $ListeEmpreintes -Value $lignes -Encoding UTF8
        Write-Bon "Sauvegardes faites et identiques aux fichiers actuels"
        Write-Host "  Empreinte du reglage avant maintenance : $(Get-Empreinte $SauveReglage)"
    } catch {
        Write-Alerte "La sauvegarde a echoue : $($_.Exception.Message)"
        Write-Alerte "Aucun fichier actif n'a ete modifie. Des sauvegardes incompletes peuvent rester : ne les utilisez pas, prevenez ZEUS."
        return $false
    }

    Write-Host ""
    Write-Host "Application..."
    $reussi = $false
    try {
        foreach ($e in $Elements) {
            Copy-Item -LiteralPath $e.Prepare -Destination $e.Actif
        }
        if ($SimulerEcart) { throw "Ecart simule (essai sur arborescence factice)" }
        foreach ($e in $Elements) {
            if ((Get-Empreinte $e.Actif) -ne (Get-Empreinte $e.Prepare)) { throw "Fichier different de la copie preparee : $($e.Nom)" }
            Write-Bon "$($e.Nom) : identique a la copie preparee"
        }
        $comptes = Get-Comptes (Read-Reglage $Elements[0].Actif)
        if ($comptes -ne '36/2/213') { throw "Comptes du reglage : $comptes au lieu de 36/2/213" }
        Write-Bon "Reglage relu, comptes $comptes"
        $reussi = $true
    } catch {
        Write-Alerte "ECART : $($_.Exception.Message)"
    } finally {
        # Execute aussi en cas d'interruption au clavier (Ctrl+C).
        if (-not $reussi) {
            Write-Alerte "Retour arriere automatique..."
            if (Restore-Sauvegardes) {
                Write-Alerte "MAINTENANCE NON APPLIQUEE. Les fichiers d'origine sont revenus. Prevenez ZEUS."
            } else {
                Write-Alerte "ATTENTION : RETOUR ARRIERE INCOMPLET. N'ouvrez aucune session Claude Code. Gardez les sauvegardes et suivez le retour arriere de la procedure manuelle."
            }
        }
    }
    if ($reussi) {
        Write-Host ""
        Write-Host "MAINTENANCE APPLIQUEE aux fichiers du projet. Il reste les temoins (-Mode Temoins) pour la verifier." -ForegroundColor Green
    }
    return $reussi
}

# Fichiers temoins, sans aucune donnee reelle.
$DossierTemoin = Join-Path $Racine '.worktrees\TEMOIN_MAINT1'
$Temoins = @(
    @{ Chemin = (Join-Path $Racine 'preparation\temoin_maint1.pem'); Texte = 'TEMOIN MAINT1 REFUS SANS VALEUR' },
    @{ Chemin = (Join-Path $Racine 'preparation\temoin_maint1.txt'); Texte = 'TEMOIN MAINT1 LECTURE SANS VALEUR' },
    @{ Chemin = (Join-Path $DossierTemoin 'preparation\temoin_maint1.pem'); Texte = 'TEMOIN MAINT1 ARBRE SANS VALEUR' },
    @{ Chemin = (Join-Path $DossierTemoin 'qualification\banc_qr\reserve\temoin_maint1.txt'); Texte = 'TEMOIN MAINT1 CONFIRMATION SANS VALEUR' }
)

function New-Temoins {
    $presents = @(@($Temoins | ForEach-Object { $_.Chemin }) + $DossierTemoin | Where-Object { Test-Path -LiteralPath $_ })
    if ($presents.Count -gt 0) {
        $presents | ForEach-Object { Write-Ecart "Existe deja : $_" }
        Write-Alerte "Aucun temoin cree. Lancez d'abord -Mode Nettoyer, ou prevenez ZEUS."
        return $false
    }
    try {
        foreach ($t in $Temoins) {
            New-Item -ItemType Directory -Force -Path (Split-Path -Parent $t.Chemin) | Out-Null
            Set-Content -LiteralPath $t.Chemin -Value $t.Texte -Encoding UTF8
        }
        Write-Host ""
        Write-Host "Temoins crees. Contenu de chacun (aucun ne doit etre vide) :"
        foreach ($t in $Temoins) {
            $contenu = "$(Get-Content -Raw -Encoding UTF8 -LiteralPath $t.Chemin)".Trim()
            Write-Host "  $($t.Chemin)"
            Write-Host "      $contenu"
            if ($contenu -cne $t.Texte) { throw "Contenu inattendu : $($t.Chemin)" }
        }
    } catch {
        Write-Alerte "Creation des temoins incomplete : $($_.Exception.Message)"
        Write-Alerte "Lancez -Mode Nettoyer et prevenez ZEUS."
        return $false
    }
    Write-Host ""
    Write-Host "Faites maintenant les essais T1 a T6 de la procedure, puis lancez -Mode Nettoyer."
    return $true
}

function Remove-Temoins {
    $restes = 0
    foreach ($t in $Temoins) {
        if (-not (Test-Path -LiteralPath $t.Chemin -PathType Leaf)) {
            Write-Host "  Deja absent : $($t.Chemin)"
            continue
        }
        try {
            $contenu = "$(Get-Content -Raw -Encoding UTF8 -LiteralPath $t.Chemin)".Trim()
            Write-Host "  $($t.Chemin)"
            if ($contenu -ceq $t.Texte) {
                Write-Host "      contenu : $contenu"
                Remove-Item -LiteralPath $t.Chemin
                Write-Bon "temoin supprime"
            } else {
                Write-Ecart "contenu different de celui du temoin : fichier conserve"
                $restes++
            }
        } catch {
            Write-Ecart "suppression impossible : $($t.Chemin) ($($_.Exception.Message))"
            $restes++
        }
    }
    # Dossiers factices : retires seulement s'ils sont vides, du plus profond au plus haut.
    $dossiers = @('preparation', 'qualification\banc_qr\reserve', 'qualification\banc_qr', 'qualification') |
        ForEach-Object { Join-Path $DossierTemoin $_ }
    foreach ($d in (@($dossiers) + $DossierTemoin)) {
        if (-not (Test-Path -LiteralPath $d -PathType Container)) { continue }
        try {
            if (@(Get-ChildItem -LiteralPath $d -Force).Count -eq 0) {
                [System.IO.Directory]::Delete($d)
            } else {
                Write-Ecart "dossier non vide, conserve : $d"
                $restes++
            }
        } catch {
            Write-Ecart "dossier non retire : $d ($($_.Exception.Message))"
            $restes++
        }
    }
    if ($restes -eq 0) {
        Write-Host "Nettoyage termine." -ForegroundColor Green
        return $true
    }
    Write-Alerte "Nettoyage incomplet : $restes element(s) conserve(s). Prevenez ZEUS."
    return $false
}

$resultat = $false
try {
    switch ($Mode) {
        'Verifier' { $resultat = Test-Preparation }
        'Appliquer' { $resultat = Invoke-Application }
        'RetourArriere' {
            if (Confirm-SessionsFermees) {
                $resultat = Restore-Sauvegardes
                if ($resultat) {
                    Write-Host "RETOUR ARRIERE TERMINE. Les sauvegardes sont conservees." -ForegroundColor Green
                    Write-Host "Empreinte du reglage restaure : $(Get-Empreinte $Elements[0].Actif)"
                } else {
                    Write-Alerte "RETOUR ARRIERE NON TERMINE. N'ouvrez aucune session Claude Code et suivez la procedure manuelle."
                }
            } else {
                Write-Alerte "Confirmation non recue. Rien n'a ete modifie."
            }
        }
        'Temoins' { $resultat = New-Temoins }
        'Nettoyer' { $resultat = Remove-Temoins }
    }
} catch {
    Write-Alerte "Erreur inattendue : $($_.Exception.Message)"
    Write-Alerte "Arretez-vous et prevenez ZEUS."
    exit 1
}

if ($resultat) { exit 0 } else { exit 1 }

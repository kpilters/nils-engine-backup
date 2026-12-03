# appels_ajouter_appelants_commun.ps1 -- fonctions de l'outil d'ecriture sur "Appels" (mission V2-ACCES, partie D ; D-160, D-162, SEC-O1 2, SEC-KRIS07 D, KRIS07-C 4).
# A charger par "dot-sourcing". PowerShell 5.1. Fichier ASCII. Aucun effet de bord a l'import : des fonctions et des constantes seulement.
# Cible unique et identifiants ajoutes fixes dans le code. Appels emis, tous sur la seule cible : GET ; PUT (ecriture ou restauration) ;
# POST d'activation, seulement pour republier la MEME definition quand le PUT a laisse la publication en arriere ou l'a retiree.
# Aucune suppression, aucune depublication, aucun autre workflow. n8n_acces n'est ni utilise pour ecrire, ni modifie.

. (Join-Path $PSScriptRoot 'appels_lire_commun.ps1')

$script:AppelsCibleEcriture = 'QsgMYbHgIoSNeYG2'
$script:AppelsAppelantAttendu = 'crSYXfMwpLb9zhEN'
$script:AppelsAjoutCandidat = 'YyaAmB39959DcXtH'
# EMPLACEMENT DE RECETTE INACTIF : a completer ICI, et nulle part ailleurs, par un commit relu par SECURITY, apres sa creation par HEPHAISTOS dans notre
# perimetre (n8n_acces creer ; puis n8n_acces lire : prefixe NILS ENGINE, tag nils-engine, inactif, preuve jointe au mandat). Tant que la valeur n'est
# pas completee, les modes ecrire sont refuses. Aucun parametre ne permet de la donner au lancement.
$script:AppelsEmplacement = 'A_COMPLETER_EMPLACEMENT'
# Identifiants connus qui ne peuvent jamais etre l'emplacement.
$script:AppelsIdsConnus = @('QsgMYbHgIoSNeYG2', 'C8GrPyxjt2ZQcyGs', 'ahNoCB9QJL9cEMRG', 'sTxAGrW9Zt5mpnQn', 'crSYXfMwpLb9zhEN', 'YyaAmB39959DcXtH', 'P1MhMlCMDulRBcu4', 'OEwRQPincYgeh6m9', '4U4zWJNCNq1GNvk3', 'fgMUFyq8iDMgbmjS', 'tldnCqO3wxXzB1Nx')
$script:AppelsModes = @('lire', 'ecrire', 'restaurer')
$script:AppelsMotifGoRef = '^GO_APPELS_[A-Za-z0-9_-]{4,40}\z'
$script:AppelsMotifSauvegarde = '^sauvegarde_[0-9]{8}T[0-9]{9}Z_GO_APPELS_[A-Za-z0-9_-]{4,40}_(ecriture|restauration)\.json\z'
$script:AppelsChampsSauvegarde = @('id', 'name', 'active', 'isArchived', 'versionId', 'activeVersionId', 'nodes', 'connections', 'settings')
$script:AppelsChampsCorps = @('name', 'nodes', 'connections', 'settings')

function Test-AppelsEmplacement {
    return (($script:AppelsEmplacement -cmatch '^[A-Za-z0-9]{16}\z') -and ($script:AppelsIdsConnus -cnotcontains $script:AppelsEmplacement))
}

function Send-AppelsEcriture {
    # SEUL point d'ecriture. Aucun parametre d'identifiant : la cible est la constante. Rend le statut HTTP (0 : transport en echec).
    param([string]$Action, [string]$Corps)
    if ($Action -ceq 'remplacer') { $methode = 'PUT'; $chemin = '/workflows/' + $script:AppelsCibleEcriture }
    elseif ($Action -ceq 'republier') { $methode = 'POST'; $chemin = '/workflows/' + $script:AppelsCibleEcriture + '/activate'; $Corps = '{}' }
    else { Stop-N8nRefus 'D1' 'appel non autorise.' }
    $req = @{ Methode = $methode; Url = ([string]$script:Ctx.Base + $chemin); Chemin = $chemin; Corps = $Corps; Entetes = @{ 'X-N8N-API-KEY' = [string]$script:Ctx.Cle; 'Accept' = 'application/json' } }
    $script:Ctx.NbRequetes++
    try { $rep = & $script:Ctx.Transport $req } catch { return 0 }
    if ($null -eq $rep -or $null -eq (Get-N8nProp $rep 'Statut')) { return 0 }
    return [int](Get-N8nProp $rep 'Statut')
}

function Test-AppelsVide {
    # pinData et staticData : absent, null, objet vide, ou texte vide.
    param($V)
    if ($null -eq $V) { return $true }
    if ($V -is [string]) { return (@('', '{}', 'null') -ccontains $V.Trim()) }
    if (Test-N8nObjet $V) { return (@(Get-N8nNoms $V).Count -eq 0) }
    return $false
}

function Get-AppelsPrealables {
    # Conditions sur l'etat lu avant une ecriture. Rend la liste des conditions non remplies (vide : ecriture possible).
    param($Wf)
    $res = New-Object System.Collections.ArrayList
    $s = Get-N8nBrut $Wf 'settings'
    if (-not (Test-N8nObjet $s)) { [void]$res.Add('REGLAGES_ILLISIBLES') }
    else {
        if ((Get-N8nChaine $s 'callerPolicy') -cne 'workflowsFromAList') { [void]$res.Add('POLITIQUE_NON_LISTE') }
        $c = Get-N8nChaine $s 'callerIds'
        if ($null -eq $c -or $c.Trim() -cne $script:AppelsAppelantAttendu) { [void]$res.Add('APPELANTS_INATTENDUS') }
    }
    $arch = Get-N8nBrut $Wf 'isArchived'
    if ($null -ne $arch -and ($arch -isnot [bool] -or $arch)) { [void]$res.Add('ARCHIVE') }
    $p = Get-AppelsPublication $Wf
    if ($p.Publie -ceq 'inconnu' -or $p.Brouillon -ceq 'inconnu') { [void]$res.Add('PUBLICATION_INCONNUE') }
    if ($p.Brouillon -ceq 'oui') { [void]$res.Add('BROUILLON_DIFFERENT_DU_PUBLIE') }
    $pin = Get-N8nBrut $Wf 'pinData'
    $stat = Get-N8nBrut $Wf 'staticData'
    if (-not (Test-AppelsVide $pin)) { [void]$res.Add('DONNEES_EPINGLEES') }
    if (-not (Test-AppelsVide $stat)) { [void]$res.Add('DONNEES_STATIQUES') }
    return , $res.ToArray()
}

function New-AppelsCorps {
    # Corps du PUT : name, nodes, connections, settings recopies A L'OCTET de la lecture. Si $Appelants est donne, seule la valeur de callerIds change.
    param([string]$Texte, [string]$Appelants)
    $m = Select-AppelsMembres (Get-AppelsMembres $Texte) $script:AppelsChampsCorps
    if (@($m).Count -ne 4) { Stop-N8nTech 'corps : champ manquant (name, nodes, connections, settings).' }
    if (-not $Appelants) { return (ConvertTo-AppelsObjetTexte $m) }
    if ($Appelants -cnotmatch '^[A-Za-z0-9]{16}(,[A-Za-z0-9]{16}){2}\z') { Stop-N8nTech 'corps : liste d appelants invalide.' }
    $neufs = New-Object System.Collections.ArrayList
    foreach ($x in $m) {
        if ($x.Nom -cne 'settings') { [void]$neufs.Add($x); continue }
        $reg = Get-AppelsMembres $x.Valeur
        $n = 0
        $sous = @(foreach ($r in $reg) { if ($r.Nom -ceq 'callerIds') { $n++; @{ Nom = $r.Nom; CleBrute = $r.CleBrute; Valeur = ('"' + $Appelants + '"') } } else { $r } })
        if ($n -ne 1) { Stop-N8nTech 'corps : callerIds introuvable.' }
        [void]$neufs.Add(@{ Nom = $x.Nom; CleBrute = $x.CleBrute; Valeur = (ConvertTo-AppelsObjetTexte $sous) })
    }
    return (ConvertTo-AppelsObjetTexte $neufs.ToArray())
}

function Compare-AppelsEtat {
    # Ecarts entre l'etat de reference (lecture avant ecriture, ou sauvegarde) et la relecture. $Appelants : valeur exacte attendue de callerIds.
    param($Ref, $Lu, [string]$Appelants)
    $e = New-Object System.Collections.ArrayList
    foreach ($d in @(@('name', 'nom'), @('nodes', 'noeuds'), @('connections', 'connexions'), @('isArchived', 'archive'))) {
        if ((Get-AppelsCanon $Ref $d[0]) -cne (Get-AppelsCanon $Lu $d[0])) { [void]$e.Add($d[1]) }
    }
    $sr = Get-N8nBrut $Ref 'settings'
    $sl = Get-N8nBrut $Lu 'settings'
    if (-not (Test-N8nObjet $sl)) { [void]$e.Add('reglages') }
    else {
        if ((ConvertTo-N8nCanon -V $sr -ExclureCles @('callerIds')) -cne (ConvertTo-N8nCanon -V $sl -ExclureCles @('callerIds'))) { [void]$e.Add('reglages') }
        if ((Get-N8nChaine $sl 'callerPolicy') -cne 'workflowsFromAList') { [void]$e.Add('callerPolicy') }
        if ((Get-N8nChaine $sl 'callerIds') -cne $Appelants) { [void]$e.Add('callerIds') }
    }
    $pin = Get-N8nBrut $Lu 'pinData'
    $stat = Get-N8nBrut $Lu 'staticData'
    if (-not (Test-AppelsVide $pin) -or -not (Test-AppelsVide $stat)) { [void]$e.Add('donnees') }
    $refActif = Get-N8nBrut $Ref 'active'
    $act = Get-N8nBrut $Lu 'active'
    $avid = [string](Get-N8nChaine $Lu 'activeVersionId')
    if ($act -isnot [bool]) { [void]$e.Add('publication_illisible') }
    elseif ($refActif) {
        $av = Get-N8nBrut $Lu 'activeVersion'
        $contenu = $true
        if ($null -ne $av) { foreach ($k in @('nodes', 'connections')) { if ((Get-AppelsCanon $av $k) -cne (Get-AppelsCanon $Ref $k)) { $contenu = $false } } }
        if (-not $contenu) { [void]$e.Add('version_publiee') }
        elseif (-not $act -or -not $avid -or $avid -cne [string](Get-N8nChaine $Lu 'versionId')) { [void]$e.Add('publication') }
    } elseif ($act -or $avid) { [void]$e.Add('publication_inattendue') }
    return , $e.ToArray()
}

function Read-AppelsRelecture {
    # Relecture de la cible ; $null si elle echoue (l'etat est alors inconnu).
    try { return (Get-AppelsWorkflow -Id $script:AppelsCibleEcriture) }
    catch { Write-N8nLigne ('relecture en echec : ' + (Get-AppelsMessage $_.Exception)); return $null }
}

function Confirm-AppelsEtat {
    # Relit et compare. Si le SEUL ecart est la publication (meme definition, publication en arriere ou retiree), republie une fois et relit,
    # sauf si $ActivationAdmise est faux (restauration sans publication reelle a retablir).
    # Rend @{ Ok ; Ecarts ; Lu ; Republie }.
    param($Ref, [string]$Appelants, [bool]$ActivationAdmise = $true)
    $lu = Read-AppelsRelecture
    if ($null -eq $lu) { return @{ Ok = $false; Ecarts = @('relecture'); Lu = $null; Republie = $false } }
    $e = Compare-AppelsEtat -Ref $Ref -Lu $lu.Wf -Appelants $Appelants
    $rep = $false
    if ($ActivationAdmise -and $e.Count -eq 1 -and $e[0] -ceq 'publication') {
        $st = Send-AppelsEcriture -Action 'republier'
        $rep = $true
        Write-N8nLigne ('republication de la meme definition : statut HTTP ' + $st + '.')
        $lu = Read-AppelsRelecture
        if ($null -eq $lu) { return @{ Ok = $false; Ecarts = @('relecture'); Lu = $null; Republie = $true } }
        $e = Compare-AppelsEtat -Ref $Ref -Lu $lu.Wf -Appelants $Appelants
        if ($st -ne 200 -and $e.Count -eq 0) { $e = @('republication_refusee') }
    }
    return @{ Ok = ($e.Count -eq 0); Ecarts = $e; Lu = $lu; Republie = $rep }
}

function Restore-AppelsEtat {
    # Un PUT de la definition de reference, puis confirmation (republication de la meme definition si necessaire). Rend le resultat de Confirm-AppelsEtat.
    param([string]$TexteRef, $Ref, [bool]$ActivationAdmise = $true)
    $corps = New-AppelsCorps -Texte $TexteRef
    $st = Send-AppelsEcriture -Action 'remplacer' -Corps $corps
    Write-N8nLigne ('restauration : PUT, statut HTTP ' + $st + '.')
    $a = Get-N8nChaine (Get-N8nBrut $Ref 'settings') 'callerIds'
    return (Confirm-AppelsEtat -Ref $Ref -Appelants $a -ActivationAdmise $ActivationAdmise)
}

function Save-AppelsEtat {
    # Sauvegarde horodatee hors depot, jamais ecrasee : champs utiles recopies a l'octet. Motif de secret : aucun fichier (rend la liste des motifs).
    param([string]$Dossier, [string]$Texte, [string]$GoRef, [string]$Genre)
    $copie = ConvertTo-AppelsObjetTexte (Select-AppelsMembres (Get-AppelsMembres $Texte) $script:AppelsChampsSauvegarde)
    $trouves = Find-AppelsSecrets -Texte $copie
    if ($trouves.Count -gt 0) { return @{ Motifs = $trouves; Texte = $copie; Chemin = $null; Sha = $null } }
    if (-not (Test-Path -LiteralPath $Dossier)) { [void](New-Item -ItemType Directory -Force -Path $Dossier) }
    $f = Join-Path $Dossier ('sauvegarde_' + (Get-AppelsHorodatage) + '_' + $GoRef + '_' + $Genre + '.json')
    $sha = Write-AppelsFichierNeuf -Chemin $f -Texte $copie
    return @{ Motifs = @(); Texte = $copie; Chemin = $f; Sha = $sha }
}

function Use-AppelsGoRef {
    # Usage unique : la reference est consommee par la creation d'un fichier marqueur, avant le premier PUT.
    param([string]$Dossier, [string]$GoRef)
    $d = Join-Path $Dossier 'go'
    if (-not (Test-Path -LiteralPath $d)) { [void](New-Item -ItemType Directory -Force -Path $d) }
    try { $fs = New-Object System.IO.FileStream((Join-Path $d ($GoRef + '.consomme')), [System.IO.FileMode]::CreateNew) }
    catch { Stop-N8nRefus 'D3' 'reference -GoRef deja consommee (usage unique) ; aucune ecriture.' }
    $fs.Dispose()
}

function Test-AppelsGoRefLibre {
    param([string]$Dossier, [string]$GoRef)
    if ($GoRef -cnotmatch $script:AppelsMotifGoRef) { Stop-N8nRefus 'D3' '-GoRef obligatoire, de la forme GO_APPELS_..., pour ecrire ou restaurer.' }
    if (Test-Path -LiteralPath (Join-Path (Join-Path $Dossier 'go') ($GoRef + '.consomme'))) { Stop-N8nRefus 'D3' 'reference -GoRef deja consommee (usage unique) ; aucune ecriture.' }
}

function Get-AppelsTracesSauvegarde {
    # Lignes que "ecrire" a consignees au journal de l'outil au moment de produire CETTE sauvegarde : meme nom de fichier, meme empreinte.
    # Journal absent ou ligne illisible : aucune trace. Rend, pour chacune de ces lignes, la valeur de $Champ (par defaut l'etat d'avant ecriture).
    param([string]$Dossier, [string]$Nom, [string]$Sha, [string]$Champ = 'etat_avant')
    $res = New-Object System.Collections.ArrayList
    $f = Join-Path $Dossier $script:AppelsNomJournal
    if (Test-Path -LiteralPath $f -PathType Leaf) {
        foreach ($ligne in [System.IO.File]::ReadAllLines($f, $script:Utf8)) {
            try { $o = ConvertFrom-Json -InputObject $ligne } catch { continue }
            if ((Get-N8nChaine $o 'outil') -ceq 'appels_ajouter_appelants' -and (Get-N8nChaine $o 'mode') -ceq 'ecrire' -and (Get-N8nChaine $o 'resultat') -ceq 'avant_ecriture' -and
                (Get-N8nChaine $o 'sauvegarde') -ceq $Nom -and (Get-N8nChaine $o 'sauvegarde_sha256') -ceq $Sha) { [void]$res.Add([string](Get-N8nChaine $o $Champ)) }
        }
    }
    return , $res.ToArray()
}

function Complete-AppelsRestauration {
    # Conclusion d'une restauration : code attendu si confirmee, code 4 sinon (arret, Kris prevenu avec l'emplacement de la sauvegarde).
    param($Resultat, [int]$CodeConfirme, [string]$Sauvegarde)
    if ($Resultat.Ok) {
        Write-N8nLigne 'RESTAURATION CONFIRMEE : definition, reglages et publication de reference relus. Arret.'
        return $CodeConfirme
    }
    Write-N8nLigne ('RESTAURATION NON CONFIRMEE : ecarts=' + (@($Resultat.Ecarts) -join ',') + '. Arret : ne rien relancer ; prevenir ZEUS et Kris. Sauvegarde : ' + $Sauvegarde)
    return 4
}

function Invoke-AppelsEcrire {
    param($Dossiers, [string]$GoRef, [string]$EtatAttendu, $Suivi)
    if (-not (Test-AppelsEmplacement)) { Stop-N8nRefus 'D2' 'emplacement de recette non fixe dans le code ; aucune ecriture.' }
    Test-AppelsGoRefLibre -Dossier $Dossiers.Journal -GoRef $GoRef
    if ($EtatAttendu -cnotmatch '^[0-9a-f]{64}\z') { Stop-N8nRefus 'D4' '-EtatAttendu obligatoire : empreinte de l etat relu par SECURITY.' }
    $avant = Get-AppelsWorkflow -Id $script:AppelsCibleEcriture
    Write-N8nLigne ('avant : ' + (Format-AppelsEtat $script:AppelsCibleEcriture $avant.Wf))
    $Suivi.EtatAvant = Get-AppelsEmpreinteEtat $avant.Wf
    if ($Suivi.EtatAvant -cne $EtatAttendu) { Stop-N8nRefus 'D5' 'l etat de la cible differe de l etat attendu ; aucune ecriture.' }
    $pre = Get-AppelsPrealables $avant.Wf
    if ($pre.Count -gt 0) { Stop-N8nRefus 'D6' ('conditions non remplies : ' + ($pre -join ',') + ' ; aucune ecriture.') }
    $appelants = @($script:AppelsAppelantAttendu, $script:AppelsAjoutCandidat, $script:AppelsEmplacement) -join ','
    $corps = New-AppelsCorps -Texte $avant.Texte -Appelants $appelants
    $c = ConvertFrom-Json -InputObject $corps
    foreach ($k in @('name', 'nodes', 'connections')) { if ((Get-AppelsCanon $c $k) -cne (Get-AppelsCanon $avant.Wf $k)) { Stop-N8nTech 'corps different de la lecture.' } }
    $sc = Get-N8nBrut $c 'settings'
    $sa = Get-N8nBrut $avant.Wf 'settings'
    if ((ConvertTo-N8nCanon -V $sc -ExclureCles @('callerIds')) -cne (ConvertTo-N8nCanon -V $sa -ExclureCles @('callerIds'))) { Stop-N8nTech 'reglages du corps differents de la lecture.' }
    if ((Get-N8nChaine $sc 'callerIds') -cne $appelants -or (Get-N8nChaine $sc 'callerPolicy') -cne 'workflowsFromAList') { Stop-N8nTech 'liste d appelants du corps inattendue.' }

    $sv = Save-AppelsEtat -Dossier (Join-Path $Dossiers.Sortie 'sauvegardes') -Texte $avant.Texte -GoRef $GoRef -Genre 'ecriture'
    if ($sv.Motifs.Count -gt 0) {
        foreach ($t in $sv.Motifs) { Write-N8nLigne ('  motif | noeud : ' + $t) }
        Stop-N8nRefus 'D7' 'motif de secret dans la definition : aucune sauvegarde, aucune ecriture.'
    }
    $Suivi.Sauvegarde = $sv.Chemin
    Write-N8nLigne ('sauvegarde=' + $sv.Chemin)
    Write-N8nLigne ('sauvegarde_sha256=' + $sv.Sha)
    # Le journal doit etre inscriptible avant d'ecrire : une erreur ici arrete avant le PUT.
    Write-AppelsJournal -Dossier $Dossiers.Journal -Champs ([ordered]@{ outil = 'appels_ajouter_appelants'; mode = 'ecrire'; go_ref = $GoRef; resultat = 'avant_ecriture'; etat_avant = $Suivi.EtatAvant; publie_avant = (Get-AppelsPublication $avant.Wf).Publie; sauvegarde = (Split-Path -Leaf $sv.Chemin); sauvegarde_sha256 = $sv.Sha; corps_sha256 = (Get-N8nSha256 -Texte $corps) })
    Use-AppelsGoRef -Dossier $Dossiers.Journal -GoRef $GoRef

    # A partir d'ici, toute anomalie conduit a la restauration.
    try {
        $st = Send-AppelsEcriture -Action 'remplacer' -Corps $corps
        Write-N8nLigne ('ecriture : PUT, statut HTTP ' + $st + '.')
        if ($st -eq 200) {
            $r = Confirm-AppelsEtat -Ref $avant.Wf -Appelants $appelants
            if ($r.Ok) {
                Write-N8nLigne ('apres : ' + (Format-AppelsEtat $script:AppelsCibleEcriture $r.Lu.Wf))
                $Suivi.EtatApres = Get-AppelsEmpreinteEtat $r.Lu.Wf
                Write-N8nLigne ('ECRITURE CONFIRMEE : seule la liste d appelants a change. republication=' + $(if ($r.Republie) { 'oui' } else { 'non' }) + '.')
                return 0
            }
            Write-N8nLigne ('ECART apres ecriture : ' + (@($r.Ecarts) -join ',') + '.')
        } else {
            # PUT refuse ou sans reponse : si rien n'a change, arret sans second PUT.
            $lu = Read-AppelsRelecture
            if ($null -ne $lu -and (Get-AppelsEmpreinteEtat $lu.Wf) -ceq $Suivi.EtatAvant) {
                Write-N8nLigne 'ARRET : ecriture refusee ou sans reponse ; etat relu inchange ; aucune restauration. -GoRef consommee.'
                return 1
            }
            Write-N8nLigne 'ECART : ecriture refusee ou sans reponse, etat modifie ou inconnu.'
        }
    } catch {
        Write-N8nLigne ('ECART : ' + (Get-AppelsMessage $_.Exception))
    }
    try { $res = Restore-AppelsEtat -TexteRef $sv.Texte -Ref (ConvertFrom-Json -InputObject $sv.Texte) }
    catch { $res = @{ Ok = $false; Ecarts = @('restauration_interrompue') } ; Write-N8nLigne ('restauration en echec : ' + (Get-AppelsMessage $_.Exception)) }
    return (Complete-AppelsRestauration -Resultat $res -CodeConfirme 3 -Sauvegarde $sv.Chemin)
}

function Invoke-AppelsRestaurer {
    param($Dossiers, [string]$GoRef, [string]$EtatAttendu, [string]$Sauvegarde, [string]$EmpreinteSauvegarde, $Suivi)
    Test-AppelsGoRefLibre -Dossier $Dossiers.Journal -GoRef $GoRef
    if ($EtatAttendu -cnotmatch '^[0-9a-f]{64}\z') { Stop-N8nRefus 'D4' '-EtatAttendu obligatoire : empreinte de l etat actuel (mode lire).' }
    # La sauvegarde est designee par son seul nom, dans le dossier constant, avec son empreinte.
    if ($Sauvegarde -cnotmatch $script:AppelsMotifSauvegarde -or $EmpreinteSauvegarde -cnotmatch '^[0-9a-f]{64}\z') { Stop-N8nRefus 'D8' '-Sauvegarde (nom de fichier seul) et -EmpreinteSauvegarde obligatoires.' }
    $f = Join-Path (Join-Path $Dossiers.Sortie 'sauvegardes') $Sauvegarde
    if (-not (Test-Path -LiteralPath $f -PathType Leaf)) { Stop-N8nRefus 'D8' 'sauvegarde introuvable.' }
    $octets = [System.IO.File]::ReadAllBytes($f)
    if ((Get-AppelsShaOctets $octets) -cne $EmpreinteSauvegarde) { Stop-N8nRefus 'D8' 'empreinte de la sauvegarde differente.' }
    $texte = $script:Utf8.GetString($octets)
    try { $ref = ConvertFrom-Json -InputObject $texte } catch { Stop-N8nRefus 'D8' 'sauvegarde illisible.' }
    $s = Get-N8nBrut $ref 'settings'
    if ((Get-N8nChaine $ref 'id') -cne $script:AppelsCibleEcriture -or (Get-N8nChaine $s 'callerPolicy') -cne 'workflowsFromAList' -or ([string](Get-N8nChaine $s 'callerIds')).Trim() -cne $script:AppelsAppelantAttendu -or (Get-N8nBrut $ref 'active') -isnot [bool]) {
        Stop-N8nRefus 'D9' 'la sauvegarde n est pas un etat d origine de la cible (identifiant, politique, appelant unique).'
    }
    # Authenticite : seule une sauvegarde consignee par "ecrire" au journal de l'outil (nom, empreinte, etat d'avant ecriture) est admise.
    $traces = Get-AppelsTracesSauvegarde -Dossier $Dossiers.Journal -Nom $Sauvegarde -Sha $EmpreinteSauvegarde
    if ($traces.Count -eq 0) { Stop-N8nRefus 'D10' 'sauvegarde non consignee par une ecriture au journal de l outil ; aucune ecriture.' }
    $hors = @(Get-N8nNoms $ref | Where-Object { $script:AppelsChampsSauvegarde -cnotcontains $_ })
    if ($hors.Count -gt 0 -or $traces -cnotcontains (Get-AppelsEmpreinteEtat $ref)) { Stop-N8nRefus 'D11' 'la sauvegarde ne correspond pas a l etat d avant ecriture consigne ; aucune ecriture.' }
    $avant = Get-AppelsWorkflow -Id $script:AppelsCibleEcriture
    Write-N8nLigne ('avant : ' + (Format-AppelsEtat $script:AppelsCibleEcriture $avant.Wf))
    $Suivi.EtatAvant = Get-AppelsEmpreinteEtat $avant.Wf
    if ($Suivi.EtatAvant -cne $EtatAttendu) { Stop-N8nRefus 'D5' 'l etat de la cible differe de l etat attendu ; aucune ecriture.' }
    $origine = Get-N8nChaine $s 'callerIds'
    $e = Compare-AppelsEtat -Ref $ref -Lu $avant.Wf -Appelants $origine
    if ($e.Count -eq 0) { Write-N8nLigne 'RIEN A RESTAURER : l etat actuel correspond a la sauvegarde ; aucune ecriture, -GoRef non consommee.'; return 0 }
    Write-N8nLigne ('ecarts avec la sauvegarde : ' + ($e -join ',') + '.')
    # Restaurer ne revient que sur la liste d'appelants et la publication : nom, noeuds, connexions et autres reglages lus en direct doivent etre ceux de la sauvegarde.
    $autres = @($e | Where-Object { @('callerIds', 'publication') -cnotcontains $_ })
    if ($autres.Count -gt 0) { Stop-N8nRefus 'D12' ('l etat lu differe de la sauvegarde au-dela de la liste d appelants et de la publication : ' + ($autres -join ',') + ' ; aucune ecriture.') }
    # Activation en restauration : jamais sur une cible lue inactive et sans version active ; sinon seulement pour retablir une publication que
    # "ecrire" a consignee au journal au moment de l'ecriture (publie_avant). La sauvegarde seule ne suffit pas.
    $consignees = Get-AppelsTracesSauvegarde -Dossier $Dossiers.Journal -Nom $Sauvegarde -Sha $EmpreinteSauvegarde -Champ 'publie_avant'
    $activation = (@($consignees | Where-Object { $_ -cne 'oui' }).Count -eq 0) -and ((Get-AppelsPublication $avant.Wf).Publie -cne 'non')
    if (-not $activation -and $e -ccontains 'publication') { Stop-N8nRefus 'D13' 'retablir la publication demanderait une activation non admise (cible lue inactive sans version active, ou publication non consignee a l ecriture) ; aucune ecriture.' }
    $sv = Save-AppelsEtat -Dossier (Join-Path $Dossiers.Sortie 'sauvegardes') -Texte $avant.Texte -GoRef $GoRef -Genre 'restauration'
    if ($sv.Chemin) { Write-N8nLigne ('sauvegarde_etat_remplace=' + $sv.Chemin) } else { Write-N8nLigne 'etat remplace non sauvegarde : motif de secret.' }
    Write-AppelsJournal -Dossier $Dossiers.Journal -Champs ([ordered]@{ outil = 'appels_ajouter_appelants'; mode = 'restaurer'; go_ref = $GoRef; resultat = 'avant_ecriture'; etat_avant = $Suivi.EtatAvant; sauvegarde_sha256 = $EmpreinteSauvegarde })
    Use-AppelsGoRef -Dossier $Dossiers.Journal -GoRef $GoRef
    $Suivi.Sauvegarde = $f
    try { $res = Restore-AppelsEtat -TexteRef $texte -Ref $ref -ActivationAdmise $activation }
    catch { $res = @{ Ok = $false; Ecarts = @('restauration_interrompue') } ; Write-N8nLigne ('restauration en echec : ' + (Get-AppelsMessage $_.Exception)) }
    if ($res.Ok) { $Suivi.EtatApres = Get-AppelsEmpreinteEtat $res.Lu.Wf; Write-N8nLigne ('apres : ' + (Format-AppelsEtat $script:AppelsCibleEcriture $res.Lu.Wf)) }
    return (Complete-AppelsRestauration -Resultat $res -CodeConfirme 0 -Sauvegarde $f)
}

function Invoke-AppelsAjouter {
    # Rend @{ Code ; Texte ; Requetes }. Codes : 0 succes ; 1 echec technique sans changement ; 2 refus avant toute ecriture ;
    # 3 ecart apres ecriture, restauration confirmee ; 4 etat NON confirme (arret, ZEUS et Kris).
    # -ModeTest, -RacineTest, -SortieTest, -Transport : tests hors ligne ; ils n'existent pas dans appels_ajouter_appelants.ps1.
    param(
        [string]$Mode = 'lire', [string]$GoRef, [string]$EtatAttendu, [string]$Sauvegarde, [string]$EmpreinteSauvegarde,
        [switch]$ModeTest, [string]$RacineTest, [string]$SortieTest, [scriptblock]$Transport
    )
    $ErrorActionPreference = 'Stop'
    New-AppelsContexte
    $code = 0
    $verrou = $null
    $d = $null
    $suivi = @{ EtatAvant = $null; EtatApres = $null; Sauvegarde = $null }
    $codeRefus = $null
    try {
        $d = Resolve-AppelsDossiers -SortieTest $SortieTest -ModeTest:$ModeTest
        if ($script:AppelsModes -cnotcontains $Mode) { Stop-N8nRefus 'D1' '-Mode lire, ecrire ou restaurer.' }
        if ($Mode -ceq 'lire' -and ($GoRef -or $EtatAttendu -or $Sauvegarde -or $EmpreinteSauvegarde)) { Stop-N8nRefus 'D1' 'le mode lire n accepte aucun autre parametre.' }
        if ($Mode -ceq 'ecrire' -and ($Sauvegarde -or $EmpreinteSauvegarde)) { Stop-N8nRefus 'D1' '-Sauvegarde ne sert qu a restaurer.' }
        $verrou = Lock-N8nAcces -Dossier $d.Journal
        Connect-Appels -RacineTest $RacineTest -ModeTest:$ModeTest -Transport $Transport
        if ($Mode -ceq 'lire') {
            $r = Get-AppelsWorkflow -Id $script:AppelsCibleEcriture
            Write-N8nLigne (Format-AppelsEtat $script:AppelsCibleEcriture $r.Wf)
            $suivi.EtatAvant = Get-AppelsEmpreinteEtat $r.Wf
            $pre = Get-AppelsPrealables $r.Wf
            Write-N8nLigne ('conditions_non_remplies=' + $(if ($pre.Count) { $pre -join ',' } else { 'aucune' }))
            Write-N8nLigne ('emplacement=' + $(if (Test-AppelsEmplacement) { $script:AppelsEmplacement } else { 'non fixe' }))
        } elseif ($Mode -ceq 'ecrire') {
            $code = Invoke-AppelsEcrire -Dossiers $d -GoRef $GoRef -EtatAttendu $EtatAttendu -Suivi $suivi
        } else {
            $code = Invoke-AppelsRestaurer -Dossiers $d -GoRef $GoRef -EtatAttendu $EtatAttendu -Sauvegarde $Sauvegarde -EmpreinteSauvegarde $EmpreinteSauvegarde -Suivi $suivi
        }
    } catch {
        $ex = $_.Exception
        if ($ex.Data['n8n_type'] -eq 'refus') { $code = 2; $codeRefus = [string]$ex.Data['n8n_code']; Write-N8nLigne ('REFUS ' + $codeRefus + ' : ' + (Get-AppelsMessage $ex)) }
        else { $code = 1; Write-N8nLigne ('ERREUR : ' + (Get-AppelsMessage $ex)) }
    } finally {
        if ($null -ne $d -and $null -ne $verrou) {
            try { Write-AppelsJournal -Dossier $d.Journal -Champs ([ordered]@{ outil = 'appels_ajouter_appelants'; mode = $(if ($script:AppelsModes -ccontains $Mode) { $Mode } else { '?' }); go_ref = $(if ($GoRef -cmatch $script:AppelsMotifGoRef) { $GoRef } else { $null }); resultat = ('code_' + $code); refus = $codeRefus; etat_avant = $suivi.EtatAvant; etat_apres = $suivi.EtatApres }) }
            catch { Write-N8nLigne 'ERREUR : journal non ecrit.'; if ($code -eq 0) { $code = 1 } }
        }
        Unlock-N8nAcces -Verrou $verrou
    }
    $sortie = @{ Code = $code; Texte = ($script:Ctx.Sortie -join "`n"); Requetes = $script:Ctx.NbRequetes }
    $script:Ctx = $null
    return $sortie
}

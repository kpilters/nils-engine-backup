# c8_noeuds_commun.ps1 -- ecriture du seul jsCode de deux noeuds du seul workflow C8GrPyxjt2ZQcyGs (mission GR-D4 ; GO GR-A, D-230, D-275).
# A charger par "dot-sourcing". PowerShell 5.1. Fichier ASCII. Aucun effet de bord a l'import : des fonctions et des constantes seulement.
# Appels emis, tous sur la seule cible : GET ; PUT (ecrire ou restaurer). Aucune activation, aucune depublication, aucune suppression,
# aucun second PUT automatique : au moindre ecart apres ecriture, arret.
# appels_lire_commun.ps1 et n8n_acces_commun.ps1 sont charges, jamais modifies.

. (Join-Path $PSScriptRoot 'appels_lire_commun.ps1')

$script:C8nCible = 'C8GrPyxjt2ZQcyGs'
# Les deux seuls noeuds, designes par identifiant ET nom (identifiants releves dans la copie de lecture revue par SECURITY).
# Avant : code attendu sur l'instance. Apres : code livre (GR-D1, qualifie par QUALYS), lu dans le depot.
$script:C8nNoeuds = @(
    @{ Repere = 'CC-1'; Id = '7f952eff-c0c8-4c5b-b9ea-c33484e426c9'; Nom = "Lire l'appel (CC-1)"; Fichier = 'lire_appel_cc1.js'
        Avant = 'dfd8259d85b87d72f7b66bf64e383fb27b08a0254809cc61b0964d4141e48448'
        Apres = '275ad9e281fc133163681bb82bd119878a8761ad726b1ff6c64ed9b69d5a6676' }
    @{ Repere = 'CC-2'; Id = 'db6be3d8-9e66-4fd0-b507-028f59ce30f8'; Nom = 'Sortie (CC-2)'; Fichier = 'sortie_cc2.js'
        Avant = '048ee8c494dbbcc69b09e5c19e87b4a0f281b1056da6f147d6e8db2696c257be'
        Apres = '6444a4b24934364477a70a3b4feb1fc01937896b5597c2d4e15e7d2048f75314' }
)
$script:C8nType = 'n8n-nodes-base.code'
$script:C8nDossierSources = Join-Path $script:DepotRacine 'preparation\GRAPHRAG\C8\noeuds'
$script:C8nModes = @('simuler', 'ecrire', 'restaurer')
$script:C8nMotifGoRef = '^GO_C8N_[A-Za-z0-9_-]{4,40}\z'
$script:C8nMotifSauvegarde = '^c8_noeuds_[0-9]{8}T[0-9]{9}Z_GO_C8N_[A-Za-z0-9_-]{4,40}_(ecriture|restauration)\.json\z'
$script:C8nChampsSauvegarde = @('id', 'name', 'active', 'isArchived', 'versionId', 'activeVersionId', 'nodes', 'connections', 'settings')

function Send-C8nEcriture {
    # SEUL point d'ecriture. Aucun parametre de cible ni de methode. Rend le statut HTTP (0 : transport en echec).
    param([string]$Corps)
    $chemin = '/workflows/' + $script:C8nCible
    $req = @{ Methode = 'PUT'; Url = ([string]$script:Ctx.Base + $chemin); Chemin = $chemin; Corps = $Corps; Entetes = @{ 'X-N8N-API-KEY' = [string]$script:Ctx.Cle; 'Accept' = 'application/json' } }
    $script:Ctx.NbRequetes++
    try { $rep = & $script:Ctx.Transport $req } catch { return 0 }
    if ($null -eq $rep -or $null -eq (Get-N8nProp $rep 'Statut')) { return 0 }
    return [int](Get-N8nProp $rep 'Statut')
}

function Read-C8nSources {
    # Les deux codes livres, a l'octet, chacun a son empreinte fixee. Rend une table nom de noeud -> code.
    $res = @{}
    $strict = New-Object System.Text.UTF8Encoding($false, $true)
    foreach ($d in $script:C8nNoeuds) {
        $f = Join-Path $script:C8nDossierSources $d.Fichier
        if (-not (Test-Path -LiteralPath $f -PathType Leaf)) { Stop-N8nRefus 'C4' ('code livre introuvable : ' + $d.Repere + ' ; aucune requete.') }
        $octets = [System.IO.File]::ReadAllBytes($f)
        if ((Get-AppelsShaOctets $octets) -cne $d.Apres) { Stop-N8nRefus 'C4' ('code livre different de l empreinte fixee : ' + $d.Repere + ' ; aucune requete.') }
        $code = $strict.GetString($octets)
        if ((Get-N8nSha256 -Texte $code) -cne $d.Apres) { Stop-N8nRefus 'C4' ('code livre non restituable a l octet : ' + $d.Repere + ' ; aucune requete.') }
        $res[$d.Nom] = $code
    }
    return $res
}

function Get-C8nForme {
    # Forme des deux noeuds. Rend @{ Defauts ; Codes (nom -> code lu) ; Empreintes (repere -> sha256 du code lu) }.
    param($Wf)
    $defauts = New-Object System.Collections.ArrayList
    $codes = @{}
    $empreintes = @{}
    $noeuds = Get-N8nBrut $Wf 'nodes'
    if (-not (Test-N8nType $noeuds 'tableau')) { [void]$defauts.Add('NOEUDS_ILLISIBLES'); $noeuds = @() }
    foreach ($n in $noeuds) { Assert-N8nCasseNoeud -N $n -Code 'TECH' }
    foreach ($d in $script:C8nNoeuds) {
        $m = @($noeuds | Where-Object { [string]::Equals([string](Get-N8nChaine $_ 'name'), $d.Nom, [System.StringComparison]::OrdinalIgnoreCase) })
        if ($m.Count -ne 1 -or (Get-N8nChaine $m[0] 'name') -cne $d.Nom) { [void]$defauts.Add('NOEUD_ABSENT_OU_MULTIPLE_' + $d.Repere); continue }
        # Identifiant constant, porte par ce noeud et par lui seul. Le code lu reste releve : le defaut suffit a tout refuser.
        if ((Get-N8nChaine $m[0] 'id') -cne $d.Id) { [void]$defauts.Add('IDENTIFIANT_INATTENDU_' + $d.Repere) }
        if (@($noeuds | Where-Object { [string]::Equals([string](Get-N8nChaine $_ 'id'), $d.Id, [System.StringComparison]::OrdinalIgnoreCase) }).Count -gt 1) { [void]$defauts.Add('IDENTIFIANT_MULTIPLE_' + $d.Repere) }
        if ((Get-N8nChaine $m[0] 'type') -cne $script:C8nType) { [void]$defauts.Add('TYPE_INATTENDU_' + $d.Repere); continue }
        $p = Get-N8nBrut $m[0] 'parameters'
        if (-not (Test-N8nObjet $p)) { [void]$defauts.Add('PARAMETRES_ILLISIBLES_' + $d.Repere); continue }
        if ((Test-N8nProp $p 'language') -and (Get-N8nChaine $p 'language') -cne 'javaScript') { [void]$defauts.Add('LANGAGE_INATTENDU_' + $d.Repere); continue }
        $code = Get-N8nChaine $p 'jsCode'
        if ($null -eq $code) { [void]$defauts.Add('CODE_ABSENT_' + $d.Repere); continue }
        $codes[$d.Nom] = $code
        $empreintes[$d.Repere] = Get-N8nSha256 -Texte $code
    }
    return @{ Defauts = $defauts.ToArray(); Codes = $codes; Empreintes = $empreintes }
}

function Get-C8nEtatDefauts {
    # Conditions d'etat exigees avant toute ecriture : inactif, non publie, non archive, sans donnees epinglees ni statiques.
    # Les defauts sont rendus un a un : a lire avec @(...).
    param($Wf)
    $res = New-Object System.Collections.ArrayList
    if (-not (Test-N8nObjet (Get-N8nBrut $Wf 'settings'))) { [void]$res.Add('REGLAGES_ILLISIBLES') }
    $p = Get-AppelsPublication $Wf
    if ($p.Publie -cne 'non') { [void]$res.Add($(if ($p.Publie -ceq 'oui') { 'ACTIF_OU_PUBLIE' } else { 'PUBLICATION_INCONNUE' })) }
    if ($null -ne (Get-N8nBrut $Wf 'activeVersion')) { [void]$res.Add('VERSION_PUBLIEE_PRESENTE') }
    $arch = Get-N8nBrut $Wf 'isArchived'
    if ($null -ne $arch -and ($arch -isnot [bool] -or $arch)) { [void]$res.Add('ARCHIVE') }
    if (-not (Test-C8nVide (Get-N8nBrut $Wf 'pinData'))) { [void]$res.Add('DONNEES_EPINGLEES') }
    if (-not (Test-C8nVide (Get-N8nBrut $Wf 'staticData'))) { [void]$res.Add('DONNEES_STATIQUES') }
    return $res.ToArray()
}

function Test-C8nVide {
    # pinData et staticData : absent, null, objet vide, ou texte vide.
    param($V)
    if ($null -eq $V) { return $true }
    if ($V -is [string]) { return (@('', '{}', 'null') -ccontains $V.Trim()) }
    if (Test-N8nObjet $V) { return (@(Get-N8nNoms $V).Count -eq 0) }
    return $false
}

function Get-C8nAvantDefauts {
    param($Forme)
    return @($script:C8nNoeuds | Where-Object { $Forme.Empreintes.ContainsKey($_.Repere) -and $Forme.Empreintes[$_.Repere] -cne $_.Avant } | ForEach-Object { 'CODE_AVANT_DIFFERENT_' + $_.Repere })
}

function Get-C8nApresDefauts {
    # Exige pour restaurer : chacun des deux codes en ligne a l'empreinte livree. Un code illisible est un defaut.
    param($Forme)
    return @($script:C8nNoeuds | Where-Object { -not $Forme.Empreintes.ContainsKey($_.Repere) -or $Forme.Empreintes[$_.Repere] -cne $_.Apres } | ForEach-Object { 'CODE_APRES_DIFFERENT_' + $_.Repere })
}

function Split-C8nTableau {
    # Textes bruts des elements d'un tableau JSON.
    param([string]$Texte)
    $liste = New-Object System.Collections.ArrayList
    $i = Skip-AppelsEspaces $Texte 0
    if ($i -ge $Texte.Length -or $Texte[$i] -ne '[') { Stop-N8nTech 'texte JSON : tableau attendu.' }
    $i = Skip-AppelsEspaces $Texte ($i + 1)
    if ($i -lt $Texte.Length -and $Texte[$i] -ne ']') {
        while ($true) {
            $k = Get-AppelsFinValeur $Texte $i
            [void]$liste.Add($Texte.Substring($i, $k - $i))
            $i = Skip-AppelsEspaces $Texte $k
            if ($i -lt $Texte.Length -and $Texte[$i] -eq ',') { $i = Skip-AppelsEspaces $Texte ($i + 1); continue }
            break
        }
    }
    if ($i -ge $Texte.Length -or $Texte[$i] -ne ']') { Stop-N8nTech 'texte JSON : tableau non referme.' }
    if ((Skip-AppelsEspaces $Texte ($i + 1)) -ne $Texte.Length) { Stop-N8nTech 'texte JSON : texte apres le tableau.' }
    return , $liste.ToArray()
}

function Set-C8nMembre {
    # Objet JSON brut dont la seule valeur du membre $Nom (exactement un) est remplacee ; les autres valeurs sont recopiees a l'octet.
    param([string]$Objet, [string]$Nom, [string]$Valeur)
    $n = 0
    $neufs = @(foreach ($m in (Get-AppelsMembres $Objet)) { if ($m.Nom -ceq $Nom) { $n++; @{ Nom = $m.Nom; CleBrute = $m.CleBrute; Valeur = $Valeur } } else { $m } })
    if ($n -ne 1) { Stop-N8nTech 'corps : membre a remplacer introuvable.' }
    return (ConvertTo-AppelsObjetTexte $neufs)
}

function Get-C8nMembre {
    param([string]$Objet, [string]$Nom)
    $m = @((Get-AppelsMembres $Objet) | Where-Object { $_.Nom -ceq $Nom })
    if ($m.Count -ne 1) { Stop-N8nTech 'corps : membre introuvable.' }
    return [string]$m[0].Valeur
}

function New-C8nCorps {
    # Corps du PUT : name, nodes, connections, settings recopies A L'OCTET de la lecture ; seules les valeurs jsCode des deux noeuds changent.
    # Le corps est reverifie avant d'etre rendu : en remettant les deux codes lus, il doit redonner la definition lue.
    param([string]$Texte, $Wf, $Codes)
    $m = Select-AppelsMembres (Get-AppelsMembres $Texte) @('name', 'nodes', 'connections', 'settings')
    if (@($m).Count -ne 4) { Stop-N8nTech 'corps : champ manquant (name, nodes, connections, settings).' }
    $noms = @($script:C8nNoeuds | ForEach-Object { $_.Nom })
    $lus = Get-N8nBrut $Wf 'nodes'
    $faits = 0
    $membres = @(foreach ($x in $m) {
        if ($x.Nom -cne 'nodes') { $x; continue }
        $textes = Split-C8nTableau $x.Valeur
        if ($textes.Count -ne $lus.Count) { Stop-N8nTech 'corps : nombre de noeuds incoherent.' }
        $sortie = for ($i = 0; $i -lt $textes.Count; $i++) {
            $nom = Get-N8nChaine $lus[$i] 'name'
            if ($noms -cnotcontains $nom) { $textes[$i]; continue }
            $params = Set-C8nMembre (Get-C8nMembre $textes[$i] 'parameters') 'jsCode' (ConvertTo-Json -InputObject ([string]$Codes[$nom]) -Compress)
            $faits++
            Set-C8nMembre $textes[$i] 'parameters' $params
        }
        @{ Nom = $x.Nom; CleBrute = $x.CleBrute; Valeur = ('[' + (@($sortie) -join ',') + ']') }
    })
    if ($faits -ne $script:C8nNoeuds.Count) { Stop-N8nTech 'corps : les deux noeuds n ont pas ete remplaces une fois chacun.' }
    $corps = ConvertTo-AppelsObjetTexte $membres
    $c = ConvertFrom-Json -InputObject $corps
    if ((@(Get-N8nNoms $c) -join ',') -cne 'name,nodes,connections,settings') { Stop-N8nTech 'corps : champs inattendus.' }
    foreach ($k in @('name', 'connections', 'settings')) { if ((Get-AppelsCanon $c $k) -cne (Get-AppelsCanon $Wf $k)) { Stop-N8nTech 'corps different de la lecture.' } }
    $temoin = ConvertFrom-Json -InputObject $corps
    $forme = Get-C8nForme $Wf
    foreach ($n in (Get-N8nBrut $temoin 'nodes')) {
        $nom = Get-N8nChaine $n 'name'
        if ($noms -cnotcontains $nom) { continue }
        $p = Get-N8nBrut $n 'parameters'
        if ((Get-N8nChaine $p 'jsCode') -cne [string]$Codes[$nom]) { Stop-N8nTech 'corps : code different du code voulu.' }
        $p.jsCode = $forme.Codes[$nom]
    }
    if ((Get-AppelsCanon $temoin 'nodes') -cne (Get-AppelsCanon $Wf 'nodes')) { Stop-N8nTech 'corps : difference hors des deux jsCode.' }
    return $corps
}

function Compare-C8nEtat {
    # Ecarts entre la relecture et l'attendu : noeuds du corps envoye ; tout le reste egal a la lecture d'avant ; inactif, non publie.
    param($Avant, $Envoye, $Lu)
    $e = New-Object System.Collections.ArrayList
    if ((Get-AppelsCanon $Envoye 'nodes') -cne (Get-AppelsCanon $Lu 'nodes')) { [void]$e.Add('noeuds') }
    foreach ($d in @(@('name', 'nom'), @('connections', 'liaisons'), @('settings', 'reglages'), @('isArchived', 'archive'), @('tags', 'etiquettes'))) {
        if ((Get-AppelsCanon $Avant $d[0]) -cne (Get-AppelsCanon $Lu $d[0])) { [void]$e.Add($d[1]) }
    }
    foreach ($x in (Get-C8nEtatDefauts $Lu)) { [void]$e.Add($x) }
    foreach ($x in (Get-C8nForme $Lu).Defauts) { [void]$e.Add($x) }
    return , @($e.ToArray() | Select-Object -Unique)
}

function Save-C8nEtat {
    # Sauvegarde horodatee hors depot, jamais ecrasee : champs utiles recopies a l'octet. Motif de secret : refus, aucun fichier.
    param([string]$Dossier, [string]$Texte, [string]$GoRef, [string]$Genre)
    $copie = ConvertTo-AppelsObjetTexte (Select-AppelsMembres (Get-AppelsMembres $Texte) $script:C8nChampsSauvegarde)
    $trouves = Find-AppelsSecrets -Texte $copie
    if ($trouves.Count -gt 0) {
        foreach ($t in $trouves) { Write-N8nLigne ('  motif | noeud : ' + $t) }
        Stop-N8nRefus 'C7' 'motif de secret dans la definition lue : aucune sauvegarde, aucune ecriture.'
    }
    if (-not (Test-Path -LiteralPath $Dossier)) { [void](New-Item -ItemType Directory -Force -Path $Dossier) }
    $f = Join-Path $Dossier ('c8_noeuds_' + (Get-AppelsHorodatage) + '_' + $GoRef + '_' + $Genre + '.json')
    $sha = Write-AppelsFichierNeuf -Chemin $f -Texte $copie
    return @{ Chemin = $f; Sha = $sha }
}

function Test-C8nGoRefLibre {
    param([string]$Dossier, [string]$GoRef)
    if ($GoRef -cnotmatch $script:C8nMotifGoRef) { Stop-N8nRefus 'C3' '-GoRef obligatoire, de la forme GO_C8N_..., pour ecrire ou restaurer.' }
    if (Test-Path -LiteralPath (Join-Path (Join-Path $Dossier 'go') ($GoRef + '.consomme'))) { Stop-N8nRefus 'C3' 'reference -GoRef deja consommee (usage unique) ; aucune ecriture.' }
}

function Use-C8nGoRef {
    param([string]$Dossier, [string]$GoRef)
    $d = Join-Path $Dossier 'go'
    if (-not (Test-Path -LiteralPath $d)) { [void](New-Item -ItemType Directory -Force -Path $d) }
    try { $fs = New-Object System.IO.FileStream((Join-Path $d ($GoRef + '.consomme')), [System.IO.FileMode]::CreateNew) }
    catch { Stop-N8nRefus 'C3' 'reference -GoRef deja consommee ou marqueur impossible a creer ; aucune ecriture.' }
    $fs.Dispose()
}

function Write-C8nCodes {
    # Empreintes des deux codes lus, jamais leur contenu.
    param($Forme)
    foreach ($d in $script:C8nNoeuds) {
        if (-not $Forme.Empreintes.ContainsKey($d.Repere)) { Write-N8nLigne ($d.Repere + ' code_en_ligne=illisible'); continue }
        $h = $Forme.Empreintes[$d.Repere]
        $role = $(if ($h -ceq $d.Avant) { 'avant' } elseif ($h -ceq $d.Apres) { 'livre' } else { 'autre' })
        Write-N8nLigne ($d.Repere + ' code_en_ligne=' + $role + ' sha256=' + $h)
    }
}

function Invoke-C8nPut {
    # Sauvegarde deja faite : journal, reference consommee, un seul PUT, relecture. Rend 0, 1 (rien change) ou 4 (arret).
    # Une ecriture confirmee est notee dans $Suivi : l'appelant ne la rend jamais en code 1 si le journal final echoue.
    param($Dossiers, [string]$Mode, [string]$GoRef, $Avant, [string]$Corps, $Sauvegarde, $Suivi)
    $envoye = ConvertFrom-Json -InputObject $Corps
    # Le journal doit etre inscriptible avant d'ecrire : une erreur ici arrete avant le PUT.
    Write-AppelsJournal -Dossier $Dossiers.Journal -Champs ([ordered]@{ outil = 'c8_noeuds'; mode = $Mode; go_ref = $GoRef; resultat = 'avant_ecriture'; etat_avant = $Suivi.EtatAvant; sauvegarde = (Split-Path -Leaf $Sauvegarde.Chemin); sauvegarde_sha256 = $Sauvegarde.Sha; corps_sha256 = (Get-N8nSha256 -Texte $Corps) })
    Use-C8nGoRef -Dossier $Dossiers.Journal -GoRef $GoRef
    try {
        $st = Send-C8nEcriture -Corps $Corps
        Write-N8nLigne ('ecriture : PUT, statut HTTP ' + $st + '.')
        $lu = Get-AppelsWorkflow -Id $script:C8nCible
        $Suivi.EtatApres = Get-AppelsEmpreinteEtat $lu.Wf
        Write-N8nLigne ('apres : ' + (Format-AppelsEtat $script:C8nCible $lu.Wf))
        Write-C8nCodes (Get-C8nForme $lu.Wf)
        if ($st -ne 200 -and $Suivi.EtatApres -ceq $Suivi.EtatAvant) {
            Write-N8nLigne 'ARRET : ecriture refusee ou sans reponse ; etat relu inchange. -GoRef consommee.'
            return 1
        }
        $e = Compare-C8nEtat -Avant $Avant -Envoye $envoye -Lu $lu.Wf
        if ($st -ne 200) { $e = @($e) + 'reponse_non_200' }
        if (@($e).Count -eq 0) {
            Write-N8nLigne 'ECRITURE CONFIRMEE : seuls les deux jsCode ont change ; reste relu inchange ; inactif, non publie.'
            $Suivi.Confirme = $true
            return 0
        }
        Write-N8nLigne ('ECART apres ecriture : ' + (@($e) -join ',') + '.')
    } catch {
        Write-N8nLigne ('ECART : ' + (Get-AppelsMessage $_.Exception) + ' Etat apres ecriture non confirme.')
    }
    Write-N8nLigne ('ARRET : aucune autre ecriture ; ne rien relancer ni publier ; prevenir ZEUS et Kris. Sauvegarde : ' + $Sauvegarde.Chemin + ' sha256=' + $Sauvegarde.Sha)
    return 4
}

function Invoke-C8nSimulerOuEcrire {
    param($Dossiers, [string]$Mode, $Sources, [string]$GoRef, [string]$EtatAttendu, $Suivi)
    $avant = Get-AppelsWorkflow -Id $script:C8nCible
    $Suivi.EtatAvant = Get-AppelsEmpreinteEtat $avant.Wf
    Write-N8nLigne ('avant : ' + (Format-AppelsEtat $script:C8nCible $avant.Wf))
    $forme = Get-C8nForme $avant.Wf
    Write-C8nCodes $forme
    if ($Mode -ceq 'ecrire' -and $Suivi.EtatAvant -cne $EtatAttendu) { Stop-N8nRefus 'C5' 'l etat de la cible differe de l etat attendu ; aucune ecriture.' }
    $defauts = @(Get-C8nEtatDefauts $avant.Wf) + @($forme.Defauts) + @(Get-C8nAvantDefauts $forme)
    if ($defauts.Count -gt 0) { Stop-N8nRefus 'C6' ('conditions non remplies : ' + ($defauts -join ',') + ' ; aucune ecriture.') }
    $corps = New-C8nCorps -Texte $avant.Texte -Wf $avant.Wf -Codes $Sources
    if ((Find-AppelsSecrets -Texte $corps).Count -gt 0) { Stop-N8nRefus 'C7' 'motif de secret dans la definition lue ou le code livre ; aucune ecriture.' }
    if ($Mode -ceq 'simuler') {
        Write-N8nLigne 'conditions_non_remplies=aucune'
        Write-N8nLigne 'SIMULATION : corps construit et verifie en memoire (seuls les deux jsCode changent) ; aucune ecriture, aucune sauvegarde.'
        return 0
    }
    $sv = Save-C8nEtat -Dossier (Join-Path $Dossiers.Sortie 'sauvegardes') -Texte $avant.Texte -GoRef $GoRef -Genre 'ecriture'
    Write-N8nLigne ('sauvegarde=' + $sv.Chemin)
    Write-N8nLigne ('sauvegarde_sha256=' + $sv.Sha)
    return (Invoke-C8nPut -Dossiers $Dossiers -Mode $Mode -GoRef $GoRef -Avant $avant.Wf -Corps $corps -Sauvegarde $sv -Suivi $Suivi)
}

function Invoke-C8nRestaurer {
    # Ne remet que les deux codes d'avant (empreintes fixees), pris dans la sauvegarde ; tout le reste lu en direct doit deja etre celui de la sauvegarde.
    # N'ecrit que si les deux codes en ligne sont a l'empreinte "apres" (W-7) : tout autre code, ou un etat mixte, est refuse.
    param($Dossiers, [string]$GoRef, [string]$EtatAttendu, [string]$Sauvegarde, [string]$EmpreinteSauvegarde, $Suivi)
    if ($Sauvegarde -cnotmatch $script:C8nMotifSauvegarde -or $EmpreinteSauvegarde -cnotmatch '^[0-9a-f]{64}\z') { Stop-N8nRefus 'C8' '-Sauvegarde (nom de fichier seul) et -EmpreinteSauvegarde obligatoires.' }
    $f = Join-Path (Join-Path $Dossiers.Sortie 'sauvegardes') $Sauvegarde
    if (-not (Test-Path -LiteralPath $f -PathType Leaf)) { Stop-N8nRefus 'C8' 'sauvegarde introuvable.' }
    $octets = [System.IO.File]::ReadAllBytes($f)
    if ((Get-AppelsShaOctets $octets) -cne $EmpreinteSauvegarde) { Stop-N8nRefus 'C8' 'empreinte de la sauvegarde differente.' }
    try { $ref = ConvertFrom-Json -InputObject ($script:Utf8.GetString($octets)) } catch { Stop-N8nRefus 'C8' 'sauvegarde illisible.' }
    $fr = Get-C8nForme $ref
    if ((Get-N8nChaine $ref 'id') -cne $script:C8nCible -or @($fr.Defauts).Count -gt 0 -or @(Get-C8nAvantDefauts $fr).Count -gt 0) { Stop-N8nRefus 'C9' 'la sauvegarde ne porte pas, pour la cible, les deux codes d avant ; aucune requete.' }

    $avant = Get-AppelsWorkflow -Id $script:C8nCible
    $Suivi.EtatAvant = Get-AppelsEmpreinteEtat $avant.Wf
    Write-N8nLigne ('avant : ' + (Format-AppelsEtat $script:C8nCible $avant.Wf))
    $forme = Get-C8nForme $avant.Wf
    Write-C8nCodes $forme
    if ($Suivi.EtatAvant -cne $EtatAttendu) { Stop-N8nRefus 'C5' 'l etat de la cible differe de l etat attendu ; aucune ecriture.' }
    $defauts = @(Get-C8nEtatDefauts $avant.Wf) + @($forme.Defauts)
    if ($defauts.Count -gt 0) { Stop-N8nRefus 'C6' ('conditions non remplies : ' + ($defauts -join ',') + ' ; aucune ecriture.') }
    $corps = New-C8nCorps -Texte $avant.Texte -Wf $avant.Wf -Codes $fr.Codes
    $c = ConvertFrom-Json -InputObject $corps
    $hors = @(@('name', 'nodes', 'connections', 'settings') | Where-Object { (Get-AppelsCanon $c $_) -cne (Get-AppelsCanon $ref $_) })
    if ($hors.Count -gt 0) { Stop-N8nRefus 'C10' ('la cible differe de la sauvegarde hors des deux jsCode : ' + ($hors -join ',') + ' ; aucune ecriture.') }
    if (@(Get-C8nAvantDefauts $forme).Count -eq 0) { Write-N8nLigne 'RIEN A RESTAURER : les deux codes en ligne sont ceux d avant ; aucune ecriture, -GoRef non consommee.'; return 0 }
    $apres = @(Get-C8nApresDefauts $forme)
    if ($apres.Count -gt 0) { Stop-N8nRefus 'C6' ('conditions non remplies : ' + ($apres -join ',') + ' ; aucune ecriture.') }
    $sv = Save-C8nEtat -Dossier (Join-Path $Dossiers.Sortie 'sauvegardes') -Texte $avant.Texte -GoRef $GoRef -Genre 'restauration'
    Write-N8nLigne ('sauvegarde_etat_remplace=' + $sv.Chemin)
    Write-N8nLigne ('sauvegarde_sha256=' + $sv.Sha)
    return (Invoke-C8nPut -Dossiers $Dossiers -Mode 'restaurer' -GoRef $GoRef -Avant $avant.Wf -Corps $corps -Sauvegarde $sv -Suivi $Suivi)
}

function Invoke-C8Noeuds {
    # Rend @{ Code ; Texte ; Requetes }. Codes : 0 succes ; 1 echec technique sans changement constate ; 2 refus avant toute ecriture ;
    # 4 ecart ou etat non confirme apres une tentative d'ecriture (arret, ZEUS et Kris) ;
    # 5 ecriture confirmee par relecture mais journal final non ecrit (arret, ne rien relancer, ZEUS).
    # -ModeTest, -RacineTest, -SortieTest, -Transport : tests hors ligne ; ils n'existent pas dans c8_noeuds.ps1.
    param(
        [string]$Mode = 'simuler', [string]$GoRef, [string]$EtatAttendu, [string]$Sauvegarde, [string]$EmpreinteSauvegarde,
        [switch]$ModeTest, [string]$RacineTest, [string]$SortieTest, [scriptblock]$Transport
    )
    $ErrorActionPreference = 'Stop'
    New-AppelsContexte
    $code = 0
    $verrou = $null
    $d = $null
    $suivi = @{ EtatAvant = $null; EtatApres = $null; Confirme = $false }
    $codeRefus = $null
    try {
        $d = Resolve-AppelsDossiers -SortieTest $SortieTest -ModeTest:$ModeTest
        if ($script:C8nModes -cnotcontains $Mode) { Stop-N8nRefus 'C1' '-Mode simuler, ecrire ou restaurer.' }
        if ($Mode -ceq 'simuler' -and ($GoRef -or $EtatAttendu -or $Sauvegarde -or $EmpreinteSauvegarde)) { Stop-N8nRefus 'C1' 'le mode simuler n accepte aucun autre parametre.' }
        if ($Mode -ceq 'ecrire' -and ($Sauvegarde -or $EmpreinteSauvegarde)) { Stop-N8nRefus 'C1' '-Sauvegarde ne sert qu a restaurer.' }
        $verrou = Lock-N8nAcces -Dossier $d.Journal
        if ($Mode -cne 'simuler') {
            Test-C8nGoRefLibre -Dossier $d.Journal -GoRef $GoRef
            if ($EtatAttendu -cnotmatch '^[0-9a-f]{64}\z') { Stop-N8nRefus 'C5' '-EtatAttendu obligatoire : empreinte de l etat actuel (mode simuler).' }
        }
        $sources = $null
        if ($Mode -cne 'restaurer') { $sources = Read-C8nSources }
        Connect-Appels -RacineTest $RacineTest -ModeTest:$ModeTest -Transport $Transport
        if ($Mode -ceq 'restaurer') { $code = Invoke-C8nRestaurer -Dossiers $d -GoRef $GoRef -EtatAttendu $EtatAttendu -Sauvegarde $Sauvegarde -EmpreinteSauvegarde $EmpreinteSauvegarde -Suivi $suivi }
        else { $code = Invoke-C8nSimulerOuEcrire -Dossiers $d -Mode $Mode -Sources $sources -GoRef $GoRef -EtatAttendu $EtatAttendu -Suivi $suivi }
    } catch {
        $ex = $_.Exception
        if ($ex.Data['n8n_type'] -eq 'refus') { $code = 2; $codeRefus = [string]$ex.Data['n8n_code']; Write-N8nLigne ('REFUS ' + $codeRefus + ' : ' + (Get-AppelsMessage $ex)) }
        else { $code = 1; Write-N8nLigne ('ERREUR : ' + (Get-AppelsMessage $ex)) }
    } finally {
        if ($null -ne $d -and $null -ne $verrou) {
            try { Write-AppelsJournal -Dossier $d.Journal -Champs ([ordered]@{ outil = 'c8_noeuds'; mode = $(if ($script:C8nModes -ccontains $Mode) { $Mode } else { '?' }); go_ref = $(if ($GoRef -cmatch $script:C8nMotifGoRef) { $GoRef } else { $null }); resultat = ('code_' + $code); refus = $codeRefus; etat_avant = $suivi.EtatAvant; etat_apres = $suivi.EtatApres }) }
            catch {
                Write-N8nLigne 'ERREUR : journal non ecrit.'
                if ($suivi.Confirme) { $code = 5; Write-N8nLigne 'ARRET : l ecriture EST faite et confirmee, seule la ligne finale du journal manque ; ne rien relancer ni publier ; prevenir ZEUS.' }
                elseif ($code -eq 0) { $code = 1 }
            }
        }
        Unlock-N8nAcces -Verrou $verrou
    }
    $sortie = @{ Code = $code; Texte = ($script:Ctx.Sortie -join "`n"); Requetes = $script:Ctx.NbRequetes }
    $script:Ctx = $null
    return $sortie
}

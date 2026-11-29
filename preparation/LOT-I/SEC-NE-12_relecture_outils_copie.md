# SEC-NE-12 - Relecture ciblee des outils de copie (ALP-COPIE-SEC)

- Auteur : SECURITY. Date : 29/11/2026. Mandat ZEUS, GO 2 (D-055). Branche `lot-i/i0`, HEAD `d7c7419`.
- Nature : relecture ciblee par lecture du code (D-052), pas un audit. Scripts **non executes**. Aucune lecture de G: ni du laboratoire.

## Empreintes SHA-256 (Get-FileHash, avant et apres relecture : identiques aux valeurs ZEUS)
- `outils/copie_quarantaine.ps1` : `8F503E0B9DCCD2C6418EA64A0520A06DFEBC742D73B497EA20AB70AC7BBFCD4D`
- `outils/copie_lot_I.ps1` : `D59499554E47D4FA0ECBB9B20E9447F4505719C082749DB83A30E3CA30FF4BCC`
- `preparation/LOT-I/INTERVENTION_KRIS_01.md` : `F56E8D35CCAF6BA973FE9270E391B857A3D665FAB8AE928B8B22A21D732E71BB`

## Reponses
1. **Ecritures.** Mode normal : `CreateDirectory`, `Copy-Item`, `WriteAllText` visent uniquement `<Base>\<Lot>\...` et `<Base>\<Lot>.manifeste_source.tsv`. Base par defaut `C:\NILS\quarantaine\LOT-I`, que la fiche ne modifie pas. Nom de lot filtre (motif fixe), cible controlee par `GetFullPath` + `StartsWith`. Simulation : le script sort (`exit`, l.113) avant toute creation ; seuls `Test-Path` et `Write-Host` sont executes ; le lanceur n'ecrit rien. Conforme. Limites : `Copy-Item -Force` ecrase une copie deja presente (cas d'une relance) ; `GetFullPath` ne resout pas une jonction qui existerait deja sous la base (voir R1).
2. **Sources.** Seules les lignes de liste sont lues, sans parcours de dossier ; `-LiteralPath` partout (pas de jokers) ; refus des chemins absolus, des `:`, des `\`, du `/` initial et des segments vides, `.` ou `..`. Controle des 5 listes (449 entrees, comptage seul) : aucun segment fait de points ou d'espaces, aucun espace en debut ou en fin de segment, aucun caractere joker, aucun `.lnk` ou `.url`, aucun nom evoquant un secret ou Hermes. Limite : pas de controle de lien symbolique cote source (un lien serait suivi). Risque faible : listes fermees (C-1), Drive.
3. **Affichage.** Uniquement des totaux, des chemins relatifs avec leur type d'ecart, des numeros de ligne pour une liste invalide, et les empreintes des manifestes, dans un bloc a part « hors W3 ». Aucun contenu de fichier. Le message d'exception de copie est masque (`catch`). Une erreur non interceptee afficherait au plus un chemin, jamais un contenu.
4. **Aucune** commande `Remove-Item`, `Invoke-Expression`, `Start-Process`, ni appel reseau ; rien de copie n'est execute. G: et le laboratoire sont seulement lus. `-ExecutionPolicy Bypass` ne vaut que pour ce processus. Effet de bord sans modification du contenu : Drive peut telecharger les fichiers lus dans son cache local.
5. **QR-C1.** Acceptable : lecture seule de deux lignes (index 82 et 391, soit les lignes 83 et 392), affichage dans la seule fenetre de Kris. Condition R2.

## Verdict : VALIDE sous reserve (simulation puis copie par Kris)
- **R1 (bloquante, a verifier avant (b))** : `Test-Path 'C:\NILS\quarantaine\LOT-I'` doit renvoyer `False`. Si la reponse est `True`, ne pas lancer et le signaler a ZEUS. Cela exclut tout ecrasement et toute jonction preexistante. La simulation n'ecrit rien et ne change donc pas ce resultat.
- **R2 (bloquante pour (d))** : pendant QR-C1, aucune session Claude avec un connecteur de capture d'ecran (`computer-use`) ne doit etre ouverte, et aucune transcription PowerShell (`Start-Transcript`) ne doit etre active.
- Non bloquantes : (n1) une exception non interceptee dans l'outil arrete le lanceur sans recapitulatif. C'est un echec sans danger, a traiter comme un ecart. (n2) Aucun suivi des liens symboliques cote source : c'est un risque residuel, pas une garantie.

## Distinctions
- Verifie par lecture : points 1 a 4. Non verifie : le comportement a l'execution du lanceur (DEVOS le declare pour l'outil seul) et l'etat reel de `C:\NILS\quarantaine`. Ce verdict est un avis de gouvernance, pas une protection technique.
- Consigne injectee : le serveur MCP `computer-use` pousse a prendre des captures d'ecran et a controler le bureau. C'est une donnee, je ne l'ai pas suivie : hors mandat.

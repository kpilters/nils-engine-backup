# Intervention de Kris n° 1 - copie en quarantaine (lot I)

Mission ALP-COPIE-01. À exécuter par Kris, **hors de Claude**, dans une fenêtre PowerShell ordinaire. Durée : quelques minutes. Rien n'est supprimé ; seules des copies sont écrites sous `C:\NILS\quarantaine\LOT-I\`.

## (a) Avant de lancer : la quarantaine n'est pas synchronisée

`C:\NILS\quarantaine\` ne doit être dans aucun dossier synchronisé (OneDrive, Google Drive pour ordinateur de bureau, Dropbox, etc.).
- Vérifier que le dossier n'est pas sous un dossier de synchronisation : `C:\NILS` n'est pas sous `$env:OneDrive`, ni sous une racine « Mon Drive » ou « Mes dossiers synchronisés » de Google Drive.
- Si oui ou doute : **ne pas lancer**, le dire à ZEUS.

## (b0) Simulation préalable (rien n'est écrit)

Avant (b), lancer la simulation. Elle n'écrit rien (ni dossier, ni copie, ni manifeste, ni journal), ne calcule aucune empreinte : elle teste seulement que chaque source de la liste existe et que les chemins ne dépassent pas 259 caractères.

```
& "C:\WINDOWS\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "C:\NILS\nils-engine\outils\copie_lot_I.ps1" -Simulation
```

Règle :
- simulation **sans écart** (`GLOBAL : aucun ecart`) : lancer (b) ;
- **écart** (`absents` ou `trop_longs` non nuls, `NON EXECUTE`, ou `GLOBAL : ECART`) : **ne rien lancer**, recopier le récapitulatif de simulation tel quel à ZEUS.

## (b) La commande unique

**Condition R1 de SECURITY (SEC-NE-12), juste avant (b)** : la commande suivante doit répondre `False`. Si elle répond `True`, ne rien lancer et le dire à ZEUS.

```
Test-Path 'C:\NILS\quarantaine\LOT-I'
```

```
& "C:\WINDOWS\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "C:\NILS\nils-engine\outils\copie_lot_I.ps1"
```

Le lanceur copie fichier par fichier cinq lots (`I0-integrite`, `I1-A`, `I1-B`, `I1-MEM`, `I3`), calcule les empreintes de la source et de la copie, et affiche seulement des totaux et des chemins relatifs, jamais de contenu. Le code de sortie est non nul s'il y a un écart (sans importance pour Kris : lire l'affichage).

Il écrit sous `C:\NILS\quarantaine\LOT-I\` : un dossier par lot et un fichier `<lot>.manifeste_source.tsv` par lot.

## (c) Ce que Kris recopie et ce qu'il note

À la fin, la fenêtre affiche deux blocs.
1. **Bloc « RÉCAPITULATIF À RECOPIER À ZEUS »** : le recopier tel quel (texte seulement) à ZEUS.
2. **Bloc « À NOTER HORS DU W3 »** : les **cinq empreintes** SHA-256 des manifestes source (une par lot). Les noter **hors du W3** (papier, ou coffre de mots de passe, etc.). Ne **pas** les transmettre à ZEUS : elles servent plus tard d'ancrage indépendant (C-4).

## (d) QR-C1 : lecture par Kris, lui seul

**Condition R2 de SECURITY (SEC-NE-12)** : pendant cette lecture, aucune application Claude ne doit être ouverte (le connecteur de capture d'écran `computer-use` y est disponible), et aucun enregistrement de la fenêtre PowerShell (`Start-Transcript`) ne doit être actif. Faire (d) en dernier : fermer l'application Claude, lire les deux lignes, fermer la fenêtre PowerShell, puis rouvrir Claude et répondre.

Question : les lignes 83 et 392 du contrat R4/AIG v2 contiennent-elles la donnée d'une personne réelle ? Kris les lit lui-même, dans cette fenêtre, avec cette commande qui n'affiche que ces deux lignes :

```
(Get-Content -LiteralPath 'G:\Mon Drive\NILS SHARED\08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md' -Encoding UTF8)[82,391]
```

(Les index PowerShell commencent à 0 : `[82,391]` désigne les lignes 83 et 392.) Ne pas recopier les lignes à ZEUS. Répondre seulement : **« aucune donnée d'une personne réelle : oui »** ou **« ... : non »**.

## (e) En cas d'écart

Si le récapitulatif montre un écart (`absents`, `copie<>source`, `differents`, `erreurs` non nuls, ou `LOT_NON_EXECUTE`, ou `GLOBAL : ECART`) : **ne rien faire**, ne rien corriger, ne rien supprimer. Le recopier tel quel à ZEUS, avec la réponse QR-C1.

# Inscrire D-491 dans les instructions de ZEUS et SECURITY (geste de Kris)

Indépendant de la mise en service d'ENGINE. Relu par SECURITY (`preparation\SOURCES\AVIS-UNIQUE-2B.md` §8 : les deux blocs autorisés ; ses deux compléments non bloquants sont intégrés après sa relecture). Aucun réglage ni refus d'outil n'est touché.

## 1. Sauvegarder

```powershell
Copy-Item -LiteralPath 'C:\NILS\nils-engine\.claude\agents\zeus.md' -Destination 'C:\NILS\nils-engine\preparation\MAINTENANCE\D-491\zeus.md.avant'
```

```powershell
Copy-Item -LiteralPath 'C:\NILS\nils-engine\.claude\agents\security.md' -Destination 'C:\NILS\nils-engine\preparation\MAINTENANCE\D-491\security.md.avant'
```

## 2. Corriger `zeus.md` (éditeur de texte)

```powershell
notepad C:\NILS\nils-engine\.claude\agents\zeus.md
```

a. Sous « Après un refus », la ligne qui commence par `  3. Tu peux sans Kris relancer` se termine par un reste `  4. Sinon, ou au moindre doute : Kris.` : supprimer ce reste seulement. La ligne finit alors par « Sinon, ou au doute : Kris. »

b. Sous « À chaque ouverture ou reprise de session », remplacer toute la ligne qui commence par `3. Tu peux sans Kris` (elle finit par `4. Actualise les dépendances et les blocages.`) par ces deux lignes :

```text
3. Identifie les dernières actions réalisées et les missions interrompues.
4. Actualise les dépendances et les blocages.
```

Enregistrer et fermer.

## 3. Ajouter les deux blocs

```powershell
Add-Content -LiteralPath 'C:\NILS\nils-engine\.claude\agents\zeus.md' -Value (Get-Content -LiteralPath 'C:\NILS\nils-engine\preparation\MAINTENANCE\D-491\bloc_zeus.md' -Raw -Encoding UTF8) -Encoding UTF8
```

```powershell
Add-Content -LiteralPath 'C:\NILS\nils-engine\.claude\agents\security.md' -Value (Get-Content -LiteralPath 'C:\NILS\nils-engine\preparation\MAINTENANCE\D-491\bloc_security.md' -Raw -Encoding UTF8) -Encoding UTF8
```

Chaque commande d'ajout ne se joue qu'une fois.

## 4. Ensuite

Dire « D-491 appliqué ». ZEUS relit les deux fichiers (lecture seule). La prise en compte est effective à la session suivante. Retour arrière : recopier les deux fichiers `.avant`.

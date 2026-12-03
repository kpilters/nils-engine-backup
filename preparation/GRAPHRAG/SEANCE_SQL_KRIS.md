# Séance SQL de Kris : recette seulement

Préparée par SECURITY le 03/12/2026. Valable jusqu'au 10/12/2026 inclus pour la partie 1. Avis : `SEC-GR-FINAL.md`.

**Avant de commencer** : ZEUS vous a confirmé que les fichiers sont enregistrés au dépôt.

**Règle unique** : au moindre écart, arrêtez-vous. Ne corrigez rien, ne relancez rien, n'utilisez pas l'assistant IA de l'éditeur.

## Partie 1 : graphe EOS (GR-A)

### Étape 0 : le bon projet

Dans Supabase, ouvrez le projet et lisez son nom : il doit désigner **EOS** et contenir **Recette**. Ni FanZone, ni production. Ouvrez l'éditeur SQL, avec le rôle proposé par défaut (`postgres`).

### Étape 1 : essai (tout est annulé à la fin)

Dans PowerShell, vérifiez le fichier :

```powershell
(Get-FileHash -Algorithm SHA256 "C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_essai.sql").Hash.ToLower()
```

Attendu, exactement :
`fa12b1f69f23f28060e8a3e6e1ebc2b89cbd7b841a1c4db8f9043ecabbbd6cc3`

Copiez le fichier :

```powershell
Get-Content -Raw -Encoding UTF8 "C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_essai.sql" | Set-Clipboard
```

Dans une **nouvelle requête vide**, collez. La dernière ligne (vers la ligne 20673) doit être :
`select 'GR_A_essai : installation et retrait passes, transaction annulee' as resultat;`

Sans rien sélectionner, exécutez une fois et attendez.

**Résultat attendu**, une ligne, colonne `resultat` :
`GR_A_essai : installation et retrait passes, transaction annulee`

Autre chose, y compris « Success. No rows returned » : arrêt, pas d'installation.

### Étape 2 : installation (seulement après un essai réussi)

```powershell
(Get-FileHash -Algorithm SHA256 "C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_install.sql").Hash.ToLower()
```

Attendu :
`46b53b054bb660dc2312a18a8e738fe09442808a1d66e69d60e26902c7d38bf9`

```powershell
Get-Content -Raw -Encoding UTF8 "C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_install.sql" | Set-Clipboard
```

Nouvelle requête vide, collez. Dernière ligne (vers la ligne 20451) :
`select 'GR_A_install : installation validee' as resultat;`

Exécutez une fois.

**Résultat attendu** :
`GR_A_install : installation validee`

Ensuite, ne chargez rien d'autre dans le graphe (en particulier NPE) pendant le chantier : le retrait deviendrait impossible.

### Fenêtres de l'éditeur

- S'il demande de confirmer une opération « destructrice » : vous pouvez confirmer.
- S'il propose de **modifier** le script (par exemple activer lui-même la sécurité des lignes) : choisissez d'exécuter sans modification. Si ce choix n'existe pas, annulez.
- Ne partagez pas la requête enregistrée.

### En cas d'erreur

| Ce que vous voyez | Ce que vous faites |
|---|---|
| Empreinte différente, mauvais projet | n'exécutez rien |
| Message d'erreur (souvent « GR-A … ») | arrêt ; notez la **première ligne** seulement |
| Script refusé pour sa taille | arrêt ; ne le découpez pas |
| Page figée, délai dépassé, connexion coupée | arrêt ; **ne relancez pas** ; l'équipe vérifiera l'état en lecture |

### Retrait (seulement sur anomalie après installation, ou si vous voulez revenir en arrière)

```powershell
(Get-FileHash -Algorithm SHA256 "C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_retrait.sql").Hash.ToLower()
```

Attendu :
`8dad0083b89605238f3fd6d2b24a55e477b048285c7396dbb5f6d4c29710552a`

```powershell
Get-Content -Raw -Encoding UTF8 "C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_retrait.sql" | Set-Clipboard
```

Même méthode, même projet. **Résultat attendu** : `GR_A_retrait : retrait valide`

Si le retrait refuse : arrêt. N'exécutez **pas** `GR_A_fermeture.sql`, non autorisé à ce stade.

### Ce que vous me rapportez (sans aucune donnée)

- Nom du projet vérifié : oui ou non.
- Pour chaque script lancé : empreinte identique (oui ou non), heure.
- Le message `resultat`, ou la première ligne de l'erreur.
- Toute fenêtre inattendue et votre choix.

Pas de capture d'écran, pas de ligne de table, pas de lignes « DETAIL » d'une erreur, pas d'adresse ni de clé du projet.

## Partie 2 : MNÉMO (à venir, NE RIEN EXÉCUTER)

Place réservée. Chaque script sera ajouté ici seulement après autorisation de SECURITY.

### 2.1 Carnet V2

Pas encore autorisé.

### 2.2 Échéance

Pas encore autorisé.

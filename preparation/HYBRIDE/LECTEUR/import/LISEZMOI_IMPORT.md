# Contrôle d'empreinte à l'import (QUAL-IMP-S1 v1), mission IMP-S1

`verifier_import_s1.ps1` applique R1 à R4 de la règle (`preparation\HYBRIDE\QUAL-D-OUT-1.md`, Q3-8). Il est hors ligne : il n'écrit aucun fichier, n'ouvre aucune connexion et ne lit aucune clé. Il n'importe rien et ne relit rien sur l'instance. À qualifier par QUALYS avant emploi.

## Emploi

`powershell.exe -NoProfile -File <chemin>\verifier_import_s1.ps1 -Etape ...` ; chemins absolus locaux.

| Moment | Paramètres | Règle |
|---|---|---|
| avant dérivation | `-Etape source -Source <F0>` | R1 |
| avant la page du GO | `-Etape derive -Source <F0> -Derive <F1> -IdBanc <id du GO> [-Suffixe <valeur du GO>]` | R1, R2 a à f, empreintes R3 |
| juste avant l'envoi | `-Etape envoi -Derive <fichier envoyé> -Sha256F1 <publiée>` | R3 |
| après import, avant la campagne | `-Etape relecture -Derive <F1> -Sha256F1 <publiée> -Relecture <E>` | R4 |

F1 et E sont hors du dépôt. Codes de sortie : 0 conforme ; 2 écart ou refus (arrêt, sans relance, retour à QUALYS puis à Kris) ; 1 erreur technique (arrêt aussi). La sortie ne porte que des codes, des empreintes, des noms de clés (`+` ajoutée, `-` absente, `~` différente) et des rangs de nœuds comptés à partir de 1.

Empreintes épinglées : F0 (`7E546DCD…FDD9`) et le module `outils\n8n_acces_commun.ps1` (`D86CA5B6…6F78`), vérifié puis chargé sans modification. Canonisation : `ConvertTo-N8nCanon` ; SHA-256 en UTF-8 sans BOM.

## À la charge de l'opérateur

- `-IdBanc` : le confronter à `workflows.banc` de la liste du lecteur et au GO. L'outil ne lit pas cette liste.
- `-Suffixe` : confronter la valeur au GO.
- E : un fichier contenant un seul objet JSON, obtenu par l'opération de lecture que désigne le GO. Un affichage suivi d'une ligne d'avertissement, ou expurgé, ne convient pas (arrêt ou écart).
- R5 (conservation) n'est pas couverte : elle se constate avec le lecteur.

## Limites

- R2.c : avec `-Suffixe`, le nom admis en plus de `F0.name` est « préfixe NILS ENGINE + suffixe », effet de l'option dans l'outil d'import. La règle ne précise pas la forme : à confirmer par QUALYS.
- R2.f : E9 est exécuté par `New-N8nCorps` sur F1. E17 est exécuté par `Test-N8nContenu` sur les réglages de F1 avec une liste de nœuds vide ; E10 à E16 et E18 à E20, qui demandent la politique, ne sont pas exécutés.
- Les fichiers sont lus par `ConvertFrom-Json` (PowerShell 5.1) : les nombres sont comparés après cette analyse, pas sur leur écriture d'origine.
- `-ModeTest` (avec `-Sha256Source`) sert aux tests : fichiers sous le dossier temporaire du compte seulement, sortie marquée, sans valeur de verdict. Le contrôle des chemins porte sur leur texte (les points de réanalyse ne sont pas suivis).

## Tests

`powershell.exe -NoProfile -File tests\tests_import.ps1 -Dossier <dossier sous le dossier temporaire>` : définitions inventées seulement.

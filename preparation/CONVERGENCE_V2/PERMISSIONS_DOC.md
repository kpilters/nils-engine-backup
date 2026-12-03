# Documentation officielle de Claude Code sur les permissions : points utiles à la proposition (D-173)

Relevé par ZEUS le 03/12/2026 à partir du rapport d'un agent de documentation (pages `permissions`, `permission-modes`, `auto-mode-config`, `sub-agents`, `settings` de code.claude.com/docs). **Statut : déclaré, partiellement lu par résumés ; à vérifier par un essai avant toute application.** Ce fichier n'est pas une configuration et ne modifie rien.

- Ordre : refus, puis demande, puis autorisation ; un refus ne se contourne par aucune autorisation.
- Chemins Windows dans les règles : forme POSIX, par exemple `//g/Mon Drive/...` ; espaces et casse de la lettre de lecteur non documentés.
- `Grep(...)` et `Glob(...)` avec chemin ne correspondent à rien : écrire `Read(chemin)` ; un refus `Read` couvre Grep et Glob « au mieux ».
- `additionalDirectories` donne l'accès aux fichiers du dossier ; en mode auto, ses écritures sont alors auto-approuvées comme dans le répertoire de travail : ajouter des refus `Edit(...)` pour ne pas élargir l'écriture.
- Mode auto : une règle d'autorisation se résout avant le contrôle automatique, sauf exceptions (dont lecture d'un chemin réseau) ; la première lecture hors répertoire de travail peut encore demander une confirmation : à essayer.
- Le contrôle automatique lit des consignes de confiance (`autoMode.environment`, `allow`, `soft_deny`, `hard_deny`) **seulement** dans le réglage utilisateur ou géré, pas dans celui du projet ; elles n'accordent aucun droit à elles seules.
- Sous-agents : mêmes règles que la conversation.
- Un refus `Read` ne protège pas contre une commande ou un script qui ouvre lui-même le fichier ; seule une isolation du système le ferait.
- Les réglages sont rechargés en cours de session, sauf exceptions ; effet immédiat d'un dossier ajouté : non écrit, à vérifier.

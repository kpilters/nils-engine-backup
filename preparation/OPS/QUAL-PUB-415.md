# QUAL-PUB-415 : recette du correctif `publier` (HTTP 415)

- **Auteur** : QUALYS. **Mandant** : ZEUS, GO 3 ; D-125, D-126. **Date** : 02/12/2026.
- **Candidat** : commit `e4e7fd0` sur `eng/v043` (HEAD `bc1e074`, dont le commit ne touche ni `outils\` ni `preparation\K2\n8n_acces\` ; copie de travail identique à HEAD sur ces chemins). Branche non changée, rien commité.
- **Verdict : ACCEPTÉ** (contrôle proportionné D-125).

## Preuves [V]

| Contrôle | Résultat |
|---|---|
| Suite n8n rejouée par QUALYS | TOTAL 1366, verts 1366, rouges 0, code de sortie 0 ; groupe PUB415 4/4 |
| Seul `publier` change | diff du module : 2 lignes ajoutées dans `Send-N8n` (un commentaire, `if ($Action -ceq 'activer') { $corpsEnvoye = '{}' }`), placées après la garde de corps ; aucune ligne retirée. `activer` n'est utilisé que par `publier` (déclaré au rapport, cohérent avec le test 3 : `depublier`/`supprimer` restent sans corps) |
| Aucun test existant modifié | seule ligne retirée du fichier de test : le commentaire d'en-tête l. 2 (reformulé) ; aucun test ni attendu existant retiré ou modifié ; 4 tests ajoutés en fin de fichier |
| Test à boucle locale | écouteur `TcpListener([IPAddress]::Loopback, 0)`, URL forcée `http://127.0.0.1:<port>/api/v1...`, seule la requête `activate` passe par le transport réel, le reste par `Invoke-Sim` ; clé fictive `CLE-FICTIVE-n8n-...` (environnement de test `-ModeTest`) |
| Intégrité pendant la recette | empreintes identiques avant et après exécution |
| Instance n8n | aucune opération |

Empreintes SHA-256 (après recette) :
- `outils\n8n_acces_commun.ps1` : `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` (conforme au rapport PUB-415)
- `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` : `53ffbc111c6e5d9f7de6a11fe8d04efc1f11f75c0553119b72054d1f4c45cacc`
- `outils\n8n_acces.ps1` : `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714`

Commandes : `git show e4e7fd0` ; `powershell -NoProfile -ExecutionPolicy Bypass -File preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` ; `Get-FileHash -Algorithm SHA256`.

## Écarts et limites

- Non vérifié : que l'instance n8n réelle accepte `{}` à l'activation ([I] du rapport) ; seul le premier `publier` réel le prouvera.
- `desactiver` garde le même défaut de forme (type formulaire), non corrigé par choix documenté.
- Suite `campagne.ps1` non rejouée (fichiers hors diff).
- Indépendance fonctionnelle seulement (même compte Windows que DEVOS).
- Fichier `preparation\OPS\SEC-PUB-415.md` apparu non suivi pendant la recette (autre agent, non lu, non touché).
- Outils `mcp__` : aucun ne m'est proposé comme appelable (notices de serveurs présentes dans le contexte, aucune utilisée).

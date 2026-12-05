# « Appels » : fiche de saisie à l'écran (INT-D3)

Pour Kris. Un seul workflow touché : « NILS — Appels v0.1.13-mem (RECETTE E1) », même workflow, version suivante. **Ne rien importer** : le fichier `patch\NILS_Appels_INT-D3.workflow.json` sert à la relecture.

## 0. Avant de commencer
Ne pas saisir tant que ces points ne sont pas réunis :
- l'avis unique de SECURITY couvre ces fichiers et la procédure de mise en service ouvre ce geste ;
- aucun GO de S1 n'est en cours (« Appels » revient à son état antérieur avant tout GO de S1) ;
- la copie Calendrier et le nouveau conducteur sont importés (inactifs) : leurs deux identifiants sont sous la main ;
- le nom exact du modèle saisi dans « Contrôle serveur » (`modele`) de la copie Calendrier est connu.

## 1. Sauvegarder et noter (avant toute modification)
1. Ouvrir « Appels ». Télécharger le workflow (menu `…` > Download) dans un dossier local hors dépôt : c'est l'export « avant ». Ne pas écraser le fichier déjà déposé.
2. Historique des versions : noter la date et l'heure de la version publiée actuelle.
3. Settings : noter à part (pas dans le dépôt) la liste exacte des appelants autorisés, l'état « Available in MCP », et les quatre réglages de conservation.

## 2. Nœud « Préparer les appels »
1. Ouvrir le nœud, sélectionner **tout** le code (Ctrl+A), le supprimer.
2. Ouvrir `C:\NILS\nils-engine\engine\appels\noeuds\preparer_les_appels.js`, copier tout, coller.
3. Ligne 6 : remplacer seulement `A_RENSEIGNER_ID_COPIE_CALENDRIER` par l'identifiant de la copie Calendrier (partie de l'adresse de l'éditeur après `/workflow/`). Garder les apostrophes.
4. Ligne 7 : remplacer seulement `A_RENSEIGNER_MODELE_OPENAI` par le nom du modèle, identique caractère pour caractère à celui de la copie.
5. Vérifier : 78 lignes ; ligne 1 commence par `// NILS — Appels, version suivante (INT-D3)` ; dernière ligne `});` ; aucune erreur soulignée.

Une valeur non remplacée ne provoque aucun appel (Calendrier « indisponible » ou « refus »).

## 3. Nœud « Cible mémoire (E1) »
1. Sélectionner tout le code, le supprimer.
2. Coller tout `C:\NILS\nils-engine\engine\appels\noeuds\cible_memoire_e1.js`. Rien à remplacer.
3. Vérifier : 8 lignes ; plus aucune ligne `const WF_MEMOIRE`.

## 4. Note adhésive (facultatif)
Remplacer son texte, qui décrit l'ancienne version, par : « Seule cible ouverte : la copie Calendrier (Passerelle). Data, EOS, mémoire, débrief coupés (D-458). »

## 5. Ne pas toucher
`Appels du conducteur`, `Résultats`, `Temps restant`, `Budget épuisé ?`, `Sauté`, `Un appel à la fois`, `CC-1`, `Compétence`, `Lire la réponse`, ni les connexions. Ne rien épingler. Ne pas renommer, ajouter ni désactiver de nœud.

## 6. Settings du workflow
| Réglage | Valeur |
|---|---|
| Appelants autorisés (liste d'identifiants) | garder la liste existante et ajouter à la fin, après une virgule, l'identifiant du **nouveau conducteur**, et lui seul |
| Save failed production executions | Do not save |
| Save successful production executions | Do not save |
| Save manual executions | No |
| Save execution progress | No |
| Available in MCP | désactivé |

Les quatre réglages de conservation étaient déjà coupés dans l'export déposé : les constater.

Hors de ce workflow : la copie Calendrier doit avoir « Appels » dans ses appelants autorisés (voir sa notice).

## 7. Enregistrer et vérifier
1. Enregistrer. **Publier** seulement si la procédure de mise en service le dit : une fois publiée, la nouvelle version vaut pour tous les appelants de la liste. Le comportement de n8n entre version enregistrée et version publiée n'a pas été éprouvé.
2. N'exécuter aucun nœud depuis « Appels ».
3. Télécharger de nouveau le workflow : export « après ».
4. Contrôle local (affiche des noms de contrôles, aucune valeur ; n'écrit rien) :

       C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\appels\build\verifier_saisie.js "<export avant>" "<export après>"

   Attendu : dernière ligne `Saisie conforme (…)`. Toute ligne `NON` : corriger le point nommé, enregistrer, télécharger, relancer. Si elle persiste, revenir en arrière (§8).
5. Les essais de refus puis la première conversation relèvent de la procédure de mise en service.

## 8. Retour arrière
Quand : à la fin de la fenêtre fixée, avant tout GO de S1 ou reprise de B-e, ou à tout écart non résolu.
1. Historique des versions : restaurer la version notée au §1 ; la publier si la nouvelle avait été publiée.
2. Settings : **vérifier un par un** et remettre à la main si nécessaire la liste d'appelants notée (conducteur ajouté retiré), « Available in MCP » à son état noté, les quatre réglages de conservation. Il n'est pas établi que la restauration d'une version rétablit les réglages.
3. Si l'historique ne permet pas de restaurer : importer l'export « avant » dans un workflow temporaire inactif, y copier les codes de `Préparer les appels` et `Cible mémoire (E1)` (et le texte de la note), les coller dans « Appels », puis supprimer le workflow temporaire. Ne jamais exécuter ni publier ce temporaire ; ne pas en créer un second « Appels » durable.
4. Relire : télécharger, puis

       C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\appels\build\verifier_saisie.js "<export avant>" "<export relu>" --retour

   Attendu : `Retour conforme (…)`.
5. Relecture d'empreinte par `appels_lire`, sous GO : égalité attendue à l'état de référence `3827ed9e…`. Tout écart est nommé et rapporté à ZEUS ; l'effet d'une restauration sur l'empreinte est inconnu.

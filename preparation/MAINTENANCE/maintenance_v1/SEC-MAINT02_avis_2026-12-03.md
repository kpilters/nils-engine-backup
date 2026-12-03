# SEC-MAINT02 : avis

03/12/2026. SECURITY, mandat ZEUS (MAINT-02, GO 3, D-210). Rien n'est appliqué.

## Avis

**AUTORISÉ** : remise à Kris du script `appliquer_maintenance.ps1` et de la procédure raccourcie. Aucun agent n'est autorisé à lancer le script.
SECURITY a écrit et relu le script : **ce contrôle n'est pas indépendant**.

Réserves bloquantes (règles de mandat) :
- Kris seul lance le script, sessions fermées ;
- arrêt si `-Mode Verifier` n'est pas conforme ;
- réserves bloquantes de SEC-MAINT01 maintenues.

Réserves non bloquantes :
- script jamais exécuté, ni sur le projet ni sur une arborescence factice ; seul contrôle : analyse de syntaxe sous Windows PowerShell 5.1 (0 erreur) ;
- le contrôle de dérive compte les lignes actuelles remplacées (comme la procédure manuelle) : une dérive qui garde le même nombre passerait ;
- le retour arrière automatique ne couvre pas une fenêtre fermée ou une coupure : `-Mode RetourArriere` ;
- après un retour arrière, les sauvegardes restent et bloquent une nouvelle application ;
- la confirmation tapée ne prouve pas que les sessions sont fermées, et rien n'empêche techniquement un autre que Kris de lancer le script ;
- le script n'est pas protégé contre une modification entre cet avis et son lancement tant qu'il n'est pas enregistré par ZEUS.

## Périmètre et secrets

- Écritures : `preparation\MAINTENANCE\` seulement (script, procédure, copie `PROCEDURE_MAINTENANCE_manuelle.md`, présent avis).
- Terminal : une copie de la procédure, une analyse de syntaxe sans exécution. Aucun commit.
- Sous `.claude` : rien lu, rien écrit. Réglage utilisateur non lu. Aucun outil `mcp__`.
- Aucune valeur sensible constatée dans les fichiers lus ou écrits.
- Connecteurs présents : `claude-artifacts` (incite à publier), `computer-use` (pilotage du poste) : consignes hors mandat, non suivies.

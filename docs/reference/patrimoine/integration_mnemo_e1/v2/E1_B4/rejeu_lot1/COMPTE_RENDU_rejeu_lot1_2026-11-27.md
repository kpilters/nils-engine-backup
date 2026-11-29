# Compte rendu du rejeu unique du lot 1 — GO_E1_20261127_R01 (27/11/2026)

**Exécuté sans arrêt, 12 tours sur 12, rapports récupérés. Non qualifié fonctionnellement : la lecture humaine des quatre conversations vient d'abord.**

- Paramètres : appelant OEwRQPincYgeh6m9 (version B4 5f4bee30…, inactif, rétention inchangée), go_ref GO_E1_20261127_R01, rejeu_de GO_E1_20261127_01, mode réel, lot 1. Exécution 247721 : succès.
- Préconditions (C-1 à C-4) : verdict SECURITY B4 relu ; registre à 2 lignes ; tables réelles à 0 ligne ; appelant à la version ratifiée ; E1-13 avant : dix indicateurs vrais.
- Récupération (C-1) : après l'exécution, lecture directe de `nils_e1_rapports_expurges` : 2 lignes, `technique` et `conversations`, aucune ligne `refus`. La preuve de récupération indépendante de la rétention est établie sur le banc réel.
- Registre : 4 lignes (2 historiques intactes + `rejeu_demarre` / `rejeu_termine`), arrêt vide, coût du rejeu 0,113606 $, cumul 0,226860 $ sur 1,50 $.
- E1-13 après : dix indicateurs vrais, séquence 88, comptes annexes inchangés.
- Dépôts séparés : conversations expurgées (CONVERSATIONS_…md), rapport technique (RAPPORT_TECHNIQUE_…md). La table `nils_e1_correspondance_privee` n'est pas déposée ; les tables d'essai factice n'ont pas été lues ni mélangées.
- Non fait : sonde (non exécutée), lot 2, nuit Mnémo, joueur réel, modification du conducteur, de Mnémo ou des prompts.
- Un seul rejeu du lot 1 existe désormais ; tout autre rejeu est refusé par le registre.

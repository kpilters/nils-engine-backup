# Versement de la passation GraphRAG EOS v1 (GR-01 bis, 03/12/2026)

Copie de travail de la passation, préparée selon l'avis SECURITY (`preparation/GRAPHRAG/SEC-DEPOT.md`).
Statut : **à relire par SECURITY avant tout commit**. Aucune installation, exécution ni import n'est autorisé par ce versement.

## Contenu
- 60 fichiers de la passation : 53 copiés à l'identique, 7 expurgés.
- `MANIFESTE_SHA256.txt` : empreinte de chaque copie et mention `identique` ou `expurge`.
- Ce fichier.

## Expurgations
- `sql_deployes_eos/migrations/20261116203031_kg_reglage_branchement.sql` : un identifiant de compte de test (ligne 14 de l'original) remplacé par `COMPTE_TEST_FICTIF_NON_REEL` ; une ligne de commentaire ajoutée en tête (la ligne devient la 15e).
- Documents `00`, `01`, `02`, `04`, `05`, `06` : mention en tête ; repères `<REF_EOS_PROD>`, `<REF_EOS_RECETTE>`, `<ID_WORKFLOW_CONSEIL_DE_JEU>`, `<ID_DRIVE_nn>` (même repère pour un même identifiant), `<ID_DRIVE_TRONQUE>` (identifiants abrégés).
- Document `06` : identifiant du dossier Mnémo (Hermes) retiré.

## À savoir
- Les originaux restent hors dépôt et ne sont pas modifiés.
- Les mentions « sans donnée personnelle » et « texte exact » de la passation ne valent pas telles quelles pour cette copie (voir SEC-DEPOT, B1 et N3).
- L'export n8n (identique) n'est pas expurgé : SECURITY l'a jugé commitable tel quel.
- Les empreintes portent sur les fichiers de travail ; l'effet d'une conversion de fins de ligne au commit n'a pas été vérifié.

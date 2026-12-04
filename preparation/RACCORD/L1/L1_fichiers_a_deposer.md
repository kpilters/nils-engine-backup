# RAC-L1 : fichiers de code à déposer par le Product Owner

v1, 04/12/2026, ATHÉNA. **Statut : proposé.** Dépôt sous `C:\NILS\depot_cartes\skills\` (hors Git ; dossier absent à ce jour d'après un listage de noms). Aucun agent n'écrit ni ne copie ces fichiers.

## 0. À savoir avant

Pour les enveloppes, **il n'existe aucun fichier à copier trouvé dans `05_SKILLS` ni dans NILS LEGACY**. La source à l'octet est le workflow n8n : le Product Owner l'ouvre, choisit « Télécharger », sans l'exécuter, le publier ni l'enregistrer, puis range le fichier sous le chemin indiqué, sans le rouvrir dans un éditeur qui le réécrirait.

## 1. À déposer maintenant

| N° | Source | Chemin complet de destination | Raison |
|---|---|---|---|
| F1 | n8n, `RvwcQD6bSA8aaGms` (NILS — Compétence Calendrier v0.1 (banc)) | `C:\NILS\depot_cartes\skills\calendrier\RvwcQD6bSA8aaGms.json` | rang 1 : consignes et schéma des filtres, recoupement, gabarit et boutons à reprendre à l'octet (RAC-D3 ; L1-2) |

## 2. À déposer ensuite (rien ne les attend pour le Calendrier)

| N° | Source | Chemin complet de destination | Raison | Quand |
|---|---|---|---|---|
| F2 | n8n, `1SHVmSS8rM9r1AfZ` (DATA v0.1, recette) | `C:\NILS\depot_cartes\skills\analystes\1SHVmSS8rM9r1AfZ.json` | cible `data` d'« Appels » ; dire si `data.analyse_carte` y est (RAC-A1, CAP-INV B-2) | préparation de l'analyse |
| F3 | n8n, `BaAmCopTnRFMWLun` (Débrief v0.1, recette) | `C:\NILS\depot_cartes\skills\analystes\BaAmCopTnRFMWLun.json` | cible `debrief` ; paramètres et refus d'écriture à constater | idem ; ne conditionne rien |
| F4 | n8n, `fWz91XXZS0W4rt09` (Mérite v0.1, greffée) | `C:\NILS\depot_cartes\skills\merite\fWz91XXZS0W4rt09.json` | valeurs de la fiche, intentions, forme de `resultat`, gabarit (RAC-M1). Dépôt pour lecture : **ne lève pas** le blocage SECURITY ; rien n'est exécuté | préparation du Mérite |

## 3. Conditionnels : seulement après la décision nommée

| N° | Chemin complet source | Destination | Raison | Condition |
|---|---|---|---|---|
| F5 | `G:\Mon Drive\NILS LEGACY\02_EXPORTS_JSON\PPrM2XhXmlwYd4Qk_Orchestrateur_v2.9.56_PROD_f9eb6d1d.json` | `C:\NILS\depot_cartes\skills\merite\` (même nom) | seul lieu connu de l'interprète Mérite (LEG-0014, P0) | L1-4 décidé et avis SECURITY (export de production). Dossier tiré de la fiche 01, nom de l'inventaire ; **présence non vérifiée** (aucun JSON vu par mes listages). Empreinte déclarée au 28/11 : `c3153a44a85ac09d2369666eb96306ccd537a6863f27b53b168e2bf0ebf074dc` |
| F6 | n8n, `kZQ1Qde4850tASFL` (Mérite fiche détaillée) | `C:\NILS\depot_cartes\skills\merite\kZQ1Qde4850tASFL.json` | capacité reportée | quand elle entrera au périmètre ; désigne des tiers : avis SECURITY |

## 4. Nécessaire à la recette mais hors de cette liste

- **Définitions SQL du Calendrier** (`nils_calendrier`, `compagnon.lieu_resoudre`, dépendances) : sans elles, pas de recette fidèle. L'étude ATLAS-E04 les situe sous `G:\Mon Drive\NILS SHARED\05_SKILLS\EXPORT_DEFINITIONS_PROD_LOT1_v1\`. Dossier non listé ni tenté (refusé par le réglage) : **noms de fichiers inconnus**. Reste soumis à SEC-RAC-S1 G13 (comptage et décision). Aucune copie en bloc.
- Objets de cartes et de débrief : demande à CORE (annexe de CAP-INV), dépôt distinct.

## 5. À ne pas déposer

Banc T1 `N4Lp8WaGiwurqiAc` et Constructeur T1 (identifiants réels) ; bancs Mérite `wMDq3mYIcrxv8t8g`, G `eVwAdsnr8Oh22iRU` et greffe `6qGI9hb2wvTfa45k` (le gabarit est déclaré copié dans les capacités) ; DATA et Débrief de banc (`wRuzDjpfpylqZNIz`, `h4pBQovD4tcNz3jc`, données réelles possibles) ; les trois workflows historiques d'analyse de cartes ; `G:\Mon Drive\NILS SHARED\05_SKILLS\service_fiche_merite.py` (motifs de secret comptés, non lu) ; scripts SQL et simulations de `05_SKILLS` (aucun besoin établi pour ces raccordements) ; tout export d'exécutions.

## 6. Contrôles avant qu'un agent lise un fichier déposé

1. Par le Product Owner : `pinData` vide ou absent et `staticData` vide ou nul. Sinon, ne pas déposer.
2. Par le Product Owner : aucune clé, jeton, mot de passe ni adresse de personne en clair. Un nom de credential est admis ; une valeur ne l'est pas. Au doute, ne pas déposer.
3. Les originaux F1 et F4 visent la production [D] : une adresse ou référence de projet peut y figurer. Ces fichiers restent hors Git et ne sont ni recopiés ni cités dans le dépôt.
4. Empreintes : le Product Owner calcule le SHA-256 de chaque fichier et les range dans `C:\NILS\depot_cartes\skills\SHA256_SKILLS.txt`, avec la date de mise à jour affichée par n8n.
5. Par le premier agent lecteur : comptage RC-DP sur le fichier nommé ; un motif positif non justifiable arrête.
6. Écart de version : si la date n8n est postérieure à celle de `L1_sources.md`, la description est à revérifier sur le fichier.

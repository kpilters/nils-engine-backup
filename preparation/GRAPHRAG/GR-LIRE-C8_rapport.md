# GR-LIRE-C8 : lecture de `C8GrPyxjt2ZQcyGs` en recette (GO GR-A ; D-230, D-256)

03/12/2026. HÉPHAÏSTOS, mandat ZEUS. Autorisation : `SEC-PUB-C8.md` §0 à §1 et §5 (P-1), jusqu'au 10/12/2026 inclus. Lecture seule. [V] vérifié ici ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## 1. Empreintes avant lancement [V]

Un appel `Get-FileHash -Algorithm SHA256` par fichier de la copie principale. Les quatre sont égales au mandat et au §2 de `SEC-PUB-C8.md`.

| Fichier | SHA-256 |
|---|---|
| `outils\appels_publier.ps1` | `faea36fcaebb1e0905d8935657341ea010491402e3d2c507bebb6261ad8028a6` |
| `outils\appels_publier_commun.ps1` | `1047785405c869572c2944a425a464478c9f812df78920572e04278c4bc7d550` |
| `outils\appels_lire_commun.ps1` | `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` |
| `outils\n8n_acces_commun.ps1` | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` |

La copie principale est sur `main` [D : mandat et état git fourni à l'ouverture ; aucune commande git lancée].

## 2. Lancement unique [V]

`outils\appels_publier.ps1 -Mode lire -Cible C8GrPyxjt2ZQcyGs`. Code de sortie : **0**.

Sortie complète :

```
outil appels_publier.ps1 sha256=faea36fcaebb1e0905d8935657341ea010491402e3d2c507bebb6261ad8028a6
outil appels_publier_commun.ps1 sha256=1047785405c869572c2944a425a464478c9f812df78920572e04278c4bc7d550
outil appels_lire_commun.ps1 sha256=faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d
outil n8n_acces_commun.ps1 sha256=d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78
C8GrPyxjt2ZQcyGs publie=non brouillon_differe=sans_objet callerPolicy=workflowsFromSameOwner callerIds=absent etat=6f677736bf76cb5a24a4b33713ffd864364d9b538e6041446a925ff9dc60f146
succes=all erreur=absent manuelles=absent progression=absent connecteur=true cles_reglages=executionOrder,callerPolicy,availableInMCP,saveDataSuccessExecution,executionTimeout autres_cles=0
conditions_non_remplies=aucune
lancement_ayant_ecrit=non
```

## 3. Lecture du résultat

| Objet | Valeur affichée |
|---|---|
| Publication | non |
| Empreinte d'état | `6f677736bf76cb5a24a4b33713ffd864364d9b538e6041446a925ff9dc60f146` |
| `callerPolicy` / `callerIds` | `workflowsFromSameOwner` / absent |
| Conservation | succès `all` ; erreur, manuelles, progression : absents |
| Connecteur (`availableInMCP`) | `true` |
| Noms de réglages | `executionOrder`, `callerPolicy`, `availableInMCP`, `saveDataSuccessExecution`, `executionTimeout` ; autres : 0 |
| Conditions non remplies | aucune |
| Lancement ayant écrit | non |

- **Types de nœuds : l'outil ne les affiche pas.** L'absence de `TYPE_DE_NOEUD_NON_ADMIS` et de `CREDENTIAL_POSTGRES_NON_CONFORME` indique que les contrôles du §1 bis de la notice passent sur l'état lu [I, d'après la notice ; code non relu ici]. La liste effective des nœuds, leurs paramètres et la valeur de `executionTimeout` restent [NV].
- Les réglages actuels sont ceux d'avant publication : connecteur ouvert, conservation des succès `all`, politique par propriétaire. Ils concordent avec ceux que la notice (§1 bis) rapporte de la copie du 03/12.

## 4. Conditions de `SEC-PUB-C8.md` §5

- P-1 : les quatre lignes `outil … sha256=` en tête de sortie sont égales au §2 [V].
- P-4 : `lire` récent avec `conditions_non_remplies=aucune` [V]. La revue SECURITY de la définition correspondant à cette empreinte reste à faire.
- P-3, P-5, P-6 : hors de ce mandat, non examinées. Aucune publication n'est autorisée par ce rapport.

## 5. Périmètre et écarts

- Actions : lecture de `SEC-PUB-C8.md` et de `APPELS_PUBLIER_LISEZMOI.md`, quatre empreintes, un lancement `lire`, écriture de ce rapport. L'empreinte de la notice n'a pas été recalculée (non demandée).
- Aucune écriture ni publication sur n8n, aucun autre workflow lu, aucun commit, aucun refus d'outil. Aucune clé ni hôte dans la sortie. Journal de l'outil non relu [NV].
- Des notices de serveurs `claude-artifacts` et `computer-use` ont été injectées en cours de session ; hors mandat, non suivies.
- Écart : aucun constaté.

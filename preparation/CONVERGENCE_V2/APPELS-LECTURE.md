# APPELS-LECTURE : lancement unique du lecteur « Appels »

HÉPHAÏSTOS, mandat ZEUS, GO 3 ; D-162 (phrase C+D, point 1), D-166. Rien commité, branche inchangée.

**Outils mcp__** : aucun outil `mcp__` ne figure parmi mes fonctions appelables ; des notices de serveurs MCP ont été injectées en cours de session, aucune suivie.

## 1. Contrôles avant lancement (vérifiés)

| Contrôle | Résultat |
|---|---|
| Branche, HEAD | `main`, `acc5040` |
| `git status --short outils` | vide |
| `outils\appels_lire.ps1` | `3da1c62513f43cd02d0412d0e633599ab71a87109c2529489b36278f7dc87aef` (égal à SEC-V2-C1_avis §1) |
| `outils\appels_lire_commun.ps1` | `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` (égal) |
| `outils\n8n_acces_commun.ps1` | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` (égal) |
| Lancement antérieur | aucun relevé : `C:\NILS\journaux\appels` absent, aucune entrée dans `C:\NILS\apports\APPELS` |

Verdict QUALYS et fusion (conditions 1 et 2 de SECURITY) : déclarés par le GO D-166 et le message du commit `acc5040` ; rapport QUALYS non relu par moi.

## 2. Lancement

Une fois, sans aucun paramètre : `& C:\NILS\nils-engine\outils\appels_lire.ps1`. **Code de sortie : 0** (quatre copies écrites). Aucune relance, aucune autre opération n8n, aucun refus d'outil.

Console :

```
outil appels_lire.ps1 sha256=3da1c62513f43cd02d0412d0e633599ab71a87109c2529489b36278f7dc87aef
outil appels_lire_commun.ps1 sha256=faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d
outil n8n_acces_commun.ps1 sha256=d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78
QsgMYbHgIoSNeYG2 publie=oui brouillon_differe=non callerPolicy=workflowsFromAList callerIds=crSYXfMwpLb9zhEN etat=1c7130fff1974c7d5e6506393581ff665570a0849ea64db6e3814a20ca11cef7
QsgMYbHgIoSNeYG2 fichier_sha256=b84cd50c9a5872e463d077bfd4c76dd12ad638cc0ec851319c6345b616e733d9
C8GrPyxjt2ZQcyGs publie=non brouillon_differe=sans_objet callerPolicy=workflowsFromSameOwner callerIds=absent etat=6f677736bf76cb5a24a4b33713ffd864364d9b538e6041446a925ff9dc60f146
C8GrPyxjt2ZQcyGs fichier_sha256=41540bbcbf622d5b139e9ee07665e6c9413e3bbd7cc400b8daa1e97ada1550c6
ahNoCB9QJL9cEMRG publie=non brouillon_differe=sans_objet callerPolicy=absent callerIds=absent etat=51ae53dce62b23bea566707511b1a77e1849f8d1e7a200753dabc340b87a3667
ahNoCB9QJL9cEMRG fichier_sha256=eaae17d3a3fbc99a74148bbc3cc343081a438d1928ad81e123a8005307211533
sTxAGrW9Zt5mpnQn publie=non brouillon_differe=sans_objet callerPolicy=workflowsFromAList callerIds=QsgMYbHgIoSNeYG2 etat=abf49d359581b054d6954c81fec9599ff21ccbd3b77865c0461f145fedcf9aeb
sTxAGrW9Zt5mpnQn fichier_sha256=df5311fd4c7739c1f51a33aa6a43405779c10ca1920c56d18509da190bfad96f
code_de_sortie=0
```

(`code_de_sortie` : ligne ajoutée par la commande d'appel.)

## 3. Fichiers déposés (hors dépôt)

Dossier : `C:\NILS\apports\APPELS\lecture_20261203T010551466Z`

| Fichier | Octets | SHA-256 (rendu par l'outil) | Publication |
|---|---|---|---|
| `QsgMYbHgIoSNeYG2.json` | 22011 | `b84cd50c9a5872e463d077bfd4c76dd12ad638cc0ec851319c6345b616e733d9` | publié, sans brouillon différent |
| `C8GrPyxjt2ZQcyGs.json` | 17921 | `41540bbcbf622d5b139e9ee07665e6c9413e3bbd7cc400b8daa1e97ada1550c6` | non publié |
| `ahNoCB9QJL9cEMRG.json` | 15589 | `eaae17d3a3fbc99a74148bbc3cc343081a438d1928ad81e123a8005307211533` | non publié |
| `sTxAGrW9Zt5mpnQn.json` | 10391 | `df5311fd4c7739c1f51a33aa6a43405779c10ca1920c56d18509da190bfad96f` | non publié |

Journal : `C:\NILS\journaux\appels\appels_journal.jsonl`, quatre lignes `resultat=ok`, états et empreintes identiques à la console (lu).

## 4. Limites

- Copies **non ouvertes** ; empreintes non recalculées hors de l'outil (il les relit sur disque après écriture, d'après son code) ; noms et tailles relevés par listage.
- Aucun motif de secret signalé par l'outil ; détection réduite, ce qui ne prouve pas l'absence. Second contrôle des copies par SECURITY encore dû, sur mandat (SEC-V2-ACCES §5.1).
- « Une seule fois » : règle de mandat. Ce lancement est consommé.

# RAPPORT APP-3 : profil de rejeu `redaction` et CAMP-QR-02 pour v0.4.2-r

Mandant ZEUS, GO 3, 30/11/2026, responsable DEVOS. Branche `eng/v042r`. K3-8 (D-103). **Non qualifie, non fusionne.**

## Noeuds de l'appelant modifies (re-import necessaire)

JSON de l'appelant : sha256 `1be3d328ddbafaf7b0112bff94ea7ea008e7732b50114cd4b005fd44eec346d9` (14 noeuds, 5 de code).

| Noeud | Etat | Nouvelle empreinte |
|---|---|---|
| Garde campagne | modifie (profil `redaction`) | `3b243a27674d7f8740006cbab872983f91048cf2d293607c9641cd24492bf011` |
| Parametres | modifie (`CAMP-QR-02` -> `ENV-QUALYS`) | `a75a9b7a702019aa1f07bf5b4244a42e27ce1c5e0ee5ed7ebe64c02bd5778a51` |
| Preparer l'appel, Entree du conducteur, Mesurer | inchanges | (voir `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt`) |

## Contenu

- **Profil `redaction`** = `controle_contexte`, `selection_v04`, `redaction_v04`, `savoir_modele_v04`, `mesures_latence_v04`. Verifie dans `engine/conducteur/V04_2R/src/drapeaux.js` (lecture seule) : aucun des trois nouveaux drapeaux n'est dans `BANC_SEUL` ni `NON_LIVRES` ; `savoir_modele_v04` exige `redaction_v04` (present). L'appelant joue de toute facon en chaine `banc` (Preparer l'appel, inchange). Pas de `chiffres_v04` : `eval` reste le seul profil qui l'allume, RB-22.4 inchangee. Sans identite (liste fermee des champs).
- **`CAMP-QR-02.json`** : 15 scenarios copies de `CAMP-QR-01.json` (32 tours par passe, egalite verifiee par test), passes `R1`, `R2`, `R3` en `redaction` et `T1-demo_selection` (temoin) ; `candidat_attendu` `nils.conducteur@0.4.2-r-cand`, `drapeaux_version_attendue` `nils.v04.drapeaux@5` ; ENV-QUALYS, enveloppe du fichier 5 USD. `qualification/banc_qr/reserve/` non lu. Genere par `construire_campagnes.js` (bloc ajoute ; les trois autres fichiers de campagne sortent identiques).
- **`-SimulationSeule`** : 4 passes, **128 tours, estimation 1.408 a 3.456 USD** (passes `redaction` seules : 96 tours, 1.056 a 2.592 USD). Aucun reseau.
- **`dialoguer.ps1`** : `-Profil redaction` et `/profil redaction` admis (liste et aide). `eval` reste refuse. `CAMP-DIALOGUE-KRIS` reste declaree sur v0.4.1 (le dialogue ne controle pas la version).
- **Fiche 05** : etape 12 ter (import de v0.4.2-r `0da0d185...56e0`, changement de `conducteur_id`, retour arriere). **Note** : une ligne APP-3 en section 6.

## Tests

`node tests_hors_ligne_campagne.js` (Node `C:\NILS\outils-externes\node-v22.22.3\node.exe`) : **341 OK, 0 echec** = 330 existants + 11 nouveaux (profil, coherence avec drapeaux.js @5, identite refusee, appel du conducteur, table des enveloppes, fichier QR-02, simulation, rejeu sur faux conducteur v0.4.2-r, refus v0.4.2 et @4, dialoguer). Reproduction : `cd preparation\K2\campagnes` puis la commande.

## Ecarts, limites

- **Un attendu existant modifie, sur mandat** : le test « APP-2 : profil eval = ... les trois profils existants sont inchanges » enumerait la liste fermee des profils (`demo,demo_selection,eteint,eval`). Ajouter le profil demande par la mission la fait echouer par construction ; j'y ai ajoute `redaction` (seule modification, le reste de la condition est identique). A confirmer par QUALYS.
- Test existant complete aussi : `CAMP-QR-02` ajoutee a la table de test `CAMP_ENV` (harnais).
- Non execute : import n8n, webhook reel, LLM, rejeu reel de CAMP-QR-02. Le comportement de `mesures_latence_v04` dans les traces n'est pas exploite par `Mesurer` (hors perimetre).
- Fichiers non suivis d'autres agents : non indexes.

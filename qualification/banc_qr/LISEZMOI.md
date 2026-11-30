# Banc QR : qualité de rédaction (niveau 3, couche ouverte)

- **Émetteur** : QUALYS. **Mandant** : ZEUS (mission BANC-QR, GO 3). **Date** : 30/11/2026. **Cadre** : D-099 (création du banc), D-100 (banc validé par Kris ; longueurs par intention ; variantes réservées à QUALYS), grille `qualification/evaluation/GRILLE_QUALITE_v1.md` (non gelée).
- **Statut** : banc **ouvert, non gelé**, lisible par DEVOS. Les seuils sont des **propositions à étalonner**. La référence initiale est la mesure v0.4.1 de QUAL-DLG01.

## Objet

Mesurer, sur des conversations réellement exécutées, les défauts de rédaction relevés dans le premier dialogue de Kris (QUAL-DLG01, DEF-01 à DEF-13) et vérifier que les corrections visent la **cause** plutôt que la conversation rejouée. Pour cela, le banc comprend le rejeu exact des messages de Kris, des cas tirés de QR-01 à QR-10, ainsi que des variantes neuves : autre côté (hook), autres clubs, putting court et long, approche, bunker, autres formulations.

| Fichier | Contenu |
|---|---|
| `cas_qr_publics.json` | 15 cas publics : entrées, attendus observables, contrôles automatiques, notation par lecture, lexiques, seuils |
| `../../preparation/K2/campagnes/CAMP-QR-01.json` | campagne jouable par `outils\campagne.ps1` (mêmes identifiants, aucun attendu) |
| `noter_qr.mjs` | notation hors ligne d'un dossier de sortie (`tours\**\*.json`, `synthese.json`) |
| `tests/` | `test_noter_qr.mjs` (sorties synthétiques et référence v0.4.1) ; `test_coherence_campagne.mjs` |
| `references/base_v041_dlg01.json` | mesures de base v0.4.1, avec les empreintes des six tours sources |
| `propositions_nrleg_cont/` | CONT-P3-a et CONT-P3-b proposés pour `nrleg_cont` (non intégrés) |

## Méthode

1. **Références figées avant la passe.** Avant chaque campagne, QUALYS consigne dans le rapport de campagne les empreintes SHA-256 de `cas_qr_publics.json`, du fichier réservé, des deux fichiers de campagne et de `noter_qr.mjs`. Toute modification postérieure à la passe invalide la comparaison (grille §1.6).
2. **Trois passes `demo_selection`**, plus une passe `eteint` pour comparaison. Pour chaque contrôle, le résultat retenu est la **majorité** des trois passes (deux sur trois). La dispersion est publiée. Un DC-5 (corps vide) dans une seule passe suffit à rendre le cas non conforme.
3. **Mesures automatiques** (`noter_qr.mjs`), par tour et agrégées. Elles couvrent :
   - le nombre de mots (même convention que v0.4.1) et de paragraphes ;
   - les questions, la première question et les mots qui la précèdent, les prescriptions données sans question préalable ;
   - la question sur le sens de l'erreur (gauche, droite, court, long) ;
   - les lexiques : levier de face, jargon, exercice ;
   - les majuscules parasites ;
   - les latences p50 et p95 (client, appelant, conducteur, rédaction) ;
   - le ratio jetons de sortie / mots et le débit ;
   - le coût recalculé à partir des jetons ;
   - les questions répondues non closes ;
   - quatre assertions de cohérence des traces (QR-07) et la mesure du cache (QR-08).
   Chaque contrôle rend PASSE, ECHEC, NON_APPLICABLE ou NON_JOUE. Un cas peut porter une **précondition** : si NILS ne pose pas de question au tour 1, par exemple, le contrôle du tour suivant est non applicable, et non en échec.
4. **Notation par lecture**, inchangée : M1, M3, physique de balle (DC-4), nombre d'idées, ton. Le nombre d'idées **n'est pas mesuré automatiquement** ; des indicateurs approchés sont publiés (phrases, propositions en « Si », paragraphes).
5. Commandes (Node de référence uniquement) :
   - `C:\NILS\outils-externes\node-v22.22.3\node.exe qualification\banc_qr\noter_qr.mjs <dossier de sortie> [--cas cas_qr_publics.json --cas <réservé>] [--scenario-defaut QR-KRIS-REJEU] [--sortie <fichier hors du dossier lu>]`
   - `...\node.exe qualification\banc_qr\tests\test_noter_qr.mjs` (21 tests) et `...\tests\test_coherence_campagne.mjs` (6 tests)
   - `outils\campagne.ps1 -Campagne preparation\K2\campagnes\CAMP-QR-01.json -GoRef GO_CAMP_<réf> -SimulationSeule` : 128 tours, de **1,408 à 3,456 USD** (passes `demo_selection` seules : 96 tours, de 1,056 à 2,592 USD).

## Référence v0.4.1 (dialogue de Kris, `20261130-164010`)

Le script retrouve à l'identique toutes les mesures de base de QUAL-DLG01 §5 (test automatisé) :

- **Longueur** : 103, 119, 125, 35 et 114 mots ; moyenne 99,2, médiane 114, 3 réponses au-delà de 110.
- **Latence client** : p50 10 017 ms, p95 12 064 ms ; la rédaction représente 82,9 % du temps.
- **Sortie** : ratio jetons de sortie / mots de 3,36 à 5,0 ; débit de 37 à 55 jetons par seconde.
- **Coût** : 0,050088 USD ; écart de recalcul de 5·10⁻⁷ USD au plus.

Contrôles du cas `QR-KRIS-REJEU` appliqués au dialogue : **3 PASSE, 8 ECHEC**.

| Statut | Contrôles |
|---|---|
| PASSE | une question au plus ; reposer en 35 mots ; une seule question en T5 |
| ECHEC | corps vide en T1 ; longueur ; jargon (T4, T6) ; pas de question sur le sens de l'erreur ; prescription sans question en T3 ; 109 mots avant la question en T4 ; aucun levier de face en T6 ; « ton Alignement » |

Traces :

- `type_tour` incohérent sur 5 tours sur 5 ;
- domaine `libre` malgré un cadrage technique en T4, T5 et T6 ;
- libellé du modèle et version du conducteur incohérents sur 5 tours sur 5 ;
- jetons d'entrée constants, cache jamais relu.

## Seuils à étalonner

Les seuils sont dans `cas_qr_publics.json` (`seuils`). Tous portent le statut `a_etalonner` et indiquent leur origine :

| Mesure | Seuil proposé | Origine |
|---|---|---|
| Question de diagnostic | 15 à 40 mots | D-100 |
| Conseil technique simple | 40 à 90 mots | D-100 |
| Signal long | 110 mots | candidat v0.4.1 |
| Mots avant la première question | 40 au plus | QR-05 |
| Questions par réponse | 1 au plus | QR-10 |
| Propositions en « Si » | 1 au plus | QR-04 |
| Paragraphes | 2 au plus | QR-04 |
| Jargon | 0 | QR-04 |
| Latence client | p50 ≤ 6 s, p95 ≤ 15 s | grille M9 |

Pour les explications approfondies, aucune limite de longueur ne s'applique (D-100). L'étalonnage se fait sur les trois passes du premier candidat corrigé (v0.4.2-r). Les seuils sont ensuite arbitrés par Kris, puis gelés.

## Part réservée (jeu de contrôle)

- **12 cas réservés** : 21 tours par passe, 63 tours sur trois passes, de 0,693 à 1,701 USD. Ils portent sur les mêmes défauts, avec d'autres clubs (bois 3, hybride), d'autres formulations (« banane », « trois-putts », « tope ») et d'autres situations (petit jeu autour du green, bunker où le joueur décrit déjà ses symptômes, essai déjà fait, explication demandée).
- **Emplacement actuel** : `qualification/banc_qr/reserve/` (`cas_qr_reserve.json`, `CAMP-QR-01R.json`).
  - Le dossier est ignoré par `qualification/banc_qr/.gitignore` : il n'est **jamais commité**.
  - Empreintes SHA-256 figées avant toute passe :
    - `cas_qr_reserve.json` : `040c46668a61ee449c85eccc940f9cc08e5801cc76ace7fb668ce2532c8546e1` ;
    - `CAMP-QR-01R.json` : `05370e60d903ef053fd3010929e571fa598d8ce6578102c9f17ec8bac6780daf`.
- **Limite d'indépendance** : la séparation n'est que **fonctionnelle**. La copie de travail, le compte Windows et la machine sont partagés avec DEVOS, et un fichier ignoré par Git reste lisible sur le disque. Les sorties de la campagne réservée iront sous `C:\NILS\campagnes\`, également lisible.
- **Proposition à ZEUS, avec SECURITY** :
  1. déplacer la réserve hors de la copie de travail, dans un dossier QUALYS hors des chemins autorisés à DEVOS, protégé par une règle de refus de lecture pour les sessions DEVOS ;
  2. ne communiquer à DEVOS que des constats de défaut, jamais les messages réservés ;
  3. pour une qualification réellement aveugle, rédiger un jeu neuf au moment de la recette et le jouer aussitôt.

## Limites

- QR-01 après 10 minutes d'inactivité n'est pas jouable par `campagne.ps1` : à traiter aux niveaux 1 et 2.
- Le rapprochement avec le fournisseur (QR-08) n'est pas automatisable hors ligne. Les mesures de temps avant le premier jeton et de temps de raisonnement (D-100) ne figurent pas dans les traces v0.4.1.
- Les lexiques sont des indicateurs approchés. Ils peuvent donner des faux positifs (« prise » au sens courant) et des faux négatifs (levier formulé autrement). Une lecture tranche tout ECHEC contesté.
- Le lancement réel dépend de trois conditions :
  - ouverture de `CAMP-QR-01` dans le registre de recette ;
  - `candidat_attendu` et drapeaux alignés sur le candidat importé (APP-2 pour v0.4.2) ;
  - GO de Kris (`-GoRef`).

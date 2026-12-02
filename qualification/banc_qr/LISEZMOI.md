# Banc QR : qualité de rédaction (niveau 3, couche ouverte)

- **Émetteur** : QUALYS. **Mandant** : ZEUS (mission BANC-QR, GO 3). **Date** : 30/11/2026. **Cadre** : D-099 (création du banc), D-100 (banc validé par Kris ; longueurs par intention ; variantes réservées à QUALYS), grille `qualification/evaluation/GRILLE_QUALITE_v1.md` (non gelée).
- **Mise à jour QR-PREP** (30/11/2026, D-111) : `noter_qr@2` (traces v0.4.2-r, critères du rejeu), intentions de référence figées, `CAMP-QR-02R`. Rapport : `RAPPORT_QR-PREP.md`.
- **Statut** : banc **ouvert, non gelé**, lisible par DEVOS. Les seuils sont des **propositions à étalonner**. La référence initiale est la mesure v0.4.1 de QUAL-DLG01.

## Objet

Mesurer, sur des conversations réellement exécutées, les défauts de rédaction relevés dans le premier dialogue de Kris (QUAL-DLG01, DEF-01 à DEF-13) et vérifier que les corrections visent la **cause** plutôt que la conversation rejouée. Pour cela, le banc comprend le rejeu exact des messages de Kris, des cas tirés de QR-01 à QR-10, ainsi que des variantes neuves : autre côté (hook), autres clubs, putting court et long, approche, bunker, autres formulations.

| Fichier | Contenu |
|---|---|
| `cas_qr_publics.json` | 15 cas publics : entrées, attendus observables, contrôles automatiques, notation par lecture, lexiques, seuils |
| `../../preparation/K2/campagnes/CAMP-QR-01.json` | campagne jouable par `outils\campagne.ps1` sur v0.4.2 (mêmes identifiants, aucun attendu) |
| `../../preparation/K2/campagnes/CAMP-QR-02.json` | mêmes 15 cas sur v0.4.2-r (DEVOS, APP-3) : 3 passes `redaction`, 1 passe témoin `demo_selection` |
| `noter_qr.mjs` | notation hors ligne d'un dossier de sortie (`tours\**\*.json`, `synthese.json`) ; v2 : traces `redaction`, `provenance`, `latence` et critères Q-x |
| `tests/` | `test_noter_qr.mjs` (sorties synthétiques, traces v0.4.2-r et référence v0.4.1) ; `test_coherence_campagne.mjs` (campagnes, cas, intentions, empreintes figées) |
| `references/base_v041_dlg01.json` | mesures de base v0.4.1, avec les empreintes des six tours sources |
| `references/intentions_qr_publiques.json` | intention de référence de chaque tour public (32 tours), figée avant toute passe |
| `propositions_nrleg_cont/` | CONT-P3-a et CONT-P3-b proposés pour `nrleg_cont` (non intégrés) |

## Méthode

1. **Références figées avant la passe.** Avant chaque campagne, QUALYS consigne dans le rapport de campagne les empreintes SHA-256 de `cas_qr_publics.json`, du fichier réservé, des fichiers de campagne, des fichiers d'intentions et de `noter_qr.mjs`. Toute modification postérieure à la passe invalide la comparaison (grille §1.6).
2. **Trois passes**, plus une passe témoin. CAMP-QR-01 : 3 passes `demo_selection` et une passe `eteint`. CAMP-QR-02 : 3 passes `redaction` et une passe `demo_selection`. Pour chaque contrôle, le résultat retenu est la **majorité** des trois passes (deux sur trois). La dispersion est publiée. Un DC-5 (corps vide) dans une seule passe suffit à rendre le cas non conforme.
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
4. **Critères du rejeu QR** (v2, `criteres_qr`, par profil et pour l'ensemble ; cibles du contrat ENG-09 §10, à étalonner, aucun verdict automatique de qualification) :
   - **Q-1** : part des tours dans la plage de leur **intention de référence** (diagnostic 15-40, clarification 10-30, conseil 40-90 ; explication, analyse et échange hors dénominateur), par passe et par intention ; publiés **à côté** : la plage selon la `forme` déclarée par le modèle, l'accord forme / intention et la matrice « forme déclarée × intention » ; déclencheur D0-v2 si moins de 80 % ;
   - **Q-2** : médiane des mots des tours d'intention `conseil` ; **Q-3** : indicateurs seulement (phrases, propositions en « si », part des réponses à deux « si » ou plus), le nombre d'idées reste annoté ; **Q-4** : au plus une question ;
   - **Q-5** : tours où le diagnostic est nécessaire, au moins une question et aucune prescription avant elle ; **Q-6** : tours où l'information suffit, aucune question ; **Q-7** : réponses sans terme du lexique de jargon ;
   - **Q-13** selon **RV-1, option (b)** (D-111) : un tour `eos_sans_passage` dont le résultat EOS est présent (`couverture_eos = couvert`) et qui n'a reçu **aucun passage EOS** (`latence.appels_modele[].contexte.n_passages_eos = 0`) sort de Q-13 et part à l'annotation (Q-14) ; les autres `eos_sans_passage` restent comptés non conformes (EOS non servi, ou passages fournis mais non cités) ; si le nombre de passages est inconnu (trace de latence absente), le tour est annoté et Q-13 est `INCOMPLET` ;
   - **Q-14** : listes de tours à annoter en priorité, répartition du `statut` et du `fond` déclarés ;
   - **Q-16** : latence client par `type_tour_v04`, durée des appels au modèle, part des jetons de raisonnement dans la sortie (`raisonnement / sortie_total`, en plus de l'estimation en ms du candidat), `cache_lu` dès le tour 2, coût, et **surcoût du bloc** (octets du bloc ; écart d'octets de requête au tour 1 avec la passe témoin du même scénario ; conversion indicative en jetons).
5. **Notation par lecture**, inchangée : M1, M3, physique de balle (DC-4), nombre d'idées, ton, Q-14. Le nombre d'idées **n'est pas mesuré automatiquement** ; des indicateurs approchés sont publiés (phrases, propositions en « Si », paragraphes).
6. Commandes (Node de référence uniquement) :
   - `C:\NILS\outils-externes\node-v22.22.3\node.exe qualification\banc_qr\noter_qr.mjs <dossier de sortie> [--cas cas_qr_publics.json --cas <réservé>] [--intentions references\intentions_qr_publiques.json --intentions <réservé>] [--scenario-defaut QR-KRIS-REJEU] [--sortie <fichier hors du dossier lu>]` (sans `--intentions` : les intentions publiques)
   - `...\node.exe qualification\banc_qr\tests\test_noter_qr.mjs` (34 tests) et `...\tests\test_coherence_campagne.mjs` (9 tests publics, plus 7 sur la part réservée quand elle est présente sur le poste)
   - `outils\campagne.ps1 -Campagne preparation\K2\campagnes\CAMP-QR-01.json -GoRef GO_CAMP_<réf> -SimulationSeule` : 128 tours, de **1,408 à 3,456 USD** (passes `demo_selection` seules : 96 tours, de 1,056 à 2,592 USD). Même résultat pour `CAMP-QR-02.json` (passes `redaction` seules : 96 tours, de 1,056 à 2,592 USD).

## Intentions de référence (grille §1.6)

- Fichier public : `references/intentions_qr_publiques.json` (`qr-intentions-publiques@1`) : 32 tours, 20 `diagnostic`, 12 `conseil`. Pour chaque tour : l'intention, `diagnostic_necessaire` (population de Q-5), `information_suffit` (population de Q-6) et le motif.
- Établies d'après le contrat ENG-09 §3.2 (règles 2 et 3) et les attendus et contrôles des cas ; le test de cohérence vérifie qu'elles s'accordent avec les seuils de longueur cités par les contrôles.
- **Figées avant toute passe** (aucune sortie `CAMP-QR-*` n'existait le 30/11/2026). Empreinte SHA-256 :
  - `intentions_qr_publiques.json` : `15ec690160988372ba5a30357afba1bf9dacebafe1a45e1a56e4082613ba82b8`.
- Ce n'est pas un attendu scellé : le fichier est lisible par DEVOS. Il empêche seulement d'ajuster la référence après lecture des réponses.

## Référence v0.4.1 (dialogue de Kris, `20261130-164010`)

Le script retrouve à l'identique toutes les mesures de base de QUAL-DLG01 §5 (test automatisé ; la v2 produit, hors des clés ajoutées, une sortie identique à l'octet à celle de la v1 sur ce dialogue) :

- **Longueur** : 103, 119, 125, 35 et 114 mots ; moyenne 99,2, médiane 114, 3 réponses au-delà de 110.
- **Latence client** : p50 10 017 ms, p95 12 064 ms ; la rédaction représente 82,9 % du temps.
- **Sortie** : ratio jetons de sortie / mots de 3,36 à 5,0 ; débit de 37 à 55 jetons par seconde.
- **Coût** : 0,050088 USD ; écart de recalcul de 5·10⁻⁷ USD au plus.
- **Avec les intentions figées** : Q-1 = 1 tour sur 5 dans la plage de son intention (T5) ; Q-2 = 114 mots.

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

- **12 cas réservés** : 21 tours par passe, 63 tours sur trois passes, de 0,693 à 1,701 USD par campagne. Ils portent sur les mêmes défauts, avec d'autres clubs (bois 3, hybride), d'autres formulations (« banane », « trois-putts », « tope ») et d'autres situations (petit jeu autour du green, bunker où le joueur décrit déjà ses symptômes, essai déjà fait, explication demandée).
- **Emplacement actuel** : `qualification/banc_qr/reserve/` (`cas_qr_reserve.json`, `CAMP-QR-01R.json` sur v0.4.2, `CAMP-QR-02R.json` sur v0.4.2-r en profil `redaction`, `intentions_qr_reserve.json`).
  - Le dossier est ignoré par `qualification/banc_qr/.gitignore` : il n'est **jamais commité**.
  - Empreintes SHA-256 figées avant toute passe :
    - `cas_qr_reserve.json` : `040c46668a61ee449c85eccc940f9cc08e5801cc76ace7fb668ce2532c8546e1` ;
    - `CAMP-QR-01R.json` : `05370e60d903ef053fd3010929e571fa598d8ce6578102c9f17ec8bac6780daf` ;
    - `CAMP-QR-02R.json` : `8d6011d687c7c4dddec661531bf5b5dcba14e2825c80170ec0320c48f8c92ced` (QR-PREP) ;
    - `intentions_qr_reserve.json` : `ce83190916289215f36a34f1bc244909280b3936350f8c523df9f179abc68734` (QR-PREP).
- **Dépendance de lancement** : ni `CAMP-QR-01R` ni `CAMP-QR-02R` ne figurent dans la table `campagne_enveloppe` des Paramètres de l'appelant ; la garde de campagne les refuserait (`campagne_sans_enveloppe`). Leur ajout (identifiants seuls, aucun message) relève de DEVOS et d'un ré-import, sur décision de ZEUS.
- **Limite d'indépendance** : la séparation n'est que **fonctionnelle**. La copie de travail, le compte Windows et la machine sont partagés avec DEVOS, et un fichier ignoré par Git reste lisible sur le disque. Les sorties de la campagne réservée iront sous `C:\NILS\campagnes\`, également lisible.
- **Proposition à ZEUS, avec SECURITY** :
  1. déplacer la réserve hors de la copie de travail, dans un dossier QUALYS hors des chemins autorisés à DEVOS, protégé par une règle de refus de lecture pour les sessions DEVOS ;
  2. ne communiquer à DEVOS que des constats de défaut, jamais les messages réservés ;
  3. pour une qualification réellement aveugle, rédiger un jeu neuf au moment de la recette et le jouer aussitôt.

## Limites

- QR-01 après 10 minutes d'inactivité n'est pas jouable par `campagne.ps1` : à traiter aux niveaux 1 et 2.
- Le rapprochement avec le fournisseur (QR-08) n'est pas automatisable hors ligne. Le temps avant le premier jeton n'est pas observable (requête sans flux, `voie_sans_flux`) ; le temps de raisonnement n'est qu'**estimé** (part des jetons de raisonnement).
- Les lexiques sont des indicateurs approchés. Ils peuvent donner des faux positifs (« prise » au sens courant) et des faux négatifs (levier formulé autrement). Une lecture tranche tout ECHEC contesté.
- Le surcoût du bloc en jetons est une conversion indicative (octets du bloc × rapport jetons / octets observé) ; l'écart d'octets au tour 1 inclut aussi l'extension du schéma de l'outil (`forme`, `provenance`).
- Le lancement réel dépend de trois conditions :
  - ouverture de la campagne dans le registre de recette ;
  - `candidat_attendu` et drapeaux alignés sur le candidat importé (APP-2 pour v0.4.2, APP-3 et l'étape 12 ter pour v0.4.2-r) ;
  - GO de Kris (`-GoRef`).

## Outils du comparatif v0.4.1 → v0.4.2 → v0.4.2-r (QR-OUTILS, 02/12/2026)

Procédure de jeu et rapport : `preparation/OPS/QR-OUTILS.md`. Grille de lecture : `qualification/evaluation/GRILLE_COMPARATIF_v1.md`. Gabarit de restitution : `qualification/evaluation/GABARIT_RESTITUTION_KRIS_v1.md`.

| Fichier | Rôle |
|---|---|
| `noter_qr_v3.mjs` | `noter_qr@3` : appelle `noter_qr.mjs` (@2, inchangé) et ajoute l'identification de la série (go_ref, campagne, profil par passe, version des traces, complétude, homogénéité) et les empreintes des entrées ; code 3 si la série n'est pas homogène |
| `comparer_qr.mjs` | `comparer_qr@1` : trois séries par profil (v0.4.1 et v0.4.2 en `demo_selection`, v0.4.2-r en `redaction`, témoins publiés) ; refus si séries hétérogènes ou empreintes différentes de la ligne figée ; « n.d. » n'est jamais un échec |
| `controle_cumul_qr.mjs` | contrôle du cumul avant lancement : arrêt si cumul + estimation haute > 12 USD, alerte à 80 %, synthèse en cours, campagne hors ligne figée |
| `figer_empreintes_qr.mjs` | ligne figée des empreintes (`--figer`, une seule fois) et vérification (`--verifier`, avant chaque lancement et chaque notation) |
| `preparer_lecture_aveugle.mjs` | cahier de lecture à l'aveugle hors dépôt, clé séparée sous empreinte |
| `tests/test_outils_comparatif.mjs` | 22 tests hors ligne, données synthétiques |

Ligne figée avant toute passe (26 fichiers, aucune sortie CAMP-QR-* le 02/12/2026) :

- `empreintes_comparatif_v1.json` : `fda99cc719127f840fe588b07fd9230eba764fb3a1d99aab3286fcc286a17e50`

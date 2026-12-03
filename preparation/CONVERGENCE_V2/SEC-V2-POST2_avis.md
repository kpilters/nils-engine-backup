# SEC-V2-POST2 : contrôle après coup de R1 et R2, condition 1 des tours

03/12/2026. SECURITY, mandat ZEUS, GO 3 ; D-173, D-178, D-183, D-184 ; `SEC-V2-PUB_avis.md` §5.4 et §6. Branche `main`, tête `e426969`. Aucun accès à n8n ni à une base, rien commité, aucune configuration modifiée. [V] vérifié ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

**Connecteurs** : aucun outil `mcp__` dans mes fonctions. Notices injectées (`claude-artifacts` : publier sans demande ; `computer-use` : contrôler le poste), hors mandat, non suivies.

## 0. Avis

| Objet | Avis |
|---|---|
| R1, publication des fiches | **CONFORME** à D-173 (R1) et D-183 |
| R2, publication de la mémoire | **CONFORME** à D-173 (R2), D-178 et D-183 |
| Restauration | **possible** au vu des préalables de l'outil ; exécution réelle [NV] |
| Condition 1 du §6 | **REMPLIE** (étape 1 : `SEC-V2-POST` ; étape 3 en code 0 ; présent contrôle) |
| Tours R1 (v0.4.2-r par l'appelant) | **AUTORISÉS** sous le §6 et le §3 ci-dessous, après GO écrit de ZEUS |
| Tour mémoire | **BLOQUÉ** tant que les préalables du §6.5 ne sont pas constatés (APP-4 vu partiel, D-172) |
| Tours par l'emplacement stable | **BLOQUÉS** (inchangé) |

## 1. Contrôle après coup

- **Empreintes** [V recalculées] : journal `9f7a67d1…f22c` ; sauvegardes `2b86a975…d17` (fiches) et `11859405…eed6` (mémoire), égales au rapport et aux lignes `avant_ecriture`. Sept outils égaux au §5.1 ; `git diff --quiet main -- outils` : code 0.
- **Séquence** [V traces locales] : lecture fiches 07:16:51, écriture 07:17:06-07, lecture mémoire 07:17:17, écriture 07:17:31-32 (UTC) ; codes 0, aucun refus, états égaux au §5.2 ; une écriture par cible ; aucune ligne de restauration ni de relance. `lister` journalisé à 07:16:42 et 07:17:42, aucune opération `n8n_acces` postérieure à 07:16 hormis ces deux-là.
- **Marqueurs** [V] : `GO_APPELS_D162_E01`, `GO_PUB_R1_E01`, `GO_PUB_R2_E01` consommés ; `publication_<cible>.ecrit` pour les deux cibles ; `GO_PUB_R1_R01`, `GO_PUB_R2_R01` libres ; aucun marqueur de relance.
- **État publié** [V recalcul hors ligne] : à partir de chaque sauvegarde, j'ai reconstruit l'état attendu (fiches : les réglages posés par l'outil ; mémoire : aucun changement ; puis `active` vrai et version publiée égale à la version). Les empreintes obtenues sont **égales** à `b0a29afb…1acb` et `6236dcdf…928e`. Donc nom, nœuds, connexions, version inchangés ; fiches : appelant « Appels » seul, conservation et connecteur coupés, aucun autre réglage touché ; mémoire : réglages et appelant inchangés, `connecteur=true` (accepté, D-178).
- **Limite** : ces empreintes viennent de la relecture faite par l'outil. Statuts HTTP et lignes de console [D]. État de l'instance à cette heure [NV].
- **Restauration** [V] : sauvegardes présentes, empreintes égales ; état non publié de la bonne cible ; consignées au journal ; empreinte d'état égale à l'état d'avant écriture ; références R01 libres ; couverte par le texte de Kris (D-183). Réserves : lire l'état d'abord ; sur les fiches, retour possiblement partiel (code 4, D-177) ; un refus du contrôle automatique reste possible [NV] : arrêt et **Kris informé immédiatement** (D-183).
- **Secrets** [V motifs] : 0 motif dans les deux sauvegardes (contrôle de l'outil, contenu non affiché), dans le rapport et dans les commits `1ea8ffa` et `e426969` ; aucun hôte ni texte de fiche vu dans le rapport. Un motif ne prouve pas l'absence.
- **Périmètre** [V] : `e426969` = `DECISIONS.md`, `ETAT.md`, rapport ; fichiers non suivis non examinés.

## 2. Le précédent E0-H1 suffit-il ?

**Pour la mécanique, oui** (publier le candidat, ouvrir l'appelant, jouer, fermer). **Seul, non** :

- `-MaxTours` vaut 0 par défaut, soit aucun plafond de l'outil.
- `campagne.ps1` continue après une première erreur et après une interruption de conversation [V code] ; le §6.6 exige l'arrêt.
- Un refus de sous-workflow a laissé HTTP 200 et des traces muettes (E0-H1 §4) : le script ne s'arrête pas.
- La limite de trois tours n'est imposée par aucun outil ; `campagne.ps1` ne refuse pas une référence déjà utilisée.
- Les fiches sont désormais publiées : un écart ouvre le retour du §5.3.

## 3. Ce que ZEUS écrit dans le GO des tours

| Rubrique | Contenu |
|---|---|
| Fondement | D-173 R1 (« au plus trois tours »), D-178, D-184, `SEC-V2-PUB` §6, présent avis ; HÉPHAÏSTOS seul ; recette |
| Références | neuves, une par lancement : `GO_CAMP_V2R1_A`, `_B`, `_C` ; simulation `GO_CAMP_V2R1_SIM`. Jamais `GO_CAMP_E0H1_*` |
| Campagne | fichier temporaire hors dépôt, sur le modèle `CAMP-QR-02_E0H1_un_tour.json` : nom `CAMP-QR-02`, `candidat_attendu` v0.4.2-r, `drapeaux@5` ; simulation préalable en code 0 |
| Enveloppe | **`ENV-QUALYS`** : c'est celle de `CAMP-QR-02`, et la garde exige l'égalité. Une autre supposerait un autre nom inscrit ou une table modifiée, non couvert ici. Cumul 5,878354 sur 15 [D registre via E0-H1 ; NV depuis] ; trois tours estimés 0,033 à 0,081 USD ; plafonds inchangés. Informer QUALYS de l'imputation |
| Passe | une seule passe `redaction`, répétition 1 |
| Nombre | **trois au total, échecs et refus compris** ; **un tour par lancement** (`-MaxTours 1`, un scénario d'un message, `-Scenarios` si le fichier en porte plusieurs). Sessions donc distinctes ; messages synthétiques, sans donnée personnelle. Aucun tour mémoire dans ce GO |
| Fenêtre | un seul `ouvert_jusqu_au`, ISO 8601 avec décalage, **30 minutes au plus** après le `modifier` d'ouverture, valeur reportée au rapport ; aucune prolongation. `campagnes_ouvertes` = `CAMP-QR-02` seule ; `conducteur_id` = v0.4.2-r ; `CAMP-DIALOGUE-KRIS` non ouverte |
| Préalables | aucun `campagne.ps1` ; `lister` : nos workflows tous inactifs ; candidat lu avant `publier`, conforme à `v042r_apres_variante.json` (empreinte du fichier de référence égale à `e9633d4d…fc43` [V ce jour]) ; nouveau `lire` de l'appelant. Si ZEUS veut l'état des fiches et de la mémoire : `appels_publier -Cible` en lecture, attendus `b0a29afb…` et `6236dcdf…` |
| Entre deux tours | lire la seule exécution du conducteur de ce tour : appel vers « Appels » ni refusé ni en erreur. HTTP 200 ne suffit pas. Ne pas ouvrir les exécutions de l'appelant (D-113) ni les exécutions réservées. Exécution non identifiable ou illisible : pas de tour suivant |
| Arrêt | premier refus ou première erreur, outil compris : plus de tour, aucune relance, aucune autre voie ; fermeture |
| Fermeture | appelant dépublié d'abord, puis candidat ; appelant remis en état (valeurs trouvées avant la fenêtre) ; fichiers portant le chemin du webhook supprimés ; `lister` : tous inactifs ; fiches et mémoire peuvent rester publiées |
| Retour | au moindre écart sur les fiches ou la mémoire : §5.3, `GO_PUB_R1_R01` ou `GO_PUB_R2_R01`, une fois par cible ; blocage : Kris aussitôt |
| Traces | statuts, codes, comptes, coût ; aucun texte de fiche au dépôt ni dans un message |

D-183 ne couvre pas les tours : ils reposent sur D-173 R1. Les commandes de publication du candidat et de l'appelant peuvent être refusées par le contrôle automatique [NV] : arrêt et retour à Kris.

## 4. Réserves et nature des garanties

**Bloquantes** : tour sans GO écrit de ZEUS reprenant le §3 et les conditions 2 à 8 du §6 ; plus d'un tour sans lecture intermédiaire ; quatrième tour ; tour mémoire ; emplacement stable ; mode connecteur maintenu.

**Non bloquantes** : effet réel de la publication à l'appel [NV] ; état de l'instance non relu depuis 07:17 UTC ; `connecteur=true` sur la mémoire (accepté) ; un processus `dialoguer.ps1` signalé par E0-H1 §5, état actuel [NV] ; réserves non bloquantes de `SEC-V2-PUB_avis.md` §7.

| Nature | Contenu |
|---|---|
| Imposé par nos outils | référence de publication à usage unique, état attendu, sauvegarde vérifiée avant retour ; forme `GO_CAMP_`, `-MaxTours` s'il est passé |
| Imposé par la recette [D note de l'appelant] | campagne ouverte, enveloppe et plafond, échéance (7 jours au plus) |
| Règle de mandat seulement | trois tours, un par lancement, 30 minutes, arrêt à la première erreur, lecture intermédiaire, HÉPHAÏSTOS seul, sort des textes |
| Non vérifiable ici | console HTTP ; marqueurs et journaux modifiables par le même compte Windows ; accès MCP d'instance |

**Couverture** : journal « Appels », marqueurs, deux sauvegardes (calculs et motifs par les fonctions des modules, chargées sans clé ni réseau), deux lignes du journal `n8n_acces`, noms des sorties de campagne du jour, fichier temporaire E0-H1 (lu par le shell et non par Read : écart de méthode de ma part, sans secret). Aucune recherche d'accès aux corpus réservés ou à Hermes. Aucun refus d'outil. Un avis BLOQUÉ est un veto de gouvernance ; seul Kris l'arbitre.

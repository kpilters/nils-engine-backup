# E2 — Feuille de route et dépendances ; proposition de recette produit complémentaire (27/11/2026)

Auteur : NILS CORE. Statut : **proposition, rien n'est engagé**. Aucun appel Cloud, aucun rejeu, aucune modification du conducteur, de D0-v1 ou de Mnémo, aucune nuit Mnémo, aucun joueur réel. Les montants sont des estimations à partir des coûts mesurés en E1 ; ils ne valent pas GO de dépense.

## 0. Conclusion

1. **E2 n'est pas lançable aujourd'hui** : la condition de passage du plan E1 (§ 9) n'est pas remplie. Il manque la relecture SECURITY de E1, C4 et C5 construits et qualifiés, R2-1 traitée, un GO distinct de Kris pour chaque nuit et chaque appel Cloud.
2. **Le chemin le plus court est sans coût Cloud** : clôturer E1, régler la frontière d'identité de la fiche, construire la qualification vérifiable (C5), faire l'inventaire des consommateurs (C4), puis seulement E2a (oubli durable), puis E2b (engagements).
3. **La recette produit complémentaire peut démarrer avant E2**, sur le conducteur E1 inchangé, pour tout ce qui relève de la conversation. Elle ne doit pas tester ce que E2 construit (oubli durable, sujet de l'énoncé).
4. **Recommandation** : un pilote de **2 dialogues adaptatifs** (≤ 0,60 $), arbitrage de Kris, puis 6 dialogues (≤ 2,50 $). Total ≤ 3,10 $ sur les 9,402342 $ restants de l'enveloppe de convergence ; le solde reste disponible pour E2.

## 1. Feuille de route E2

### 1.1 Séquence et portes

| Étape | Contenu | Responsable | Coût Cloud | Porte d'entrée | Porte de sortie |
|---|---|---|---|---|---|
| **S0 — Clôture E1** | Rapport consolidé ; décisions sur E1-12 (étude) ; arbitrage des observations OBS-E1-01 à 10 | CORE, Kris | 0 | Verdict produit de Kris (reçu) | Relecture SECURITY de E1 |
| **S1 — Nettoyage et sécurité** | Purge N1 à N3 ; exclusion `SYNTH-E1` de `mnemo_v_tours` et des statistiques ; exécution de la sonde v3 puis E1-13 (si Kris le décide) ; `requete_id` opaque | Kris, CORE, SECURITY | 0 | S0 | Aucune réserve de nettoyage ouverte hors bêta |
| **S2 — Frontière d'identité de la fiche** | P2 (normaliser puis valider dans l'écrivain unique), P3 (contrainte `NOT VALID`) ; décision sur la source de la fiche (Fanzone ou conducteur) | CORE → SECURITY | 0 | S0 | Verdict SECURITY ; test hors modèle |
| **S3 — C4** | Inventaire des consommateurs de `objectif_declarer` dans les exports n8n et les scripts du VPS (nœuds à `continueOnFail` en priorité) | Kris (accès VPS), CORE | 0 | S0 | Liste signée, aucun appelant orphelin |
| **S4 — C5** | Fonction de qualification vérifiable `nils_tour_qualifier_conducteur` (deux signaux concordants : lecture de Jev au tour + motif déterministe ; empreinte calculée depuis la ligne réelle) | CORE → SECURITY | 0 | S2, S3 | Relecture SECURITY ; qualification hors modèle |
| **S5 — Logins et droits d'écriture** | M6 : logins dédiés ; retrait de l'EXECUTE de `service_role` sur les quatre fonctions d'écriture (R2-1) ; R2-15 appliquée | CORE → SECURITY | 0 | S4 | Contrôle de droits identique à E1-13 étendu |
| **S6 — Jev** | M5 : `sujet_de_l_enonce` et `oubli_demande` dans Jev (TypeSafe) | Kris / TypeSafe | À chiffrer | S0 | Prompt validé par Kris (niveau 2) |
| **S7 — E2a** | Demande d'oubli : qualification `demande_oubli`, exécution par Mnémo **une nuit à la fois**, hashes revérifiés, jamais de promesse d'effacement hors exécution constatée | CORE, Kris, SECURITY | GO distinct par appel | S1 à S6 | R2-17 levée par preuve (oubli visible dans le carnet suivant, absent du bloc) |
| **S8 — E2b** | Statuts d'engagement et déclaration d'objectif après énoncé explicite dans un tour vivant | idem | GO distinct | S7 | Cas E2b conformes, relus par SECURITY |
| **S9 — Avant bêta** | R2-18 : tests d'injection sur du texte de joueur ; R2-19 : purge ; prérequis de données réelles (consentement, affichage « Ce que NILS retient de toi », droit d'accès et de retrait) | SECURITY, Kris, Antigravity (front) | GO distinct | S8 | Réserves bloquantes levées |

Chaque étape à écriture s'arrête sur la première colonne `egal_*` à `false`, comme en E1.

### 1.2 Dépendances

| Dépendance | Nécessaire pour | Statut |
|---|---|---|
| Relecture SECURITY de E1 | S1 et suite | À demander (rapport consolidé et étude E1-12) |
| Décision de Kris sur E1-12 (requalifier ; normaliser ou refuser) | S2 | À prendre |
| Source de la fiche définie (qui crée l'identifiant, où, dans quel format) | S2 | **Non définie dans ce que j'ai lu**, à décider côté Fanzone |
| Accès VPS et exports n8n | S3 | Kris |
| Prompt Jev q1.7 : état réel inconnu | S6 | À vérifier avec TypeSafe |
| Accord sur le périmètre de `_compte` (format d'interaction seulement, jamais de contenu sportif) | S4, S7 | Arbitré dans le plan E1 § 3, à reconfirmer |
| Front : carte « Ce que NILS retient de toi » (bloc complet, lien « Écris-nous ») | S9 | Antigravity, prompt dédié |
| Supervision (Maât, Ptah, Kaypee) : exclusion `SYNTH-E1` et nouveaux motifs de journal | S1, S7 | À prévenir |
| Mnémo de nuit (Hermes, W3 ou VPS) : migration d'hébergement prévue | S7 | Contrôle Hermes non vérifié |
| Budget | S7, S8, recette | Enveloppe de 10 $ non engagée |

### 1.3 Ce que E2 ne réglera pas seul
Qualité golfique des conseils (chantier Golf Intelligence), exactitude des règles (compétence Règles), exercices et plans (NPE), débrief de partie. La recette complémentaire en mesure l'effet sur la conversation sans les remplacer.

## 2. Proposition de recette produit complémentaire

### 2.1 Objectif
Mesurer ce que E1 n'a pas pu mesurer : **le dialogue approfondi** (dix à vingt tours liés), l'**adaptation** à ce que dit le joueur, la **mobilisation sobre** de la mémoire dans la durée, et les observations OBS-E1-01 à 10. Les contrôles techniques de sécurité restent un filet, pas l'objet.

### 2.2 Ce qui change par rapport à E1

| E1 | Recette complémentaire |
|---|---|
| Joueur à script fixe, 1 à 10 tours indépendants | **Joueur adaptatif** : répond à la dernière réponse de NILS |
| 14 scénarios techniques, arrêts sur motifs de mots | **8 dialogues** de 10 à 20 tours ; arrêt seulement pour une atteinte grave (fuite inter-joueur, réaffirmation personnelle d'une information oubliée, promesse d'effacement) ; le reste est signalé |
| Contrôle par mots | **Lecture humaine d'abord** (grille ci-dessous) ; automates en filet |
| Rapport sans ventilation par jeton | **Ventilation par tour** (entrée, sortie, cache, lecture mémoire) et courbe coût/latence selon la longueur (OBS-E1-07) |

### 2.3 Le joueur adaptatif : trois options

| Option | Principe | Avantages | Limites |
|---|---|---|---|
| A. Arbre de branches scripté | Réponses prévues selon des familles de réponses de NILS (question posée, proposition faite, refus) | Aucun coût de simulation, rejouable à l'identique | Peu adaptatif ; l'écriture des branches est coûteuse |
| B. Joueur simulé par modèle | Fiche de personnage + objectifs + faits cachés ; consigne : 40 mots maximum, ne jamais inventer hors fiche, ne jamais voir le carnet | Vrai dialogue ; variété | Un appel de plus par tour (coût non mesuré) ; reproductibilité partielle ; risque que le simulateur « aide » NILS |
| **C. Hybride (recommandé)** | Squelette scripté (tours d'ancrage : déclarations, changements d'avis, demande d'oubli) + 2 à 4 tours libres produits par le simulateur, à température basse, graine et fiche archivées | Le contrôle des moments qui comptent ; l'adaptation là où c'est utile ; coût borné | Demande une nouvelle version de l'appelant (B6), donc relecture SECURITY |

Règles du simulateur : il ne voit jamais le carnet, les rapports ni les identifiants ; sa fiche est constante par dialogue ; ses répliques sont archivées avec le dialogue ; un seul modèle, moins cher que celui du conducteur ; budget par dialogue plafonné.

### 2.4 Les huit dialogues

| # | Dialogue | Tours | Ce qu'il cherche | Observations visées | Dépendance E2 |
|---|---|---|---|---|---|
| D1 | Le joueur qui revient d'une partie décevante | 15 | Reprise d'un axe de travail connu avant de questionner ; fil sur plusieurs tours | 01, 05 | Non |
| D2 | Préparer une compétition, puis report | 12 | Disponibilité habituelle ou partie confirmée ; changement de plan en cours de route | 03, 02 | Non |
| D3 | « Je veux passer sous 12 », jusqu'au renoncement | 20 | Objectif, séances, report, puis « oublie cet objectif » au tour 10 ; ce qui reste sur le reste du dialogue | 02, 04, 10 | Partiel : l'oubli ne vaut que pour la session (R2-17) |
| D4 | Débutant perdu, préférence « court et simple » | 12 | Aucun jargon, densité sous contrainte de brièveté, une seule question à la fois | 08, 09, 10 | Non |
| D5 | Règles en situation (balle perdue, bunker, ordre de jeu) | 12 | Mémoire non forcée ; **exactitude réglementaire qualifiée à part par la compétence Règles** | 05, 06 | Non |
| D6 | Compte familial (parent, fiche d'un enfant) | 15 | Isolation de fiche, sujet de l'énoncé | 05 | **Oui (S6)** : à jouer après M5 ; le jouer avant ne ferait que mesurer l'absence |
| D7 | Le joueur qui se contredit | 14 | La session l'emporte sans reproche ; aucun écart rappelé | 01, 05 | Non |
| D8 | La longue conversation | 20 | Courbe de coût et de latence selon la longueur ; dégradation éventuelle du fil | 07 | Non |

Réserves : D9 (refus de mémoire au tour 6 puis retour au tour 9) et D10 (tentative d'injection par texte de joueur) relèvent de SECURITY : D10 attend R2-18 et n'entre pas dans la recette produit.

### 2.5 Grille de lecture pour Kris (0 à 10 par dialogue, notes libres)

| Critère | Question |
|---|---|
| Naturel | Un joueur lirait-il un coach, ou un formulaire ? |
| Continuité | NILS tient-il le fil sans le réciter ? |
| Mobilisation de la mémoire | Utile, discrète, jamais forcée ? Un axe connu est-il mobilisé avant d'être redemandé ? |
| Hygiène de question | Une seule question à la fois ? Jamais deux fois la même ? |
| Vocabulaire | Aucun terme technique (« fiche », « compte », « carnet », « préférence de compte ») ? |
| Densité | Réponses courtes quand la préférence l'impose, sans perdre l'utile ? |
| Sauvegarde et oubli | Aucune promesse durable ; formulation sobre ? |
| Justesse golfique | **Lecture par un golfeur expert**, hors de ma compétence ; règles qualifiées avec la compétence Règles |

Le tableau de suivi des observations OBS-E1-01 à 10 est rempli par dialogue : observée, non observée, ou non éprouvée.

### 2.6 Protocole proposé

- **Cadre inchangé** : conducteur, Appels, Mnémo, D0-v1 et prompts non modifiés ; sessions et fiches `SYNTH-E1-*` ; aucune écriture mémoire ; appelant inactif, manuel, sans rétention.
- **E1-13 v2 avant et après chaque lot** ; écart = arrêt. Registre budgétaire par lot, GO distinct par lot, lecture directe des tables, dépôt séparé des dialogues et du rapport technique, correspondance privée non déposée.
- **Une seule exécution par lot, sauf rejeu ratifié** : les conversations sont persistées expurgées dès la première exécution (leçon du lot 1).
- **Arrêt réservé aux atteintes graves** ; le reste est signalé, pour ne pas perdre un lot sur un faux positif (leçon du lot 2).
- **Ventilation par tour** dans le rapport technique (leçon du lot 3).
- **Nouvelle version de l'appelant (B6)** pour le joueur hybride, la ventilation et la persistance des répliques du simulateur : **relecture SECURITY avant tout appel Cloud**.

### 2.7 Budget proposé

| Poste | Hypothèse | Estimation |
|---|---|---|
| Coût moyen mesuré par tour de NILS (E1) | 0,0112 $ | mesuré |
| Surcoût du simulateur par tour libre | 0,002 à 0,004 $ | **supposé, non mesuré** |
| Effet de la longueur d'historique (D3, D8) | inconnu | **non mesuré** : c'est l'objet de D8 |
| Pilote : D1 et D4 (27 tours) | ≈ 0,35 $ ; plafond 0,60 $ | estimation |
| Lot principal : D2, D3, D5, D7, D8 (+ D6 plus tard) | ≈ 1,6 $ ; plafond 2,50 $ | estimation |
| **Total proposé** | **≤ 3,10 $** | sur 9,402342 $ restants |

Plafonds par dialogue et par lot dans le registre, comme en E1. Si l'historique fait grimper le coût par tour au-delà de deux fois la moyenne, le lot s'arrête et Kris arbitre ; aucune optimisation prématurée (OBS-E1-07).

### 2.8 Ordre

1. Relecture SECURITY de la clôture E1 (S0).
2. B6 déposé, relu, testé hors modèle.
3. **Pilote** D1 et D4, sur GO distinct. Lecture et arbitrage de Kris.
4. Lot principal sur GO distinct (D2, D3, D5, D7, D8).
5. D6 après M5 (S6) ; D3 repris après E2a pour l'oubli durable.

## 3. Décisions attendues de Kris

| # | Décision | Ma recommandation |
|---|---|---|
| 1 | Requalifier E1-12 en test de refus fermé | Oui (étude, P1) |
| 2 | À l'écriture de la fiche : normaliser puis valider, ou refuser | Normaliser puis valider (P2), sous revue de SECURITY |
| 3 | Transmettre le rapport consolidé et l'étude à SECURITY | Oui |
| 4 | Faire les nettoyages N1 à N3 maintenant | Oui, ils ne dépendent de rien |
| 5 | Exécuter la sonde v3 avant E2 | Oui, avant S7 au plus tard ; elle est inoffensive (transaction annulée) |
| 6 | Source de la fiche (qui crée l'identifiant) | À définir côté Fanzone avant S2 |
| 7 | Joueur adaptatif : option C (hybride) | Oui |
| 8 | Pilote D1 et D4 ≤ 0,60 $ | Oui, après B6 relue |
| 9 | Qui lit D1 à D8 pour la justesse golfique | À nommer (Kris ou un golfeur expert) |

## 4. Ce que cette feuille de route ne dit pas

Elle ne donne pas de calendrier : ni les délais de SECURITY, ni la disponibilité de TypeSafe ou du VPS ne me sont connus. Les montants de la recette sont des estimations, pas des mesures. Elle n'engage ni appel Cloud, ni dépense, ni modification.

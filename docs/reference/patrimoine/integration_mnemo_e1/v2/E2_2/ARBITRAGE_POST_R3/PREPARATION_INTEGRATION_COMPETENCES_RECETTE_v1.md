# Préparation de l'intégration des compétences en recette — v1 (CORE, 28/11/2026)

**Objet.** Rendre appelables par le conducteur commun de recette les compétences qui y sont aujourd'hui bloquées. Ce document ne contient que les éléments nécessaires. Il n'est pas un audit. Il ne modifie aucun workflow.

**Sources.**
- Workflow Appels de recette `QsgMYbHgIoSNeYG2`, version `71b7a306`, lu le 28/11.
- Liste des workflows n8n (métadonnées).
- Décisions SKILLS du 25 au 26/11.
- Dossier post-R3 v1 §2.2.

**Statuts** : **[F]** fait vérifié · **[H]** hypothèse · **[R]** recommandation.

## 0. Constat [F]

Dans Appels de recette :
```
WF = { calendrier: null, data: '1SHVmSS8…', eos: 'C8GrPyxj…', recherche: null, debrief: 'BaAmCopT…', regles: null, merite: null }
```
- Motifs de blocage inscrits dans le code :
  - `non_isole_en_recette` pour Calendrier et Recherche ;
  - `ecriture_prod_non_isolee` pour Règles et Mérite (liste `ECRIVENT`).
- `eos.rechercher` est servi par une enveloppe de recette réduite à **15 fiches** (`ahNoCB9Q…`, manifeste GI v1.1), sans embedding ni LLM.
- Aucun repli vers la production n'est possible.
- Une version antérieure d'Appels (`d0GowTBp…`, v0.1.10) câblait Recherche et Débrief. Recherche a ensuite été retirée au profit de la règle d'isolement du 26/11 (13h13).

## 1. Fiches par compétence

### 1.1 Recherche joueurs et clubs

| Élément | Contenu |
|---|---|
| Contrat réutilisable | Enveloppe CC-1/CC-2 **v0.2 (banc)** `gBW2Fd98pOZDXGVC` : `joueurs.chercher`, `joueurs.resoudre`, `clubs.resoudre` ; filtre d'anonymat côté enveloppe ; identité revérifiée ; lecture seule ; **sans LLM** [F] |
| Dépendances | Données joueurs et clubs ; politique de visibilité et d'anonymat (`SECURITE_politique_visibilite_anonymat_v1_1`) ; règle « candidat clairement identifiable retenu, plusieurs plausibles : ne pas choisir à la place du joueur » [F] ; carte Q6 (`nils_requete`) à établir avec SKILLS avant toute nouvelle enveloppe [F] |
| Risque d'accès ou d'écriture | Lecture de données **nominatives** de production. Aucune écriture déclarée [F] |
| Besoin de recette | Copie pointant vers **FanZone Recette**, avec des joueurs et des clubs synthétiques couvrant les statuts d'anonymat (connu, inconnu, refusé) et les homonymes [R] |
| Appels indirects | Aucun [F] |
| Responsable | SKILLS (enveloppe) · SECURITY (anonymat, isolement) · CORE (branchement) |
| Conditions de qualification | Banc G existant (`eVwAdsnr…`) rejoué sur la copie de recette ; aucune divulgation d'un statut inconnu ; homonymes en clarification ; preuve de non-connexion à la production |
| Priorité | **1** : risque le plus faible, sans LLM ni écriture ; nécessaire aux questions Mérite et classement |

### 1.2 Calendrier (et départs)

| Élément | Contenu |
|---|---|
| Contrat réutilisable | **Compétence Calendrier v0.1 (banc)** `RvwcQD6b…`, copie à l'identique des 5 nœuds calendrier de l'agent de production ; banc T1 de 22 cas (`N4Lp8WaG…`) ; contrat CC-2 vérifié [F]. Arbitrage G5c : `departs_rechercher` à intégrer dans Calendrier [F] |
| Dépendances | Calendrier des compétitions (scraper FFGolf, import), départs (collecteur VPS), lien membre ↔ clubs (`fanzone_uuid`) ; `historique_calendrier` (6 derniers échanges) transmis par le conducteur [F] |
| Risque d'accès ou d'écriture | Lecture de données de production, dont des données personnelles (« mes compétitions », inscriptions, départs) ; écritures non déclarées, **à confirmer** [H] |
| Besoin de recette | Copie lisant **EOS ou FanZone Recette**, selon la table : calendrier synthétique, clubs liés et non liés, listes vides, ambiguïtés (reprendre les catégories du banc T1) [R] |
| Appels indirects | **1 appel LLM** (Haiku déclaré dans Appels : `MODELE_DECLARE.calendrier`) [F] ; à tarifer dans la garde (il n'est pas couvert aujourd'hui) |
| Responsable | SKILLS · SECURITY · CORE ; Golf Intelligence sans objet |
| Conditions de qualification | Banc T1 sur la copie ; garde budgétaire étendue à l'appel indirect (tarif Haiku dans `supervision.ia_tarifs`) ; étanchéité T7 (filtre membre = sceau, déjà dans Lire la réponse) |
| Priorité | **2** : usage fréquent et forte valeur ; un seul appel indirect à tarifer |

### 1.3 Mérites (et fiche détaillée)

| Élément | Contenu |
|---|---|
| Contrat réutilisable | **Compétence Mérite v0.1 (banc, greffée)** `fWz91XXZ…`, autour du nœud Format merite de la production ; **Mérite fiche détaillée v0.1 (banc)** `kZQ1Qde4…`, qui refuse hors banc tant que l'identité et l'anonymat ne sont pas branchés ; recette VPS R1 validée en lecture d'une fiche déjà en base ; banc Mérite compréhension v1.3 [F] |
| Dépendances | Schéma `merite` et fiches détaillées (scraper W3 et VPS) ; Recherche (1.1) pour les autres joueurs ; règles d'anonymat ; limites provisoires de récupération (5 joueurs par appel, 10 par heure) [F] ; état Mérite convergeant vers CORE [F] |
| Risque d'accès ou d'écriture | **Écriture en production** signalée (`ecriture_prod_non_isolee`) : à identifier avec précision par SKILLS (contexte de session Mérite, journal ou déclenchement VPS) [H]. Récupération dynamique VPS : effet externe |
| Besoin de recette | Copie dont les écritures de contexte vont dans une table de recette, ou sont neutralisées ; récupération VPS **coupée** en recette (fiches préchargées synthétiques) [R] |
| Appels indirects | Aucun LLM déclaré [F] ; récupération VPS à compter comme effet externe |
| Responsable | SKILLS · SECURITY (anonymat, écritures, VPS) · CORE |
| Conditions de qualification | Banc Mérite compréhension v1.3 et banc G ; aucune écriture de production (preuve avant et après) ; anonymat respecté sur les statuts inconnus |
| Priorité | **3** : forte valeur ; prérequis : 1.1 et la neutralisation des écritures |

### 1.4 Règles

| Élément | Contenu |
|---|---|
| Contrat réutilisable | **Compétence Règles v0.1 (banc)** `fs06y7Z7…`, enveloppe CC-1/CC-2 autour du sous-workflow de production **Règles v1.2** `kimEPAxK…` (actif), inchangé ; « texte validé gardé » [F] |
| Dépendances | Corpus des règles (EOS) ; sous-workflow v1.2 |
| Risque d'accès ou d'écriture | **Écriture en production** signalée (`ecriture_prod_non_isolee`) : nature à confirmer (journal ou cache des réponses) [H] |
| Besoin de recette | Copie du sous-workflow v1.2 dont les écritures sont redirigées vers la recette ou neutralisées, sans modifier la production [R] |
| Appels indirects | **1 appel LLM** (Sonnet déclaré) [F] ; à tarifer et à faire passer par la garde |
| Responsable | SKILLS · SECURITY · CORE · Golf Intelligence (justesse des règles) |
| Conditions de qualification | Banc G ; justesse réglementaire évaluée par GI ; aucune écriture de production ; coût indirect mesuré |
| Priorité | **4** : coût indirect le plus élevé, écritures à isoler |

### 1.5 Conseil de jeu complet

| Élément | Contenu |
|---|---|
| Contrat réutilisable | **Production** : sous-workflow Conseil de jeu v0.23.6 `v2SkjsYX…` (comprendre, décider, chercher, rédiger) sur le référentiel `conseil_fiches` ; bancs prototype et geste existants [F]. **Recette** : seulement 15 fiches GI par l'enveloppe EOS fiches [F] |
| Dépendances | Référentiel `conseil_fiches` et carte des liens ; base vidéos EOS ; norme des conseils ; décisions du fondateur sur la voix et le geste |
| Risque d'accès ou d'écriture | Journaux de production possibles [H] ; **double rédaction** : un moteur qui rédige lui-même, appelé par un conducteur qui rédige aussi [F, par construction] |
| Besoin de recette | Selon le mode retenu (F-5) : **(a)** compétence `conseil.decider` qui rend décision, levier et fiches citables, sans texte final, la rédaction restant au conducteur ; ou **(b)** moteur de rédaction distinct, appelé en voie directe [R : (a), pour garder une seule voix et une seule restitution] |
| Appels indirects | Ceux du moteur v0.23.6 (compréhension et rédaction), **à inventorier** ; en mode (a), seulement la part « décider » |
| Responsable | Propriétaire du moteur conseil de jeu (à confirmer) · Golf Intelligence · CORE |
| Conditions de qualification | Bancs prototype et norme rejoués en mode (a) ; comparaison à l'aveugle avec la production ; aucune régression de la qualité golfique |
| Priorité | **5** : arbitrage F-5 préalable |

### 1.6 EOS hors liste fermée

| Élément | Contenu |
|---|---|
| Contrat réutilisable | Compétence EOS v0.1 (recette) `C8GrPyxj…` : `eos.consulter` et `eos.exercices` déjà appelables ; `eos.rechercher` libre présent mais bloqué par `RECHERCHE_RECETTE_ACTIVE = false` (exception avant tout appel) [F] |
| Dépendances | Embeddings, base vidéos, manifeste GI ; garde du conducteur, qui gère déjà un `tarif_embedding_usd_par_million` (aujourd'hui `null`, donc refus) [F] |
| Risque d'accès ou d'écriture | Appel payant (embedding) ; lecture du savoir général (non personnelle) |
| Besoin de recette | Tarif d'embedding dans `ia_tarifs` ; activation du drapeau dans une **copie** de recette ; plafond dédié [R] |
| Appels indirects | 1 embedding par recherche [F] |
| Responsable | SKILLS · Golf Intelligence (pertinence) · CORE · Kris (budget) |
| Conditions de qualification | Pertinence des passages évaluée par GI ; coût mesuré et garde vérifiée |
| Priorité | **6** : arbitrage F-6 (budget) |

## 2. Ordre recommandé et parallélisme [R]

- **Ordre** : Recherche → Calendrier → Mérite → Règles → Conseil de jeu (après F-5) → EOS ouvert (après F-6).
- **Parallélisme** :
  - Recherche et Calendrier peuvent avancer **ensemble** : ils n'ont pas de dépendance mutuelle.
  - Mérite suit Recherche.
  - Règles est indépendant, mais demande d'isoler ses écritures.
- **Convergence** : une **nouvelle version** d'Appels de recette, puisque le gel actuel n'est pas touché, intègre les compétences au fil de leur qualification (phasing v2, C3 et CV-2).

## 3. Prérequis communs

1. **Mission SKILLS** (F-4) : SKILLS est en mode support depuis le 26/11.
2. **Données de recette** synthétiques représentatives dans FanZone Recette et EOS Recette, sans donnée réelle.
3. **Tarifs** Haiku, Sonnet et embedding dans `supervision.ia_tarifs`, et extension de la garde aux appels indirects tarifés. Aujourd'hui, tout appel indirect payant arrête le tour.
4. **Avis SECURITY** par compétence qui lit des données nominatives ou qui écrit.
5. **Aucune modification** de la production. Copies seulement.

## 4. Sollicitations ciblées des autres sessions

| Session | Question précise |
|---|---|
| SKILLS | Nature exacte des écritures de Règles et de Mérite ; carte Q6 (`nils_requete`) ; état de `departs_rechercher` |
| SECURITY | Avis sur les copies de recette de Recherche et Mérite (anonymat), et sur la neutralisation des écritures de Règles et Mérite |
| Golf Intelligence | Critères de justesse pour Règles et pour le conseil de jeu en mode (a) ; manifeste élargi pour EOS ouvert |
| Propriétaire du conseil de jeu | Inventaire des appels LLM de v0.23.6 et faisabilité du mode (a) |

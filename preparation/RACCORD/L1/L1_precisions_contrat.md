# RAC-L1 : précisions de contrat (responsabilités ENGINE et modules)

v1, 04/12/2026, ATHÉNA, mandat ZEUS. **Statut : proposé.** Intègre les précisions du Product Owner (D-407). **Prévaut sur `RAC-A1_contrat.md` et `RAC-A1b_complement.md` pour les seuls points nommés ici.** Aucun contrat gelé modifié, aucun code, aucun GO. Sources : `L1_sources.md`.

## 0. Verbatim de référence (D-407)

« ENGINE reste responsable de la compréhension globale, du routage et de la continuité conversationnelle. Les modules historiques conservent leurs traitements spécialisés. Le modèle utilisé par le Calendrier ne doit pas constituer une intelligence conversationnelle concurrente du conducteur commun. Le Mérite reste dans notre cible d'intégration, même s'il est temporairement indisponible dans la première Alpha. Nous privilégions la réutilisation des workflows existants. »

Le texte des propositions R-1 à R-4, approuvées avec ces précisions, n'a pas été trouvé dans les fichiers cherchés. Je n'en déduis rien : ZEUS dit si elles tranchent A-3 ou A-7.

## 1. Partage des responsabilités

| Objet | ENGINE (conducteur) | Module historique |
|---|---|---|
| Comprendre le tour, refus, émotion, clôture | seul | jamais |
| Choisir compétence et capacité, relancer, compléter | seul | jamais ; n'appelle aucune autre compétence conversationnelle |
| Sujet, historique, état, suivi | seul détenteur ; transmet le nécessaire à chaque appel | sans état conversationnel propre faisant foi |
| Traitement spécialisé (filtres, calcul, gabarit) | n'en réécrit rien | conservé |
| Réponse au joueur | assemble et sert ; sert un `texte_valide` autorisé sans le modifier | rend `texte_valide` et données ; ne dialogue pas |
| Précision manquante | la pose dans le fil | la signale (`partiel`, `manques`, `choix`) |
| Absence, refus, panne | le dit | rend un statut ; **aucun repli vers une autre chaîne conversationnelle** (le « Repli après Mérite » de production n'est pas repris) |

## 2. Modèle du Calendrier (précise `RAC-A1` §1, §3, §13 ; A-7)

« Aucun appel de modèle ajouté dans le conducteur » est maintenu. L'appel du Calendrier est un **lecteur de filtres** :

| N° | Exigence | Preuve attendue (RAC-D3, QUALYS) |
|---|---|---|
| M-a | au plus un appel par invocation, sans second essai ni enchaînement | `trace.appels_llm` à 0 ou 1 ; panne scriptée : aucun nouvel appel |
| M-b | entrée fermée : consignes et schéma de l'enveloppe, message, deux dernières questions du Calendrier fournies par ENGINE, repères de date nécessaires. Ni identité, ni état, ni mémoire, ni profil, ni réponses antérieures, ni autres domaines | relevé de la requête simulée, avec sentinelles dans chaque champ interdit |
| M-c | sortie : arguments de l'outil imposé seulement. Tout texte libre est ignoré | modèle scripté rendant du texte : jamais servi |
| M-d | recoupement déterministe conservé | filtre non dit par le joueur : supprimé |
| M-e | `intention` et `comprehension_ok` ne servent qu'au gabarit du module : ni routage, ni capacité, ni sujet, ni autre appel | sortie scriptée hors domaine : décisions du conducteur inchangées |
| M-f | modèle indisponible : `comprehension_absente`, repli sur les règles du message, dit dans `limites` | cas de panne |
| M-g | modèle réel dans `trace.modele`, tarif connu avant l'appel, sinon refus | cas sans tarif |

- **Option B** (appel dans la compétence, OpenAI de recette) est compatible avec ces exigences et reste recommandée. **Ouvert** tant que ZEUS n'a pas confirmé que Kris a tranché A-7.
- **Option A** (le conducteur lit les filtres) est écartée en v1 : elle déplace le traitement spécialisé dans ENGINE.
- `parametres.comprehension` (C-e) : **banc seulement** (`chaine[0]='banc'`). Hors banc : refus. ENGINE ne le remplit pas.

## 3. Continuité (précise `RAC-A1` §3 et `RAC-A1b` §2)

1. L'historique du Calendrier est fourni par ENGINE dans `contexte.historique_calendrier` [D 28/11]. Le module n'en conserve rien. Il filtre les filtres, il ne décide pas qu'une phrase est une suite : cela reste à ENGINE (règles de `RAC-A1b`).
2. `CONTRATS_CC1_CC2_v1` §1 ne décrit pas `contexte`. **Incohérence documentaire à porter à ZEUS** (A-6). Proposition : note constatant l'usage existant d'« Appels » ; nouvelle version de contrat seulement si ZEUS ou CORE l'exige. **Ouvert.**
3. **`session_id`** : « Appels » v0.1.13 construit le CC-1 du Calendrier sans lui [D 28/11]. L'identité de `RAC-A1` §3 l'exige. Il fait partie de la future version d'« Appels » (§9, point 2) ; l'enveloppe refuse sans lui. Le banc de composant le fournit.
4. **Boutons et suites du gabarit** : un choix envoie un message qui repasse par ENGINE. « Les 10 suivantes », « Par golf », « 18 trous », « Autour de moi » ne sont couverts de façon établie ni par la sélection gelée ni par `RAC-A1b` [H, non exécuté]. **Manque de continuité.** Critère : chaque libellé que le gabarit déposé peut émettre, envoyé après un tour Calendrier, appelle `calendrier.rechercher` ; sans tour Calendrier antérieur, aucun appel dû à cette règle. Proposition : liste fermée tirée du code déposé, hors nœud gelé, constante propre livrée `desactive`. **Ouvert (L1-2, ZEUS avec QUALYS).** À défaut : bouton non servi, écart publié.
5. « Autour de moi » : `parametres` reste `{ message }` en v1 ; sans position, le module le dit. Transmettre la position est **hors périmètre** (donnée de localisation, avis SECURITY).

## 4. Sorties et adaptations (précise `RAC-A1` §4 et §13)

- `texte_valide` du module : `{texte, garder, choix[], type_reponse}`.
- « Deux adaptations seulement » (`RAC-A1` §13) est **remplacé** : deux nœuds remplacés (C-a, C-b) et les petites adaptations nommées C-c (modèle tracé), C-d (`restitution_autorisee` booléen explicite sur **chaque** source, sans quoi la garde de `RAC-A1b` §5 ne sert rien), C-f (identité **avant** lecture, exigée par SEC-RAC-S1 §3), C-e (banc seul). Toute autre modification : arrêt et retour à ZEUS.
- `restitution_autorisee: true` : données synthétiques seulement ici ; réel ou tiers : A-8, ouvert.
- Cas T1 (`RAC-A1` D3-7) : banc non classé et porteur de données réelles [D]. Il n'est ni lu ni déposé. D3-7 s'entend des cas neufs écrits d'après les descriptions CA01 à CA13 ; parité avec T1 : « non établie ».

## 5. Mérite (précise `RAC-A1` §7 et `RAC-A1b` §4)

- **Dans la cible.** « Indisponible » en première Alpha est un état temporaire, dit au joueur. Aucun abandon du Mérite ne se déduit de v1 ; `merite.fiche_detaillee` et les capacités au-delà de « soi » sont **reportées**, non abandonnées.
- Capacité : `merite.interroger`, nom confirmé par la source du lot G [D 25/11]. L'écart A-1 avec le §8 demeure.
- Continuité : `nils_m.contexte` ne fait pas foi pour ENGINE ; ses limites de 30 minutes et 10 tours ne deviennent pas des règles de conversation. La copie de recette n'écrit rien (SEC-RAC-S1 §4). Les suites Mérite passeront par `fiche_precedente` fournie par ENGINE : **hors v1**, ouvert (L1-3).
- Interprète (LEG-0014) : la voie M-1 de `RAC-A1` reste celle de v1 (A-3 : statut à confirmer par ZEUS). Si l'interprète existant est porté ensuite, il suit les exigences M-a à M-g : remplir une fiche à champs fermés, rien d'autre ; la compétence est choisie avant par ENGINE. Son emplacement (copie d'enveloppe) évite un appel de modèle ajouté au conducteur. **Ouvert (L1-4, Kris).**
- Le Mérite en recette reste **bloqué** en l'état (SEC-RAC-S1). Ces précisions ne lèvent rien.

## 6. Réutilisation des workflows

- On copie l'enveloppe existante ; l'original reste intact et n'est pas appelé.
- Critère vérifiable : après dépôt, tout nœud non listé au §4 est identique à l'octet entre l'export déposé et la copie adaptée ; chaque nœud modifié est nommé avec son identifiant d'adaptation.
- Une reconstruction d'après description n'est pas une reprise. Sans export déposé : RAC-D3 ne démarre pas ; RAC-D2 continue sur retours inventés, fixtures « provisoires ».

## 7. Analystes de jeu

Mêmes règles : `data` et `debrief` rendent des faits et un statut ; ENGINE choisit, suit et rédige. L'analyste conversationnel du chat actuel (`chat-analyse`) n'est pas raccordé en v1. Périmètre : K4-2, **ouvert**.

## 8. Choix ouverts

| N° | Question | Recommandation | Qui |
|---|---|---|---|
| A-7 | fournisseur de la lecture des filtres | option B sous M-a à M-g | Kris, sauf si R-1 à R-4 le tranchent |
| A-6 | description de `contexte` dans CC-1 | note de constat | ZEUS, CORE |
| L1-1 | texte de R-1 à R-4 à consigner au dépôt | l'écrire dans `DECISIONS.md` | ZEUS |
| L1-2 | routage des boutons du Calendrier | liste fermée hors nœud gelé | ZEUS, QUALYS |
| L1-3 | suites Mérite par `fiche_precedente` | après le premier périmètre | ZEUS, Kris |
| L1-4 | portage de l'interprète Mérite | dans la compétence, borné | Kris |

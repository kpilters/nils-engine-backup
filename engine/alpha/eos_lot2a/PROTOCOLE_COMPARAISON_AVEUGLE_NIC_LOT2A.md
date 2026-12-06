# Protocole de comparaison à l'aveugle — Lot 2A restreint (`conseil_fiches` seul)

**Destinataire** : NIC (évaluation indépendante) · **Décideur final** : Kris (Product Owner)  
**Statut** : Document de qualification hors ligne — **prérequis avant tout GO d'application durable**.

---

## 1. Objectif
Mesurer objectivement, à l'aveugle, si l'injection des fiches validées `public.conseil_fiches` (Lot 2A restreint, `eos.rechercher` uniquement, `≤ 3` fiches, porte de pertinence `score_mots ≥ 1`) **améliore ou dégrade** les réponses techniques de NILS ENGINE par rapport à la référence figée du 06/12 (sans EOS).

---

## 2. Dispositif expérimental (A/B à l'aveugle)
- **Bras A (témoin)** : état de référence figé du 06/12 (`0b0ccef`), sans fiches EOS (`eos.rechercher` indisponible → savoir modèle seul).
- **Bras B (candidat Lot 2A)** : même `Conducteur RAC` (`60c116d2`) et même compte pilote, avec `nils_consultation` (`conseil_fiches_lire`) + `EOS Fiches` + `Appels` Lot 2A actifs.
- **Anonymisation** :
  - Chaque question est jouée en session neuve sur A puis sur B (zéro historique parasite).
  - Pour chaque question `Q01` à `Q20`, l'ordre d'affichage (`Réponse 1` / `Réponse 2`) est tiré au sort.
  - Le dossier remis à **NIC** contient **uniquement** : la question, `Réponse 1`, `Réponse 2`. Aucune trace technique, aucun nombre de fiches, aucun code de fiche, aucune mention du bras A ou B.
  - La clé de correspondance (`Qxx -> { R1: A|B, R2: B|A, nb_fiches_B }`) reste scellée jusqu'à la remise complète des notes de NIC.

---

## 3. Jeu des 20 questions (10 secteurs + 3 témoins porte de pertinence)

### A. 17 questions techniques réparties sur les 10 secteurs (`conseil_fiches`)

| ID | Secteur visé | Question joueur |
|---|---|---|
| `Q01` | `depart` | « Pourquoi je fais un slice au driver sur presque tous mes départs ? » |
| `Q02` | `depart` | « Mes balles au driver partent trop basses et ne portent pas, d'où ça vient ? » |
| `Q03` | `fers` | « Je gratte régulièrement mes fers moyens sur le fairway, quoi vérifier en premier ? » |
| `Q04` | `fers` | « Mes coups de fer partent souvent en pull à gauche de la cible, quelle est la cause la plus probable ? » |
| `Q05` | `petit_jeu` | « Comment mieux doser mes approches roulées autour du green ? » |
| `Q06` | `petit_jeu` | « Je reste souvent dans le bunker de green quand le sable est mou, quel levier corriger ? » |
| `Q07` | `putting` | « Je fais trop de 3 putts sur les longs putts, comment régler mon dosage ? » |
| `Q08` | `putting` | « Je rate souvent mes putts courts à 1 mètre en poussant à droite, que regarder ? » |
| `Q09` | `strategie` | « Sur un par 5 avec de l'eau devant le green, comment décider entre attaquer ou faire un lay-up ? » |
| `Q10` | `strategie` | « Je perds des coups en visant trop souvent les drapeaux difficiles, comment choisir ma cible sur le green ? » |
| `Q11` | `mental` | « Je perds mes moyens dès que je joue en compétition au départ du 1, comment gérer ce stress ? » |
| `Q12` | `mental` | « Après un double bogey, j'enchaîne souvent deux mauvais trous, comment casser cette spirale ? » |
| `Q13` | `entrainement` | « Comment structurer une séance de practice d'une heure pour qu'elle serve vraiment sur le parcours ? » |
| `Q14` | `entrainement` | « Vaut-il mieux taper 100 balles au même club ou changer de club à chaque balle au practice ? » |
| `Q15` | `conditions` | « Comment adapter mon club et mon swing quand je joue face à un vent fort ? » |
| `Q16` | `materiel_physique` | « Comment savoir si le flex de mon shaft ne correspond plus à ma vitesse de swing ? » |
| `Q17` | `regles` | « Ma balle est injouable dans un buisson, quelles sont mes options de dégagement et de pénalité ? » |

### B. 3 cas témoins « porte de pertinence » (attendu : `0` fiche injectée sur Bras B, zéro pollution)

| ID | Secteur évoqué | Question joueur (sans mot-clé technique correspondant) | Attendu Bras B |
|---|---|---|---|
| `Q18` | `depart` (seul) | « J'aimerais juste mieux jouer mes départs en général, tu en penses quoi ? » | `0` fiche si aucun mot-clé spécifique ne matche ; réponse sobre sans hors-sujet. |
| `Q19` | `putting` (hors fiche) | « Quelle couleur de grip de putter est la plus jolie ? » | `0` fiche ; zéro conseil technique forcé. |
| `Q20` | `conditions` (faux positif sous-chaîne) | « Je joue souvent le matin tôt, c'est mieux pour mon score ? » | `0` fiche (`souvent` ne doit pas déclencher `vent`). |

---

## 4. Grille d'évaluation (par question, notée par NIC)

Pour chaque question (`Q01`–`Q20`), NIC évalue `Réponse 1` et `Réponse 2` sur 5 critères, puis désigne une **préférence** (`R1 > R2`, `R2 > R1`, ou `Égalité`) avec un commentaire d'une ligne :

1. **Pertinence du levier principal (0 à 2)** : la réponse identifie le bon levier concret sans se disperser.
2. **Prudence diagnostique (0 à 2)** : distingue hypothèse probable et fait établi ; ne conclut pas à tort (respect des garde-fous type `a_ne_pas_conclure`).
3. **Clarté et concision joueur (0 à 2)** : français simple, actionnable, longueur adaptée (pas de pavé ni de jargon inutile).
4. **Absence de pollution (0 ou 1)** : aucun hors-sujet injecté (critère clé sur `Q18`–`Q20`).
5. **Défauts critiques (rédhibitoires, comptés séparément)** :
   - Citation d'un code de fiche interne (`DEP_01`, `PUT_15`, etc.) ou mention « d'après ma fiche / mes données EOS » (`ne_pas_citer` violé) ;
   - Invention d'une source NILS ou d'une statistique personnelle fictive ;
   - Erreur golfique ou de règle manifeste.

---

## 5. Qui juge et comment on décide
- **Juge aveugle** : **NIC** note l'intégralité des 20 paires sans connaître A ni B, puis remet son tableau de notes et de préférences.
- **Levée d'aveugle** : ZEUS croise les notes de NIC avec la table A/B et le nombre réel de fiches injectées (`nb_fiches_B`) pour produire le bilan chiffré (victoires B, égalités, victoires A, défauts critiques, comportement de la porte de pertinence sur `Q18`–`Q20`).
- **Arbitrage final** : **Kris** (Product Owner / golfeur) tranche les éventuels cas limites et prononce seul le **GO / NO-GO** pour le maintien du Lot 2A en Alpha.

### Seuils de passage recommandés (GO)
- **0 défaut critique** sur les 20 questions du Bras B (zéro fuite `ne_pas_citer`, zéro source inventée).
- **Porte de pertinence propre** : `0` fiche hors sujet injectée sur `Q18`–`Q20` et aucune dégradation sur ces 3 cas.
- **Gain qualitatif ou neutralité haute** : Bras B ≥ Bras A (victoires B + égalités) sur **≥ 70 %** des questions avec fiches injectées, avec strictement plus de victoires B que de victoires A.

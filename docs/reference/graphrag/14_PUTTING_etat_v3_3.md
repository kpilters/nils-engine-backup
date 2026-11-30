# Putting — état validé v3.3 (16/11/2026)

Les corrections de Kris (« Putting : corrections proposées (v3) ») sont dans EOS, et ce qu'il a accepté est validé.
Le graphe reste débranché (`graphe_secteurs_actifs = []`), l'apprentissage des poids reste coupé.

## État dans EOS
- 85 notions : 80 validées par Kris (18 symptômes, 14 causes, 11 questions, 7 leviers, 20 exercices, 10 familles), 5 en « proposé ».
- 290 liens : 282 validés, 8 en « proposé » (ceux des cinq exercices nouveaux).
- 25 exercices, dont 5 nouveaux en « proposé ». Vue de santé : aucune anomalie.

## Corrections appliquées
- **Contact décentré** : exercice direct « Le contact sur la face » (EX-PUT-21), en tête dès qu'il sera validé.
- **Vitesse d'arrivée** : seulement EX-06, EX-08, EX-03, EX-16.
- **Proximité** : leviers Dosage + Stratégie ; exercices EX-22 puis EX-07.
- **Attentes** : exercices EX-23 puis EX-07.
- **Gêne dans le geste** (ex-« difficulté motrice ») : jamais déduite, retenue seulement si le joueur en parle ; message « Si cette gêne te suit même sans enjeu, c'est utile d'en parler à un pro. En attendant, voici des essais, pas un traitement. » ; aucun terme médical ; exercices présentés comme des essais.
- **Questions** : « des deux côtés » → pression, routine ; « oui, toujours » (putts de réglage) → aucune cause, le graphe répond `sans_cause` ; « elle meurt avant » → amplitude, vitesse lue.
- **Textes** : EX-02 (« semble dévier »), EX-09 (critère sur 3 séries de 5 putts), EX-11 (repère précisé), EX-15 (barème +1/−1, finir à +2), EX-20 (« peut diminuer »).

## Restent à valider par Kris (en « proposé », donc jamais servis)
| Exercice | Point ouvert |
|---|---|
| EX-PUT-21 Le contact sur la face | texte à confirmer |
| EX-PUT-22 Compter ses premiers putts | dépasse 60 mots : à raccourcir |
| EX-PUT-23 Repères de réussite par distance | valeurs du repère R34 à sourcer |
| EX-PUT-24 Pression à la maison | texte à confirmer |
| EX-PUT-25 Greens lents | dépasse 60 mots, non sourcé |

Tant qu'ils ne sont pas validés : « proximité » et « attentes » n'offrent que EX-07, « contact décentré » n'a pas son exercice de tête.

## Fonctions modifiées
- `kg_classer_exercices` : les exercices liés directement à une cause passent d'abord ; avec `exercices_directs_seulement`, ce sont les seuls.
- `kg_consulter` (v3) : réponse sans cause, première question non filtrée, règles de la cause transmises au rédacteur (`regles`).

## Preuve de conformité (EOS = base de référence)
- nœuds `85/e6372bcba70b0534bb312e9206be7854` ; liens `290/70d297ad1e43802253eae896c8846977` ; exercices `25/4d7b20e3ce8b5bdc24189126b2652bb3`
- `kg_classer_exercices` `5150afa28fe58b0e2960bbe8492f1aa7` ; `kg_consulter` `c0d6b2420cc9d0080d1fe1052ad07b35`
- Banc conversationnel : 42/42 en local.

## Déroulé réel dans EOS (à connaître)
La validation est passée une première fois avant les corrections (la confirmation Supabase des corrections n'avait pas eu de réponse). Ordre réel des migrations : `kg_validation_putting_kris`, `kg_delta_v3_3_corrections_kris`, `kg_validation_putting_kris_2`. L'état final est identique à l'état testé (empreintes ci-dessus).

Fichiers : `14_DELTA_v3_3.sql`, `15_VALIDATION_putting.sql`, `outils/banc_conversationnel.py`.

---

## Mise à jour du 16/11/2026 au soir — décisions de Kris sur les cinq exercices nouveaux

Une relecture externe proposait de réécrire les cinq exercices. Kris a tranché : les textes d'EOS sont conservés.

| Exercice | Décision | État dans EOS |
|---|---|---|
| EX-PUT-21 Le contact sur la face | texte conservé + « sans changer ton geste entre les balles » (45 mots) | **validé** |
| EX-PUT-22 Compter ses premiers putts | inchangé (59 mots) | **validé** |
| EX-PUT-24 Pression à la maison | dispositif conservé (10 putts, gage, 8 points) + « Observe si ton geste, ta respiration ou ton attention changent lorsque l'enjeu augmente. » (51 mots, 4 phrases) | **validé** |
| EX-PUT-23 Repères de réussite par distance | attend la décision sur le repère (voir ci-dessous) | proposé |
| EX-PUT-25 Greens lents | dispositif conservé, à sourcer | proposé |

Aucun autre lien, aucune fonction, aucune table n'a été touché (script `16_VALIDATION_ex_21_22_24.sql`).

**État** : 85 notions (83 validées, 2 proposées), 290 liens (287 validés, 3 proposés), 25 exercices.
**Effet** : « contact décentré » a son exercice de tête (EX-21) ; « proximité » offre EX-22 puis EX-07 ; « attentes » n'offre encore que EX-07.
**Vue de santé** : elle signale EX-21, EX-22 et EX-24 comme « trou » — ce sont des exercices écrits par Kris, sans passage vidéo de la base. C'est attendu, pas une erreur.
**Empreintes (EOS = référence)** : nœuds `85/5fc8ecabded92641caa8f2d1f14a77c8` ; liens `290/2ab050e9534fab42d563e44a52bbe146` ; exercices `25/ccf53363b96daa653d9ffe754008a852` ; fonctions inchangées. Banc : 42/42.

### Le repère d'EX-PUT-23 : ce n'est pas R34
R34 est « Mon jeu face aux joueurs de mon index » : une comparaison tirée des cartes (score, birdies, doubles), sans aucun taux de réussite au putting par distance.
Les valeurs utiles existent dans la base FanZone, table `eos.referentiel_externe` :

| Distance | Indicateur | Index 0 | 5 | 10 | 15 | 20 | 25 | Source | Fiabilité |
|---|---|---|---|---|---|---|---|---|---|
| 1,8 à 3,7 m | `putt_pct_1_8_3_7m` | 43 % | 41 % | 38 % | 40 % | 38 % | 35 % | Learn Golf (Shot Scope), 2026 | moyenne |
| 3,7 à 5,5 m | `putt_pct_3_7_5_5m` | 25 % | 24 % | 20 % | 20 % | 19 % | 16 % | Learn Golf (Shot Scope), 2026 | moyenne |
| 5,5 à 7,3 m | `putt_pct_5_5_7_3m` | — | 13 % | 10 % | 11 % | 12 % | — | Learn Golf (Shot Scope), 2026 | moyenne |
| 3,5 à 5,5 m (autre série) | `putt_3_5m` | 20 % | 18 % | — | 16 % | — | 13 % | Shot Scope 2026 | moyenne |

Limites : mesures de capteurs **sur le parcours** (un seul essai, pentes variées), pas dix putts du même endroit ; taille d'échantillon et méthode non publiées ; deux séries qui diffèrent de 3 à 5 points à 4 m ; la tranche 5,5–7,3 m n'est pas régulière et n'a ni index 0 ni index 25 ; le référentiel est dans FanZone, le graphe dans EOS.

---

## Mise à jour du 16/11/2026, 19 h 50 — EX-PUT-23 et EX-PUT-25 préparés, en attente du GO de Kris

Rien n'est validé de plus : 83 notions validées, 2 proposées ; 287 liens validés, 5 proposés (script `17_PROPOSITION_ex_23_25.sql`).

**EX-PUT-23 — Repères de réussite par distance (proposé)**
- Référence R34 remplacée par `putt_pct_3_7_5_5m` du référentiel externe (FanZone), avec la source (Learn Golf / Shot Scope, 2026) et la fiabilité (moyenne), portées sur l'exercice.
- Règle portée sur l'exercice : le repère situe les attentes, il ne juge pas le joueur ; aucune conclusion sur une seule série de dix putts ; on compare les séries du joueur entre elles.
- Consigne proposée (54 mots, 4 phrases) : « Joue 10 putts de 4 m et note combien rentrent. Garde ce chiffre et compare-le à tes prochaines séries, jamais à une seule. Pour situer tes attentes : sur le parcours, les amateurs en rentrent environ deux sur dix à cette distance, quel que soit leur index. Ton repère, ce n'est pas la télévision. »
- Critère proposé : « ta série est notée et tu la compares à tes séries précédentes, sans jugement ». Variante facile : « 10 putts à 2 m (sur le parcours : environ quatre sur dix). » Variante difficile inchangée (4 m et 6 m), sans chiffre : le repère à 6 m est incomplet.

**EX-PUT-25 — Greens lents (proposé)**
- Texte inchangé. Deux passages d'une vidéo de la base rattachés en « proposé » : « How To Putt On Slow Cored Greens - 3 Steps » (https://www.youtube.com/watch?v=fuNeL7lz0pE).
- Ce que la vidéo appuie : allonger l'amplitude au lieu de frapper plus fort avec un mouvement court.
- Ce qui reste une création de NILS : les distances (6 m, puis 3 m et 9 m) et la zone entre le trou et 50 cm derrière. La vidéo ne parle pas de zone d'arrêt.

**Empreintes (EOS = référence)** : nœuds `85/2342ea3316e9bb099a29f91fcd176429` ; liens `292/984b6e14f40c17a6b5d87a53be052aa0` ; exercices `25/b34a406360967f2a5f31542dd0b1ab65`. Banc : 42/42.

**Vue de santé** : non modifiée. Proposition en attente : ne plus signaler comme « trou » un exercice validé qui porte un auteur (création originale tracée).

---

## Clôture du 16/11/2026, 19 h 55 — le putting v3.3 est entièrement validé

GO de Kris (19 h 44) sur les quatre points. Script `18_VALIDATION_ex_23_25_et_sante.sql`.

- **EX-PUT-23** validé avec la consigne proposée (repère de parcours, comparaison entre ses propres séries).
- **EX-PUT-25** validé, appuyé sur la vidéo « How To Putt On Slow Cored Greens - 3 Steps » pour le principe ; distances et zone d'arrêt restent une création de NILS, c'est noté sur l'exercice.
- **Vue de santé** : un exercice validé qui porte un auteur n'est plus signalé comme « trou ». Vérifié par un témoin : sans auteur, l'exercice est de nouveau signalé.

**État final dans EOS** : 85 notions validées sur 85, 292 liens validés sur 292, 25 exercices, aucune anomalie de santé.
**Empreintes (EOS = référence)** : nœuds `85/7f45a630382a099a62ab22401e6c0838` ; liens `292/a1e462970a0c366afc9187310ab50979` ; exercices `25/b34a406360967f2a5f31542dd0b1ab65` ; vue de santé `562d19656a8debf6ba119d43d344e097`. Banc : 42/42.
**Toujours débranché** : `graphe_secteurs_actifs = []`, apprentissage des poids coupé.

**Suite** : écrire la règle d'intention « à blanc » dans le circuit conseil (accord donné), puis brancher le putting derrière l'interrupteur et mesurer sur la vraie chaîne.

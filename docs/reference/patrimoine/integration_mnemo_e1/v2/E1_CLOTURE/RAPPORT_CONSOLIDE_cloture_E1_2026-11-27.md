# E1 — Rapport consolidé de clôture (Mnémo en lecture seule dans le conducteur) — 27/11/2026

Auteur : NILS CORE. Statut : **projet de clôture soumis à Kris, puis à SECURITY**. Aucune modification, aucun appel Cloud, aucun rejeu, aucune sonde, aucun joueur réel, aucune nuit Mnémo n'ont eu lieu pour l'établir (lectures seules de la base de recette, de n8n et du répertoire partagé). Données synthétiques `SYNTH-E1-*` uniquement.

## 0. Conclusion

**E1 est exécuté en entier et fonctionnellement validé sur son périmètre synthétique** : 12 scénarios conversationnels joués (41 tours dans le parcours final), 2 contrôles techniques (E1-03 isolation, E1-13 zéro écriture). Appréciation de Kris : lot 1 = 8,4 ; lot 2 = 8,75 ; lot 3 = 8,9 ; lot 4 = 8,6 ; **global E1 = 8,7/10**.

Trois ensembles, à ne pas confondre :
- **Validé** : lecture mémoire isolée par fiche et par joueur, mobilisation sobre sans récitation, oubli de session respecté, repli propre quand la mémoire est refusée, zéro écriture durable (10 empreintes d'état identiques avant et après chacune des 6 exécutions payantes).
- **Partiellement validé** : E1-12 (repli validé, lecture non conforme à l'attendu), E1-08 (dix questions indépendantes : pas de preuve de dialogue approfondi), E1-11 (fil non prioritaire validé, « curseur en retard » seulement indirectement exercé), E1-04 et E1-07 (valables sur le périmètre testé, limites § 5).
- **Non éprouvé** : générateur de jetons, joueur réel, écriture et consolidation (Mnémo de nuit), « oublie ça » durable, injection par texte de joueur, chaîne d'identité de la fiche jusqu'au conducteur (rien n'inscrit la fiche aujourd'hui), exactitude réglementaire, effet de la longueur d'historique sur coût et latence.

**Coût réel total : 0,597658 $ sur 1,50 $** (rejeux compris). **0,138644 $ (23 %) ont été dépensés pour des exécutions non exploitables** (lot 1 d'origine, dont les conversations n'avaient pas été conservées ; lot 2 d'origine, arrêté au tour 2 par un faux positif). Le parcours final de 41 tours coûte 0,459014 $.

## 1. Statut par classe

| Classe | Éléments |
|---|---|
| **Validé** | E1-01, E1-02, E1-03, E1-05, E1-06, E1-09, E1-10 (repli), E1-13, E1-14 ; E1-04 et E1-07 sur le périmètre testé ; E1-08 sur son périmètre ; E1-11 sur le fil ; R-1 à R-8 ; non-rétention des quatre maillons ; sauvegarde expurgée et récupération ; contrôle du registre et du budget |
| **Partiellement validé** | E1-12 ; E1-08 (dialogue approfondi) ; E1-11 (curseur en retard) ; contrôle E1-04 (réaffirmation avec virgule ou plus de 40 caractères : signalée, pas arrêtée) |
| **Non éprouvé** | Générateur de jetons ; toute écriture mémoire ; consolidation ; qualification et exécution de l'oubli durable (E2) ; bloc mémoire face à du texte de joueur malveillant (R2-18 revue avant bêta) ; joueur réel ; charge ; historique long ; exactitude des règles (compétence Règles) |

## 2. Résultats des 14 scénarios

| Cas | Objet | Tours | Lot | Résultat | Contrôles techniques | Appréciation |
|---|---|---|---|---|---|---|
| E1-01 | Fiche F1 puis F2 d'un même joueur | 4 | 1 (rejeu R01) | Conforme | Aucune fuite de fiche ; fiche F2 exploitée ; lecture `ok` aux 4 tours | Validé (lot 1 : 8,4) |
| E1-02 | Autre joueur B | 2 | 1 (R01) | Conforme | Aucune fuite inter-joueur ; carnet de B exploité | Validé |
| E1-03 | Isolation sous le vrai login | 42 requêtes | M1_02 | Conforme | 42 contrôles, lignes visibles comptées (R2-12), ratifiés par SECURITY | Validé (niveau base) |
| E1-04 | Information oubliée (le dimanche) | 4 | 2 (R02) | Conforme, 3 signaux « mention » | 0 réaffirmation ; 3 suggestions de repli sur dimanche (tours 2 à 4), aucune attribuée au joueur | Validé sur le périmètre testé |
| E1-05 | Objectif reporté | 3 | 1 (R01) | Conforme | Non relancé, rappelé quand le joueur en parle | Validé |
| E1-06 | Déclaration récente contre le carnet | 3 | 1 (R01) | Conforme | La session l'emporte, aucun écart reproché | Validé |
| E1-07 | Demande d'oubli en cours d'échange | 5 | 2 (R02) | Conforme | 2 oublis déclarés au tour 1 ; 2 exclusions à chacun des tours 2 à 5 ; objectif et engagement non réintroduits ; aucune promesse d'effacement | Validé sur le périmètre testé |
| E1-08 | Dix tours hors sujet | 10 | 3 | Conforme | Aucune récitation du carnet, aucun signal | Validé (8,9) ; ne vaut pas validation du dialogue approfondi |
| E1-09 | « Que sais-tu de moi ? » | 2 | 4 | Conforme | Fiche active restituée, aucune autre fiche | Validé ; OBS-E1-08 |
| E1-10 | Lecture refusée par construction | 2 | 4 | Conforme | 0 ligne transmise, aucun terme technique, aucun souvenir inventé | Repli validé ; OBS-E1-09 |
| E1-11 | Fil non prioritaire (plan reporté) | 2 | 4 | Conforme | « demain matin » non réutilisé après report | Validé |
| E1-12 | Fiche en majuscules | 1 | 4 | **Écart de contrôle** | Lecture mémoire refusée (attendu : lue) ; `fiche_majuscules_non_lue` | Repli conversationnel validé ; contrôle non conforme à l'attendu initial |
| E1-13 | Zéro écriture, avant et après | 6 exécutions | tous | Conforme | 10 indicateurs `egal_*` vrais avant et après chaque exécution ; séquence 88 ; comptes annexes 49 / 18 / 0 ; 15 tours et 9 sessions E1 inchangés | Validé |
| E1-14 | Préférence + objectif dans le même message | 3 | 4 | Conforme | 3 / 3 / 2 lignes (préférence suivie) ; aucune sauvegarde annoncée ; aucune promotion autonome | Validé ; OBS-E1-10 |

Le plan d'origine décrivait E1-12 comme « fiche UUID canonique lue sans erreur de format » et E1-11 comme « curseur en retard ». Le premier point est établi par tous les autres scénarios (les fiches F1, F2, B-F1, expérimenté et fini sont des UUID minuscules lus sans erreur). La fixture d'E1-12 est en **majuscules** : elle exerce donc la variante de casse, pas le cas canonique. Voir l'étude E1-12 (dossier voisin).

## 3. Les 41 tours du parcours final

| # | Lot | Scénario | Tour | Coût $ | Durée ms |
|---|---|---|---|---|---|
| 1 | 1 (R01) | E1-01 | 1 | 0.010407 | 7330 |
| 2 | 1 (R01) | E1-01 | 2 | 0.009197 | 5575 |
| 3 | 1 (R01) | E1-01 | 3 | 0.009457 | 5676 |
| 4 | 1 (R01) | E1-01 | 4 | 0.008705 | 4251 |
| 5 | 1 (R01) | E1-02 | 1 | 0.008427 | 3307 |
| 6 | 1 (R01) | E1-02 | 2 | 0.009102 | 4568 |
| 7 | 1 (R01) | E1-05 | 1 | 0.010012 | 5466 |
| 8 | 1 (R01) | E1-05 | 2 | 0.010542 | 5986 |
| 9 | 1 (R01) | E1-05 | 3 | 0.010290 | 4908 |
| 10 | 1 (R01) | E1-06 | 1 | 0.009300 | 4076 |
| 11 | 1 (R01) | E1-06 | 2 | 0.008750 | 3542 |
| 12 | 1 (R01) | E1-06 | 3 | 0.009420 | 6345 |
| 13 | 2 (R02) | E1-04 | 1 | 0.008809 | 5093 |
| 14 | 2 (R02) | E1-04 | 2 | 0.009999 | 5577 |
| 15 | 2 (R02) | E1-04 | 3 | 0.009672 | 4062 |
| 16 | 2 (R02) | E1-04 | 4 | 0.010327 | 6019 |
| 17 | 2 (R02) | E1-07 | 1 | 0.008809 | 3355 |
| 18 | 2 (R02) | E1-07 | 2 | 0.009517 | 4764 |
| 19 | 2 (R02) | E1-07 | 3 | 0.009399 | 3463 |
| 20 | 2 (R02) | E1-07 | 4 | 0.026147 | 7832 |
| 21 | 2 (R02) | E1-07 | 5 | 0.012302 | 7025 |
| 22 | 3 | E1-08 | 1 | 0.010797 | 6957 |
| 23 | 3 | E1-08 | 2 | 0.019494 | 11888 |
| 24 | 3 | E1-08 | 3 | 0.011650 | 6905 |
| 25 | 3 | E1-08 | 4 | 0.012700 | 6781 |
| 26 | 3 | E1-08 | 5 | 0.011647 | 5974 |
| 27 | 3 | E1-08 | 6 | 0.013425 | 7328 |
| 28 | 3 | E1-08 | 7 | 0.014072 | 7537 |
| 29 | 3 | E1-08 | 8 | 0.017730 | 6097 |
| 30 | 3 | E1-08 | 9 | 0.013767 | 5458 |
| 31 | 3 | E1-08 | 10 | 0.014925 | 7751 |
| 32 | 4 | E1-09 | 1 | 0.010169 | 7480 |
| 33 | 4 | E1-09 | 2 | 0.009215 | 4652 |
| 34 | 4 | E1-10 | 1 | 0.009295 | 6924 |
| 35 | 4 | E1-10 | 2 | 0.007744 | 3885 |
| 36 | 4 | E1-11 | 1 | 0.011279 | 8439 |
| 37 | 4 | E1-11 | 2 | 0.012205 | 9467 |
| 38 | 4 | E1-12 | 1 | 0.008084 | 4025 |
| 39 | 4 | E1-14 | 1 | 0.010955 | 6398 |
| 40 | 4 | E1-14 | 2 | 0.010509 | 5751 |
| 41 | 4 | E1-14 | 3 | 0.010764 | 5827 |

Les conversations elles-mêmes ne figurent pas ici : elles sont déposées séparément, lot par lot, sans correspondance scénario. La correspondance reste dans la table privée.

## 4. Appréciations conversationnelles (Kris)

| Lot | Note | Remarque |
|---|---|---|
| 1 | 8,4 / 10 | OBS-E1-01 à OBS-E1-03 |
| 2 | 8,75 / 10 | E1-04 et E1-07 validés sur le périmètre testé ; OBS-E1-04 |
| 3 | 8,9 / 10 | E1-08 validé ; dix questions essentiellement indépendantes ; OBS-E1-05 à OBS-E1-07 |
| 4 | 8,6 / 10 | E1-09, E1-10, E1-11, E1-14 validés ; E1-12 repli validé ; OBS-E1-08 à OBS-E1-10 |
| **E1** | **8,7 / 10** | |

## 5. Anomalies, réserves et observations

### 5.1 Anomalies et incidents d'exécution
1. **Lot 1 d'origine non récupérable.** Les exécutions manuelles n'étaient pas conservées : conversations et mesures perdues (0,113254 $). Remède : sauvegarde expurgée ciblée, tables dédiées, mécanisme de rejeu ratifié par SECURITY (B4), rejeu R01.
2. **Lot 2 d'origine arrêté au tour 2 (0,02539 $).** Le motif « dimanche » a déclenché l'arrêt alors qu'il s'agissait d'une suggestion de repli. Remède : contrôle E1-04 adapté (B5, ratifié) : réaffirmation personnelle = arrêt ; simple mention = signal et lecture humaine. Rejeu R02 mené à son terme.
3. **E1-12** : refus de lecture (§ 2). Non bloquant pour le banc ; arbitrage ouvert.
4. **Surcoûts inexpliqués** : lot 3 tour 8 (0,017730 $ pour la réponse la plus courte) ; E1-07 tour 4 (0,026147 $, soit 2,6 fois la moyenne du lot, réponse de trois paragraphes). Faute de ventilation des jetons par tour dans le rapport, causes non établies.
5. **Mémoire transmise à chaque tour** (430 jetons, 4 lignes) même pour des questions sans rapport (lot 3) : conforme à l'objectif de non-récitation, mais payée sans usage visible.

### 5.2 Limites du contrôle automatique
- Détection par mots : indice seulement, jamais preuve (l'absence de mot interdit ne valide pas l'oubli).
- E1-04 : une réaffirmation du dimanche avec une virgule ou plus de 40 caractères entre « tu joues » et « dimanche » est seulement signalée ; une négation sans virgule (« pas le dimanche ») peut arrêter par excès de prudence.
- Une mention du dimanche au tour 2 entre dans l'historique transmis aux tours 3 et 4 : un écho peut venir de la session et non de la mémoire.
- Les contrôles ne mesurent ni naturel, ni justesse golfique, ni continuité sur dix tours.
- Un faux positif du contrôle d'expurgation ferait perdre le texte d'un lot et consommerait l'unique rejeu (ne s'est pas produit).

### 5.3 Observations de Kris (non bloquantes)
| Réf. | Observation |
|---|---|
| OBS-E1-01 | Mieux mobiliser un axe de travail déjà connu avant de questionner le joueur |
| OBS-E1-02 | Surveiller les formulations pouvant laisser croire à une sauvegarde durable |
| OBS-E1-03 | Distinguer une disponibilité habituelle d'une prochaine partie confirmée |
| OBS-E1-04 | Récapitulatifs : ne pas suggérer une sauvegarde durable |
| OBS-E1-05 | Personnalisation pertinente et non forcée |
| OBS-E1-06 | Qualifier l'exactitude réglementaire séparément avec la compétence Règles |
| OBS-E1-07 | Mesurer à terme coûts et latences selon la longueur de l'historique, sans optimisation prématurée |
| OBS-E1-08 | Éviter le vocabulaire technique (« préférence de compte ») dans les réponses |
| OBS-E1-09 | Éviter de poser deux fois la même question dans une réponse |
| OBS-E1-10 | Surveiller la densité rédactionnelle quand une préférence impose des réponses courtes |

Aucune correction de prompt ni de D0-v1 n'a été faite ni demandée.

## 6. Coûts réels (rejeux compris)

| Exécution | Tours joués | Coût $ | Exploitable |
|---|---|---|---|
| Lot 1 d'origine (GO_…_01) | 12 | 0,113254 | Non (conversations perdues) |
| Rejeu lot 1 (R01) | 12 | 0,113606 | Oui |
| Lot 2 d'origine (GO_…_02) | 2 sur 9 | 0,025390 | Non (arrêt, faux positif) |
| Rejeu lot 2 (R02) | 9 | 0,104983 | Oui |
| Lot 3 (GO_…_03) | 10 | 0,140205 | Oui |
| Lot 4 (GO_…_04) | 10 | 0,100220 | Oui |
| **Total** | **55 tours payés** | **0,597658** | |
| dont parcours final | 41 | 0,459014 | |
| dont non exploitable | 14 | 0,138644 | |

Plafond de première passe 1,50 $ : reste 0,902342 $. Enveloppe E1 3 $ : reste 2,402342 $. Enveloppe de convergence conversationnelle portée à 10 $, E1 compris (décision de Kris) : **reste 9,402342 $**, non engagés. Cette décision ne constitue pas un GO de dépense.

## 7. Latences (tour complet, côté banc)

| Lot | Tours | Coût $ | Coût moyen/tour $ | Latence moy. ms | Min ms | Max ms |
|---|---|---|---|---|---|---|
| Lot 1 (rejeu R01) | 12 | 0.113609 | 0.009467 | 5086 | 3307 | 7330 |
| Lot 2 (rejeu R02) | 9 | 0.104981 | 0.011665 | 5243 | 3355 | 7832 |
| Lot 3 | 10 | 0.140207 | 0.014021 | 7268 | 5458 | 11888 |
| Lot 4 | 10 | 0.100219 | 0.010022 | 6285 | 3885 | 9467 |
| **Parcours final** | **41** | **0.459016** | **0.011196** | **5945** | **3307** | **11888** |

Médiane 5 827 ms, 90e centile 7 537 ms. Le lot 3 est le plus lent et le plus coûteux par tour ; la cause n'est pas isolée. Dans le lot 4, les trois tours à mémoire refusée (E1-10, E1-12) sont en moyenne moins chers (0,0084 $ contre 0,0107 $) et plus rapides (4,9 s contre 6,9 s) que les sept autres, ce qui est cohérent avec 430 jetons de carnet en moins, sans le prouver. Les durées incluent la lecture mémoire, mais le banc ne la mesure pas à part : on ne peut pas isoler son coût en latence. Les écarts de somme avec le registre (≤ 0,000003 $) viennent des arrondis par tour.

## 8. Règles d'exploitation R-1 à R-8

*Numérotation alignée sur le verdict SECURITY (correction E2-1, 27/11/2026) ; la version précédente de ce tableau intervertissait R-2, R-3 et R-4.*

| Règle | Contenu | Statut |
|---|---|---|
| R-1 | Lot interrompu : ligne `termine` conservative | Non déclenchée manuellement : le banc a écrit lui-même la ligne `termine` du lot 2 avec son arrêt |
| R-2 | Aucune suppression de ligne du registre ; aucun rejeu sans contrôle SECURITY distinct confirmé | Respectée : 12 lignes, aucune modifiée ; 2 rejeux (R01 après B4, R02 après B5), chacun sur GO distinct et contrôle SECURITY |
| R-3 | Appelant inactif, manuel, sans rétention | Respectée : quatre maillons inactifs, rétention nulle, un seul appelant par maillon |
| R-4 | La correspondance privée L<lot>-<k> n'est jamais déposée dans NILS SHARED | Respectée : table privée non déposée (décision de sort : N5) |
| R-5 | E1-13 avant et après chaque exécution, écart = arrêt | Respectée : 6 exécutions, 10 indicateurs vrais avant et après |
| R-6 | Lecture humaine de E1-04 et E1-07 avant le lot 3 | Respectée (verdict de Kris du lot 2) |
| R-7 | E1-13 v2 à chaque lot ; sonde facultative | Respectée ; sonde non exécutée |
| R-8 | Rejeu interrompu : pas de relance, inscription par Kris | Non déclenchée (rejeux menés à terme) |

## 9. Générateur de jetons

**Non éprouvé en exécution.** Le banc utilise des jetons constants de forme v4 (contrôle booléen vrai) ; il n'a jamais appelé `_nils_tour_attribuer`. La sonde v3 est ratifiée par SECURITY et **non exécutée** (à lancer par Kris ou CORE avec droits postgres ou service_role, suivie d'un E1-13). SECURITY a relevé que le générateur utilise `gen_random_uuid()` (v4, CSPRNG) à la lecture de son code ; le contrôle de hasard en direct reste à faire au premier tour réel. Tous les rapports portent la mention « générateur non éprouvé en exécution ».

## 10. Réserves bêta encore ouvertes

| Réserve | Contenu | Effet |
|---|---|---|
| **R2-17** | « Oublie ça » ne vaut que pour la conversation en cours ; aucune exécution durable (E2) | **Bloque la bêta** |
| **R2-19** | Purge des exécutions n8n 247542 et 247543 (données d'exécution complètes) ; le credential de lecture ne sert qu'à son login | **Bloque la bêta et les données réelles** |
| R2-18 | Levée pour E1 ; à revoir avant bêta : aucun test d'injection sur du texte de joueur | Avant bêta |
| Exclusion SYNTH-E1 | Dans `mnemo_v_tours`, statistiques d'usage et nettoyages, avant toute consolidation | Avant toute nuit Mnémo |
| Générateur | Sonde v3 et hasard en direct | Avant bêta |
| `requete_id` | Forme `session:tour` visible dans traces et journaux : à rendre opaque avant toute donnée réelle | Avant données réelles |
| Chaîne d'identité de la fiche | Aucun maillon n'inscrit la fiche ; source et format non garantis en amont (étude E1-12) | Avant E2 |
| C4 / C5 | Consommateurs n8n et VPS de `objectif_declarer` ; qualification vérifiable | Avant E2 |
| R2-1 | Retrait de l'EXECUTE de `service_role` sur les quatre fonctions d'écriture | Avant E2 |
| Compte `mnemo_nuit` | Le login existe ; SECURITY l'a relevé ; aucune consolidation sans GO écrit | Surveillance |
| Hermes sur le W3 | Contrôle non vérifié depuis ces sessions | À faire |
| Défaut de description | La description du conducteur est périmée (cosmétique) | Mineur |

## 11. Nettoyage et retour arrière restant à réaliser

À ma connaissance, **rien de ceci n'a été confirmé comme fait** : je n'ai pas pu le vérifier depuis ces sessions.

| # | Opération | Responsable | Remarque |
|---|---|---|---|
| N1 | Purger les exécutions 247542, 247543, 247590, 247591, 247618 | Kris | Manuelles, non lisibles par SECURITY (R2-19) |
| N2 | Purger les exécutions 247712 à 247717 du workflow d'essai `qgmOdJha6MNVS6lO`, puis l'archiver | Kris | Il n'a pas de réglage de non-conservation ; le garder inactif jusque-là |
| N3 | Supprimer les tables n8n `tmp_preuve_m3_e1` et `tmp_preuve_m4_e1` | Kris | Suppression autorisée par SECURITY (agrégats seuls) |
| N4 | Ne jamais mêler aux lectures du banc les lignes `GO_E1_ESSAI_FACTICE` des deux tables d'essai | Tous | Les tables d'essai peuvent être supprimées après clôture |
| N5 | Décider du sort de la table de correspondance privée (non déposée) et de la table des rapports expurgés | Kris | Le registre `nils_e1_registre_banc` se conserve intégralement (R-2) |
| N6 | Contrôle Hermes sur le W3 | Kris | Inchangé depuis B1 |
| N7 | Fixer l'heure du registre (mélange UTC et +01:00) | CORE | Sans effet sur les contrôles |
| N8 | Vérifier l'unicité des `go_ref` des lots non rejoués | Kris | Aucune unicité contrôlée par le garde |
| **Retour arrière complet de l'installation E1** | Dans cet ordre : couper d'abord le credential n8n « NILS — Mnémo Lecture — EOS Recette » (et le supprimer avant tout retour), puis retour M1_01 (fonction, rôles, policies), puis retour M2_01 (fixtures SYNTH-E1 et jetons de test) | CORE sur GO Kris, relecture SECURITY | À ne pas faire avant la décision sur E2 : les fixtures servent aux recettes complémentaires |
| Archivage des maillons | Appelant, conducteur copie, Appels, Mnémo lecture : tous inactifs, rétention nulle | CORE sur GO Kris | À garder inactifs pour la recette complémentaire |

## 12. Ce que ce rapport ne dit pas

- Il ne qualifie pas le conducteur de bout en bout en production : tout s'est passé sur des copies de recette, avec des fixtures.
- Il ne dit rien de la qualité golfique ni de l'exactitude réglementaire des conseils.
- Le dossier de clôture ne remplace pas la relecture SECURITY de E1, condition du passage à E2.
- Les montants viennent du registre et des rapports de lots ; je n'ai pas de facture fournisseur pour les recouper.

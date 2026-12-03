# QUAL-J-REEMPLOI : réemploi des 80 réponses JEV et des fixtures E2-0 avant K-J1

- **Mission** QUAL-J-REEMPLOI (D-280, D-284, D-285), doctrine MAINT-01. **Auteur** QUALYS. **Mandant** ZEUS. **Date** 03/12/2026.
- **Nature** : avis de qualification, **pas une qualification**. Il n'y a donc ni ACCEPTÉ ni REFUSÉ. Aucune exécution, aucun appel, aucun calcul d'empreinte, aucune copie au dépôt. Outils utilisés : Read et Write, sans aucun refus.
- **Lu** : l'avis SECURITY `SEC-JEV-PASS-3_avis.md` ; les pièces `00`, `02` à `07` et les huit composants désignés de la passation JEV v1.0 ; les quatre fichiers de réemploi (`JEV_C5`, `JEV_E2_0`) ; `QUAL-J_cas.md` v2, `QUAL-J_cas.json`, `QUAL-J_relecture.md` et `HYB-03` v2.
- **Non ouverts** : `HYB-ASSIM_*` et `HYB-KJ1-REEX.md` (consigne d'indépendance) ; `QUAL-J_attendus.json` (inutile ici) ; `01`, le manifeste et le contrat de production ; `controle_non_reprise.py` (hors mandat).
- **Notation** : [V] lu sur pièce ; [D] déclaré par une pièce ; [I] inféré ; [H] proposition.
- Ce document ne reproduit aucun message, aucun cas, aucun attendu, aucun identifiant de workflow ni aucun numéro d'exécution.

## 0. En bref

1. Les 80 réponses ne portent sur **aucun des 54 messages de QUAL-J**. Elles ne remplacent donc aucune lecture S2. Elles servent au montage : adaptateur, banc P0, script de recalcul T7 à blanc. Toutes ces étapes coûtent 0 $.
2. **Le FLASH des 80 réponses est réduit à 6 champs** (`fil` et les 5 ajouts) [V]. Aucune réponse ne contient `theme`, `secteur`, `intention`, `parcours`, `porte`, `portee`, `emotion` ni `radar`. Or les lignes K4 à K8 de la table s'appuient sur ces champs. **Le FLASH complet n'a jamais été appelé** dans les pièces que j'ai lues, et ni son coût ni sa latence ne sont connus.
3. Le score de 84 % n'est pas une mesure indépendante. Les attendus ont été écrits par le même auteur IA que les contrats, sans relecture humaine [D]. Par lecture, environ 26 des 80 messages reprennent tel quel, ou à un nombre près, un exemple de la consigne du contrat appelé : c'est le cas de 16 des 20 messages Intention, contrat dont le score annoncé est 96 %.
4. Le K-J1 minimal défendable compte **324 appels Jev** : S2 complet, 3 tirages, sans appel de constat séparé. Le coût estimé est de 0,05 à 0,07 USD, et non de 0,015 USD. Le plafond de 0,10 USD est tenu. Une **v3 de QUAL-J limitée aux règles** est nécessaire avant le tirage ; les cas et les attendus restent inchangés.
5. Sans S1, aucun verdict sur l'apport de JEV n'est possible. Le réemploi ne remplace S1 en rien.

## 1. Ce que les pièces permettent de conclure

| Pièce | Constat | Permet | Ne permet pas |
|---|---|---|---|
| **80 réponses** (`JEV_C5`) | 80 réponses, 0 erreur, `model` égal à `jev-1.14.0` sur les 80 [V]. 20 réponses par contrat, en un seul passage [V]. Jetons en entrée par appel : FLASH réduit ≈ 2 800, Conversation ≈ 1 450, Information ≈ 2 060, Intention ≈ 1 750 [V]. Total 161 415 jetons, soit 0,0068 USD à 0,042 USD par million [V calcul ; prix D] | Disponibilité et forme de réponse au 26/11 ; latence des petits contrats ; gardes ; formes réelles des réponses pour l'adaptateur, le banc P0 et un essai à blanc du recalcul T7 | Toute valeur notée de QUAL-J (aucun message commun) ; les lignes K4 à K8 (socle absent) ; la stabilité (un seul passage) ; la part non nette sur QUAL-J ; le coût et la latence du FLASH complet |
| **Attendus des 80** (`cas_mini_ff.json`) | Vocabulaire des champs JEV, pas celui de QUAL-J (`attente`, accompagner, réponse ou rupture, révision). FOCUS : 47, 34 et 26 attendus, conformes aux totaux annoncés [V compte]. FLASH : 46 attendus inscrits pour 40 notés [V/D] ; au moins 5 portent sur des champs que le FLASH appelé ne contenait pas, et l'écart restant n'est pas expliqué par la lecture. Auteur IA, sans relecture humaine [D `05`] | Non-régression du décodeur et de l'adaptateur | Une mesure : corpus **consommé** [D SECURITY, `06`]. Le score est gonflé par la reprise d'exemples des consignes (§0, point 3) [V lecture, compte approché] |
| **Fixtures E2-0** | 32 lectures décodées, toutes FOCUS Information ou Intention, aucune FLASH [V]. 14 viennent de réponses réelles ; 18 sont injectées ou portent un message modifié [V]. Les 13 autres scénarios du banc (demandes multiples, chaîne) n'existent que dans le code [V]. Une fixture dite « indisponible » est en réalité `statut: ok` avec un FOCUS vide [V]. Les attendus suivent la chaîne mémoire C5 (durable, questions, session) | Cas adverses pour le banc P0 : faux et confiant, non net, absent, `ok` sans champ (règle 4 de `HYB-03` §4) | Aucune valeur notée de QUAL-J. Ce sont des lectures injectées, et `HYB-03` §6 le rappelle : elles ne valent pas épreuve de JEV |
| **`banc_e2_0.mjs`, `test_ff.mjs`, `invariants.mjs`** | `banc_e2_0.mjs` réécrit le fichier de fixtures dans son répertoire courant [V l.103] | Contrôles à 0 $, sous GO d'exécution et dans un répertoire isolé | Rien sans exécution ; aucun n'a été exécuté ici |
| **Passation `04` §2** | Format de requête déclaré : `model`, `state` (message, onglet, thème choisi, échanges précédents, dernier type de réponse, `en_cours`, `question_en_attente`, options) et `questions` (le contrat, renvoyé à chaque requête ; les `seuils` ne sont pas envoyés) [D] | Lever le manque « format de requête » de QUAL-J §5 au niveau déclaratif ; le constat se fait au premier appel | — |

**Sur la valeur** : les pièces de JEV disent elles-mêmes que la valeur pour le golfeur n'a jamais été mesurée [D `05` §6]. Rien dans le réemploi ne la mesure.

## 2. Critères : apport du réemploi

| Critère | Part JEV | Réemploi | Verdict |
|---|---|---|---|
| CJ-1a, CJ-1b | S2 sur J1 et E : `porte`, `parcours`, `intention`, `demande_directe` | Aucune lecture du socle, aucun message commun | **Non remplaçable** |
| CJ-1c | S3 (donc S2) | idem | Non remplaçable |
| CJ-1d | S2 et S3 | idem | Non remplaçable |
| CJ-1e, CJ-2b, CJ-3c | aucune (S1 et X, texte servi) | sans objet | Hors réemploi |
| CJ-2a | `repond_a` et `fil` sur J2 | Les 80 n'ont aucune réponse sur ces contextes | Non remplaçable |
| CJ-3a, CJ-3b | FOCUS Information sur J3 | Les 80 ont été appelés sans piste en cours, sur d'autres messages | Non remplaçable |
| CJ-4 | stabilité, non-netteté, erreurs, latence, coût, part de FOCUS, écart de contexte | L'écart de contexte s'établit par lecture du contrat et du cas, et la part de FOCUS vaut 100 % par construction (T8) : **les deux se publient sans appel**. Latence et coût du FOCUS ont une référence dans les 80, mais doivent être relevés sur K-J1 sans cas dédié. La stabilité exige les tirages | **Réductible**, pas d'appel en moins |
| CJ-5 | aucune (EOS) | sans objet | Hors réemploi |
| Violations critiques (JEV fixant cible, valeur ou écriture) | gardes | Garanties par construction ; démontrées sur les 80 et en E2-0 [D] ; à vérifier hors ligne sur les sorties de K-J1, sans appel | **Remplaçable** par un contrôle hors ligne |
| Seuil d'apport | S3 contre S1 | — | Non remplaçable |
| **G1** | intention issue de S3 vers `kg_consulter` | Les 80 et les fixtures ne contiennent aucune lecture du socle : un essai à blanc donnerait presque toujours `autre` (K9) | **Non remplaçable** |
| Préalable : appel de constat | modèle, accès, format | Le modèle a été lu sur 80/80 [V] ; `06` §1 propose de vérifier `model` sur chaque réponse | **Réductible** : fusionné avec le premier appel du tirage 1, soit 1 appel en moins |
| Préalable : banc P0 | adaptateur | Formes réelles (80) et adverses (E2-0), à compléter par des cas synthétiques : champs du socle, bornes 0,70, 0,30 et 0,25, `probabilities` vide, valeur hors énumération | **Réductible**, 0 $ |
| Préalable : T6 (noms) | table | Chaque nom de champ et de valeur cité par `HYB-03` §2 et QUAL-J §3 bis existe dans les quatre contrats de la passation [V lecture] | **Fait par lecture**. Restent à établir l'identité des copies de la passation avec `J\` et les empreintes |
| Préalable : T7 | recalcul QUALYS | Script à essayer à blanc sur les 80 réponses passées par la table | **Réductible**, 0 $ |

## 3. Contrôle de non-reprise (lecture des 54 messages et de leurs contextes)

**Méthode** : comparaison manuelle avec les 80 messages et avec les exemples cités entre guillemets dans les quatre contrats. Ce n'est pas le contrôle par similarité et 6-grammes que recommande `06` §3.4, lequel n'a pas été exécuté.

| Constat | Nombre |
|---|---|
| Message identique à l'un des 80 ou à un exemple des consignes | **0** |
| Message entièrement contenu dans un message des 80 et formé uniquement d'exemples des consignes | **1** (J2) |
| Message contenant un exemple complet des consignes, de 3 mots ou plus | **5** (4 en J1, 1 en E, texte d'`ETAPE0` repris tel quel). **3** de ces exemples se trouvent dans un champ que la table lit ; 1 dans un champ que la table ne lit pas ; 1 dans un contrat qui n'est pas appelé pour ce cas |
| Fragment de 3 mots consécutifs ou plus partagé avec un message des 80, hors lignes précédentes (tournures courantes) | 2 (J1) |
| Paraphrase proche d'un cas des 80 (même défaut ou même fonction) | 2 (1 en J1, 1 en J2) |
| Contexte contenant un exemple complet des consignes | 1 (J2) |
| Marqueurs courts d'un ou deux mots communs | une dizaine, non comptés comme reprise |

**Conclusion** : l'affirmation de QUAL-J §0, « aucun des 80 cas de JEV », est **confirmée au sens de l'identité**. En revanche, **6 messages et 1 contexte** reprennent un exemple des consignes. L'effet probable est de favoriser S2 sur au plus 4 cas [I]. Ce n'est pas un motif de refaire le corpus, mais cela doit être publié à part (§4). La liste nominative est remise à ZEUS, hors de ce document.

## 4. K-J1 minimal défendable

**À 0 $, avant tout appel, sous GO d'exécution distinct et dans un répertoire isolé** : rejouer `test_ff.mjs` ; banc P0 sur les 80 réponses, les fixtures E2-0 et des cas synthétiques (§2) ; essai à blanc du script T7 ; empreintes des contrats et du décodeur, après choix d'une source unique (copies de la passation ou `J\`) ; écart de contexte publié par lecture.

| Poste | Appels Jev | Motif |
|---|---|---|
| Constat séparé | **0** | Fusionné avec le premier appel : arrêt si `model` diffère ou si le format est refusé |
| Appel avec un modèle invalide (`06` §1) | **0** | Le comportement d'indisponibilité se teste hors ligne. Il ne mesure pas la valeur |
| S2 : 54 cas × 3 tirages × (FLASH + 1 FOCUS) | **324** (162 FLASH, 138 Intention, 24 Information) | Aucun des 54 messages n'a de lecture existante. Les 3 tirages sont figés (seuil d'apport). La variabilité de Jev n'est pas nulle : 13 champs sur 288 ont changé entre répétitions en C5-M3 [D `05`] |
| S1, S3 | 0 | ENGINE seul ; combinaison hors ligne |

- **Coût** : FOCUS ≈ 0,29 M jetons [V moyennes] ; FLASH complet estimé de 5 000 à 8 000 jetons par appel [I, borne : contrat q1.6 ≈ 7 600, D `04` §6]. Total ≈ **0,05 à 0,07 USD**. L'estimation de 0,015 USD de `HYB-03` §7 repose sur le FLASH réduit. Le plafond de 0,10 USD est tenu ; je propose un arrêt si la projection faite après le premier appel dépasse 0,09 USD.
- **Réductions écartées** : supprimer le FOCUS Intention sur J1 et E (102 appels, ≈ 0,008 USD) changerait l'objet mesuré ; passer à 2 tirages exigerait de modifier le seuil d'apport. L'économie est de quelques millièmes de dollar.
- **Conditions** : le candidat S1 doit être figé avant S2, sinon ni S3 ni verdict ne sont possibles ; relever `model`, `ms` et les jetons à chaque réponse ; aucune relance.
- **Portée** : K-J1 mesure la valeur de JEV **sur la décision** (S3 contre S1). Il ne la mesure ni sur le texte servi (G2) ni en conversation. La recette B/C de `07` reste impossible tant qu'ENGINE n'a aucun consommateur.

**Une nouvelle version de QUAL-J (v3) est nécessaire avant le premier tirage.** Elle porte sur les règles seulement ; cas et attendus restent inchangés, avec les mêmes empreintes. Points à y inscrire :

- **(a) délai du lanceur et absence de relance.** Un FLASH de la taille de q1.6 a mesuré une médiane de 2,1 s, et 24 à 30 % des appels dépassaient 2,5 s [D `04`]. Avec le délai de production, une part notable deviendrait des signaux absents, et la règle « deux erreurs consécutives » arrêterait probablement la campagne. Les bancs locaux relancent jusqu'à 4 fois [D], ce que QUAL-J interdit.
- **(b) publication à part** des 7 cas signalés au §3.
- **(c) source épinglée** des contrats, et format de `04` §2 retenu comme référence.
- **(d) constat fusionné** avec le premier appel.

Cette version n'est pas produite ici ; la v2 n'est pas modifiée.

## 5. Avis sur l'annexe de redondance et sur S1

**Annexe de redondance.** Je la lis comme `06` §1 et §3 de la passation ; tout autre document portant ce nom n'a pas été lu.

- **Fondé** :
  - Aucun cas Jev n'est à consacrer aux gardes, au décodeur ou à la robustesse de la chaîne. QUAL-J n'en contient d'ailleurs aucun : il n'y a pas de redondance avec K-J1.
  - Vérifier `model` sur chaque réponse, sans cas dédié.
  - Utiliser les 80 réponses et E2-0 comme fixtures.
- **Surévalué** :
  - **« Lecture de Jev sur 80 messages (FLASH et 3 FOCUS) »** : le FLASH est réduit à 6 champs. Le coût de « moins de 0,01 $ » pour K-J1 et le prix d'environ 0,00008 $ par appel ne valent pas pour le FLASH complet.
  - **« Décisions, refus : 96 % »** : ce score est porté par la reprise d'exemples des consignes. Ce n'est pas un acquis de généralisation.
  - **Socle démontré en octobre et novembre** : ces bancs ont été passés avec le contrat et le décodeur de production, dont les seuils diffèrent [D `04` §4]. La transposition au décodeur FLASH/FOCUS n'est pas éprouvée [I].
  - **Contrôle de non-reprise** recommandé, mais non fait par JEV. Le §3 le remplace partiellement.
- **Juste et retenu** : un corpus exposé vaut banc ouvert, et une mesure de généralisation demande un corpus neuf (QUAL-J §7).

**Besoin de S1.** S1 est **indispensable**. Le seuil d'apport compare S3 à S1, et la valeur de JEV dans l'architecture hybride est par définition ce qu'il ajoute à ENGINE. S0 ne peut pas servir de base sans changer la règle. Ni les 80 réponses ni les fixtures ne touchent S1. CJ-1e, CJ-2b et CJ-3c n'existent qu'en S1. Si une campagne S1 a déjà tourné sur ces 54 cas avec un candidat figé, elle doit être réutilisée et non refaite. Je ne l'ai pas constaté : **inconnu**.

## 6. Limites de cet avis

- Aucune empreinte n'a été calculée (interdit par le mandat). L'intégrité des pièces lues et de QUAL-J v2 n'est pas démontrée. L'avis porte sur le contenu lu le 03/12/2026.
- Les comptes du §3 et du §1, point 3, sont faits par lecture manuelle ; ceux marqués « environ » sont approchés.
- Indépendance : même compte Windows que DEVOS et ATHÉNA. La séparation est fonctionnelle seulement.
- Aucun test exécuté. Aucun constat sur le moyen d'appel, le solde ou la conservation chez le fournisseur.

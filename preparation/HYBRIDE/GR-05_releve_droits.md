# GR-05 : relevé des droits de restitution du graphe EOS

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (D-224, D-230). **Statut** : proposé. Aucun droit ouvert, aucun code, aucune exécution, aucun contrat modifié. Ce document ne donne pas d'avis juridique.
- **Notation** : [V] lu dans les exports ; [D] déclaré ; [H] hypothèse ; [NV] non vérifié. `E\` = `C:\NILS\depot_cartes\graphrag\graphes_valides_eos\`.
- **Règle** : `GR-04_droits_A1.md`. États : `nils` (seul à ouvrir, exige une décision écrite par champ), `tiers`, `mixte`, `non_etabli` (défaut). Aucune déduction de `auteur`, `creation_nils`, `valide` ni d'une source absente (D-3).
- **Sources lues** : `E\kg_noeud.json`, `kg_exercice.json`, `kg_lien.json`, `kg_secteur_branche.json`, `kg_reglage_redige.json`. Les passages visés par les appuis ne sont pas dans ces exports et n'ont pas été lus : **aucune comparaison de texte avec un tiers n'est faite**. La migration `20261116203031` n'a pas été ouverte.

## 0. En bref

1. **Zéro champ `nils`.** Sur 541 champs de texte non vides des 83 exercices : `tiers` 58, `mixte` 3, `non_etabli` 480.
2. **Correction de GR-04 (G5)** : les **7 exercices `creation_nils` ont tous au moins un appui** ; deux (`EX-PJ-46`, `EX-PJ-47`) s'appuient sur un **livre** [V].
3. Trois exercices signés de Kris sans appui : `EX-PUT-21`, `22`, `24`, soit **18 champs** à déclarer s'il le souhaite. Puis 11 questions du putting et leurs 23 réponses.
4. **Contradiction à arbitrer** : le périmètre GR-A n'admet `restitution_autorisee=true` que pour l'origine `creation_nils`, « toute autre origine, ou absente : non » [V `SEC-GR-CHANTIER` §2]. Les trois exercices signés de Kris n'ont **pas** de champ `origine.source`. Une déclaration de Kris ne suffirait donc pas à les ouvrir dans GR-A : avis SECURITY complémentaire et accord explicite de Kris.

## 1. Vue par notion

| Notion | Nombre | Champ | Origine portée [V] | Appuis `appuye_sur` | État |
|---|---|---|---|---|---|
| Exercice | 83 | voir §2 | voir §2 | 153 liens : 98 vidéo, 54 livre, 1 référentiel | voir §2 |
| Question | 34 (23 petit jeu, 11 putting) | libellé | nom de document seul | aucun | `non_etabli` |
| Réponses proposées | liens `departage` | `condition.reponse`, `reponses_sans_cause` | document ou rien | aucun | `non_etabli` |
| Cause | 39 | libellé | nom de document ; `C-PJ-FW-CONTACT` cite fiche, vidéos et un auteur de livre en attribut | aucun lien | `non_etabli` |
| Symptôme | 41 | libellé | nom de document ; référence de fiche | aucun lien | `non_etabli` |
| Levier | 17 | libellé | nom de document ou rien [NV nœud par nœud] | aucun lien | `non_etabli` |
| Famille | 10 | libellé | aucune [D GR-04] | aucun lien | `non_etabli` |
| Règles : `message`, `a_ne_pas_conclure` | quelques nœuds | attributs | aucune propre | sans objet | `non_etabli` ; le `message` destiné au joueur sera à instruire |
| Repère chiffré | 1 (`EX-PUT-23`) | `attributs.repere` | source tierce nommée | aucun lien | `tiers` |
| Secteur et branche, réglages | tables techniques | codes | sans objet | sans objet | rien à restituer |

Total des nœuds : 224. Les 3 liens retirés sont des `departage` du petit jeu (`Q-PJ-SABLE-VOL`, `Q-PJ-ENJEU`, `Q-PJ-SENS`) : leurs réponses ne sont pas à instruire.

## 2. Exercices, notion par notion et champ par champ

Champs : **N** nom (`kg_noeud.libelle`), **C** consigne, **R** critère de réussite, **D** dispositif, **M** matériel (texte), **VF** et **VD** variantes. `ne` = `non_etabli`. `dispositif` est vide pour 40 exercices (omis, rien d'inventé). `consigne_source` et `critere_source` sont les seules indications par champ ; il n'y en a aucune pour N, D, M, VF, VD.

| Profil (nombre) | Exercices | Origine portée | Appuis | N | C | R | D, M, VF, VD |
|---|---|---|---|---|---|---|---|
| P1 (20) | `EX-PUT-01` à `20` | document seul | vidéo, détail ci-dessous | ne | ne | ne | ne |
| P2 (3) | `EX-PUT-21`, `22`, `24` | `auteur: kris`, document de corrections ; pas de `source` | **aucun** | ne | ne | ne | M, VF, VD : ne ; D vide |
| P3 (1) | `EX-PUT-23` | `auteur: kris` ; repère tiers | aucun lien | ne | **mixte** | ne | VF **mixte** ; M, VD : ne ; D vide |
| P4 (1) | `EX-PUT-25` | `auteur: kris` ; vidéo tierce déclarée pour l'idée ; distances et zone déclarées originales | 2 vidéo | ne | **mixte** | ne (porte les distances déclarées originales) | M, VF, VD : ne ; D vide |
| P5 (7) | `EX-PJ-03`, `37`, `46`, `47`, `48`, `49`, `50` | `source: creation_nils` | tous appuyés, détail ci-dessous | ne | ne | ne | ne |
| P6 (33) | `EX-PJ-01`, `02`, `05` à `11`, `13`, `14`, `16`, `18`, `20`, `22` à `29`, `32`, `34` à `36`, `38` à `40`, `44` ; `EX-PUT-29` à `31` | `pelz` ou `devore` ; consigne « adaptation », critère « proposition » | 1 livre chacun | ne | **tiers** | ne | ne |
| P7 (3) | `EX-PJ-30`, `42` ; `EX-PUT-27` | consigne « adaptation », critère « texte » | 1 livre chacun | ne | **tiers** | **tiers** | ne |
| P8 (11) | `EX-PJ-04`, `12`, `15`, `17`, `19`, `21`, `33`, `41` ; `EX-PUT-28`, `32`, `33` | consigne « texte », critère « proposition » | 1 livre chacun | ne | **tiers** (vigilance) | ne | ne |
| P9 (4) | `EX-PJ-31`, `43`, `45` ; `EX-PUT-26` | consigne et critère « texte » | 1 livre chacun | ne | **tiers** (vigilance) | **tiers** (vigilance) | ne |

Dans P6 à P9, `ne` ne vaut pas présomption favorable : l'exercice entier provient d'un livre. GR-04 le tient non restituable (A1-c).

**Appuis de P1** (passages vidéo par exercice, `EX-PUT-nn`) : 01:6, 02:5, 03:5, 04:4, 05:6, 06:6, 07:5, 08:5, 09:4, 10:5, 11:6, 12:4, 13:4, 14:4, 15:4, 16:2, 17:3, 18:3, 19:5, 20:2. Total 88. Rédaction dérivée de ces passages [D, repris de GR-04].

**Appuis de P5** [V `kg_lien.json`, `kg_noeud.json`] :

| Exercice | Appuis | Mention dans `origine.appui` | Lecture |
|---|---|---|---|
| `EX-PJ-03` | 2 vidéo | aucune | dérivation possible |
| `EX-PJ-37` | 3 vidéo | aucune | idem |
| `EX-PJ-46` | 2 **livre**, 1 vidéo | aucune | priorité de vigilance |
| `EX-PJ-47` | 1 **livre** | aucune | priorité de vigilance |
| `EX-PJ-48` | 1 vidéo | aucune | dérivation possible |
| `EX-PJ-49` | 1 référentiel (`ST143`) | une fiche et un principe | origine des deux à établir |
| `EX-PJ-50` | 1 vidéo | un exercice vidéo | idem |

Un lien d'appui dit qu'un passage soutient l'exercice ; il ne dit pas si du texte en est repris [NV].

## 3. Ce que Kris pourrait déclarer (rien n'est ouvert)

Forme proposée, **champ par champ** : « Pour `<notion>.<champ>`, dans son texte exact du jour : je l'ai écrit, ou NILS en détient les droits ; il ne recopie, ne traduit ni n'adapte le texte d'un tiers ; j'autorise sa restitution fidèle au joueur. » Réponses possibles par champ : oui, non, je ne sais pas. Seul « oui » conduit à `nils`, après avis SECURITY.

### 3.1 Lot 1a : exercices signés de Kris sans appui

| Exercice | Champs à déclarer | Où relire (lignes) | À vérifier avant de répondre |
|---|---|---|---|
| `EX-PUT-21` | N, C, R, M, VF, VD | `kg_noeud.json` 2500-2521 ; `kg_exercice.json` bloc `noeud_id` ligne 1564 | rédacteur réel du document « corrections proposées (v3, 16/11) » [NV] |
| `EX-PUT-22` | N, C, R, M, VF, VD | 2523-2544 ; ligne 1584 | idem ; les tranches de distance viennent-elles d'une source ? [NV] |
| `EX-PUT-24` | N, C, R, M, VF, VD | 2578-2599 ; ligne 1627 | idem ; formule reprise d'un jeu lu ou vu ailleurs ? [NV] |

Soit 18 champs. Valeurs codées (lieu, niveau, difficulté, liste de matériel ; durée vide) : à déclarer en une ligne si elles doivent figurer dans un bloc.

### 3.2 Lot 1b : questions de départage du putting

`kg_noeud.json`, lignes 4843-5076 ; réponses dans `kg_lien.json` (`departage`, `condition.reponse`). Toutes : document `14_PUTTING_etat_v3_3`, validées « kris », aucun appui, aucune source ; les 11 libellés sont proposés par « claude » [V]. État de tous les champs : `non_etabli`.

| Question | Libellé à déclarer | Réponses à déclarer | Remarque |
|---|---|---|---|
| `Q-PUT-OU` | 1 | 3 | |
| `Q-PUT-DEPART` | 1 | 2 | |
| `Q-PUT-COTE` | 1 | 2 | |
| `Q-PUT-SENS` | 1 | 2 | libellé identique à `Q-PJ-SENS` : décision distincte |
| `Q-PUT-PREMIER` | 1 | 2 | |
| `Q-PUT-DISTANCE` | 1 | 2 | |
| `Q-PUT-ENJEU` | 1 | 2 | libellé identique à `Q-PJ-ENJEU` : décision distincte |
| `Q-PUT-PENTEVIT` | 1 | 2 | |
| `Q-PUT-ARRIVEE` | 1 | 2 | un lien ajouté et proposé par « kris » (vers `C-PUT-VITLUE`) |
| `Q-PUT-ECART` | 1 | 2 | |
| `Q-PUT-REGLAGE` | 1 | 2, dont 1 dans `reponses_sans_cause` | **nœud modifié après sa validation** (`maj_le` 18:21, `valide_le` 15:00 le 16/11) : déclarer sur le texte actuel |

Soit 11 libellés et 23 réponses distinctes. La signature « validé par kris » avec proposition par « claude » n'établit ni rédaction ni titularité.

### 3.3 Ensuite, hors lot prioritaire

`EX-PUT-23` et `25` : fermés tant qu'un champ `mixte` n'est pas réécrit et revalidé ; pour `25`, Kris pourrait déclarer les champs autres que la consigne. P5 : appuis à comparer avant toute question à Kris. P1 : avis SECURITY d'abord (A1-b). P6 à P9 : rien à demander.

## 4. Conduite tant que rien n'est décidé, et erreurs

| Cas | Attendu |
|---|---|
| Tout champ de ce relevé | fermé ; `cc2.sources` avec `restitution_autorisee=false` ; reformulation |
| Question du graphe redite telle quelle | un repli anti-recopie est possible ; il n'est pas un défaut du filet [H] |
| Exercice mêlant champs déclarés et non déclarés | au moins une source à `false` tant que l'avenant de recopie par champ n'est pas arbitré (GR-04 §3.1) |
| Texte différent de celui déclaré | fermé |
| Déclaration globale (« tout le putting ») | non retenue : une décision par champ |

**Empreintes** : la déclaration doit se lier au texte exact. Les SHA-256 des exports figurent dans `GR-02` §4.5 [D, non recalculés ici] ; l'empreinte par champ reste à produire (DEVOS) avant toute ouverture.

## 5. Principe d'exercice arbitré (D-230)

| Situation | Conduite | Statut |
|---|---|---|
| Diagnostic abouti, sans demande | proposer, puis donner après accord | **arbitré** (clôt A1-d de GR-04) ; offre non systématique (D-214) |
| Demande explicite | donner sans nouvelle confirmation | **arbitré** |
| Demande explicite avec causes à départager | une question de départage n'est pas une confirmation ; la limiter pour préserver la fluidité (recommandation : une seule avant l'exercice) | **ouvert** |
| Exercice non restituable | choisi par le graphe, reformulé | règle D-6 de GR-04 |

## 6. Arbitrages ouverts

| N° | Question | Recommandation |
|---|---|---|
| R-1 | Kris déclare-t-il le lot 1a, puis 1b ? | oui s'il peut répondre champ par champ ; sinon fermé |
| R-2 | Admettre dans GR-A des champs déclarés par Kris d'origine autre que `creation_nils` ? | seulement après avis SECURITY complémentaire et phrase de Kris ; par défaut non |
| R-3 | Maintenir `creation_nils` comme seul ensemble ouvrable de GR-A ? | non en l'état : les 7 ont un appui ; aucun à `true` avant comparaison |
| R-4 | Demande explicite et causes multiples (§5) | une question au plus |

Les arbitrages A1-a, A1-b, A1-c, A1-f de GR-04 restent ouverts. **Suite** : avis SECURITY sur ce relevé ; déclaration de Kris ; empreintes ; avenant de recopie. **Hors périmètre** : comparaison avec les passages sources, quinze fiches, installation, banque `exercices_golf`.

## Exécution (ATHÉNA)

Read, Grep et Glob dans des sous-dossiers nommés. Deux motifs de recherche à assertion non prise en charge, l'un rejeté pour syntaxe (erreur de ma part, pas un refus d'autorisation). Une recherche de numéros de décision avec filtre sur `decisions`, `pilotage`, `preparation` a été lancée depuis la racine du dépôt (contraire à la doctrine des sous-dossiers nommés) : seuls des chemins sous `preparation` ont été rendus. G:, `etudes\ATLAS-E02`, dossier restreint, corpus réservés : non consultés. Aucun refus d'outil.

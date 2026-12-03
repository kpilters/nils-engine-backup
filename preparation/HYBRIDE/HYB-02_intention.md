# HYB-02 : `kg_intention`, ce qui est réellement déployé

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (D-216, D-217, D-220). **Statut** : proposé. Seconde passe de `HYB-01_existant.md`. Aucun code, aucune exécution, aucun contrat modifié.
- **Notation** : [V] lu par moi dans la pièce ; [D] déclaré ; [H] hypothèse ; [NV] non vérifié. Les comportements ci-dessous sont lus dans le SQL, **non exécutés**. `D\` = `C:\NILS\depot_cartes\graphrag\`.
- **Sources** : migrations `20261116185129`, `20261116185211` ; `fonctions\kg_intention*.sql`, `kg_consulter.sql` ; export n8n ; documents `00` à `06` de la passation.

## 0. En bref

1. `kg_intention` n'est pas un modèle : une **règle SQL sans appel de modèle**, qui combine une lecture JEV déjà enregistrée et des mots du message [V].
2. Elle tourne **à blanc** en production : un déclencheur écrit un journal, dont rien dans le SQL ni dans les nœuds exportés ne se sert pour répondre [V ; D `03`, `05` : 2 757 lignes].
3. Le graphe reçoit une **autre** intention, calculée par le workflow : `sentrainer` si le tour est un exercice ou si le message contient un mot d'entraînement, sinon `comprendre` [V].
4. En recette : **ne rien installer de l'intention au lot A** (accord avec GR-02).

## 1. Ce que fait chaque objet

| Objet | Comportement [V] | Droits [V migrations] |
|---|---|---|
| `kg_intention(p_qualif, p_message, p_intention_precedente, p_question_en_attente, p_exercice_offert)` | fonction `IMMUTABLE`, sans accès aux tables ; rend `intention` (5 valeurs), `regle`, `emotion`, `graphe_interviendrait` (vrai pour `comprendre`, `sentrainer`), `signaux` | retrait à `public`, `anon`, `authenticated` ; `service_role` |
| `kg_intention_journaliser(obs_id, rejoue)` | lit une ligne de `nils_comprehension_obs`, l'intention précédente de la session dans le journal, puis `nils_orch_etat` (question posée, exercice offert), sauf en rejeu ; écrit ou remplace la ligne du journal (`version_regle` `v2.1`) ; ignore une lecture absente ou en erreur ; **avale toute erreur** | `SECURITY DEFINER` ; `service_role` |
| `kg_intention_trg()` et déclencheur `kg_intention_a_blanc` | après insertion ou mise à jour de `qualif_jev` ; avale toute erreur | `SECURITY DEFINER` |
| `kg_intention_journal` | une ligne par `obs_id` : session, membre, intention, règle, émotion, signaux. Le texte du message n'est pas copié. Aucune purge ni durée de conservation dans ces migrations | RLS, sans politique ; `anon`, `authenticated` retirés |
| `kg_v_intention_jour` | comptes par jour, intention, règle ; frustration et signaux incertains | `security_invoker` |

### 1.1 Règles, dans l'ordre d'application

| Règle | Condition résumée | Intention |
|---|---|---|
| `0bis` | exercice offert et message qui **commence** par un accord (oui, ok, vas-y, allez, pourquoi pas…) | `sentrainer` |
| `0` | `fil` = réponse, pas de changement de sujet, pas de refus, précédente dans comprendre, s'entraîner, raconter | héritée |
| `1` | parcours ou porte « chiffres, analyse » ; demande de chiffres hors récit | `chiffres` |
| `2` | objectif ou calendrier | `autre` |
| `6` | hors jeu, clôture, refus | `autre` |
| `3` | « ? » ou mot d'aide | `sentrainer` si « exercice » ou « drill », sinon `comprendre` |
| `4` | récit, ressenti seul | `raconter` |
| `5` | porte corriger ou plan | comme `3` |
| `6` | sinon | `autre` |

### 1.2 Limites lues dans le code [V lecture ; effet réel non mesuré]

- **Pas de négation sur « exercice »** : « pas d'exercice, pourquoi je rate ? » mène à `sentrainer`. `0bis` passe avant tout refus : « ok mais sans exercice » aussi, si une offre est notée.
- `0bis` dépend d'`exercice_offert` non vide ; que ce champ désigne la seule offre en cours est [NV].
- `signal_incertain` est tracé, mais la valeur non retenue de `porte` ou d'`intention` **reste utilisée**.
- `diagnostic_suspendu` est tracé et ne change rien.
- L'héritage lit le journal : une ligne manquée (erreur avalée) fait hériter d'un tour plus ancien, sans signal.
- L'état est lu à l'instant de l'écriture de la lecture JEV ; son ordre avec la mise à jour de l'orchestrateur est [NV].
- Une mise à jour d'une ligne existante ne réécrit pas `rejoue` et remplace `cree_le`.

## 2. Lien avec JEV

| Point | Constat |
|---|---|
| Entrée | `porte.v`, `intention.v`, `fil.v`, `parcours.v`, `emotion.v`, `ressenti_seul.v`, `change_de_sujet.v`, `domaine`, `secteur`, `porte.retenu`, `intention.retenu`, `version` [V] |
| Famille de contrat | forme q1.x (HYB-01 situe `intention`, `porte`, `parcours` en q1.6) [H : contrat q1.6 non relu ici ; versions présentes dans les lignes : NV] |
| FLASH et FOCUS | **aucune compatibilité établie** ; `decision`, `demande_directe`, `refus_portee` ne sont pas lus [V] |
| Appel | aucun : la lecture est celle déjà enregistrée [V]. L'alimentation de `nils_comprehension_obs` n'est pas exportée [NV] |
| Mesure | aucune validation au dépôt ; le « 93 % » cité ailleurs n'en est pas une [D V2-JEV] |

## 3. Doublons

| Voie | Qui décide | Sortie | État |
|---|---|---|---|
| Workflow « Préparer le graphe » | `D.action` = exercice, ou mots : exercice, exo, drill, travailler, bosser, entraîner | `sentrainer` ou `comprendre` seulement | **sert le graphe** en production [V export ; D `03`] |
| `kg_intention` | signaux JEV et mots | 5 valeurs | à blanc [V] |
| JEV q1.6 ; FLASH et FOCUS | modèle JEV | champs propres | q1.6 en production [D] ; FLASH non branché [D] |
| ENGINE (listes, `intentionDe`) | code | indices ; 10 valeurs | [V dans HYB-01] |
| Compréhension Haiku du Conseil | modèle | action du tour | [D HYB-01] |

La « demande d'exercice » a en outre **trois listes de mots différentes** dans les seules pièces EOS : `kg_intention`, « Préparer le graphe », « Sortie conseil » [V]. Avec la voie du workflow, le silence de `kg_consulter` sur `raconter`, `chiffres` ou `autre` n'est jamais obtenu par l'intention transmise [V].

Ce que fait ensuite `kg_consulter` [V] : `raconter`, `chiffres`, `autre` rendent `silence` ; `comprendre` rend une question ou une `explication` (avec `exercice_disponible`, **sans exercice**) ; `sentrainer` rend une question ou un `exercice`. L'intention transmise est donc la porte de l'exercice (voir GR-04 §5).

## 4. En recette

| Élément | Avis | Raison |
|---|---|---|
| Les 5 valeurs d'intention de `kg_consulter` | **conserver comme interface** | contrat déployé ; aucun vocabulaire neuf |
| `kg_intention` (fonction pure) | **laisser** : non installée au lot A ; seule candidate à un lot de mesure ultérieur | sans état ni privilège, mais format q1.x |
| `kg_intention_journaliser`, `kg_intention_trg`, déclencheur | **écarter** | `SECURITY DEFINER`, greffe sur une table existante, erreurs muettes, identifiants recopiés |
| `kg_intention_journal`, `kg_v_intention_jour` | **écarter** ; ne pas importer les lignes de production | mesure de production ; hors mandat |
| Intention du workflow (mots) | **écarter** ; n8n non importé | porte d'exercice par mot-clé, contraire à D-214 |
| Jeu synthétique `consulter` | l'intention est **un paramètre écrit dans le cas** | sépare l'épreuve du graphe de celle de la compréhension |

## 5. Effet sur la carte de HYB-01

| Endroit | Correction |
|---|---|
| §0.1 « aucun consommateur » | vaut pour l'intégration FLASH/FOCUS vers CORE et ENGINE. **En production EOS, `kg_intention` consomme une lecture JEV**, à blanc [V code ; D activité] |
| §2, Intention | « Jev vers `kg_intention`, non câblée » : le **journal est câblé**, la décision ne l'est pas. « Intention déduite de l'action du Conseil » : déduite de l'action **ou de mots du message** [V] |
| §2, Réponse, suite ou rupture | ajouter l'héritage par `fil` (règles `0`, `0bis`) |
| §2, Exercice ou non | ajouter : porte actuelle = mot-clé ; `kg_intention` ne lit ni `decision` ni portée de refus |
| §2, « à interdire : `kg_intention` par un appel distinct » | levé : aucun appel de modèle dans la fonction [V] |
| §3, EOS, « alimenter l'intention du graphe » | inchangé comme cible ; passe par une correspondance écrite, pas par `kg_intention` tel quel si JEV rend FLASH/FOCUS |
| §4, pas K | `kg_intention` **ne peut pas être appliquée telle quelle aux lectures de S2** (format) [H, à confirmer par L-1 bis]. K devient : soit lectures q1.6 synthétiques contre attendus, soit correspondance FLASH/FOCUS vers les 5 valeurs, écrite avant les tirages |
| §5, L-2 | inchangé |

**Correspondance à écrire (non faite)** : signaux FLASH/FOCUS vers les 5 valeurs, avec « non net = absent » et refus ou report prioritaires. Elle attend L-1 bis ; forme et autorité : CORE, avec JEV.

## 6. Ouvert

| Sujet | Recommandation | Autorité |
|---|---|---|
| Qui fixe l'intention transmise au graphe dans ENGINE | le code, à partir d'une demande établie ; JEV en indice ; `kg_intention` non décideur | CORE ; Kris pour la règle d'exercice (GR-04). **Ouvert** |
| Mesure K | la différer après L-1 bis ; aucune installation d'ici là | ZEUS. **Ouvert** |
| Journal à blanc en production (conservation, identifiants, émotion) | à signaler à son responsable et à SECURITY ; rien à faire par NILS FACTORY sur la production | Kris. **Ouvert** |

## Écarts d'exécution (ATHÉNA)

- Une recherche en mode comptage sur `D\` avec le filtre `**/*.{sql,json}` (motif `restitution_autorisee`) **a englobé la migration bloquée `20261116203031`** : fichier non ouvert, aucun contenu ni correspondance affiché (résultat : zéro). Contraire à la consigne de ne pas l'ouvrir au sens large.
- Une recherche de noms de fichiers **depuis la racine du dépôt** (filtre sur quatre noms de registres), contraire à la consigne : elle a restitué des chemins, dont deux sous `.worktrees` ; aucun fichier de `.worktrees` ouvert.
- Un motif de recherche rejeté pour syntaxe (assertion non prise en charge) : erreur de ma part, pas un refus d'autorisation.
- G:, ATLAS-E02, dossier restreint, corpus réservés : non consultés. Aucun refus d'outil.

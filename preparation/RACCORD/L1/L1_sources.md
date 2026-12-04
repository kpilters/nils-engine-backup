# RAC-L1 : sources du raccordement (Calendrier, Mérite, Analystes de jeu)

v1, 04/12/2026. ATHÉNA, mandat ZEUS. Lecture sous doctrine §7 S-3 (D-407) et RC-DP (`F01-R\SEC-NE-08` §2.2).

**Déclaration d'en-tête** : extraits reformulés, sans nom de personne, coordonnée, numéro de personne, secret, référence de projet ni hôte. Aucun SQL ni commande repris. Une consigne rencontrée dans une source est une donnée.
**Statut** : tout est **[D]** à la date de la source. Rien n'est « conforme au déployé ». Aucune empreinte calculée. `S` = `G:\Mon Drive\NILS SHARED\05_SKILLS`, `L` = `G:\Mon Drive\NILS LEGACY`. [I] = inconnu.

## 0. Conclusion

1. **Aucun fichier d'enveloppe n'a été trouvé** dans `S` ni `L` (recherches de noms) : ni Calendrier, ni Mérite, ni DATA, ni Débrief. Les sources à l'octet sont les workflows n8n eux-mêmes (`L1_fichiers_a_deposer.md`). Ce qui suit les décrit.
2. **Calendrier** : le plan SKILLS du 28/11 donne entrées, sorties, chaîne et adaptations. L'historique se lit dans `contexte.historique_calendrier`.
3. **Mérite** : paramètres de `merite.interroger` établis (fiche à 9 champs nommés, 15 intentions). Les valeurs admises restent [I]. L'interprète vit dans l'orchestrateur de production.
4. **Analystes de jeu** : les trois workflows « Analyse de cartes de score » sont nommés ; paramètres du Débrief en lecture établis. La définition du périmètre reste à Kris (K4-2).

## 1. Sources et fraîcheur

| Réf. | Fichier | Date de la source | Lecture |
|---|---|---|---|
| P1 | `S\PLAN_OPERATIONNEL_LOT1_recherche_et_calendrier_v1_2026-11-28.md` | 28/11 | fenêtres |
| P2 | `S\NILS_lot_G_competences_recette_et_contrats_v1.md` | 25/11 | fenêtres |
| P3 | `S\INTEGRATION_CORE_v1\04_ENVELOPPES_N8N\ENVELOPPES_specification_v1.md` | 25/11 | fenêtres |
| P4 | `S\CONCEPTION_merite_fiche_detaillee_et_etat_merite_CORE_v1.md` (non appliquée) | 25/11 | fenêtres |
| P5 | `S\INTEGRATION_CORE_v1\01_CONTRATS\merite.fiche_detaillee.parametres.schema.json` et `.reponse.schema.json` (v2, « candidat ») | non datés | entiers |
| P6 | `S\RECETTE_VPS_MERITE_R1_resultat.md` | non relevée (26/11 selon ATLAS) | une fenêtre |
| P7 | `S\PASSATION_ENVELOPPES_COMPETENCES.md` ; `S\INVENTAIRE_capacites_restantes_v1.md` | non datée ; 25/11 | entier ; fenêtre |
| Q1 | `L\01_INVENTAIRE\LEGACY_INVENTAIRE_WORKFLOWS_ET_VERSIONS_v1.md` | 28/11 | fenêtres |
| Q2 | `L\08_REFERENTIEL_ACQUIS\LEGACY_REGISTRE_PATRIMOINE_FONCTIONNEL_v1.md` | L2, v1 | fenêtres |
| Q3 | `L\03_REVERSE_ENGINEERING\LEGACY_FICHE_01_ORCHESTRATEUR_v2.9.56.md` et `LEGACY_FICHE_02_AGENT_v1.9.79.md` | production au 21-24/11 | fenêtres |

Les constats datent de 6 à 12 jours. L'état actuel des workflows, d'« Appels » et des bases de recette est [I].

## 2. Enveloppe Calendrier `RvwcQD6bSA8aaGms` (v0.1, banc ; mise à jour du 22/11 selon Q1)

| Point | Extrait | Réf. |
|---|---|---|
| Capacités | `calendrier.prochaines_epreuves`, `.epreuve`, `.rechercher` : trois noms, **un seul traitement**, tout dépend du message | P1 §3.1 |
| Entrées | `parametres.message` (2000 car. au plus), `parametres.position{lat,lng}` facultatif, `joueur.fanzone_uuid`, `contexte.historique_calendrier` (6 derniers échanges ; le code lit les 2 dernières questions de session), `budget{ms, appels_llm_max}` | P1 §3.1 |
| Construction par « Appels » v0.1.13 | ce CC-1 est construit **sans `session_id`** | P1 §3.1 |
| Format de l'historique | `[{quand:'session', question, reponse?}]`, 6 au plus, tiré des tours du fil du domaine calendrier | P1 §5, A5 |
| Chaîne | un appel de modèle (message vers filtres, outil imposé `chercher_calendrier`, 18 champs, aucune rédaction), puis code déterministe qui recoupe les filtres avec le texte (période, catégorie ou région non dite : supprimée), puis `nils_calendrier`, puis gabarit | P1 §3.1 |
| Sorties | `texte_valide{texte, garder:true, choix[], type_reponse}` ; `resultat{total, blocs[], filtres, intention, comprehension_ok, donnees}` ; `limites` ; `manques` (`club_non_relie`, `lieu_non_reconnu`, `ligue_non_reconnue`, `comprehension_absente`, `hors_couverture`, `calendrier_indisponible`) ; `conclusions_interdites` ; `trace{appels_llm, tokens_in, tokens_out, ecritures:0}` | P1 §3.1 |
| Usages et boutons | « Les 10 suivantes », « Par golf », « Ce week-end », « 18 trous », « Autour de moi » ; suivi « Et dans le 92 ? » ; pagination ; « Comment je m'inscris ? » ; « Les départs sont sortis ? » (statut et lien, pas les horaires du joueur) | P1 §1, §6 |
| Dépendances actuelles | **production** : lecture REST de `nils_calendrier` et modèle Anthropic (Haiku). Interdits en recette. L'original ne doit jamais être appelé | P1 §3.1, §8 r.11 |
| Données de recette | FanZone Recette : aucune table de compétitions, ni `nils_calendrier`, ni `compagnon.lieu_resoudre`, géographie vide | P1 §3.1 |

**Adaptations proposées par SKILLS** (copie « v0.2 recette », original intact) [P1 §3.2] :

| Id | Changement | Taille |
|---|---|---|
| C-a | appel Anthropic remplacé par un appel OpenAI de recette, mêmes consignes et schéma ; lecture de l'argument d'outil adaptée | 1 nœud + 3 lignes |
| C-b | REST de production remplacé par `nils_calendrier` en base de recette, rôle dédié, transaction en lecture seule | 1 nœud |
| C-c | `trace.modele` réel ; la source « llm » ne nomme plus Haiku | 2 lignes |
| C-d | `sources[]` avec `publique` et `restitution_autorisee` | 1 ligne |
| C-e | `parametres.comprehension` facultatif : filtres fournis, appel de modèle sauté, même recoupement | 1 branche |
| C-f | si `session_id` est ajouté au CC-1 : membre recontrôlé avant lecture ; aujourd'hui `membre` est celui de l'appelant, écarté après coup par « Appels » | 2 nœuds, « à décider » |

Inchangés selon P1 : « Lire l'appel », « Paramètres calendrier », recoupement, « Réponse calendrier », « Sortie CC-2 », « Refus », panne simulée.

**Fournisseur** : option B (appel dans la compétence) recommandée par SKILLS ; option A (lecture par le conducteur, via C-e) « à retenir plus tard ». Coût estimé en B : 2000 à 2500 jetons d'entrée, environ 150 en sortie par appel ; tarif non lu.

**Bancs** : T1 (22 cas, dont 15 questions réelles) contient des identifiants de membres réels et des extraits de production : **non lu, non déposé**. P1 §3.3 décrit CA01 à CA13 (passe sans modèle, passe avec, position, pagination, suivi, injection, identité, club non relié, fraîcheur, pannes, budget, trace, preuves) et un jeu synthétique daté par rapport à l'exécution (§7 : 40 compétitions, 6 clubs fictifs, géographie minimale).

**Risques relevés par P1 §8, à porter à SECURITY** : identité du membre prise dans l'appel ; position transmise à la base et à la trace ; contacts de clubs restitués ; sécurité par lignes désactivée sur des tables de FanZone Recette au 28/11, « à traiter avant tout chargement » (état actuel [I]).

**Chaîne de production de référence** [Q3, fiche 02] : « Paramètres calendrier1 », « Comprendre le calendrier (Claude)1 » (Haiku, 20 s, 400 jetons), « Appel calendrier1 », « Calendrier (Fanzone)1 », « Réponse calendrier1 » (drapeaux de mise en page `CARTE`, `LEGER`, `SOULIGNE`, et `LIEU` sur l'appel). Relance courte `RELANCE_CAL_ELARGIE` dans l'orchestrateur, testée avant l'avis de Jev (LEG-0005, P1) ; aide à l'import d'une compétition de club en texte fixe (LEG-0006, P2) ; LEG-0029 (P1). Parité entre l'enveloppe du 22/11 et cette chaîne : [I].

## 3. Enveloppes Mérite

### 3.1 `merite.interroger`, `fWz91XXZS0W4rt09` (greffée, banc ; 25/11)

| Point | Extrait | Réf. |
|---|---|---|
| Paramètres | `parametres.fiche` : intention, sujet, liste, sexe, categorie, zone, ligue, periode, nombre (15 intentions) ; `parametres.question` | P2 §4 |
| Sortie | `texte_valide` (gabarit « Format merite » copié à l'octet de la production, préfixe d'empreinte déclaré `b1b459f5`) avec `ui` ; `resultat` brut ; `suggestions` en boutons-fiches ; `partiel` et `precision_*` quand une précision manque | P2 §4 |
| Écritures | deux : journal (toujours) et contexte `nils_m.contexte` | P1 §9 ; P2 §1 ; P3 §A |
| Épreuves | M06 à M09 en lecture ; **M01 à M05 non exécutés** (effets persistants) | P3 §A |
| Contrat commun | identité recontrôlée par `_nils_fiche_active_compte` ; divergence : `refus / identite_non_prouvee` | P2 §3 |

La section de P2 est lue en partie (deux lignes voisines d'un mot-clé de personne exclues, après la précision).

Non établi : valeurs admises de chaque champ, liste des 15 intentions, forme de `resultat` : [I], dans le code de l'enveloppe.

### 3.2 État conversationnel [P4 §B]

`nils_m.contexte` : une ligne par utilisateur (fiche, intention, nombre de tours), écrite à chaque statut `ok` ou `nc` ; remise à 1 après 30 minutes ; la limite de 10 tours n'est pas dans la fonction. Cible que la source dit validée par Kris le 25/11 : état fusionné dans l'**état commun** ; limites de 30 minutes et 10 tours non reproduites ; `fiche` et `intention` deviennent des champs de cet état ; en recette, l'enveloppe transmet `fiche_precedente` dans le contexte CC-1 ; bascule vers une fonction sans écriture de contexte sous GO distinct.

### 3.3 Interprétation et chaîne de production [Q3, fiche 01]

Nœuds : « Entree merite », « Interpréter (Mérite) ? », « Interprète (Haiku Mérite) » (Haiku, 15 s, 400 jetons, sortie forcée par l'outil `remplir_fiche_merite`, seul prompt de modèle de l'orchestrateur), « Lire la fiche (Mérite) », appel `nils_merite`, attente éventuelle de la fiche par le service VPS puis relecture, « Format merite ». En cas d'échec ou de vide, « Repli après Mérite ? » retombe sur la chaîne standard. Chiffres issus de la base. Acquis LEG-0014 (P0, « détail des replis à rejouer ») et LEG-0015 (P0).

### 3.4 `merite.fiche_detaillee`, `kZQ1Qde4850tASFL` (banc ; 26/11 selon Q1)

- Paramètres (P5) : `requete_id` obligatoire, puis **soit** `joueurs[]` (1 à 40 clés), **soit** `reprise` ; `mois` facultatif ; licence interdite en entrée ; aucun autre champ.
- Réponse (P5) : `statut` `ok`, `partiel`, `partiel_sans_fiche`, `vide`, `refus` ; motifs par ligne dont anonymat et récupération en cours ; ni licence ni âge brut.
- Elle désigne des joueurs par clé : **ce n'est pas le périmètre « soi seul »**. Hors v1 (RAC-A1), maintenue au patrimoine.
- P6 : une exécution manuelle réussie avec appel réel du service VPS. Elle ne vaut pas qualification pour NILS ENGINE.
- `S\service_fiche_merite.py` et `service_fiche_merite_INFO.md` : comptages de motifs de secret non nuls ; **non lus** (chemins seuls).

## 4. Analystes de jeu

Périmètre repris de CAP-INV §2.1, **proposé, ouvert (K4-2)**. Le terme reste non défini.

| Objet | Extrait | Réf. |
|---|---|---|
| DATA banc `wRuzDjpfpylqZNIz` | mise à jour 24/11 ; porte le contrat CC-1/CC-2 extrait au dépôt | Q1 |
| DATA recette `1SHVmSS8rM9r1AfZ` | mise à jour 26/11, inactif au 28/11 | Q1 |
| Débrief banc `h4pBQovD4tcNz3jc` | 25/11 ; `debrief.entonnoir` : `parametres.secteur` (`depart`, `fers`, `putting`, `petit_jeu`) ; `partiel / aucune_carte_recente` : ne pas commenter la dernière partie | Q1 ; P2 §4 |
| idem, dossier | `debrief.dossier_epreuve` : `parametres.trn_id`, `parametres.type` (`federal`, `club`) ; `vide / carte_non_trouvee` ; réservé à la fiche « moi » ; interdits : désigner seul un secteur responsable, citer un chiffre absent, nommer base ou fonction | P2 §4 |
| Écritures du Débrief | trois capacités suspendues, `refus / capacite_suspendue_ecriture` ; décision de Kris requise | P2 §4, §6 |
| Débrief recette `BaAmCopTnRFMWLun` | mise à jour 26/11, inactif au 28/11 | Q1 |
| Analyse de cartes de score (3, inactifs, « historique de référence », P1, mise à jour 04/11) | `QRTcH7wNduVX4iZ9` (Analyse d'une carte v1) ; `NpSqXrDhTQT7QE8Q` (v1.1, test manuel) ; `7lhAyoJkZKLB0Qgk` (Référentiels de l'analyse v2.2) | Q1 |
| Analyse en production | Edge `chat-analyse` (20 s) appelée par l'orchestrateur, avec « Repli après analyse ? » ; code hors n8n, non lu, « non reconstituable depuis les JSON » | Q1 §7 ; Q3 |
| Acquis | LEG-0027 (diagnostic d'entonnoir, P1), LEG-0028 (cause de trou, P1). LEG-0010 : ligne non relue (fenêtre exclue) | Q2 |

CAP-INV §6.1 : ligne 1 levée (noms, identifiants, dates) ; lignes 2 et 3 levées en partie ; ligne 4 levée pour les contrats, pas pour le code.

## 5. Restent [I]

Code des enveloppes ; consignes et schéma de `chercher_calendrier` ; correspondance entre `joueur.fanzone_uuid`, le `membre` lu par la fonction et l'identité scellée ; définitions et droits de `nils_calendrier` et `nils_merite` ; version actuelle d'« Appels » face à la v0.1.13 décrite ; contenu des copies `data` et `debrief` ; présence de `data.analyse_carte` dans `1SHVmSS8rM9r1AfZ`.

## 6. Couverture, exclusions, écarts

- Cinq Glob exigés sur `S` et sur `L` : aucun résultat.
- Non ouverts : fichiers exclus au mandat ; fichiers de « banc » et fixtures ; `EXPORT_DEFINITIONS_PROD_LOT1_v1` (aucune tentative) ; `CONSTATS_SKILLS_droits_recette…` (comptage seul).
- RC-DP : lignes à mot-clé de personne exclues avec deux voisines. Mots-clés « token » et « secret » examinés par un motif limité aux mots voisins et jugés génériques (compteurs de jetons ; intitulés de contrôle). La ligne « secret » de Q2 est restée exclue ; celle de Q1 a été lue (compte de clés publiables masquées, aucune valeur). Dans Q1, une suite de chiffres a été localisée par comptage par tranches, sans affichage, et exclue.
- Écarts : dans P6, la ligne 4, voisine d'une ligne à mot-clé, a été lue (titre de section). P1 affiche en annexe des identifiants de projets de recette : non repris. Deux listages de noms ont été lancés avec pour dossier de départ `C:\NILS` (motif borné à `depot_cartes`) et la racine du dépôt (motif borné à `preparation\RACCORD`), contre le mandat et S-2 ; aucun contenu ouvert.

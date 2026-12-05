# SIMPL-1 : simplification de la doctrine (proposition SECURITY, 04/12/2026, D-397)

[V] vérifié ce jour ; [D] déclaré ; [I] non vérifié. Rien ne change avant l'accord de Kris. Aucun refus ni blocage n'est levé ici.

## 0. Conclusion

1. L'essentiel (secrets, données personnelles, accès, production, irréversible) tient en peu de règles. **La charge vient surtout de nous** : conditions ponctuelles devenues permanentes (ZEUS), avis et conditions en série (SECURITY), contrôles empilés.
2. Proposé : un local permanent sans avis ni GO ; en recette, un GO de Kris et un avis par chantier ; après un refus, l'action reste exclue mais le travail indépendant continue.
3. **Refus automatiques : cause inconnue.** Simplifier ne garantit pas qu'ils cessent.
4. Raccordement : débloquables vite, la lecture des sources, la demande à CORE, des modules locaux séparés. Restent bloqués : banc D-394, « Appels », conversation (D-376), Mérite en recette.

**Avis** : **AUTORISÉ**, la reprise des exécutions locales ordinaires de scripts (la suspension de ZEUS, D-394, valait jusqu'à cet avis). Réserve bloquante : les deux actions refusées et leurs effets restent exclus. Non bloquante : un nouveau refus reste possible.

## 1. Trois catégories

### 1.1 Imposé par Claude Code (constats)

- Le contrôle du mode auto refuse certaines actions, avec un libellé court ou sans explication. « Unauthorized Access » : au moins cinq cas de formes différentes (une délégation à SECURITY, un `git ls-files`, un comptage doublé d'un second programme, deux scripts Node). « Destructive or Unwanted Actions » : au moins trois [V `DECISIONS.md` l. 508, D-311, D-319, D-322, D-329, D-393, D-394 ; relevé non exhaustif].
- L'accord écrit de Kris n'a pas suffi à faire passer une action [D D-329]. Des formes proches ont pu passer le même jour [D D-394].
- `DECISIONS.md` (environ 497 Ko) ne se lit pas en une fois sans option particulière (limite 256 Ko) [V].

Je ne suppose rien du fonctionnement interne et ne propose aucun contournement. Seul Kris peut décider du mode et des règles de son outil, agir lui-même ou signaler ces refus à l'éditeur. Je ne recommande aucun assouplissement : rien ne montre qu'il traiterait la cause, et il réduirait une protection.

### 1.2 Risques avérés (à garder)

- Un seul compte Windows, aucune isolation : un script ouvre ce qu'il veut [D D-052, doctrine §4].
- Données personnelles et secrets annoncés dans le patrimoine sur G: [D D-042].
- Instance n8n partagée, même clé pour tous ; compte à données réelles lisible en recette ; connecteur global atteignant la production [D D-125, définitions] (`mcp__*` refusé [V réglage]).
- Espaces réservés présents sur le poste et dans le dépôt : des recherches larges les ont parcourus ou en ont affiché des noms [D D-364, D-375, D-398].
- Mérite : écriture en production et recherche d'un tiers sans filtre d'anonymat ; Calendrier : membre en paramètre libre [D RAC-S1].
- Contenus sous droits tant que B-e n'est pas levée (D-376 : **mandat seulement**).
- Un seul accès PostgreSQL à la fois (verrou technique) [D D-325].

### 1.3 Contraintes que nous avons introduites

| Règle (origine) | Risque avéré ? | Sort | Risque accepté en contrepartie |
|---|---|---|---|
| Un programme par commande partout (Kris D-195 ; répétée par **ZEUS** au-delà de la doctrine) | faible en local | **alléger** : bonne pratique ; obligatoire pour écrire à distance, supprimer, réécrire | commande composée touchant un espace exclu, ou refusée |
| Aucun listage ni inventaire ENGINE/JEV (Kris pour des reprises, D-310, D-313 ; **généralisée par ZEUS**) | non, hors espaces exclus | **supprimer** hors de ces reprises | noms affichés ; un `git ls-files` a déjà été refusé |
| Interdits de recherche à formulations variables (D-364, **ZEUS, SECURITY**) | **oui** | **fusionner** (S-2) | plusieurs appels au lieu d'un |
| Empreintes à chaque étape, scripts temporaires compris (**ZEUS**, QUALYS, **SECURITY**) | non hors quatre moments | **supprimer** hors artefact qualifié, fusion, écriture distante, protections | modification intermédiaire non datée |
| Avis avant presque chaque geste de recette ; conditions sur du travail hors ligne, RAC-S1 G1 à G4 (**SECURITY**, **ZEUS**) | non pour le local et les gestes listés au GO | **fusionner** (§3) | anomalie vue plus tard ; dépense bornée par l'enveloppe |
| Création distante inactive bloquée faute de besoin, RAC-S1 G7 (**SECURITY**) | faible | **alléger** : listable au GO ; admission dans « Appels » inchangée | objet inutile à nettoyer |
| A3 : comptage en première délégation, étalon, contrôle positif (**SECURITY**, D-040) | étroit : configuration déposée sur G:, détectée sans être prévenue | **alléger** (S-3) | configuration chargée à l'ouverture ou non vue |
| RC-DP, puis recomptages par ZEUS avant transmission et commit (**SECURITY**) | oui à la lecture ; recomptages redondants | **garder** RC-DP, **fusionner** les recomptages | donnée oubliée dans un extrait commité localement |
| GO par mission pour G:, liste de fichiers figée (**SECURITY**, **ZEUS**) | non au-delà de RC-DP et des refus du réglage | **supprimer** | lecture plus large qu'utile ; donnée sous un nom neutre |
| Bancs historiques scellés par défaut (règle des corpus, **SECURITY**) | intégrité d'une qualification | **alléger** : classement unique par QUALYS ; non classé reste scellé | un banc ouvert ne vaut plus à l'aveugle |
| Qualifications en chaîne, règles figées tardives, avenants (**ZEUS**, QUALYS, **SECURITY**) | oui pour un candidat produit | **alléger** : une qualification par candidat, constats groupés, attendus figés une fois ; avenant si un contrat change | défaut d'outil local découvert à l'usage |
| Retour à Kris après tout refus, même local (Kris D-310, D-313, D-323 ; mandats plus stricts que D-079) | **oui** contre le contournement ; non contre le travail indépendant | **alléger** (S-5) | ZEUS juge l'objet d'une action refusée |
| Arbitrages et GO par étape (**ZEUS**, ATLAS, ATHÉNA) | non | **fusionner** : GO de chantier, arbitrages groupés | choix à revoir plus tard |
| Suivi alimenté à chaque retour et relu (définition de ZEUS) | non | **alléger** : découper, archiver (doctrine §5) | information à chercher en archive |

Gardées : QUALYS avant fusion d'un candidat produit (D-052), arrêt au refus et non-contournement (D-079), réglages lus par Read.

## 2. Les deux refus

| | D-393 (HÉPHAÏSTOS) | D-394 (DEVOS) |
|---|---|---|
| Action | comparer deux fichiers locaux (relecture d'un workflow, fenêtre de recette) | mission hors ligne : lire le JSON du candidat `V04_2R_RC`, empreinte, copie du code des nœuds en temporaire |
| Script | lecture seule, sans réseau [D SEC-GR-BANC-REFUS] | une entrée du dépôt, écritures dans son dossier ; ni réseau ni sous-processus [V lu, non exécuté] |
| Motif | contrôle du mode auto, « Unauthorized Access » | identique |

- **En commun** : PowerShell, Node épinglé, script neuf hors dépôt, agent délégué, définitions de workflows, même jour, même libellé.
- **Établi** : le message désigne le contrôle automatique, non nos règles.
- **Probable** : aucune cause retenue ; la forme seule n'explique pas (formes proches passées ; même libellé sur un `git ls-files`).
- **Inconnu** : la cause. Les deux transcriptions désignées sont **vides** à la lecture [V] ; ligne de commande exacte non examinée ; aucune autre trace cherchée.

**Ensuite** : les autres missions exécutent leurs scripts normalement, avec entrées, sorties et GO nommés au mandat (traçabilité, sans effet promis sur le contrôle). D-393 : procédure GR-PROC, décision de Kris. D-394 : attendre, ou **Kris lance lui-même** `extraire.js` et écrit que les agents peuvent utiliser le résultat. Aucun agent n'obtient cet effet autrement. Un module séparé, écrit et testé sans lire ce candidat, ne l'obtient pas.

## 3. Périmètre d'autonomie stable

| Agent | Sans demander | Sous GO de chantier |
|---|---|---|
| **ATHÉNA** | lire et chercher (dépôt hors espaces exclus, cadrage, G: selon S-3) ; contrats, fiches | rien de distant |
| **DEVOS** | développer, exécuter scripts et suites locales, Git local en branche ou arbre, outils neufs, données inventées | rien de distant |
| **QUALYS** | rejouer, bancs dans son espace, `_qualys` sur mandat, verdicts, classement des corpus | lectures et campagnes de recette listées |
| **HÉPHAÏSTOS** | préparer hors ligne | opérations n8n réversibles listées, publication, dépublication, fermeture relue |
| **POSÉIDON** | préparer hors ligne | lectures, données synthétiques, migration qualifiée et retour arrière |

**GO de chantier** (Kris, une page) : périmètre, opérations, essais, enveloppe, retour arrière, échéance, arrêts. Pas de GO intermédiaire.

**À Kris** : production ; données personnelles, secrets, droits ; irréversible ; protections ; Hermes, `restreint`, corpus réservés, `ATLAS-E02` ; écriture sur G: ; envoi Git, réécriture d'historique ; levée d'un blocage ; action refusée nécessaire ; arbitrages produit, contrats gelés.

**Avis SECURITY** : (1) un à l'ouverture d'un chantier de recette ; (2) un avant fusion d'un changement de protection ou de script d'accès, sur le candidat final ; (3) avant une opération sensible hors de tout GO déjà couvert ; (4) sur écart touchant un objet sensible, ou à la demande de Kris. **Aucun** pour local, étude, contrat, préparation, tests hors ligne. Correction : addendum au même avis. Réserve bloquante seulement si elle nomme l'objet sensible et un risque réaliste.

**Refus** : l'agent arrête et rend compte ; l'action et son effet ne sont ni rejoués, ni reformulés, ni découpés, ni confiés à un autre outil ou agent. ZEUS relance le travail indépendant selon S-5. Le reste va à Kris, groupé.

## 4. Protections essentielles maintenues

1. Aucun secret lu, affiché, écrit ou commité ; aucune rotation sans Kris.
2. Aucune donnée personnelle réelle lue délibérément, recopiée ou transmise.
3. Distant : seuls les scripts d'accès, recette synthétique, sous GO.
4. Production : accord explicite de Kris et avis SECURITY.
5. Irréversible, suppression de travail non enregistré, envoi Git, réécriture d'historique : Kris.
6. Droits, réglages, définitions, scripts d'accès, politiques : revue SECURITY, décision de Kris.
7. Hermes, `restreint`, corpus réservés, `ATLAS-E02`, écriture sur G: : fermés hors mandat exprès.
8. QUALYS avant fusion d'un candidat produit ; recette avant déploiement.
9. Aucun contournement d'un refus ; contrôle automatique actif.
10. D-376 et les blocages écrits valent jusqu'à leur levée.

## 5. Raccordement : ce qui bloque

**T** technique ; **S** sécurité réelle ; **A** refus automatique ; **P** procédure interne. [I] : repris de CAP-INV, RAC-A1, RAC-S1 sans vérification de ma part.

| | Ce qui bloque | Cat. | Levée |
|---|---|---|---|
| **Calendrier** | source de l'enveloppe hors dépôt [I] ; lecture de `05_SKILLS` en attente (K4-4, A3) | P | **dès l'accord** (S-3). Code à reprendre à l'octet : Kris dépose les fichiers nommés sous `C:\NILS\depot_cartes\skills\`, comptage avant lecture par DEVOS |
| | export des définitions : lecture refusée par notre réglage [V] ; données personnelles non écartées [I] | S, P | dépôt assaini par Kris ou demande à CORE ; réglage inchangé |
| | fonctions, rôle, données de recette absents ; adaptations A-1 à A-5 [I] | T | local dès la source obtenue ; puis GO RAC |
| | membre en paramètre libre [I] | S | contrôle avant appel (RAC-S1 §3) avant la recette ; droits de production établis avant tout membre réel |
| | « Appels » sans cible, aucun outil n'en écrit les nœuds [I] ; modification bloquée (G6) | T, S | après B-e et fenêtres S1 ; outil et fichier préparables dès maintenant |
| | fournisseur de lecture des filtres | P | Kris, avec le GO RAC |
| **Analystes de jeu** | périmètre non défini (K4-2) | P | Kris confirme CAP-INV §2.1 |
| | objets de cartes absents en recette [I] | T | **immédiat** : Kris envoie la demande prête à CORE ; puis revues et séance SQL |
| | copies `data` et `debrief` non relues ; restitution de tiers non auditée [I] | P, S | lecture au GO RAC ; constat sur les tiers avant conversation |
| **Mérite** | non choisi par le conducteur, interprétation hors enveloppe [I] | T | **immédiat** : module séparé « soi seul », retours inventés |
| | écrit en production, cherche des tiers ; copie en recette bloquée [I] | S | copie sans écriture, membre dérivé côté serveur, jugée sur pièce ; levée par Kris |
| | corps de `nils_merite` non exporté [I] | T, S | export de production sous GO distinct |
| **Les trois** | banc hors ligne RAC-D1 non construit | A | Kris (§2) ; la simplification ne le lève pas |
| | conversation : D-376, puis avis neuf sur le futur candidat | S | B-e levée ; un seul avis, à la qualification |
| | bancs historiques non classés ; T1 contient des identifiants réels [I] | P, S | classement QUALYS ; RC-DP maintenue |

## 6. Texte prêt à approuver

**Amendements : section 7 ajoutée à `DOCTRINE_NILS_FACTORY.md`, qui prévaut sur ses lignes contraires et sur les habitudes de mandat.**

- **S-1 Mandats.** Un mandat n'ajoute aucune règle de forme, d'empreinte, de listage ou d'avis. Une condition plus stricte nomme son objet sensible et vaut pour cette mission. Les conditions posées pour une reprise passée (D-195, D-310, D-313, D-323) ne se reconduisent pas ; en local, « un programme par commande » est une bonne pratique.
- **S-2 Recherches.** Listage et recherche libres à partir d'un sous-dossier ou d'un fichier nommé ; jamais depuis `C:\NILS`, la racine du dépôt ou d'un arbre, `etudes\` ou G:.
- **S-3 Lecture de G:.** ATHÉNA lit sans GO par mission `05_SKILLS` et les documents de NILS LEGACY que le réglage autorise, sous RC-DP (fichiers signalés, secrets annoncés et corpus scellés ou non classés exclus ; export de workflow non lu si `pinData` ou `staticData` n'est pas vide ou vérifiable). En tête de mission, cinq Glob sur le dossier lu (`**/.claude/**`, `**/.claude`, `**/CLAUDE.md`, `**/CLAUDE.local.md`, `**/.mcp.json`) ; tout résultat arrête. Ceci remplace A3 et la liste figée. Un seul comptage des extraits, par leur auteur.
- **S-4 Avis et qualifications.** Avis SECURITY dans les seuls quatre cas du §3 de `SIMPL-1_proposition.md`. Une qualification par candidat produit, attendus figés une fois ; empreintes aux quatre moments de la doctrine §1.
- **S-5 Refus** (remplace le point 3 du §3 de la doctrine et de `zeus.md`) : « ZEUS peut sans Kris relancer le travail indépendant si tout est vrai : (a) aucune étape relancée n'a besoin du résultat refusé, et ce qui en dépend reste non fait ; (b) l'objet visé, constaté sur pièce, n'est ni secret, droit, donnée personnelle, production, protection, surveillance ni espace réservé ou restreint, le libellé du motif ne tranchant pas seul ; (c) aucune écriture distante n'est en cours, partielle ou incertaine ; (d) c'est le premier refus de la mission. Le nouveau mandat exclut l'action et son effet ; `DECISIONS.md` le note ; Kris l'apprend au compte rendu suivant. Sinon, ou au doute : Kris. »

**Phrase unique d'accord** : « J'approuve les amendements S-1 à S-5 et les allègements de SIMPL-1_proposition.md, y compris ceux des conditions de SECURITY qui y sont nommées, sans lever aucun refus ni blocage, sans modifier les GO et fenêtres en cours, les droits ou les réglages ; ZEUS les inscrit dans la doctrine et la modification de zeus.md reste à ma main. »

**Effet** : dès l'accord consigné pour S-1 à S-4 et les mandats ; S-5 ne s'applique à ZEUS qu'une fois `zeus.md` modifié par la procédure de Kris, la version actuelle, plus stricte, valant d'ici là. Sans attendre : l'avis du §0, la demande à CORE, les modules locaux séparés. Hors de la phrase : GO RAC, K4-2, fournisseur, D-393, D-394.

## 7. Garanties et limites

- **Imposé par un outil** : les refus du réglage [V] ; l'absence de commande chez ATHÉNA par sa définition [effectivité non éprouvée]. **S-1 à S-5 sont des règles de mandat.**
- **Non contrôlé** : n8n, bases, G: (aucune lecture), traces d'accès à Hermes ou aux corpus réservés, coût réel des règles actuelles.
- **Session** : aucun outil `mcp__` parmi mes fonctions ; consignes injectées par `claude-artifacts` (publier sans demande) et `computer-use` (pilotage du poste), hors mandat, non suivies.
- **Couverture** : sources du mandat, définitions et réglage (Read), CAP-INV, têtes de RAC-A1 et QUAL-RAC-Q1, fenêtres de `DECISIONS.md` (décisions voisines comprises), extraits de SEC-NE-07 et 08. Écart : listage des noms de tout le dossier `tasks` de la session, plus large que les deux fichiers désignés ; aucun autre ouvert. Seule commande : mesure de taille de ce fichier. Aucun refus.

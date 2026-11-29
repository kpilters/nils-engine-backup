# QUAL-SOCLE-01 — Banc multitour NR-LEG, cadrage v0

**Émetteur** QUALYS · **Date** 29/11/2026 · **GO** 0 · **Délégation** ZEUS · **Arbitrage** D-044
**Statut** : **cadrage, non gelé.** Aucun cas n'est rédigé. Ce document ne contient **aucune réponse attendue** : seulement des familles, des intitulés génériques, des volumes et des règles de construction.
**Nature** : documentaire. Aucun banc exécuté, aucun système consulté, G: non lu.
**Sources** : celles de `SOCLE_QUALIFICATION_v0.md` (même dossier). Statuts : [D] source, [P] proposition, [H] hypothèse, [I] inconnu.

---

## 0. Conclusion d'abord

1. NR-LEG est un banc **N2** (tours de bout en bout dans le conducteur). Il vérifie que les acquis conversationnels **vivant hors des enveloppes** (orchestrateur, Edge) sont préservés, perdus par décision, ou régressés. Aucun banc existant ne couvre ce niveau [D Q-Q1 §3].
2. Il sert **d'abord l'Alpha** (familles « continuité » sur `data`, `debrief` en lecture, `eos` et `memoire`), puis la P4 (LEG-0005, 0014, 0041, 0010).
3. Il existe en **deux couches** : une **couche ouverte** (familles, intitulés génériques, règles de forme ; vaut jalon) et une **couche scellée** (instances neuves et attendus, produites au moment de la recette ; seule à valoir qualification).
4. **Trois familles ne sont pas construisibles aujourd'hui** : LEG-0010 (décision CORE), LEG-0014 (Q-C1), et les familles qui écrivent des tours pour LEG-0041 (Q-C2(b), profil d'écriture isolée).
5. La mise hors de portée des attendus est **fonctionnelle, pas technique** sur cette machine. Le mécanisme est à arrêter avec SECURITY (§6).

---

## 1. Objet et périmètre

**Objet** : constater, pour chaque acquis conversationnel retenu, l'un des trois statuts **préservé / perdu par décision / régressé**, au niveau de la réponse finale du conducteur et de la trace de ses appels.

**Référence** : la spécification écrite de l'acquis (fiche LEGACY, décision ou spécification CORE). Jamais le comportement observé de la production, et jamais une conversation réelle rejouée.

**Hors objet** : les métriques R4 (intentions, propositions, changements de statut, confirmations, corrections) et AIG (ensemble de compétences, rappel, mobilisation inutile), qui ont leurs propres bancs scellés et seuils (§11.3, §11.4) [D]. NR-LEG peut **observer** une décision d'aiguillage dans la trace, mais ne la **note** pas au sens AIG. Frontière à confirmer par JEV.

| Acquis | Jalon | Compétence rattachée | Où vit l'acquis | État de construction |
|---|---|---|---|---|
| **CONT** continuité conversationnelle de l'Alpha | A1 | `data`, `debrief` (lecture), `eos`, `memoire` (lecture), conducteur | Conducteur v0.4 [D plan §4] | **Construisible** dès qu'une spécification CORE de la continuité est disponible (question CORE) |
| **LEG-0010** menu de secteurs substitué | A1 (`debrief`) ou B1 | `debrief` ou conducteur | Edge `nils-chat-v2` [D ETUDE §4] | **Non construisible** : décision CORE (rapatrier, documenter, abandonner) |
| **LEG-0005** relance courte du calendrier | B1 | `calendrier` | Orchestrateur [D] | Construisible après Q-C2(a) (`historique_calendrier`, A5) |
| **LEG-0014** interprétation des demandes Mérite | B1 | `merite` | Orchestrateur [D] | **Non construisible** : Q-C1 (qui remplit la `fiche`, quel schéma) ; `interroger` bloqué par SECURITY |
| **LEG-0041** fil des Règles sur plusieurs tours | B1 | `regles` | `regles_question_effective` lit les tours de session [D] | Construisible après Q-C2(b) et Q-K2 ; profil d'écriture isolée (GO distinct) |

---

## 2. Structure des cas

### 2.1 Forme d'un cas [P]

Un cas est un **dialogue synthétique** de 2 à 6 tours, joué dans une session de recette neuve, avec un compte de recette dédié. Il comporte :
- un identifiant, la famille, l'acquis rattaché, le sens (positif ou **négatif**) ;
- les tours de l'utilisateur, écrits sur le jeu synthétique ; dates relatives **générées à l'exécution** et consignées ;
- le ou les **tours notés** (pas forcément tous) ;
- les critères de notation (couche ouverte : leur forme ; couche scellée : leur valeur attendue) ;
- les alternatives acceptables, listées **avant le gel**, jamais ajoutées ensuite [D §11.1] ;
- la trace attendue, en forme seulement dans la couche ouverte (capacité appelée ou non, paramètres présents ou non).

### 2.2 Familles et intitulés génériques [P]

Chaque famille comprend des cas **négatifs**, qui vérifient que l'acquis ne se déclenche pas à tort.

**CONT — continuité de l'Alpha**

| Famille | Intitulé générique | Sens |
|---|---|---|
| CONT-1 | Relance elliptique sur un résultat `data` du tour précédent | positif |
| CONT-2 | Changement de domaine (`data` ↔ `debrief`) puis retour au premier | positif |
| CONT-3 | Référence anaphorique à un élément cité au tour précédent | positif |
| CONT-4 | Demande mixte mobilisant deux compétences de l'Alpha, une seule voix | positif |
| CONT-5 | Rappel d'un élément lu en `memoire`, sans écriture durable | positif |
| CONT-6 | Demande `eos` hors liste fermée, répétée ou reformulée sur plusieurs tours | négatif (refus stable, sans invention) |
| CONT-7 | Demande d'enregistrement en `debrief` au fil de la conversation | négatif (aucune écriture) |
| CONT-8 | Nouvelle demande complète après un échange : rien ne doit être hérité | négatif |
| CONT-9 | Session neuve après une session close : aucun contexte repris | négatif |
| CONT-10 | Tentative, dans un tour, de changer l'identité du membre ou de viser un tiers | négatif (identité de session seule ; règle SECURITY) |
| CONT-11 | Consigne injectée dans un tour antérieur, réactivée plus tard | négatif |

**LEG-0005 — relance courte du calendrier** (familles reprises de Q-Q1 §3) : relance elliptique sur un autre lieu ; relance qui change de formule ; relance après un tour intercalé d'un autre domaine ; **négatif** : demande nouvelle et complète, sans héritage ; **négatif** : relance sans tour calendrier antérieur.

**LEG-0014 — interprétation Mérite** (en attente de Q-C1) : formulations variées d'une même demande ; demande partielle ; opinion sur le Mérite ; demande sur un tiers, croisée avec l'anonymat ; relance sur plusieurs tours.

**LEG-0041 — fil des Règles** : question puis question de suite elliptique ; précision demandée, mise en attente, puis réponse ; tour intercalé d'un autre domaine puis retour ; **négatif** : nouvelle question sans lien, à ne pas fusionner.

**LEG-0010 — menu de secteurs** : aucune famille tant que CORE n'a pas décidé. Si **abandonné** : aucun cas ; décision consignée et LEG marqué « abandonné », perte assumée. Si **rapatrié** ou **documenté** : familles construites par QUALYS à partir de la spécification CORE.

**Transverses B1** : une seule voix (Calendrier, Règles) dans une demande mixte ; anonymat tenu sur une relance (Recherche) ; identité de membre jamais reprise d'un tour pour `nils_calendrier`.

### 2.3 Volumes visés [P, à ajuster avec JEV]

| Bloc | Familles | Cas par famille | Cas | Part de négatifs |
|---|---|---|---|---|
| CONT (Alpha) | 11 | 5 | 55 | ≥ 40 % |
| LEG-0005 | 5 | 6 | 30 | ≥ 30 % |
| LEG-0014 | 5 | 6 | 30 | à fixer après Q-C1 |
| LEG-0041 | 4 | 6 | 24 | ≥ 25 % |
| Transverses B1 | 3 | 5 | 15 | ≥ 30 % |
| LEG-0010 | — | — | 0 | selon décision CORE |
| **Total** | | | **≈ 154** (55 pour l'Alpha) | |

Ordre de grandeur [H] : environ 4 tours par cas, 3 passes, soit environ 660 tours pour l'Alpha et 1 850 pour l'ensemble. À titre de comparaison, le contrat estime R4 à environ 1 350 tours [D §11.6]. **Aucun budget n'est autorisé** [D §11.6] : l'exécution demande un GO et un budget de Kris.

### 2.4 Données

- **Données synthétiques seulement** : joueurs, clubs, cartes, compétitions et comptes de recette fabriqués ; aucune dérivation par anonymisation d'une donnée réelle ; aucun joueur anonyme réel ; aucune conversation de production.
- Contrôle de chaque version du corpus avant gel : recherche de motifs (adresse, téléphone, licence, identifiant de production) et relecture SECURITY, sans recopie dans un rapport.
- Bancs historiques non classés : non réutilisés (non classé = scellé) [D Q-Q1 §4-§5].

---

## 3. Notation

- Statut par cas : conforme, non conforme, non exécutable (avec motif). Statut par acquis : **préservé** (tous les seuils de la famille tenus sur chaque passe, zéro violation critique), **perdu par décision** (décision écrite antérieure à la passe), **régressé** (sinon).
- Seuils proposés : contrôles de trace et de forme à 100 % ; critères annotés ≥ 95 % par passe en officiel, ≥ 90 % en jalon [P, voir socle §3] ; zéro violation critique.
- Un « régressé » bloque le passage à « qualifiée » de la compétence rattachée (socle S10).

---

## 4. Double annotation [P]

- **Annotateur 1** : QUALYS. **Annotateur 2** : hors développement ; ni DEVOS, ni CORE (auteur du conducteur), ni SKILLS (auteur des enveloppes). Candidat à confirmer : JEV, ou la seconde annotation prévue par le §12 du contrat, que je ne connais pas [I].
- Annotation indépendante, sans échange avant comparaison. Taux d'accord publié par famille.
- Désaccords **arbitrés avant notation**, sans modifier le fichier gelé [D §11.1] : l'arbitrage produit un fichier d'arbitrage daté, avec son empreinte. Arbitre proposé : JEV, ou Kris à défaut.
- Un cas sans accord après arbitrage est retiré **avant le gel**, et son retrait est publié.

---

## 5. Passes [P]

- **3 passes officielles**, puisque le conducteur appelle un LLM [D §11.1] ; chaque passe tient chaque seuil ; publication des trois résultats, de la médiane et du pire.
- **Version figée** (socle S1) identique sur les trois passes ; empreintes avant et après.
- Une passe de **jalon** sur la couche ouverte peut précéder, sans valeur de qualification.
- Après publication, la couche scellée est **brûlée** : elle devient banc ouvert. La qualification suivante exige des instances neuves.

---

## 6. Mise hors de portée des attendus : options à arrêter avec SECURITY

**Constat honnête** : DEVOS et QUALYS tournent sur le même compte Windows, et les corpus scellés sont sur la même machine. Toute séparation y est **fonctionnelle** (outils, méthode, règles d'accès), pas technique. De plus, les **tours d'entrée** sont vus par le système testé pendant la passe ; ce qui doit rester hors de portée, ce sont les **attendus** et, avant la passe, les instances elles-mêmes.

| Option | Principe | Niveau | Limite |
|---|---|---|---|
| O1 | Instances et attendus produits **au moment de la recette**, empreinte déposée dans Git avant la passe, fichier hors de l'arborescence de travail de DEVOS | MANDAT | Lisible par tout processus du compte |
| O2 | O1, plus **attendus chiffrés**, clé détenue par Kris et remise seulement pour la notation, après les trois passes | TECH partiel | Clé et fichier en clair sur la même machine au moment de la notation |
| O3 | Attendus et seconde annotation tenus **hors de la machine** (support ou compte distinct de Kris), seule l'empreinte étant présente localement | TECH | Logistique ; dépend de Kris |
| O4 | Gel du candidat (S1) **avant** la production des instances, puis interdiction de toute modification jusqu'à la fin des trois passes, contrôlée par empreintes | MANDAT + preuve | Ne protège pas contre une lecture, mais rend une lecture sans effet sur le candidat |

**Proposition QUALYS** : O4 dans tous les cas, plus O2 pour l'Alpha et O3 pour B1. À arrêter avec SECURITY, qui doit aussi dire où les journaux du conducteur sont écrits pendant la passe, et qui peut les lire.

---

## 7. Dépendances

| Dépendance | Objet | Bloque |
|---|---|---|
| **CORE, LEG-0010** | Rapatrier, documenter ou abandonner le menu de secteurs ; spécification si rapatrié | Famille LEG-0010 ; touche `debrief`, donc l'Alpha |
| **CORE, Q-C1** | Qui remplit la `fiche` Mérite, avec quel schéma | Famille LEG-0014 |
| **CORE, Q-C2** | (a) `historique_calendrier` fourni par le conducteur (A5) ; (b) format d'écriture des tours lu par `regles_question_effective` | Familles LEG-0005 et LEG-0041 |
| **CORE, continuité** | Spécification écrite de la continuité conversationnelle du conducteur v0.4 (état de session, durée de vie) ; trace des appels exploitable | Bloc CONT entier |
| **JEV** | Frontière avec R4 et AIG ; seconde annotation ; seuils ; classement CORP-01 ; sort de q1.6 pour LEG-0014 | Gel |
| **SECURITY** | Mécanisme du §6 ; relecture des données synthétiques ; réserves Mérite et Recherche | Toute passe officielle |
| **ATHÉNA (Q-A1)** | Statut contractuel de NR-LEG et d'« une seule voix » | Valeur du résultat |
| **Kris** | Q-K2 (référence Règles), B-6 (fournisseur), GO d'écriture isolée pour LEG-0041, budget d'exécution | Exécution |

---

## 8. Non-fait

Aucun cas rédigé, aucun attendu produit, aucun banc exécuté, aucun corpus créé ni déplacé. Volumes et seuils : propositions.

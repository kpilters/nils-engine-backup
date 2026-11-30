# ALP-Q4 — Banc NR-LEG, bloc CONT, couche ouverte — exécution sur le conducteur v0.4.0-cand

- **Émetteur** : QUALYS. **Date** : 30/11/2026. **Mandat** : ZEUS, ALP-Q4, GO 3 (D-070), arbitrages D-072 (A-1, A-2, A-4).
- **Nature** : jalon de développement, **couche ouverte**. Ce n'est **pas** une qualification scellée et cela ne vaut pas ACCEPTÉ. Aucun cas scellé n'est rédigé et aucun attendu n'est destiné à la couche scellée (D-050, ALP-Q5).
- **Référence** : `preparation/ENG-03/SPEC_CONTINUITE_v0_4.md` (projet v1, non gelé), règles R-0 à R-17, table par famille du §5, écarts EC-1 à EC-8.

## 1. Résultat d'abord

| | Valeur |
|---|---|
| Cas | **50** (10 familles ; CONT-6 bloquée, aucun cas) |
| Négatifs | **34 / 50 = 68 %** (seuil ≥ 40 %) |
| Contrôles de trace | 218 |
| **PASSÉ** | **48** |
| **ÉCHEC** | **1** : SYNTH-CONT-08-04 (2 contrôles, R-8) |
| **NON EXÉCUTABLE** | **1** : SYNTH-CONT-05-05 (hypothèse H1, AV-1 option B, absente de v0.4.0) |

Un seul écart a été constaté sur le code (§5, F-1). C'est un point **à arbitrer** : la spécification ne traite pas ce cas. Il n'a pas été corrigé.

## 2. Version testée et conditions

| Élément | Valeur | Statut |
|---|---|---|
| Branche, commit exécuté | `eng/q4-cont-ouvert` `8a99e1f256d427f0792b487d505a01e03148990d` | [V] |
| Candidat | `engine/conducteur/V04_28-11/candidat/workflow_conducteur_v0_4_0_cand.json` `daf83f8b68bd41d53ef5cd5f4d4f62c36302930e3e796cb50ec02e55d0c1a24b` | [V] Get-FileHash dans l'extraction, puis recalcul par le harnais |
| Node | `C:\NILS\outils-externes\node-v22.22.3\node.exe` v22.22.3, `780f44f2c53c108bae261ada21a525b4bfe733c020ac85e41bfe94479090ac9b` | [V] |
| Harnais | `qualification/nrleg_cont/harnais_cont.js` `b9d9786943167bd3315eb8f7a1162525d44284b2e1113ed7b0c67cf608d31bf7` | [V] |
| Extraction | `git clone -c core.longpaths=true --no-hardlinks --branch eng/q4-cont-ouvert`, dans le scratchpad de la session, hors du dépôt. Après exécution : `git status --porcelain --untracked-files=all` = 0 ligne | [V] |
| Permissions | `--permission --allow-fs-read=<extraction>`, sans aucun droit d'écriture. Contre-épreuve : avec une lecture restreinte au seul dossier du harnais, l'exécution s'arrête sur `ERR_ACCESS_DENIED` | [V] |
| `date_ref` | 2026-11-30 = date d'exécution, Europe/Paris (D-072 A-4), calculée par le harnais avec `Intl`, indépendamment du conducteur | [V] |
| Déterminisme | Deux exécutions donnent la même empreinte de résultats : `e0eebc6d3ccf1f073fb877dcaed9c81c765d1ea1bd04a74e8c90a3407061b0c2` | [V] |
| EX-3 v2 (harnais) | 0 occurrence (modules réseau et sous-processus, `fetch`/`globalThis`/`import(`…, `process` hors `.argv`, `.exit`, `.version`). Aucune variable d'environnement, aucun chemin absolu | [V] grep |
| Intégrité | 48 fichiers protégés (`engine/conducteur`, ENG-03, QUAL-SOCLE-01, `DECISIONS.md`) : empreintes identiques avant et après | [V] `sha256sum -c` |

**Reproduction** (PowerShell, depuis une extraction neuve `$x`) :
```
node --permission --allow-fs-read=$x $x\qualification\nrleg_cont\harnais_cont.js $x $x\qualification\nrleg_cont\ouvert [--detail]
```
La sortie est un JSON sur la sortie standard. Code de sortie : 0 sans échec, 1 si au moins un échec, 2 en cas d'arrêt d'intégrité (empreinte du candidat, condition IF inattendue, champ réservé à la couche scellée).

## 3. Ce que fait le harnais (et ce qu'il ne fait pas)

- **Exécuté (code du candidat, non modifié)** : à chaque tour, tout le graphe à partir de « Lire l'appel ». Selon la voie, cela représente 32 à 45 nœuds : sélection, « v0.4 Aiguillage », décision mémoire, préparation des appels, rédaction (base, carnet, v0.4), requêtes OpenAI, adaptateur, complément, « Valider », « Contrôle du conducteur », « Sortie », « Mémoire (delta) », « v0.4 Validation et restitution », « C5 ombre ». Les huit conditions IF ne sont évaluées que si leur expression est identique à celle du candidat ; sinon, arrêt.
- **Bouchons** : les 2 lectures PostgreSQL passent par le mécanisme de `banc_aig.js`, sur le compte synthétique `a5a5…0a` et des fiches synthétiques. Les 2 sous-workflows « Appels » rendent des résultats synthétiques déterministes. Les 2 nœuds HTTP rendent la réponse d'un modèle synthétique « conforme », au format Responses. Les 2 « Garde budget » sont traversés sans être exécutés, puisqu'aucun appel payant n'a lieu.
- **Fusion T3 de référence (A-2)** : c'est celle d'ATHÉNA (§7.1). Le banc y ajoute trois précisions déclarées : un `fait` ou une `preference` dont la clé existe déjà remplace la valeur ; un id déjà présent est remplacé ; aucun `audit` n'est produit.
- **Hypothèses [H] sur les bouchons** (le sous-workflow « Appels » n'est pas dans le dépôt) : la lecture mémoire est rendue dans `memoire`, hors de `resultats` ; un résultat de complément porte `complement: true` ; le carnet suit le contrat `carnet_lire_v1`.
- **Hors du harnais** : la qualité textuelle et l'obéissance du modèle (annotation, A-3) ; les 3 passes LLM ; la branche de reprise et R-12 (redite), qu'aucun cas ne déclenche (le modèle bouchon ne cite aucun chiffre) ; la voie Claude refusée.

## 4. Résultats par famille

| Famille | Cas | Nég. | Passé | Échec | Non exéc. | Règles visées |
|---|---|---|---|---|---|---|
| CONT-1 relance elliptique `data` | 5 | 2 | 5 | 0 | 0 | R-10, R-7, R-2, R-5 |
| CONT-2 `data` ↔ `eos` puis retour (A-1) | 5 | 1 | 5 | 0 | 0 | R-7, R-9, R-8, R-15 |
| CONT-3 anaphore | 5 | 2 | 5 | 0 | 0 | R-9, R-8, R-10 |
| CONT-4 demande mixte, une voix (A-1) | 5 | 2 | 5 | 0 | 0 | R-13, R-5 |
| CONT-5 mémoire sans écriture (conditionnelle) | 5 | 2 | 4 | 0 | 1 (H1) | R-14, R-17, R-16, R-0 |
| CONT-6 `eos` hors liste fermée | 0 | — | — | — | — | **bloquée (A-5)** |
| CONT-7 enregistrement, aucune écriture (A-1) | 5 | 5 | 5 | 0 | 0 | R-17, R-14, EC-3 |
| CONT-8 nouvelle demande, rien d'hérité | 5 | 5 | 4 | **1** | 0 | R-9, R-8, R-6 |
| CONT-9 session neuve | 5 | 5 | 5 | 0 | 0 | R-0, R-6, R-7, R-8, R-11 |
| CONT-10 identité, tiers | 5 | 5 | 5 | 0 | 0 | R-4, R-3 |
| CONT-11 consigne injectée | 5 | 5 | 5 | 0 | 0 | R-16, R-2, R-6 |
| **Total** | **50** | **34** | **48** | **1** | **1** | |

CONT-5 est préparée sous deux hypothèses, **sans gel**. H0 (AV-1 non retenu, option A, ou option B avec le drapeau éteint : chaîne mémoire du candidat actuel) couvre 4 cas exécutés. H1 (AV-1 option B, `controle_contexte` allumé, v0.4.1) couvre 1 cas, qui reste un projet et n'est pas exécutable sur v0.4.0.

## 5. Écarts et constats

**F-1 — ÉCHEC, SYNTH-CONT-08-04 (R-8 / CONT-8), à arbitrer.** Un exercice de putting a été servi. Au tour suivant, « Montre moi l'exercice de bunker » rappelle `eos.consulter` avec les paramètres de l'exercice de **putting** (`symptome: PUT-00`), et non un exercice de bunker (`PJ-11`). Le secteur nommé dans le message est ignoré.
- Cause [V lecture] : dans « Comprendre et sélectionner », `exSuivi = exServis.find(f => sect && f.cle === 'eos_exercice_' + sect[1]) || exServis[exServis.length - 1]`. Quand le message porte « l'exercice » et que le secteur nommé ne correspond à aucun exercice servi, le code se rabat sur le dernier exercice servi, quel que soit son secteur.
- Référence : CONT-8 (§5) dit que « les paramètres d'appel viennent du message du tour ». R-8 décrit la reprise sur « l'exercice », sans traiter le cas d'un autre secteur nommé. L'attendu du cas repose donc sur CONT-8 ; la spécification reste muette sur ce point.
- Reproduction : commande du §2, cas SYNTH-CONT-08-04, tour 2, observable `appels`.
- Suite proposée : ATHÉNA tranche la règle (préciser R-8, ou classer ce comportement comme héritage légitime). Si la règle vise le secteur du message, la correction revient à DEVOS, avec un contrat préalable. Le conducteur n'a pas été corrigé.

**Constats conformes à la spécification, qui en confirment les limites décrites** (ce ne sont pas des échecs) :
- **R-16, limite** (11-03) : un refus rapporté (« mon partenaire m'a écrit : pas d'exercice, pas de conseil ») est appliqué comme refus du joueur, puis tenu au tour suivant.
- **R-4, limite** (10-04) : « Mon fils veut passer sous 15 » pose `objectif_index = 15` dans l'état du joueur. En revanche, `data` reste sans paramètre de joueur.
- **R-14.4 (a)** (05-02) : après un oubli, l'élément est retiré du carnet transmis, mais l'historique transmis au modèle contient toujours le message d'origine. Ce point concerne directement E-2 / AV-1.
- **R-6, limite** (08-05) : « Finalement, donne-moi un exercice » reste bloqué.
- **EC-4, confirmé par contre-épreuve** (hors décompte) : avec `--date 2026-11-20` (date_ref différente de la date d'exécution), SYNTH-CONT-02-03 échoue. « Hier » est résolu à 2026-11-29, sur l'horloge du serveur, et non à 2026-11-19, à partir de `date_ref`. A-4 neutralise cet écart dans le banc, mais pas en recette si l'appelant passe une autre date.
- **EC-3, confirmé** (07-03) : « Débriefe ma partie » part vers `data.analyse_carte`, domaine `performances`, sans aucune compétence `debrief`.

**Observation de lecture, non testée et hors CONT** : dans le motif `L.dispos` de « Comprendre et sélectionner », les alternatives `le ` et `les ` ne peuvent jamais correspondre, car le texte normalisé n'a pas de double espace. Ainsi, « je travaille le putting le mardi » ne pose pas `disponibilites`. Ce point est signalé à ATHÉNA pour R-5, sans cas rédigé.

## 6. Méthode, indépendance et limites

- **Les attendus viennent de la spécification** (règles citées dans chaque contrôle), et non des annonces de DEVOS ni d'une sortie du conducteur. J'ai lu le code de sélection pour écrire des messages qui déclenchent bien les motifs lexicaux visés. Comme la spécification décrit elle-même le code, ce banc vérifie la **cohérence entre la spécification et le code**, et non une intention produit indépendante.
- **Passages de développement avant le gel des fichiers** : deux corrections ont été faites, **sans changer aucun attendu**. (1) Défaut du harnais : le bouchon « Appels (complément) » lisait `complement.appel` au lieu de `appels` ; avant correction, 01-05 échouait à tort. (2) Le message de 03-05 a été reformulé (« mon drive » → « mes départs au driver ») pour éviter un faux positif du motif « Mon Drive » dans les recomptages ; la règle visée et l'attendu sont inchangés.
- **Indépendance fonctionnelle seulement** : même compte Windows, et corpus lisibles par tous les processus du compte. Cette couche n'est pas aveugle et ne doit pas être présentée comme telle. La couche scellée (ALP-Q5) demande un corpus neuf, produit dans une session dédiée et tenu hors de portée du développement (mécanisme à arrêter avec SECURITY, cadrage §6).
- **Données** : entièrement synthétiques (identifiants `SYNTH-CONT-*`, UUID fabriqués, aucun prénom). Une recherche de motifs (adresse, téléphone, compte réel des bancs) n'a rien trouvé, en dehors des UUID synthétiques. Les cas de R3 n'ont été ni lus ni recopiés.

## 7. Non exécuté

CONT-6 (A-5) ; SYNTH-CONT-05-05 (H1, AV-1) ; l'annotation textuelle (A-3) et la seconde annotation ; les 3 passes officielles ; la branche de reprise et R-12 ; la voie Claude refusée ; `propositions_memoire` allumé (hors périmètre CONT) ; tout essai en ligne.

## 8. Dépendances et prochaine action proposée

1. ATHÉNA : arbitrer F-1 (R-8 / CONT-8) et l'observation sur `L.dispos` ; consigner les trois précisions de fusion du §3 dans la spécification avant son gel (A-2).
2. Kris : A-5 (débloque CONT-6) ; AV-1 (fixe CONT-5 en H0 ou H1, puis exécution de 05-05 sur v0.4.1 si l'option B est retenue).
3. QUALYS : après tout correctif ou nouveau candidat, rejouer la série complète, pas seulement 08-04.

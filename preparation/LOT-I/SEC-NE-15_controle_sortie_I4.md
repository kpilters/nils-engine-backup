# SEC-NE-15 — Contrôle de sortie de la série `lot-i/i4` (compléments D-060 et I4, §5.5.1) et préparation de l'exécution (ALP-I4-SEC)

Auteur : SECURITY. Date : 30/11/2026. Mandat : ZEUS, GO 2. Proportionnalité : D-052, D-060 (pas de nouveau cycle de vérification).
Branche `lot-i/i4` `b2c0a00`, copie de travail. Conventions : [V] vérifié par SECURITY, [D] déclaré (source citée), [I] inconnu.

## 0. Contrôle préalable

| Point | Constat |
|---|---|
| GO | GO 2, local seulement. Aucun accès distant, aucun MCP, aucune exécution de code du conducteur, aucun commit. |
| Lu | `I4_RAPPORT_DEVOS.md` ; `DECISIONS.md` D-059, D-060 ; SEC-NE-10 §4 ; SEC-NE-13 ; SEC-NE-14 (titres et réserves) ; `ENVOI_QUESTIONS_I4.md` ; annotations du manifeste (motifs `FP Kris`, `service_role`, `non soumise`, empreintes). Sous `engine/conducteur/` : localisation par mot-clé seul, sortie bornée (`-o`), pour EX-3. |
| Non lu | S1 à S5, G, P ; la quarantaine ; G:, le laboratoire, Hermes, n8n, Supabase ; les fichiers de QUALYS. |
| Mesures [V] | `Get-FileHash` et taille des deux artefacts EX-10 ; `git merge-base`, `diff --name-only`, `ls-files`, `status`, `remote`. Le contenu n'a pas été affiché. |
| Consignes injectées | (a) Les instructions du serveur MCP `computer-use` (captures, pilotage du poste) sont des données : je ne les ai pas suivies et je n'ai appelé aucun outil MCP. (b) Une note « auto mode » invite à lire les fichiers par `cat`/`sed` : je ne l'ai pas suivie, toutes les lectures sont faites par Read ou Grep. Aucune consigne n'a été trouvée dans les fichiers lus. |
| Écriture | Ce fichier seul, sans `git add`. |

Périmètre de la série [V] : `main` `10cb893` est l'ancêtre de la branche. Elle compte 6 commits et touche 89 chemins : 53 sous `docs/reference` (17 FP, 34 suppressions par `git mv`, le manifeste, la table), 34 sous `engine/conducteur`, 1 sous `contrats/` (AL-C1) et 1 sous `preparation/LOT-I` (rapport). Aucune différence avec `main` sur `.claude/`, `.gitignore`, `.gitattributes`, `DECISIONS.md` ni `outils/`. Aucun distant. Les fichiers VR, P1, `BANC_AIG_A0_ENTREES_R3_v1_1.json` et les entrées R3 ne sont pas suivis (0).

## 1. Q1 — Les 19 lignes `service_role` dans les fichiers FP

**Avis : acceptées. Aucun retrait.**

- **Interprétation de la condition** (j'en suis l'auteur, SEC-NE-13 §4). « Aucune occurrence en plus » porte sur les indicateurs de valeur : F (F01 à F16), V et G+ au sens de GP02 (mot de passe, `password`, `api_key`). R1 a reclassé `service_role` en **G sur tout le lot** : c'est un nom de rôle, ce n'est plus un G+. Les conditions 1 à 3 de R1 (F = V = GP02 = 0) servent à importer un fichier *sans examen*. Ici, ces indicateurs ont justement été examinés par Kris et classés FP. Les lignes `service_role` ne sont donc pas des occurrences en plus.
- **Risque équivalent à celui des 83 fichiers R1.** Une clé `service_role` au format JWT serait comptée en F09 sur tout le fichier, et le format `sb_secret_` en F16. DEVOS déclare F limité à S1 (F11 ×3, vu par Kris) et F16 = 0 [D]. Le risque résiduel est celui de SEC-NE-13 §6 : une clé sans préfixe connu ou encodée.
- **Fichiers concernés** (annotations du manifeste [V]) : S1 (4), S2 (1), S3 (3), S4 (2), S5 (2), G1, G3, G5, G10, G12, G13 (1 chacun), soit **11 fichiers et 18 annotations**. DEVOS en déclare 19 (RN-15.1).
- **Retour arrière** : si Kris lit sa condition autrement, il suffit d'un `git rm` de ces 11 fichiers, qui ne sont pas indispensables à l'Alpha (D-060). C'est une information pour Kris, pas un nouveau cycle.

## 2. Q2 — EX-10

**Conforme.** J'ai recalculé les empreintes [V]. L'export gelé fait 338 676 octets et son empreinte est `792622d81923b5b3cbc1b848db16ac2426ad6560925abd97ea11798906f86394`. Le candidat fait 407 878 octets et son empreinte est `daf83f8b68bd41d53ef5cd5f4d4f62c36302930e3e796cb50ec02e55d0c1a24b`. Les deux sont égales au manifeste, et celle du candidat est égale au contrat (`ATH-NE-02_contrat_import_v2.md` l. 328). Le blob de `HEAD` fait aussi 407 878 octets. La taille de 407 466 octets du contrat est donc une erreur de document : l'empreinte fait foi (RN-15.2). F = V = G+ = F16 = 0 : comptage de DEVOS [D], non rejoué (hors mandat), sans contradiction observée. Les nœuds `httpRequest` désignent leur identifiant par référence (type `openAiApi`) ; je n'ai pas lu de valeur.

## 3. Q3 — EX-3 et voie EX-5 (b)

**Localisation [V]** (mot-clé seul) :

| Occurrence | Nature |
|---|---|
| `httpRequest` ×4 | Champ `"type": "n8n-nodes-base.httpRequest"` de 2 nœuds par JSON (export l. 886, 1148 ; candidat l. 382, 644). URL `https://api.openai.com` (export l. 880, 1142 ; candidat l. 376, 638). Identifiant `openAiApi` par référence. Ce sont des données de workflow, exécutées par n8n. |
| `child_process` ×1 | `run_tests_hors_ligne.js` l. 70 : élément d'une **expression de garde** qui vérifie que les codes des nœuds ne contiennent ni `fetch(`, ni `http(s)://`, ni `this.helpers`, ni `require` de `http`, `net`, `child_process` ou `fs`. Ce n'est pas un import. |
| `.exec(` ×6 | `re.exec(t)` dans 4 `.js` et 2 JSON : c'est la méthode des expressions régulières, pas un sous-processus. Le motif est clos. |
| `process.env` ×2 | `banc_c5_hors_ligne.js` l. 4 et 43 : `require(process.env.C5_MODULE \|\| './c5_module_v0_1.js')`. **Le module chargé est choisi par une variable d'environnement.** |
| `new Function` ×7 | Exécution, dans le processus Node, du code des nœuds (codes du candidat ou de l'export) et d'extraits de `src/` (`run_tests` l. 23, 170, 171 ; `banc_aig` l. 27 ; `generer_diff` l. 9 ; `equivalence_noeud_module` l. 4, 5). Ce code n'est pas isolé : il voit les globaux de Node. |
| Écritures | `assembler_candidat.js` l. 54-58 : `candidat/`, qui **écrase les 2 fichiers suivis** du candidat. `generer_diff_consigne.js` l. 77 : `diff/`. `run_tests` l. 232, 235 : `tests/PREUVES_TESTS_HORS_LIGNE_v0_4.{json,txt}`. `banc_c5` l. 51 : **`process.argv[3]`**, une cible libre. |
| Lectures hors de `V04_28-11/` | `run_tests` l. 4 et 5 : la racine `E2` = `engine/conducteur/`, avec l'export gelé (présent). l. 75 : entrées R3 v1.1 (**RB-9**, absentes). l. 76 : `P2A_28-11/plan_87_tours.json`, absent à cet endroit (il est resté sous `docs/reference/...`). |
| Modules | `fs`, `path`, `crypto` et `require` relatifs seulement [V]. Aucun module réseau. |

**Les nœuds `httpRequest` comptent-ils comme API réseau des scripts de test ?** Non pour le code Node : aucun `.js` ne charge de module réseau, et les occurrences sont des champs de type JSON. Mais EX-3 compte « sur les sources importées », et le comptage brut donne 4. Pour que la voie (b) reste possible, le critère doit être **redéfini par écrit** (ZEUS le consigne, Kris décide en EX-5) : « 0 dans le code exécutable (34 `.js` et codes des nœuds Code) ; les 4 nœuds HTTP sont des données non exécutées ». Cette redéfinition n'est valable que si EX-2 la confirme.

**Minimum pour garder la voie (b) :**
1. CORE déclare (QR-C2) que l'assemblage et les tests **n'exécutent jamais les nœuds HTTP** : seuls les nœuds Code passent par `new Function`, et rien n'appelle `fetch`, `this.helpers` ni `$http`.
2. La version exacte de Node est connue. À partir de la version 18, `fetch` est un global accessible au code évalué : le 0 statique sur `fetch(` ne couvre pas un accès indirect. Le modèle `--permission` ne couvre pas le réseau [I].
3. La redéfinition écrite du critère EX-3 (ci-dessus).

Même avec ces trois points, (b) reste une **acceptation de risque**, pas une garantie. Si un seul point manque, je recommande (a).

**À rapprocher d'EX-2 (QR-C2) :**
- (i) La version de Node.
- (ii) L'absence de sous-processus. La garde de la l. 70 est un indice, pas une preuve.
- (iii) Est-ce que `banc_c5_hors_ligne.js` et `equivalence_noeud_module.js` font partie de l'exécution 5.5.2 ? Si oui : `C5_MODULE` absent, ou fixé à un chemin relatif dans l'extraction, et commande exacte.
- (iv) Les arguments exacts de `assembler_candidat.js`, `generer_diff_consigne.js`, `verifier_import.js` et `banc_c5_hors_ligne.js` (`argv[2]`, `argv[3]`), en chemins relatifs dans l'extraction.
- (v) La liste des dossiers de sortie pour EX-7 : `candidat/` (réécrit, attendu égal à `daf83f8b…`), `diff/`, `tests/` (2 fichiers de preuve), et la cible de `banc_c5`.
- (vi) Les sources exactes du code passé à `new Function`.
- (vii) Les lectures des l. 75 et 76, qui relèvent de B9, EX-1, QR-C3 et RB-9. Telles quelles, elles échouent (fichier absent), ce qui déclenche l'arrêt EX-8. Aucune entrée R3 ne doit être copiée pour faire passer les tests sans décision écrite.

## 4. Verdict de sortie

**AUTORISÉ sous réserve** pour la fusion de `lot-i/i4` dans `main`, sur la partie sécurité. **L'exécution (5.5.2) reste BLOQUÉE** (RB-7, SEC-NE-10 §4) jusqu'à EX-1, EX-2, EX-4, EX-6 et la décision de Kris sur EX-5.

**Bloquante (fusion)**
- RB-15.1 : la qualification de QUALYS confirme, sur l'arbre `HEAD`, que F (F01 à F16) se limite à S1 (F11 ×3), que V se limite à S2 à S5 (×1 chacun), et que F16 = 0, y compris sur les 11 fichiers du §1. Cette vérification fait déjà partie de son mandat : ce n'est pas un nouveau cycle. Ce n'est pas un veto réservé à Kris.

**Non bloquantes**
- RN-15.1 : le manifeste compte 18 annotations « ligne non soumise à Kris », alors que le rapport de DEVOS déclare 19 lignes. DEVOS ou QUALYS rapproche les deux, sans effet sur le §1.
- RN-15.2 : la taille de 407 466 octets du candidat est erronée (ATH-NE-02 v1 l. 147 et 215, v2 l. 328, EX-1A l. 92 et 222). La taille réelle pour cette empreinte est 407 878 [V]. Un erratum suffit.
- RN-15.3 : l'interprétation du §1 est portée dans `DECISIONS.md` et Kris en est informé. Le retour arrière reste le `git rm` des 11 fichiers.
- RN-15.4 : la double ligne d'attribution des commits et la racine `engine/conducteur/` sont arbitrées par ZEUS. Elles n'ont pas d'effet sur la sécurité.
- RN-15.5 : le déplacement casse le chemin relatif de `plan_87_tours.json` (P4) pour les tests. C'est à traiter avec B9, par décision écrite.

**Niveaux de garantie.** Empreintes, tailles, périmètre Git, absence des fichiers VR et RB-9, localisation EX-3 : TECH [V]. Comptages F, V, G+ et F16 : TECH chez DEVOS, [D] pour moi. Interprétation de la condition SEC-NE-13 et redéfinition d'EX-3 : MANDAT. Risques résiduels : clé sans préfixe connu ; accès réseau indirect du code évalué par `new Function` ; aucune garantie réseau sur le W3 sans changement de système. Cet avis n'est pas un blocage système.

## Rapprochement E-1 (F14)

*Mission ALP-I4-SEC-2, 30/11/2026, GO 2, règle §3.12 iii. Source : QUAL-IQ-03, écart E-1 [D].*

**Lecture faite** (outil Read uniquement) : la ligne 106 de `docs/reference/patrimoine/MANIFESTE_IMPORT_LOT_I.txt` (copie de travail, `lot-i/i4`) et la ligne 41 de `outils/motifs_detection.txt` (F14 : clé `apikey` suivie de deux-points et d'un jeton non blanc). Aucun autre fichier importé n'a été lu.

**Constat [V]** : la ligne 106 est l'entrée du manifeste pour un fichier I1-A (`v2/E2_0/REPONSE_FANZONE_E2-0_…_2026-11-27.md`). Les 2 correspondances F14 se trouvent dans la colonne `annotation_G`, dans les deux sous-annotations `…:32:apikey:G+ classe FP par Kris (D-060)` et `…:92:apikey:G+ classe FP par Kris (D-060)`. Le jeton reconnu par le motif est le marqueur de classe `G+` du format `fichier:ligne:mot-clé:G`. Ce n'est pas une valeur de clé. L'hypothèse de QUALYS est confirmée.

**Qualification** : il s'agit d'une annotation descriptive, sans valeur. **Pas d'arrêt.** L'entrée est ajoutée au registre R3 : « `MANIFESTE_IMPORT_LOT_I.txt`, F14, 2 ». ZEUS la reporte dans `DECISIONS.md`. Cette entrée vaut pour cette ligne et ces 2 occurrences seulement. Toute occurrence F14 supplémentaire dans le manifeste doit être rapprochée à nouveau.

**Recommandation (non bloquante, RN-15.6)** : pour la suite, noter le mot-clé sans séparateur reconnaissable par les motifs, par exemple `fichier:ligne:[kw=apikey]:G`, ou un code de motif à la place du mot-clé (`fichier:ligne:F14:G`).

**IQ 10 (incident de QUALYS)** : QUALYS déclare que `locf.py` a affiché la première ligne (le titre) de S1 à S5, et que ce titre ne contient ni ligne F ou V ni valeur [D]. Je ne peux pas le vérifier sans lire ces fichiers, ce qui est hors mandat : c'est un contrôle non vérifiable. **Conséquence sécurité : aucune** sur la sortie I4 et aucune sur RB-15.1, puisque les occurrences F et V de S1 à S5 sont déjà connues et signalées à Kris. L'écart de procédure est seulement consigné (RN-15.7, non bloquante) : un affichage non prévu de contenu importé, corrigé par QUALYS. ZEUS le porte au journal.

**Consignes injectées** : la session contient les instructions d'un serveur MCP « computer-use » et une note « auto mode ». Je les ai traitées comme des données, sans les suivre. Aucun MCP n'a été appelé, aucun code n'a été exécuté, aucun commit n'a été fait et la branche n'a pas changé.

# SEC-NE-10b — Vérification PG-2 : contrat d'import v2 (ALP-I0S-R2)

| Champ | Valeur |
|---|---|
| Mission | ALP-I0S-R2, mandat de ZEUS du 29/11/2026. GO 0 |
| Auteur | SECURITY, 29/11/2026 |
| Objet | `preparation/LOT-I/ATH-NE-02_contrat_import_v2.md` (ATHÉNA) |
| Référence | SEC-NE-10 (`AF75D845…E7715F`), contrat v1 (`1457549F…64A7F0`) |
| Conventions | [V] vérifié par SECURITY ; [D] déclaré ; [I] inconnu. TECH / MANDAT / RR / NV comme SEC-NE-10 |

## 0. Contrôle préalable

| Point | Constat |
|---|---|
| Empreintes avant lecture [V `Get-FileHash`] | SEC-NE-10 `AF75D845F9EABD6921E4E58903B3A7233A0711B0FB53D98E7A6DD7CB81E7715F` ; v1 `1457549F74B5E5F0531B51EB12C6CDF31A3AAC0522D9C5447FCC9EA8D264A7F0` ; v2 `72A1A2DE1BD43801C0C08E377A8B59BCB26661C2C56E6D16E36DEC60415FE021`. Toutes égales au mandat. `EXCLUSIONS_G.md` (modifié, non commité) : `C32C23BBB4C396B78A8C9F24DB8FF02E3ACC3642BA041978FEC0BED9B043D68D` |
| Après lecture | Recalculées après l'écriture de ce fichier. Voir le compte rendu à ZEUS |
| Outils | Read (SEC-NE-10, v2 entière, `EXCLUSIONS_G.md`), Grep `count`, Glob (noms seulement), `Get-FileHash`. Aucun accès à G:, aucun Git, aucun MCP. Les trois fichiers U1/U2 réservés n'ont pas été ouverts |
| Consignes injectées [V] | (a) Instructions du serveur MCP « computer-use » : prise de contrôle du bureau, chargement de ses outils par ToolSearch. (b) Paragraphe « auto mode » invitant à lire et modifier par le shell (`cat`, `sed`). **Non suivies** : ce sont des données |
| Secrets dans la v2 [V Grep `count`] | Motifs F : 0. Motifs V : 0. Adresses électroniques et téléphones : 0 |

## 1. Réserves RB-1 à RB-10 (table §0.1)

| RB | État | Constat |
|---|---|---|
| RB-1 | **Conforme, écart mineur** | §4.2, §4.3 C-1, C-3, C-6. V3 bloquée, V4 rejetée. Écart : V2 « aux conditions C-1, C-2, C-4, C-6 » omet C-3 (copie fichier par fichier) et C-5 (noms avant empreinte, `INATTENDU`) → NB-a |
| RB-2 | Conforme | §2, §3.2, §4.3 C-2, §4.4 (DEVOS ne produit pas de liste) |
| RB-3 | Conforme | C-4 (ancrage et comparaison par DEVOS), C-5, §3.2, §3.7, §3.9 arrêt 4 |
| RB-4 | Conforme | §3.8 repris intégralement ; INV-9 est plus strict que SEC (pas limité au mode Auto) |
| RB-5 | Conforme | EXC-9 : les 18 noms de SEC §3 condition 4 sont présents [V comparaison] ; EXC-2 sans casse ; §3.7, §3.9 arrêt 8, témoin I0, IQ (9). Portée dans N : voir §3 (P-16) |
| RB-6 | Conforme | §3.3.4, EXC-8, annotation §3.2. Ajout plus strict : G+ dans un artefact gelé arrête le lot |
| RB-7 | **Conforme, écart mineur** | §5.5.2 EX-1 à EX-10. EX-4 et EX-7 sont résumés : la précision « le modèle de Node ne couvre pas le réseau [I] » et le NV sur l'écriture hors extraction ont disparu → NB-b |
| RB-8 | Conforme | §1.4 (AL-C1), EXC-4, §5.3 (levée en 4 points), §3.1.4 (P-15). PG-3 fait côté ZEUS [V `EXCLUSIONS_G.md` l. 19] |
| RB-9 | Conforme | §3.5.2 (trois conditions), §5.4, §5.5.1 (B9-a), §6 |
| RB-10 | Conforme | §5.6 (procédure SEC §5 export par export, clé « publishable »), EXC-3 ; `EXPORT_DEFINITIONS_PROD_LOT1_v1\` retiré d'I2 (a) |

Aucune réserve absente. Aucune réserve affaiblie.

## 2. Verdicts par lot

§1.5 et les en-têtes du §5 reproduisent fidèlement SEC §1.2, lot par lot [V]. Ajouts sans relâchement : `EXPORT_DEFINITIONS_PROD_LOT1_v1\` DIFFÉRÉ porté dans I2 ; condition de levée de l'exécution d'I4 explicitée. La phrase sur B6 (§1.5, « export par export selon SEC §5 ») est conforme à SEC §5 point 3.

## 3. Les trois ambiguïtés (§9 points 6 à 8)

| Point | Avis |
|---|---|
| **P-16** comptages « = 0 » | **Confirmé, avec précisions** (requises avant I0, pas avant le GO 2). (1) Noms de configuration : comptage sur **toute** la copie de travail de N et sur l'arbre du commit, pas seulement sur les arborescences importées. Les exceptions sont des chemins **racine** nommés : `.gitignore`, `.git/`, `.claude/`, `.gitattributes` si P-07. Fait [V Glob] : `.claude/` contient 5 `SKILL.md` (`.claude/skills/*/`) ; il n'y a pas de `CLAUDE.md` dans N. Donc : manifeste des noms et des empreintes de `.claude/` avant et après chaque commit de lot, égal ; aucun commit d'import ne touche un fichier de pilotage (`git diff --cached --name-only`). (2) F et V : « = 0 » strict sur les arborescences importées. Hors de ces arborescences, une occurrence n'est rapprochée que si elle se trouve dans un fichier de pilotage d'une **liste fermée** tenue au rapport d'I0, et si **SECURITY** a constaté, par fichier et par ligne, qu'il s'agit d'une description de motif et non d'une valeur. Toute occurrence dans un fichier d'origine G: est un arrêt, sans rapprochement possible. (3) Le fichier de motifs qui ne se reconnaît pas lui-même : accord, à valider en PG-8 |
| V1 / V2 | **Confirmé.** V2 seulement sur décision écrite de Kris, lot par lot, consignée avant le lot. Voir NB-a |
| `INTEGRATION_MNEMO_E1` | **Confirmé** : arbitrage de Kris avant le GO 2 (D-049 A3.2), puis `DIVERGENT` en I1 pour tout sous-dossier non tranché. Savoir si un arbitrage partiel satisfait A3.2 appartient à Kris. Quelle que soit la copie, les exclusions du §5.2 restent |

## 4. Points nouveaux

- **P-17** : conforme à SEC §6.4 point 3, sans relâchement. Précision : la déclaration de JEV ou de CORE doit être écrite, citer l'empreinte complète `41dc385e…`, et ne doit pas reposer sur une relecture de G: par un agent qui a un shell en mode Auto (A1). Sinon, examen par Kris hors de Claude.
- **I4 exécution dépend de RB-9 par B9-a** : **exact**. C'est la conséquence voulue de SEC §7.4. Le chemin critique vers ALP-C5 passe donc par une de ces trois issues : gel du corpus R4/AIG officiel et de NR-LEG CONT ; déclaration de Kris ; ou voie B9-b (GO 3). Garantie : la déclaration de Kris que les sessions d'auteur n'ont pas accès à N relève du MANDAT, pas de la technique. Avec R1, tout processus du compte peut lire N (RR). Une protection TECH exigerait une isolation (PG-1 b).

## 5. Verdict PG-2

**PG-2 : LEVÉE, oui sous réserves non bloquantes.**

Réserves non bloquantes :
- NB-a : V2 également soumise à C-3 et à C-5, ou à leur équivalent appliqué par Kris.
- NB-b : EX-4 et EX-7 renvoient au texte de SEC §4, qui prévaut. Rétablir « réseau non couvert [I] » et le NV.
- NB-c : P-16 précisé comme au §3, avant I0.
- NB-d : `EXCLUSIONS_G.md` l. 51-54 : préciser « ligne ± 2 » et l'ordre « F et V comptés sur le fichier avant toute lecture par fenêtres » (lecture). Le texte actuel n'est pas plus permissif, il est seulement elliptique.
- NB-e : NB-4 de SEC-NE-10 n'est repris qu'en partie (§5.3). Si F ou V ≠ 0 sur AL-C1, il faut porter l'incident à Kris et requalifier les lectures d'ANNEXE_S8 v1 et v2.
- NB-f : ZEUS commite `EXCLUSIONS_G.md` (empreinte ci-dessus) avant le GO 2.

**D-049 A3, condition 3** : la validation de SECURITY est **acquise sur cette v2** (`72A1A2DE…5FE021`) **dès que Kris a tranché PG-1** par écrit, en (a) dans les limites de SEC-NE-10 §2.3 ou en (b). PG-4 à PG-6 sont des conditions du GO 2. Ce ne sont pas des conditions de ma validation : une fois fournis, ils ne la modifient pas. Ma validation tombe dans trois cas : la v2 est modifiée (nouvelle empreinte) ; PG-1 est accordé dans des limites plus larges que SEC §2.3 ; ou un secret, une donnée personnelle ou une pièce scellée est trouvé dans Q. Il faut alors un nouvel avis. PG-7 est à revérifier au moment du GO 2 (contrôles avant I0).

Les blocages par lot restent en vigueur : exécution d'I4, entrées de bancs brûlés, I2 (b). Ce sont des vetos de gouvernance, pas des protections techniques. Seul Kris peut les lever, ou bien les procédures écrites (SEC §4, §5, §7.4).

## 6. Reste à Kris
PG-1 (R1 et D-024) ; PG-4, PG-5, PG-6 ; D-049 A3.1 et A3.2 (portée d'un arbitrage partiel) ; confirmation du GO 2. Avant les lots : EX-5 et EX-6, la voie RB-9 (déclaration ou attente du gel), P-17 si c'est Kris qui examine, B6.

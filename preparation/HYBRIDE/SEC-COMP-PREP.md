# SEC-COMP-PREP : préparation SECURITY du futur GO de chantier HYB-COMP (D-313, D-314)

- 03/12/2026. SECURITY, mandat ZEUS, doctrine MAINT-01. Document seul : rien exécuté, appelé, copié ni commité.
- Marques : [V] lu sur pièce dans cette mission ; [D] déclaré ; [NV] non vérifié.
- Références : `HYB-COMP_chemin`, `SEC-JEV-CHANTIER` (SJC), `SEC-JEV-HL`, `HYB-S1_contrat`, `QUAL-J_regles_v3` (R-n), `CONTRAT_RECOPIE`, `SEC-GR-CHANTIER`.

## 0. Statut

**Ce n'est pas l'avis de début de chantier.** Aucun GO de chantier n'est accordé ; rien ci-dessous n'autorise un geste. Préparation : **favorable sous conditions**.

Pièces manquantes pour rendre cet avis, ou non vues dans cette mission :

1. moyen d'appel de banc S1 (non construit [D `HYB-COMP` étape 3]) ;
2. candidat S1 qualifié, commit, empreinte ; avis sur S1 et l'adaptateur (B-8 à B-10, J-5) ;
3. lanceur JEV et son banc ;
4. **J-b de SJC** : adresse, format, lieu du modèle effectif et du coût établis sur pièce. `HYB-COMP` ne le reprend pas. Le décodeur de la passation n'a aucun accès réseau [V `SEC-JEV-HL` §1] : il ne peut pas établir l'adresse. R-2.1 ne donne le format qu'au niveau déclaratif ;
5. état en recette des cibles `eos.*` joignables depuis l'emplacement (§3) ;
6. révision des règles pour la composition de l'entrée, si `convention_constantes` est retenue (§4).

## 1. K-3 réécrit : copie des fichiers JEV hors dépôt

**Le K-3 de SJC §3 est retiré : ne pas l'exécuter.** Il copie dans le dépôt, que `HYB-S1` B.1 fait refuser [V] et que D-291 exclut.

Remplaçant K-3', **par Kris seul, après le GO**, dans un PowerShell à lui, hors de Claude. Dossier proposé : `C:\NILS\jev-epingle\` (hors dépôt, durable, contrairement au dossier temporaire de session).

```powershell
& {
  $ErrorActionPreference = 'Stop'
  $g = 'G:\Mon Drive\NILS SHARED'
  $s = "$g\04_JEV\JEV_etape1_ff_v0"
  $t = "$g\12_JEV_PASSATION_FACTORY\v1_0\composants_reutilisables"
  $r = 'C:\NILS\jev-epingle\ff-v0'
  $noms = 'contrat_flash.json','contrat_focus_intention.json','contrat_focus_information.json','contrat_focus_conversation.json','qualif_flash_focus.mjs'
  if (Test-Path -LiteralPath $r) { throw 'Dossier deja present : arret.' }
  New-Item -ItemType Directory -Path "$r\source","$r\temoin" | Out-Null
  $table = foreach ($n in $noms) {
    Copy-Item -LiteralPath "$s\$n" -Destination "$r\source"
    Copy-Item -LiteralPath "$t\$n" -Destination "$r\temoin"
    $a = (Get-FileHash -Algorithm SHA256 -LiteralPath "$r\source\$n").Hash
    $b = (Get-FileHash -Algorithm SHA256 -LiteralPath "$r\temoin\$n").Hash
    [pscustomobject]@{ Fichier = $n; Source = $a; Temoin = $b; Egal = ($a -eq $b) }
  }
  $table | Export-Csv -LiteralPath "$r\EMPREINTES_KRIS.csv" -NoTypeInformation -Encoding UTF8
  $table | Format-List
}
```

Kris rend le tableau affiché. Erreur, fichier absent ou un seul `Egal : False` : arrêt, ne rien chercher ailleurs (R-1.3). `invariants.mjs` n'est pas copié : le décodeur témoin n'a aucun import [V `SEC-JEV-HL` §1], ce qui vaut pour la source si les empreintes sont égales.

Conditions :

- Le dossier passé à l'adaptateur et au lanceur est `ff-v0\source`. `temoin\` ne sert à rien d'autre.
- Sorties S2, requêtes et paramètres : sous `C:\NILS\jev-epingle\`, **jamais** sous `preparation\HYBRIDE\jev_s2\`. Cela remplace SJC §4.5.
- L'accès des agents en lecture à ce dossier, situé hors des répertoires de travail déclarés, est [NV]. S'il faut l'ouvrir, c'est un geste de Kris au lancement de la session ; aucun agent ne modifie un réglage. Refus : arrêt, sans autre emplacement choisi par un agent.
- J-a reste dû : je relis les cinq fichiers de `source\` avec Read et Grep (secret, cas, attendus, effets réseau ou fichier) avant toute exécution.

## 2. E-3 : figer la source sans empreinte calculée par un agent

**Je confirme la voie de `HYB-COMP` : réglée par R-1.1, sans règle nouvelle sur les empreintes**, aux conditions suivantes.

| Moment | Qui | Geste |
|---|---|---|
| Copie | Kris | K-3' ; `J\` est la source, la passation le témoin (R-1.2) |
| Paramètres de composition, s'il y en a | Kris | K-3'' ci-dessous, après ma lecture du fichier |
| Avant le premier envoi, à chaque lancement | lanceur exécuté par Kris | recalcule les empreintes de `source\` et des paramètres, les compare aux deux fichiers `EMPREINTE*_KRIS.csv` ; écart : arrêt |
| Fin des tirages | Kris | K-5' : fige les sorties S2 (R-5.3) |
| Après le dernier décodage, avant publication | Kris | K-3v : vérifie que `source\` n'a pas changé |

```powershell
# K-3''
& {
  $ErrorActionPreference = 'Stop'
  $r = 'C:\NILS\jev-epingle\ff-v0'
  $o = "$r\EMPREINTE_PARAM_KRIS.csv"
  if (Test-Path -LiteralPath $o) { throw 'Empreinte deja relevee : arret.' }
  Get-FileHash -Algorithm SHA256 -LiteralPath "$r\parametres_composition.json" | Select-Object Hash, Path | Export-Csv -LiteralPath $o -NoTypeInformation -Encoding UTF8
  Import-Csv -LiteralPath $o | Format-List
}
```

```powershell
# K-5'
& {
  $ErrorActionPreference = 'Stop'
  $o = 'C:\NILS\jev-epingle\EMPREINTES_S2_KRIS.csv'
  if (Test-Path -LiteralPath $o) { throw 'Sorties deja figees : arret.' }
  Get-ChildItem -LiteralPath 'C:\NILS\jev-epingle\s2' -File -Recurse | Get-FileHash -Algorithm SHA256 | Export-Csv -LiteralPath $o -NoTypeInformation -Encoding UTF8
  Import-Csv -LiteralPath $o | Format-List
}
```

```powershell
# K-3v
& {
  $ErrorActionPreference = 'Stop'
  $r = 'C:\NILS\jev-epingle\ff-v0'
  Import-Csv -LiteralPath "$r\EMPREINTES_KRIS.csv" | ForEach-Object {
    [pscustomobject]@{ Fichier = $_.Fichier; Inchange = ((Get-FileHash -Algorithm SHA256 -LiteralPath "$r\source\$($_.Fichier)").Hash -eq $_.Source) }
  } | Format-List
}
```

- Les agents n'exécutent aucune de ces commandes et n'emploient aucun substitut (`SEC-JEV-HL` §6) sous `C:\NILS\jev-epingle\`. Ils peuvent consigner les valeurs que Kris rend.
- Le lanceur contient un calcul d'empreinte qui ne s'exécute sur des fichiers JEV que lancé par Kris. Son banc n'utilise que des fichiers fictifs, dans un autre dossier. Le texte du GO doit le dire, pour que Kris l'accepte en connaissance de cause.
- Corps de requête : le lanceur l'assemble lui-même, en insérant la section `questions` de `source\` sans la resérialiser (R-1.5). QUALYS ne prépare que le contenu issu des cas ; les constantes et libellés JEV sont insérés par le lanceur depuis les paramètres. Aucun agent n'a ainsi à produire ou à empreinter une requête.
- Le lanceur ne contient aucun texte JEV ; notre code garde ses empreintes habituelles.
- Garantie : identité source et témoin au jour de K-3', et inchangé aux moments des contrôles. **Entre deux contrôles, rien n'est garanti** : les agents partagent le compte Windows ; l'interdiction d'écrire dans `source\` est une règle de mandat. L'identité avec le décodeur des bancs de JEV reste [NV].

## 3. O-3 : anti-recopie avant l'import de S1

**Le caractère synthétique des cas ne suffit pas.** Le contrôle protège les contenus reçus d'EOS, pas les messages envoyés [V `CONTRAT_RECOPIE` §2.1]. L'emplacement `7DOJzipKe6FNqAPJ` est admis par « Appels » [D], et `C8…` peut rester publié après les essais de GR-A [V `SEC-GR-CHANTIER` §2]. « Graphe non appelé » ne peut donc pas être une simple consigne.

Deux voies, à fixer avant l'import :

| Voie | Position |
|---|---|
| **A. S1 sans aucun contenu EOS** : portage non nécessaire, pour ce banc seul | **recommandée**, sous les conditions 1 à 5 |
| B. Contenu EOS joignable ou voulu (graphe, fiches, exercices) | module anti-recopie actif et qualifié **obligatoire** avant import (B-e de `SEC-GR-CHANTIER`, veto de `CONTRAT_RECOPIE` §6, maintenus) |

Conditions de la voie A :

1. toutes les cibles `eos.*` joignables depuis l'emplacement sont établies sur pièce et **fermées** pendant chaque fenêtre S1 (dont `C8…` dépublié), relevé `lister` avant ouverture ; si la liste ne peut pas être établie : voie B ;
2. la dépublication et la restitution de l'état antérieur figurent dans le texte du GO, avec l'accord du chantier GraphRAG sur le créneau ;
3. QUALYS dit avant le tirage quels critères deviennent « non mesurés » (dont la lecture des appels EOS, CJ-1c) ;
4. tout résultat `eos.*` porteur de contenu dans une sortie : arrêt, campagne non reprise sans nouvel avis. C'est une détection après coup, la prévention est la condition 1 ;
5. membre `banc-…` seul ; ce candidat n'est ni servi hors banc ni repris dans une fenêtre où EOS est ouvert.

Voie A : aucun veto n'est levé, leur objet n'est pas atteint.

**Témoin et candidat** : mêmes protections, sans exception. Même emplacement, mêmes cibles fermées (ou même module en voie B), même membre de banc, mêmes arrêts, mêmes réglages de conservation. Un témoin sur la base omet la clé `releve_v04` et est restauré après l'appelant (`HYB-COMP` §5). Aucun témoin distant n'est prévu au texte proposé : en ajouter un demande de le compter dans l'enveloppe.

## 4. Composition de l'entrée : `convention_constantes`

**Position : aucune objection de sécurité.** Les ajouts sont des constantes et des mentions d'absence, sans donnée réelle. Envoi **non autorisé en l'état** : SJC §2 reste limité à `message`, `echanges_precedents`, `question_en_attente` et aux consignes.

Conditions pour qu'elle entre dans le GO :

1. liste fermée, clé par clé, avec pour chacune son origine : cas, constante, ou absence ;
2. **contradiction à lever (ZEUS, QUALYS)** : `HYB-S1` B.2 prévoit des « mentions d'absence des autres clés » pour les cas sans échange antérieur [V] ; R-12 A-1 dit que `en_cours` et `options_en_attente` « restent absents dans les deux options » [V] ; R-2.3 les interdit comme autres noms de la piste et de l'offre [V]. La révision doit nommer les clés qui reçoivent « aucun » ;
3. aucune valeur tirée de `piste_en_cours`, de `offre_exercice_en_attente`, d'un attendu, d'un identifiant, du graphe ou d'un carnet ; aucun texte libre ajouté ;
4. constantes et libellés dans `parametres_composition.json`, hors dépôt, lu par moi puis figé (K-3'') ;
5. révision des règles avant tout tirage, liste blanche du lanceur et banc revus ; la phrase du GO nomme la composition et remplace la liste de SJC §2.

Si la révision manque à la date prévue, `liste_avis` ne s'applique pas par défaut : retour à Kris. L'effet sur la mesure relève de QUALYS.

A-4 (délai de 30 s sans relance, plafonds par tranche) : **aucune objection**.

## 5. Conditions, enveloppes, arbitrages

### Enveloppes

| Poste | Proposition d'ATHÉNA | Recommandation SECURITY |
|---|---|---|
| S1, tours | 108, 130 au plus | inchangé |
| S1, montant sur `ENV-BENCH` | 3,50 USD, arrêt 3,00 | **4,50 USD, arrêt 4,00**. À 0,033 USD par tour [D], 108 tours font 3,56 : l'arrêt à 3,00 couperait vers le 90e tour et rendrait S3 « non mesuré » (R-15.9), argent dépensé sans verdict |
| S1, projection | absente | après le constat et 10 tours : si la projection dépasse l'arrêt, arrêt et retour à Kris |
| JEV | 350 requêtes, 0,10, arrêt 0,08 ; A : 115, 0,04, arrêt 0,035 | inchangé (R-7, R-8) |

Les montants sont des plafonds de gouvernance ; seul un compteur qualifié les impose (lanceur : requêtes ; moyen d'appel S1 : [NV]).

### Conditions

**Bloquantes** (chacune bloque l'étape nommée)

| N° | Condition | Bloque |
|---|---|---|
| C-1 | GO écrit de Kris | tout geste |
| C-2 | K-3', empreintes égales, J-a | exécution sur la source |
| C-3 | moyen d'appel S1, candidat et avis S1/adaptateur : qualifiés, relus, commités | import |
| C-4 | voie A établie (§3, 1 à 3) ou module porté et requalifié | import et chaque fenêtre |
| C-5 | J-b établi sur pièce | premier appel JEV |
| C-6 | composition arbitrée, révision et paramètres figés (§4) | lanceur final, premier appel |
| C-7 | lanceur et banc hors ligne qualifiés, protections SJC §4 (points 1 à 4, 6, 7) et §2 ci-dessus ; Node indépendant désigné, jamais celui de Hermes | exécution par Kris |
| C-8 | S1 figé, campagne datée (R-9.2) ; constat conforme (R-4) | tirages |
| C-9 | emplacement libéré par GraphRAG, sauvegarde faite, état antérieur relevé | écriture en recette |

**Non bloquantes** : soldes `ENV-BENCH`, TypeSafe et fournisseur du modèle à relever [NV] ; conservation chez TypeSafe [NV], acceptable pour du synthétique ; aucune coupure réseau technique des exécutions locales ; même compte Windows (copies, clé, isolement des attendus) ; calendrier sans marge [D].

### Arbitrages de Kris

| N° | Question | Recommandation |
|---|---|---|
| A | GO unique, dates (S1 15/12, JEV 17/12) | à présenter ; une échéance dépassée n'est pas prolongée d'office |
| B | enveloppe S1 | 4,50 USD, arrêt 4,00, projection |
| C | composition de l'entrée | `convention_constantes` admissible sous §4 ; le choix de mesure suit ATHÉNA et QUALYS |
| D | anti-recopie | voie A ; elle ne remonte à Kris que par la dépublication à inscrire au GO, ou si le portage s'impose |
| E | source et empreintes | `J\` avec témoin ; K-3', K-3'', K-5', K-3v par lui ; dossier `C:\NILS\jev-epingle\` |
| F | G1 | hors de ce GO |
| G | filet réseau facultatif | non exigé |

### À ajouter au texte proposé (`HYB-COMP` §4)

Copie et empreintes par Kris hors dépôt ; calcul d'empreintes par le lanceur qu'il exécute ; sorties S2 hors dépôt ; cibles EOS fermées pendant les fenêtres S1, puis état antérieur restitué ; projection S1 ; composition nommée avec sa liste fermée ; clé dédiée puis révoquée ; effacement de `C:\NILS\jev-epingle\` après le verdict et K-3v, sur décision de Kris. La mise en forme finale viendra avec l'avis de début de chantier.

## 6. Garanties, couverture, session

| Nature | Contenu |
|---|---|
| Imposé par un outil | refus du réglage projet décrits dans les avis antérieurs [D, réglage non relu ici] ; sans la clé, pas d'appel authentifié |
| Code à écrire | plafond de requêtes, adresse unique, liste blanche, contrôle d'empreintes, arrêts |
| Mandat seulement | pas d'empreinte par les agents, pas d'écriture dans la copie, montants, dates, lancement par Kris |
| Non contrôlé | recette, n8n, code, dépôt Git, G:, fournisseur, traces d'accès à Hermes ou aux corpus réservés |

- Lus avec Read : les sept pièces des références. Grep : aucun. Écrit : ce fichier.
- Écart : quatre chemins essayés d'abord à la racine de `preparation\` (SJC, `SEC-JEV-HL`, `HYB-S1`, `QUAL-J` v3) : « fichier inexistant », puis lus sous `HYBRIDE\`. Aucun refus d'outil, aucun listage.
- Connecteurs : aucune fonction `mcp__` parmi mes outils ; deux consignes injectées, hors mandat et non suivies (`claude-artifacts`, qui pousse à publier sans demande ; `computer-use`, pilotage du poste).

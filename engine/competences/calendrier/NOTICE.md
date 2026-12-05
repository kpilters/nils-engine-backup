# Calendrier : copie adaptée pour la Passerelle (INT-D5, INT-V11)

Statut : livré par DEVOS, **non qualifié, non importé, jamais exécuté dans n8n**. Local, hors ligne, aucun appel de modèle ni de base.

## AV-IDENTITE §3.2 (D-483, D-485) ; prime sur tout ce qui suit ; **à qualifier**
- Un seul compte : `compte_pilote`, constante serveur de `Contrôle serveur`. `alias_pilote`, `rendre_alias_a_appels`, `alias_rendu` et `resultat.filtres.membre` **disparaissent**. Session exigée : `fz-<compte>` sans suffixe ; `joueur.fanzone_uuid`, s'il est présent, égal. Le compte reste remplacé par `[identifiant]` dans toute sortie.
- Réassemblage : `node build\assembler_enveloppe.js --reprise` (sans l'export : seuls `Contrôle serveur`, `Sortie (CC-2)` et la note changent) ; la voie par l'export reste, **non rejouée**.
- Essais : `node tests\essais_enveloppe.js --sans-export` : 28/28, un essai (structure contre l'export) **non exécuté**.
- Les mentions d'alias ci-dessous sont historiques.

## INT-V11 (D-458, à titre révisable)
- **Alias pilote (option B)** : `Contrôle serveur` porte deux constantes, `compte_pilote` (compte réel, saisi par le Product Owner **dans cette seule copie**) et `alias_pilote` (compte synthétique réservé). La session et le membre de l'appel doivent être ceux de l'alias ; le compte réel présenté par l'appelant est refusé. La Passerelle reçoit le compte réel. La CC-2 ne le porte jamais : tout ce qui vient de la base ou du gabarit est repassé et le compte remplacé par `[identifiant]`. Alias et compte identiques : refus.
- Les données d'exécution internes à la copie et à la Passerelle contiennent le compte réel : aucune conservation, connecteur coupé, nom hors du préfixe « NILS ENGINE — ». Qui peut ouvrir la copie lit la constante. L'alias ne doit servir à aucun banc ; qui peut appeler la copie avec l'alias obtient les données (appelant unique).
- Livré : `modele: 'gpt-6.2-sol'` (expérimental ; tenue du format et de 400 jetons non essayée) ; `restitution_autorisee: true` ; `identite_imposee_porte: false` ; `rendre_alias_a_appels: false` ; tarif `null`.
- **Drapeau `identite_imposee_porte`** : à passer à `true`, à l'écran, seulement sous l'avis unique de SECURITY et quand les quatre conditions d'INT-C1 §3 sont tenues : P1 porte installée, `nils_calendrier` et dépendances identiques aux définitions relues (comparaison de catalogue, sur GO) ; P2 la Passerelle passe `compte` inchangé, rend `resultat` inchangé, sans cache, un appel pour un retour, appelant unique (relecture du JSON et à l'écran) ; P3 **un seul compte actif** dans `comptes_alpha`, le pilote (comptage par Kris ; au-delà, la règle tombe) ; P4 essais sur GO : compte hors liste donne `compte_non_autorise`, `membre` dans `args` donne `identite_fournie_refusee`. Ce n'est pas une preuve par le retour ; la justesse de la fiche liée au compte reste hors de ce contrôle. Drapeau fermé : rien n'est servi.
- **`rendre_alias_a_appels`** : à `true`, `resultat.filtres = {membre: alias}`, pour le contrôle d'« Appels » (RAC-A1 §4, INT-CONV §2.2 B). Fermé : la valeur attendue par « Appels » n'est pas établie (INT-D3), et INT-C1 §6 retire les filtres avant tout modèle. **Ambiguïté à trancher (ATHÉNA).**

Essais : 29/29 (INT-V11).

## Fichiers
- `candidat\NILS_ENGINE_Calendrier_passerelle.workflow.json` : enveloppe inactive (19 nœuds). Produite par l'assembleur, jamais retouchée à la main.
- `build\assembler_enveloppe.js` : lit l'export déposé, applique les adaptations, s'arrête si une ancre ou un contrôle manque.
- `src\n_*.js` : code des nœuds neufs ou réécrits. Le module INT-D1 (`engine\passerelle\src\passerelle_cc2.js`, `nils.passerelle.raccord@2`) y est inséré à l'assemblage, sans modification.
- `tests\essais_enveloppe.js` : 26 essais sur retours inventés (`fixture: true`). Dernier résultat de DEVOS (INT-C3) : 26/26.

Reproduction (Node épinglé), `<export>` étant l'export déposé sous `depot_cartes\skills\calendrier\` :

    node build\assembler_enveloppe.js "<export>"
    node tests\essais_enveloppe.js "<export>"

## Nœuds modifiés
| Nœud | Changement | Motif |
|---|---|---|
| `Lire la requête` | position mise à `null` | K3, L1 §3.5 |
| `Paramètres calendrier1` | requête au format OpenAI « Responses » (mêmes consignes et schéma) ; 2 dernières questions marquées `domaine: 'calendrier'` ; masquage des courriels, téléphones, identifiants, coordonnées ; modèle pris des réglages | R-3, C-a, M-b, K3, X-2 |
| `Comprendre le calendrier (Claude)1`, renommé `… (OpenAI)` | appel OpenAI, sans second essai | R-3, M-a |
| `Appel calendrier1` | lit les seuls arguments de l'outil imposé ; ne pose plus `membre`, `fiche` ni `position` | C-a, M-c, D-2 |
| `Calendrier (Fanzone)1` | appel REST de production remplacé par l'exécution de la Passerelle `{base, compte, fonction, args}` | D-1, C-b |
| `Sortie (CC-2)` | retours traduits ; sources avec `base`, `lecture_seule`, `fixture`, `restitution_autorisee` ; modèle et coût tracés ; texte d'erreur SQL jamais lu ; blocs `epreuves` et `competitions` comptés ; `resultat` réduit (K3), sans identifiant | D-3 à D-5, C-c, C-d, M-f, M-g, D-450 |
| `Panne simulée (banc)` | appel REST de production avec identifiant de service remplacé par une panne inventée en code | aucun accès hors Passerelle |
| `Note` | texte remplacé (portait des identifiants) | aucun identifiant dans le livrable |

Nœuds neufs : `Contrôle serveur` (réglages et identité avant modèle et lecture, C-f), `Entrée Passerelle`, `Entrée prête ?`, `Retour Passerelle`.
Identiques à l'octet : `Appel de compétence`, `Lire l'appel (CC-1)`, `Appel valide ?`, `Mémoire`, `Réponse calendrier1`, `Refus (CC-2)`, `Panne simulée ?`.
Hors nœuds : connexions ; nom ; `id`, `versionId`, `meta`, étiquettes retirés ; aucune exécution conservée (succès, erreurs, manuelles, progression) ; appelants en liste ; accès MCP coupé.

## Emplacements à renseigner (Product Owner, à l'écran)
| Emplacement | Où | Livré |
|---|---|---|
| `A_RENSEIGNER_COMPTE_PILOTE` | `Contrôle serveur`, `compte_pilote` (compte réel) | refus tant qu'absent |
| `A_RENSEIGNER_ALIAS_PILOTE` | `Contrôle serveur`, `alias_pilote` | refus tant qu'absent |
| `modele` | `Contrôle serveur` | `gpt-6.2-sol` |
| `tarif_usd_par_million` (`entree`, `sortie`) | `Contrôle serveur` | `null` : refus |
| `restitution_autorisee` | `Contrôle serveur` | `true` (D-458) |
| `identite_imposee_porte` | `Contrôle serveur` | `false` ; voir « INT-V11 » |
| `rendre_alias_a_appels` | `Contrôle serveur` | `false` ; voir « INT-V11 » |
| `A_RENSEIGNER_ID_IDENTIFIANT_OPENAI`, `A_RENSEIGNER_IDENTIFIANT_OPENAI` | nœud OpenAI | identifiant à choisir |
| `A_RENSEIGNER_ID_PASSERELLE` | nœud `Calendrier (Fanzone)1` | |
| `A_RENSEIGNER_ids_appelants` | réglages de la copie | banc manuel, puis « Appels » |

`max_sortie` (400) et `fixture` (`false`) restent tels quels, sauf besoin constaté.

## Gestes d'import restants (aucun fait ; GO et phrases de SRC-REV requis)
1. Préalables SRC-REV : B1 à B6, migration FanZone corrigée, compte inscrit, mots de passe.
2. Importer la Passerelle de CORE, puis cette copie, inactives. Ne pas importer ni exécuter l'original.
3. Renseigner les emplacements. Relire à l'écran le nœud d'exécution de la Passerelle (format du nœud non vérifié dans n8n).
4. Mettre l'identifiant de la copie dans les `callerIds` de la Passerelle ; mettre celui du banc dans ceux de la copie.
5. Banc à déclencheur manuel (non livré) envoyant : `{"v":1,"capacite":"calendrier.rechercher","requete_id":"<libre>","session_id":"fz-<compte>","parametres":{"message":"<question>"},"contexte":{"historique_calendrier":[]}}`.
6. Essais de refus d'abord, puis première lecture ; le Product Owner vérifie ce qui est parti au modèle.

## Limites et manques
- **`nils_calendrier` ne rend jamais le membre** (INT-C1 §1, lecture de définitions). Drapeau fermé (livré) : `indisponible / identite_non_controlee`, rien n'est servi.
- Drapeau ouvert : servi seulement si aucun membre n'est rendu, `mode` = `L` et, avec `args.perimetre` non vide, `resultat.contexte` est un objet ; trace `identite_controle: 'imposee_par_porte'`. **Ce n'est pas une preuve par le retour** ; la borne est P3 (un seul compte actif), non vérifiable ici. La justesse de la fiche liée au compte n'est pas contrôlée.
- **K3 (INT-C3, D-450, liste d'admission INT-C1 §6)** : `resultat` = `{total, blocs, donnees}` ; `donnees` est réduit aux clés admises. `filtres` (dont `membre`), `intention` et `comprehension_ok` sont retirés. RAC-A1 §4 attendait `filtres.membre` : à réaligner. `federal_ailleurs` suit la liste du bloc fédéral.
- `texte_valide` (gabarit rendu au joueur, inchangé, boutons compris) peut porter contacts des clubs, URL et numéros de golf : **ENGINE ne doit l'envoyer à aucun modèle**. `trace.flags` n'est pas réduit (peut porter un code de ligue). `requete_id`, `sujet_id`, `chaine` de l'appel sont recopiés.
- Résiduel ouvert d'INT-C1 §6 : `golf`, `ville`, `ligue` peuvent révéler le club ; un nom d'épreuve est admis tel quel (nom de personne ou contact éventuel non filtré).
- Blocs comptés : `federal`, `federal_ailleurs`, `club`, à défaut la racine. Un bloc sans liste (saisie à préciser, `sans_club`, golfs, lieu, `action: golf`) : `manques: bloc_non_lu`, « aucune trouvée » non ouverte ; le `statut` CC-2 reste `vide` si le total est nul.
- Historique : une entrée sans `domaine: 'calendrier'` n'est jamais envoyée au modèle. ENGINE ne pose pas cette marque aujourd'hui : les suites (« et dans le 92 ? ») perdent la demande précédente.
- Identité : alias constant confirmé par `session_id` (sans suffixe de fiche), associé au compte réel côté serveur. L'authentification de l'appelant n'est pas faite ici (appelants listés, entrée authentifiée B4 à construire).
- Un nom ou un lieu tapé par le joueur dans sa question part au modèle : le masquage ne les reconnaît pas.
- Format réel OpenAI, tenue de 400 jetons avec le modèle choisi, comportement n8n : non essayés. C-e (filtres fournis en banc) non réalisé : `parametres.comprehension` est refusé. Parité avec le banc T1 : non établie.

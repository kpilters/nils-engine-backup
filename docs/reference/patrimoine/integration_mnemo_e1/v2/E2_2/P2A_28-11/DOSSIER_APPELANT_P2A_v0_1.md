# P2-a — Appelant de banc isolé du conducteur gelé (28/11, CORE)

Mandat : arbitrages de 09:38, point 5 (GO préparatoire). L'appelant est **créé, inactif, non exécuté**. Aucun appel Cloud n'a été fait. Ce dossier sert de pièce à la future demande de GO Cloud.

## 1. Faits (ce qui existe)

| Objet | Identifiant | État |
|---|---|---|
| Appelant n8n « NILS — Appelant banc P2-a (inactif, non exécuté) » | `CoJJjOVxD2ls1WUz`, version `cb33b966-eedf-465a-92ca-f4290186a84b`, 16 nœuds | inactif, 0 déclencheur actif, 0 exécution |
| Registre de dépense (data table n8n) | `nils_p2a_registre_banc` `7WP50lh2hvfuxOkn` | vide |
| Rapports (data table n8n) | `nils_p2a_rapports` `s1ba4ai3F5zZY1Fc` | vide |
| Conducteur appelé | `crSYXfMwpLb9zhEN` version `ea0847e1…` (gel C5 v0.1.1) | inchangé, inactif, 0 exécution depuis 08:00 UTC |

Source : `appelant_p2a_sdk.js` (SHA-256 `706b2572…94cd`). Le code déployé a été relu nœud par nœud contre la source après création. Il n'a pas été comparé par empreinte, car l'export n8n n'est pas récupérable par octets dans cet environnement. Les empreintes du code de chaque nœud sont dans `EMPREINTES_CODE_PAR_NOEUD.txt`.

## 2. Chemin d'exécution (quand il sera autorisé)

1. **Lancer P2-a** : déclencheur manuel uniquement. Pas de planification ni de webhook.
2. **Paramètres** : valeurs neutres (`go_ref` vide, `mode: 'arret'`). Kris les renseigne au moment du GO. Telles quelles, la garde refuse.
3. **Garde P2-a** : `go_ref` au format `GO_P2A_…`, `mode: 'reel'`, `plafond_usd` dans ]0 ; 3]. Aucun autre champ admis.
4. **Registre** : une `go_ref` ne sert qu'une fois. Un passage commencé et non terminé bloque tout passage suivant. L'enveloppe est de 3 USD cumulés sur tous les passages.
5. **Tarifs** : lecture seule de `supervision.ia_tarifs` sur EOS Recette (credential existante `NILS EOS Recette - n8n`). Tarif absent ou illisible : arrêt.
6. **Plan** : 87 tours mono-tour, entrées seules. Ce sont les messages et contextes des corpus gelés (40 inédits, 9 SEC, 38 M3), sans aucun attendu. Empreintes de source vérifiées, `sha256sum -c` du gel : 13/13.
7. **Boucle**, un tour à la fois : Appel → conducteur gelé (`c5_ombre: true`, `chaine ['banc']`, **sans identité**, **sans `memoire_e1`**, `moteur_cognitif: 'openai'`, `garde_budget`) → Valider.
8. **Rapport** : mesures techniques seulement, aucun texte de message ni de réponse. Écrit dans `nils_p2a_rapports`, puis inscription de fin dans le registre.

## 3. Appels directs et indirects (vérifiés en lecture dans l'export gelé)

| Appel | Payant | Protection |
|---|---|---|
| Rédaction OpenAI (`/v1/responses`), 1 à 2 par tour (rédaction et complément éventuel) | oui | nœud « Garde budget (rédaction) » avant chaque appel |
| Reprise OpenAI, 0 à 1 par tour | oui | nœud « Garde budget (reprise) » avant l'appel |
| DATA `1SHVmSS8rM9r1AfZ` | non | sans identité : `data_autorisee` faux |
| EOS `C8GrPyxjt2ZQcyGs` (embedding) | non en l'état | `RECHERCHE_RECETTE_ACTIVE = false` (exception avant tout appel) ; la garde du conducteur refuse par ailleurs tout embedding sans tarif (`tarif_embedding_usd_par_million: null`) |
| Débrief `BaAmCopTnRFMWLun`, EOS fiches `ahNoCB9QJL9cEMRG` | non | lecture seule, sans modèle |
| Mnémo lecture `sTxAGrW9Zt5mpnQn` | non | appelé seulement si `memoire_e1` vrai et session `s-e1-*`. L'appelant n'envoie pas `memoire_e1` et ses sessions sont nommées `p2a-*` |
| Postgres `supervision.ia_tarifs` | non | une requête `select … limit 1` |

**Écriture mémorielle :** aucune. Le conducteur n'écrit rien : il rend un `delta`, et l'appelant ne l'applique jamais (seule sa taille est mesurée). Aucune fonction `nils_*` d'écriture n'est appelée. Les seules écritures de l'appelant vont dans ses deux data tables n8n (registre et rapport technique).

## 4. Estimation maximale avant chaque appel (garde du conducteur, code relu)

Avant chaque appel payant, la garde du conducteur :
- vérifie la configuration (gpt-6.2-sol, effort medium, 4000 jetons de sortie, `store` false) ;
- réserve le pire cas : entrée estimée à longueur de la requête / 2 × max(tarif d'entrée, tarif d'écriture du cache), plus 4000 × tarif de sortie, plus une réserve de reprise ;
- refuse si `dépense de la passe + engagé dans le tour + prévu + réserve > plafond de la passe`, si `cumul + prévu > restant`, ou si `mesure_a` date de plus de 15 min.

L'appelant fournit le contrat exact attendu :
- `restant_usd` = restant de l'enveloppe au début de la passe, fixe ;
- `plafond_passe_usd` = min(plafond demandé, restant) ;
- `depense_passe_usd` = coût réel calculé depuis le début de la passe ;
- `mesure_a` = horodatage du tour.

**Correction faite avant création :** ma première version faisait décroître `restant_usd` à chaque tour. La règle de la garde `plafond_passe ≤ restant` aurait alors bloqué le tour 2. La simulation confirme le contrat sur les 87 tours (§6, S1).

Ordre de grandeur, sur l'usage réel de l'exécution 247207 (1300 jetons d'entrée nets, 1161 écrits en cache, 516 en sortie) :
- 0,0107 USD par tour, soit environ 0,93 USD pour les 87 tours ;
- réserve de pire cas par appel : environ 0,1 USD.

C'est une estimation, pas une mesure.

## 5. Conditions d'arrêt (dans « Valider », après chaque tour)

Le premier motif rencontré arrête la boucle. Les tours restants sont marqués `non_joue` sans appel.

- `garde_budget_refus` : la garde du conducteur a refusé, avant tout appel payant. C'est le mécanisme qui empêche le dépassement.
- `cout_inconnu` :
  - jetons absents ou non numériques ;
  - étape non mesurée ;
  - toute erreur du conducteur autre qu'un refus de la garde (coût engagé inconnu). Arrêt dès la première erreur, ce qui est plus strict que « 2 erreurs consécutives ».
- `appel_indirect_non_nul_ou_inconnu` : une compétence rend `appels_llm` différent de 0 (y compris absent) ou un modèle.
- `version_conducteur_inattendue` (≠ `nils.conducteur@0.3.2-mem`) et `traces_c5_absentes_ou_en_erreur` (≠ `nils.c5.comprendre@0.1.1-proto`).
- `lecture_memoire_inattendue` : lignes ou engagements lus, carnet transmis au modèle, ou fiche présente.
- `exposition_technique` : identifiant, empreinte hexadécimale, « supabase », « n8n » ou « credential » dans la réponse.
- `plafond_atteint` : coût calculé ≥ plafond de la passe.
- `deux_erreurs_consecutives` : garde de second rang.

## 6. Preuves hors ligne (aucun appel Cloud)

Les nœuds de code de l'appelant ont été rejoués hors ligne avec un conducteur simulé : `simulation_hors_ligne_p2a.js`, résultats dans `SIMULATION_HORS_LIGNE_P2A.txt`. La reproduction est identique, hors horodatage.

| Cas | Résultat |
|---|---|
| Paramètres par défaut, `mode arret`, plafond 3,5, champ en trop | refusés avant toute lecture |
| `go_ref` réutilisée, passage interrompu, enveloppe épuisée, tarif absent | refusés avant tout appel |
| S1 nominal | 87 tours, 0,93 USD calculés, contrat de la garde respecté à chaque tour |
| S2 à S9 | arrêt au tour fautif, tours suivants non joués : jetons absents, appel LLM indirect, refus de la garde, erreur du conducteur, version, traces C5, lecture mémoire, exposition technique |
| Rapport | aucun texte de joueur (vérifié) |

**Limite de preuve.** Dans S10 et S11, les tours simulés coûtent 0,4 à 0,7 USD. Le plafond est franchi d'un tour, parce que l'appelant ne peut arrêter qu'**après** un tour. En réel, c'est la garde du conducteur, avant chaque appel, qui empêche le dépassement. Ce comportement est vérifié par lecture du code, non par exécution. Un tour réel ne peut pas dépasser la réserve, car la sortie est plafonnée à 4000 jetons et l'entrée est surestimée (1 jeton pour 2 caractères).

## 7. Préalables avant toute demande de GO Cloud (non faits)

1. **Liste des appelants autorisés du conducteur gelé.** `callerIds` ne contient que `OEwRQPincYgeh6m9`. Sans ajout de `CoJJjOVxD2ls1WUz`, n8n refusera l'appel. C'est un réglage du workflow gelé : il faut un GO distinct, puis un ré-export du conducteur et une nouvelle empreinte du gel (les nœuds ne changent pas).
2. Ratification par SECURITY du présent dossier.
3. Renseignement des paramètres par Kris au moment du GO (`GO_P2A_<référence>`, `mode: 'reel'`, plafond ≤ 3).
4. Lancement manuel depuis l'éditeur. Le déclencheur manuel n'est pas exécutable par le connecteur : c'est voulu, aucun lancement automatique n'est possible.

## 8. Ce que P2-a ne mesure pas

- La qualité des réponses : aucun texte n'est conservé.
- La justesse de C5 au regard des attendus : cela relève de R3, après dépôt des sorties.
- La mémoire : volontairement absente.

P2-a mesure le coût réel, les jetons, les latences (p50, p95), le comportement des gardes et les traces C5 en ombre sur le moteur réel.

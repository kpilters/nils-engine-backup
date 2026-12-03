# Banc S1 : moyen d'appel de recette (HYB-APPEL, lots P1 et P1b)

Livré par DEVOS, hors ligne. **Version P1b (contrat v1.1) non requalifiée, non importée, aucun appel réel.** Le verdict de qualification de la version précédente ne vaut pas pour celle-ci. Contrat : `preparation/HYBRIDE/HYB-APPEL_contrat.md` v1.1. Candidat visé : S1, `7e546dcd…dfd9`, inchangé.

**GO de Kris requis avant tout appel réel : aucune valeur ci-dessous n'autorise une dépense.**

## Fichiers
| Fichier | Rôle |
|---|---|
| `src/garde_banc_s1.js` | garde pure (§2.1) et mise en forme de la réponse (§2.2) ; embarquée dans le banc |
| `src/operateur_banc_s1.js` | compteur, arrêts (§2.3), ordre du retour arrière ; côté opérateur |
| `gabarit/workflow_banc_s1.gabarit.json` | gabarit « NILS ENGINE - Banc S1 (RECETTE, inactif) », emplacements seulement |
| `build/assembler_banc.js` | gabarit + garde ; écrit sur la sortie standard, aucun fichier |
| `forme_appel.json` | description de `appel` en clés et types |
| `tests/tests_banc_s1.js` | tests hors ligne sur cas inventés ; n'écrit aucun fichier |

Forme : copie réduite du mécanisme de l'appelant de campagne (webhook authentifié par en-tête, garde, aiguillage, entrée seule, sous-workflow, réponse), réécrite dans un workflow neuf. Retirés : registre, lecture des tarifs, mesure du coût, profils, enveloppes. L'appelant existant n'est pas modifié.

## Déroulement d'un tour
1. L'opérateur convertit le cas (`entree_cas.convertir`, bras R) et forme `{ campagne, id, passe, appel }`.
2. Au moment de l'envoi : `autoriser`, puis `emettre`, puis `appel.garde_budget = budget(etat, { go_ref, tarif, mesure_a })`. La conversion faite à l'avance sans `garde_budget` reste valable ; le candidat refuse une lecture de coût de plus de 15 minutes.
3. Le banc contrôle, pose `chaine`, `session_id` (`s-banc-s1-<id>-p<passe>`) et, selon le membre désigné, `identite` ; écrit les drapeaux du bras R dont `releve_v04: true` ; appelle le candidat une fois.
4. Réponse : `{ ok, version, campagne, id, passe, sortie, erreur, duree_ms, jetons, cout_usd }`, ou `{ ok: false, refus, cle? }`. `cout_usd` vaut toujours `non_mesure` : le banc ne calcule aucun coût.
5. `inscrire(etat, requete, { reponse, cout_usd, refus_externe? })` avec le coût relevé par l'opérateur. Puis, hors ligne : `sortie_s1.extraire({ entree: rendu de la conversion, sortie: reponse.sortie, candidat, origine: "reelle", cout_usd, erreur: reponse.erreur })`.

`conduire(etat, requetes, envoyer)` enchaîne les points 2 et 5 : un envoi par requête, aucune relance. **Aucun lanceur réseau n'est livré** : la fonction `envoyer` reste à écrire par celui qui lance.

## Compteur : tenu par l'opérateur
Le banc n'a aucun nœud d'écriture : il **ne retient rien** d'un appel à l'autre. Les 130 tours, le coût cumulé, les couples déjà joués, les deux erreurs consécutives et les arrêts ne sont tenus que par `operateur_banc_s1.js`, dont l'état (JSON) est conservé hors dépôt et recoupé avec la liste des exécutions. Un envoi direct au webhook contourne ce compteur. Le banc ne contrôle que des **bornes par requête** ; il ne vérifie pas que le cumul déclaré est exact.

### Dépense (contrat v1.1, §2.4)
Arrêt à **4,00 USD** de coût cumulé (`ARRET_USD = 4`), enveloppe S1 **4,50 USD** (`ENVELOPPE_USD = 4.5`) : deux constantes de la garde, lues ni de la requête ni du réglage.

| Lieu | Règle |
|---|---|
| `autoriser` | refus `compteur_cout` si cumul >= 4,00 |
| `inscrire` | arrêt `plafond_cout` si cumul >= 4,00 (priorité des arrêts inchangée) ; un arrêt prioritaire levé à cumul >= 4,00 n'ouvre aucun envoi |
| `budget` | `enveloppe_usd` 4,50 ; `restant_usd` = `plafond_passe_usd` = 4,00 moins cumul ; `depense_passe_usd` 0 ; exception sans restant positif |
| garde du banc, refus `compteur_cout` | `enveloppe_usd` > 4,50 ; `restant_usd` > 4,00 ; `restant_usd` > `enveloppe_usd` ; `plafond_passe_usd` > `restant_usd` ; `depense_passe_usd` >= `plafond_passe_usd` |

- Le cumul est **tenu par l'opérateur seul**.
- **Dépassement possible d'un tour** : le tour qui franchit 4,00 est déjà dépensé. La marge de 0,50 couvre ce dépassement et l'écart de relevé ; ce n'est pas un budget de reprise. Un cumul constaté au-delà de 4,50 est un écart à rapporter à Kris.
- La « projection après le constat et 10 tours » (AP-7, non arbitrée) n'est pas codée.

### Garde budgétaire du candidat près du seuil (V11-6, sous harnais, cinq cas inventés)
Le candidat réserve le coût prévisionnel de l'appel et d'une reprise, et refuse s'il dépasse le restant. Son refus est inscrit `garde_budget_refus` : arrêt définitif, aucune requête au modèle. L'arrêt effectif peut donc survenir **avant** 4,00, d'autant plus tôt que le tarif est élevé. Tarifs ci-dessous **inventés** (USD par million de jetons), sans rapport établi avec le tarif réel.

| Cumul | Tarif 1/1 (réserve d'environ 0,026) | Tarif 20/100 (réserve d'environ 1,16) |
|---|---|---|
| 0 | admis | admis |
| 3,5 | admis | refus puis arrêt |
| 3,999999 | refus puis arrêt | refus puis arrêt |

Un tel refus est un arrêt conforme : ni contourné ni rejoué.

| Résultat inscrit | Effet |
|---|---|
| refus du banc | compté à part ; ni tour ni coût |
| réussite (relevé absent ou illisible compris) | couple joué, jamais rejoué |
| échec, délai, réponse illisible | pas de relance ; deux de suite : arrêt |
| `qualifierEchec(etat, requete, nom)` | seule voie de reprise d'un couple ; lève l'arrêt si toute la série est nommée |
| refus d'outil, de fournisseur, de garde, d'instance ; candidat en `refus` ou `appel_invalide` ; `garde_budget_refus` | arrêt définitif de cet état |
| coût inconnu | arrêt |

Le refus d'un fournisseur peut revenir comme un simple statut `echec` du candidat : l'opérateur doit le lire et le déclarer (`refus_externe: "fournisseur"`).

## Emplacements à renseigner à l'import (jamais au dépôt)
| Emplacement | Nœud |
|---|---|
| chemin non devinable ; nom du credential d'en-tête | `Webhook banc S1` |
| `date_ref` (identique aux deux passes), `go_ref`, `motifs_id` (expressions ancrées, fixées au gel par QUALYS, dont celle du tour de constat), `membre` | `Réglage du banc` |
| identifiant du candidat S1 importé (constante, pas une expression) | `Candidat S1` |

`membre` (AP-5, non désigné à ce jour), l'une des deux formes :
- `{ forme: 'sans_compte' }` : aucune identité posée ; le candidat n'autorise aucune donnée.
- `{ forme: 'compte_test', membre_eos: 'banc-…', compte, joueur_id, verifiee_par }` : compte synthétique de banc. C'est la seule voie par laquelle le candidat lit un nom de membre ; elle ouvre l'accès aux données de ce compte s'il passe les contrôles du candidat. Choix de ZEUS et QUALYS, avis de SECURITY.

## Import (sous GO seulement, non exécuté)
1. Sauvegarde. 2. `node build/assembler_banc.js` donne le workflow ; `node build/assembler_banc.js empreinte` son empreinte avant renseignement. 3. Importer inactif, renseigner les emplacements. 4. Ajouter l'identifiant du banc au réglage d'appelants du **seul candidat S1** (livré avec une liste vide). 5. Publier le temps de la fenêtre seulement.

## Retour arrière
Ordre fermé, essayable sans instance (`verifierRetour(journal)`) :

| Rang | Code | Geste |
|---|---|---|
| 1 | `sauvegarde_faite` | avant toute écriture (à l'import) |
| 2 | `banc_depublie` | dépublier le banc |
| 3 | `banc_desactive` | le désactiver |
| 4 | `aucune_execution_en_cours` | le constater |
| 5 | `conducteur_restaure` | restaurer le conducteur dans l'emplacement |
| 6 | `reglage_appelants_restaure` | restaurer son réglage d'appelants |
| 7 | `relu_et_liste` | relire, lister |

Jamais 5 avant 2 à 4 : la base refuse la clé `releve_v04`, même à faux.

## Conditions du §1, à constater avant tout import
| | Lu dans les fichiers | Reste inconnu |
|---|---|---|
| (a) le candidat admet le banc | réglage `workflowsFromAList`, liste d'appelants **vide** : refus en l'état ; ajout de l'identifiant du banc nécessaire. `chaine[0] = banc` et la session `s-banc-s1-…` passent la garde du candidat sous harnais | effet réel du réglage sur l'instance |
| (b) appel avec les seuls identifiants de recette en place | le banc ne demande qu'un credential d'en-tête pour son webhook ; ni base ni modèle en propre. Le candidat référence ses propres credentials de recette | acceptation par l'instance ; credential d'entrée disponible |
| (c) le candidat atteint « Appels » | deux nœuds du candidat appellent un sous-workflow à identifiant constant | liste d'appelants d'« Appels » ; admission du candidat selon l'emplacement d'import ; conduite des compétences sans identité |

## Exposition à examiner (SECURITY)
- Réglage `saveData… : all`, comme l'appelant de campagne : les exécutions conservent la requête, la sortie (relevé compris) et les en-têtes reçus par le webhook, dont l'en-tête d'authentification. À confirmer ou à réduire.
- Déclenchement (AP-4b) : webhook à en-tête proposé ; lancement manuel non gréé.

## Reproduction (Node `C:\NILS\outils-externes\node-v22.22.3\node.exe`, depuis ce dossier)
| Commande | Résultat DEVOS |
|---|---|
| `node tests/tests_banc_s1.js` | 24/24 ; 75 refus de la garde (BA-1) éprouvés sans aucun appel, plus les bornes V11-5 |
| `node build/assembler_banc.js empreinte` | `22e2673140f8cbd26b705be941a33f28417752df0675e6750e0d3597720bd1c8` (avant renseignement des emplacements ; remplace `3a6c077d…a137`, caduque) |

Constat pour QUALYS (A-9) : sur le cas inventé « question en attente », `reponses_appariees` porte **deux** entrées pour `q-1` quand la réponse de modèle simulée émet aussi l'opération `repondre`, et **une** sans elle. C'est la sortie du candidat, rendue telle quelle ; le premier jet du test de DEVOS supposait une seule entrée, supposition corrigée.

## Limites
- Harnais S1 : postgres, « Appels » et modèle simulés, horloge figée ; il n'imite pas le moteur n8n. Le webhook, le nœud `if`, le sous-workflow et la réponse du banc sont imités par le test.
- `Date.now()` sert à la durée dans le workflow ; la durée n'inclut pas le transport.
- Non exécutés : import, validation du JSON par n8n, tour de constat, suites héritées de S1, recette, contrôle SECURITY.
- `offre_exercice_en_attente` et `piste_en_cours` : aucune structure d'accueil ; écarts publiés par la conversion, rien d'inventé.

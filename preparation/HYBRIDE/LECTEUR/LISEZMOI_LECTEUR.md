# Lecteur des exécutions du banc S1 (D-OUT-1)

Livré par DEVOS, hors ligne, 0 USD, sous D-354. Contrat : `preparation/HYBRIDE/D-OUT-1_contrat.md` v1, amendé sur son objet par `preparation/HYBRIDE/D-OUT-1_arbitrages.md` §3 (proposé) ; corrections D-OUT-1b selon son §4. Version `nils.s1.lecteur@2`, profil `nils.s1.lecteur.profil@2`. QUALYS (mission D-OUT-Q3, `preparation/HYBRIDE/QUAL-D-OUT-1.md`) : **refusé en l'état sur le seul motif LX-11** (notice non à jour, `E5476994…6751`) ; notice corrigée sous D-OUT-1e, requalification attendue. Contrôle du code par SECURITY attendu (même rapport, Q3-9). Non commité.

**Emploi après GO de comparaison seulement**, après qualification, contrôle et gel de l'empreinte, par l'agent nommé au GO. `-ReferenceGo` est un garde-fou déclaratif, pas une barrière. DEVOS et QUALYS n'exécutent jamais le mode réel. Le mode réel n'a jamais été lancé.

**`n8n_acces.ps1` `execution` ne doit pas être employé sur le banc ni sur les exécutions liées à ses tours** (R-7 : il afficherait la sortie du webhook).

## Commandes

```
.\lire_executions_s1.ps1 -Agent HEPHAISTOS|QUALYS -Operation fenetre -Fenetre <nom|toutes>
    -Liste <fichier> -ListeSha256 <64 hex> -Envois <fichier> -DossierSortie <dossier> -ReferenceGo <go_ref>
.\lire_executions_s1.ps1 ... -Operation tour -Rang <n> ...
Tests : ajouter -ModeTest -RacineTest <racine fictive sous le dossier temporaire local du compte> -SimulateurTest <script>
Épreuves : .\tests\tests_lecteur.ps1 -Temp <dossier sous le dossier temporaire local du compte, en forme longue, hors dépôt et hors dossier restreint, chemin contenant devos_lec, qualys ou security> [-Details]
```

Tous les chemins sont absolus, hors dépôt et hors dossier restreint. Hors test, clé et URL sont lues au chemin constant du module `outils\n8n_acces_commun.ps1`.

## Garde de racine de test (D-OUT-1d, `SEC-LEC-C5_avis.md` §2 (b))

**Exécutée par QUALYS (D-OUT-Q3, 04/12/2026), non par DEVOS.** QUALYS déclare la condition 5 réécrite (§3 de l'avis) confirmée par lecture avant tout passage, sous les autorités D-376 (verbatim 2) et D-389 (verbatim 4) ; résultats ci-dessous. Selon le même rapport (Q3-9), le gel de l'empreinte met fin à l'accord D-376.

En `-ModeTest`, juste après la résolution de la racine par le module et avant toute ouverture de fichier sous elle, `Assert-LecRacineTest` refuse (code 2, motif fixe `racine_test`, sans chemin, sans journal ni dossier de sortie) :

1. un texte brut de `-RacineTest` qui n'est pas de la forme `X:\`, ou qui porte un autre `:` ;
2. une racine normalisée qui n'est pas strictement sous `[Environment]::GetFolderPath('LocalApplicationData')` + `\Temp` (base normalisée de même ; jamais tirée d'un paramètre ni de `TEMP`/`TMP` ; base vide : refus) ;
3. un point de réanalyse sur un composant, de la racine du disque à la racine de test, ou sur `cle_api.txt` ou `url_base.txt` (attributs seulement) ; composant ou fichier absent, ou attributs illisibles : refus.

Une forme que la normalisation du module ne sait pas lire sort aussi en `racine_test` ; les refus propres du module (dépôt, dossier restreint, racine vide) restent `racine_ou_url`.

**Non couvert** : lien physique vers le fichier réel placé sous le dossier temporaire ; changement entre le contrôle et la lecture ; `-SimulateurTest`, exécuté avant la garde, et tout programme qui ouvre le fichier sans passer par le lecteur ; lecteur modifié ou muté ; `-Liste`, `-Envois`, `-DossierSortie` (contrôle textuel) ; `n8n_acces` et le module. Aucune mutation de la garde sans nouvel avis SECURITY. Si le dossier temporaire du compte contient un point de réanalyse, la garde refuse tout : arrêt, pas d'assouplissement.

**Épreuves (LX-18)** : refus (chemin relatif, `/`, second `:`, UNC en `.invalid`, `\\?\`, `\\.\`, dossier inexistant hors base, autre lettre sur chemin fictif, dossier absent sous la base, dossier sans fichiers, jonction en racine et en composant, point d'entrée sur la jonction) avec lecture de clé et d'URL remplacée par un compteur ; témoins admis ; base indépendante de `TEMP`/`TMP`. La suite crée elle-même des fichiers `cle_api.txt` à contenu inventé (D-376) et **une** jonction entre deux dossiers de son répertoire de passage, retirée sans récursion avant la destruction ; si le retrait échoue, aucune destruction récursive n'est tentée. Non éprouvés : point de réanalyse posé sur le fichier de clé ou d'URL même, base vide, base elle-même désignée comme racine, lecteur substitué ou réseau réel, noms courts 8.3.

## Entrées

- Liste : `{ go_ref, campagne, version_banc, workflows: { banc, candidat, appels }, borne_basse, marge_s, fenetres: [ { nom, debut, fin } ] }`.
- Envois : `{ campagne, envois: [ { rang, fenetre, id, passe, emis_a, nature } ] }`.
- Dates : `AAAA-MM-JJThh:mm:ss[.f]Z`. Clés exactes, aucune en plus ni en moins.
- Refus ajoutés au contrat : deux fenêtres qui se recouvrent, marges comprises ; fenêtre nommée `toutes` ; trois identifiants de workflow non distincts. `doublon` : rang d'envoi, nom de fenêtre. Un couple (`id`, `passe`) répété est admis (reprise).

## Sortie

Fichier `lecture_<operation>_<16 premiers hex de l'empreinte>.json` dans `-DossierSortie` ; journal `lecteur_s1_journal.jsonl` ; verrou `lecteur_s1.lock`. Écran : code, verdicts, comptes, codes de manque, empreinte.

```
entete    { version_lecteur, operation, agent_declare, mode_test, go_ref, produit_le, bornes, empreintes }
comptes   fenetre : pages, banc_listees, banc_dans_fenetre, banc_hors_fenetre, banc_en_cours, envois_inscrits,
          envois_apparies, envois_apparies_en_nombre, envois_sans_execution, executions_sans_envoi,
          candidat_dans_fenetre, candidat_rattachees, candidat_non_rattachees, candidat_en_cours
verdicts  { complet, troncature, recoupement, manques[], reserves[] }
envois_sans_execution_rangs[]
executions[] { execution, banc, candidat }
  execution { identifiant, role, lisible, statut, mode, debut, fin, erreur_presente, classe_erreur, garde_budget, rang_noeud_erreur, forme }
  banc      { rang, appariement (par_id|par_nombre|par_intervalle|aucun), id, passe, campagne_conforme, version_conforme, code_refus, candidat_appele }
  candidat  { rattachement (reference|temporel|non_rattachee|sans_objet), execution, statut_tour, data_autorisee,
              modele_redaction_appele, nombre_appels_modele, appels_modele[], eos, appels[] }
  appels_modele[] { noeud_rang, jetons_entree_cache_inclus, jetons_sortie, jetons_cache_lu, jetons_cache_ecrit, modele_attendu, modele_forme }
  eos       { capacites_planifiees, complement_accepte, elements[] {capacite, statut, passages_resultats, exercices_resultats}, appels_muet,
              passages_resultats, exercices_resultats, passages_utilises, delta_eos }
  appels[]  { noeud_rang, rattachement, execution, statut, classe_erreur, origine }
```

### Passages et exercices des résultats EOS (E-1)

- Comptes seuls. Passages : `cc2.resultat.passages` ; s'il est absent ou nul, `cc2.explications`. Exercices : `cc2.prescriptions`. Sources confirmées par lecture du candidat (`7E546DCD…FDD9`).
- `cc2` objet et listes absentes ou nulles : 0. `cc2` absent ou nul : `non_etabli`. `cc2` non objet : `null`, `forme_inattendue:cc2`.
- Liste d'un autre type : `null`, `forme_inattendue:passages` ou `:exercices` ; `cc2.resultat` non objet : passages `null`, `forme_inattendue:resultat`. Aucun repli sur `explications` depuis un `passages` mal typé (le candidat, lui, se replie).
- Totaux sur les deux nœuds « Appels », `non_etabli` si un seul élément ne l'est pas ; les deux totaux sont indépendants.

### Bloc `forme` et `modele_forme` (E-5)

- Un bloc par exécution lue. Clés fixes : `data`, `resultData`, `runData`, `dernier_noeud`, `erreur_message`, `erreur_noeud_nom`, `noeud_passages`, `passage_main`, `element_json` (chemins d'enveloppe cités par `hors_sources` du profil) ; `sous_execution`, `sous_execution_id`, `sous_execution_workflow`, `jetons_entree_cache_inclus`, `jetons_sortie`, `jetons_cache_lu`, `jetons_cache_ecrit` (bloc `chemins`).
- États : `present`, `absent`, `type_inattendu`, `non_examine`. Sur plusieurs occurrences, le plus défavorable l'emporte (`type_inattendu`, puis `absent`, puis `present`) : `present` veut dire présent partout où le chemin a été examiné.
- `non_examine` : parent absent ou mal typé ; chemin sans objet pour le rôle ; `erreur_*` d'une exécution sans erreur ; « Appels » au niveau des nœuds (aucun nœud au profil) ; jetons d'un passage en erreur ou sans réponse unique.
- `noeud_passages: absent` : aucun nœud du profil dans les données. Un passage en erreur sans données peut marquer `passage_main` absent sans écart de forme.
- Types et présence seulement : aucun nom ni valeur lus. Le webhook du banc et le déclencheur du candidat ne sont pas examinés. `forme` ne change ni les codes de manque ni le code de sortie.
- `modele_forme` : `exact`, `suffixe_date` (`gpt-6.2-sol-AAAA-MM-JJ`, chiffres, date non validée), `autre` (dont valeur non chaîne), `absent` (aucun nom obtenu, y compris réponse non lue : `modele_attendu` vaut alors `non_mesure`). `modele_attendu` reste strict.

### Statuts de tour (E-3) et cache écrit (E-4)

- `statut_tour` : `ok`, `refus`, `echec`, `appel_invalide`, `aiguillage_seul`. Les deux derniers sont restitués avec le manque `statut_tour_anormal` (code 3). Autre valeur : `null`, `forme_inattendue:statut_tour`.
- Champ de cache écrit absent de tous ses chemins alors que entrée, sortie et cache lu sont établis : `non_mesure` et réserve `cache_ecrit_absent` dans `verdicts.reserves` (ligne `reserves :` à l'écran), sans manque ni effet sur `complet` ou le code. Champ présent mais nul ou mal typé, ou un des trois autres non établi : inchangé, code 3. Le majorant de coût (arbitrages §1.4, 4) revient au lanceur ; le lecteur ne calcule rien.

- Absence : `non_mesure` ou `non_etabli`. Forme inattendue : `null` et un code. Jamais 0 par défaut.
- Les jetons viennent de la réponse brute des deux nœuds de modèle, non de l'adaptateur du candidat (qui met 0 aux champs absents). `jetons_entree_cache_inclus` est `usage.input_tokens` tel quel : le lanceur doit en retirer le cache lu et écrit avant d'appliquer le tarif.
- Les rangs sont ceux des listes `banc.noeuds` et `candidat.noeuds` du profil (à partir de 1).

## Codes de sortie

| Code | Sens |
|---|---|
| 0 | aucun manque ; en `fenetre`, `sans_ecart` ou `egal_en_nombre` |
| 3 | lecture faite, résultat défavorable ou incomplet (tout code de manque) |
| 2 | refus : `racine_test` (mode test), `parametre_*`, `chemin_*`, `empreinte_liste`, `liste_invalide`, `envois_invalides`, `envois_doublon`, `campagne_differente`, `fenetre_inconnue`, `rang_inconnu`, `reference_go`, `verrou_pris`, `module_empreinte`, `profil_invalide`, `cle_non_fictive`, `racine_ou_url`, `transport_simule*`, `simulateur_hors_test` ; en cours de lecture : `workflow_different`, `curseur_non_conforme` |
| 1 | `refus_instance` (401, 403), `redirection`, `statut_inattendu`, `connexion`, `json_invalide`, `json_trop_grand`, `data_format_texte`, `reponse_inattendue`, `cle_ou_url`, `ecriture_impossible`, `journal_non_ecrit`, `fuite_detectee`, `erreur_inattendue` |

Après un code 1 ou 2, aucun fichier de résultat n'est laissé. En mode réel, une redirection peut sortir `connexion` (conduite de `Invoke-WebRequest`, non éprouvée).

## Conduites à connaître

- Recoupement : `non_etabli` prime sur `ecart` (troncature, exécution en cours, lecture ou forme illisible) ; les codes de manque nomment alors aussi les écarts vus.
- Nature d'un envoi : seule `refus_provoque` se voit dans une exécution (relevé `garde_budget_refus`). `constat` et `campagne` ne sont pas distinguables.
- Repli temporel (candidat) : un seul candidat débuté dans l'intervalle du banc, terminé dedans, et un seul intervalle du banc qui le contient ; toute date manquante l'interdit. Une référence présente mais non conforme ou hors liste n'ouvre pas le repli.
- `modele_redaction_appele: non` : exécution candidate rattachée (référence ou temporel), `success` ou `error`, terminée, tous les noms de nœuds exécutés au profil, déclencheur et dernier nœud présents, aucun adaptateur sans son nœud de modèle ; ou candidat non appelé et établi tel.
- `origine: cible_fermee` : exige l'exécution d'« Appels » rattachée et lue, et un motif unique concordant.
- Opération `tour` : recherche par (`id`, `passe`) entre l'envoi et le suivant, puis dans toute la fenêtre si le couple n'a qu'un envoi ; à défaut l'unique exécution de l'intervalle, couple illisible. Recoupement : sans objet.

## Limites : ce que le lecteur n'établit pas avec le profil livré

- **Aucune source autorisée ne montre** l'enveloppe d'une exécution n8n (`data.resultData.runData…`) ni la référence de sous-exécution (`metadata.subExecution`). Ces chemins sont supposés d'après la plateforme [I] ; voir `hors_sources` du profil. Les épreuves valident le lecteur contre cette supposition, pas contre l'instance. Sans la référence : repli temporel pour le candidat, « Appels » jamais rattaché.
- **Motifs (E-2)** : seul `GARDE_BUDGET` est établi ; aucun motif n'a été ajouté. Les classes `cible_fermee`, `refus_appelant`, `refus_fournisseur`, `authentification`, `delai` ne sont jamais produites ; une origine « Appels » vaut `autre`. **Le lecteur ne prouve pas S-4.** Selon les arbitrages (§3, E-2) : F5 ou F6 au constat fait échouer (c) ; une première F5 non établie en campagne arrête. Les épreuves de ces origines emploient des motifs inventés.
- **Candidat** : enregistrement activé à l'import (§1.4), à constater. Le fichier du dépôt reste à `none` ; arbitrages K-1 à K-3 ouverts, non supposés par le code.
- S-3 au constat : les comptes de passages et d'exercices dépendent d'une exécution du candidat conservée et lisible.
- `modele_attendu` : égalité stricte à `gpt-6.2-sol` ; un nom suffixé rendu par l'API donne `false` et `modele_forme: suffixe_date` ; l'admettre n'est pas décidé.
- Listes de statuts et de modes d'exécution supposées [I] ; une valeur hors liste donne `null` et un code.
- Un seul fichier de clé existe (C-4) : le même que pour écrire ; la seule lecture tient au code (GET).
- L'instance peut envoyer en-têtes, webhook et définition (`workflowData`) au processus : reçus en mémoire, jamais lus par le code de restitution. Ce n'est pas une barrière. Transcription ou journalisation PowerShell du poste : hors du lecteur.
- Contrôle de `-Liste`, `-Envois` et `-DossierSortie` textuel : une jonction pointant vers le dépôt ou le dossier restreint n'y est pas détectée. `-RacineTest` relève de la garde ci-dessus et de ses limites.
- L'empreinte du module est celle des octets de l'arbre : une autre copie (fins de ligne) est refusée.

## Empreintes (SHA-256)

| Fichier | Empreinte |
|---|---|
| `lire_executions_s1.ps1` | `130E98040D97F00412C5B6565F54783E34E39A05578259972958BDEC453E8FF6` |
| `lire_executions_s1_commun.ps1` | `568F7A4B462DAB3178E9888F597002BBA540C50BDFA264696DFC4BC5EE1357C2` |
| `profil_s1.json` | `0A569E296A59E87D249DF946FB482E86CB9B5362BAAA580355707AEC80850179` |
| `tests/tests_lecteur.ps1` | `7D55D167C2F845427E3DCA9BE155AB1210F09D609336B34313464F75641D7F62` |
| `tests/simulateur_transport.ps1` | `66A8259937EF33F5367930698845C3CA8E39219D00CFC9773FD86193CEC5EC72` |
| `tests/jeux/formes_x3.json` | `D3F4922BA2FAD123002D3E4AB872EA8C491EC5A7F3BE776A27F10B6FF51A373D` |
| module épinglé `outils/n8n_acces_commun.ps1` | `D86CA5B67DAF7095DBC0C9E5563B3B94ADA556358BEAB2B5E78FA81BE2AD6F78` |
| `outils/n8n_acces.ps1` (lu, non chargé) | `EA5A8B9BD2169CC7C2E39B62C8D760A51E1C47EC357E5D8CB10F16097F5F1714` |

Les deux fichiers d'`outils` avaient la même empreinte avant et après les travaux DEVOS antérieurs à D-OUT-1e. Pour D-OUT-Q3, QUALYS déclare les sept premières lignes du tableau (six fichiers du lecteur et module épinglé) égales à ces valeurs au début et à la fin ; `outils/n8n_acces.ps1` ne figure pas dans son relevé. Le module a été lu en entier par DEVOS : son chargement ne fait que définir des constantes et des fonctions.

## Résultats QUALYS sur les empreintes ci-dessus (D-OUT-Q3)

Cités de `preparation/HYBRIDE/QUAL-D-OUT-1.md`, Q3-2 à Q3-5 : ce sont les résultats de QUALYS, que DEVOS n'a ni rejoués ni vérifiés. Données inventées, clé fictive, transport simulé.

- Suite livrée : **431 vérifications, 0 échec**, code 0.
- Épreuves indépendantes QUALYS : **127 vérifications, 0 échec**, code 0, dont 62/62 sur la garde de racine.
- Mutations : **20 sur 20 détectées** ; aucune ne touche la garde de racine, le choix de la racine, du fichier de clé ou d'URL, ni la garde du transport réel.
- Verdict : **refusé en l'état sur le seul motif LX-11** ; « le code ne présente aucun défaut » ; LX-1 à LX-10 et LX-12 à LX-18 satisfaits sous réserves.
- Réserves et non-exécutés (Q3-5) : LX-1 partiel (aucun inventaire des fichiers créés) ; LX-2 sans trace d'accès disque ni capture réseau, la non-lecture du dossier restreint étant établie par lecture et non mesurée ; LX-8 et LX-10 (formes F0 à F7, empreinte de module différente, `TableApi`) rejoués par la seule suite DEVOS ; non éprouvés : nom court 8.3, point de réanalyse sur le fichier de clé même, base désignée elle-même, mode réel (jamais lancé), §10 du contrat. Le lecteur ne prouve pas S-4 avec le profil livré.

Résultats de la suite livrée, par identifiant (passage QUALYS ; la colonne « Portée » est la description de DEVOS) :

| Id | Résultat | Portée |
|---|---|---|
| LX-1 | 1 | partiel : empreintes des fichiers nommés. L'absence d'autre fichier créé ou modifié n'a pas été inventoriée |
| LX-2 | 8 | simulateur strict ; transport réel remplacé en processus et jamais appelé ; contrôle statique du code. Pas de capture réseau ni de trace d'accès au disque |
| LX-3 | 40 | témoin dans les deux flux, la sortie, le journal et les fichiers de la racine de test (la suite énumère sa seule racine temporaire) |
| LX-4 | 21 | 0, 1, 250, 251, 600 ; 132 envois et constats ; trois troncatures |
| LX-5 | 31 | quatre verdicts, bornes de `marge_s`, rattachements, `tour` |
| LX-6 | 9 | |
| LX-7 | 16 | |
| LX-8 | 56 | F0 à F7 inventés ; origines avec motifs inventés |
| LX-9 | 47 | « hors test sans `go_ref` » éprouvé sur la fonction seule ; mode réel non lancé |
| LX-10 | 5 | |
| LX-11 | hors suite | cette notice : version `E5476994…6751` refusée par QUALYS ; correction à requalifier |
| LX-12 | 64 | passages, exercices, repli, deux nœuds « Appels », `cc2` absent ou mal typé, listes mal typées |
| LX-13 | 20 | cinq statuts, sortie terminale, sixième valeur sans écho |
| LX-14 | 13 | quatre combinaisons, puis chaque champ absent, nul, mal typé, second chemin |
| LX-15 | 52 | chaque clé retirée puis mal typée (candidat) ; `modele_forme` ; témoin rejoué |
| LX-16 | 4 | motifs vides au profil ; origine `autre` |
| LX-18 | 44 | garde de racine de test |

LX-17 n'a pas de compte propre dans la suite.

## Historique DEVOS (empreintes antérieures)

D-OUT-1e : correction de cette notice seule. Aucune suite ni aucun programme du lecteur exécuté ; aucun code modifié.

D-OUT-1d (garde de racine de test) : à la livraison, aucune exécution par DEVOS ; seul contrôle : analyse statique de syntaxe (`Parser.ParseFile`) du lecteur commun et de la suite, 0 erreur.

D-OUT-1b (ne vaut pas pour les empreintes actuelles) : 387 vérifications, 0 échec. Avant modification, la suite D-OUT-1 rejouée donnait 232 sur 232. Après les corrections, un passage s'est arrêté sur une erreur de script : deux montages d'épreuve neufs réutilisaient, par homonymie sans casse de PowerShell, le témoin `$S` et la clé `$CLE` ; variables renommées, aucun attendu modifié.

D-OUT-1 (pour mémoire) : premier passage, 3 échecs sur 231, dus à des montages d'épreuve fautifs ; montages corrigés, attendus inchangés ; un code de manque puis ajouté avec son épreuve.

Non exécutés à ce jour : mode réel, instance, tout point du §10 du contrat. Attendus : requalification QUALYS de cette notice, contrôle SECURITY.

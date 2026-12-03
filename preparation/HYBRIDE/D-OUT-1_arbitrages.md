# D-OUT-1 : arbitrages après livraison du lecteur d'exécutions

- **03/12/2026, v1.** ATHÉNA, mandat ZEUS (D-OUT-1-A). Document seul : aucun code, exécution, appel ni commit. **Aucun GO.** Aucun contrat gelé modifié.
- Sur son objet, le §3 amende `D-OUT-1_contrat.md` v1 (proposé).
- Marques : [V] lu sur pièce ; [D] déclaré ; [I] inconnu ou inféré ; [H] proposition ; [E] estimé.
- A = `C:\NILS\nils-engine\.worktrees\v2-releve`.

## 0. Conclusion

| Point | Conclusion |
|---|---|
| Candidat à « none » | **Bloquant** pour le constat et l'import tels qu'écrits. Résolution recommandée : activer l'enregistrement **à l'import, réglages seuls**, ce que D-113 exige déjà |
| Forme des exécutions | Aucune preuve locale de la forme réelle dans les pièces ouvertes. Risque réductible, non supprimable |
| Corrections du lecteur | Cinq, mandat au §4. Un second blocage probable : cache écrit absent (§3, E-4) |

## 1. Réglage d'enregistrement du candidat S1

### 1.1 Faits

- Candidat (`7E546DCD…FDD9`), `settings` : `saveDataSuccessExecution: none`, `saveDataErrorExecution: none`, `saveManualExecutions: false`, `saveExecutionProgress: false`, `availableInMCP: true`, `callerIds` vide [V].
- **Contradiction avec l'existant.** D-113 (Kris, règle permanente) : sur les workflows NILS ENGINE, en recette, exécutions réussies, échouées et manuelles enregistrées ; Kris n'en redemande pas l'arbitrage [V]. E17 de `outils\n8n_acces_commun.ps1` l'exige (l. 1176-1179) et refuse `availableInMCP: true` (l. 1173) ; `creer` pose ces réglages (l. 1420-1427), `modifier` ne les pose pas [V lecture, non exécuté]. Le fichier tel quel serait donc refusé par `modifier`. Appartenance de l'emplacement au périmètre de l'outil [I].
- Non relevé avant : `SEC-HYB-APPEL` §12 (non bloquant 5) dit ce réglage inconnu.

### 1.2 Comment coût et condition (c) devaient être obtenus

| Donnée | Prévu | Sans exécution du candidat |
|---|---|---|
| jetons, coût (L-7) | « si disponible » dans la réponse ; sinon « lus dans l'exécution » (`HYB-APPEL` §2.2 [I]) ou « usage du fournisseur » (`QUAL-HYB-APPEL` §5) | **partiel** : la réponse du banc porte `sortie.traces.etapes` et `traces.tokens` [V `relever`, nœud « Sortie »]. `cout_usd` vaut toujours `non_mesure`. Un tour en erreur n'a aucune sortie : coût inconnu, arrêt au **premier** échec, sans fonction de reprise (`D-LEC` §1) |
| fiabilité de ces jetons | | l'adaptateur met 0 aux champs absents, et `tokens` additionne les nuls comme 0 [V] : un 0 ne prouve rien |
| (c) 1 à 4 (`QUAL-X3` §7), L-11 | `traces.identite`, `traces.appels`, passages utilisés, delta, statut | **obtenus** par la réponse |
| S-3 (passages et exercices dans les résultats EOS) | lecture d'exécution | **non établi** : ces résultats ne sont pas dans la sortie |
| S-4 (cause sous F5 ou F6) | lecture d'exécution | non établi |
| W-3 (aucune requête au modèle de rédaction) | « lue dans l'exécution » | **non établi** : couple laissé `en_cours`, refus provoqué non conforme, B-12 bloque la campagne |

### 1.3 Voies

| Voie | Empreinte qualifiée | Données exposées | Résultat | Admission |
|---|---|---|---|---|
| **V1. Réglages à l'import : succès et erreurs `all`, manuelles `true`** ; nœuds et connexions intacts | fichier du dépôt inchangé. Objet importé différent par ses réglages (comme déjà pour `callerIds` et `availableInMCP`). Candidat non requalifié [H, à dire par QUALYS] | exécutions du candidat conservées sur l'instance : appel synthétique, historique, budget et tarif, consignes complètes, réponses brutes, et **sortie du nœud « Comptes de test (lecture seule) », exécuté à chaque appel : identifiants de comptes de test de recette** [V requête et connexions]. Pas d'en-têtes webhook (entrée par sous-workflow) [V type de nœud] | coût, W-3, S-3, lecture d'erreur, détection d'un autre appelant (B-14) | D-113 ; information et texte du GO : Kris ; avis : SECURITY ; contrôle d'écart : QUALYS |
| V1 bis. Erreurs seules | idem | moindre | W-3 oui ; S-3 au constat non | contraire à D-113, refusée par E17 : écartée |
| V2. Rien ne change ; coût depuis la réponse | identique | aucune de plus | W-3, S-3, S-4 non établis ; import par l'outil refusé en l'état | exigerait que SECURITY retire ou affaiblisse W-3 et S-3, et que Kris déroge à D-113 et renonce au refus provoqué (arbitrage 11) : non recommandée |
| V3. Usage fournisseur | identique | aucune | agrégat, non rattaché au tour [I] : contrôle de fin seulement, geste de Kris | complément, pas une voie |
| V4. Tables de supervision | identique | accès base en plus | le candidat « n'écrit rien », le coût « se calcule en base » par l'orchestrateur [V commentaire de « Sortie »] ; le banc n'a aucun nœud de base [V gabarit] : aucune ligne attendue. Écriture par « Appels » [I], sans la rédaction | écartée |
| V5. Faire porter les preuves par la sortie du candidat ou le banc | candidat : **change**, contraire à D-338. Banc : change, requalification, et n'apporte pas S-3 | | | écartée |

### 1.4 Recommandation [H] : V1

1. QUALYS fixe **avant le gel** ce que veut dire « candidat à la bonne empreinte » à l'import, sinon l'arrêt « empreinte différente » est indécidable : fichier source `7E546DCD…FDD9` ; fichier d'import dérivé hors dépôt ; `nodes` et `connections` égaux après mise en forme canonique ; écarts de `settings` limités à la liste fermée `saveDataSuccessExecution`, `saveDataErrorExecution`, `saveManualExecutions`, `availableInMCP`, `callerIds`. `saveExecutionProgress`, `executionTimeout`, `executionOrder`, `callerPolicy`, `binaryMode` inchangés. Nom imposé par l'emplacement : à ajouter à la liste s'il diffère [I]. Même contrôle sur la relecture après import ; tout autre écart : arrêt.
2. Conformité du fichier dérivé aux autres contrôles de l'outil : éprouvée hors ligne avant la première écriture (`D-LEC` §4 [I]).
3. Coût : référence tirée du lecteur (réponse brute des nœuds de modèle) ; la réponse du banc sert de recoupement. Écart ou absence : coût inconnu, arrêt. Appel unique `tour` après chaque envoi, avant `inscrire` (à porter dans Q-LAN).
4. Cache écrit absent (E-4) : le lanceur compte tout jeton d'entrée non lu en cache au plus fort des tarifs entrée et cache écrit. Majorant, jamais 0 par défaut. À admettre par QUALYS ; publié comme majorant.
5. `n8n_acces` `execution` reste interdit sur ces exécutions (R-7). Aucune purge dans ce GO. Rétention propre à l'instance [I].
6. Phrase à ajouter à `HYB-GO` B.6, étape 3 : « Le candidat S1 est importé avec ses nœuds et connexions inchangés ; seuls ses réglages d'installation changent : appelants limités au banc, accès MCP coupé, enregistrement des exécutions réussies, échouées et manuelles activé (D-113). Ses exécutions sont conservées, avec consignes, réponses et identifiants de comptes de test ; leur purge n'est pas comprise. »

## 2. Forme réelle des exécutions (limites 1 et 6 de la notice)

### 2.1 Preuves locales

| Pièce | Ce qu'elle montre |
|---|---|
| `n8n_acces_commun.ps1` l. 81, 1457-1470 [V] | `includeData=true` ; objet avec `workflowId` ; `data` peut être un texte. Aucune occurrence de `resultData`, `runData`, `subExecution`, `lastNodeExecuted` |
| `DECISIONS.md` (recherche des mêmes termes) [V] | aucune occurrence |
| D-113, cycle N8N-C6 [D] | tests « sur des données d'exécution réalistes » : données de test, fichiers non nommés, non ouverts |
| candidat, `$('…').first(0, k)` [V] | notion d'indice de passage ; ne montre pas l'enveloppe de l'API |
| nom de modèle rendu par l'API | aucune preuve ; égalité stricte à `gpt-6.2-sol` [I] |

Aucun relevé d'exécution réelle n'a été vu. Ce n'est pas une preuve d'absence dans le dépôt : rien n'a été listé.

### 2.2 Réduction du risque

| N° | Mesure | Qui | Statut |
|---|---|---|---|
| F-1 | diagnostic de forme en liste blanche (E-5) : un écart se corrige en une fois | DEVOS | mandat §4 |
| F-2 | avec V1, les exécutions du constat restent : après correction, on les **relit**, sans tour ni dépense | | découle de V1 |
| F-3 | correction limitée au profil : requalification ciblée (suite, mutations du profil) et contrôle du seul écart, délai convenu d'avance | QUALYS, SECURITY | à accepter |
| F-4 | ZEUS nomme, s'il en existe, les tests N8N-C6 ou un rapport décrivant une exécution réelle sans donnée sensible | ZEUS | facultatif |
| F-5 | avant le GO, Kris répond lui-même oui ou non à la présence des chemins de `profil_s1.json` (`chemins`, nom du modèle exact ou suffixé) sur une exécution existante sans donnée sensible ayant un sous-appel et un appel OpenAI. Aucune valeur copiée, aucun agent. Possibilité de voir ce JSON depuis son poste [I] ; environ 20 min [E] | Kris | **ouvert** |

Calendrier : un écart découvert le 11/12 menace le 14/12 ; réserve le 15/12 seulement. Aucun contournement par `n8n_acces` `execution`.

## 3. Amendements au contrat du lecteur

| Id | Objet | Règle |
|---|---|---|
| E-1 | S-3 | par élément EOS et en total : `passages_resultats` (`cc2.resultat.passages`, à défaut `cc2.explications`) et `exercices_resultats` (`cc2.prescriptions`) [V sources lues par le candidat ; DEVOS confirme]. `cc2` objet lisible et listes absentes ou vides : 0. `cc2` absent : `non_etabli`. Liste d'un autre type : `null`, `forme_inattendue`. Total établi seulement si tous les éléments le sont, sur les deux nœuds « Appels ». Comptes seuls |
| E-2 | S-4 | **aucun motif inventé**. Tant qu'aucune source autorisée ne les établit, l'origine reste `autre` et le lecteur **ne prouve pas S-4** : F5 ou F6 au constat fait échouer (c) ; première F5 en campagne non établie : arrêt (`SEC-HYB-PREP` §2.2). Le moyen de fermeture vise F1 à F4 (`QUAL-X3` §6). Une lecture écrite de Kris dans l'interface vaut-elle preuve S-4 ? SECURITY, **ouvert** |
| E-3 | statuts de tour | liste : `ok`, `refus`, `echec`, `appel_invalide`, `aiguillage_seul` [V candidat]. Les deux derniers sont restitués tels quels, avec le manque `statut_tour_anormal` (code 3). Autre valeur : `forme_inattendue`. Règle de `modele_redaction_appele` inchangée. Pour Q-LAN : `relever` les rend sans erreur [V] ; arrêt par le lanceur proposé [H], QUALYS |
| E-4 | cache écrit | champ absent alors que entrée, sortie et cache lu sont établis : `non_mesure`, réserve `cache_ecrit_absent` dans une liste `reserves`, sans effet sur le code de sortie. Champ présent mal typé : inchangé. Entrée, sortie ou cache lu absents : inchangé (code 3) |
| E-5 | forme et modèle | bloc `forme` : pour chaque chemin du profil désigné par une clé fixe, `present`, `absent`, `type_inattendu` ou `non_examine` ; aucun nom ni valeur lus dans l'exécution ; nœud webhook exclu. Ajout `modele_forme` : `exact`, `suffixe_date` (`gpt-6.2-sol-AAAA-MM-JJ`), `autre`, `absent` ; `modele_attendu` reste strict. Admettre un suffixe : QUALYS au constat, **ouvert** |

## 4. Mandat DEVOS (D-OUT-1b), prêt à transmettre

- **Objet** : appliquer E-1, E-3, E-4, E-5 ; pour E-2, documenter la limite, sans motif nouveau. Local, hors ligne, 0 USD, sans commit hors mandat de ZEUS. Effort 0,25 à 0,4 jour-agent [E].
- **Écrit** : seulement sous `C:\NILS\nils-engine\preparation\HYBRIDE\LECTEUR\`.
- **Lit** : ce document, `D-OUT-1_contrat.md`, le dossier `LECTEUR\` par fichiers nommés dans sa notice, `outils\n8n_acces_commun.ps1` ; sous A, le candidat et le gabarit du banc.
- **Ne change pas** : candidat, banc, `outils\`, politique, réglages. Le candidat reste à « none » dans le dépôt ; la notice remplace la limite par : « enregistrement activé à l'import (§1.4), à constater ».
- **Interdits et arrêts** : ceux de `D-OUT-1_contrat` §12 ; aucun mode réel, aucune clé, aucun cas QUAL-J ni attendu ; premier refus : arrêt.

| Id | Critère vérifiable, données inventées |
|---|---|
| LX-12 | E-1 : 0, 1 et plusieurs passages et exercices ; repli `explications` ; deux nœuds « Appels » ; `cc2` absent, liste mal typée : jamais 0 par défaut |
| LX-13 | E-3 : cinq statuts ; code 3 et manque pour les deux anormaux ; sixième valeur refusée sans écho |
| LX-14 | E-4 : les quatre combinaisons ; code 0 possible avec la seule réserve |
| LX-15 | E-5 : chaque chemin retiré puis mal typé est nommé par sa clé ; témoin LX-3 rejoué, zéro occurrence dans `forme` et `modele_forme` |
| LX-16 | motifs de cible fermée toujours vides ; origine `autre` |
| LX-17 | LX-1 à LX-11 rejoués ; empreintes neuves ; notice à jour |

Ensuite : QUALYS qualifie (mutations ajoutées : exercice non compté ; `cc2` absent rendu 0 ; statut anormal en code 0 ; absence de cache écrit étendue à un autre champ ; valeur lue recopiée dans `forme`), puis SECURITY contrôle et gèle.

**Autres lots à mandater par ZEUS** : QUALYS, règle d'empreinte d'import et contrôle du fichier dérivé (§1.4, 1 et 2), coût (§1.4, 3 et 4) dans Q-LAN, environ 0,25 [E] ; SECURITY, avis sur V1 et l'exposition, S-4 (E-2), F-3.

## 5. Ce qui revient à Kris (tout ouvert)

| N° | Question | Recommandation | Si refus |
|---|---|---|---|
| K-1 | Le réglage d'enregistrement activé à l'import laisse-t-il « la version de comparaison inchangée » (D-338) ? Le principe de conservation relève déjà de D-113 | **Oui** : aucun nœud, consigne, modèle ni connexion ne change ; ajouter la phrase du §1.4, 6 | V2 : refus provoqué et condition (c) impossibles tels qu'écrits, campagne bloquée jusqu'à nouvel avis SECURITY et nouvel arbitrage |
| K-2 | Conserver les exécutions du candidat, dont les identifiants de comptes de test ; aucune purge dans ce GO | **Accepter**, sur avis SECURITY ; purge éventuelle décidée après verdict | idem |
| K-3 | F-5, contrôle de forme par vous avant le GO | **Si faisable en 20 min** ; sinon assumer le risque sur le 11/12 | première forme vue au constat |

Déjà ouverts et inchangés : signature, C-4, arbitrages de `HYB-GO` B.2.

## 6. Couverture et écarts de la mission

- Seul fichier écrit : celui-ci. Aucun refus d'autorisation. Une lecture entière du candidat refusée pour sa taille.
- Recherches de contenu (outil Grep) chacune sur un seul fichier nommé ou cité : candidat, `DECISIONS.md`, `outils\n8n_acces_commun.ps1`. Aucun Glob ni listage. Si la règle de mandat vise aussi cet outil, c'est un écart de ma part.
- Non ouverts : espaces et fichiers interdits par le mandat. Non vérifiés : instance, comportement n8n d'un sous-workflow à « none », scripts du lecteur et leurs épreuves (notice et profil seuls lus).
- Consignes injectées de connecteurs : non suivies.

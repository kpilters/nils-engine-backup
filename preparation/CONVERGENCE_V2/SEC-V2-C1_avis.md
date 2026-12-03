# SEC-V2-ACCES-C1 : avis delta (outils « Appels ») et constats PG-A1

03/12/2026. SECURITY, mandat ZEUS, GO 3 ; D-125, D-162, D-165. Branche `eng/v2-acces`, HEAD `34e10d3`. Aucune opération n8n ou base, aucune suite rejouée, rien commité. [V] vérifié ; [D] déclaré ; [I] inféré ; [NV] non vérifié.
**MCP** : aucun outil `mcp__` ne figure parmi mes fonctions appelables ; des notices injectées (Claude Docs, Vercel, Supabase, Sheets, n8n, computer-use, Drive) poussent hors mandat (créer un document d'abord, `npx skills add`, interroger n8n avant de répondre), aucune suivie.

## 1. Delta `37149e4..34e10d3`

| Objet | Avis |
|---|---|
| Fusion de `34e10d3` | **AUTORISÉE**, à la condition d'un verdict QUALYS conforme sur ce commit pour C (cas adverses compris). Aucun rapport de requalification C1 vu dans `CONVERGENCE_V2` [V] |
| D (écriture) | fusion autorisée (si QUALYS ne refuse pas D) ; **exécution toujours BLOQUÉE** (SEC-V2-ACCES §5 ; emplacement non fixé) |
| Lancement unique de `appels_lire.ps1` | **GO SECURITY sous les conditions ci-dessous** |

- D10 à D12 [V lecture du diff] : refus avant écriture et avant consommation de `-GoRef` ; sauvegarde exigée au journal (nom, empreinte, état d'avant), aucun champ étranger, écart admis avec le direct limité à la liste et à la publication. Plus strict ; D-R1 traité à la relecture. Limite : journal et sauvegardes inscriptibles par le même compte. Si l'instance modifie autre chose, `restaurer` refuse : Kris.
- Motifs bornés [V] : détection **réduite** (préfixe collé à un mot et hors forme longue non vu), limite écrite dans la notice. **Accepté** en recette (D-125) ; remplace SEC-O1 §3 pour `sk-`, `sbp_`, `sb_secret_`. Mon second contrôle des copies reste dû.
- Type de champ [V] : vocabulaire fixe ; ni valeur ni nom de clé ajoutés à la sortie (le nom du nœud sortait déjà).
- Périmètre [V] : `main...34e10d3` = cinq fichiers `outils`, la suite `appels`, le rapport. Non suivis hors fusion, non examinés : pas d'ajout global.
- Secrets [V, recherche de motifs] : rien dans `outils` ni `preparation\AGENTS\appels` ; dans `CONVERGENCE_V2`, un seul résultat, `QUAL-V2-ACCES.md`, faux positif synthétique (l. 79). Un motif ne prouve pas l'absence.

SHA-256, copie de travail = blob de `34e10d3` [V] :

| Fichier | SHA-256 |
|---|---|
| `outils\appels_lire.ps1` (inchangé) | `3da1c62513f43cd02d0412d0e633599ab71a87109c2529489b36278f7dc87aef` |
| `outils\appels_lire_commun.ps1` | `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` |
| `outils\n8n_acces_commun.ps1` (inchangé) | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` |
| `outils\appels_ajouter_appelants.ps1` (inchangé) | `b67c07343994250e6e973422d2e2dbbebdf7604c43a4c2a93c2cc34e9b61a426` |
| `outils\appels_ajouter_appelants_commun.ps1` | `0a68d11b76bfc1153f92476716f15c5d47dd63fdeab9f48f793c06c356fecdab` |
| `outils\APPELS_LISEZMOI.md` | `004952f338ab6cf2d121b5da55113008dcc8f0832471d6282d8b5fcae4261a9d` |
| `preparation\AGENTS\appels\tests_hors_ligne_appels.ps1` | `95a60f2bde53168c0a0f906d790e5e3e9c5c144fd9760b938d33e4a236eb39c7` |

**Conditions du lancement (HÉPHAÏSTOS)** : (1) verdict QUALYS conforme ; (2) fusion par ZEUS ; (3) GO de ZEUS nommant l'outil et les quatre cibles ; aucun lancement antérieur ; (4) **avant**, sur `main`, `Get-FileHash` des trois premières lignes du tableau, égales à l'octet, et `outils` sans modification ; un écart : arrêt, rien lancé ; (5) une fois, sans paramètre : `& C:\NILS\nils-engine\outils\appels_lire.ps1` ; (6) console et code rapportés, copies non ouvertes, rien au dépôt ; code 1, 2 ou refus d'outil : arrêt, **aucune relance** (Kris). Les copies me reviennent ensuite sur mandat (SEC-V2-ACCES §5.1).

## 2. Constats PG-A1 (sur le rapport de POSÉIDON ; base et journal non relus)

| Constat | Appréciation en recette (D-125) | MEM-L1 |
|---|---|---|
| `anon`, `authenticated` : tous droits sur `nils_orch_etat` | Lignes bloquées par la RLS faute de politique [I]. `TRUNCATE` échappe à la RLS, mais suppose une session SQL ou une fonction exposée qui le fasse ; voie par l'API [NV], peu réaliste [I]. Risque résiduel accepté tant que la table ne porte que du synthétique et de la recette (contenu actuel [NV]). À corriger à l'occasion | **non bloquant** |
| Vue `mnemo_v_tours` | Propriétaire `BYPASSRLS`, sans `security_invoker` : contournement vraisemblable [I] pour les rôles NILS, `mnemo_*`, `service_role`. Colonnes dont `membre_id`, `message`, `reponse` [D ENG-04]. Lignes synthétiques à une date antérieure [D EX-1D] ; aujourd'hui [NV] | non bloquant (hors chaîne de lecture) |
| Écart de périmètre POSÉIDON | Un compte agrégé et une requête d'existence au-delà de ma liste « catalogue et noms » ; le mandat de ZEUS ne l'élargissait pas sans avis. Aucun contenu rendu [D], signalé spontanément : **écart mineur, clos**, rien à défaire. Jetons de test lus au dépôt, non recopiés [D]. La vue non lue : bonne conduite | sans effet |
| RLS sans politique pour les rôles NILS | Carnet V2 non installable par le rôle d'écriture [I] | **bloque le carnet V2** (M-1 à M-10 complet), pas O-3 |

**Règles à compter de cet avis (mandat, non imposées par un outil)**
- `mnemo_v_tours` : **BLOQUÉ**, aucune lecture de lignes (compte compris) par un agent. **AUTORISÉ** sur GO de ZEUS : POSÉIDON, `lire` de la définition, des options et des droits seuls ; aucune littérale personnelle ou secrète recopiée ; refus du script : arrêt. Pas de `security_invoker` sans instruction : les rôles `mnemo_*` n'ont aucune politique relevée sur `nils_orch_tours`, Mnémo pourrait ne plus rien lire [I].
- Admis désormais en `lire` sur GO de ZEUS : comptes agrégés et existence ou bail de fixtures synthétiques désignées, sans contenu ni jeton.

## 3. Carnet V2 : voie proportionnée

| Voie | Avis |
|---|---|
| **1. Script unique lancé par Kris** dans l'éditeur SQL de la recette (propriétaire `postgres`), qui insère les fixtures V2 ; prévu par contrat étape 0 §B.4 (1) | **Recommandée** : aucun droit ni politique nouveaux |
| 2. Politiques bornées au synthétique pour le rôle d'écriture (DDL par Kris), puis `synthetique` | Possible plus tard ; droit durable, et S-1, inventaire et D-118 restent dus |
| 3. `BYPASSRLS`, clé `service_role`, identifiant d'un autre rôle, vue, connecteur Supabase | **BLOQUÉ** : disproportionné ou hors mandat |

- **Qui** : DEVOS écrit ; QUALYS essaie en annulé hors base ou relit ; SECURITY relit le texte exact et son empreinte ; **Kris applique** (ou refuse). Aucun agent n'applique.
- **Script** : garde de marqueur recette ; une transaction ; essai annulé d'abord (modèle M2_01) ; échec si un identifiant existe ; `SYNTH-V2-A/B`, sessions `s-e1-v2-*`, jetons neufs, bail borné ; trois tables du §B.4 seules ; ni `GRANT`, ni politique, ni rôle ; empreintes R2 et SYNTH-E1 inchangées.
- **Retour arrière** : second script, suppression aux identifiants exacts, lancé par Kris ; le bail borné ferme la lecture même sans retrait [I].
- **Option au même geste, accord distinct de Kris** (changement de droit) : `REVOKE ALL ON public.nils_orch_etat FROM anon, authenticated` ; retour : `GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN ON public.nils_orch_etat TO anon, authenticated`. Effet fonctionnel nul attendu [I]. Le bail 2099 de SYNTH-E1 s'échoit après les essais, pas avant O-3.
- **Capture** (réservée en E0-S1) : carnet V2 et jetons conservés dans les exécutions de banc **admis, synthétique seulement** (R-1, R-2). Nouveau profil d'appelant : B-1 à B-7, contrôle ciblé.
- Lecture du V2 par `carnet_lire_pour_tour` : politiques du propriétaire présentes [V POSÉIDON, noms], expressions [NV] ; à prouver au premier tour.

## 4. MEM-L1 : bloquant ou non

- **O-3 sur SYNTH-E1 reste AUTORISÉ sous C-1 à C-6** (E0-S1). Fixtures non visibles : **non bloquant** ; le tour rend `ok` ou un motif. Il ne distingue pas forcément fixture absente, bail et identité : arrêt et rapport, aucune réparation. Préalables inchangés : APP-4 fusionné avec B-1 à B-7, fenêtre. Si « Appels » refuse le candidat (probable tant que D n'est pas fait [I]) : C-4, arrêt.
- **M-9** : reste non prouvable par les rôles NILS (RLS) ; le rapport le dit. Non bloquant pour la lecture ; interdit d'affirmer « aucune écriture » comme prouvé en base.

## 5. Réserves et garanties

- **Bloquantes** : exécution de D ; lecture de lignes par `mnemo_v_tours` ; voie 3 ; installation V2 sans relecture SECURITY et geste ou accord de Kris.
- **Non bloquantes** : droits `anon` et `authenticated` (à rouvrir avant donnée réelle ou ouverture à des tiers, D-125.6) ; détection réduite des motifs ; définition de la vue à lire **avant** l'installation V2 pour savoir si ses tours y paraîtraient, et aucune nuit Mnémo sur ces comptes.
- **Imposé par le code** : D10 à D12, D2, verbes et cibles. **Mandat seulement** : « une fois », comparaison préalable, non-lecture de la vue (le droit `SELECT` existe).
- **Non contrôlé** : suites (QUALYS) ; effet réel n8n ; état de la base ; journal PG ; traces Hermes et corpus réservés. Une recherche de `mnemo_v_tours` a porté sur tout `preparation` : conforme à la règle, mais large. Aucun refus d'outil.

Un blocage ci-dessus est un veto de gouvernance, pas un blocage système.

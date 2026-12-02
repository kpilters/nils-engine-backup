# SEC PG-DIAG : avis sur la fusion, le nouveau passage réel et la suite

- **Date** : 02/12/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3, D-117). Revue courte du diff, pas un audit.
- **État** : branche `eng/pg-diag`, HEAD `c737a94` ; `main` = `a9b6a8a`, ancêtre de HEAD ; aucun fichier suivi modifié au contrôle [V].
- **Notation** : [V] vérifié par SECURITY ; [D] déclaré (source) ; [I] inféré ; [NV] non vérifié.
- **MCP** : aucun outil `mcp__` ne m'est proposé. Des notices de serveurs sont présentes (documents Claude, Vercel, Supabase, Google Sheets, n8n, Drive, pilotage du poste) ; certaines poussent hors mandat (créer un document en premier geste, installer par `npx`, appliquer à distance, demander l'accès au poste). Non suivies.

## 0. Verdicts

| Objet | Avis |
|---|---|
| Fusion de PG-DIAG dans `main` | **AUTORISÉE** |
| Nouveau passage réel : quatre vérifications de POSÉIDON | **AUTORISÉ SOUS CONDITIONS** (§2), après fusion et GO de ZEUS |
| Les quatre diagnostics après un refus G4 diagnostiqué | **Oui** (§2, P-3) |
| N14, puis `verifier` de QUALYS | Seulement si les quatre réussissent |
| Tout changement de droit ou de garde | **Non autorisé** par cet avis. Décision de Kris (§3) |

**Réserves bloquantes** : aucune pour la fusion ni pour le passage. **Non bloquantes** : S-1 à S-4 (§1.4). La réponse C-24.3 attendue de Kris (OPS-02 §B.4) n'est ni touchée ni levée ici.

Ces avis sont des décisions de gouvernance, pas des blocages système.

## 1. Fusion

### 1.1 Rien n'est assoupli [V, lecture du diff `a9b6a8a..51bbf61`]

- Dans la garde, seule la boucle des appartenances change (R-5, deux `IF` imbriqués). Le seul résultat modifié concerne un rôle interdit inexistant, qui ne peut pas être une appartenance. R-5 d'OPS-02 est traité.
- Listes, privilèges testés, conditions, code 2 et priorité de G1 à G3 inchangés. `pg_acces.ps1` et `autorises.json` inchangés (empreintes). Aucun droit accordé ni retiré.
- Deux refus s'ajoutent : le verdict après la garde, et le sous-contrôle non évaluable. Le diagnostic ne lève rien ; il pose toujours le compte avant le contenu, et un compte absent refuse.
- Les tests ajoutés n'ôtent aucune ligne : aucun attendu modifié.
- **Limite** : ce SQL n'a été exécuté par aucun PostgreSQL. Les 428/428 sont textuels, psql simulé [D DEVOS, D QUALYS ; non rejoués par moi].

### 1.2 Fuites et secrets

- Sortie et journal : chaque jeton est revalidé contre des listes fermées ; seul le nom de schéma de `CREATE` est libre, au motif strict. La ligne brute `NILS_G4_DIAG` n'est pas recopiée en refus ni en erreur technique [V, code].
- Fait nouveau assumé : des métadonnées du serveur (noms de schémas) entrent dans la sortie et dans le journal.
- Lignes ajoutées de `a9b6a8a` à `c737a94` : aucun motif d'URL de base, d'hôte Supabase, de jeton, de mot de passe, d'IP ou d'adresse. La seule suite de 20 lettres relevée par mon contrôle est une référence fictive des tests [V, recherche par motifs ; ne prouve pas l'absence de tout secret].
- Périmètre : les fichiers du diff relèvent de la mission ; `c737a94` ajoute la qualification et `ETAT.md` [V].

### 1.3 Remarques de QUALYS

| Remarque | Statut | Motif et suite |
|---|---|---|
| 1. Jetons imités par le contenu en `lire`, `executer`, `synthetique` | **Non bloquante, acceptée pour la fusion** | Exige un contenu écrit exprès par l'auteur de l'appel, qui voit déjà sa sortie. Rien ne s'assouplit. Mais le journal peut alors porter de faux sous-contrôles ou des chaînes choisies au motif des schémas. **Règle** : le champ `g4` ne vaut preuve que pour `verifier` et `verifier_ecriture`. **Correction demandée** au prochain cycle PostgreSQL (n'interpréter les jetons que pour `verifier*`, aussi sur le chemin du refus), et en tout cas avant d'ouvrir `synthetique` ou `executer` |
| 2. Référence de projet fragmentée dans un nom de schéma | **Non bloquante, acceptée sans correction** | Il faudrait qu'un tel schéma existe, avec `CREATE` pour le rôle. Une référence de projet n'est pas un secret d'accès à elle seule [I]. Couvert par P-5 |
| 3. Diagnostic exécuté avant G1 à G3 | Sans objet pour la sûreté | Lectures de catalogue et `set_config` local seulement |

### 1.4 Réserves non bloquantes de SECURITY

- **S-1** (DEVOS) : correction de la remarque 1.
- **S-2** : en erreur technique pendant `verifier*`, des sous-contrôles peuvent être restitués alors que G1 à G3 n'ont pas été établis. Contenu borné aux mêmes listes ; accepté.
- **S-3** (ZEUS) : reporter l'empreinte de §1.5 dans la fiche 06 et consigner cet avis dans `DECISIONS.md`.
- **S-4** : la requête manuelle de `PG-REPRISE.md` §5 reste non qualifiée ; elle n'est pas couverte par cet avis.

### 1.5 Empreintes SHA-256 [V, `Get-FileHash` ; copie de travail = blob de HEAD]

**Fiche 06** : un seul fichier de sa table change (ligne 53).

| Fichier | Ancien | Nouveau |
|---|---|---|
| `outils\pg_acces_commun.ps1` (blob `36bcb09cc3c5eecdea83ebc4d57f8df00884367b`) | `e4ee32544d461313a6426f199af13a724628b4adc0ee846b9977f0d8725d180e` | `a15a2e125fd40b5c00ae2b17901cba2d70ec40e013fb5699dd9897cc293fe177` |

Hors table de la fiche 06, modifiés aussi, pour mémoire :

| Fichier | Nouveau SHA-256 |
|---|---|
| `outils\PG_ACCES_LISEZMOI.md` | `81181827fe5d6af687ffb65db23b88701b5291f6f679347bd4d62aa8eccc2469` |
| `preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1` | `b1a784a17f0711dc6e6fb35dafa1b87c2bb2a8524037f520f5f8a650987e5310` |

**Fusion** : avance rapide de `main` vers `c737a94`, plus le pilotage et le présent avis, sans modification d'octet des fichiers contrôlés. Après fusion, vérifier sur `main` le blob `36bcb09c…`. Les fichiers non suivis présents (`.claude\…`, `etudes\ATLAS-E02\`) ne font pas partie de cette fusion et n'ont pas été examinés.

## 2. Nouveau passage réel

Ces conditions remplacent, pour ce seul passage, la règle « échec : arrêt » d'OPS-02 §B.6. Le reste de §B.6 demeure.

- **P-1** : fusion faite ; GO de ZEUS. Depuis `main`, avant le premier appel : `pg_acces.ps1` `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd`, module `a15a2e125fd40b5c00ae2b17901cba2d70ec40e013fb5699dd9897cc293fe177`, `autorises.json` `c6dfcdec4b17ef90eae468f52b9ea1ad93c0e0df5763efb92d44c88f68fe6719`. Un écart : arrêt.
- **P-2** : POSÉIDON seul, quatre appels au plus, un par couple, dans cet ordre : `verifier` EOS, `verifier` FANZONE, `verifier_ecriture` EOS, `verifier_ecriture` FANZONE. Aucune relance.
- **P-3** : **continuer après un refus G4 est autorisé** si la sortie porte au moins une ligne `G4 sous-controle` et aucune entrée `ILLISIBLE`. `NONEVALUABLE` ou `TRONQUE` n'arrêtent pas la série. J'adopte la recommandation de ZEUS, avec une précision : `verifier` ouvre une transaction `READ ONLY` ; `verifier_ecriture` ouvre une transaction en écriture avec le rôle d'écriture, dont le contenu n'est qu'un `SELECT`, terminée par `ROLLBACK` [V, code]. Les deux sont annulées, mais le second n'est pas « en lecture » au sens de la base.
- **P-4** : **arrêt immédiat de toute la série** sur : refus G1, G2 ou G3 ; autre code de refus que G4 (dont `ENVELOPPE`) ; erreur technique (code 1, délai compris) ; `G4 detail : aucun diagnostic recu` ; entrée `ILLISIBLE` ; journal non écrit ; sortie affichant un hôte, une référence ou un mot de passe (le signaler sans le recopier).
- **P-5** : le rapport recopie les lignes `G4 sous-controle` telles quelles, avec le code de sortie, sans hôte ni référence. Un nom de schéma qui désigne une personne, un client ou une référence est remplacé par un numéro dans le dépôt. POSÉIDON indique en une ligne si un outil `mcp__` lui est proposé (proposé = arrêt).
- **P-6** : N14 puis `verifier` de QUALYS (lecture, deux cibles) **seulement si les quatre réussissent**. Sinon : aucun `lire`, `executer`, `synthetique`, aucun geste sur les droits.

| Nature | Contenu |
|---|---|
| Imposé par le script (tant que le code n'est pas modifié) | liste fermée des opérations et cibles, QUALYS limité à `verifier` et `lire`, garde et verdict avant le contenu, `ROLLBACK` des vérifications |
| Règle de mandat | ordre, nombre d'appels, arrêts P-4, conditions sur N14 et QUALYS, choix de `-Agent` |
| Risque résiduel | même compte Windows ; appel direct à `psql` non journalisé ; première exécution réelle du bloc de diagnostic |
| Non vérifiable ici | compilation et exécution par PostgreSQL |

## 3. Suite si la cause attendue est confirmée

Rien de ce paragraphe n'est autorisé à l'exécution.

### 3.1 Ce qui n'est pas acquis

- La cause n'est pas prouvée. `pg_cron` est déclaré absent d'EOS Recette [D `ECARTS_RECETTE_PRODUCTION_v1.md`, EC-12] : sur EOS, `net.http_post` serait le candidat [I]. FanZone Recette : [NV].
- `EXECUTE` via `PUBLIC` ne rend pas la fonction appelable sans `USAGE` sur le schéma [I]. Le SQL des rôles n'accorde pas d'`USAGE` sur `net` ni `cron` [V, lecture] ; un `USAGE` hérité de `PUBLIC` reste possible [NV]. La garde refuse dans les deux cas.
- Les objets de `net` et `cron` appartiennent sans doute à des rôles gérés par Supabase : un `REVOKE` depuis l'éditeur SQL peut rester **sans effet**, avec un simple avertissement, ou être rétabli par la plateforme [I/NV].

### 3.2 Préalable : capture en lecture, avant toute décision

Sur chaque recette concernée, par Kris dans l'éditeur SQL (`lire` n'est pas ouvert tant que `verifier` échoue) ; requête préparée par DEVOS et relue, aucune écriture :

1. chaque surcharge (`oid::regprocedure`), propriétaire, `proacl`, `prosecdef` ;
2. `nspacl` des schémas `net` et `cron`, et `USAGE` effectif des deux rôles `nils_*` ;
3. rôles qui ne tiennent leur `EXECUTE` que de `PUBLIC`, et usages connus (webhooks de base, déclencheurs, fonctions, tâches planifiées) ;
4. droit effectif du rôle de l'éditeur à retirer ce privilège (propriétaire ou option d'octroi).

Une recherche d'usages ne garantit pas de tout trouver.

### 3.3 Options

| Option | Contenu | Risque | Retour arrière | Avis |
|---|---|---|---|---|
| **A. Retirer à `PUBLIC`** | Recette seule : `GRANT` nommés aux rôles qui en ont besoin, puis `REVOKE EXECUTE … FROM PUBLIC`, surcharge par surcharge, puis un `verifier` | Un appelant oublié échoue ; sans effet possible ; droit rétabli par une mise à jour (le `verifier` suivant le refuserait) ; modifie un objet géré par la plateforme | `GRANT … TO PUBLIC` selon la capture, puis retrait des seuls droits ajoutés | **Recommandée**, si la capture montre que le retrait est possible et les usages couverts. Elle réduit un droit |
| **B. Préciser la garde** | G4 refuse `EXECUTE` seulement si la fonction est aussi atteignable (`USAGE` sur le schéma) | **C'est un assouplissement** : un droit latent est toléré ; un `USAGE` accordé plus tard n'est vu qu'au contrôle suivant ; une fonction ou un déclencheur à droits élevés qui appelle `net.http_post` n'est pas couvert (ne l'est pas non plus aujourd'hui) ; l'inaccessibilité sans `USAGE` repose sur une inférence à prouver ; un rôle atteignable par `SET ROLE` et ayant l'`USAGE` doit être traité | revenir au module précédent | **Repli seulement**, si A est impossible ou casse un usage, et si la capture montre aucun `USAGE`. Contrat d'ATHÉNA, DEVOS, QUALYS, SECURITY, preuve réelle |
| **C. Ne rien changer** | PostgreSQL par `pg_acces` reste fermé | Pas de risque nouveau ; N14 et le relevé FanZone attendent | sans objet | Toujours acceptable |

**Non proposés** : retirer la fonction de la liste interdite ; ajouter un schéma à `creation` pour faire taire G4 ; supprimer l'extension ; contourner un `REVOKE` sans effet par un rôle plus fort ou une manipulation de catalogue. Rien de tout cela en production.

**Autres causes**, si elles apparaissent : `CREATE` sur `public` via `PUBLIC` : `REVOKE` après capture, décision de Kris. `RELATION` ou `CONFIG` via `PUBLIC` : à instruire d'abord, anomalie plus sérieuse (lien possible avec S-1 suspendu). `ATTRIBUT` ou `APPARTENANCE` : contraires au SQL des rôles, origine à expliquer avant tout geste. `NONEVALUABLE`, `ILLISIBLE`, code 1 : DEVOS, aucun droit à toucher.

### 3.4 Ce qui revient à Kris

Tout `GRANT`, `REVOKE` ou `ALTER ROLE` (exécuté par lui), tout assouplissement de la garde (option B), et le choix d'attendre. Question à lui poser **après** le diagnostic, en remplaçant les crochets ; ne pas la poser si la cause diffère :

> 1. En recette [cibles], PostgreSQL est refusé parce que les rôles NILS héritent d'un droit ouvert à tous (`PUBLIC`) d'exécuter [fonctions] (appel réseau ou tâche planifiée). Aucune production touchée.
> 2. A (recommandé) : tu retires ce droit à `PUBLIC` en recette et le redonnes nommément à ceux qui s'en servent. Risque : un webhook ou une tâche de recette oublié cesse de marcher ; retour par une ligne `GRANT`. Peut rester sans effet sur Supabase.
> 3. B : on tolère ce droit quand le schéma reste inaccessible aux rôles NILS. Risque : la garde devient moins stricte ; un cycle de développement.
> 4. C : on ne change rien ; ces accès PostgreSQL attendent.
> 5. D'abord, acceptes-tu de lancer une requête de lecture seule qui photographie les droits ? Puis : A, B ou C ? Si A est sans effet, nous revenons vers toi avant toute autre chose.

## 4. Fait et non fait

- **Fait** : lecture des trois rapports, d'OPS-02, de la table de la fiche 06 ; diff du code, de la notice et des tests ; lecture d'extraits du module, de `ROLES_EOS_RECETTE.sql` et de `DECISIONS.md` (D-117) ; empreintes, ascendance et état Git ; recherche de motifs de secrets.
- **Non fait** : aucune connexion à une base ni à un service distant ; rien d'appliqué ; tests non rejoués ; `ROLES_FANZONE_RECETTE.sql` non relu ; journaux PostgreSQL et transcriptions non examinés (rien ici n'atteste les accès depuis PG-REPRISE) ; dossier restreint, réserve, G: et Hermes non ouverts ; aucun refus d'outil ; rien commité.

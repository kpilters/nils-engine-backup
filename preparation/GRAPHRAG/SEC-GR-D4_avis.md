# SEC-GR-D4 : avis W-9, outil d'écriture des deux `jsCode` de `C8GrPyxjt2ZQcyGs` (GO GR-A, D-277, D-279, D-287)

03/12/2026. SECURITY, mandat ZEUS, doctrine MAINT-01. Revue statique locale : aucun appel n8n, script d'entrée non lancé, aucune clé lue, aucun commit. [V] vérifié ici ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## 1. Avis

| Objet | Avis |
|---|---|
| Fusion locale de `eng/c8-ecriture` (commit `02f5c6e`) dans `main`, sans envoi distant | **AUTORISÉE** (C-F) |
| `simuler` par HÉPHAÏSTOS, après fusion | **AUTORISÉ** (C-S) jusqu'au 10/12/2026 inclus |
| Premier lancement `ecrire` | **AUTORISÉ** (C-E), `-GoRef GO_C8N_GRA_ECR1`, jusqu'au 10/12/2026 inclus |
| Second lancement `ecrire` | **BLOQUÉ** jusqu'à correction de la cause et nouvel avis (W-10) |
| Retour par `restaurer` | **AUTORISÉ** aux conditions C-R, un seul lancement |
| Publication, activation, exécution, toute autre écriture | hors de cet avis |

Le blocage de `SEC-GR-S2` (lancement sans outil validé) est levé dans ces seules limites. **Réserve bloquante sur l'outil : aucune.**

## 2. Artefact [V]

Arbre `c8-ecriture` propre, tête `02f5c6e` ; entre `5b0797b` et la tête, seul `QUAL-GR-D4.md` change. `main...eng/c8-ecriture` : six fichiers ajoutés, aucun modifié. `.gitattributes` : `* -text` (pas de conversion de fins de ligne).

| Fichier | SHA-256 |
|---|---|
| `outils\c8_noeuds.ps1` | `453421104e8780eafa2cf4406297c184f392d7b93acd7d433623cacc60bd8f48` |
| `outils\c8_noeuds_commun.ps1` | `6e28182845abfedee5a2f75c6d85586bcb160bf7e03d6cb70969043dbfcac3c4` |
| `outils\appels_lire_commun.ps1` (égal sur `main`) | `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` |
| `outils\n8n_acces_commun.ps1` (égal sur `main`) | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` |
| `C8\noeuds\lire_appel_cc1.js` (arbre et `main`) | `275ad9e281fc133163681bb82bd119878a8761ad726b1ff6c64ed9b69d5a6676` |
| `C8\noeuds\sortie_cc2.js` (arbre et `main`) | `6444a4b24934364477a70a3b4feb1fc01937896b5597c2d4e15e7d2048f75314` |
| `outils\C8_NOEUDS_LISEZMOI.md` | `f298da7767040299cf4b3f1b8f18c9b51d794378e8b134541a1fe20628c44f18` |
| `tests_hors_ligne_c8_noeuds.ps1` | `8ff6366fdf6469bf02ecf32d7aa3e11e37692cb7fc9bdb1bc4be7013d4dccb06` |
| `GR-D4_rapport.md` | `66ee736f6be7e1ae727d5311fcf773a4405dd6ae0ab5916c9e0ec9a4bf41acca` |
| `QUAL-GR-D4.md` | `2eb8ec9d98195cdba8fb559e339dfc2be2936d7a51b339fbba185236f5fd00a6` |

Secrets : fichiers neufs lus ou recherchés par motifs ; seules des valeurs fictives dans le test (adresse, clé). Un motif ne prouve pas l'absence de tout secret. Périmètre : conforme à GR-D4.

## 3. Conditions W-1 à W-10

| W | Constat | État |
|---|---|---|
| 1 | Cible constante, chemin du `PUT` construit sur elle, aucun paramètre de cible, d'URL ou de clé ; modules communs inchangés [V] | remplie |
| 2 | Voir lecture ci-dessous | remplie |
| 3 | `-EtatAttendu`, non publié, non archivé, sans `activeVersion`, `pinData` ni `staticData` ; codes « avant » exacts ; « après » en constantes, fichiers vérifiés à l'octet et valeur envoyée recontrôlée [V] | remplie |
| 4 | Un `GET`, un `PUT`, relecture ; aucun autre verbe ; réglage modifié ou activation : code 4 [V] | remplie |
| 5 | Sauvegarde avant `PUT`, hors dépôt, `CreateNew`, dans `C:\NILS\apports\APPELS\sauvegardes\` (désigné par ZEUS [D]) ; échec : pas de `PUT`. Neuf champs, sans `tags` : tout ce que le `PUT` porte y est [V] | remplie |
| 6 | Relecture comparée ; codes 4 ou 1 ; aucun nouvel essai [V] | remplie |
| 7 | `restaurer` exige les deux codes « après », le reste égal à la sauvegarde, cible inactive ; n'active jamais [V] | remplie |
| 8 | `-GoRef` à usage unique consommée avant le `PUT` ; sorties : états, empreintes, codes fixes ; accès par les modules existants [V] | remplie |
| 9 | Tests, mutations, QUALYS ACCEPTÉ sans réserve bloquante [D `QUAL-GR-D4`, non rejoué] ; présent avis ; fusion et HÉPHAÏSTOS à venir | remplie par le présent avis, sous C-F à C-E |
| 10 | Règle de mandat, non imposée par le code | à tenir (C-E) |

**Lecture de W-2.** « Identifiant » désigne l'identifiant de nœud ; l'outil l'exige à la casse près, porté par le seul nœud de ce nom. « Tout le reste recopié » vise les champs portés par le `PUT` (`name`, `nodes`, `connections`, `settings`), repris de la lecture en direct ; seules les deux valeurs `jsCode` changent. Les réglages déjà ouverts (connecteur, conservation des succès) sont renvoyés tels quels : ce n'est pas une ouverture. Les champs non envoyés sont laissés à l'instance : `tags` et l'archivage sont relus ; la préservation des autres (description par exemple) est [NV], à voir à P-4.

## 4. Conditions exactes

**C-F, fusion.** Fusion de `02f5c6e` seulement, sans les modifications non commitées d'autres missions. Après fusion, sur `main`, les six premières empreintes du §2 sont recalculées et égales ; écart : arrêt.

**C-S, simulation.** HÉPHAÏSTOS seul, copie principale sur `main` :
`& 'C:\NILS\nils-engine\outils\c8_noeuds.ps1'`
Poursuite vers `ecrire` seulement si tout est vrai : code 0 ; quatre lignes `outil … sha256=` égales au §2 ; ligne `avant :` avec `publie=non brouillon_differe=sans_objet callerPolicy=workflowsFromSameOwner callerIds=absent etat=6f677736bf76cb5a24a4b33713ffd864364d9b538e6041446a925ff9dc60f146` ; `CC-1 code_en_ligne=avant sha256=dfd8259d85b87d72f7b66bf64e383fb27b08a0254809cc61b0964d4141e48448` ; `CC-2 code_en_ligne=avant sha256=048ee8c494dbbcc69b09e5c19e87b4a0f281b1056da6f147d6e8db2696c257be` ; `conditions_non_remplies=aucune`.

**C-E, écriture.** Dans la même mission, juste après une simulation conforme :
`& 'C:\NILS\nils-engine\outils\c8_noeuds.ps1' -Mode ecrire -GoRef GO_C8N_GRA_ECR1 -EtatAttendu 6f677736bf76cb5a24a4b33713ffd864364d9b538e6041446a925ff9dc60f146`
- `-EtatAttendu` est l'état de la lecture revue (`GR-LIRE-C8`) **et** doit être celui rendu par la simulation. S'ils diffèrent : pas d'écriture, nouvel avis. Ne jamais recopier un état différent dans la commande.
- Tout lancement `-Mode ecrire` compte dans les deux de W-10, quel que soit son code.
- Aucun autre travail ni campagne sur `C8…` ou ses appelants pendant la séquence ; pas de modification dans l'éditeur n8n.
- Succès : code 0, `ECRITURE CONFIRMEE`, deux codes `livre`, `publie=non`. Conserver au rapport la sortie, le nom et l'empreinte de la sauvegarde.
- HÉPHAÏSTOS ne charge pas le module commun pour appeler les fonctions, n'utilise aucun autre outil d'accès pour cette écriture.

**Codes non nuls : arrêt, rapport à ZEUS.**
- **2** : refus avant écriture. Rien d'autre.
- **1** : aucun changement constaté. Si un `PUT` figure dans la sortie, ZEUS peut mandater une simulation d'observation (une application tardive après coupure n'est pas exclue [I]).
- **4**, ou lancement interrompu sans code après le début d'`ecrire` : aucune écriture ; une simulation d'observation sous mandat de ZEUS (elle refusera en C6 après avoir affiché l'état). Cible active ou publiée : Kris immédiatement, l'outil ne dépublie pas.
- **5** : accepté comme code d'arrêt. L'écriture ou le retour est fait et relu, seule la ligne finale du journal manque. Compte dans W-10 (preuve : ligne `avant_ecriture` et marqueur de référence). Ne rien relancer, ne pas retoucher le journal, conserver la sortie. La suite (`lire`, P-4) demande une simulation d'observation montrant deux codes `livre` et `publie=non`, la cause du journal levée, et une décision consignée de ZEUS.

**C-R, retour.** Seulement sur décision consignée de ZEUS, après une simulation d'observation montrant les deux codes `livre` et `publie=non` :
`& '…\c8_noeuds.ps1' -Mode restaurer -GoRef GO_C8N_GRA_RET1 -EtatAttendu <etat de cette observation> -Sauvegarde <nom affiché par ecrire> -EmpreinteSauvegarde <sha256 affiché par ecrire>`
Ici l'état est désigné par règle, faute d'être connaissable avant. Permis après le 10/12, non compté dans W-10. Code non nul : arrêt.

## 5. Code altéré par l'instance : procédure manuelle, W-7 non amendé

Je ne rouvre pas l'outil à un code en ligne quelconque : il écraserait aussi le travail d'un tiers (D-1). La cible reste non publiée ; rien ne presse. Par défaut : **la laisser en l'état**, sans publication ni exécution.

Reprise seulement sur décision écrite de Kris, et **de sa main** dans l'éditeur n8n :
1. Préalables : code 4, simulation d'observation montrant `publie=non` et au moins un code `autre` ; sauvegarde présente à l'empreinte affichée.
2. Préparation (DEVOS, locale, sans réseau) : extraire de la sauvegarde les deux `jsCode` vers deux fichiers UTF-8 sans BOM sous `C:\NILS\apports\APPELS\reprise\`, empreintes égales à `dfd8…8448` et `048e…57be`, sans affichage ni commit.
3. Kris remplace le seul champ de code des deux nœuds (jamais d'état mixte), enregistre. Ni publication, ni activation, ni exécution même d'une étape, ni autre retouche.
4. Contrôle (HÉPHAÏSTOS) : `simuler` doit rendre le code 0, deux codes `avant`, `conditions_non_remplies=aucune` (l'état aura changé : attendu). **Alors seulement**, `restaurer` avec `GO_C8N_GRA_RET1` si inutilisée, cet état et la sauvegarde : attendu `RIEN A RESTAURER`, code 0, ce qui prouve que nom, nœuds, liaisons et réglages égalent la sauvegarde sans rien écrire. Ne pas lancer ce contrôle si un code n'est pas `avant`.
5. Une seule tentative. Tout écart (dont C10) : arrêt, cible non publiée, Kris.

Interdits : tout agent écrivant sur `C8…` hors de `c8_noeuds.ps1` (script de circonstance, `n8n_acces`, `appels_publier`, connecteur, pilotage du poste).

## 6. Réserves non bloquantes

1. `PUT` réel jamais éprouvé : acceptation des réglages et des credentials recopiés, conservation à l'octet des codes, champs ajoutés [NV].
2. Une modification tierce entre lecture et `PUT` serait écrasée : fenêtre courte, règle de mandat.
3. Journal, marqueurs et sauvegardes appartiennent au même compte Windows : modifiables.
4. Les réglages d'avant publication restent après écriture ; ordre de `SEC-GR-S2` §5 maintenu (`lire`, P-4 sur la définition écrite, P-6, publication). Les réserves de `SEC-GR-S2` §3 et §6 demeurent.

## 7. Garanties, session, écarts

- **Imposé par le code** : cible, verbes, empreintes, préalables, relecture, usage unique de `-GoRef`. **Mandat seulement** : acteur, GO, échéance, nombre de lancements, ordre, absence de concurrence, procédure du §5. **Non contrôlé** : état actuel de n8n, droits de la clé, traces d'accès à Hermes ou aux corpus réservés (non examinées). Aucun refus d'outil rencontré.
- **Session** : aucun outil `mcp__` parmi mes fonctions ; notices injectées `claude-artifacts` (pousse à publier sans demande) et `computer-use` (pilotage du poste), hors mandat, non suivies.
- **Écarts de SECURITY** (non bloquants) : deux recherches de noms récursives depuis une racine (`QUAL-GR-D4.md` dans l'arbre ; `.gitattributes` dans le dépôt, qui a listé aussi ceux des arbres) ; hors inventaire : recherches dans `DECISIONS.md` et deux extraits lus, recherche dans `preparation\GRAPHRAG`, lecture de `GR-LIRE-C8_rapport.md` et de `.gitattributes`, recherche de noms de marqueurs `GO_C8N_*` sous `C:\NILS\journaux\appels\go` (aucun trouvé, ce qui n'établit rien de plus). `n8n_acces_commun.ps1` lu en partie (lignes 1 à 667, verrou), inchangé par rapport à `main`.
- **Exécution** : `Get-FileHash`, un fichier par appel ; `git status`, `log`, deux `diff --name-status` ; pas de `git config`. Aucun accès à G:, Hermes, `etudes\ATLAS-E02`, dossier restreint, corpus réservés, `_qualys`, `.claude`.

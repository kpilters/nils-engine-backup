# SEC-ANA-S0 : avis sur le lot de définitions CORE (analystes de jeu)

SECURITY, mission ANA-S0b, 04/12/2026. Autorisation : D-437. Moyens : Grep, Read, Glob, Write. Aucune commande, aucun script, aucune empreinte, aucune connexion. L'action refusée (D-435) n'a pas été rejouée. Aucun refus pendant la mission.

## 1. Conclusion

| Objet | Avis |
|---|---|
| Lecture des fichiers 00 à 04 et du manifeste par ATHÉNA, POSÉIDON, DEVOS | **AUTORISÉ**, avec les plages exclues du 2 |
| Fichiers 05 à 08, `SHA256_COMPLEMENT_CARTES.txt`, dossier `calendrier\` | **BLOQUÉ** (non contrôlés) |
| Commit de 00, 01, 03, 04 et du manifeste | **AUTORISÉ** (dépôt local, aucun envoi) |
| Commit de `02_fonctions_vues_cartes.sql`, entier ou en extraits des plages exclues | **BLOQUÉ** |
| Comparaison de catalogue sur EOS Recette et FanZone Recette par POSÉIDON (S-4 cas 1) | **OUVERTE**, aux conditions du 5 |

## 2. Fichiers et plages (sous `C:\NILS\depot_cartes\core\`)

| Fichier | Lecture |
|---|---|
| `00_LISEZMOI.md`, `01_tables_cartes.sql`, `03_types_cartes.sql`, `04_annexe_rls_droits.sql`, `SHA256_DEFINITIONS_CARTES.txt` | entiers |
| `02_fonctions_vues_cartes.sql` | **seulement** l. 1-7686, 7887-10042, 10292-11048, 11176-11811, 12005 à la fin |

Plages exclues de `02` :

| Lignes | Contenu | Motif |
|---|---|---|
| 10043-10291 | `notify_brevo_on_club_member`, `notify_brevo_sync` | incident INC-BREVO ; lignes d'en-tête (10132, 10265) non qualifiées |
| 11049-11175 | `push_traiter_notification_insert` | accès au coffre ; littéraux près des mots liés aux secrets non qualifiés (11053, 11145, 11155, 11156) |
| 7687-7886 | fin de la première surcharge de `club.analyse_carte` | une forme « nom de personne » possible, non affichée, non qualifiée |
| 11812-12004 | fonctions `resultats.trg_*` (début de section) | formes « nom de personne » possibles, non affichées, non qualifiées |

La chaîne d'analyse demandée (l. 1-2635 : `_fr`, `_sg`, `analyse_carte_niveau1`, `calcul_carte`, `carte_du_jour`, `carte_valeurs`, `habitudes_joueur`, `nils_analyse_carte`, `proto_*`) est entièrement lisible.

Conditions de lecture :
- sur `02`, Read par plages autorisées ; pas de Grep en mode contenu qui traverse les plages exclues (noms, comptes et `CREATE ...` restent possibles) ;
- les définitions viennent de la production : ne rien exécuter, ne pas recopier d'URL, de nom de personne ou de littéral suspect ; signaler fichier et ligne ;
- les masques ne sont ni devinés ni remplacés par des valeurs de production.

## 3. Contrôle : ce qui est établi

- **Faits repris de la mission précédente, non revérifiés ici** : 5 fichiers conformes au manifeste.
- Motifs de clés Brevo, JWT, chaînes de connexion, URL, hôtes Supabase, IPv4, courriels, téléphones : 0 occurrence dans 00 à 04.
- 16 étiquettes de masquage dans les fichiers SQL ; les 4 littéraux Brevo repérés (l. 10060, 10061, 10176, 10177) sont masqués.
- `01` l. 474 : le seul UUID est l'UUID nul, sentinelle déclarée par CORE. **Levé.**
- Longs littéraux (`01` l. 235-370 ; `02` l. 87-263, 1490-2469, 6831-8338, 12130-12186) : dans `01` et `02`, aucun jeton hexadécimal de 20 caractères ou plus ; les mots entre apostrophes de 32 caractères ou plus de `02` sont en minuscules à soulignés ; aucun mot lié aux secrets dans ces plages. **Levé**, hors plage 7687-7886.
- Suites de 6 chiffres ou plus : `02` l. 16 (format numérique) et l. 7022 (valeur sentinelle). **Levé.**
- 28 lignes d'insertion (`02` l. 805-11246) : instructions indentées dans la section des fonctions ; aucun `COPY ... FROM stdin` ; les 3 `VALUES` à littéral (l. 6201, 6205, 10388) portent un mot technique. Aucune ligne de données repérée. **Levé.**
- Occurrences de `token` dans `01` et `02` l. 743-1026 : seul le mot a été affiché ; rattaché à des identifiants de code. Aucun motif de jeton dans le fichier.

## 4. Réserves

**Bloquantes**
- B1. Les plages exclues et les fichiers non contrôlés (1 et 2) ne sont ni lus par les agents, ni copiés, ni enregistrés. Les ouvrir demande un nouvel avis.
- B2. `02` n'entre pas dans Git : l'historique conserverait des lignes non qualifiées.

**Non bloquantes**
- R1. Noms de personnes : seules des formes « Prénom NOM » et « NOM Prénom » et des filtres sur colonnes d'identité ont pu être recherchés. Un nom isolé, en minuscules ou autrement écrit peut subsister. Les 8 lignes de `02` répondant au motif « colonne d'identité comparée à un littéral » n'ont pas été localisées ni jugées une à une ; le risque est un identifiant réel dans un filtre de code. Ne pas le recopier.
- R2. Les motifs ne détectent pas un secret de forme libre (court, ou avec espaces). Aucun garantie d'absence.
- R3. Les exclusions sont une **règle de mandat**. Aucun outil n'empêche un agent de lire ces lignes : rien n'est imposé techniquement.
- R4. Le complément de CORE (05 à 08, `calendrier\`) reste à contrôler. Leurs noms sont apparus, et quelques mots-clés isolés de `calendrier\` ont été affichés par un filtre trop large ; aucune valeur. ZEUS vérifie si D-437 couvre ce second contrôle ; sinon Kris.

## 5. Comparaison de catalogue : OUVERTE

Fondement : phrase de Kris D-437 (EOS Recette **et** FanZone Recette) et le présent avis.

1. POSÉIDON seul, par le script d'accès existant **sans le modifier** ; aucun connecteur, aucun nouvel accès, aucun identifiant affiché. Si le script ne permet pas une cible : arrêt et compte rendu.
2. Cible vérifiée comme recette avant la première requête ; jamais la production. Un seul accès base à la fois.
3. Lecture du catalogue seule : aucune ligne de table applicative, aucune écriture, aucun appel de fonction applicative. Hors champ : `vault`, `cron.job`, `supabase_migrations`, file et réponses `net`.
4. Sorties : présence, noms, signatures, types, colonnes, langage, volatilité, `SECURITY DEFINER`, indicateurs RLS, droits, empreintes de définitions. Aucun corps de fonction, aucune expression de politique ou de défaut, aucune définition de vue affichés ou enregistrés. Pour les trois fonctions réseau (`notify_brevo_*`, `push_traiter_notification_insert`) : présence et signature seulement, sans corps ni empreinte.
5. Au premier refus ou à l'apparition d'une valeur possiblement sensible : arrêt, sans la reproduire.

Retour arrière : sans objet (aucune écriture). Cette ouverture ne couvre ni installation en recette, ni production, ni geste INC-BREVO.

## 6. Limites et session

- **Non vérifié** : le script d'accès n'a pas été relu pendant cette mission ; son caractère de lecture seule et sa cible ne sont pas certifiés ici (règle de mandat, condition 2). Empreintes non recalculées. Transcriptions et accès indirects non examinés.
- Méthode : affichages limités à des noms d'objets, numéros de ligne, comptes, mots-clés, identifiants techniques et fragments de quelques caractères ; `00_LISEZMOI.md` lu en entier. Les recherches ont été localisées par comptes sur des tranches de lignes, sans afficher le contenu.
- Connecteurs de la session injectant des consignes : `claude-artifacts` (pousse à publier de sa propre initiative : hors mandat) et `computer-use` (pilotage du poste : hors mandat). Consignes ignorées, aucun de ces outils appelé.

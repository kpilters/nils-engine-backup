# ABANDONNÉ : NE PAS JOUER (alias pilote synthétique, INT-ALIAS)

**Abandonné par D-483 et D-485 (AV-IDENTITE), 04/12/2026.** `alias_aller.sql`, `alias_retour.sql`, `lectures_de_controle.sql` et cette notice **ne sont plus à jouer, sur aucune base**. Les fichiers sont conservés (leur sort : ZEUS) ; ils ne figurent ni dans la fiche de saisie ni dans `EMPREINTES.txt`. Remplacés par les lectures d'identité vers la cible : `engine\identite\NOTICE.md`.

Tout ce qui suit est le texte d'origine, gardé comme historique.

---

# Alias pilote synthétique de la première conversation (INT-ALIAS)

Statut : version 2, écrite par POSÉIDON le 04/12/2026 (INT-ALIAS2) d'après `RELEVE_RECETTE.md`. **Rédaction seule** : aucune connexion, aucun SQL de cette version essayé (syntaxe comprise). **Non qualifiée** (QUALYS), **non relue** (SECURITY). Recette seulement. Les empreintes de la version 1 (qualification, avis unique, procédure) ne valent plus pour les fichiers modifiés : les nouvelles restent à calculer.

## Fichiers
| Fichier | Rôle |
|---|---|
| `alias_aller.sql` | bloc A (FanZone Recette : fiche, profil, rattachement « self ») ; bloc B (EOS Recette : tarif si absent, ajout de l'alias à `kg_reglage.conducteur_comptes`) |
| `alias_retour.sql` | R-B (EOS) puis R-A (FanZone) |
| `lectures_de_controle.sql` | E0 à E8 (EOS), F0 à F11 (FanZone), lecture seule |

## Corrections de la version 2
| Constat | Correction |
|---|---|
| F3 : pas de colonne `verification` sur `public.fanzone_user_linked_players` (colonne présente en production seulement, `TABLES_CARTES_FANZONE_v1.md`) | le bloc A ne l'écrit plus. En recette, aucun statut de confirmation n'est stocké : le lien est la ligne de rattachement (`user_id`, `player_slug`, `player_licence`, `relation = 'self'`) avec les champs de lien du profil. D'après F2, la fonction joint par slug ou licence, rend `joueur_id` et `est_moi`, sans filtre écartant la fiche synthétique. Le relevé ne dit pas quel champ détermine `est_moi` : la preuve est le contrôle interne du bloc A (même fiche, `est_moi` vrai), puis F9. Garde ajoutée (A et R-A) : arrêt si la colonne `verification` existe |
| E1 : `supervision.ia_tarifs.fournisseur` obligatoire | saisie `<FOURNISSEUR>` au bloc B et au retour R-B. Valeur **non établie** : lectures E4 / E4b |
| F4 : aucune cascade depuis `auth.users` | R-A supprime le rattachement et, si l'aller l'a créé, le profil, par clés exactes ; saisie `<PROFIL_CREE>`. Arrêt si une clé étrangère à une colonne vers `profiles.id` désigne encore ce profil |
| E2 : deux exclusions et un déclencheur actif sur `kg_reglage` | bloc B : arrêt si les quatre contraintes ou le déclencheur diffèrent du constat, ou si l'alias a les huit premiers caractères du compte exclu (comparaison dans le catalogue, sans l'écrire) ; R-B : même garde sur le déclencheur |

## Qui exécute
Le Product Owner seul, dans l'éditeur SQL de chaque projet de **recette** (rôle `postgres`), un bloc ou une requête à la fois. Ces écritures ne sont pas couvertes par la phrase de SRC-PROC §3 (écart E-4) : D-470 les rattache à la procédure unique, qui doit les nommer par fichier et empreinte, après QUALYS et SECURITY. POSÉIDON ne les applique pas (tables de `postgres`, RLS, compte à créer à la console).

## Saisies (hors dépôt)
| Repère | Valeur |
|---|---|
| `<ALIAS>` | uuid, en minuscules, du compte créé à l'étape 3 ; repris dans la copie Calendrier et l'entrée pilote |
| `<FICHE_ALIAS>` | uuid neuf choisi par vous (par exemple le résultat de `select gen_random_uuid();`) ; repris dans `fiche_alias` |
| `<T_ENTREE>`, `<T_SORTIE>` | tarif du modèle `gpt-6.2-sol`, USD par million de jetons ; si la ligne existe, saisir **ses** valeurs après les avoir jugées (E4) |
| `<T_CACHE_LECTURE>`, `<T_CACHE_ECRITURE>` | utiles seulement si la ligne est absente |
| `<FOURNISSEUR>` | utile seulement si la ligne est absente (et au retour si elle a été insérée) : valeur reprise à l'identique de E4 / E4b ; ne pas l'inventer |
| `<TARIF_INSERE>` | retour R-B : `oui` si l'essai à blanc du bloc B a annoncé `TARIF_INSERE`, sinon `non` |
| `<PROFIL_CREE>` | retour R-A : `oui` si l'essai à blanc du bloc A a annoncé `PROFIL_CREE`, `non` s'il a annoncé `PROFIL_COMPLETE` |

Valeurs inventées fixes : nom `SYNTH-ALIAS`, prénom `Pilote`, licence `SYNTH-ALIAS-01`, slug `synth-alias-pilote`, adresse `synth-alias-<mot>@<mot>.invalid`.

## Lectures restantes du Product Owner (avant toute écriture)
| Lecture | Base | Ce qu'elle décide |
|---|---|---|
| F5 (puis F5b si des lignes) | FanZone | ce que la création du compte déclenche (profil automatique, envoi, recopie) ; déclencheurs des trois tables écrites |
| F8 | FanZone | références à la fiche et effet à sa suppression |
| E4 (puis E4b) | EOS | présence de la ligne de tarif, ses valeurs, valeur de `<FOURNISSEUR>` |
| E8 | EOS | effet du déclencheur de contrôle des comptes, avant le bloc B |

**F5 et le schéma `auth`** : la question porte sur `auth.users`, table qu'écrit la création du compte ; elle ne se lit donc pas sans ce schéma. Le rôle de lecture de l'équipe n'y a pas accès (refus du 04/12, non rejoué, aucune variante pour ce rôle). Le plus simple pour vous : F5 telle qu'écrite, dans l'éditeur SQL de FanZone Recette (rôle `postgres`), de `set transaction read only;` au point-virgule.

## Ordre et attendus
Arrêt au premier écart, sans correction à chaud.

| N° | Base | Geste | Attendu |
|---|---|---|---|
| 1 | EOS | E0, E4 (E4b), E8 (E1, E2, E5, E6 déjà lues) | base reconnue ; état du tarif et `<FOURNISSEUR>` notés ; déclencheur compatible avec l'ajout d'un seul compte, sans autre effet |
| 2 | FanZone | F0, F5 (F5b), F8, F11 (F1 à F4 déjà lues) | base reconnue ; aucun déclencheur à effet extérieur ; aucune suppression en cascade inattendue |
| 3 | FanZone, console | créer le compte (Authentication), adresse au marquage ci-dessus ; mot de passe long, noté nulle part au dépôt ; aucun message envoyé | identifiant relevé = `<ALIAS>` |
| 4 | EOS, FanZone | E3, F6, F7 | alias libre ; compte synthétique 1 ; 0 rattachement ; valeurs libres |
| 5 | FanZone | bloc A, `v_test := true` ; **noter `PROFIL_CREE` ou `PROFIL_COMPLETE`** | erreur `TEST_ANNULE : bloc A conforme …` ; toute autre erreur : arrêt |
| 6 | FanZone | F7, puis bloc A avec `v_test := false`, puis F7 et F9 | 0,0,0 ; sans erreur ; 1,1,1 ; `meme_fiche` t, `est_moi` true |
| 7 | EOS | bloc B, `v_test := true` ; **noter `TARIF_INSERE` ou `TARIF_DEJA_PRESENT`** et le nombre de comptes avant | erreur `TEST_ANNULE : bloc B conforme …` |
| 8 | EOS | bloc B avec `v_test := false`, puis E7 et E4 | `admis` t ; ligne de tarif conforme ; E3 : un compte admis de plus |
| 9 | les deux | reprendre les trois vérifications de `FICHE_SAISIE_PO.md` §7.0 | conformes |

## Retour arrière
1. Entrée pilote inactive, aucun essai en cours.
2. R-B sur EOS : essai à blanc, puis réel. Contrôle : E7 rend `false`. Dès lors le conducteur n'autorise plus de donnée à l'alias.
3. R-A sur FanZone : F11, essai à blanc, puis réel. Contrôle : F7 rend 0,0,0.
4. Console FanZone : supprimer le compte `<ALIAS>`, puis F10. La suppression du compte ne retire pas le profil (aucune cascade, F4) : R-A l'a supprimé si l'aller l'avait créé. S'il préexistait au bloc A (`PROFIL_COMPLETE`), R-A vide seulement ses trois champs de lien et la ligne peut subsister après la console : à signaler, aucun retrait prévu ici.

Si le bloc A a été appliqué sans le bloc B : R-A puis console. Si seul le compte existe : console, puis F10 (un profil créé automatiquement à la création du compte peut subsister). Un effet des déclencheurs relevés en F5 sur d'autres tables n'est pas défait par ces scripts.

## Ce que les scripts refusent
- mauvaise base, marqueur de recette absent, rôle autre que `postgres`, saisie non remplie ; colonne `verification` présente sur le rattachement ;
- compte sans le marquage synthétique, déjà rattaché, déjà dans `supervision.comptes_test`, dans une plage de banc connue, déjà admis, ou dont les huit premiers caractères sont ceux d'un compte déjà inscrit ou du compte exclu par la contrainte de `kg_reglage` ;
- contraintes ou déclencheur de `kg_reglage` différents du constat E2 ;
- fiche, licence, nom ou slug déjà pris ;
- tarif existant différent des saisies ou inutilisable (jamais modifié) ; ligne absente sans `<FOURNISSEUR>` ;
- au retour : toute ligne référençant la fiche (ou le profil à supprimer) par clé étrangère à une colonne.

Effet sur l'existant : un seul élément ajouté à la liste (contrôle : ancienne liste suivie de l'alias, autres colonnes identiques) ; autres lignes de tarif contrôlées par empreinte ; sur FanZone, écritures par clés exactes, une ligne chacune ; profil préexistant : trois champs de lien seulement. `supervision.comptes_test` n'est pas écrite.

## Établi par pièce
| Point | Pièce |
|---|---|
| Alias dans `conducteur_comptes`, même fiche, `est_moi` vrai, tarif au motif exact | `engine\experimentation\BLOCAGES.md` B ; `FICHE_SAISIE_PO.md` §7.0 ; `engine\entree_pilote\NOTICE.md` |
| Colonnes, contraintes, politiques, fonction en recette | `RELEVE_RECETTE.md` (E0 à E2, E5, E6, F0 à F4) ; détail hors dépôt |
| Écart de colonnes du rattachement entre recette et production | `preparation\ENG-04\TABLES_CARTES_FANZONE_v1.md` |
| Gardes et forme d'essai annulé | `CONVERGENCE_V2\echeance_synth_e1\ECH_E1_01` |
| Membre dérivé, plages réservées, domaine `.invalid` | `PROFILS_TEST_RECETTE_v1.md` R-4, R-10, §3 |

## Reste à constater (non établi)
| Point | Lecture ou moyen |
|---|---|
| Déclencheur `kg_reglage_p1_comptes_controle` : critère de refus, autre colonne modifiée (`maj_le`, `maj_par` : le bloc B échouerait alors sur son contrôle), liste réécrite, écriture ailleurs ou appel extérieur (non vu par les contrôles du bloc), effet au retrait | E8, puis essai à blanc |
| Exclusions de `kg_reglage` : elles ne visent, d'après E2, que le compte réservé et la valeur « tous » ; le respect par la liste après ajout n'est pas essayé | essai à blanc du bloc B |
| Ligne de tarif `gpt-6.2-sol` et valeur de `fournisseur` | E4, E4b |
| Déclencheurs sur `auth.users` et les trois tables, dont création automatique de profil | F5, F5b |
| Références à la fiche et au profil, effet à la suppression ; références sans clé étrangère non détectées | F8, F11 |
| Champ qui détermine `est_moi` ; index unique éventuel sur le rattachement (F4 ne lit que les contraintes) | essai à blanc du bloc A |
| Visibilité de la fiche `SYNTH-ALIAS` dans les écrans ou agrégats de recette | constat à l'écran |

Un écart sur l'un de ces points demande une nouvelle version des fichiers, donc une nouvelle empreinte.

## À connaître
- La fiche synthétique (identifiant) part au modèle de rédaction avec l'état de session (BLOCAGES A4).
- La fonction `s_core.reinitialiser()` (LOT2dbis, application en recette non constatée ici) vide `conducteur_comptes` : l'alias devrait alors être réinscrit.
- Ligne de tarif au nom **rendu** par le fournisseur : non traitée par ces scripts.
- Aucune carte, aucun index, aucun carnet n'est créé pour l'alias.

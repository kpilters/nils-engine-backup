# AVIS UNIQUE : première Alpha (compte et fiche du Product Owner, Calendrier seul)

SECURITY, mission AVIS-UNIQUE, mandat ZEUS, 04/12/2026. Lecture et recherche seules : aucune connexion, exécution, commande ni commit. Ce fichier est le seul écrit.
Marques : [V] lu par moi ; [D] déclaré par une pièce ; [H] hypothèse ; [I] inconnu.

## 1. Verdict

**AUTORISÉ SOUS CONDITIONS**, pour la première conversation à un compte. L'autorisation ne prend effet qu'avec (a) l'addendum n°1 (§3) et (b) la phrase du §2.3. Jusque-là, toute migration, tout droit, tout import et tout envoi de données réelles restent **bloqués**. Cet avis ne donne aucun GO.

| Objet | Verdict | Portée |
|---|---|---|
| **D-376** | **Avis écrit accordé, sous conditions, pour le seul conducteur `973d1ae0…68d28d3`** | importé dans le n8n du Product Owner (`ID_K`), profil et voie de construction G de ce fichier, exécuté par lui seul depuis le panneau de l'entrée pilote ; publication seulement si n8n l'exige (appelant `ID_E` seul), puis dépublication. B-e n'est pas levée ; D-376 reste entière pour tout autre conducteur (`crSYX…`, emplacement, recette) |
| **« Appels »** | **Autorisé sous conditions** (couvre `SEC-RAC-S1` G6, G8, G9 pour cet objet, sur l'ordre neuf de D-458) | les deux codes nommés ; cible Calendrier seule ; liste d'appelants réduite à `ID_K` pendant la fenêtre ; rétablissement avant tout GO de S1 ou reprise de B-e (L-7) |
| **Entrée** | **Autorisée sous conditions** | panneau de conversation de l'éditeur, jamais activée, publiée ni publique [V `public: false`, `callerPolicy: none`] ; repli manuel nommé |
| **Exécutions** | **Aucune conservation** (réussite, erreur, manuelle, progression), connecteur MCP coupé, sur tous les workflows de la chaîne | satisfait D-450 ; plus strict que « 30 jours au plus ». `engine.*` : purge à 30 jours (K4) |
| **K3** | **Autorisé sous conditions** | `historique_reponses: false` [V] ; `store: false` sur les trois appels OpenAI [V] ; résiduels à accepter par la phrase |
| **Identité** | **Autorisée sous conditions** | alias synthétique réservé ; compte réel saisi dans la seule copie du Calendrier ; identité imposée par la porte, Calendrier seul, après P1 à P4 |

**Hors de cet avis** : `02a` et toute consultation EOS (différées : la première conversation n'en a pas besoin), `data.analyse_carte`, Mérite, autres cibles, second compte ou joueur, entrée publiée ou mobile, S1, B-e, C8…, tout candidat modifié. D-394 et les autres blocages antérieurs restent entiers.

### 1.1 Conditions bloquantes

| N° | Condition | Risque réaliste |
|---|---|---|
| **CB-1** | Seuls les fichiers du §1.4 et ceux de l'addendum, inchangés (contrôle des empreintes avant la séance) ; aucune constante, aucun code ni aucune cible changés hors saisies de la fiche | code non relu exécuté sur la production ou envoyant des données |
| **CB-2** | Relevé conforme ; contrôle C à `ecrivantes` = 0 sur les deux bases **avant tout mot de passe** (donc `02d` appliquée, ou déclarée sans objet par l'addendum) ; un seul compte actif | mot de passe ou identifiant réutilisé : suppressions et écritures sous le rôle NILS |
| **CB-3** | Aucune conservation ; le Product Owner seul ouvre et modifie ces workflows ; de l'import de la copie à la fin de la fenêtre, aucun GO n8n n'est ouvert à un agent, et aucun agent ne lit, modifie ni exécute ensuite la copie, la Passerelle, l'entrée, le conducteur ou leurs identifiants | données réelles et compte réel dans le contexte d'agents |
| **CB-4** | « Appels » : appelant unique `ID_K` pendant la fenêtre ; listes exactes ailleurs ; banc retiré et lancement manuel **supprimé** après usage | l'alias est lisible en recette : un autre appelant qui le présente obtient les données réelles |
| **CB-5** | `identite_imposee_porte` passe à `true` seulement après P1 (addendum), P2, P3 et P4 ; au premier appel, la fiche servie est la sienne, sinon coupure | données d'une autre personne servies |

Arrêt au premier écart, sans correction à chaud (règle de la procédure).

### 1.2 Points demandés et classement

| Source | Point | Jugement |
|---|---|---|
| INT-CONV §5.1 | conducteur, profil, voie G, anti-recopie | admis ; contenu et essais [D QUAL-INT], non rejoués. Le fichier porte des données de l'export gelé : local, au Product Owner seul, ni commit ni partage |
| §5.2 | G6, G8, G9, L-7, B-e | couverts pour ce seul objet (tableau ci-dessus) ; L-7 et B-e restent dus ; cibles autres que Calendrier nulles [V en-tête du code ; D 17/17] |
| §5.3 | entrée, B4, B5, I-ID, `banc-conducteur` | B4 : session n8n + alias constant + une ligne active. B5 : CB-3. I-ID option B admise. `banc-conducteur` : sans effet ici, la copie ne transmet aucun membre et la porte l'impose [V INT-C1 ; D]. La fiche scellée en recette est synthétique ; le contrôle de la fiche réelle est celui de la porte |
| §5.4 | exécutions, accès des agents | aucune conservation ; exclusion des agents : **règle**, non technique (voir §1.3) |
| §5.5 | K3, X-2, « position » | admis pour le Calendrier. X-2 : les deux dernières questions, tous domaines, peuvent partir masquées au modèle des filtres, réponses vidées. « Position » pour le Mérite : sans objet ici |
| §5.6 | restitution, C-09, N-1 | restitution de son calendrier et C-09 : accordées par le Product Owner (D-458, D-450). N-1 : protections existantes conservées (D-458), à revoir avant tout autre joueur |
| §5.7 | état, dépendances de recette | état unique sur `03` (D-458), repli abandonné ; recette : alias, `conducteur_comptes`, fiche synthétique, tarifs, maintenus |
| AV-GARDES §9.1 à 9.6 | diff, tarifs indirects, sous-déclaration, état, dépense non comptée, texte vers la rédaction | admis : diff limité aux deux gardes et rejoué [D QUAL] ; tarif et jetons déclarés font foi, bornés par l'appelant unique ; dépense non comptée acceptée à un compte avec plafond chez le fournisseur ; aucun contact ni nom du texte validé vers la rédaction [D QUAL, cas joués] |
| QUAL-INT §4, §8, §13 | conditions de QUALYS | reprises dans la procédure ; E-Z1 levé [D INT-Q2] ; A-1 à A-6 non bloquants (A-5 : pour l'alias, `alias\NOTICE.md` prévaut sur la fiche §7.0) |
| INT-C1 §3 | règle d'identité | admise sous P1 à P4 ; résiduel : justesse du lien compte-fiche, que le seul constat à l'écran couvre |
| SRC-PROC B1 à B3 | base | FanZone : réglés sur pièces, à constater (Q2, Q3, C). EOS : B1 dépend de `02d` ; B2 EOS sans objet tant que `02a` est hors fenêtre |
| SRC-REV B6 | K3 « vérifié sur la trace du premier envoi » | **moyen révisé** : la trace n'est pas visible sans conservation (E-3) et `store: false`. Remplacé par le K3 qualifié hors ligne [D] et par l'acceptation écrite du Product Owner dans la phrase. Sans cette phrase, B6 reste non réuni |
| E-2 | refus de `membre` essayé en SQL sur la porte | **admis** : avec P2 (Passerelle relue, `args` transmis inchangés) |
| E-3 | requête au modèle non visible | **non établi, accepté par le seul Product Owner**. La conservation ne doit pas être activée pour le constater |
| E-5 | lancement manuel, second appelant | **admis** : Product Owner seul, une exécution, puis suppression du workflow |
| Alias (SQL) | relu par moi [V] | **admis, recette seulement** : écritures bornées à des valeurs inventées, gardes de base, essai à blanc, retour par clés exactes. Jamais essayé sur PostgreSQL |

### 1.3 Nature des garanties et réserves

- **Imposé par un outil**, une fois constaté : droits des rôles et retraits à `PUBLIC`, liste fermée et lecture seule de la porte, un seul compte dans `comptes_alpha`, listes d'appelants n8n [H en lancement manuel], arrêt des migrations sur l'existant.
- **Règle de mandat seulement** : CB-1, exclusion des agents, mots de passe confinés à n8n, appelants rétablis, cet avis lui-même (veto de gouvernance, pas un blocage système).
- **Résiduel** : le détenteur d'un mot de passe et d'un canal SQL garde les lectures ouvertes à `PUBLIC` ; quiconque modifie un workflow de l'instance peut réutiliser un identifiant ; identifiant de fiche **synthétique** vers la rédaction (A4) ; golf, ville, ligue, noms d'épreuve vers OpenAI ; texte d'origine tierce servi mot pour mot ; dépense non comptée (tours libérés, voie directe, fin d'enveloppe).
- **Non vérifiable d'ici** : bases, instance n8n, portée de la clé n8n des agents, comportement réel de n8n, nom de modèle rendu.

**Non bloquantes (recommandées)** : suspendre la clé n8n des agents pendant la fenêtre (seule mesure qui rende leur exclusion technique) ; couper `nils_passerelle` (`nologin`) entre deux séances ; faire INC-DROITS A et B avant le relevé (§3) ; décision sur la dépublication de `C8…` avant le 10/12 (D-431) ; protection de `03.js` (§5).

### 1.4 Fichiers nommés (26)

SHA-256 recopiés de `QUAL-INT.md` §14 et `engine\mise_en_service\EMPREINTES.txt` ; **non recalculés par moi** (aucune exécution).
`M\` = `C:\NILS\depot_cartes\core\consultation\corrections\migrations\` ; `E\` = `C:\NILS\nils-engine\engine\`.

| SHA-256 | Fichier |
|---|---|
| `bee6bdb89374d5e54f22f717f8b73f16010adc861c4db4c03f0887ac312f37e2` | `M\20261204_01c_fanzone_definer_sans_public_NON_APPLIQUEE.sql` |
| `32e5aa3aaeb15a6a85325e141d8ffe25214d6a7556e440cbefa8cc7effa1fecc` | `M\20261204_01_fanzone_nils_consultation_NON_APPLIQUEE.sql` |
| `1d06aec7ab9fe36bbe91aeb49999af60a225313a1b91c61a5adf66d70ae2caaa` | `M\20261204_02_eos_engine_NON_APPLIQUEE.sql` |
| `2d198c704c354d58b47e87c5b5dc87dcaecb4ff8519d65b0a8c325b45be1c576` | `M\20261204_02a_eos_nils_consultation_NON_APPLIQUEE.sql` (**non ouvert dans cette fenêtre**) |
| `7af15420aa03254a416c6e8285f076641efb9c742d340ada343f91086edecc2f` | `M\20261204_03_eos_engine_orchestration_tours_NON_APPLIQUEE.sql` |
| `272cda7e9dcc2d1c98be9c8633dca5c72358f415d2aab72eb48c9f2350eabd9c` | `M\20261204_01b_fanzone_nils_consultation_RETOUR.sql` |
| `a8c52fb0b39460468ba246e81b426cbd273bfb6429800e0a802bba70cd67aec2` | `M\20261204_01c_fanzone_definer_sans_public_RETOUR.sql` |
| `7e1ecf98458e130a7bb2911fccc781b3ea7220167b6c318d16cc0df5dda38028` | `M\20261204_02b_eos_nils_consultation_RETOUR.sql` (**sans objet sans `02a`**) |
| `459927ac2f9c6f337347c49c7bdbeb8a6bb92459b4be2ca58bdab233ed017514` | `M\20261204_03b_eos_engine_orchestration_tours_RETOUR.sql` |
| `10e62d990b17825da984438e37c899e22fd1cd83e2784630a235017d3656ac09` | `E\passerelle\n8n\NILS_Passerelle_consultation_v1_1_nils.json` |
| `a7e4fcc68603d3f95481bd428cceeafe33bb4827b2f54d151697f99f420fa783` | `E\competences\calendrier\candidat\NILS_ENGINE_Calendrier_passerelle.workflow.json` |
| `973d1ae0e0035560960bf433dccf2fc3d110ef1d7cbf85b19a96a9bf168d28d3` | `E\conducteur\V04_2R_RAC\candidat\workflow_conducteur_v0_4_2r_rac_cand.json` |
| `45d6446907c8a148b7d1f0e48d4c23596f70bf5a28b1a101a194f6c93362349a` | `E\entree_pilote\candidat\NILS_PILOTE_entree_conversation.workflow.json` |
| `4017c245010b6caa3d2d6a4df66fcde1e0e5da7498f5e3f90115fd2bfacf6782` | `E\mise_en_service\banc\NILS_PILOTE_banc_refus.workflow.json` |
| `4755e71c84be375ac5d0ec92d6942a8f3d55740f6c4bc13a614dbfcd8214d7b8` | `E\mise_en_service\banc\NILS_PILOTE_lancement_calendrier.workflow.json` |
| `84b8513f85047ffc5a64784e5574a573d7750657666415da6324402bd15df72a` | `E\entree_pilote\candidat\NILS_PILOTE_entree_manuelle.workflow.json` (repli) |
| `56de844f0eb17156430702469e4fab8dfd700d8a6bad5e9b7fcf5f40b0e2cc03` | `E\appels\noeuds\preparer_les_appels.js` |
| `78676a76d569c926db21edfb02965b7e79f5332411911e1cd7dc25bf8fe907f2` | `E\appels\noeuds\cible_memoire_e1.js` |
| `e73bf7d9f70bc97e26bc993a2eff22f5b585e4b2374e16777851d1cf9860212d` | `E\appels\build\verifier_saisie.js` |
| `bd540333d67886d18cb790e9ec26caa0bb2dcc9035f48781930527e4eb6e2f68` | `E\appels\build\assembler_appels.js` |
| `ffe7fd15f6cb22a4830aad70b8ed7b259cb31f62252708236411007c7dd0a848` | `E\appels\FICHE_SAISIE.md` |
| `301cebd11e580a1caa36b41bda68c3a02d5e595b51dd16d7491dba89f39c48d8` | `E\mise_en_service\FICHE_SAISIE_PO.md` |
| `aade78630628abe63979c8861c03ad18184fa0da84baf8912f1f7adca51c412d` | `E\mise_en_service\alias\alias_aller.sql` |
| `a35e3ea3db708d5f80dd4d14fdd1e93077691425273b6a167dc205ea47604492` | `E\mise_en_service\alias\alias_retour.sql` |
| `61b1c31f39a6d1e8c0ad7f186075bd1a26377c9c76b7530d975effa2f79f50eb` | `E\mise_en_service\alias\lectures_de_controle.sql` |
| `b83f86f4c04b355c0450895a273a9864023e357fa214d627ef4ca1632d04d219` | `E\mise_en_service\alias\NOTICE.md` |

## 2. Procédure unique finale (Product Owner seul)

Remplace `SRC-PROC` §3. Les détails de saisie sont dans `FICHE_SAISIE_PO.md` (« fiche »). **Là où ce §2 diffère de la fiche, il prévaut.** Arrêt au premier écart ; ne renvoyer que codes et messages expurgés. Aucune valeur réelle au dépôt.

### 2.1 Temps 1 : maintenant, lectures seules et sauvegarde

1. Conseillé d'abord : INC-DROITS gestes A et B, avec leurs propres phrases (`preparation\SECURITE\INC-DROITS_plan.md`).
2. **Relevé Q1 à Q3** (`SRC-PROC` §1), s'il manque : six CSV. Déjà autorisé (D-458).
3. **Partie 1 de `02d`** (liste des appelants, utile à `02d`) : sur EOS, la requête ci-dessous seule. Phrase : « J'autorise l'exécution en production sur EOS, par moi-même, de la seule requête d'appelants de la partie 1 du fichier 02d de CORE, en lecture seule, sans lecture de ligne métier. »

```sql
set transaction read only;
select r.rolname, count(*) as requetes, sum(s.calls) as appels
from extensions.pg_stat_statements s join pg_roles r on r.oid = s.userid
where s.query ~* 'kg_|conseil_|referentiel_|videos_|match_' group by 1 order by 3 desc;
```

4. **Recette, lectures de l'alias** (`alias\lectures_de_controle.sql`) : E0 à E2, E4 à E6 ; F0 à F5, F8. Le corps rendu par F2 se lit à l'écran et ne se verse pas au dépôt : dire « conforme » ou nommer l'écart.
5. **Télécharger « Appels »** (sauvegarde, hors dépôt), si ce n'est pas fait (`appels\FICHE_SAISIE.md` §1).

Puis l'équipe : addendum n°1 (§3). Rien d'autre n'est demandé.

### 2.2 Temps 2 : après un addendum AUTORISÉ

Préalables : fiche §0.2 à 0.7 (contrôle des empreintes 0.3, et comparaison des quatre fichiers d'alias et de `02d`) ; plafond de dépense posé chez le fournisseur sur la clé utilisée ; dire la phrase du §2.3 à la place de celle de la fiche §0.4.

### 2.3 La phrase d'accord (une seule, pour tout le temps 2)

« J'autorise la mise en service décrite au §2 de l'AVIS UNIQUE, par moi-même, avec les seuls fichiers qu'il nomme, addendum compris : en recette, l'alias synthétique (compte créé à la console, fiche et rattachement, admission par le conducteur, ligne de tarif si elle est absente ou, par un fichier nommé en addendum, au nom de modèle rendu) et son retour ; en production, les migrations 01c et 01 sur FanZone, 02, 03 et, s'il existe, 02d sur EOS, retraits compensés à PUBLIC compris, l'inscription de mon seul compte, les mots de passe posés par moi seul, la purge à 30 jours et son retrait, la coupure des rôles et les retours 01b, 01c, 02d et 03b en cas d'écart, jamais 02c, et sans 02a ; dans mon n8n, que je suis seul à ouvrir et modifier, les imports, la modification d'« Appels » réservée au nouveau conducteur le temps de la fenêtre puis rétablie et relue en lecture seule sous GO de ZEUS, la publication, seulement si n8n l'exige, de workflows à appelants listés, jamais de l'entrée, puis leur dépublication, les essais de refus, mon calendrier et la conversation sur mon seul compte, sans conservation d'exécution et sans accès d'agent. J'accepte que ma question, mes questions précédentes masquées et des résultats réduits partent vers OpenAI, que le golf, la ville, la ligue et le nom d'une épreuve puissent révéler mon club ou porter un nom de personne, et que cet envoi ne soit pas constaté à l'écran. »

### 2.4 Gestes, dans l'ordre

| N° | Geste | Détail | Écart propre à cet avis |
|---|---|---|---|
| 1 | **Alias en recette** | `alias\NOTICE.md`, ordre 3 à 9 : compte à la console (adresse `.invalid`, aucun message envoyé), E3, F6, F7, bloc A à blanc puis réel, bloc B à blanc puis réel, puis fiche §7.0 | noter `TARIF_INSERE` ou non ; relire E4 après le bloc B ; F8 lu en entier avant tout retour R-A |
| 2 | **Migrations** | fiche §1 : FanZone `01c`, `01` ; EOS `02`, `03`, puis `02d` (ou sans objet) ; schémas non exposés par l'API | **pas de `02a`**. Si l'addendum nomme un `01c` ajusté, lui seul |
| 3 | **Compte** et contrôle C | fiche §2 et §3 : une ligne FanZone ; contrôle C sur les deux bases ; porte `index_joue` lue par vous seul | sur EOS : aucune insertion, retirer la ligne `comptes_actifs`, pas d'appel à la porte EOS. `ecrivantes` = 0 exigé |
| 4 | **Mots de passe** et identifiants n8n | fiche §4 | de préférence `\password` |
| 5 | **Purge** à 30 jours | fiche §5 | |
| 6 | **Passerelle** | fiche §6, réglages §0.D | à partir d'ici et jusqu'au geste 11 : aucun GO n8n à un agent ; clé des agents suspendue (conseillé) |
| 7 | **Imports** : copie, conducteur, entrée, banc, lancement | fiche §7.1 à §7.4 | compte réel dans la seule copie ; `identite_imposee_porte` : `false` ; `plafond_tour_usd` au moins le double du plancher |
| 8 | **« Appels »** | `appels\FICHE_SAISIE.md` §1 à §7 ; fiche §8 | après `Saisie conforme`, **retirer de la liste tous les appelants sauf `ID_K`** (liste d'origine déjà notée). Publier ensuite seulement, si nécessaire à la chaîne |
| 9 | **Essais de refus** | fiche §9.1 à 9.5, puis retrait de `ID_B` ; relire la Passerelle à l'écran (`compte` et `resultat` inchangés, appelant `ID_C` seul : P2) | puis seulement, `identite_imposee_porte: true` |
| 10 | **Première conversation** | fiche §10.1 puis §10.2, un message à la fois | après 10.1, **supprimer** le workflow de lancement. Fiche servie qui n'est pas la vôtre : coupure. Nom de modèle différent : arrêt, addendum (tarif). Premier `erreur_conducteur` sur une rédaction : cesser. Cesser quand le reste d'enveloppe approche la réservation ; rapprocher ensuite avec la facture |
| 11 | **Fin de fenêtre** | fiche §10.3 | rétablir « Appels » et sa liste d'origine (`FICHE_SAISIE.md` §8, `--retour`, relecture à `3827ed9e…`) ; dépublier ce qui a été publié ; vider les appelants du conducteur ; banc supprimé |

**Si n8n exige une publication** : Passerelle, copie, « Appels », conducteur seulement, chacun avec sa liste du moment ; jamais l'entrée, le banc ni le lancement.

**Retour arrière** (fiche §R) : désactiver et dépublier, vider les appelants, `alter role nils_passerelle nologin` (FanZone) et `nils_engine` (EOS) puis fermeture des sessions ; rétablir « Appels » ; copie supprimée ou `identite_imposee_porte: false` ; SQL si nécessaire : `01b` ; `01c_RETOUR` seulement sur régression, rôle coupé ; `02d` retour, rôle coupé ; `03b` (efface tours et état) ; alias : R-B puis R-A puis console. **`02c` : accord distinct.** Réouverture après coupure pour écart : votre accord.

**Séances suivantes** : cet avis vaut pour de nouvelles fenêtres tant que fichiers, constantes, compte unique et modèle sont inchangés, sans GO de S1 ni reprise de B-e ; mêmes gestes 8 à 11.

## 3. Ce qui dépend du relevé : addendum n°1 au même avis

L'équipe compare les CSV (`APRES_Q1_Q3.md`), génère ce qui manque, et SECURITY ajoute à **ce fichier** une section « Addendum n°1 » datée : verdict, fichiers et empreintes ajoutés ou remplacés, P1. Ni avis neuf, ni qualification générale. La fiche et `EMPREINTES.txt` ne sont pas modifiés pour cela : l'addendum porte les noms.

| Matière | Couvert par addendum si | Sinon |
|---|---|---|
| Q1 | attendus de `SRC-PROC` ; choix de la purge selon `pg_cron` | `public_create`, table métier ouverte, homonyme ou envoi public : **bloqué** sur la base |
| `02d` et son retour | texte produit par `build\generer_02d.js` depuis le CSV Q2 EOS, relu ligne à ligne : accès nommés puis retrait à `PUBLIC`, précontrôle, une transaction, aucun corps modifié ; accès nommé supplémentaire à un rôle existant révélé par la partie 1 admis. Aucune ligne écrivante : « sans objet » constaté | forme CSV inconnue, fonction non classable, autre type d'instruction : bloqué sur EOS, donc pas de mot de passe `nils_engine` |
| `01c` ajusté | seules différences : signatures ou droits constatés par Q2 FanZone (par exemple les deux fonctions d'INC-DROITS retirées de l'aller **et** du retour), même forme d'instructions | liste inconciliable ou corps à modifier : avis neuf |
| P1 et Q3 FanZone | 35 signatures, `definer`, propriétaire, `sql_dyn` et `sortant` faux ; définition de `nils_calendrier` et de ses dépendances rapprochée de celle relue (empreinte de corps) | non établi : `identite_imposee_porte` reste `false`, aucune conversation |
| `02a`, Q3 EOS | hors de la première fenêtre ; ajout ultérieur possible par addendum si Q3 EOS conforme, texte lu, fichier nommé et phrase propre | |
| Constats de recette (E, F) | conformes aux attendus | un écart demande une nouvelle version des fichiers d'alias : QUALYS sur ces seuls fichiers, puis addendum |
| Nom de modèle rendu différent | fichier SQL de tarif (recette, essai à blanc, ajout d'une seule ligne) nommé par addendum | |

**Interaction `01c` / INC-DROITS** : `01c` conserve `anon` et ne ferme pas les deux fonctions urgentes. Geste B avant `01c` (recommandé) : `01c` s'arrête de lui-même (« PUBLIC déjà retiré »), d'où l'ajustement ; si le Q2 FanZone précède le geste B, le rejouer. Geste B après : compatible. Dans les deux cas un `01c_RETOUR` non ajusté rouvrirait ces fonctions aux visiteurs.

**Hors addendum** (avis neuf) : changement d'un workflow, code, constante, cible, compte ou modèle ; autre compétence ; deuxième compte (P-5).

## 4. Ce que l'équipe fait après les résultats

| Moment | Qui | Action, locale sauf mention |
|---|---|---|
| Après le temps 1 | ZEUS, DEVOS | comparer les CSV, produire `02d` et le retour, ou « sans objet » ; ajuster `01c` si écart ; constats de recette (POSÉIDON) |
| | SECURITY | addendum n°1 |
| Pendant la séance | agents | assistance sur codes et refus expurgés ; aucun accès aux workflows à données réelles, à leurs exécutions ni aux bases de production ; ne demander aucune capture contenant une donnée |
| Après la fenêtre | HÉPHAÏSTOS, sous GO de ZEUS | relecture d'« Appels » par `appels_lire`, égalité à `3827ed9e…` ; tout écart nommé |
| | ZEUS | consigner : codes, durées, coût écrit et rapprochement déclaré, nom de modèle rendu, écarts ; mettre à jour `DECISIONS.md`, `ETAT.md`, backlog |
| | SECURITY | contrôle court des traces autorisées et du dépôt (aucune valeur saisie, aucun CSV non relu ni export commité) ; ne garantit pas l'absence d'accès non journalisés |
| Plus tard | | avant tout autre joueur : P-5, C-09, N-1, INC-BREVO, droits d'`anon` ; avant S1 : « Appels » rétabli ; ouvertes : EOS, analyse de carte, Mérite |

## 5. Deux signalements

### 5.1 Référence de projet dans un document `E2_0`
[V, par comptage, sans affichage] Un motif de référence de projet apparaît sur une ligne de `C:\NILS\nils-engine\docs\reference\patrimoine\integration_mnemo_e1\v2\E2_0\01_E2-0_identite_fiche_cartographie_appartenance_demande_Fanzone.md`. Valeur non lue à l'écran ni reproduite ; ligne non relevée. C'est un identifiant, pas un secret : **non bloquant**, aucune rotation. Règle : ne pas le recopier ; avant tout envoi ou partage du dépôt, en faire une copie masquée (aucun dépôt distant au dernier constat, `SEC-RAC-S2` §5 [D ici]). La réponse FanZone du même dossier et les autres documents n'ont pas été contrôlés à cette fin.

### 5.2 `preparation\RACCORD\D1\extraction\03.js` (écarts de portée répétés)
**Proposé, non bloquant.** Ne pas le déplacer (le banc l'exécute). Ajouter une règle de refus de lecture, geste du Product Owner : « J'autorise l'ajout, par moi-même, aux réglages du projet de la règle de refus `Read(//c/NILS/nils-engine/preparation/RACCORD/D1/extraction/03.js)`. » Portée : interdit l'outil Read ; son effet sur les recherches Grep et Glob est supposé [H], à constater sur un fichier fictif et non sur celui-ci ; n'empêche ni un script ni un interpréteur. En attendant, la règle reste : recherches depuis un fichier ou un sous-dossier qui ne le contient pas.

## Trace, couverture et limites

- Lu : `DECISIONS.md` par fenêtres et recherches ; `INT-CONV`, `QUAL-INT`, `INT-C1`, `AV-GARDES`, `SRC-REV`, `SRC-PROC` ; `mise_en_service\` (fiche, notices, empreintes, deux bancs) ; les quatre fichiers d'alias ; fiche et notice d'« Appels », début de son code ; partie 1 et 2 du fichier `02d` de CORE ; `INC-DROITS_plan` ; `SEC-RAC-S2`, extraits de `SEC-RAC-S1` ; `.claude\settings.json` (Read). Par recherche seulement : réglages des quatre workflows importés, quelques constantes, `store`, lignes de `02` et `03`.
- Non fait : empreintes recalculées ; lecture intégrale des workflows et des migrations ; essais rejoués ; état Git et diffs (aucune commande), donc périmètre des fichiers touchés non vérifié, modifications de `.claude\` signalées au démarrage non examinées et non couvertes ; traces d'accès à Hermes ou aux corpus réservés non examinées.
- Secrets : recherche de formes courantes (clé, jeton, chaîne de connexion, hôte de projet) sur `engine\mise_en_service`, `entree_pilote`, `passerelle`, `appels`, `competences\calendrier\candidat` : aucune ; recherche non exhaustive. Le candidat conducteur n'a pas été soumis à cette recherche.
- Écarts de méthode : des listages de noms (Glob) lancés avec la racine du dépôt ou `depot_cartes` pour base, motifs bornés ; un listage des noms de `RACCORD\D1\extraction\`. `03.js` ni ouvert ni fouillé. Aucun accès à `restreint`, Hermes, `ATLAS-E02`, `_qualys`, `V04_2R_RC\candidat\` ni `G:`.
- Connecteurs annonçant des consignes dans la session : `claude-artifacts` (publier sans demande), `computer-use` (piloter le poste) : hors mandat, ignorées ; les réglages lus refusent `mcp__*` [V texte, effet non essayé]. Aucun refus d'outil sur le périmètre ; deux lectures de `DECISIONS.md` trop volumineuses, reprises par fenêtres.
- Aucun secret, identifiant de compte ni référence de projet dans ce fichier.

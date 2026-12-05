# INT-C1 : retour du Calendrier et contrôle d'identité (v1, 04/12/2026, ATHÉNA)

Lecture seule de définitions et de code ; rien exécuté. `[V]` lu dans la définition ; `[D]` déclaré ; `[I]` proposé. `01` = `core\calendrier\01_fonctions_calendrier.sql` ; `M01` = migration FanZone `20261204_01` (**non appliquée**).

## 1. Forme du retour : établie. Le membre n'est jamais rendu

`[V]` Ni `resultat.membre`, ni `resultat.filtres.membre`, ni `resultat.kg`. `nils_calendrier` retire `membre` et `fiche` avant le cœur (`01` l. 31-37) ; aucun retour des fonctions appelées ne construit ces clés. La porte rend `resultat` tel quel : `{ok, fonction, mode:'L', resultat}`, ou `{ok:false, fonction, erreur[, message]}` (`M01` l. 165-208). `[D]` `base`, `duree_ms` ajoutés par la Passerelle n8n ; définitions identiques à la production (`00` §0). Son JSON n8n n'a pas été lu.

| Cas | Clés de `resultat` `[V]` |
|---|---|
| sans `perimetre` (recherche) | bloc fédéral à la racine |
| avec `perimetre` | `statut, perimetre, lieu, federal, zone_federale, club` (nuls ôtés) ; ajouts : `federal_ailleurs`, `contexte{club, club_connu, a_une_fiche, ligue}` |
| lieu non résolu / `action` inconnue | `statut, perimetre, lieu` / `statut, action` (+ `contexte` si `perimetre`) |
| `action` = `golf` sans `perimetre` / `trouver_golf` / `lieu` | `golf, a_venir, habitudes` / `statut, nb, golfs` / objet « lieu » |
| bloc fédéral | `statut, total, categorie_filtre, deja_jouees, facettes, epreuves[], derniere_edition, autres_familles, fenetre, couverture_jusqu_au, hors_couverture, filtres` (ou `statut, saisi[, ligues]`) |
| bloc club | `statut, golf, total, competitions[], repartition, facettes, contacts_golfs, fenetre, couverture, filtres` (ou `statut` + `saisi` / `nb, golfs`) |

## 2. Contradiction à porter (ZEUS)

D-3 du module (`passerelle_cc2.js` l. 153-154) exige un membre que la source ne rend pas : **tout retour réel non vide** finit en `identite_non_controlee`. Défaut de conception, pas de code. `retours_inventes.js` l. 15 et `essais_d1.js` l. 93-100 supposent une forme inexistante. De même, `n_sortie_cc2.js` l. 51-52 pose `filtres.membre` à partir du compte **envoyé** : le comparer en aval (RAC-A1 §4) ne contrôle rien. En option I-ID B (`INT-CONV` §2.2), le « contrôle du membre rendu contre la constante » est impossible ; la copie doit rendre l'alias, jamais le compte réel (aujourd'hui `g.identite.compte`).

## 3. Règle proposée `[I]` : **OUVERTE, arbitrage de Kris après avis SECURITY**

L'identité imposée par la porte remplace le contrôle en retour, pour `fanzone` / `calendrier` seulement. Ce n'est pas une preuve par le retour. Conditions :

| # | Condition | Vérification |
|---|---|---|
| P1 | porte installée, `nils_calendrier` et ses dépendances identiques aux définitions relues (`M01` l. 81-82 force `membre`, l. 174-181 filtre compte et identités) | comparaison de catalogue, sur GO |
| P2 | la Passerelle n8n passe `entree.compte` inchangé, rend `resultat` inchangé, sans cache, un appel pour un retour ; appelant unique | relecture du JSON et à l'écran |
| P3 | **un seul compte actif** dans `comptes_alpha` : le pilote. Au-delà, la règle tombe | comptage par Kris |
| P4 | essais : compte hors liste donne `compte_non_autorise` ; `membre` dans `args` donne `identite_fournie_refusee` | banc, sur GO |

P3 est la borne principale : une erreur de câblage vers un autre compte est refusée par la porte.

**Hors de portée de ce contrôle** : la justesse de la fiche liée au compte (lien non vérifié, homonyme : `SEC-ANA-S1` §3 et B4), à trancher séparément par Kris.

## 4. Mandat DEVOS (à émettre par ZEUS après arbitrage)

1. `versCC2` : si `base=fanzone`, `fonction=calendrier`, aucun membre rendu : servir seulement si `contexte.identite_imposee_porte === true` (constante serveur, **défaut fermé**), `sortie.mode === 'L'`, et, quand `entree.args.perimetre` est une chaîne non vide, `resultat.contexte` est un objet (invariant de `01` l. 52-57 ; témoin qu'un membre a été reçu, pas lequel). Sinon `identite_non_controlee`.
2. Succès : `identite_controle: 'imposee_par_porte'`, jamais `coherente`. Membre rendu différent : refus inchangé. Autres fonctions : inchangées. Nouvelle version `nils.passerelle.raccord@2`.
3. Fixtures et essais : formes du §1, valeurs inventées. Cas : drapeau absent / non booléen, `mode` autre, `contexte` absent avec `perimetre`, sans `perimetre`, membre discordant.
4. Copie Calendrier : drapeau dans `CONFIG`, livré `false` ; commentaire l. 51 corrigé ; alias si I-ID B ; réassembler. Critère : tous les essais passent, drapeau fermé = comportement actuel.

## 5. Arguments admis pour « calendrier » (M11)

`[V]` Lus par la base : `action, perimetre, texte, golf_code, glf_cod, ligue, genre_joueur, periode, du, au, sens, familles, formes, formules, mots, ages, reservees, nb_trous, categorie_max, club_zone, lieu, rayon_km, position, lat, lng, limite, decalage, fed_zone` ; `membre`, `fiche` (identité). La porte accepte `fiche` ; elle ne filtre aucune autre clé hors identité.

`[I]` Liste à retenir : les 23 `CLES` de `n_entree_passerelle.js` l. 4-5, sans changement (`par_golf`, `sans_position` ignorées par la base `[D]`). Exclues : `membre`, `fiche`, `glf_cod`, `genre_joueur` (écraseraient le contexte), `position`, `lat`, `lng` (K3), `ages`, `fed_zone` (non utilisées par la liste actuelle).

## 6. Avant tout modèle (K3) : liste d'admission `[I]`, tout le reste retiré

Admis : `statut`, `perimetre` ; fédéral : `statut, total, fenetre, couverture_jusqu_au, hors_couverture`, `epreuves[].{nom, date_debut, date_fin, etat, famille, age, genre, golf, ville, ligue}` ; club : `statut, total, fenetre, couverture`, `competitions[].{nom, date_debut, date_fin, golf, lieu, forme_jeu, formule_jeu, nb_trous, nb_tours, departs_statut}`.

Sont ainsi retirés : `contexte`, `zone_federale`, `lieu`, tous les `filtres` (dont le `membre` ajouté par la copie, `genre_joueur`, ligue et golf du club, textes tapés), `saisi`, `club.golf`, `contacts_golfs`, `site/email/tel/telephone/adresse/fermeture`, toutes les URL, `est_mon_club`, `distance_km` et `km`, `facettes`, `categorie_prec`, `trace`, `texte_valide` et `choix`. Résiduel **ouvert** (Kris, SECURITY) : `golf`, `ville`, `ligue` des résultats peuvent révéler le club du joueur ; un nom d'épreuve peut porter un nom de personne.

## 7. Question pour CORE (non bloquante tant que P3 tient)

« `consulter` peut-elle rendre dans son enveloppe de succès, hors de `resultat`, le compte qu'elle a imposé (`compte_impose`), et la Passerelle n8n le transmettre inchangé ? » Si oui, le module le compare à `entree.compte` et le contrôle en retour est rétabli.

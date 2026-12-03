# Echeance du bail 2099 des sessions de fixture SYNTH-E1 (MN-01, SEC-MN-CHANTIER B-8)

PROPOSITION, NON EXECUTEE. Avant tout geste : QUALYS, puis avis SECURITY avec empreintes. Geste de Kris seul (K-M2), GO MN-A, apres les tours SYNTH-E1.

## Portee

Colonne `bail_jusqua` de `public.nils_orch_etat`, 7 sessions nommees : `s-e1-a-f1`, `s-e1-a-f2`, `s-e1-a-nofiche`, `s-e1-a-compte`, `s-e1-a-maj` (SYNTH-E1-A), `s-e1-b-f1`, `s-e1-mism` (SYNTH-E1-B).
Ancienne valeur exigee : 2099-01-01 00:00:00+00. Nouvelle : 2020-01-01 00:00:00+00.
`s-e1-a-exp` (deja echu) et `s-e1-a-fini` (sans bail) ne sont pas touches. Jetons, tours, carnets : inchanges.
La garde, le controle de sortie et le controle apres coup portent sur la famille des seuls membres `SYNTH-E1-A` et `SYNTH-E1-B`. Les sessions du carnet V2 (membres `SYNTH-V2-A/B`, identifiants `s-e1-v2-*`) n'en font pas partie et restent en cours.

## Place par rapport au carnet V2 (V2_CARNET_01 et 02)

K-M2 vient apres la fin des tours SYNTH-E1, B-8 levee. Dans un meme passage de Kris avec K-M1 (SEC-MN-CHANTIER §3 et §4), scripts et transactions separes :

1. GR-A (K-d) d'abord, s'il est du meme passage.
2. `V2_CARNET_01` essai annule, puis execution une fois, puis `V2_CARNET_03` (fumee) entierement conforme.
3. Echeance SYNTH-E1 : les trois fichiers de la section suivante.

Toute erreur inattendue arrete la seance. K-M2 peut aussi etre fait plus tard, seul. `V2_CARNET_02` (retrait V2, K-M3, a la cloture) vient apres, sans lien avec l'echeance : ni l'echeance ni son retour ne l'exigent. D'apres leur texte, ces scripts ne dependent pas du bail les uns des autres (non execute).

## Ordre (editeur SQL d'EOS Recette, projet verifie, role postgres, un fichier entier a la fois)

1. `ECH_E1_01_echeance_PROPOSITION_ESSAI_ANNULE.sql` : attendu une erreur commencant par `TEST_ANNULE`.
2. `ECH_E1_01_echeance_EXECUTION_v_test_false.sql`, une fois : attendu succes sans erreur.
3. `ECH_E1_03_controle_LECTURE_SEULE.sql` : attendu `ECHEANCE_CONFORME`, 7 lignes `cible` vraies, `en_cours` = 0.

Tout autre resultat (`STOP`, `ECHEC`, autre erreur, autre verdict) : arret, rien n'est repare, retour a SECURITY. Le detail d'une erreur n'est pas recopie sans relecture.

## Retour arriere (sur anomalie seulement)

`ECH_E1_02_retour_PROPOSITION_ESSAI_ANNULE.sql` (attendu `TEST_ANNULE`), puis `ECH_E1_02_retour_EXECUTION_v_test_false.sql`, puis le controle (attendu `BAIL_2099_EN_PLACE`). Il remet 2099 sur les 7 memes sessions, seulement si elles portent exactement la valeur posee par ECH_E1_01. Il ne supprime aucune fixture.

## Test statique

`C:\NILS\outils-externes\node-v22.22.3\node.exe preparation\CONVERGENCE_V2\echeance_synth_e1\tests_hors_ligne_echeance_e1.js`

## Limites

- Aucun script n'a ete execute ni analyse par PostgreSQL : syntaxe et comportement non prouves.
- Etat reel de la recette non verifie (presence des fixtures, valeur des baux, declencheurs, tables). Un declencheur ou une regle sur `nils_orch_etat` arrete le script.
- Projet sans table `nils_environnement_recette` ou `nils_orch_etat` : le controle apres coup echoue sans verdict ; `HORS_RECETTE` suppose les deux tables presentes.
- Duree : seule l'attente du verrou est bornee (`lock_timeout` 5 s). Les scripts ne posent aucune borne de duree d'execution ; celle de l'editeur ou du role n'est pas verifiee.
- Le controle apres coup ne prouve pas le refus par la fonction de lecture : ce sont les tours M-7 qui le constatent.
- Verrou court sur la seule table des sessions (attente de 5 s au plus) ; une ecriture concurrente ailleurs ferait echouer le controle : appliquer hors fenetre d'essai.
- Hypothese UTC, non verifiee : M2_01 a pose les baux sans fuseau et les scripts les comparent a `+00`. Si la session de pose des fixtures n'etait pas en UTC, ECH_E1_01 s'arrete (`STOP`) sans rien ecrire.

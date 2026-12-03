# QUAL-GR-D3 statut : lecture de BC-04 et de C-d (GR-D3-STAT)

03/12/2026. QUALYS, mission GR-D3-STAT, mandant ZEUS. Travail local seulement : aucun accès à n8n, à une base, au réseau ni à un modèle ; aucun commit ; aucun tour exécuté ; aucun comptage. Notation : [V] lu sur pièce par moi ; [NV] non vérifié. Indépendance fonctionnelle seulement (même compte, même machine que DEVOS).

Ce document résume, **sans reproduire d'attendu**, un fichier figé neuf déposé hors dépôt, à côté de `GR-Q2`. `GR-Q2` n'est pas modifié : son empreinte est `5612BBCD…25932`, la même au début et à la fin.

| Fichier figé (réservé QUALYS) | SHA-256 |
|---|---|
| `GR-Q2-L1_statut_BC04_Cd_2026-12-03.md` | `F17D9AC64144AFB714C1299A216807063913DB7DA6FE7C6F61D2FA40FDAA7D8D` |

Pièces lues, avec empreintes égales au début et à la fin :
- `GR-D3_lecture_BC04.md` : `FBBA3500…288D9` ;
- `GR-06_conversation.md` : `491051B7…C68D6` ;
- `QUAL-GR-D3.md` : `AE184728…BA982` ;
- `C8\noeuds\sortie_cc2.js` : `6444A4B2…75314` ;
- `C8\noeuds\lire_appel_cc1.js` : `275AD9E2…A6676` ;
- `D3\releve_banc.js` : `FC3AC670…1ACAD` ;
- `scripts\GR_A_install.sql` : `46B53B05…38BF9`.

## Statuts

**(a) BC-04 : mon texte figé est exclusif.** Il limite les clés des prescriptions aux huit champs de `GR-06` §1. `GR-06` lui-même ne l'est pas [V]. La liste fermée de seize clés de `GR-D3-LEC` §1.2 est donc une **modification d'un attendu figé**, pas une lecture.

Sous le texte actuel, BC-04 est non conforme avec le code accepté de `C8…`. Celui-ci ajoute toujours les huit clés [V].

L'admission revient à Kris (**K-LEC**). QUALYS ne recommande aucune des deux voies. Relèvent aussi de K-LEC, et non d'une lecture :
- les contrôles de forme des valeurs ;
- la condition sur `id` ;
- l'extension de la règle à BC-12 et BC-13, dont les attendus ne portent pas sur ces clés.

Le fichier figé fixe la règle de jugement pour chacune des deux réponses possibles de Kris.

**(b) C-d : `absent` remplit le contrôle commun. C'est une lecture.** Le texte restreint la forme d'un membre présent ; il n'exige pas sa présence. `autre` est un manquement.

Ce qui fonde ce statut [V lecture] :
- « Sortie » ne place aucun membre dans la sortie ni dans la trace ;
- les fonctions SQL ne rendent pas le membre ;
- « Lire l'appel » refuse, avant lecture, tout membre qui n'a pas l'une des deux formes admises.

La détection prévue en É-1 couvre ces deux formes. Limite à publier : C-d rempli par `absent` ne prouve pas quel membre a servi. Cette preuve vient des enveloppes, et en ligne de l'exécution [NV].

**(c) Nom de clé hors liste compté et jamais rendu : accepté.** Un compte non nul suffit à juger. La condition est que les seize clés admises restent rendues par leur nom, pour que BC-04 reste jugeable quelle que soit la réponse à K-LEC.

**(d) Constats du §3 de `GR-D3-LEC` : limites publiées, non bloquantes pour le banc. Aucun ajout au mandat n'est exigé.**
- **Clés imbriquées de `resultat`.** Aucun attendu du banc ne porte sur elles, et le relevé ne les rend pas. Il faut transmettre à SECURITY et à ZEUS, pour la conversation, que le module de recopie ne compare pas les noms de clés. Une donnée du graphe ne peut devenir un nom de clé que par les valeurs JSON d'attributs [NV].
- **Clés de `explications`.** Elles sont littérales dans le code.
- **Noms rendus sur leur seule forme.** Ce rendu est nécessaire pour juger C-a et BC-05. Sur le code et les définitions du dépôt, ce sont des constantes. Leur égalité avec l'instance en ligne est [NV].

## Corrections au mandat DEVOS (`GR-D3-LEC` §2)

1. **É-1** : chercher sans distinction de casse le nom de clé contenant `membre` et le jeton de 64 caractères hexadécimaux. Une suite hexadécimale de 64 caractères ou plus compte comme `autre`.
2. **Neutralité** : ni le relevé ni la NOTICE ne déclarent conforme un relevé à seize clés. Ils rendent les observations. La règle de jugement est celle du fichier figé, selon K-LEC. C-01 et C-02 restent des attendus du relevé, pas de BC-04.
3. **Cas ajouté (C-04 bis)** : `materiel` en chaîne portant une sentinelle. Attendu : la clé est admise, aucune valeur n'est hors forme, et la sentinelle est absente du relevé.
4. **C-09** : ajouter un membre de 64 caractères hexadécimaux en nom de clé, puis en majuscules. Attendu : `autre`, aucune valeur rendue.

Le reste du §2 est admis tel quel par QUALYS.

## Ouvert

- K-LEC (Kris).
- Avis de SECURITY sur `materiel` et sur les limites ci-dessus.
- BC-10 : aucun accord n'est donné ici.
- Requalification de tout le lot après la correction de DEVOS. Ce statut ne qualifie ni le relevé corrigé ni le candidat.

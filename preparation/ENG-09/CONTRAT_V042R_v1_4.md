# ENG-09 — Contrat du candidat v0.4.2-r, version 1.4 : « et » en tête ne rompt pas seul le fil technique (lot C)

- **Version** : v1.4, 02/12/2026. **Auteur** : ATHÉNA. **Mandant** : ZEUS (mission ENG-05-v1.4, GO 3, D-122, D-123). **Statut** : proposé, non gelé.
- **Versions antérieures** : v1 à v1.3 restent en place et font foi pour tout ce qui n'est pas remplacé ici.
- **Lu** : v1 §5.1 et §9 ; v1.1 §4 ; v1.2 §3 ; v1.3 ; ENG-05 v1.3 §6 ; CS l. 214 ; `DECISIONS.md` D-121 à D-123. Aucune commande ni test exécuté.

## 1. Contradiction corrigée (v1 §5.1)

La v1 définit la rupture par « un changement de sujet explicite (recopie CS l. 214) ». CS l. 214 compte « et … » en tête comme un changement. « Et elles tournent encore à droite » romprait donc le fil : le message court ne serait plus lu comme une suite, et NILS oublierait ce que le joueur vient de dire.

## 2. Règle (maillons 1 (d) et 2)

Pour le **lot C seulement**, « changement de sujet explicite » désigne les marqueurs forts, sur le texte normalisé :

- en tête : `^ (sinon |autre chose|changeons|parlons|au fait|rien a voir)` ;
- n'importe où : ` (autre question|autre sujet) `.

C'est une copie **modifiée** de CS l. 214 (sans `et `), à déclarer comme telle avec sa ligne source. Elle est identique à la liste des marqueurs forts d'ENG-05 v1.3 (A-2).

- « et » en tête ne rompt jamais seul. Un autre secteur nommé, un marqueur fort, une clôture ou une émotion sans demande technique rompent, comme avant.
- « et » en tête, sans secteur nommé, avec une compétence autre qu'EOS retenue par « (base) » : le fil est conservé (TX-4), mais à ce tour `reponse_a: null` et S-5 ne s'applique pas.
- La règle vaut partout où le lot C lit le fil : réponse courte, messages précédents (RK-4 a′, RK-6, RK-7), sortie en mémoire d'ENG-05 v1.3 §6.

## 3. Compatibilité avec l'étape 1

- La règle est codée dans le module neuf `comprehension_v04.js` (étape 2), sous `comprehension_v04`.
- **Aucun changement du comportement de l'étape 1 qualifiée.** CS gelé et la recopie de CS l. 214 dans `debrief_v04.js` (l. 72) ne sont pas touchés. Aucun drapeau, aucune trace, aucune empreinte de bloc ne change du fait de cette v1.4.
- Le candidat **`0da0d185…` ne doit pas changer avant son import** : L0 attend l'étape 12 ter (D-121). L'étape 2 produit un candidat distinct, avec sa propre empreinte ; DEVOS déclare tout écart avec l'étape 1.

## 4. Critère et tests (lot C)

**Critère CL-1** : aux fixtures TC-43 à TC-46, 100 % des attendus ; drapeau `comprehension_v04` éteint, aucun écart avec l'étape 1 ; tests de l'étape 1 verts sans attendu modifié par cette règle.

| N° | Cas | Attendu |
|---|---|---|
| TC-43 | Fil `depart_driver` ; « et elles tournent encore à droite » | fil conservé ; message court lu comme une suite ; message précédent du fil toujours lisible |
| TC-44 | Fil putting ; « et mon bunker ? » | fil putting rompu ; nouveau fil `bunker`, source `message` ; aucun message d'avant la rupture n'est lu |
| TC-45 | « sinon … », « au fait … », « … autre question … » | fil rompu |
| TC-46 | Fil putting ; « et » en tête avec une compétence `calendrier`, sans secteur | fil conservé ; `reponse_a: null` ; S-5 non appliquée |

Les messages sont des intentions de cas ; les fixtures restent synthétiques. QUALYS vérifie en mutation que le rétablissement de `et ` dans la liste fait échouer TC-43.

## 5. Dépendances

- **DEVOS** (L0) : §2 et TC-43 à TC-46 ; effort [H] inclus dans le lot C, +0,1 j.
- **QUALYS** : CL-1 ; non-régression de l'étape 1.
- **ZEUS** : transmettre à DEVOS et QUALYS ; maintenir L0 après l'import. Aucun nouvel arbitrage de Kris : aucune ligne d'avenant ni capacité nouvelle.

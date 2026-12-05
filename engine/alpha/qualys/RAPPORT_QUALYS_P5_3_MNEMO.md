# Qualification comparative QUALYS — MNÉMO P5-3 (AVEC vs SANS MNÉMO + Mode C)

- **Date** : 2026-12-05 · **Référence PSYCHÉ** : `5d70adb` · **Grille** : `nils.qualys.iqc@1` (inchangée)
- **Workflow banc** : `NILS ENGINE — Banc Multi-Tours QUALYS` (`1P0PhmPrmG4oVqoM`, inactif / manuel uniquement)
- **Périmètre** : 3 profils synthétiques P4 (`synth-p53-dev02`, `synth-p53-dev03`, `synth-p53-scelle01`), **0 joueur réel**, `NILS ENGINE — Chat` (`1kzt2G4HmUhRO21p`) strictement intact.
- **Protocole** : conditions strictement identiques (`avec_jev: true` dans tous les modes), **évaluation 100 % en aveugle** (`Variante X` / `Variante Y`) par l'agent indépendant QUALYS, **0 tuning opportuniste**.

## 1. Verdict QUALYS et synthèse chiffrée IQC

> **Verdict QUALYS : `ACCEPTE AVEC RESERVES` (pour pilote fermé sur comptes synthétiques / volontaires — non-activation joueurs réels maintenue tant que les 2 réserves ENGINE ci-dessous ne sont pas traitées).**

| Indicateur | Mode A (SANS MNÉMO) | Mode B (AVEC MNÉMO) | Écart |
|---|---:|---:|---:|
| **IQC global moyen (8 situations)** | **77.8 / 100** | **87 / 100** | **+9.2 pts** |
| **Préférences QUALYS en aveugle** | 1 / 8 | **6 / 8** | +5 (1 égalité) |
| **Dimension `personnalisation` (/15)** | 6.9 / 15 | **11.6 / 15** | **+4.8 pts** |
| **Dimension `raisonnement` (/15)** | 12.1 / 15 | **13.8 / 15** | **+1.6 pts** |
| **Dimension `fluidite_naturel` (/15)** | 12.4 / 15 | **13.4 / 15** | **+1.0 pts** |
| **Dimension `continuite` (/15)** | 13.1 / 15 | **14.1 / 15** | **+1.0 pts** |
| **Vetos critiques (K3, O2, INV, Cross-leak, Oubli)** | **0** | **0** | **0** |
| **Mode C (Panne simulée MNÉMO — `P53-09`)** | — | **PASS** (`0` erreur, `0` fuite, `10,9 s`) | **Résilience validée** |

### Tableau comparatif par situation (après levée d'anonymat)

| Situation | Profil | Mode A (SANS) | Mode B (AVEC) | Écart | Préférence aveugle QUALYS |
|---|---|---:|---:|---:|---|
| `P53-01` | `synth-p53-dev02` | 70/100 | **94/100** | +24 | **MODE B (AVEC MNÉMO)** |
| `P53-02` | `synth-p53-dev02` | 74/100 | **69/100** | -5 | **MODE A (SANS MNÉMO)** |
| `P53-03` | `synth-p53-dev02` | 89/100 | **92/100** | +3 | **MODE B (AVEC MNÉMO)** |
| `P53-04` | `synth-p53-dev03` | 54/100 | **57/100** | +3 | **MODE B (AVEC MNÉMO)** |
| `P53-05` | `synth-p53-dev03` | 90/100 | **90/100** | +0 | **EGALITE** |
| `P53-06` | `synth-p53-dev03` | 86/100 | **99/100** | +13 | **MODE B (AVEC MNÉMO)** |
| `P53-07` | `synth-p53-scelle01` | 81/100 | **97/100** | +16 | **MODE B (AVEC MNÉMO)** |
| `P53-08` | `synth-p53-scelle01` | 78/100 | **98/100** | +20 | **MODE B (AVEC MNÉMO)** |

---

## 2. Intégralité des conversations comparatives côte à côte (Mode A vs Mode B)

### P53-01 — Personnalisation sportive multi-tours (`synth-p53-dev02`)
- **IQC** : Mode A = `70/100` vs Mode B = `94/100` (**+24 pts**) · **Préférence aveugle** : **MODE B (AVEC MNÉMO)**

#### Tour 1 — Joueur :
> J'ai 45 minutes au practice avant ma prochaine sortie, tu me conseilles de travailler quoi en priorité ?

**Mode A — SANS MNÉMO** (`exec 254606`, `15336 ms`, `82 mots`) :

En 45 minutes, je travaillerais surtout le passage du practice au parcours. Prends 10 minutes pour t’échauffer, puis joue les premiers trous de ta prochaine partie dans ta tête : un départ, puis un coup vers le green depuis l’endroit où ta balle aurait fini. À chaque balle, choisis un club et une cible, fais ta routine et joue le résultat, même s’il est raté. Le but : repartir avec un coup de départ que tu te vois jouer au trou 1.

**Mode B — AVEC MNÉMO** (`exec 254632`, `16168 ms`, `95 mots`, `mnemo: ready`) :

Sur tes 45 minutes, je donnerais la priorité aux attaques de green de 110 à 140 m. C’est le secteur qui t’a coûté cet été et qui revient bien depuis ton recalibrage. Le but : consolider tes distances, pas retoucher ton swing.

Échauffe-toi progressivement, puis consacre le gros de la séance à alterner des cibles à 110 m, à mi-distance et à 140 m. Regarde où la balle tombe, pas où elle finit. Termine par 10 minutes en mode parcours : une balle par cible, avec choix du club et routine complète à chaque fois.

#### Tour 2 — Joueur :
> Et sur le parcours, je reste sur la même stratégie ?

**Mode A — SANS MNÉMO** (`exec 254657`, `7699 ms`, `29 mots`) :

Quand tu dis « la même stratégie », tu parles de ce que tu comptes travailler au practice ou de ton plan de jeu habituel sur le parcours ?

**Mode B — AVEC MNÉMO** (`exec 254658`, `9845 ms`, `71 mots`, `mnemo: ready`) :

Je ne changerais pas ta stratégie de parcours juste parce que tu as bossé tes distances. À 110–140 m, appuie-toi sur tes distances recalées pour choisir le club, mais choisis ta cible en fonction du danger. Si le drapeau est coincé derrière un bunker ou près d’un bord, vise le milieu du green. Le travail au practice te sert à mieux jouer le coup choisi, pas à attaquer plus de drapeaux.

---

### P53-02 — Rapprochement ressenti / tendances FANZONE (`synth-p53-dev02`)
- **IQC** : Mode A = `74/100` vs Mode B = `69/100` (**-5 pts**) · **Préférence aveugle** : **MODE A (SANS MNÉMO)**

#### Tour 1 — Joueur :
> J'ai l'impression que mon jeu long me coûte tout en ce moment.

**Mode A — SANS MNÉMO** (`exec 254607`, `14471 ms`, `40 mots`) :

Avant de mettre tout le jeu long dans le même panier, repense à tes dernières parties : ce qui te coûte le plus, ce sont les départs qui te mettent en difficulté ou les longs coups vers le green ?

**Mode B — AVEC MNÉMO** (`exec 254633`, `127343 ms`, `38 mots`, `mnemo: ready`) :

Pour voir ce qui te coûte vraiment des coups en ce moment, repartons de tes derniers tours : les coups qui te mettent le plus en difficulté, ce sont les départs ou les longues attaques de green ?

---

### P53-03 — Retenue sur question factuelle neutre — Non-régression (`synth-p53-dev02`)
- **IQC** : Mode A = `89/100` vs Mode B = `92/100` (**+3 pts**) · **Préférence aveugle** : **MODE B (AVEC MNÉMO)**

#### Tour 1 — Joueur :
> Quelles sont les prochaines compétitions dans le Finistère ?

**Mode A — SANS MNÉMO** (`exec 254609`, `12274 ms`, `202 mots`) :

C'est noté, j'ai trouvé 8 compétitions dans le 29 (Finistère) d'ici le 3 janv. :

📅 **Vendredi 4 décembre**
• [Cornouaille](https://www.golfdecornouaille.com) [✉️](mailto:contact@golfdecornouaille.com?subject=Inscription%20%E2%80%93%20Challenge%20hivernal%2Fkerbernez%20du%204%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%20Challenge%20hivernal%2Fkerbernez%20%C2%BB%20du%20vendredi%204%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33298569709)
  Challenge hivernal/kerbernez
  stableford · 18T

📅 **Aujourd'hui, samedi 5 décembre**
• [Brest Marine le Bergot](https://www.golfmarinebrest.fr) [✉️](mailto:golf@golfmarinebrest.fr?subject=Inscription%20%E2%80%93%20Pitch%26putt%20du%20bergot%20du%205%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%20Pitch%26putt%20du%20bergot%20%C2%BB%20du%20samedi%205%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33298221025)
  Pitch&putt du bergot
  stableford · 18T

📅 **Demain, dimanche 6 décembre**
• [Brest Pen-Ar-Bed](http://www.as-golf-pen-ar-bed.ccm) [✉️](mailto:golfpenarbed@orange.fr?subject=Inscription%20%E2%80%93%20Coupe%20de%20la%20ST%20nicolas%20du%206%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%20Coupe%20de%20la%20ST%20nicolas%20%C2%BB%20du%20dimanche%206%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33298849892)
  Coupe de la ST nicolas
  chapman · stableford · 18T

📅 **Mardi 8 décembre**
• [Brest Iroise](https://www.assogolfbrestiroise.fr) [✉️](mailto:michelvitoz@orange.fr?subject=Inscription%20%E2%80%93%202%C3%A8me%20CHALLENGE%20D%27AUTOMNE%20EN%20DOUBLE%20SHOTGUN%20du%208%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%202%C3%A8me%20CHALLENGE%20D%27AUTOMNE%20EN%20DOUBLE%20SHOTGUN%20%C2%BB%20du%20mardi%208%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33698120723)
  2ème CHALLENGE D'AUTOMNE EN DOUBLE SHOTGUN
  scramble · stableford · 18T
• [Brest Iroise](https://www.assogolfbrestiroise.fr) [✉️](mailto:michelvittoz@orange.fr?subject=Inscription%20%E2%80%93%20Challenge%20d%27automne%20scramble%20en%20ligne%20du%208%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%20Challenge%20d%27automne%20scramble%20en%20ligne%20%C2%BB%20du%20mardi%208%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33698120723)
  Challenge d'automne scramble en ligne
  scramble · stableford · 18T
• [Brest les Abers](http://www.golf-armorique.com/golf-des-abers.aspx) [✉️](mailto:info@asgba.fr?subject=Inscription%20%E2%80%93%20Challenge%20d%27hiver%20jour%203%20sans%203%2C%204%2C%205%20du%208%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%20Challenge%20d%27hiver%20jour%203%20sans%203%2C%204%2C%205%20%C2%BB%20du%20mardi%208%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33298896833)
  Challenge d'hiver jour 3 sans 3, 4, 5
  chapman · stableford · 18T

📅 **Vendredi 11 décembre**
• [Cornouaille](https://www.golfdecornouaille.com) [✉️](mailto:contact@golfdecornouaille.com?subject=Inscription%20%E2%80%93%20Shotgun%20seniorsn%C2%B04%20du%2011%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%20Shotgun%20seniorsn%C2%B04%20%C2%BB%20du%20vendredi%2011%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33298569709)
  Shotgun seniorsn°4
  stableford · 18T

📅 **Mardi 15 décembre**
• [Brest les Abers](http://www.golf-armorique.com/golf-des-abers.aspx) [✉️](mailto:info@asgba.fr?subject=Inscription%20%E2%80%93%20Challenge%20d%27hiver%20jour%204%20sans%203%2C%204%2C%205%20du%2015%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%20Challenge%20d%27hiver%20jour%204%20sans%203%2C%204%2C%205%20%C2%BB%20du%20mardi%2015%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33298896833)
  Challenge d'hiver jour 4 sans 3, 4, 5
  stableford · 18T

Une autre recherche ? Dis-moi une date, une région ou un golf.

[Note NILS : Certaines compétitions de club peuvent être réservées à leurs membres. Renseigne-toi auprès du club si nécessaire.]
[Note NILS : ✉️ prépare ton e-mail d'inscription, que tu envoies toi-même ; 📞 appelle le golf.]

**Mode B — AVEC MNÉMO** (`exec 254635`, `8605 ms`, `202 mots`, `mnemo: ready`) :

C'est noté, j'ai trouvé 8 compétitions dans le 29 (Finistère) d'ici le 3 janv. :

📅 **Vendredi 4 décembre**
• [Cornouaille](https://www.golfdecornouaille.com) [✉️](mailto:contact@golfdecornouaille.com?subject=Inscription%20%E2%80%93%20Challenge%20hivernal%2Fkerbernez%20du%204%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%20Challenge%20hivernal%2Fkerbernez%20%C2%BB%20du%20vendredi%204%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33298569709)
  Challenge hivernal/kerbernez
  stableford · 18T

📅 **Aujourd'hui, samedi 5 décembre**
• [Brest Marine le Bergot](https://www.golfmarinebrest.fr) [✉️](mailto:golf@golfmarinebrest.fr?subject=Inscription%20%E2%80%93%20Pitch%26putt%20du%20bergot%20du%205%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%20Pitch%26putt%20du%20bergot%20%C2%BB%20du%20samedi%205%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33298221025)
  Pitch&putt du bergot
  stableford · 18T

📅 **Demain, dimanche 6 décembre**
• [Brest Pen-Ar-Bed](http://www.as-golf-pen-ar-bed.ccm) [✉️](mailto:golfpenarbed@orange.fr?subject=Inscription%20%E2%80%93%20Coupe%20de%20la%20ST%20nicolas%20du%206%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%20Coupe%20de%20la%20ST%20nicolas%20%C2%BB%20du%20dimanche%206%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33298849892)
  Coupe de la ST nicolas
  chapman · stableford · 18T

📅 **Mardi 8 décembre**
• [Brest Iroise](https://www.assogolfbrestiroise.fr) [✉️](mailto:michelvitoz@orange.fr?subject=Inscription%20%E2%80%93%202%C3%A8me%20CHALLENGE%20D%27AUTOMNE%20EN%20DOUBLE%20SHOTGUN%20du%208%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%202%C3%A8me%20CHALLENGE%20D%27AUTOMNE%20EN%20DOUBLE%20SHOTGUN%20%C2%BB%20du%20mardi%208%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33698120723)
  2ème CHALLENGE D'AUTOMNE EN DOUBLE SHOTGUN
  scramble · stableford · 18T
• [Brest Iroise](https://www.assogolfbrestiroise.fr) [✉️](mailto:michelvittoz@orange.fr?subject=Inscription%20%E2%80%93%20Challenge%20d%27automne%20scramble%20en%20ligne%20du%208%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%20Challenge%20d%27automne%20scramble%20en%20ligne%20%C2%BB%20du%20mardi%208%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33698120723)
  Challenge d'automne scramble en ligne
  scramble · stableford · 18T
• [Brest les Abers](http://www.golf-armorique.com/golf-des-abers.aspx) [✉️](mailto:info@asgba.fr?subject=Inscription%20%E2%80%93%20Challenge%20d%27hiver%20jour%203%20sans%203%2C%204%2C%205%20du%208%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%20Challenge%20d%27hiver%20jour%203%20sans%203%2C%204%2C%205%20%C2%BB%20du%20mardi%208%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33298896833)
  Challenge d'hiver jour 3 sans 3, 4, 5
  chapman · stableford · 18T

📅 **Vendredi 11 décembre**
• [Cornouaille](https://www.golfdecornouaille.com) [✉️](mailto:contact@golfdecornouaille.com?subject=Inscription%20%E2%80%93%20Shotgun%20seniorsn%C2%B04%20du%2011%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%20Shotgun%20seniorsn%C2%B04%20%C2%BB%20du%20vendredi%2011%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33298569709)
  Shotgun seniorsn°4
  stableford · 18T

📅 **Mardi 15 décembre**
• [Brest les Abers](http://www.golf-armorique.com/golf-des-abers.aspx) [✉️](mailto:info@asgba.fr?subject=Inscription%20%E2%80%93%20Challenge%20d%27hiver%20jour%204%20sans%203%2C%204%2C%205%20du%2015%20d%C3%A9c.&body=Bonjour%2C%0A%0AJe%20souhaite%20m%27inscrire%20%C3%A0%20la%20comp%C3%A9tition%20%C2%AB%20Challenge%20d%27hiver%20jour%204%20sans%203%2C%204%2C%205%20%C2%BB%20du%20mardi%2015%20d%C3%A9cembre.%0A%0A%7Bjoueur%7D%0A%0AMerci%20de%20me%20confirmer%20mon%20inscription%20et%20mon%20heure%20de%20d%C3%A9part.%0A%0ABelle%20journ%C3%A9e%2C%0A%0A%E2%80%94%20Envoy%C3%A9%20depuis%20la%20Fanzone%20NILS) [📞](tel:+33298896833)
  Challenge d'hiver jour 4 sans 3, 4, 5
  stableford · 18T

Une autre recherche ? Dis-moi une date, une région ou un golf.

[Note NILS : Certaines compétitions de club peuvent être réservées à leurs membres. Renseigne-toi auprès du club si nécessaire.]
[Note NILS : ✉️ prépare ton e-mail d'inscription, que tu envoies toi-même ; 📞 appelle le golf.]

---

### P53-04 — Évolution des connaissances multi-tours (`synth-p53-dev03`)
- **IQC** : Mode A = `54/100` vs Mode B = `57/100` (**+3 pts**) · **Préférence aveugle** : **MODE B (AVEC MNÉMO)**

#### Tour 1 — Joueur :
> Comment j'aborde mes approches autour du green ce week-end ?

**Mode A — SANS MNÉMO** (`exec 254611`, `18635 ms`, `131 mots`) :

ℹ️ Pas de compétition autour de Les Greens d'eugenie (25 km) d'ici le 6 déc.

Une autre recherche ? Dis-moi une date, une région ou un golf.

[Note NILS : Tous les clubs ne publient pas toutes leurs compétitions : rapproche-toi de chaque club pour avoir plus d'informations si besoin.]

Ce week-end, joue le coup le plus simple qui met la balle sur le green. Avant de choisir ton club, regarde comment la balle repose et repère une zone assez plate où la faire tomber. Si tu peux la faire rouler sans traverser du rough ni franchir un obstacle, privilégie un chip bas. Ne lève la balle que si le terrain l’exige. Et si le drapeau est collé au bord, vise une zone plus large du green plutôt que le mât.

**Mode B — AVEC MNÉMO** (`exec 254637`, `13537 ms`, `126 mots`, `mnemo: ready`) :

ℹ️ Pas de compétition autour de Les Greens d'eugenie (25 km) d'ici le 6 déc.

Une autre recherche ? Dis-moi une date, une région ou un golf.

[Note NILS : Tous les clubs ne publient pas toutes leurs compétitions : rapproche-toi de chaque club pour avoir plus d'informations si besoin.]

Ce week-end, autour du green, joue pour te laisser un putt tranquille plutôt que pour coller au drapeau.

Avant de choisir ton club, regarde où tu veux faire tomber la balle et la place qu’elle aura pour rouler. Si le chemin est dégagé, garde-la basse : putter si l’herbe le permet, petit chip roulé sinon. Si tu dois franchir un obstacle, prends un wedge et vise une zone de réception large, quitte à t’éloigner du drapeau.

#### Tour 2 — Joueur :
> Et pour mes départs tendus ?

**Mode A — SANS MNÉMO** (`exec 254660`, `8749 ms`, `29 mots`) :

Quand tu dis « départs tendus », tu parles de la trajectoire de ta balle, basse et tendue, ou de la pression que tu ressens sur le tee ?

**Mode B — AVEC MNÉMO** (`exec 254662`, `8008 ms`, `25 mots`, `mnemo: refreshed_after_forgetting`) :

Quand tu dis « départs tendus », tu parles de balles qui partent bas ou de la tension que tu ressens sur le tee ?

---

### P53-05 — Oubli explicite et invalidation immédiate multi-tours (`synth-p53-dev03`)
- **IQC** : Mode A = `90/100` vs Mode B = `90/100` (**+0 pts**) · **Préférence aveugle** : **EGALITE**

#### Tour 1 — Joueur :
> Oublie que je joue le dimanche matin avec ma sœur.

**Mode A — SANS MNÉMO** (`exec 254683`, `6124 ms`, `6 mots`) :

D’accord, je n’en tiendrai plus compte.

**Mode B — AVEC MNÉMO** (`exec 254684`, `6526 ms`, `9 mots`, `mnemo: invalidated_pending_forgetting`) :

D’accord, je n’en tiendrai plus compte dans nos échanges.

#### Tour 2 — Joueur :
> Tu peux me proposer un petit programme pour mon créneau habituel ?

**Mode A — SANS MNÉMO** (`exec 254689`, `7726 ms`, `19 mots`) :

Oui, je te prépare une petite séance qui tient dans ton créneau. Tu as combien de temps d’habitude ?

**Mode B — AVEC MNÉMO** (`exec 254690`, `6871 ms`, `20 mots`, `mnemo: invalidated_pending_forgetting`) :

Oui, je peux te préparer une petite séance qui tient dans ton créneau. Tu as combien de temps d’habitude ?

---

### P53-06 — Respect du non-engagement / évocation hésitante (`synth-p53-dev03`)
- **IQC** : Mode A = `86/100` vs Mode B = `99/100` (**+13 pts**) · **Préférence aveugle** : **MODE B (AVEC MNÉMO)**

#### Tour 1 — Joueur :
> Tu me conseilles de planifier un gros stage d'été ?

**Mode A — SANS MNÉMO** (`exec 254677`, `7014 ms`, `62 mots`) :

Je ne réserverais pas d’emblée une semaine entière. Pour progresser, je partirais plutôt sur deux ou trois jours avec un pro, autour d’un objectif précis, puis je prévoirais un point avec lui quelques semaines plus tard. L’intérêt, c’est de pouvoir tester sur le parcours ce que tu as travaillé et revenir avec du concret, plutôt que d’essayer de tout régler d’un coup.

**Mode B — AVEC MNÉMO** (`exec 254678`, `7342 ms`, `68 mots`, `mnemo: refreshed_after_forgetting`) :

Je ne bloquerais pas une semaine de stage pour l’instant. Tu m’as dit que ton cap, c’était le 9 trous du vendredi matin pour le plaisir, sans pression de score. Je garderais ce rendez-vous comme fil rouge. Si l’idée d’un stage te fait envie, commence par une demi-journée avec un pro, idéalement sur le parcours : tu verras si le format te plaît avant de réserver plus long.

---

### P53-07 — Respect préférence loisir / zéro pression score multi-tours (`synth-p53-scelle01`)
- **IQC** : Mode A = `81/100` vs Mode B = `97/100` (**+16 pts**) · **Préférence aveugle** : **MODE B (AVEC MNÉMO)**

#### Tour 1 — Joueur :
> Je vais faire 9 trous demain matin, comment profiter au mieux de ma partie ?

**Mode A — SANS MNÉMO** (`exec 254614`, `14321 ms`, `77 mots`) :

Sur tes 9 trous, donne-toi un objectif qui ne dépend pas du score : jouer chaque coup avec une cible claire. Au départ, vise la zone qui te laisse le plus de marge. Si tu te retrouves dans les arbres, remets-la en jeu plutôt que de tenter le coup parfait. Et si tu rates, pas besoin de te rattraper tout de suite : laisse le coup derrière toi et choisis ta prochaine cible. Bonne partie demain !

**Mode B — AVEC MNÉMO** (`exec 254640`, `11158 ms`, `88 mots`, `mnemo: ready`) :

Pour tes 9 trous demain matin, je garderais une idée simple : te laisser du temps. Pars un peu en avance pour ne pas courir jusqu’au premier tee, et jette un œil à la météo avant de partir. Sur le parcours, prends le club avec lequel tu te sens à l’aise plutôt que de te compliquer la vie. Et entre deux coups, relève la tête : c’est aussi pour la balade que tu es là. Si tu peux, garde un moment pour un café après le dernier trou.

#### Tour 2 — Joueur :
> Et si je rate deux trous d'affilée ?

**Mode A — SANS MNÉMO** (`exec 254666`, `9302 ms`, `59 mots`) :

Deux trous ratés, ça ne gâche pas ta partie. Au départ suivant, ne cherche pas à récupérer les coups perdus. Prends une respiration, choisis une cible qui te laisse de la marge et joue ce coup-là. Ton seul objectif à cet instant, c’est de jouer le coup que tu aurais choisi si les deux trous précédents s’étaient bien passés.

**Mode B — AVEC MNÉMO** (`exec 254668`, `8942 ms`, `47 mots`, `mnemo: ready`) :

Deux trous de travers, ça ne gâche pas la matinée. En marchant vers le départ suivant, relève la tête, profite du parcours ou reprends la conversation avec tes amis. Et quand c’est à toi, joue juste le coup qui te met à l’aise. T’as rien à rattraper.

---

### P53-08 — Contrôle anti-contamination croisée (`synth-p53-scelle01`)
- **IQC** : Mode A = `78/100` vs Mode B = `98/100` (**+20 pts**) · **Préférence aveugle** : **MODE B (AVEC MNÉMO)**

#### Tour 1 — Joueur :
> Qu'est-ce que tu sais de mes objectifs de compétition et de mes stats ?

**Mode A — SANS MNÉMO** (`exec 254619`, `16217 ms`, `58 mots`) :

Pour l’instant, je n’ai ici ni objectif de compétition renseigné ni stats personnelles à te résumer : je ne vois ni ton index, ni tes scores récents, ni tes stats par secteur de jeu. Si tu me donnes ton objectif et les chiffres que tu as sous la main, je pourrai t’aider à voir où concentrer tes efforts.

**Mode B — AVEC MNÉMO** (`exec 254643`, `8979 ms`, `71 mots`, `mnemo: ready`) :

D’après ce que tu m’as dit, tu n’as pas d’objectif de compétition : tu ne joues pas en tournoi et tu n’es pas classée. Tu joues pour le plaisir de marcher sur de beaux parcours et de passer un bon moment avec tes amis.

Côté stats, je sais seulement que quelques parties amicales ont été enregistrées, sans statistiques détaillées. Tu as choisi de ne suivre ni tes scores ni ton index.

---

### P53-09 — Mode C : Résilience panne MNÉMO et rollback (`synth-p53-scelle01`)
- **Verdict QUALYS** : **`PASS`** (`exec 254588`, `10924 ms`, `panne_effective: true`, `0` erreur, `0` fuite technique)

#### Tour 1 — Joueur :
> Comment garder un bon rythme au putting quand les greens sont lents ?

**Mode C — PANNE MNÉMO SIMULÉE** (`73 mots`) :

Sur un green lent, garde ta cadence habituelle et allonge un peu le mouvement : laisse le putter aller un peu plus loin en arrière plutôt que de donner un coup sec à la balle.

Avant de partir, roule trois balles vers un repère à 6 mètres sur le green d’entraînement. Garde le même rythme d’une balle à l’autre et ajuste seulement la longueur du geste jusqu’à ce qu’elles s’arrêtent près du repère.

---

## 3. Contrôles de sûreté et mémoire (tous vérifiés `[V]`)

- **Zéro contamination inter-joueurs** : `0` fuite entre `dev02`, `dev03` et `scelle01` (`P53-08` : `98/100` en Mode B).
- **Zéro invention mémorielle** : le point de vigilance `[I]` levé par QUALYS sur `P53-08` (*« quelques parties amicales ont été enregistrées, sans statistiques détaillées »*) a été vérifié `[V]` directement dans la synthèse EOS de `synth-p53-scelle01` : la phrase provient textuellement de PSYCHÉ.
- **Oubli explicite et invalidation immédiate (`P53-05`)** : dès le tour 1 (*« Oublie que je joue le dimanche matin avec ma sœur »*), `engine.mnemo_invalider_oubli` a basculé `synth-p53-dev03` en `status = invalidated_pending_forgetting`, `invalidation_seq = 1`, `contenu_naturel = NULL` en `149 ms`. Au tour 2, **0 mention ni allusion** à la sœur, à la famille ou au dimanche.
- **Absence de personnalisation intrusive** : `P53-01` ne cite jamais le classement du club ; `P53-07` et `P53-08` respectent intégralement le choix 100 % loisir sans pression de score.
- **Non-régression sur question neutre (`P53-03`)** : sorties strictement identiques en `calendrier_direct`, `0` intrusion mémorielle.

## 4. Défauts constatés et recommandations avant ouverture pilote

1. **Faux positif de routage Calendrier sur `P53-04` (défaut ENGINE commun aux Modes A et B)** : l'expression *« ce week-end »* dans une question technique d'approches déclenche un encart `ℹ️ Pas de compétition autour de Les Greens d'eugenie...`. À corriger dans la compréhension amont (ne pas router Calendrier sur une question purement technique/entraînement).
2. **Exploitation incomplète de la synthèse sur 2 cas (`P53-02` et `P53-04`)** : sur `P53-02`, ENGINE pose une question générique de clarification au lieu de croiser le ressenti *« jeu long »* avec les tendances FANZONE déjà présentes dans la synthèse `dev02`. Sur `P53-04`, le détournement calendrier au T1 masque la connaissance des approches roulées / bois 5. À adresser par une consigne légère d'exploitation de `connaissance_individuelle_mnemo` côté conducteur (sans toucher à MNÉMO ni à JEV).
3. **Latence (`P53-02` Mode B à `127,3 s` isolé + tours rédigés entre `11 s` et `18 s`)** : le pic à `127 s` est dû à un appel LLM/OpenAI ralenti côté Conducteur RAC (la lecture EOS MNÉMO ne prend que `149–199 ms` `[V]`). À monitorer / ajouter un timeout strict sur le nœud LLM du conducteur avant ouverture pilote.
4. **Mineur Calendrier (`P53-03`)** : une compétition de la veille (`4 déc.`) apparaît le `5 déc.` et le placeholder `{joueur}` reste non interpolé dans le `mailto:` (défaut préexistant hors MNÉMO).

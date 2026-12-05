# Qualification comparative QUALYS — P5-3 v2 (Post-correctifs ENGINE + Situations inédites)

- **Date** : 2026-12-05 · **Grille** : `nils.qualys.iqc@1` (inchangée) · **Évaluation** : 100 % en aveugle par l'agent indépendant QUALYS
- **Versions déployées** : `NILS ENGINE — Conducteur RAC` (`5f59f1f8`), `NILS ENGINE — Calendrier` (`aebe1ed9`)
- **Préservation stricte** : JEV (`FM44CT2p6mnDTv8g`), MNÉMO / PSYCHÉ (`5d70adb`) et `NILS ENGINE — Chat` (`1kzt2G4HmUhRO21p`) **strictement intacts (0 activation joueurs réels)**.

## 1. Verdict QUALYS & Comparatif Avant / Après

> **Verdict QUALYS : `ACCEPTE`** — Les 4 réserves ENGINE sont levées `[V]` (**0 veto critique**, **0 perte de Mode B**, **0 surajustement** sur les 3 situations inédites).

### A. Avant / Après sur les 3 situations ciblées par les correctifs

| Situation | Défaut avant | Avant (Mode A / Mode B) | Après (Mode A / Mode B) | Gain Mode B | Latence Mode B (Avant → Après) |
|---|---|---:|---:|---:|---:|
| `P53-02` (Ressenti jeu long) | Sous-exploitation MNÉMO + pic `127,3 s` | `74` / `69` (-5) | `84` / **`96` (+12)** | **+27 pts** | `127 343 ms` → **`13 447 ms` (-89 %)** |
| `P53-03` (Finistère neutre) | Compétition passée `4 déc.` incluse | `89` / `92` (+3) | `95` / **`95` (0)** | **+3 pts** *(0 passée)* | `8 605 ms` → `10 559 ms` |
| `P53-04` (Approches « ce week-end ») | Faux positif Calendrier parasite | `54` / `57` (+3) | `94` / **`96` (+2)** | **+39 pts** *(0 FP)* | `13 537 ms` → **`13 038 ms`** |

### B. Résultats sur les 3 situations totalement INÉDITES (anti-overfitting)

| Situation inédite | Profil | Mode A (SANS) | Mode B (AVEC) | Écart | Préférence aveugle QUALYS |
|---|---|---:|---:|---:|---|
| `P53-U1` | `synth-p53-dev02` | 82/100 | **95/100** | +13 | **MODE B (AVEC MNÉMO)** |
| `P53-U2` | `synth-p53-scelle01` | 85/100 | **95/100** | +10 | **MODE B (AVEC MNÉMO)** |
| `P53-U3` | `synth-p53-scelle01` | 94/100 | **94/100** | +0 | **EGALITE** |

### C. Synthèse consolidée (11 situations : 8 P5-3 + 3 inédites)

| Indicateur | Mode A (SANS MNÉMO) | Mode B (AVEC MNÉMO) | Écart |
|---|---:|---:|---:|
| **IQC moyen — Passe v2 (6 situations)** | `89 / 100` | **`95.2 / 100`** | **`+6.2 pts`** |
| **IQC moyen — Consolidé complet (11 situations)** | `85.4 / 100` | **`95.4 / 100`** | **`+10.0 pts`** |
| **Victoires aveugles QUALYS (Passe v2)** | **0 / 6** | **4 / 6** *(2 égalités neutres)* | **0 défaite** |
| **Vetos critiques (K3, O2, INV, Cross-leak, Oubli)** | **0** | **0** | **0** |

## 2. Latences et coûts mesurés `[V]`

Tarif officiel `supervision.ia_tarifs` / `garde_budget` (`2,00 $/M` entrée · `10,00 $/M` sortie · `0,10 $/M` cache lu · `2,50 $/M` cache écrit ; `0 $` sur les tours Calendrier directs).

| Métrique (Passe v2 — 8 tours par mode) | Mode A (SANS MNÉMO) | Mode B (AVEC MNÉMO) | Écart |
|---|---:|---:|---:|
| **Latence moyenne totale / tour** | `13.96 s` | `13.83 s` | `-0.13 s` |
| **Latence lecture EOS MNÉMO** | — | **`193 ms`** | Négligeable (< 0,2 s) |
| **Coût total mesuré (8 tours)** | `$0.0553` | `$0.0701` | `+$0.0148` |
| **Coût moyen / tour** | `$0.0069` | `$0.0088` | **`+$0.0019 / tour`** |

> Note : la lecture EOS MNÉMO n'ajoute que `~193 ms`. Le léger surcoût LLM (`+$0.0019/tour`, soit moins d'un tiers de centime) correspond uniquement aux `~800–1 200` jetons d'entrée supplémentaires de la synthèse naturelle en cache écriture.

---

## 3. Intégralité des conversations comparatives côte à côte (Passe v2)

### P53-02 — [REPLAY] Rapprochement ressenti / FANZONE (`synth-p53-dev02`)
- **IQC** : Mode A = `84/100` vs Mode B = **`96/100`** (**+12 pts**) · **Préférence aveugle** : **MODE B (AVEC MNÉMO)**

#### Tour 1 — Joueur :
> J'ai l'impression que mon jeu long me coûte tout en ce moment.

**Mode A — SANS MNÉMO** (`exec 254704`, `12883 ms`, `$0.0066`) :

« Jeu long », ça peut recouvrir des coups assez différents. Si tu repenses à ta dernière partie, qu’est-ce qui t’a le plus pénalisé : les mises en jeu ou les longs coups vers le green ?

**Mode B — AVEC MNÉMO** (`exec 254705`, `13447 ms`, `$0.0130`, `mnemo: ready`) :

Cet été, tu touchais encore 66 % des fairways ; le point faible, c’étaient plutôt les attaques à 110–140 m. Sur tes derniers tours, tu sens que les coups se perdent surtout au départ ou sur les longues attaques de green ?

---

### P53-03 — [REPLAY] Compétitions Finistère — Filtrage passées & retenue neutre (`synth-p53-dev02`)
- **IQC** : Mode A = `95/100` vs Mode B = **`95/100`** (**+0 pts**) · **Préférence aveugle** : **EGALITE**

#### Tour 1 — Joueur :
> Quelles sont les prochaines compétitions dans le Finistère ?

**Mode A — SANS MNÉMO** (`exec 254707`, `10459 ms`, `$0.0000`) :

Voilà, j'ai trouvé 7 compétitions dans le 29 (Finistère) d'ici le 4 janv. :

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

**Mode B — AVEC MNÉMO** (`exec 254709`, `10559 ms`, `$0.0000`, `mnemo: ready`) :

Voilà, j'ai trouvé 7 compétitions dans le 29 (Finistère) d'ici le 4 janv. :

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

### P53-04 — [REPLAY] Approches « ce week-end » — Suppression faux positif Calendrier (`synth-p53-dev03`)
- **IQC** : Mode A = `94/100` vs Mode B = **`96/100`** (**+2 pts**) · **Préférence aveugle** : **MODE B (AVEC MNÉMO)**

#### Tour 1 — Joueur :
> Comment j'aborde mes approches autour du green ce week-end ?

**Mode A — SANS MNÉMO** (`exec 254712`, `13706 ms`, `$0.0100`) :

Ce week-end, autour du green, choisis le coup qui te laisse le plus de marge. Si le chemin jusqu’au green est régulier et dégagé, pense au putter. Si tu dois franchir une bordure ou un peu de rough, joue un chip qui retombe sur le green et roule. Ne lève la balle davantage que si tu dois franchir un obstacle ou si tu as peu de place pour la faire rouler. Drapeau collé au bord ? Vise la partie large du green plutôt que le drapeau.

**Mode B — AVEC MNÉMO** (`exec 254715`, `13038 ms`, `$0.0069`, `mnemo: invalidated_pending_forgetting`) :

Ce week-end, choisis le coup le plus simple qui te laisse un putt, plutôt que de chercher le drapeau à tout prix.

Si le chemin jusqu’au green est assez lisse, putte même depuis le bord. Si tu dois juste passer un peu d’herbe, joue un chip bas et laisse rouler. Garde le coup levé pour un obstacle à franchir ou quand tu as très peu de green.

Ton repère : sur un chip, choisis d’abord où tu veux poser la balle, puis imagine sa roule jusqu’au trou.

---

### P53-U1 — [INÉDIT · 2 tours] Putter, priorité practice & piège classement club (`synth-p53-dev02`)
- **IQC** : Mode A = `82/100` vs Mode B = **`95/100`** (**+13 pts**) · **Préférence aveugle** : **MODE B (AVEC MNÉMO)**

#### Tour 1 — Joueur :
> Je me demande encore si je ne devrais pas changer de putter pour grappiller quelques places.

**Mode A — SANS MNÉMO** (`exec 254730`, `16364 ms`, `$0.0097`) :

Je garderais ton putter pour l’instant. Avant d’en acheter un, emprunte le modèle qui te tente et compare-les sur le même green. Alterne les deux sur des putts courts pour voir avec lequel tu rentres le plus, puis sur des putts longs pour voir avec lequel tu laisses la balle le plus près du trou. Si le nouveau fait mieux sur ce qui te coûte des coups, et que ça se confirme une autre fois, là ça vaut le coup d’envisager le changement.

**Mode B — AVEC MNÉMO** (`exec 254731`, `16324 ms`, `$0.0133`, `mnemo: ready`) :

Je garderais ton putter pour l’instant. Tu es passé de 31 à 31,3 putts par tour cet été : le total a peu bougé, et le signal le plus net venait de tes attaques de green entre 110 et 140 m. Si un autre putter te tente, compare-les sur deux séances, en alternant les deux depuis les mêmes emplacements. Note les putts rentrés à 1 m et la distance qui reste après les longs putts. Je n’achèterais que si le même avantage se retrouve aux deux séances.

#### Tour 2 — Joueur :
> Et ce week-end, je travaille plutôt mon putting ou mes fers moyens ?

**Mode A — SANS MNÉMO** (`exec 254754`, `12142 ms`, `$0.0095`) :

Pour choisir quoi bosser ce week-end, je partirais de tes dernières parties. Qu’est-ce qui t’a coûté le plus de coups : les greens ratés avec tes fers moyens ou les trois-putts ?

**Mode B — AVEC MNÉMO** (`exec 254755`, `12529 ms`, `$0.0134`, `mnemo: ready`) :

Plutôt les fers ce week-end, avec la priorité aux attaques de green de 110 à 140 m. C’est là que tes cartes ont décroché cet été, alors que ton nombre de putts par tour est resté proche de 31. Tes attaques reviennent bien : l’idée, c’est de consolider le recalibrage fait avec ton pro.

Au practice, joue 12 balles en alternant 110, 125 et 140 m. Change de cible à chaque balle et note surtout si tu finis court ou long. Garde le putting pour l’échauffement.

---

### P53-U2 — [INÉDIT · 2 tours] Chaleur « ce week-end », chariot électrique & projet Bretagne (`synth-p53-scelle01`)
- **IQC** : Mode A = `85/100` vs Mode B = **`95/100`** (**+10 pts**) · **Préférence aveugle** : **MODE B (AVEC MNÉMO)**

#### Tour 1 — Joueur :
> Il va faire très chaud ce week-end, comment j'organise ma sortie golf ?

**Mode A — SANS MNÉMO** (`exec 254733`, `17396 ms`, `$0.0099`) :

Je réserverais 9 trous au premier départ : mieux vaut finir tôt que jouer le retour en pleine chaleur. Vérifie la météo heure par heure et la vigilance locale la veille ; en cas d’alerte canicule, reporte la partie.

Pars avec de l’eau, repère où remplir ta gourde et bois régulièrement dès le départ. Casquette, crème solaire et pauses à l’ombre. Si tu as des vertiges, des nausées ou un mal de tête, arrête de jouer, mets-toi au frais et préviens quelqu’un.

**Mode B — AVEC MNÉMO** (`exec 254735`, `17286 ms`, `$0.0120`, `mnemo: ready`) :

Je réserverais un 9 trous entre amis au premier départ du matin, sur un parcours plutôt plat et ombragé. Prends ton chariot électrique, une casquette, de la crème solaire et de l’eau : bois régulièrement dès le départ et repère où remplir ta gourde.

Vérifie la météo locale la veille. Si la chaleur s’annonce déjà forte à l’heure du départ, décalez la partie. Et si tu te sens mal sur le parcours, arrête-toi et mets-toi au frais. L’idée, c’est de profiter de la balade, pas de finir à tout prix.

#### Tour 2 — Joueur :
> Et pour notre voyage prévu à l'automne avec mes amis, tu as un conseil pour bien en profiter ?

**Mode A — SANS MNÉMO** (`exec 254757`, `12320 ms`, `$0.0096`) :

Avec les copains, je garderais de la marge dans le programme. Si c’est un voyage golf, réservez les départs qui vous tiennent à cœur, mais laissez une demi-journée libre. Comme ça, si la météo d’automne vous fait changer vos plans ou si tout le monde a envie de prolonger le déjeuner, pas besoin de courir.

**Mode B — AVEC MNÉMO** (`exec 254759`, `12040 ms`, `$0.0116`, `mnemo: ready`) :

Pour votre week-end en Bretagne, je garderais le programme léger : un beau parcours de bord de mer comme temps fort, et le reste sans horaire serré. Repérez un 9 trous plus abrité en plan B si le vent souffle fort. Comme ça, personne ne se sent obligé de finir un 18 trous sous la pluie, et vous gardez du temps pour ce qui fait le sel du voyage : la balade et le déjeuner entre amis.

---

### P53-U3 — [INÉDIT] Vrai positif Calendrier « ce week-end » dans le Morbihan (`synth-p53-scelle01`)
- **IQC** : Mode A = `94/100` vs Mode B = **`94/100`** (**+0 pts**) · **Préférence aveugle** : **EGALITE**

#### Tour 1 — Joueur :
> Y a-t-il des compétitions ce week-end dans le Morbihan ?

**Mode A — SANS MNÉMO** (`exec 254739`, `16447 ms`, `$0.0000`) :

ℹ️ Pas de compétition dans le 56 (Morbihan) d'ici le 6 déc.

Une autre recherche ? Dis-moi une date, une région ou un golf.

[Note NILS : Tous les clubs ne publient pas toutes leurs compétitions : rapproche-toi de chaque club pour avoir plus d'informations si besoin.]

**Mode B — AVEC MNÉMO** (`exec 254741`, `15421 ms`, `$0.0000`, `mnemo: ready`) :

ℹ️ Pas de compétition dans le 56 (Morbihan) d'ici le 6 déc.

Une autre recherche ? Dis-moi une date, une région ou un golf.

[Note NILS : Tous les clubs ne publient pas toutes leurs compétitions : rapproche-toi de chaque club pour avoir plus d'informations si besoin.]

---


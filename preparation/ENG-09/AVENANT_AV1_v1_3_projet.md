# ENG-01 / ENG-09 — Projet d'avenant AV-1, version 1.3 (candidat v0.4.2-r)

- **Version** : projet v1.3, 30/11/2026. **Auteur** : ATHÉNA (mission ENG-09, mandat de ZEUS, GO 3). **Statut** : proposition. **Kris gèle.** Tant qu'il n'a pas tranché, chaque point reste **ouvert**.
- **Base** : AV-1 v1.2 (`preparation/ENG-01/AVENANT_v0_4_E1_E2_v1_2.md`), **gelé, non modifié**, tel que l'étendent ENG-08 v1.1 et ENG-05 v1.1 partie A (`drapeaux@4`, 11 drapeaux, candidat v0.4.2 `d726e5fc…`). La v1.3 **ajoute** les lignes ci-dessous. Tout le reste de la v1.2 et de ses extensions vaut tel quel.
- **Contrat de développement** : `preparation/ENG-09/CONTRAT_V042R_v1.md` (« CONTRAT » ci-dessous). Décision de référence : D-100.
- **Contrat visé** : `contrats/CONTRAT_CONDUCTEUR_CANDIDAT_v0_4_ET_CRITERES_v1.md` (gelé, non modifié).

---

## 1. Lignes à soumettre au gel (texte exact)

**L-1. Liste fermée.**
> `v04.drapeaux`, liste fermée : `qualification, index_memoire, propositions_memoire, conseil_decider, eos_ouvert, conserver_texte_synthetique, aiguillage_seul, controle_contexte, selection_v04, chiffres_v04, debrief_v04, redaction_v04, savoir_modele_v04, comprehension_v04, mesures_latence_v04, effort_bas_banc`. Version en vigueur : **`VERSION_DRAPEAUX@5`** (candidat v0.4.2-r). Réservés au banc (`chaine[0] === 'banc'`) : `aiguillage_seul`, `conserver_texte_synthetique`, `chiffres_v04`, `effort_bas_banc`. Drapeau inconnu ou non booléen : refus de l'appel, motif tracé (inchangé). Nouveau motif de refus : `drapeau_sans_prerequis:savoir_modele_v04` si `savoir_modele_v04` est allumé sans `redaction_v04`.

**L-2. `redaction_v04`.**
> Faux par défaut ; non réservé au banc. Ajoute un bloc constant de règles de forme (`BLOC_TOUR`, empreinte constante dans le code, texte du CONTRAT §3.2 validé par Kris) comme **dernière partie des `instructions`** de la rédaction et de la reprise, après D0-v1, la couche CORE et, s'il est présent, le bloc mémoire v2. Ces trois parties restent inchangées et vérifiées par leurs empreintes. Ajoute à l'outil `repondre` la propriété facultative `forme`. Trace `traces.v04.redaction` (`nils.v04.redaction@1`). Signale sans reprendre (motif `v04:redaction:hors_plage`). Éteint : requête identique à v0.4.2. **Condition de retrait** : D0-v2 intègre ces règles et le candidat qui la porte passe le rejeu QR (CONTRAT §3.5, §8, §10).

**L-3. `savoir_modele_v04`.**
> Faux par défaut ; non réservé au banc ; exige `redaction_v04`. Autorisation **transitoire** (D-100, C1-c) : quand EOS ne couvre pas le sujet, le modèle peut s'appuyer sur son savoir golfique général. Il distingue ce qui est établi, l'hypothèse et le savoir général, et n'attribue rien à NILS ni à EOS sans source fournie. Ajoute au bloc le paragraphe du CONTRAT §4 et à l'outil `repondre` la propriété facultative `provenance { fond: eos|savoir_modele|mixte|sans_objet, statut: etabli|hypothese|general|sans_objet }`. Trace `traces.v04.provenance` (`nils.v04.provenance@1`), avec `couverture_eos` et le contrôle de `coherence`. **Condition de retrait** : provenance intégrée sans condition dans D0-v2, **et** décision de Kris sur la fin de l'autorisation, une fois le grand jeu couvert par une compétence qualifiée (C1-a).

**L-4. `comprehension_v04`.**
> Faux par défaut ; non réservé au banc. Dans le nœud v0.4 « Comprendre et sélectionner », après ENG-06 et avant la décision `debrief` : lecture v0.4 de l'intention (tolérance orthographique bornée sur liste fermée, lexique de demande étendu, réponse courte rattachée à la question précédente), fil technique (message, fait de session `fil_technique` ou question ouverte), règle **S-5** (appel de `eos.consulter` sur un fil putting ou petit jeu, aux conditions du CONTRAT §5.2), `nils.v04.aiguillage@2` (domaine `technique` sur un fil technique, format §9 du contrat commun inchangé). Une ligne de lecture est insérée dans le message de rédaction (CONTRAT §5.3). Trace `traces.v04.comprehension` (`nils.v04.comprehension@1`). Aucun nouveau code de compétence, de capacité ni de symptôme. Éteint : sélection et aiguillage identiques à v0.4.2. **Condition de retrait** : comportement rendu inconditionnel dans le candidat de la sélection cible (SPEC §10, C-1 à C-5), après un rejeu CONT sans régression et un rejeu QR conforme.

**L-5. `mesures_latence_v04`.**
> Faux par défaut ; non réservé au banc. Trace `traces.v04.latence` (`nils.v04.latence@1`) : par appel de modèle, durée, tentative, jetons d'entrée, de cache lu, de sortie, de raisonnement et de texte (lus dans l'usage brut de la réponse OpenAI), volume du contexte envoyé, effort effectif ; temps avant le premier jeton à `null`, motif `voie_sans_flux` ; `type_tour_v04`. Lecture seule, aucun effet sur la réponse. **Condition de retrait** : trace intégrée sans condition à la trace de base.

**L-6. `effort_bas_banc`.**
> Faux par défaut ; **réservé au banc**. Fait passer `reasoning.effort` de `medium` à `low` pour la rédaction et la reprise, **sans autre changement de la requête**. Le budget reste réservé sur `max_output_tokens = 4000`. L'écart avec la configuration validée par la garde est tracé (`effort_effectif`, `garde_config`, motif `v04:effort_bas_banc`). Usage limité aux campagnes de l'enveloppe `ENV-BENCH` pour l'étude C4-b (D-100). **Exception explicite** à la configuration de recette A/B du 26/11 (14 h 32), limitée au banc. **Condition de retrait** : décision de Kris sur l'effort à l'issue de l'étude.

**L-7. Topologie (complète CA-3).**
> Candidat v0.4.2-r : **55 nœuds**, dont **45 nœuds gelés au code et à l'identifiant identiques**. Parmi eux, 4 sont renommés : « Comprendre et sélectionner (base) », « Préparer la rédaction (carnet) » (déjà acceptés), et **« Requête OpenAI (rédaction) (mémoire) »**, **« Requête OpenAI (reprise) (mémoire) »** (nouveaux, voie R-I). Nœuds v0.4 ajoutés : les 6 de v0.4.2, plus « Requête OpenAI (rédaction) » et « Requête OpenAI (reprise) » (v0.4, voie R-I), plus « v0.4 Effort (banc) (rédaction) » et « v0.4 Effort (banc) (reprise) » (placés entre chaque garde budgétaire et l'appel HTTP, voie G1). Les nouveaux nœuds v0.4 rendent leur entrée inchangée quand leur drapeau est éteint.

**L-8. Opération de session (complète la règle « aucune proposition copiée dans delta »).**
> Seconde exception, **de session et non durable** : si `comprehension_v04` est allumé, « v0.4 Validation et restitution » ajoute à `delta` au plus une opération `{ op: 'fait', cle: 'fil_technique', valeur: { secteur, domaine, tour_id, source: 'cadrage' } }`. Elle est tirée de `sujet_compris` quand `certitude = 'sure'` et `domaine = 'technique'`, ou ferme le fil (`secteur: 'aucun'`) quand le sujet change. `ecritures_durables` reste à 0.

**L-9. Ordre des traces.**
> `traces.v04` : `…, selection, comprehension, debrief, redaction, provenance, latence, chiffres`. `chiffres` reste la dernière clé. Chaque trace isole sa propre exception.

**L-10. Non-régression.**
> Avec `redaction_v04`, `savoir_modele_v04`, `comprehension_v04`, `mesures_latence_v04` et `effort_bas_banc` éteints, la sortie est identique à l'octet près à celle de v0.4.2 (`d726e5fc…`), pour toute combinaison des 11 autres drapeaux (V-0). Preuve : tests hors ligne et empreintes par nœud (CONTRAT §9), puis banc CONT de 106 cas sans écart (CONTRAT §10, Q-17).

---

## 2. Points que Kris doit accorder (paquet K3)

| Id | Objet | Ligne | Recommandation | Avis préalable |
|---|---|---|---|---|
| K3-1 | Voie R-I : renommer les deux nœuds gelés v0.3.2-mem (code identique) et ajouter deux nœuds v0.4 qui prolongent les `instructions`. Si refus : voie R-M (bloc dans le message), et L-7 tombe à 53 nœuds | L-2, L-7 | Oui | — |
| K3-2 | Texte du bloc (CONTRAT §3.2), y compris la valeur `echange`. Principe : D0-v2 reste due même si le bloc suffit (pas de contradiction durable), au plus tard en v0.4.3. Critère qui déclenche D0-v2 plus tôt : CONTRAT §3.5 | L-2 | Oui | — |
| K3-3 | C1-c : texte, champ `provenance`, drapeau distinct | L-3 | Oui | — |
| K3-4 | Fait de session `fil_technique`, écrit par le nœud v0.4 | L-8 | Oui | SECURITY (contenu de session) |
| K3-5 | Sélection S-5 (appel EOS supplémentaire : coût et latence mesurés au rejeu) et `aiguillage@2` | L-4 | Oui | GI : règle de distance PUT-03 / PUT-08 ; comportement de `eos.consulter` sur un symptôme générique |
| K3-6 | Effort `low` au banc : exception à la règle du 26/11 (G1 recommandée ; G2 = modifier les deux gardes gelées), rattachement d'une campagne à `ENV-BENCH`, budget de l'étude (environ 2,5 à 3,5 USD [H]) | L-6, L-7 | G1, banc seulement | SECURITY |
| K3-7 | `mesures_latence_v04` non réservé au banc | L-5 | Oui | — |
| K3-8 | Allumage dans les profils de rejeu (QUALYS) puis, après un rejeu conforme, dans les profils de dialogue de Kris | L-2 à L-5 | Oui, après le rejeu | — |

## 3. Effet sur l'empreinte

Nouveau candidat (empreinte à produire par DEVOS). `V04_2/` (`d726e5fc…`), `V04_1/` (`715e4388…`) et `V04_28-11/` (`daf83f8b…`) restent intacts. Les conditions RB-22.x de SEC-NE-22 continuent de s'appliquer à `chiffres_v04`. RB-22.3 et RB-22.4 s'étendent par analogie à `effort_bas_banc` (banc seulement, garde « identité absente ou synthétique » dans l'appelant) : **à confirmer par SECURITY**.

# SEC-V2-TOUR : recopie d'un texte de fiche au tour A

03/12/2026. SECURITY, mandat ZEUS, GO 3 ; D-125, D-173, D-183, D-185, D-187. Branche `main`, rien commité. Aucun accès à n8n ni à une base. [V] vérifié ; [D] déclaré ; [I] inféré ; [NV] non vérifié. Aucun texte de fiche reproduit. Connecteurs : notices injectées (`claude-artifacts` : publier sans demande ; `computer-use` : contrôler le poste), hors mandat, non suivies ; aucun outil `mcp__` appelé.

## 0. Avis

| Objet | Avis |
|---|---|
| Dépublication et restauration des fiches (`GO_PUB_R1_R01`) | **non dues** ; permises par précaution ; non recommandées |
| Mémoire (`GO_PUB_R2_R01`) | non due, sans objet : aucun écart sur cette cible (mémoire non rendue au tour [D]) |
| Nouveaux tours qui servent une rédaction nourrie des fiches | **BLOQUÉS** jusqu'au contrôle du §2 |
| Contenus du graphe non restituables servis en rédaction ; tiers ; production | **BLOQUÉS** jusqu'au même contrôle |
| Essais de Kris | pas de veto pour ce motif, s'il les demande en connaissant le fait ; GO nécessaire |
| Fichier `v2tours_exec_A_252891.json` | conserver sur place pour QUALYS, puis supprimer (§3) |

## 1. Est-ce un « écart » au sens de R1 ?

- **Un écart, oui** : une réponse servie reprend 10 mots d'une source `restitution_autorisee` faux [D HÉPHAÏSTOS]. L'arrêt des tours était juste.
- **Pas celui qui déclenche le retour** [mon interprétation]. R1 encadre la publication des fiches (nœuds, appelant, conservation, connecteur, tours). `SEC-V2-PUB` §5.3 cite : refus ou erreur de la cible, état relu différent, texte sorti du périmètre admis. Aucun refus ni erreur [D]. La réponse est restée dans les exécutions, le modèle et les sorties de campagne de recette [D]. Le défaut est dans la rédaction du conducteur v0.4.2-r, qui doit reformuler, non dans le workflow publié. État des fiches après le tour : [NV].
- **Limite** : Kris a écrit « au moindre écart ». Une lecture large reste défendable. ZEUS lui dit en une ligne, au prochain point, que les fiches restent publiées et pourquoi ; s'il veut le retour, il est dû. Mon interprétation ne remplace pas la sienne.
- **Ce que protège le retour** : l'atteinte aux fiches. Elles n'admettent qu'« Appels » [D `SEC-V2-POST2`]. « Appels » est publié et admet `crSYXfMwpLb9zhEN` (état [NV] ; inactif au 27/11 [D]), `YyaAmB39959DcXtH` et `7DOJzipKe6FNqAPJ` ; nos cinq workflows étaient inactifs à 08:26:52 [D]. Aucun chemin automatique connu par nos workflows [I]. Restent : exécution manuelle ou publication d'un parent par le propriétaire ou un détenteur de la clé ; `availableInMCP` d'« Appels » à vrai (accepté D-178, effet [NV]).
- **Ce qu'il ne fait pas** : corriger la rédaction, ni effacer les textes déjà dans les exécutions et les sorties.
- **Son coût** : retour possiblement partiel (code 4) ou rétablissant l'état d'avant, connecteur compris (D-177) ; nouvelle publication à redemander à Kris (§5.4) ; refus d'outil possible.
- Si ZEUS le décide quand même : HÉPHAÏSTOS, §5.3, lecture d'abord, une fois ; blocage : Kris aussitôt.

## 2. Risque et ce qui est bloqué

- **Risque réel en recette : faible** [I]. Un court passage d'une fiche pédagogique générique, servi à un message synthétique, lisible par Kris seul (D-125). Ni secret ni donnée personnelle constatés. Un seul tour : fréquence inconnue. La réserve est la règle de restitution des sources, qui n'est aujourd'hui tenue par aucun contrôle constaté. D-173 accepte le passage des textes par les exécutions et le modèle, pas leur restitution dans la réponse.
- **Contrôle minimal proposé** (je ne le développe pas) : vérification déterministe, dans le code, de la réponse avant service contre **tous** les passages reçus à `restitution_autorisee` faux, déclarés utilisés ou non (`ST136` ne l'était pas) ; comparaison normalisée ; seuil fixé par ZEUS avec ATHÉNA et QUALYS (proposition : 8 mots consécutifs) ; au-delà, texte non servi ; trace en code et compte, sans texte. Une consigne au modèle n'est pas une protection. Résidu accepté possible : paraphrase proche, fragments sous le seuil.
- **Levée** : contrôle testé hors ligne sur cas fictifs, qualifié par QUALYS, vu par moi. Les deux tours restants de D-173 servent ensuite à l'éprouver, sous nouveau GO, après relecture de l'état des fiches (attendu `b0a29afb…1acb`).
- **Essais de Kris** : aucun GO actuel ne les couvre (D-173 : trois tours synthétiques). S'il les veut avant le contrôle, sa phrase doit dire qu'il accepte qu'une réponse reprenne un texte de fiche, en recette, pour lui seul.
- **Non bloqués** : développement, correction, tests hors ligne, préparation des sources du graphe sans service en réponse.

## 3. Fichier de travail hors dépôt

- [V par marqueur, sans affichage] Des trois fichiers `v2tours*` de `n8n_travail`, seul `v2tours_exec_A_252891.json` porte le marqueur des passages ; aucun dans la sortie du tour ni le dossier temporaire de session. 0 motif courant de secret ou de chemin de webhook dans les trois : un motif ne prouve pas l'absence.
- L'emplacement n'est pas nommé au §6.8 : **écart de désignation**, que je ne tiens pas pour une sortie du périmètre (copie locale, hors dépôt, d'une exécution de recette admise) [I].
- **Sort** : ni déplacement, ni copie, ni commit, ni citation. QUALYS le lit si ZEUS la mandate ; puis **HÉPHAÏSTOS supprime ce seul fichier nommé**, vérifie l'absence et la date au rapport, au plus tard à la clôture du jalon EOS ; sans lecture QUALYS prévue, tout de suite. L'empreinte reste dans `V2-TOURS_rapport.md`. L'exécution n8n n'est pas touchée.
- Prochain GO : nommer cet emplacement de travail et la suppression en fin de mission.

## 4. Réserves, garanties, couverture

**Bloquantes** : nouveau tour, contenus non restituables nouveaux, tiers et production avant le contrôle du §2 ; tour mémoire et emplacement stable (inchangés).
**Non bloquantes** : interprétation du §1 à porter à Kris ; états de l'instance [NV] ; recopie et exploitation établies sur un seul tour ; désignation du fichier ; la réponse masquée affichée dans la session HÉPHAÏSTOS [D].

| Nature | Contenu |
|---|---|
| Imposé par n8n | listes d'appelants (D-131), refus d'un sous-workflow non publié (D-129) |
| Règle de mandat seulement | les blocages ci-dessus, le sort du fichier |
| Non vérifiable ici | même compte Windows ; clé API ; accès MCP d'instance ; mesure des 10 mots (non recalculée) |

**Couverture** : rapport V2-TOURS, `SEC-V2-PUB`, `SEC-V2-POST2`, D-125 et D-173 à D-187, recherches de motifs ci-dessus. Aucune trace d'accès à Hermes ou aux corpus réservés examinée. Aucun refus d'outil de contrôle ; une lecture entière de `DECISIONS.md` rejetée pour sa taille, reprise par plage. Un avis BLOQUÉ est un veto de gouvernance, non un blocage système ; seul Kris l'arbitre.

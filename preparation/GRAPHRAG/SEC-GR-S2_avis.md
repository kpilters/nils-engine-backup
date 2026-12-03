# SEC-GR-S2 : avis SECURITY sur l'écriture des deux nœuds de `C8GrPyxjt2ZQcyGs` (GO GR-A, D-230, D-272, D-275)

03/12/2026. SECURITY, mandat ZEUS, doctrine MAINT-01. Revue statique locale ; aucun accès n8n ni base, aucun commit. [V] vérifié ici ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## 1. Avis

| Objet | Avis |
|---|---|
| La différence des deux `jsCode` (§2) peut être écrite dans `C8…`, en recette, dans le GO GR-A (O-4) | **AUTORISÉ** quant au contenu, aux seules empreintes du §2, jusqu'au 10/12/2026 inclus |
| Lancement d'écriture sur `C8…` | **BLOQUÉ en l'état** : aucun outil validé [D `QUAL-GR-D1` §4]. Levée par un avis daté après les conditions W (§5), sans nouveau GO de Kris |
| Développement local de l'outil (DEVOS) | autorisé (O-1) ; non examiné ici |

O-4 nomme « champs typés, `cc2.sources` ». Je lis G-5, les prescriptions sans fiche et les `manques` en code comme des corrections de champs typés établies contre `GR-06` §1 ; c'est mon interprétation, à consigner par ZEUS. Tout autre nœud, réglage, connexion, requête ou credential est hors de cet avis.

**Réserve bloquante sur le contenu : aucune.** Réserves bloquantes sur le geste : conditions W-1 à W-10.

## 2. Différence contrôlée [V]

| Nœud | Avant (code extrait de la copie) | Après (fichier de `C8\noeuds`) |
|---|---|---|
| Lire l'appel (CC-1) | `dfd8259d85b87d72f7b66bf64e383fb27b08a0254809cc61b0964d4141e48448` | `275ad9e281fc133163681bb82bd119878a8761ad726b1ff6c64ed9b69d5a6676` |
| Sortie (CC-2) | `048ee8c494dbbcc69b09e5c19e87b4a0f281b1056da6f147d6e8db2696c257be` | `6444a4b24934364477a70a3b4feb1fc01937896b5597c2d4e15e7d2048f75314` |

- Copie de lecture : `41540bbcbf622d5b139e9ee07665e6c9413e3bbd7cc400b8daa1e97ada1550c6` (deux calculs concordants). **Écart** : la valeur longue écrite dans `QUAL-GR-D1` §1 diffère d'un caractère ; début, fin et empreintes des deux codes concordent. Erreur de transcription probable [I]. Ne pas recopier cette valeur dans un outil.
- Lecture ligne à ligne (`git diff --no-index`) : CC-1, une ligne de paramètres et un commentaire ; CC-2, sources du graphe, prescriptions sans fiche, retrait de `actions` et `variantes`, `manques` en code.
- Aucun SQL neuf, aucune référence neuve à un autre nœud, aucun appel sortant, aucun accès à l'environnement. `{}` n'est produit que pour un tableau `causes` vide ; il passe en paramètre, pas dans le texte de la requête.
- Droits : `publique` et `restitution_autorisee` sont des constantes `false` ; aucune entrée ne peut les ouvrir. La différence réduit l'exposition (texte du graphe retiré hors des trois conteneurs).
- Secrets : motifs (URL, JWT, clés, chaîne de connexion, courriel, IPv4, hexadécimal long, mention de credential) sur les deux codes avant et après : aucune occurrence. Un motif ne prouve pas l'absence de tout secret.
- `git status` sur `preparation\GRAPHRAG` : propre avant l'écriture de cet avis.
- Tests : [D `QUAL-GR-D1`], non rejoués par moi.
- `Object.keys(r.regles)` entre dans `sources[].champs`, hors des trois conteneurs : les noms réels de ces clés sont [NV] (formes inventées seulement).

## 3. `trace.erreur` et identifiants de nœuds

**`trace.erreur` (160 caractères) : maintenu pour GR-A, non bloquant.**
- Ligne inchangée par la différence [V]. Elle reprend le message brut : essai à message inventé, la valeur citée par l'erreur ressort, et le module anti-recopie ne la traite pas (`sans_objet`) [V]. Il ne compare que `resultat`, `explications`, `prescriptions`.
- Contenu possible en réel [I] : valeur courte du graphe (erreur de conversion), nom de rôle ou d'hôte de la base (erreur de connexion). Trajet vers « Appels », le modèle, la session ou le journal : [NV].
- Conditions pour GR-A : membre `banc-…` seul ; le banc D3 et tout rapport ne publient que statut et classe, jamais ce champ en clair ; une panne non simulée, ou un texte du graphe, un hôte ou un rôle vu dans une sortie servie : arrêt.
- **Bloquant avant tout utilisateur ou donnée réelle** (hors GR-A) : remplacer par une liste fermée de codes de panne.

**Identifiants de nœuds (`sources[].id`, `traces.recopie.codes`) : admis, non bloquant.**
- Codes courts, sans texte, prévus par `CONTRAT_RECOPIE` §4 ; module : forme contrôlée, 20 codes au plus [V]. Ni secrets ni, avec des membres `banc-…`, données personnelles.
- CC-2 ne contrôle pas leur format (C-3) : le banc vérifie le format court de chaque `sources[].id` et `^[a-z_]+$` pour `champs` ; écart : arrêt.
- Réserve à rouvrir avant un utilisateur réel : code de cause ou d'exercice rattaché à un pseudonyme = donnée sur un joueur ; durée de conservation et accès à traiter.

## 4. Constat 5 de `GR-Q1` §3 : sans objet pour les formes émises par le code D1 ; non bloquant

Essai à données inventées, `sortie_cc2.js` livré puis `recopie_v04.js` inchangé [V] :

| Texte recopié | Action | `codes` |
|---|---|---|
| libellé de cause (explication) | `repli` | code de la cause |
| consigne, puis critère (prescription) | `repli` | code de l'exercice |
| consigne, `eos.exercices` | `repli` | code de l'exercice |

Les entrées `explications` et `prescriptions` du code D1 portent une clé `id`, que le module lit. Les codes vides de QF-05 et QF-07 viennent, selon moi [I, fixtures réservées non ouvertes], de formes sans cette clé. `sources[].id` n'est pas lu par le module : la protection n'en dépend pas, tout texte d'un résultat non restituable étant comparé. Reste possible : `repli` à codes vides pour un texte placé sous un objet sans `id` dans `resultat` seul (leviers, renvoi) ; perte de traçabilité, pas de protection. QUALYS peut le confirmer dans son cas de remplacement.

## 5. Conditions pour l'outil d'écriture (bloquantes pour tout lancement ; outil non examiné)

| N° | Exigence |
|---|---|
| W-1 | Cible unique en constante, reverifiée au point d'écriture ; aucun paramètre d'URL, de clé ou d'identifiant. De préférence des fichiers neufs ; modifier `appels_publier*` ou un module commun annule les avis liés à leurs empreintes (`SEC-PUB-C8`), retours arrière compris |
| W-2 | Seuls les `parameters.jsCode` des deux nœuds, désignés par identifiant et nom, une occurrence chacun. Tout le reste (nom, autres nœuds, connexions, réglages, credentials) recopié de la lecture en direct, sans ajout ni ouverture |
| W-3 | Préalables sur l'instance, relus juste avant : `publie=non`, non archivé, `-EtatAttendu` égal à la lecture revue, empreintes « avant » du §2 exactes. Empreintes « après » en constantes, calculées sur les octets mêmes qui sont envoyés. `pinData` non vide : refus. Tout écart : refus sans écriture |
| W-4 | Verbes : lecture et une mise à jour de la cible. Jamais activer, publier, créer, supprimer ni exécuter. Si l'API altère un réglage ou en ouvre un : arrêt |
| W-5 | Sauvegarde complète de la définition lue, avant écriture, dans un dossier désigné par ZEUS, hors du dépôt, sans écrasement ; échec de sauvegarde : pas d'écriture |
| W-6 | Relecture après écriture : deux codes aux empreintes « après », tout le reste égal, toujours non publié. Sinon code propre « non conforme » ou « non confirmé », arrêt, aucun nouvel essai automatique |
| W-7 | Retour arrière outillé et testé : remet les deux seuls codes « avant » depuis la sauvegarde, mêmes gardes (état « après » exigé), n'active jamais |
| W-8 | `-GoRef` à usage unique ; sortie et journal sans clé, hôte, code de nœud, définition ni corps brut de réponse d'erreur ; accès par les modules existants, aucun secret créé ou déplacé |
| W-9 | Tests hors ligne à réponses simulées (chaque refus, relecture non conforme, retour), mutations, QUALYS sans réserve bloquante, puis mon avis nommant empreintes, `-GoRef` et `-EtatAttendu` ; fusion locale ; HÉPHAÏSTOS seul |
| W-10 | Deux lancements d'écriture au plus (borne que je pose par alignement sur O-5), le second après correction et nouvel avis ; retour arrière non compté ; rien après le 10/12/2026 hors retour ; aucune modification ni campagne concurrente ; refus ou code non nul : arrêt (doctrine §3) |

Ordre : écriture sur `C8…` non publié, puis nouvelle `lire`, P-4 sur la définition écrite, P-6, publication (`SEC-PUB-C8` P-5). Cet avis ne lève ni P-3 à P-8 ni B-e (à constater après écriture et banc).

## 6. Autres réserves non bloquantes

1. Copie lue non publiée ; égalité avec l'état distant `6f677736…` [NV] : W-3 la tranche pour les deux codes, P-4 pour le reste.
2. Les réglages actuels (connecteur ouvert, conservation des succès) restent après écriture [D `GR-LIRE-C8`] : sans publication ni exécution, pas d'effet attendu [I] ; O-5 les ferme à la publication.
3. `partiel` non mémorisé (C-2), options longues (`GR-D2` constat 1) : fonctionnels, pas de risque de sécurité. L'option B de `GR-D2` demanderait un avis distinct.
4. Contenus de tiers : droits non vérifiés (`SEC-GR-CHANTIER` §1), à rouvrir avant tout utilisateur réel.
5. C-4 (suite de recopie à 35/36 sur `main`) [D] : non examiné ; à régler sans affaiblir un attendu avant de s'appuyer sur la suite pour B-e.

## 7. Nature des garanties, session, écarts

- **Imposé par un outil** : aucun refus rencontré ; rien d'établi à distance. **Mandat seulement** : acteur, nombre de lancements, échéance, ordre, non-publication du champ d'erreur. **Non contrôlé** : état de n8n et de la base, « Appels », candidat conducteur au-delà du module, traces d'accès à Hermes ou aux corpus réservés (non examinées).
- **Session** : aucun outil `mcp__` parmi mes fonctions. Deux notices injectées : `claude-artifacts` (pousse à publier sans demande) et `computer-use` (pilotage du poste), hors mandat, non suivies.
- **Écarts de SECURITY** (non bloquants) : un `Glob` récursif sur `preparation` filtré sur un nom de fichier et une recherche dans `DECISIONS.md` ; un appel de shell enchaînant création et listage du dossier temporaire, un autre enchaînant `cd` et trois `git diff`. Rien d'interdit ouvert.
- **Exécution** : Node épinglé, deux scripts dans `scratchpad\secs2\` (`extraire.js`, `constat5.js`, extraits `avant_*.js` et `apres_*.js`) ; une empreinte `Get-FileHash` ; un `git status` borné. Pas de `git config`. Aucun accès à G:, Hermes, `etudes\ATLAS-E02`, dossier restreint, corpus réservés, `_qualys`. Aucun secret ni contenu du graphe reproduit.

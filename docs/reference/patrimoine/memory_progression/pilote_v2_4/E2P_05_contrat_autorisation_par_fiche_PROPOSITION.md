# E2P-05 — Contrat d'autorisation par fiche pour la consolidation réelle Fanzone : proposition pour CORE (28/11/2026)

**Statut** : PROPOSITION de MEMORY à préparer avec CORE, puis SECURITY et Kris. **Rien n'est décidé, aucun SQL, moteur Mnémo inchangé, aucune base touchée.** Distinction demandée : révocation du rattachement, retrait du consentement, conservation, effacement.

## Principe
Avant toute consolidation réelle (hors jeux SYNTH), chaque carnet *compte × fiche* est consolidé **seulement si une autorisation explicite pour cette fiche est active**. La porte se place **dans la lecture des tours** (vue ou jointure en amont de `mnemo_v_tours`, côté CORE), pas dans le moteur : un tour d'une fiche non autorisée n'est tout simplement pas visible de la nuit. La mémoire propre au compte (sans fiche) reste indépendante de toute fiche sportive, conformément à l'arbitrage du 26/11 ; la liaison fédérale n'est jamais indispensable au fonctionnement du compagnon.

## Quatre notions distinctes
| Notion | Ce que c'est | Déclencheur | Effet sur la consolidation | Effet sur le carnet et les données |
|---|---|---|---|---|
| **Révocation du rattachement** | la fiche n'est plus liée au compte (liaison licence défaite, erreur de rattachement) | action du joueur, de CORE ou correction de liaison | arrêt immédiat de la lecture et de la consolidation de **cette fiche** pour ce compte ; les autres fiches et le niveau compte continuent | **conservation gelée** : carnet non lu par le conducteur, non consolidé, non effacé ; réversible si le rattachement est rétabli |
| **Retrait du consentement** | le joueur retire son accord à la mémoire (par fiche ou pour tout le compte) | action explicite du joueur (« Écris-nous » ou fonction dédiée) | arrêt immédiat de la lecture et de la consolidation du périmètre concerné, avant tout autre traitement | la conservation cesse d'être justifiée : **effacement** à planifier (voir ci-dessous), sans attendre une demande séparée sauf motif de conservation documenté |
| **Conservation** | durée et finalité pendant lesquelles le carnet est gardé | état de l'autorisation | aucune | active tant que l'autorisation l'est ; après révocation de rattachement : gel pour une durée à fixer ; après retrait : aucune conservation au-delà du délai d'exécution de l'effacement |
| **Effacement** | suppression des données dérivées du périmètre | retrait du consentement, demande du joueur, fin du gel | la fiche reste fermée à la lecture (la porte ne se rouvre que par une **nouvelle** autorisation) | suppression du carnet (lignes, engagements et clés, frontières d'oubli, attentes), journaux de consolidation expurgés ou anonymisés selon l'avis SECURITY/DPO ; les tours bruts du chat suivent leur propre politique, hors Mnémo |

Différence avec l'**oubli** déjà qualifié en E2 : l'oubli porte sur *une information* (ligne ou engagement) et laisse le carnet vivre ; l'effacement porte sur *tout le périmètre* et ferme la porte.

## États proposés de l'autorisation (par membre et fiche, ou membre seul pour le niveau compte)
`autorise` → `gele_rattachement_revoque` (réversible vers `autorise`) ; `autorise` ou `gele_...` → `consentement_retire` → `efface` ; `efface` ne revient à `autorise` que par un **nouveau** consentement, avec carnet vide et curseur ne rouvrant **aucun** tour antérieur à la date d'effacement (sinon l'ancien échange recréerait l'information effacée). Chaque transition porte : auteur, date, référence de GO ou de demande, et se journalise.

## Questions à trancher avec CORE (puis SECURITY, Kris)
1. Où vit l'état (table d'autorisation à propriété CORE, lue par la vue) et qui peut écrire (jamais `mnemo_nuit`) ?
2. Durée du gel après révocation de rattachement ; qui décide de l'effacement à son terme.
3. Retrait du consentement : effacement automatique ou sur demande ? Position DPO nécessaire.
4. Sort des journaux de consolidation, des frontières d'oubli et du registre d'idempotence lors de l'effacement (empreintes de lignes = données dérivées).
5. Curseur et tours antérieurs après ré-autorisation : fenêtre de départ fixée à la date de consentement.
6. Mémoire du compte seul (sans fiche) : consentement distinct de celui des fiches ?
7. Réversibilité d'un consentement retiré par erreur dans un délai court.

## Tests prévisibles pour un futur pilote (non écrits à ce stade)
Fiche non autorisée = 0 tour visible, 0 appel modèle ; révocation en cours de nuit sans carnet partiel ; retrait puis ré-autorisation sans résurrection de l'information ; isolation entre fiches d'un même compte et entre comptes ; effacement complet vérifié par comptages (carnet, clés, engagements, frontières).

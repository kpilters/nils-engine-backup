# Première conversation : relevé joué hors ligne (INT-X1, rejoué après AV-DEV puis AV-IDENTITE)

**Ce que c'est** : la chaîne réelle assemblée (entrée pilote, conducteur candidat, « Appels » nouvelle version, copie Calendrier, Passerelle v1.1) exécutée sur un poste, sans réseau, sans modèle, sans base, sans n8n.
**Ce qui est inventé** : le compte, la fiche, la liste pilote, la porte (imitée, aucun SQL exécuté), les compétitions, les golfs, les tarifs (2 $ en entrée, 10 $ en sortie par million). **Les réponses des modèles sont SCRIPTÉES** : aucune qualité de réponse n'est jugée. L'état est un double en mémoire de la migration 03. **Aucune lecture de recette** : le banc refuse tout autre texte de requête que ceux de la cible (AV-IDENTITE).
**Réglage posé dans le banc seulement** : drapeau « identité imposée par la porte » ouvert. La fiche inventée du pilote est renseignée dans l'entrée.

## Conversation A : ce qui passe

Même session de conversation, sept messages à la suite.

### Tour 1 — « Quelle est ma prochaine compétition ? »

- **Compétence** : calendrier.prochaines_epreuves : **ok** — thème lu par le conducteur : calendrier
- **Données** : lecture par la Passerelle, arguments `{"action":"rechercher","limite":10,"perimetre":"tous"}` ; rendu (inventé) : Trophee Zephyrine, Coupe des Lunaisons
- **Messages précédents partis au modèle des filtres** : aucun
- **Voie** : directe (gabarit du Calendrier, sans rédaction)
- **Réponse au joueur** :

  > À ton club (Golf de Valmorin), 1 compétition d'ici le 3 janv. :
  > 
  > 📅 **Mercredi 16 décembre**
  > • Coupe des Lunaisons [✉️](mailto:…) [📞](tel:…)
  >   stableford · 18T
  > 
  > ---
  > 
  > Épreuves fédérales, 1 d'ici le 3 janv. :
  > 
  > 📅 **La semaine prochaine**
  > • VALMORIN : [Grand Prix](https://golf-invente.example), le 9 déc. · Nouvelle-Aquitaine
  > 
  > Une autre recherche ? Dis-moi une date, un golf ou une région.
  > 
  > [Note NILS : ✉️ prépare ton e-mail d'inscription, que tu envoies toi-même ; 📞 appelle le golf.]

- **Compte ou fiche dans les requêtes aux modèles** : absents
- **Coût simulé** : lecture des filtres 0,0061 $ = 0,0061 $ ; **compté par l'entrée** : 0,0061 $
- **Ventilation conservée** : competence `calendrier.prochaines_epreuves` 0,0061 $

### Tour 2 — « Quelles compétitions dans le 33 en mai ? »

- **Compétence** : calendrier.rechercher : **ok** — thème lu par le conducteur : calendrier
- **Données** : lecture par la Passerelle, arguments `{"action":"rechercher","limite":10,"perimetre":"tous","periode":"mois:5","ligue":"","lieu":"dans le 33"}` ; rendu (inventé) : Grand Prix des Brumes, Coupe Helianthe
- **Messages précédents partis au modèle des filtres** : « Quelle est ma prochaine compétition ? »
- **Voie** : directe (gabarit du Calendrier, sans rédaction)
- **Réponse au joueur** :

  > Compétitions de club, 1 compétition en mai :
  > 
  > 📅 **Mercredi 12 mai**
  > • Helianthe [✉️](mailto:…) [📞](tel:…)
  >   Coupe Helianthe
  >   stableford · 18T
  > 
  > ---
  > 
  > Épreuves fédérales dans le 33 (Gironde), 1 en mai :
  > 
  > 📅 **Semaine du 3 mai**
  > • BRUMES : [Grand Prix](https://golf-invente.example), le 5 mai
  > 
  > Une autre recherche ? Dis-moi une date, un golf ou une région.
  > 
  > [Note NILS : Certaines compétitions de club peuvent être réservées à leurs membres. Renseigne-toi auprès du club si nécessaire.]
  > [Note NILS : ✉️ prépare ton e-mail d'inscription, que tu envoies toi-même ; 📞 appelle le golf.]

- **Compte ou fiche dans les requêtes aux modèles** : absents
- **Coût simulé** : lecture des filtres 0,0061 $ = 0,0061 $ ; **compté par l'entrée** : 0,0061 $
- **Ventilation conservée** : competence `calendrier.rechercher` 0,0061 $

### Tour 3 — « et dans le 92 ? »

- **Compétence** : calendrier.rechercher : **ok** — thème lu par le conducteur : calendrier
- **Données** : lecture par la Passerelle, arguments `{"action":"rechercher","limite":10,"perimetre":"tous","periode":"mois:5","ligue":"","lieu":"dans le 92"}` ; rendu (inventé) : Challenge Orvalis, Coupe des Ajoncs
- **Messages précédents partis au modèle des filtres** : « Quelle est ma prochaine compétition ? », « Quelles compétitions dans le 33 en mai ? »
- **Voie** : directe (gabarit du Calendrier, sans rédaction)
- **Réponse au joueur** :

  > Compétitions de club, 1 compétition en mai :
  > 
  > 📅 **Mercredi 12 mai**
  > • Ajoncs [✉️](mailto:…) [📞](tel:…)
  >   Coupe des Ajoncs
  >   stableford · 18T
  > 
  > ---
  > 
  > Épreuves fédérales dans le 92 (Hauts-de-Seine), 1 en mai :
  > 
  > 📅 **Semaine du 3 mai**
  > • ORVALIS : [Grand Prix](https://golf-invente.example), le 5 mai
  > 
  > Une autre recherche ? Dis-moi une date, un golf ou une région.
  > 
  > [Note NILS : Certaines compétitions de club peuvent être réservées à leurs membres. Renseigne-toi auprès du club si nécessaire.]
  > [Note NILS : ✉️ prépare ton e-mail d'inscription, que tu envoies toi-même ; 📞 appelle le golf.]

- **Compte ou fiche dans les requêtes aux modèles** : absents
- **Coût simulé** : lecture des filtres 0,0061 $ = 0,0061 $ ; **compté par l'entrée** : 0,0061 $
- **Ventilation conservée** : competence `calendrier.rechercher` 0,0061 $

### Tour 4 — « D'accord, je vois »

- **Compétence** : aucune
- **Données** : aucune lecture
- **Voie** : rédaction [modèle SCRIPTÉ]
- **Réponse au joueur** :

  > D'accord. Dis-moi ce que tu veux regarder ensuite.

- **Texte validé du Calendrier dans les requêtes de rédaction** (contacts, liens, noms inventés) : absent
- **Compte ou fiche dans les requêtes aux modèles** : absents
- **Coût simulé** : rédaction 0,0205 $ = 0,0205 $ ; **compté par l'entrée** : 0,0205 $
- **Ventilation conservée** : etape `redaction` 0,0205 $

### Tour 5 — « Mes prochaines compétitions ? »

- **Compétence** : calendrier.prochaines_epreuves : **ok** — thème lu par le conducteur : calendrier
- **Données** : lecture par la Passerelle, arguments `{"action":"rechercher","limite":10,"perimetre":"tous"}` ; rendu (inventé) : Trophee Zephyrine, Coupe des Lunaisons
- **Messages précédents partis au modèle des filtres** : « et dans le 92 ? », « D'accord, je vois »
- **Voie** : directe (gabarit du Calendrier, sans rédaction)
- **Réponse au joueur** :

  > À ton club (Golf de Valmorin), 1 compétition d'ici le 3 janv. :
  > 
  > 📅 **Mercredi 16 décembre**
  > • Coupe des Lunaisons [✉️](mailto:…) [📞](tel:…)
  >   stableford · 18T
  > 
  > ---
  > 
  > Épreuves fédérales, 1 d'ici le 3 janv. :
  > 
  > 📅 **La semaine prochaine**
  > • VALMORIN : [Grand Prix](https://golf-invente.example), le 9 déc. · Nouvelle-Aquitaine
  > 
  > Une autre recherche ? Dis-moi une date, un golf ou une région.
  > 
  > [Note NILS : ✉️ prépare ton e-mail d'inscription, que tu envoies toi-même ; 📞 appelle le golf.]

- **Compte ou fiche dans les requêtes aux modèles** : absents
- **Coût simulé** : lecture des filtres 0,0061 $ = 0,0061 $ ; **compté par l'entrée** : 0,0061 $
- **Ventilation conservée** : competence `calendrier.prochaines_epreuves` 0,0061 $

### Tour 6 — « Où j'en suis au Mérite ? »

- **Compétence** : aucune — thème lu par le conducteur : merite
- **Données** : aucune lecture
- **Voie** : rédaction [modèle SCRIPTÉ]
- **Réponse au joueur** :

  > Je n'ai pas encore accès à tes données du Mérite.

- **Texte validé du Calendrier dans les requêtes de rédaction** (contacts, liens, noms inventés) : absent
- **Compte ou fiche dans les requêtes aux modèles** : absents
- **Coût simulé** : rédaction 0,0205 $ = 0,0205 $ ; **compté par l'entrée** : 0,0205 $
- **Ventilation conservée** : etape `redaction` 0,0205 $

### Tour 7 — « Comment jouer par vent de face ? »

- **Compétence** : eos.rechercher : **indisponible** (non_isole_en_recette) — thème lu par le conducteur : eos
- **Données** : aucune lecture
- **Voie** : rédaction [modèle SCRIPTÉ]
- **Réponse au joueur** :

  > D'accord. Dis-moi ce que tu veux regarder ensuite.

- **Texte validé du Calendrier dans les requêtes de rédaction** (contacts, liens, noms inventés) : absent
- **Compte ou fiche dans les requêtes aux modèles** : absents
- **Coût simulé** : rédaction 0,0205 $ = 0,0205 $ ; **compté par l'entrée** : 0,0205 $
- **Ventilation conservée** : competence `eos.rechercher` 0,0000 $ ; etape `redaction` 0,0205 $

Total simulé de cette conversation : **0,0859 $** de modèles ; **0,0859 $** comptés dans l'état.

## Conversation B : tours mêlant Calendrier et rédaction

Après l'avenant, l'appel de modèle du Calendrier est compté et le tour passe en rédaction ; le texte validé est restitué au joueur et n'est pas transmis au modèle de rédaction.

### Tour 1 — « Quelle est ma prochaine compétition, et analyse ma dernière carte. »

- **Compétence** : calendrier.prochaines_epreuves : **ok** ; data.analyse_carte : **indisponible** (non_isole_en_recette) — thème lu par le conducteur : calendrier+data
- **Données** : lecture par la Passerelle, arguments `{"action":"rechercher","limite":10,"perimetre":"tous"}` ; rendu (inventé) : Trophee Zephyrine, Coupe des Lunaisons
- **Messages précédents partis au modèle des filtres** : aucun
- **Voie** : rédaction [modèle SCRIPTÉ]
- **Réponse au joueur** :

  > À ton club (Golf de Valmorin), 1 compétition d'ici le 3 janv. :
  > 
  > 📅 **Mercredi 16 décembre**
  > • Coupe des Lunaisons [✉️](mailto:…) [📞](tel:…)
  >   stableford · 18T
  > 
  > ---
  > 
  > Épreuves fédérales, 1 d'ici le 3 janv. :
  > 
  > 📅 **La semaine prochaine**
  > • VALMORIN : [Grand Prix](https://golf-invente.example), le 9 déc. · Nouvelle-Aquitaine
  > 
  > Une autre recherche ? Dis-moi une date, un golf ou une région.
  > 
  > [Note NILS : ✉️ prépare ton e-mail d'inscription, que tu envoies toi-même ; 📞 appelle le golf.]
  > 
  > D'accord. Dis-moi ce que tu veux regarder ensuite.

- **Texte validé du Calendrier dans les requêtes de rédaction** (contacts, liens, noms inventés) : absent
- **Compte ou fiche dans les requêtes aux modèles** : absents
- **Coût simulé** : lecture des filtres 0,0061 $ + rédaction 0,0205 $ = 0,0266 $ ; **compté par l'entrée** : 0,0266 $
- **Ventilation conservée** : competence `calendrier.prochaines_epreuves` 0,0061 $ ; competence `data.analyse_carte` 0,0000 $ ; etape `redaction` 0,0205 $

### Tour 2 — « Quelle est ma prochaine compétition ? »

- **Compétence** : calendrier.prochaines_epreuves : **ok** — thème lu par le conducteur : calendrier
- **Données** : lecture par la Passerelle, arguments `{"action":"rechercher","limite":10,"perimetre":"tous"}` ; rendu (inventé) : Trophee Zephyrine, Coupe des Lunaisons
- **Messages précédents partis au modèle des filtres** : « Quelle est ma prochaine compétition, et analyse ma dernière carte. »
- **Voie** : directe (gabarit du Calendrier, sans rédaction)
- **Réponse au joueur** :

  > À ton club (Golf de Valmorin), 1 compétition d'ici le 3 janv. :
  > 
  > 📅 **Mercredi 16 décembre**
  > • Coupe des Lunaisons [✉️](mailto:…) [📞](tel:…)
  >   stableford · 18T
  > 
  > ---
  > 
  > Épreuves fédérales, 1 d'ici le 3 janv. :
  > 
  > 📅 **La semaine prochaine**
  > • VALMORIN : [Grand Prix](https://golf-invente.example), le 9 déc. · Nouvelle-Aquitaine
  > 
  > Une autre recherche ? Dis-moi une date, un golf ou une région.
  > 
  > [Note NILS : ✉️ prépare ton e-mail d'inscription, que tu envoies toi-même ; 📞 appelle le golf.]

- **Compte ou fiche dans les requêtes aux modèles** : absents
- **Coût simulé** : lecture des filtres 0,0061 $ = 0,0061 $ ; **compté par l'entrée** : 0,0061 $
- **Ventilation conservée** : competence `calendrier.prochaines_epreuves` 0,0061 $

### Tour 3 — « Comment jouer par vent de face ? »

- **Compétence** : eos.rechercher : **indisponible** (non_isole_en_recette) — thème lu par le conducteur : eos
- **Données** : aucune lecture
- **Voie** : rédaction [modèle SCRIPTÉ]
- **Réponse au joueur** :

  > D'accord. Dis-moi ce que tu veux regarder ensuite.

- **Texte validé du Calendrier dans les requêtes de rédaction** (contacts, liens, noms inventés) : absent
- **Compte ou fiche dans les requêtes aux modèles** : absents
- **Coût simulé** : rédaction 0,0205 $ = 0,0205 $ ; **compté par l'entrée** : 0,0205 $
- **Ventilation conservée** : competence `eos.rechercher` 0,0000 $ ; etape `redaction` 0,0205 $

### Tour 4 — « Quelles compétitions dans mon club ce week-end et comment m'y préparer ? »

- **Compétence** : calendrier.rechercher : **ok** — thème lu par le conducteur : calendrier
- **Données** : lecture par la Passerelle, arguments `{"action":"rechercher","limite":10,"perimetre":"tous"}` ; rendu (inventé) : Trophee Zephyrine, Coupe des Lunaisons
- **Messages précédents partis au modèle des filtres** : « Quelle est ma prochaine compétition ? », « Comment jouer par vent de face ? »
- **Voie** : directe (gabarit du Calendrier, sans rédaction)
- **Réponse au joueur** :

  > À ton club (Golf de Valmorin), 1 compétition d'ici le 3 janv. :
  > 
  > 📅 **Mercredi 16 décembre**
  > • Coupe des Lunaisons [✉️](mailto:…) [📞](tel:…)
  >   stableford · 18T
  > 
  > ---
  > 
  > Épreuves fédérales, 1 d'ici le 3 janv. :
  > 
  > 📅 **La semaine prochaine**
  > • VALMORIN : [Grand Prix](https://golf-invente.example), le 9 déc. · Nouvelle-Aquitaine
  > 
  > Une autre recherche ? Dis-moi une date, un golf ou une région.
  > 
  > [Note NILS : ✉️ prépare ton e-mail d'inscription, que tu envoies toi-même ; 📞 appelle le golf.]

- **Compte ou fiche dans les requêtes aux modèles** : absents
- **Coût simulé** : lecture des filtres 0,0061 $ = 0,0061 $ ; **compté par l'entrée** : 0,0061 $
- **Ventilation conservée** : competence `calendrier.rechercher` 0,0061 $

Total simulé de cette conversation : **0,0593 $** de modèles ; **0,0593 $** comptés dans l'état.

## Conversation C : Calendrier non servi (drapeau fermé)

Drapeau « identité imposée » fermé, comme livré : la phrase fixe est dite.

### Tour 1 — « Quelle est ma prochaine compétition ? »

- **Compétence** : calendrier.prochaines_epreuves : **indisponible** (calendrier_indisponible) — thème lu par le conducteur : calendrier
- **Données** : lecture par la Passerelle, arguments `{"action":"rechercher","limite":10,"perimetre":"tous"}` ; rien de servi
- **Messages précédents partis au modèle des filtres** : aucun
- **Voie** : rédaction [modèle SCRIPTÉ]
- **Réponse au joueur** :

  > Je ne peux pas consulter le calendrier pour le moment.

- **Texte validé du Calendrier dans les requêtes de rédaction** (contacts, liens, noms inventés) : absent
- **Compte ou fiche dans les requêtes aux modèles** : absents
- **Coût simulé** : lecture des filtres 0,0061 $ + rédaction 0,0205 $ = 0,0266 $ ; **compté par l'entrée** : 0,0266 $
- **Ventilation conservée** : competence `calendrier.prochaines_epreuves` 0,0061 $ ; etape `redaction` 0,0205 $

Total simulé de cette conversation : **0,0266 $** de modèles ; **0,0266 $** comptés dans l'état.

## Conversation E : le fournisseur rend un autre nom de modèle (inventé)

Nom non inscrit aux tarifs : sur un tour avec rédaction, la garde arrête après le paiement de la lecture des filtres.

### Tour 1 — « Quelle est ma prochaine compétition, et analyse ma dernière carte. »

- **Compétence** : calendrier.prochaines_epreuves : **ok** ; data.analyse_carte : **indisponible** (non_isole_en_recette) — thème lu par le conducteur : calendrier+data
- **Données** : lecture par la Passerelle, arguments `{"action":"rechercher","limite":10,"perimetre":"tous"}` ; rendu (inventé) : Trophee Zephyrine, Coupe des Lunaisons
- **Messages précédents partis au modèle des filtres** : aucun
- **Voie** : tour arrêté
- **Arrêt** : `GARDE_BUDGET : appel de modèle indirect non tarifé (calendrier) : coût inconnu — aucun appel payant lancé`
- **Réponse au joueur** (tour non appliqué : erreur_conducteur) :

  > Ce message n’a pas pu être traité.

- **Compte ou fiche dans les requêtes aux modèles** : absents
- **Coût simulé** : lecture des filtres 0,0061 $ = 0,0061 $ ; **compté par l'entrée** : rien (tour echec)

Total simulé de cette conversation : **0,0061 $** de modèles ; **0,0000 $** comptés dans l'état.

## Conversation D : sans fiche saisie dans l'entrée (réglage livré)

Le conducteur n'autorise aucune donnée ; une rédaction est payée pour le dire.

### Tour 1 — « Quelle est ma prochaine compétition ? »

- **Compétence** : calendrier.prochaines_epreuves : **refus** (identite_non_prouvee) — thème lu par le conducteur : calendrier
- **Données** : aucune lecture
- **Voie** : rédaction [modèle SCRIPTÉ]
- **Réponse au joueur** :

  > Je ne peux pas consulter le calendrier pour le moment.

- **Texte validé du Calendrier dans les requêtes de rédaction** (contacts, liens, noms inventés) : absent
- **Compte ou fiche dans les requêtes aux modèles** : absents
- **Coût simulé** : rédaction 0,0205 $ = 0,0205 $ ; **compté par l'entrée** : 0,0205 $
- **Ventilation conservée** : competence `calendrier.prochaines_epreuves` 0,0000 $ ; etape `redaction` 0,0205 $

Total simulé de cette conversation : **0,0205 $** de modèles ; **0,0205 $** comptés dans l'état.


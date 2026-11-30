// NILS CAMPAGNE — Paramètres d'installation de l'appelant de campagne (candidat v0.4.1). À RENSEIGNER PAR KRIS (séance 2), dans ce nœud seulement. Valeurs livrées : inexploitables (la garde refuse) ; aucune campagne ouverte.
// Le jeton de campagne n'est PAS ici : il vit dans le credential « NILS Campagne - jeton » (Header Auth, en-tête X-NILS-Campagne), comparé par n8n à l'arrivée.
return [{ json: {
  conducteur_id: 'A_REMPLACER_PAR_ID_DU_CANDIDAT_IMPORTE',
  table_registre_id: 'A_REMPLACER_PAR_ID_TABLE_REGISTRE_CAMPAGNES',
  // Enveloppes par agent (D-082, initiales, USD) : plafond appliqué ici (côté recette) sur le cumul du registre de l'enveloppe, toutes campagnes confondues.
  enveloppes_usd: { 'ENV-DEVOS': 10, 'ENV-QUALYS': 15, 'ENV-BENCH': 15, 'ENV-KRIS': 10 },
  // Table campagne -> enveloppe. La requête porte aussi le nom de l'enveloppe (champ « enveloppe ») : un écart avec cette table est refusé. Une campagne absente de la table est refusée.
  campagne_enveloppe: { 'CAMP-INT-01': 'ENV-DEVOS', 'CAMP-EVAL-01': 'ENV-QUALYS', 'CAMP-DIALOGUE-KRIS': 'ENV-KRIS', 'CAMP-QR-01': 'ENV-QUALYS', 'CAMP-QR-02': 'ENV-QUALYS', 'CAMP-QR-01R': 'ENV-QUALYS', 'CAMP-QR-02R': 'ENV-QUALYS' },
  // Interrupteur : seules les campagnes listées ici sont acceptées. Liste vide = tout est refusé. Kris ouvre une campagne en la nommant ici, la referme après.
  campagnes_ouvertes: [],
  // Échéance d'ouverture du canal (SEC-NE-20, E1) : date ISO 8601 AVEC décalage horaire explicite (« Z » ou « ±hh:mm »), par exemple '2026-12-07T18:00:00+01:00'. Au plus 7 jours après le moment de la requête.
  // Livrée à null : la garde refuse (canal_sans_echeance). Passée : canal_expire. Au-delà de 7 jours : echeance_trop_lointaine. Kris la renseigne à chaque ouverture et la prolonge en une seule modification.
  ouvert_jusqu_au: null,
  // Fenêtre de la garde budgétaire du conducteur : au plus 5 USD par requête (le conducteur refuse une enveloppe supérieure à 5).
  fenetre_requete_usd: 5,
  // Bornes de jetons PAR ÉTAPE pour l'estimation conservatrice (catégorie « estimé », D-082) d'un appel non mesuré.
  //  - sortie 4000 = max_output_tokens imposé par la garde du conducteur (configuré dans le conducteur) ;
  //  - entrée 40000 = borne DEVOS, à confirmer par Kris (la taille du contexte effectivement envoyé n'est reprise que si le conducteur la rend : garde_budget_resultat.entree_estimee_jetons).
  bornes_jetons: { entree: 40000, sortie: 4000 },
  // Tarif d'embedding (USD par million de jetons) : à renseigner par Kris (fiche de séance 2). null = tout appel d'embedding indirect est refusé par la garde du conducteur (conversation interrompue, campagne poursuivie).
  tarif_embedding_usd_par_million: null
} }];

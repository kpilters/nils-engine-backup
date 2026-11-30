// NILS CAMPAGNE — Paramètres d'installation de l'appelant de campagne (candidat v0.4.1). À RENSEIGNER PAR KRIS (séance 2), dans ce nœud seulement. Valeurs livrées : inexploitables (la garde refuse) ; aucune campagne ouverte.
// Le jeton de campagne n'est PAS ici : il vit dans le credential « NILS Campagne - jeton » (Header Auth, en-tête X-NILS-Campagne), comparé par n8n à l'arrivée.
return [{ json: {
  conducteur_id: 'A_REMPLACER_PAR_ID_DU_CANDIDAT_IMPORTE',
  table_registre_id: 'A_REMPLACER_PAR_ID_TABLE_REGISTRE_CAMPAGNES',
  // Plafond de chaque campagne, appliqué ici (côté recette) sur le cumul du registre. Une campagne absente de cette liste est refusée.
  plafonds_campagne_usd: { 'CAMP-INT-01': 10, 'CAMP-EVAL-01': 60, 'CAMP-DIALOGUE-KRIS': 5 },
  // Interrupteur : seules les campagnes listées ici sont acceptées. Liste vide = tout est refusé. Kris ouvre une campagne en la nommant ici, la referme après.
  campagnes_ouvertes: [],
  // Fenêtre de la garde budgétaire du conducteur : au plus 5 USD par requête (le conducteur refuse une enveloppe supérieure à 5).
  fenetre_requete_usd: 5,
  // Estimation (marquée « estimé » dans les sorties) d'un appel modèle de compétence non mesuré, en USD.
  forfait_competence_llm_usd: 0.01,
  // Tarif d'embedding (USD par million de jetons) : à renseigner par Kris (fiche de séance 2). null = tout appel d'embedding indirect est refusé par la garde du conducteur.
  tarif_embedding_usd_par_million: null
} }];

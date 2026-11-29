# Essai transactionnel annule 2a / C-9 — 28/11/2026 (EOS Recette, session postgres, rollback force par exception)
Methode : bloc DO unique ; resultat renvoye dans le message d'une exception P0001 (rollback automatique, aucune ecriture persistante).
Resultat brut :
- revoke : sans_erreur (aucun message de refus) — mais SANS EFFET.
- acl_avant = acl_apres = {mnemo_carnet_proprietaire=X/mnemo_carnet_proprietaire, service_role=X/mnemo_carnet_proprietaire, mnemo_nuit_appel=X/mnemo_carnet_proprietaire}
- acl_fonctions md5 : avant 8325ba702a392ea3416bc26e5d75768b ; apres REVOKE (dans la transaction) 8325ba702a392ea3416bc26e5d75768b  (attendu dc43dfd1... : NON atteint)
- nuit_avant = true ; nuit_apres_carnet_oublier(4) = true (attendu false : ECHEC) ; role mnemo_nuit_appel conserve EXECUTE.
- Autres droits preserves : carnet_oublier_ligne(9)=true, carnet_consolider=true, nils_ordre_ligne_verifier=true ; nils_ordre_ligne_oubli=false, nils_ordre_appliquer=false, objectif_declarer=false ; service_role garde EXECUTE=true.
- pg_auth_members md5 avant = apres = 4ee859701f227eb76b8bef4dc31633a2 (aucun changement de membership).
Etat apres rollback (releve independant) : acl_fonctions 8325ba702a392ea3416bc26e5d75768b ; 57 tours ; 3 qualifications.
VERDICT : le REVOKE par postgres est un non-evenement silencieux (R-2a-1 confirmee). ARRET et restitution comme demande. La variante B (membership transitoire) n'a PAS ete essayee : GO distinct requis.
Consequence : le script d'application atomique auto-verifie (LOT2a_C9_application_ATOMIQUE_AUTOVERIFIEE_apres_GO.sql) rendrait 'C-9 non applique' et annulerait tout : il ne peut etre lance en l'etat.

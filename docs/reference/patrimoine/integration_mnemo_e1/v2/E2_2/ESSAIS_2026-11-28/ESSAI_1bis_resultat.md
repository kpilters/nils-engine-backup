# Essai transactionnel annule lot 1 bis — 28/11/2026 (EOS Recette, postgres, rollback force par exception)
Preuve 40 -> 0 -> 40, aucune fixture :
- AVANT : 40 lignes, md5(ids) 28b9f1eca875db86f8a3c26d876c6c7e ; md5 viewdef 1c418b26b143fb0274bcb433ec1085fb ; proprietaire postgres ; ACL {postgres=arwdDxtm, service_role=arwdDxtm, mnemo_lecture=r, mnemo_ecriture=r} ; 8 colonnes id,membre_id,cree_le,message,reponse,statut,fiche_id,session_id.
- DANS LA TRANSACTION (CREATE OR REPLACE VIEW du lot 1 bis) : 0 ligne sous postgres, 0 sous set local role mnemo_lecture, 0 sous mnemo_ecriture ; md5(string_agg) = NULL (sur zero ligne, comme exige) ; md5 viewdef e03d5763bb581ce10d84f3319dbfef63 ; proprietaire et ACL identiques ; colonnes identiques ; 57 tours, 3 qualifications.
- APRES ROLLBACK : 40 lignes, md5 28b9f1eca875db86f8a3c26d876c6c7e, viewdef 1c418b26..., 57 tours, 3 qualifications, sequence 88.
Non faits ici (hors GO) : preuve sous le vrai login mnemo_nuit (W3, etape 4 apres application) ; E1-13 apres application. La nouvelle empreinte de definition (e03d5763...) est a ajouter a la base E1-13.

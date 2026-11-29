# Lot 2c / 2c-bis — addendum au contrat (28/11/2026) — PREPARATION, AUCUNE APPLICATION, AUCUN SQL LANCE
## Arbitrages de Kris retenus
- Chemin d'ecriture = chemin de JOUR, porte par le conducteur conversationnel, apres identification et inscription du tour utilisateur. JEV qualifie l'intention et sa portee ; CORE controle appartenance, tour, ordre, qualification, atomicite avant ecriture. Mnemo (nuit) ne cree ni ne reprend jamais un engagement (test E8).
- p_session = session du tour ; p_tour_id = id du tour utilisateur ; p_op_idx = rang deterministe de l'operation dans le tour (1,2,...), emis par JEV/conducteur.
## Les sept corrections du §4.3 du verdict SECURITY, integrees au contrat
1. Doublon : `nils_ordre_appliquer` -> `doublon` => AUCUNE ecriture (ni cle, ni engagement) ; resultat renvoye tel quel. (corrige §2.2)
2. Reprise qualifiee : pour une cle portant une frontiere d'oubli, nouvelle declaration exige une qualification `declaration` ou `correction` du tour porteur, meme empreinte, source `core` ou `jev` ; sinon refus visible, aucune ecriture. Sans frontiere : non exigee par 2c.
3. Atomicite de l'oubli : inscription de la frontiere + retrait cle/engagement dans la meme transaction ; si l'inscription n'a pas lieu (absente/obsolete/refuse) rien n'est retire et la frontiere existante est preservee.
4. Empreinte de qualification d'un engagement = sha256 hex de `engagement:<cle>` (format `^[0-9a-f]{64}$`) ; hash de l'engagement = md5/sha256 du `jsonb` normalise (cles triees, `jsonb::text`). Meme (tour, op) + hash different => `conflit`.
5. Appartenance : le tour appartient a (membre, fiche) et sa session = celle de l'appel ; cle d'un autre membre/fiche => refus (E4).
6. Contournement : tant que `objectif_declarer(4)` et `carnet_oublier(4)` restent executables par service_role, la protection est contournable => **2c-bis (REVOKE EXECUTE sur les anciennes signatures a service_role) obligatoire avant de declarer E2 complet, apres migration de tous les appelants (C4).**
7. Tests : E1-E8 + **E9** (doublon : aucune ecriture, compteurs et empreintes inchanges) + **E10** (reprise sans qualification : refusee ; avec qualification : acceptee).
## Matrice de tests (2c)
E1 declaration nouvelle ; E2 rejeu anterieur a l'oubli => obsolete, aucune ecriture ; E3 reprise ulterieure qualifiee ; E4 autre membre/fiche refuse ; E5 conflit de hash ; E6 oubli atomique (frontiere absente => rien retire) ; E7 tous chemins proteges (ancienne signature fermee apres 2c-bis) ; E8 nuit n'appelle jamais ; E9 doublon sans ecriture ; E10 reprise avec/sans qualification.
## Lot 2c-bis (preparation, non applique)
Contenu : `revoke execute on function public.objectif_declarer(text,text,text,jsonb) from service_role;` et idem `carnet_oublier(text,text,text[],bigint)` — **seulement apres C4 sans appelant restant**. Meme probleme d'octroyant que 2a a verifier (R-2a-1) : essai annule obligatoire, lecture sur has_function_privilege, jamais sur l'absence d'erreur.
## C4 — inventaire des appelants (etat)
- Fait : base (aucune fonction publique n'appelle objectif_declarer/carnet_oublier en dehors des corps 2a), Edge Functions : aucune ; 16 workflows n8n de la chaine : aucun appel.
- A faire (non realise ici) : ~70 workflows n8n restants (recherche par nom de fonction), scripts W3 (par registre SECURITY/Hermes), appels serveur Fanzone (code du projet, a lire par Antigravity/Fanzone). Sans resultat de ces trois sources, 2c-bis reste bloque.
## C5 — contrat de qualification (a coordonner JEV/MEMORY)
Qualification `demande_oubli` d'un tour, empreinte d'engagement (point 4), posee par JEV ou CORE, jamais par Mnemo ni le pilote. Transmis dans la note de coordination.
## SQL de la surcharge
Non ecrit volontairement : ratifie comme direction de conception seulement ; redaction du SQL (surcharge a 7+ arguments, retour arriere DROP, attendus E1-13) des que C4 et C5 sont tranches.

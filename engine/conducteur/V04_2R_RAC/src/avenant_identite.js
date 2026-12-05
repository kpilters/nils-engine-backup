// AV-IDENTITE (D-483, D-485 ; preparation/SOURCES/AV-IDENTITE.md §1 et §2) : avenant aux deux lectures d'identité gelées du conducteur.
// Les deux nœuds visent la cible à deux bases : la liste pilote dans le schéma engine (EOS Production), le sceau par la porte (FanZone Production).
// Module PUR : transforme un nœud gelé à l'assemblage. Seuls « parameters.query » et « credentials » changent. L'export gelé n'est pas modifié ;
// de l'ancienne requête, seuls les noms d'objets cités par l'avenant servent d'ancres. Identifiants n8n livrés en emplacements.
'use strict';
const COMPTES = 'Comptes de test (lecture seule)';
const SCEAU = 'Sceller l\'identité (lecture seule)';
const NOEUDS = Object.freeze([COMPTES, SCEAU]);

const AVENANT = Object.freeze({
  // §2.2 : liste pilote dans engine.parametres (O-4) ; le mode « compte_test » du banc est fermé (liste vide).
  [COMPTES]: Object.freeze({
    identifiantAvant: 'NILS EOS Recette - n8n',
    ancres: Object.freeze(['supervision.comptes_test', 'public.kg_reglage']),
    remplacement: false,
    identifiant: Object.freeze({ id: 'A_RENSEIGNER_ID_IDENTIFIANT_ENGINE', name: 'EOS — nils_engine' }),
    query: [
      'set transaction read only; select \'{}\'::text[] as comptes_test,',
      'coalesce((select array(select lower(x) from jsonb_array_elements_text(valeur) as x) from engine.parametres where cle = \'conducteur_comptes\'), \'{}\'::text[]) as conducteur_comptes;',
    ].join('\n'),
  }),
  // §2.1 : sceau par la porte, entrée « identite » de nils_consultation.consulter (O-1, O-3).
  [SCEAU]: Object.freeze({
    identifiantAvant: 'NILS FanZone Recette - n8n',
    ancres: Object.freeze(['public._nils_fiche_active_compte']),
    remplacement: true,
    identifiant: Object.freeze({ id: 'A_RENSEIGNER_ID_IDENTIFIANT_PASSERELLE_FANZONE', name: 'FanZone — nils_passerelle' }),
    query: [
      'set transaction read only; select case when s.r->>\'ok\' = \'true\' and s.r->\'resultat\'->>\'joueur_id\' is not null then s.r->\'resultat\' end as fiche',
      'from (select nils_consultation.consulter(case when $1 ~* \'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$\' then $1::uuid end, \'identite\', \'{}\'::jsonb) as r) s;',
    ].join('\n'),
  }),
});

const refus = (nom, motif) => { throw new Error('avenant identité : ' + motif + ' (' + nom + ')'); };   // aucun contenu du nœud dans le message

// (nom, nœud gelé) -> nœud neuf. Ancre absente ou répétée, forme inattendue : exception, rien n'est transformé.
function appliquer(nom, noeud) {
  const a = Object.prototype.hasOwnProperty.call(AVENANT, nom) ? AVENANT[nom] : null;
  if (!a) refus(nom, 'nœud hors de l\'avenant');
  if (!noeud || noeud.name !== nom || noeud.type !== 'n8n-nodes-base.postgres') refus(nom, 'nœud inattendu');
  const p = noeud.parameters || {}, cr = noeud.credentials || {};
  if (p.operation !== 'executeQuery' || typeof p.query !== 'string' || p.query.startsWith('=')) refus(nom, 'requête de forme inattendue');
  for (const x of a.ancres) if (p.query.split(x).length !== 2) refus(nom, 'ancre absente ou présente plus d\'une fois');
  if (Object.keys(cr).join() !== 'postgres' || !cr.postgres || cr.postgres.name !== a.identifiantAvant) refus(nom, 'identifiant d\'origine inattendu');
  if ((typeof (p.options || {}).queryReplacement === 'string') !== a.remplacement) refus(nom, 'paramètres de requête inattendus');
  if (noeud.onError !== 'continueRegularOutput') refus(nom, 'traitement d\'erreur inattendu');
  return { ...noeud, parameters: { ...p, query: a.query }, credentials: { postgres: { ...a.identifiant } } };
}

module.exports = { NOEUDS, COMPTES, SCEAU, AVENANT, appliquer };

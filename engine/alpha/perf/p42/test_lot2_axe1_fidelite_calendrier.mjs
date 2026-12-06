// Tests hors ligne — Post-RUN_003 Lot 2 (Axe 1 : Fidélité métier dans Calendrier, sans modifier la Passerelle)
// Exécutés sur le code réel extrait de Calendrier 479b3f13 (aucun appel payant, aucune publication).
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {
  patchParametresCalendrierAxe1,
  patchAppelCalendrierAxe1,
  patchSortieCC2Axe1
} from './lot2_axe1_fidelite_calendrier.mjs';

const CAL_EXPORT = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/.system_generated/steps/3083/output.txt';
const calWf = JSON.parse(fs.readFileSync(CAL_EXPORT, 'utf8')).workflow;
const byName = Object.fromEntries(calWf.nodes.map(n => [n.name, n]));

const paramCode = patchParametresCalendrierAxe1(byName['Paramètres calendrier1'].parameters.jsCode);
const appelCode = patchAppelCalendrierAxe1(byName['Appel calendrier1'].parameters.jsCode);
const sortieCode = patchSortieCC2Axe1(byName['Sortie (CC-2)'].parameters.jsCode);

// Vérification syntaxe JS
new Function('$', paramCode);
new Function('$', '$input', appelCode);
new Function('$', '$input', sortieCode);

// Vérifier que le schéma Paramètres calendrier1 contient bien la liste fermée
assert.ok(paramCode.includes("contraintes_non_supportees: { type: 'array'"));
assert.ok(paramCode.includes("'places_disponibles'"));
assert.ok(paramCode.includes("'taille_equipe'"));

function runSortie({ message, filtres, contraintes_non_supportees = [], retour, repReponse = 'Résultat test', repDecision = 'repondu' }) {
  const nodes = {
    "Lire l'appel (CC-1)": { message, appel: { capacite: 'calendrier.rechercher', requete_id: 'req-1', sujet_id: null, chaine: ['orchestrateur', 'conducteur'] } },
    'Contrôle serveur': {
      config: { fixture: false, restitution_autorisee: true, modele: 'gpt-6.2-sol', tarif_usd_par_million: { entree: 2, sortie: 10 } },
      identite: { compte: 'compte-test' }
    },
    'Réponse calendrier1': { decision: repDecision, reponse: repReponse, flags: [], type_reponse: 'donnees', choix: [] },
    'Retour Passerelle': retour,
    'Panne simulée (banc)': null,
    'Appel calendrier1': {
      filtres_calendrier: filtres,
      contraintes_non_supportees,
      comprehension_ok: true,
      tokens_in: 2000,
      tokens_out: 60
    },
    'Comprendre le calendrier (OpenAI)': { model: 'gpt-6.2-sol' }
  };
  const $ = name => ({ first: () => ({ json: nodes[name] }) });
  const fn = new Function('$', '$input', sortieCode);
  return fn($, { first: () => ({ json: {} }) })[0].json;
}

let pass = 0;

// 1. V2-097 : scramble à deux + green-fee < 60 euros -> exécuté vs transmis + non filtré (tarif, taille_equipe)
{
  const out = runSortie({
    message: 'Trouve-moi uniquement des compétitions en scramble à deux en Auvergne au mois de juillet, avec un green-fee inférieur à 60 euros.',
    filtres: { perimetre: 'club', periode: 'mois:7', formes: ['scramble'], lieu: 'en Auvergne' },
    contraintes_non_supportees: ['tarif', 'taille_equipe'],
    retour: {
      _raccord: { ok: true, statut: 'ok', source: { type: 'passerelle', nom: 'calendrier' }, trace: {} },
      perimetre: 'club',
      statut: 'ok',
      lieu: { statut: 'ok', libelle: 'en Auvergne (03, 15, 43, 63)' },
      club: {
        statut: 'ok', total: 1,
        fenetre: { du: '2027-07-01', au: '2027-07-31' },
        competitions: [{ nom: 'INTERCLUB', date_debut: '2027-07-28', date_fin: '2027-07-28', golf: 'VOLCANS', lieu: 'ORCINES' }]
      }
    }
  });
  const ca = out.resultat.criteres_appliques;
  assert.equal(ca.executes.perimetre, 'club');
  assert.equal(ca.executes.lieu, 'en Auvergne (03, 15, 43, 63)');
  assert.deepEqual(ca.executes.fenetre, { du: '2027-07-01', au: '2027-07-31' });
  assert.deepEqual(ca.transmis.formes, ['scramble']);
  assert.ok(ca.filtres_non_appliques.includes('tarif'));
  assert.ok(ca.filtres_non_appliques.includes('taille_equipe'));
  assert.ok(out.texte_valide.texte.includes('[Filtres exécutés : périmètre club · lieu : en Auvergne (03, 15, 43, 63) · période 2027-07-01 au 2027-07-31'));
  assert.ok(out.texte_valide.texte.includes('[Filtres transmis : forme : scramble]'));
  assert.ok(out.texte_valide.texte.includes('[Non filtré par le calendrier : tarif / green-fee, taille d\'équipe]'));
  pass++;
}

// 2. V2-011 : recherche fédérale vide valide (brut.statut === 'aucune' && racc.ok === true) -> PAS bloc_non_lu, distingue exécuté vs transmis
{
  const out = runSortie({
    message: 'Quels Grands Prix se jouent en Nouvelle-Aquitaine en octobre ?',
    filtres: { perimetre: 'federal', periode: 'mois:10', familles: ['grand_prix'], lieu: 'en Nouvelle-Aquitaine' },
    retour: {
      _raccord: { ok: true, statut: 'ok', source: { type: 'passerelle', nom: 'calendrier' }, trace: {} },
      perimetre: 'federal',
      statut: 'aucune',
      lieu: { statut: 'ok', ligue: 'NAQ', ligue_libelle: 'Nouvelle-Aquitaine' }
    },
    repReponse: 'Je ne trouve rien dans le calendrier pour cette demande.'
  });
  assert.equal(out.statut, 'vide');
  assert.ok(!out.manques.includes('bloc_non_lu'), 'V2-011: aucune valide ne doit PAS lever bloc_non_lu');
  const ca = out.resultat.criteres_appliques;
  assert.equal(ca.executes.perimetre, 'federal');
  assert.equal(ca.executes.lieu, 'Nouvelle-Aquitaine');
  assert.equal(ca.executes.fenetre, null, 'fenetre non échoée par Passerelle ne doit PAS apparaître en exécuté');
  assert.equal(ca.transmis.periode, 'mois:10');
  assert.deepEqual(ca.transmis.familles, ['grand_prix']);
  assert.ok(out.texte_valide.texte.includes('[Filtres exécutés : périmètre federal · lieu : Nouvelle-Aquitaine · portée : zone géographique]'));
  assert.ok(out.texte_valide.texte.includes('[Filtres transmis : période mois:10 · type : grand_prix]'));
  pass++;
}

// 3. V2-098 / Q-A1-2 : fédéral vide + "Grand Prix" + "places disponibles" -> places_disponibles signalé, PAS de faux positif tarif !
{
  const out = runSortie({
    message: 'Y a-t-il un Grand Prix en décembre en Corse où il reste encore des places disponibles ?',
    filtres: { perimetre: 'federal', periode: 'mois:12', familles: ['grand_prix'], lieu: 'en Corse' },
    retour: {
      _raccord: { ok: true, statut: 'ok', source: { type: 'passerelle', nom: 'calendrier' }, trace: {} },
      perimetre: 'federal',
      statut: 'aucune',
      lieu: { statut: 'ok', libelle: 'Corse' }
    }
  });
  assert.ok(!out.manques.includes('bloc_non_lu'));
  assert.ok(out.resultat.criteres_appliques.filtres_non_appliques.includes('places_disponibles'));
  assert.ok(!out.resultat.criteres_appliques.filtres_non_appliques.includes('tarif'), 'Grand Prix ne doit PAS déclencher tarif');
  assert.ok(out.texte_valide.texte.includes('places disponibles'));
  assert.ok(!out.texte_valide.texte.includes('tarif / green-fee'));
  pass++;
}

// 3b. Contre-exemple : "Grand Prix" + "prix du green-fee" -> tarif DOIT rester détecté
{
  const out = runSortie({
    message: 'Quel est le prix du green-fee pour les Grands Prix en Bretagne ?',
    filtres: { perimetre: 'federal', familles: ['grand_prix'], lieu: 'en Bretagne' },
    retour: {
      _raccord: { ok: true, statut: 'ok', source: { type: 'passerelle', nom: 'calendrier' }, trace: {} },
      perimetre: 'federal',
      statut: 'aucune',
      lieu: { statut: 'ok', libelle: 'Bretagne' }
    }
  });
  assert.ok(out.resultat.criteres_appliques.filtres_non_appliques.includes('tarif'), 'prix du green-fee doit rester détecté');
  pass++;
}

// 3c. Contre-exemple : "Grand Prix" + "moins de 50 €" -> tarif DOIT rester détecté
{
  const out = runSortie({
    message: 'Trouve-moi un Grand Prix à moins de 50 € en Occitanie.',
    filtres: { perimetre: 'federal', familles: ['grand_prix'], lieu: 'en Occitanie' },
    retour: {
      _raccord: { ok: true, statut: 'ok', source: { type: 'passerelle', nom: 'calendrier' }, trace: {} },
      perimetre: 'federal',
      statut: 'aucune',
      lieu: { statut: 'ok', libelle: 'Occitanie' }
    }
  });
  assert.ok(out.resultat.criteres_appliques.filtres_non_appliques.includes('tarif'), 'moins de 50 € doit rester détecté');
  pass++;
}

// 4. Contre-exemple critique : réponse Passerelle sans bloc ET statut !== 'aucune' -> DOIT rester bloc_non_lu (un échec reste un échec)
{
  const out = runSortie({
    message: 'Quels Grands Prix en Bretagne en septembre ?',
    filtres: { perimetre: 'federal', periode: 'mois:9', familles: ['grand_prix'], lieu: 'en Bretagne' },
    retour: {
      _raccord: { ok: true, statut: 'ok', source: { type: 'passerelle', nom: 'calendrier' }, trace: {} },
      perimetre: 'federal',
      statut: 'erreur_sql'
    }
  });
  assert.ok(out.manques.includes('bloc_non_lu'), 'Statut !== aucune sans bloc doit rester bloc_non_lu');
  assert.ok(out.conclusions_interdites.some(c => c.includes('résultat de recherche non lu')));
  pass++;
}

// 5. Contre-exemple critique : panne Passerelle (_raccord.ok === false) -> DOIT rester indisponible
{
  const out = runSortie({
    message: 'Quels Grands Prix en PACA en septembre ?',
    filtres: { perimetre: 'federal', periode: 'mois:9', familles: ['grand_prix'], lieu: 'en PACA' },
    retour: {
      _raccord: { ok: false, statut: 'indisponible', motif: 'timeout_passerelle', source: { type: 'passerelle', nom: 'calendrier' }, trace: {} }
    }
  });
  assert.equal(out.statut, 'indisponible');
  assert.ok(out.manques.includes('calendrier_indisponible'));
  assert.equal(out.resultat, null);
  pass++;
}

// 6. Formulation inédite : contrainte week-end + durée en jours
{
  const out = runSortie({
    message: 'Montre-moi les compétitions sur 2 jours en Gironde, uniquement les week-ends.',
    filtres: { perimetre: 'tous', lieu: 'en Gironde' },
    retour: {
      _raccord: { ok: true, statut: 'ok', source: { type: 'passerelle', nom: 'calendrier' }, trace: {} },
      perimetre: 'tous',
      statut: 'aucune',
      lieu: { statut: 'ok', libelle: 'dans le 33 (Gironde)' }
    }
  });
  const na = out.resultat.criteres_appliques.filtres_non_appliques;
  assert.ok(na.includes('duree_en_jours'));
  assert.ok(na.includes('jour_semaine'));
  assert.ok(out.texte_valide.texte.includes('jour de la semaine / week-end'));
  pass++;
}

// 7. Contre-exemple inédit : demande propre sans contrainte non supportée -> aucune ligne "Non filtré"
{
  const out = runSortie({
    message: 'Les compétitions dans le Var en octobre ?',
    filtres: { perimetre: 'tous', periode: 'mois:10', lieu: 'dans le Var' },
    retour: {
      _raccord: { ok: true, statut: 'ok', source: { type: 'passerelle', nom: 'calendrier' }, trace: {} },
      perimetre: 'tous',
      statut: 'ok',
      lieu: { statut: 'ok', libelle: 'dans le 83 (Var)' },
      club: {
        statut: 'ok', total: 1,
        fenetre: { du: '2027-10-01', au: '2027-10-31' },
        competitions: [{ nom: 'OPEN VAR', date_debut: '2027-10-10', date_fin: '2027-10-10', golf: 'VAR', lieu: 'TOULON' }]
      }
    }
  });
  assert.deepEqual(out.resultat.criteres_appliques.filtres_non_appliques, []);
  assert.ok(!out.texte_valide.texte.includes('[Non filtré'));
  pass++;
}

console.log(`TEST_LOT2_AXE1_ALL_PASS: ${pass}/9 assertions OK`);

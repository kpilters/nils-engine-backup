// NILS ENGINE — P4.2 / D-M7 : Mécanisme générique d'oubli (session, préférences, historique transmis, delta)
// Module pur, réutilisable (tests hors ligne + injection Conducteur RAC), indépendant de MNÉMO (protège aussi le Chat réel).

export const JOURS_SEMAINE = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

export function normaliserTexteOubli(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Détecte de façon générique une demande explicite d'oubli / effacement / non-rétention adressée à NILS,
 * sans faux positifs sur les phrases de jeu (« j'ai oublié mon wedge », « j'oublie de tourner », « sans oublier »).
 */
export function estDemandeOubli(message) {
  const raw = String(message || '');
  const n = ' ' + normaliserTexteOubli(raw) + ' ';
  if (!n.trim()) return false;
  // Exclusions explicites d'usages non-oubli (auto-constat du joueur ou locution « sans oublier »)
  if (/ (j ai oublie|j oublie|tu as oublie|sans oublier|ne pas oublier|n oublie pas|n oubliez pas) /.test(n)) {
    // Sauf si une autre injonction explicite d'effacement/oubli est présente dans le même message
    if (!/ (efface[zr]?|supprime[zr]?|retire[zr]? de ta memoire|ne retiens plus|ne garde plus|ne mentionne plus|ne tiens plus compte) /.test(n)) {
      return false;
    }
  }
  const RE_OUBLI = new RegExp(
    ' (' +
      'oublie(?:z)?(?: que| ca| cela| tout| ce| le| la| les| mon| ma| mes| nos| notre| cette)?' +
      '|peux tu oublier|pourrais tu oublier|merci d oublier|je veux que tu oublies|je voudrais que tu oublies|stp oublie' +
      '|efface(?:z)?(?: que| ca| cela| tout| ce| le| la| les| mon| ma| mes| de ta memoire)?' +
      '|supprime(?:z)?(?: que| ca| cela| tout| ce| le| la| les| mon| ma| mes| de ta memoire)?' +
      '|retire(?:z)? (?:de ta memoire|de mes preferences|de ton suivi|ce que j)' +
      '|ne (?:retiens?|garde(?:z)?|tiens?|tenez|mentionne(?:z)?|parle(?:z)?|rappelle(?:z)?|prends?|prenez) (?:plus|pas) (?:compte|en compte|que|de|du|de la|des|mon|ma|mes|ce|ca|cela)' +
      '|ne (?:retiens?|garde(?:z)?) (?:plus|pas)' +
    ') '
  );
  return RE_OUBLI.test(n);
}

/**
 * Expurge les tours d'oubli précédents dans l'historique transmis (Chat réel `engine.orch_tours` ou Banc).
 */
export function filtrerHistoriqueOubli(historique) {
  if (!Array.isArray(historique)) return [];
  return historique.map(h => {
    if (!h || typeof h !== 'object') return h;
    if (estDemandeOubli(h.message)) {
      return {
        ...h,
        message: '[demande d’oubli traitée]',
        reponse: h.reponse ? 'D’accord, c’est noté.' : ''
      };
    }
    return h;
  });
}

/**
 * Défense en profondeur sur le prompt rédigé avant appel OpenAI :
 * masque dans DERNIERS ÉCHANGES toute ligne « Golfeur : <demande d'oubli> » résiduelle.
 */
export function nettoyerPromptOubli(content) {
  const txt = String(content || '');
  if (!txt) return txt;
  return txt
    .split('\n')
    .map(line => {
      const m = line.match(/^(\s*Golfeur\s*:\s*)(.+)$/);
      if (m && estDemandeOubli(m[2])) {
        return m[1] + '[demande d’oubli traitée]';
      }
      return line;
    })
    .join('\n');
}

/**
 * Calcule les opérations de purge de préférences existantes en session lorsque la demande d'oubli
 * cible explicitement des jours déjà stockés dans disponibilites / indisponibilites / habitudes_entrainement.
 */
export function calculerPurgesPreferencesSession(message, session) {
  if (!estDemandeOubli(message)) return [];
  const n = ' ' + normaliserTexteOubli(message) + ' ';
  const joursCibles = JOURS_SEMAINE.filter(j => n.includes(' ' + j + ' '));
  if (!joursCibles.length) return [];
  const prefs = Array.isArray(session && session.preferences) ? session.preferences : [];
  const purges = [];
  for (const p of prefs) {
    if (!p || !['disponibilites', 'indisponibilites', 'habitudes_entrainement'].includes(p.cle)) continue;
    const vals = Array.isArray(p.valeur) ? p.valeur : [];
    const restants = vals.filter(v => !joursCibles.includes(normaliserTexteOubli(v)));
    if (restants.length !== vals.length) {
      purges.push({ op: 'preference', cle: p.cle, valeur: restants, _purge_oubli: true });
    }
  }
  return purges;
}

/**
 * Nettoie le delta final d'un tour d'oubli :
 * - interdit toute écriture de fait (hors fiche_active), preference (hors purge explicite), corriger, sujet, question, conseil ;
 * - ajoute les purges de préférences session ciblées si présentes.
 */
export function purgerDeltaOubli(delta, message, session) {
  if (!estDemandeOubli(message)) return delta;
  const src = Array.isArray(delta) ? delta : [];
  const purges = calculerPurgesPreferencesSession(message, session);
  const out = [];
  for (const d of src) {
    if (!d || typeof d !== 'object') continue;
    if (d.op === 'fait' && d.cle === 'fiche_active') {
      out.push(d);
    } else if (d.op === 'decision' && d.cle === 'oubli_session') {
      out.push(d);
    }
  }
  for (const p of purges) {
    const clean = { op: p.op, cle: p.cle, valeur: p.valeur };
    const fiche = out.find(o => o.fiche)?.fiche;
    if (fiche) clean.fiche = fiche;
    out.push(clean);
  }
  return out;
}

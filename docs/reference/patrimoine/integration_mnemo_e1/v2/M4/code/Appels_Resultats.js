// v0.1.13-mem (E1) : le résultat de la lecture mémoire est rendu à part (champ « memoire »), jamais dans « resultats » : les nœuds du conducteur qui lisent « resultats » restent inchangés.
const tous = $input.all().map(i => i.json).filter(x => x && x.capacite).sort((a, b) => a.n - b.n);
const memoire = tous.find(x => x.competence === 'memoire') || null;
const items = tous.filter(x => x.competence !== 'memoire');
return [{ json: { resultats: items, n: items.length, memoire } }];

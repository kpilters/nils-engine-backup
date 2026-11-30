// NILS — conducteur v0.4.0-cand — « v0.4 Sortie (terminal) ». Rend telle quelle l'enveloppe terminale construite par « v0.4 Aiguillage » (sans compétence, sans rédaction, sans écriture).
return $input.all().map(it => { const { v04_terminal, ...r } = it.json; return { json: r }; });

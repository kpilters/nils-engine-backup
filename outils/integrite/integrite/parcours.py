"""Parcours d'un dossier (contrat 2)."""

import os


class ResultatParcours:
    def __init__(self):
        self.fichiers = {}        # chemin relatif normalise -> chemin absolu
        self.erreurs = []         # (chemin relatif, message)
        self.avertissements = []  # (chemin relatif, message)


def cle_comparaison(chemin):
    """Chemin absolu resolu et normalise selon les regles de Windows."""
    return os.path.normcase(os.path.realpath(chemin))


def parcourir(racine, exclu=None):
    """Parcourt `racine` recursivement sans suivre les liens.

    `exclu` : cle_comparaison d'un fichier a ne jamais retenir.
    Les erreurs n'interrompent pas le parcours.
    """
    res = ResultatParcours()
    racine_abs = os.path.abspath(racine)
    racine_reelle = os.path.realpath(racine) if exclu is not None else None
    pile = [(racine_abs, "")]
    while pile:
        dossier, prefixe = pile.pop()
        try:
            with os.scandir(dossier) as it:
                entrees = list(it)
        except OSError as e:
            res.erreurs.append((prefixe or ".", "dossier illisible : %s" % (e.strerror or e)))
            continue
        for entree in entrees:
            nom = entree.name
            rel = prefixe + nom
            try:
                nom.encode("utf-8")
            except UnicodeEncodeError:
                res.erreurs.append((rel, "nom non encodable en UTF-8"))
                continue
            try:
                if entree.is_symlink() or entree.is_junction():
                    res.avertissements.append((rel, "lien non suivi"))
                    continue
                if entree.is_dir(follow_symlinks=False):
                    pile.append((entree.path, rel + "/"))
                    continue
                if not entree.is_file(follow_symlinks=False):
                    continue
            except OSError as e:
                res.erreurs.append((rel, "entree illisible : %s" % (e.strerror or e)))
                continue
            if exclu is not None:
                candidat = os.path.join(racine_reelle, *rel.split("/"))
                if os.path.normcase(candidat) == exclu:
                    continue
            res.fichiers[rel] = entree.path
    return res

"""Interface en ligne de commande de integrite."""

import argparse
import os
import sys
import tempfile

from ._version import VERSION
from .empreinte import empreinte_fichier
from .format import ManifesteInvalide, lire_manifeste, serialiser
from .parcours import cle_comparaison, parcourir


def _err(msg):
    sys.stderr.write("integrite: erreur: %s\n" % msg)


def _avert(msg):
    sys.stderr.write("integrite: avertissement: %s\n" % msg)


class _Parseur(argparse.ArgumentParser):
    """Erreurs d'usage au format du contrat (1.4) : prefixe `integrite: erreur: `."""

    def error(self, message):
        self.print_usage(sys.stderr)
        sys.stderr.write("integrite: erreur: %s\n" % message)
        raise SystemExit(2)


def _construire_parseur():
    p = _Parseur(
        prog="integrite",
        description="Manifeste, verification et doublons d'un dossier (SHA-256).",
        allow_abbrev=False,
        color=False,
    )
    p.add_argument("--version", action="version", version="integrite " + VERSION)
    sp = p.add_subparsers(dest="commande", required=True, metavar="sous-commande")

    m = sp.add_parser("manifeste", help="produire le manifeste d'un dossier",
                      allow_abbrev=False, color=False)
    m.add_argument("dossier")
    m.add_argument("-o", "--sortie", metavar="FICHIER",
                   help="ecrire le manifeste dans FICHIER")
    m.add_argument("--ecraser", action="store_true",
                   help="autoriser le remplacement de FICHIER existant")

    v = sp.add_parser("verifier", help="verifier un dossier contre un manifeste",
                      allow_abbrev=False, color=False)
    v.add_argument("dossier")
    v.add_argument("manifeste")

    d = sp.add_parser("doublons", help="regrouper les fichiers identiques",
                      description="Regrouper les fichiers identiques d'un dossier. "
                                  "Les fichiers vides (taille 0) sont exclus de la "
                                  "recherche de doublons.",
                      allow_abbrev=False, color=False)
    d.add_argument("dossier")
    return p


def _verifier_dossier(dossier):
    if not os.path.isdir(dossier):
        _err("dossier inexistant ou n'est pas un dossier : %s" % dossier)
        return False
    return True


def _rapporter(res):
    """Emet avertissements et erreurs de parcours. Renvoie True si erreurs."""
    for rel, msg in sorted(res.avertissements):
        _avert("%s : %s" % (rel, msg))
    for rel, msg in sorted(res.erreurs):
        _err("%s : %s" % (rel, msg))
    return bool(res.erreurs)


def _ecrire_atomique(cible, octets, ecraser):
    parent = os.path.dirname(os.path.abspath(cible))
    fd, tmp = tempfile.mkstemp(dir=parent, prefix=".integrite-", suffix=".tmp")
    try:
        with os.fdopen(fd, "wb") as f:
            f.write(octets)
            f.flush()
            os.fsync(f.fileno())
        if ecraser:
            os.replace(tmp, cible)
        else:
            os.rename(tmp, cible)  # echoue si la cible existe
    except BaseException:
        try:
            os.unlink(tmp)
        except OSError:
            pass
        raise


def cmd_manifeste(args):
    if not _verifier_dossier(args.dossier):
        return 2
    exclu = None
    if args.sortie is not None:
        sortie = args.sortie
        if os.path.isdir(sortie):
            _err("la destination est un dossier : %s" % sortie)
            return 2
        if os.path.lexists(sortie) and not args.ecraser:
            _err("destination existante (utiliser --ecraser) : %s" % sortie)
            return 2
        parent = os.path.dirname(os.path.abspath(sortie))
        if not os.path.isdir(parent):
            _err("dossier parent inexistant : %s" % parent)
            return 2
        exclu = cle_comparaison(sortie)

    res = parcourir(args.dossier, exclu)
    erreurs = _rapporter(res)
    entrees = []
    total = 0
    for rel in sorted(res.fichiers):
        try:
            sha, taille = empreinte_fichier(res.fichiers[rel])
        except OSError as e:
            _err("fichier illisible : %s : %s" % (rel, e.strerror or e))
            erreurs = True
            continue
        entrees.append((rel, taille, sha))
        total += taille
    if erreurs:
        return 2

    texte = serialiser(entrees)
    octets = texte.encode("utf-8")
    try:
        if args.sortie is None:
            sys.stdout.write(texte)
            sys.stdout.flush()
        else:
            _ecrire_atomique(args.sortie, octets, args.ecraser)
    except OSError as e:
        _err("ecriture impossible : %s" % (e.strerror or e))
        return 2
    sys.stderr.write("integrite: %d fichiers, %d octets\n" % (len(entrees), total))
    return 0


def cmd_verifier(args):
    if not _verifier_dossier(args.dossier):
        return 2
    try:
        attendu = lire_manifeste(args.manifeste)
    except ManifesteInvalide as e:
        _err("manifeste invalide : %s : %s" % (args.manifeste, e))
        return 2

    res = parcourir(args.dossier, cle_comparaison(args.manifeste))
    if _rapporter(res):
        return 2

    modifies, manquants, en_trop, illisibles = [], [], [], []
    conformes = 0
    for rel, (taille, sha) in attendu.items():
        chemin = res.fichiers.get(rel)
        if chemin is None:
            manquants.append(rel)
            continue
        try:
            if os.stat(chemin).st_size != taille:
                modifies.append(rel)
                continue
            sha_reel, taille_reelle = empreinte_fichier(chemin)
        except OSError as e:
            _err("fichier illisible : %s : %s" % (rel, e.strerror or e))
            illisibles.append(rel)
            continue
        if sha_reel == sha and taille_reelle == taille:
            conformes += 1
        else:
            modifies.append(rel)

    en_trop = [rel for rel in res.fichiers if rel not in attendu]

    lignes = []
    for categorie, liste in (("MODIFIE", modifies), ("MANQUANT", manquants),
                             ("EN_TROP", en_trop), ("ILLISIBLE", illisibles)):
        for rel in sorted(liste):
            lignes.append("%s\t%s\n" % (categorie, rel))
    lignes.append("BILAN conformes=%d modifies=%d manquants=%d en_trop=%d illisibles=%d\n"
                  % (conformes, len(modifies), len(manquants), len(en_trop), len(illisibles)))
    try:
        sys.stdout.write("".join(lignes))
        sys.stdout.flush()
    except OSError as e:
        _err("ecriture impossible : %s" % (e.strerror or e))
        return 2
    if illisibles:
        return 2
    if modifies or manquants or en_trop:
        return 1
    return 0


def cmd_doublons(args):
    if not _verifier_dossier(args.dossier):
        return 2
    res = parcourir(args.dossier)
    if _rapporter(res):
        return 2

    erreur = False
    par_taille = {}
    for rel, chemin in res.fichiers.items():
        try:
            taille = os.stat(chemin).st_size
        except OSError as e:
            _err("fichier illisible : %s : %s" % (rel, e.strerror or e))
            erreur = True
            continue
        if taille > 0:
            par_taille.setdefault(taille, []).append(rel)

    par_empreinte = {}
    for taille, rels in par_taille.items():
        if len(rels) < 2:
            continue
        for rel in rels:
            try:
                sha, taille_reelle = empreinte_fichier(res.fichiers[rel])
            except OSError as e:
                _err("fichier illisible : %s : %s" % (rel, e.strerror or e))
                erreur = True
                continue
            if taille_reelle > 0:
                par_empreinte.setdefault((sha, taille_reelle), []).append(rel)

    groupes = []
    for (sha, taille), rels in par_empreinte.items():
        if len(rels) >= 2:
            groupes.append((sorted(rels), sha, taille))
    groupes.sort(key=lambda g: g[0][0])

    blocs = []
    total = 0
    for rels, sha, taille in groupes:
        total += len(rels)
        bloc = "GROUPE %s taille=%d nombre=%d\n" % (sha, taille, len(rels))
        bloc += "".join("\t%s\n" % r for r in rels)
        blocs.append(bloc)
    sortie = "\n".join(blocs) + "BILAN groupes=%d fichiers=%d\n" % (len(groupes), total)
    try:
        sys.stdout.write(sortie)
        sys.stdout.flush()
    except OSError as e:
        _err("ecriture impossible : %s" % (e.strerror or e))
        return 2
    return 2 if erreur else 0


def _configurer_flux():
    for flux, erreurs in ((sys.stdout, "strict"), (sys.stderr, "backslashreplace")):
        try:
            flux.reconfigure(encoding="utf-8", errors=erreurs, newline="\n")
        except (AttributeError, ValueError):
            pass


def main(argv=None):
    _configurer_flux()
    try:
        try:
            args = _construire_parseur().parse_args(argv)
        except SystemExit as e:
            code = e.code
            return code if isinstance(code, int) else (0 if code is None else 2)
        commandes = {"manifeste": cmd_manifeste, "verifier": cmd_verifier,
                     "doublons": cmd_doublons}
        return commandes[args.commande](args)
    except Exception as e:  # jamais de trace Python : erreur d'entree/execution
        try:
            _err("erreur inattendue : %s : %s" % (type(e).__name__, e))
        except Exception:
            pass
        return 2

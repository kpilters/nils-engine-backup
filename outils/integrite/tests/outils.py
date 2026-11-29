"""Outils communs aux tests : donnees synthetiques creees a l'execution."""

import hashlib
import json
import os
import subprocess
import sys
import tempfile
import unittest

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = os.path.join(RACINE, ".tmp")


class Resultat:
    def __init__(self, cp):
        self.code = cp.returncode
        self.out_octets = cp.stdout
        self.err_octets = cp.stderr
        self.out = cp.stdout.decode("utf-8")
        self.err = cp.stderr.decode("utf-8")


def lancer(*args, cwd=RACINE):
    """Execute python -m integrite en sous-processus, flux lus en octets."""
    cp = subprocess.run([sys.executable, "-m", "integrite", *map(str, args)],
                        cwd=cwd, capture_output=True)
    r = Resultat(cp)
    assert "Traceback" not in r.err, "Traceback sur stderr (CA-03) : " + r.err
    return r


def sha(octets):
    return hashlib.sha256(octets).hexdigest()


def instantane(dossier):
    """{chemin relatif: (taille, sha256)} calcule independamment."""
    res = {}
    for base, dirs, fichiers in os.walk(dossier):
        for f in fichiers:
            p = os.path.join(base, f)
            with open(p, "rb") as fh:
                data = fh.read()
            res[os.path.relpath(p, dossier).replace("\\", "/")] = (len(data), sha(data))
    return res


class CasTemp(unittest.TestCase):
    """Cree un dossier temporaire dans .tmp/ (nettoye a la fin)."""

    def setUp(self):
        os.makedirs(TMP, exist_ok=True)
        self._td = tempfile.TemporaryDirectory(dir=TMP, prefix="t_")
        self.addCleanup(self._td.cleanup)
        self.base = self._td.name
        self.d = os.path.join(self.base, "dossier")   # dossier analyse
        self.hors = os.path.join(self.base, "hors")   # sorties hors dossier
        os.makedirs(self.d)
        os.makedirs(self.hors)

    def ecrire(self, rel, contenu=b"", dossier=None):
        p = os.path.join(dossier or self.d, *rel.split("/"))
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "wb") as f:
            f.write(contenu)
        return p

    def lire(self, p):
        with open(p, "rb") as f:
            return f.read()

    def manifeste_hors(self, nom="m.json"):
        """Produit le manifeste de self.d dans self.hors ; renvoie son chemin."""
        p = os.path.join(self.hors, nom)
        r = lancer("manifeste", self.d, "-o", p)
        self.assertEqual(r.code, 0, r.err)
        return p

    def peupler_trois(self):
        self.ecrire("a.txt", b"alpha")
        self.ecrire("s1/b.txt", b"bravo bravo")
        self.ecrire("s1/s2/c.bin", bytes(range(256)))

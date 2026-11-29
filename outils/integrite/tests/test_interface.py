"""CA-01 a CA-03, CA-31."""

import ast
import os
import subprocess
import sys
import unittest

from tests.outils import RACINE, CasTemp, instantane, lancer


class TestInterface(CasTemp):
    def test_ca01_version(self):
        r = lancer("--version")
        self.assertEqual(r.out_octets, b"integrite 1.0.0\n")
        self.assertEqual(r.code, 0)

    def test_ca01_version_attribut_et_api(self):
        import integrite
        self.assertEqual(integrite.__version__, "1.0.0")
        self.assertTrue(callable(integrite.empreinte_fichier))

    def test_ca01_aide_code_0(self):
        for args in (["--help"], ["manifeste", "--help"], ["verifier", "--help"],
                     ["doublons", "--help"]):
            r = lancer(*args)
            self.assertEqual(r.code, 0)
            self.assertTrue(r.out)
            self.assertNotIn(b"\r", r.out_octets)

    def test_ca34_aide_doublons_fichiers_vides(self):
        """CA-34 : l'aide de doublons indique l'exclusion des fichiers vides."""
        import re
        phrase = "Les fichiers vides (taille 0) sont exclus de la recherche de doublons."
        for colonnes in (None, "40"):
            env = dict(os.environ)
            env.pop("COLUMNS", None)
            if colonnes is not None:
                env["COLUMNS"] = colonnes
            cp = subprocess.run([sys.executable, "-m", "integrite", "doublons", "--help"],
                                cwd=RACINE, capture_output=True, env=env)
            self.assertEqual(cp.returncode, 0)
            self.assertFalse(cp.stdout.startswith(b"\xef\xbb\xbf"))
            self.assertNotIn(b"\r", cp.stdout)
            texte = re.sub(r"[ \t\n]+", " ", cp.stdout.decode("utf-8"))
            self.assertIn(phrase, texte, "COLUMNS=%s" % colonnes)

    def test_ca02_sans_sous_commande(self):
        r = lancer()
        self.assertEqual(r.code, 2)
        self.assertTrue(r.err)
        self.assertEqual(r.out, "")

    def test_ca02_sous_commande_inconnue(self):
        r = lancer("inconnue", self.d)
        self.assertEqual(r.code, 2)
        self.assertTrue(r.err)
        self.assertEqual(r.out, "")

    def test_ca02_verifier_un_seul_argument(self):
        r = lancer("verifier", self.d)
        self.assertEqual(r.code, 2)
        self.assertTrue(r.err)
        self.assertEqual(r.out, "")

    def test_ca02_option_inconnue_et_argument_en_trop(self):
        self.assertEqual(lancer("doublons", self.d, "--zzz").code, 2)
        self.assertEqual(lancer("doublons", self.d, self.d).code, 2)
        self.assertEqual(lancer("manifeste", self.d, "--ecraser", "-x").code, 2)

    def test_ca32_prefixe_erreurs_d_usage(self):
        f = os.path.join(self.hors, "m.json")
        cas = [[], ["inconnue"], ["verifier", self.d], ["doublons", self.d, self.d],
               ["manifeste", self.d, "--inconnue"], ["manifeste", self.d, "--sortie"],
               ["manifeste", self.d, "-o", f, "--ecr"]]
        for args in cas:
            with self.subTest(args=args):
                r = lancer(*args)
                self.assertEqual(r.code, 2)
                self.assertEqual(r.out_octets, b"")
                self.assertFalse(r.err_octets.startswith(b"\xef\xbb\xbf"))
                self.assertNotIn(b"\r", r.err_octets)
                lignes = r.err.split("\n")
                self.assertTrue(any(l.startswith("integrite: erreur: ") for l in lignes), r.err)
                self.assertFalse(any(l.startswith("integrite: error: ") for l in lignes), r.err)
                self.assertFalse(os.path.exists(f))

    def test_ca32_non_regression_aides_et_version(self):
        for args in (["--version"], ["--help"], ["manifeste", "--help"],
                     ["verifier", "--help"], ["doublons", "--help"]):
            r = lancer(*args)
            self.assertEqual(r.code, 0)
            self.assertTrue(r.out)
            self.assertNotIn("erreur:", r.err)

    def test_ca33_ecraser_sans_sortie(self):
        self.peupler_trois()
        avant = instantane(self.d)
        racine_avant = sorted(os.listdir(RACINE))
        ref = lancer("manifeste", self.d)
        r = lancer("manifeste", self.d, "--ecraser")
        self.assertEqual(ref.code, 0)
        self.assertEqual(r.code, 0)
        self.assertEqual(r.out_octets, ref.out_octets)
        self.assertFalse(any(l.startswith("integrite: erreur: ") for l in r.err.split("\n")))
        self.assertEqual(instantane(self.d), avant)
        self.assertEqual(sorted(os.listdir(RACINE)), racine_avant)
        self.assertEqual(sorted(os.listdir(self.d)), ["a.txt", "s1"])
    def test_ca03_aucune_trace_sur_cas_d_erreur(self):
        faux = os.path.join(self.base, "faux.json")
        self.ecrire("../faux.json", b"\xff\xfe{")
        for args in (["manifeste", os.path.join(self.base, "absent")],
                     ["verifier", self.d, faux],
                     ["verifier", self.d, self.base + "\\absent.json"],
                     ["doublons", faux], ["manifeste", self.d, "-o", self.d + "\\x\\y.json"]):
            r = lancer(*args)  # lancer() echoue si Traceback
            self.assertEqual(r.code, 2)
            self.assertNotIn("Traceback", r.err)

    def test_ca31_imports_bibliotheque_standard(self):
        """CA-31 : seuls des modules standard sont importes dans integrite/ et tests/."""
        standard = set(sys.stdlib_module_names)
        locaux = {"integrite", "tests"}
        for dossier in ("integrite", "tests"):
            for nom in os.listdir(os.path.join(RACINE, dossier)):
                if not nom.endswith(".py"):
                    continue
                with open(os.path.join(RACINE, dossier, nom), "rb") as f:
                    arbre = ast.parse(f.read())
                for noeud in ast.walk(arbre):
                    mods = []
                    if isinstance(noeud, ast.Import):
                        mods = [a.name for a in noeud.names]
                    elif isinstance(noeud, ast.ImportFrom) and noeud.level == 0:
                        mods = [noeud.module]
                    for m in mods:
                        tete = m.split(".")[0]
                        self.assertTrue(tete in standard or tete in locaux,
                                        "%s/%s importe %s" % (dossier, nom, m))


if __name__ == "__main__":
    unittest.main()

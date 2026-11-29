"""CA-04 a CA-13."""

import json
import os
import subprocess
import unittest

from tests.outils import RACINE, CasTemp, instantane, lancer, sha
from tests.verrou import verrou_exclusif


class TestManifeste(CasTemp):
    def test_ca04_trois_fichiers_deux_niveaux(self):
        self.peupler_trois()
        r = lancer("manifeste", self.d)
        self.assertEqual(r.code, 0)
        doc = json.loads(r.out)
        self.assertEqual(list(doc), ["format", "version", "algorithme", "fichiers"])
        self.assertEqual(doc["format"], "integrite-manifeste")
        self.assertEqual(doc["version"], 1)
        self.assertEqual(doc["algorithme"], "sha256")
        attendu = instantane(self.d)
        self.assertEqual(len(doc["fichiers"]), 3)
        chemins = [e["chemin"] for e in doc["fichiers"]]
        self.assertEqual(chemins, sorted(attendu))
        self.assertIn("s1/s2/c.bin", chemins)
        for e in doc["fichiers"]:
            self.assertEqual(list(e), ["chemin", "taille", "sha256"])
            self.assertEqual((e["taille"], e["sha256"]), attendu[e["chemin"]])
        self.assertEqual(r.out, json.dumps(doc, ensure_ascii=False, indent=2) + "\n")

    def test_ca05_stdout_identique_au_fichier(self):
        self.peupler_trois()
        self.ecrire("accentué/é.txt", "contenu".encode())
        r1 = lancer("manifeste", self.d)
        p = os.path.join(self.hors, "m.json")
        r2 = lancer("manifeste", self.d, "--sortie", p)
        self.assertEqual((r1.code, r2.code), (0, 0))
        self.assertEqual(r2.out_octets, b"")
        brut = self.lire(p)
        self.assertEqual(r1.out_octets, brut)
        self.assertFalse(brut.startswith(b"\xef\xbb\xbf"))
        self.assertNotIn(b"\r", brut)
        self.assertTrue(brut.endswith(b"}\n") and not brut.endswith(b"\n\n"))
        brut.decode("utf-8")

    def test_ca06_determinisme(self):
        self.peupler_trois()
        r1 = lancer("manifeste", self.d)
        r2 = lancer("manifeste", self.d)
        copie = os.path.join(self.base, "autre", "emplacement", "copie")
        os.makedirs(os.path.dirname(copie))
        import shutil
        shutil.copytree(self.d, copie)
        r3 = lancer("manifeste", copie)
        r4 = lancer("manifeste", os.path.relpath(self.d, RACINE))
        self.assertEqual(r1.out_octets, r2.out_octets)
        self.assertEqual(r1.out_octets, r3.out_octets)
        self.assertEqual(r1.out_octets, r4.out_octets)
        self.assertNotIn(self.base.encode(), r1.out_octets)

    def test_ca07_ecrasement(self):
        self.peupler_trois()
        p = self.ecrire("sortie.json", b"ancien", dossier=self.hors)
        r = lancer("manifeste", self.d, "-o", p)
        self.assertEqual(r.code, 2)
        self.assertTrue(r.err)
        self.assertEqual(self.lire(p), b"ancien")
        r = lancer("manifeste", self.d, "-o", p, "--ecraser")
        self.assertEqual(r.code, 0)
        self.assertEqual(self.lire(p), lancer("manifeste", self.d).out_octets)
        self.assertEqual(sorted(os.listdir(self.hors)), ["sortie.json"])

    def test_ca07_parent_inexistant(self):
        r = lancer("manifeste", self.d, "-o", os.path.join(self.hors, "nope", "m.json"))
        self.assertEqual(r.code, 2)
        self.assertFalse(os.path.exists(os.path.join(self.hors, "nope")))

    def test_ca08_sortie_dans_le_dossier(self):
        self.peupler_trois()
        self.ecrire("autre.json", b"{}")
        p = os.path.join(self.d, "m.json")
        r = lancer("manifeste", self.d, "-o", p)
        self.assertEqual(r.code, 0, r.err)
        chemins = [e["chemin"] for e in json.loads(self.lire(p))["fichiers"]]
        self.assertNotIn("m.json", chemins)
        self.assertIn("autre.json", chemins)
        # fichier deja present, avec --ecraser, et casse differente du chemin
        r = lancer("manifeste", self.d, "-o", os.path.join(self.d, "M.JSON"), "--ecraser")
        self.assertEqual(r.code, 0, r.err)
        chemins = [e["chemin"].lower() for e in json.loads(self.lire(p))["fichiers"]]
        self.assertNotIn("m.json", chemins)
        # sous-dossier
        q = os.path.join(self.d, "s1", "sous.json")
        r = lancer("manifeste", self.d, "-o", q)
        self.assertEqual(r.code, 0, r.err)
        chemins = [e["chemin"] for e in json.loads(self.lire(q))["fichiers"]]
        self.assertNotIn("s1/sous.json", chemins)
        self.assertIn("M.JSON", chemins)  # un autre manifeste est une entree ordinaire
        self.assertEqual(sorted(n.lower() for n in os.listdir(self.d)),
                         ["a.txt", "autre.json", "m.json", "s1"])

    def test_ca09_dossier_vide(self):
        r = lancer("manifeste", self.d)
        self.assertEqual(r.code, 0)
        self.assertEqual(json.loads(r.out)["fichiers"], [])
        self.assertIn('"fichiers": []', r.out)
        os.makedirs(os.path.join(self.d, "vide", "vide2"))
        self.assertEqual(json.loads(lancer("manifeste", self.d).out)["fichiers"], [])

    def test_ca10_dossier_inexistant_ou_fichier(self):
        fichier = self.ecrire("f.txt", b"x", dossier=self.hors)
        for cible in (os.path.join(self.base, "absent"), fichier):
            p = os.path.join(self.hors, "m.json")
            r = lancer("manifeste", cible, "-o", p)
            self.assertEqual(r.code, 2)
            self.assertTrue(r.err)
            self.assertFalse(os.path.exists(p))
            self.assertEqual(r.out, "")
            self.assertEqual(lancer("manifeste", cible).code, 2)

    def test_ca11_fichiers_caches(self):
        self.ecrire(".cache", b"cache par le nom")
        p = self.ecrire("attr.txt", b"cache par attribut")
        self.ecrire(".git/config", b"cfg")
        subprocess.run(["attrib", "+h", p], check=True, capture_output=True)
        doc = json.loads(lancer("manifeste", self.d).out)
        chemins = [e["chemin"] for e in doc["fichiers"]]
        self.assertEqual(chemins, [".cache", ".git/config", "attr.txt"])

    def test_ca12_noms_non_ascii(self):
        noms = ["é.txt", "œ.txt", "字.txt", "😀.txt",
                "dossié/é.txt", "dœ/œ.txt", "文件夹/字.txt", "📁/😀.txt"]
        for n in noms:
            self.ecrire(n, n.encode("utf-8"))
        r = lancer("manifeste", self.d)
        self.assertEqual(r.code, 0)
        for n in noms:
            self.assertIn(('"chemin": "%s"' % n).encode("utf-8"), r.out_octets)
        self.assertNotIn(b"\\u", r.out_octets)
        self.assertEqual([e["chemin"] for e in json.loads(r.out)["fichiers"]],
                         sorted(noms))
        m = os.path.join(self.hors, "m.json")
        self.assertEqual(lancer("manifeste", self.d, "-o", m).code, 0)
        v = lancer("verifier", self.d, m)
        self.assertEqual(v.code, 0)
        self.assertIn("conformes=8", v.out)

    def test_ca12_chemins_non_ascii_en_arguments(self):
        d = os.path.join(self.base, "dossier é字😀")
        os.makedirs(d)
        self.ecrire("x.txt", b"x", dossier=d)
        m = os.path.join(self.hors, "mé.json")
        self.assertEqual(lancer("manifeste", d, "-o", m).code, 0)
        self.assertEqual(lancer("verifier", d, m).code, 0)
        self.assertEqual(lancer("manifeste", d.replace("\\", "/")).code, 0)

    def test_ca13_fichier_illisible_verrou(self):
        self.ecrire("ok.txt", b"ok")
        verrouille = self.ecrire("sous/verrouille.txt", b"secret")
        p = self.ecrire("m.json", b"ancien", dossier=self.hors)
        with verrou_exclusif(verrouille):
            r = lancer("manifeste", self.d)
            self.assertEqual(r.code, 2)
            self.assertIn("sous/verrouille.txt", r.err)
            self.assertEqual(r.out_octets, b"")
            neuf = os.path.join(self.hors, "neuf.json")
            r = lancer("manifeste", self.d, "-o", neuf)
            self.assertEqual(r.code, 2)
            self.assertFalse(os.path.exists(neuf))
            r = lancer("manifeste", self.d, "-o", p, "--ecraser")
            self.assertEqual(r.code, 2)
            self.assertIn("verrouille.txt", r.err)
            self.assertEqual(self.lire(p), b"ancien")
            self.assertEqual(sorted(os.listdir(self.hors)), ["m.json"])

    def test_ca13_plusieurs_illisibles_tous_listes(self):
        a = self.ecrire("a.txt", b"a")
        b = self.ecrire("b.txt", b"b")
        with verrou_exclusif(a), verrou_exclusif(b):
            r = lancer("manifeste", self.d)
        self.assertEqual(r.code, 2)
        self.assertIn("a.txt", r.err)
        self.assertIn("b.txt", r.err)


if __name__ == "__main__":
    unittest.main()

"""CA-26 a CA-30."""

import json
import os
import subprocess
import tracemalloc
import unittest

import integrite
from tests.outils import CasTemp, instantane, lancer, sha
from tests.verrou import verrou_exclusif


class TestDoublons(CasTemp):
    def test_ca26_groupes(self):
        A, B = b"contenu A", b"contenu B plus long"
        for n in ("z/a3.txt", "a1.txt", "m/a2.txt"):
            self.ecrire(n, A)
        for n in ("b2.txt", "b1.txt"):
            self.ecrire(n, B)
        self.ecrire("unique.txt", b"unique")
        self.ecrire("vide1.txt", b"")
        self.ecrire("d/vide2.txt", b"")
        r = lancer("doublons", self.d)
        self.assertEqual(r.code, 0)
        attendu = ("GROUPE %s taille=%d nombre=3\n\ta1.txt\n\tm/a2.txt\n\tz/a3.txt\n\n"
                   "GROUPE %s taille=%d nombre=2\n\tb1.txt\n\tb2.txt\n"
                   "BILAN groupes=2 fichiers=5\n") % (sha(A), len(A), sha(B), len(B))
        self.assertEqual(r.out_octets, attendu.encode())

    def test_ca26_tri_des_groupes_par_premier_chemin(self):
        self.ecrire("b.txt", b"X")
        self.ecrire("c.txt", b"X")
        self.ecrire("a.txt", b"Y")
        self.ecrire("d.txt", b"Y")
        r = lancer("doublons", self.d)
        self.assertEqual(r.out.splitlines()[1], "\ta.txt")
        self.assertEqual(r.out.splitlines()[5], "\tb.txt")

    def test_ca26_meme_taille_contenu_different_non_groupes(self):
        self.ecrire("a.txt", b"abcd")
        self.ecrire("b.txt", b"abce")
        self.ecrire("c.txt", b"l1\r\n")
        self.ecrire("d.txt", b"l1\n\n")
        r = lancer("doublons", self.d)
        self.assertEqual(r.out_octets, b"BILAN groupes=0 fichiers=0\n")

    def test_ca26_noms_non_ascii(self):
        self.ecrire("é/文.txt", b"zz")
        self.ecrire("😀.txt", b"zz")
        r = lancer("doublons", self.d)
        self.assertIn("\t😀.txt\n", r.out)
        self.assertIn("\té/文.txt\n", r.out)

    def test_ca27_sans_doublon(self):
        self.ecrire("a.txt", b"a")
        self.ecrire("b.txt", b"b")
        self.ecrire("v1", b"")
        self.ecrire("v2", b"")
        r = lancer("doublons", self.d)
        self.assertEqual((r.code, r.out_octets), (0, b"BILAN groupes=0 fichiers=0\n"))

    def test_ca27_dossier_vide(self):
        r = lancer("doublons", self.d)
        self.assertEqual((r.code, r.out_octets), (0, b"BILAN groupes=0 fichiers=0\n"))

    def test_ca27_dossier_inexistant_ou_fichier(self):
        r = lancer("doublons", os.path.join(self.base, "absent"))
        self.assertEqual((r.code, r.out), (2, ""))
        self.assertTrue(r.err)
        f = self.ecrire("f.txt", b"x")
        self.assertEqual(lancer("doublons", f).code, 2)

    def test_doublons_fichier_illisible(self):
        self.ecrire("a.txt", b"dup")
        self.ecrire("b.txt", b"dup")
        v = self.ecrire("v.txt", b"dup")
        with verrou_exclusif(v):
            r = lancer("doublons", self.d)
        self.assertEqual(r.code, 2)
        self.assertIn("v.txt", r.err)
        self.assertIn("BILAN groupes=1 fichiers=2\n", r.out)


class TestRobustesse(CasTemp):
    def test_ca28_gros_fichier(self):
        import hashlib
        p = os.path.join(self.base, "gros.bin")
        h = hashlib.sha256()
        bloc = bytes(range(256)) * 4096  # 1 Mio
        with open(p, "wb") as f:
            for i in range(64):
                b = bloc[i:] + bloc[:i]
                f.write(b)
                h.update(b)
        tracemalloc.start()
        try:
            res = integrite.empreinte_fichier(p)
            pic = tracemalloc.get_traced_memory()[1]
        finally:
            tracemalloc.stop()
        self.assertEqual(res, (h.hexdigest(), 64 * 1024 * 1024))
        self.assertLess(pic, 8 * 1024 * 1024)
        self.ecrire("gros.bin", b"")
        os.replace(p, os.path.join(self.d, "gros.bin"))
        r = lancer("manifeste", self.d)
        self.assertEqual(r.code, 0)
        e = json.loads(r.out)["fichiers"][0]
        self.assertEqual((e["taille"], e["sha256"]), (64 * 1024 * 1024, h.hexdigest()))

    def test_ca28_empreinte_fichier_vide_et_erreur(self):
        p = self.ecrire("v.bin", b"")
        self.assertEqual(integrite.empreinte_fichier(p), (sha(b""), 0))
        with self.assertRaises(OSError):
            integrite.empreinte_fichier(os.path.join(self.d, "absent"))

    def _jonction(self, lien, cible):
        r = subprocess.run(["cmd", "/c", "mklink", "/J", lien, cible], capture_output=True)
        if r.returncode != 0:
            self.fail("mklink /J a echoue : %r" % r.stderr)

    def _preparer_cible(self):
        cible = os.path.join(self.base, "cible")
        self.ecrire("secret.txt", b"secret", dossier=cible)
        self.ecrire("profond/p.txt", b"profond", dossier=cible)
        self.ecrire("reel.txt", b"reel")
        return cible

    def _verifier_lien(self, nom):
        r = lancer("manifeste", self.d)
        self.assertEqual(r.code, 0, r.err)
        chemins = [e["chemin"] for e in json.loads(r.out)["fichiers"]]
        self.assertEqual(chemins, ["reel.txt"])
        self.assertIn("integrite: avertissement: ", r.err)
        self.assertIn(nom, r.err)
        m = self.manifeste_hors()
        r = lancer("verifier", self.d, m)
        self.assertEqual((r.code, r.out.splitlines()[-1]),
                         (0, "BILAN conformes=1 modifies=0 manquants=0 en_trop=0 illisibles=0"))
        self.assertIn("avertissement", r.err)
        r = lancer("doublons", self.d)
        self.assertEqual((r.code, r.out), (0, "BILAN groupes=0 fichiers=0\n"))
        self.assertIn("avertissement", r.err)

    def test_ca29_jonction(self):
        cible = self._preparer_cible()
        self._jonction(os.path.join(self.d, "jonction"), cible)
        try:
            self._verifier_lien("jonction")
            self.assertTrue(os.path.exists(os.path.join(cible, "secret.txt")))
        finally:
            os.rmdir(os.path.join(self.d, "jonction"))  # ne supprime pas la cible

    def test_ca29_jonction_devenue_entree_manifeste_est_manquante(self):
        cible = self._preparer_cible()
        self.ecrire("lien", b"etait un fichier")
        m = self.manifeste_hors()
        os.remove(os.path.join(self.d, "lien"))
        self._jonction(os.path.join(self.d, "lien"), cible)
        try:
            r = lancer("verifier", self.d, m)
            self.assertEqual(r.code, 1)
            self.assertIn("MANQUANT\tlien\n", r.out)
            self.assertNotIn("secret", r.out)
        finally:
            os.rmdir(os.path.join(self.d, "lien"))

    def test_ca29_lien_symbolique(self):
        cible = self._preparer_cible()
        lien = os.path.join(self.d, "symlien")
        try:
            os.symlink(cible, lien, target_is_directory=True)
        except (OSError, NotImplementedError) as e:
            self.skipTest("creation de lien symbolique impossible : %s" % e)
        try:
            self._verifier_lien("symlien")
        finally:
            os.rmdir(lien)

    def test_ca29_lien_symbolique_vers_fichier(self):
        cible = self._preparer_cible()
        lien = os.path.join(self.d, "symfichier.txt")
        try:
            os.symlink(os.path.join(cible, "secret.txt"), lien)
        except (OSError, NotImplementedError) as e:
            self.skipTest("creation de lien symbolique impossible : %s" % e)
        try:
            self._verifier_lien("symfichier.txt")
        finally:
            os.remove(lien)

    def test_ca29_racine_jonction_ouverte(self):
        cible = self._preparer_cible()
        racine = os.path.join(self.base, "racine_jonction")
        self._jonction(racine, cible)
        try:
            r = lancer("manifeste", racine)
            self.assertEqual(r.code, 0, r.err)
            self.assertEqual(len(json.loads(r.out)["fichiers"]), 2)
        finally:
            os.rmdir(racine)

    def test_ca30_non_modification(self):
        self.peupler_trois()
        self.ecrire("é/dup1.txt", b"d")
        self.ecrire("é/dup2.txt", b"d")
        os.makedirs(os.path.join(self.d, "vide"))
        avant = instantane(self.d)
        dossiers_avant = sorted(os.walk(self.d))
        m = os.path.join(self.hors, "m.json")

        def controle(r):
            self.assertIn(r.code, (0, 1, 2))
            self.assertEqual(instantane(self.d), avant)
            self.assertEqual(sorted(os.walk(self.d)), dossiers_avant)

        controle(lancer("manifeste", self.d))
        controle(lancer("manifeste", self.d, "-o", m))
        controle(lancer("manifeste", self.d, "-o", m, "--ecraser"))
        controle(lancer("verifier", self.d, m))
        controle(lancer("doublons", self.d))
        controle(lancer("manifeste", os.path.join(self.base, "absent")))
        # sortie explicitement demandee dans le dossier : seul ajout admis
        interne = os.path.join(self.d, "interne.json")
        lancer("manifeste", self.d, "-o", interne)
        apres = instantane(self.d)
        self.assertEqual(set(apres) - set(avant), {"interne.json"})
        for k, v in avant.items():
            self.assertEqual(apres[k], v)
        self.assertEqual(sorted(os.listdir(self.d)),
                         sorted(["a.txt", "é", "interne.json", "s1", "vide"]))


if __name__ == "__main__":
    unittest.main()

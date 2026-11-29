"""CA-14 a CA-25."""

import json
import os
import unittest

from tests.outils import CasTemp, lancer, sha
from tests.verrou import verrou_exclusif


def ligne_bilan(c, m, x, e, i):
    return "BILAN conformes=%d modifies=%d manquants=%d en_trop=%d illisibles=%d" % (c, m, x, e, i)


class TestVerifier(CasTemp):
    def verifier(self, m):
        return lancer("verifier", self.d, m)

    def test_ca14_conforme(self):
        self.peupler_trois()
        m = self.manifeste_hors()
        r = self.verifier(m)
        self.assertEqual(r.code, 0)
        self.assertEqual(r.out, ligne_bilan(3, 0, 0, 0, 0) + "\n")

    def test_ca15_octet_modifie_taille_constante(self):
        self.peupler_trois()
        m = self.manifeste_hors()
        self.ecrire("s1/b.txt", b"bravo bravX")
        r = self.verifier(m)
        self.assertEqual(r.code, 1)
        self.assertEqual(r.out, "MODIFIE\ts1/b.txt\n" + ligne_bilan(2, 1, 0, 0, 0) + "\n")

    def test_ca16_taille_changee(self):
        self.peupler_trois()
        m = self.manifeste_hors()
        self.ecrire("a.txt", b"alpha plus long")
        r = self.verifier(m)
        self.assertEqual(r.code, 1)
        self.assertIn("MODIFIE\ta.txt\n", r.out)

    def test_ca16_crlf_vers_lf(self):
        self.ecrire("t.txt", b"l1\r\nl2\r\n")
        m = self.manifeste_hors()
        self.ecrire("t.txt", b"l1\nl2\n")
        r = self.verifier(m)
        self.assertEqual(r.code, 1)
        self.assertIn("MODIFIE\tt.txt\n", r.out)

    def test_ca17_fichier_supprime(self):
        self.peupler_trois()
        m = self.manifeste_hors()
        os.remove(os.path.join(self.d, "s1", "s2", "c.bin"))
        r = self.verifier(m)
        self.assertEqual(r.code, 1)
        self.assertEqual(r.out, "MANQUANT\ts1/s2/c.bin\n" + ligne_bilan(2, 0, 1, 0, 0) + "\n")

    def test_ca17_dossier_vide_ajoute_ou_supprime_pas_un_ecart(self):
        self.peupler_trois()
        m = self.manifeste_hors()
        os.makedirs(os.path.join(self.d, "nouveau_vide"))
        self.assertEqual(self.verifier(m).code, 0)

    def test_ca17_entree_devenue_dossier_est_manquante(self):
        self.ecrire("x", b"x")
        m = self.manifeste_hors()
        os.remove(os.path.join(self.d, "x"))
        os.makedirs(os.path.join(self.d, "x"))
        r = self.verifier(m)
        self.assertEqual(r.code, 1)
        self.assertIn("MANQUANT\tx\n", r.out)

    def test_ca18_ajout_seul_donne_code_1(self):
        self.peupler_trois()
        m = self.manifeste_hors()
        self.ecrire("nouveau/niveau/n.txt", b"n")
        r = self.verifier(m)
        self.assertEqual(r.code, 1)
        self.assertEqual(r.out, "EN_TROP\tnouveau/niveau/n.txt\n" + ligne_bilan(3, 0, 0, 1, 0) + "\n")

    def test_ca19_combinaison_ordre_et_tri(self):
        for n in ("m2", "m1", "s2", "s1", "c1"):
            self.ecrire(n + ".txt", n.encode())
        m = self.manifeste_hors()
        self.ecrire("m2.txt", b"XX")
        self.ecrire("m1.txt", b"YY")
        os.remove(os.path.join(self.d, "s2.txt"))
        os.remove(os.path.join(self.d, "s1.txt"))
        self.ecrire("z.txt", b"z")
        self.ecrire("e/b.txt", b"b")
        self.ecrire("e/a.txt", b"a")
        r = self.verifier(m)
        self.assertEqual(r.code, 1)
        self.assertEqual(r.out, "MODIFIE\tm1.txt\nMODIFIE\tm2.txt\n"
                                "MANQUANT\ts1.txt\nMANQUANT\ts2.txt\n"
                                "EN_TROP\te/a.txt\nEN_TROP\te/b.txt\nEN_TROP\tz.txt\n"
                                + ligne_bilan(1, 2, 2, 3, 0) + "\n")

    def test_ca20_changement_de_casse(self):
        self.ecrire("A.txt", b"contenu")
        m = self.manifeste_hors()
        os.rename(os.path.join(self.d, "A.txt"), os.path.join(self.d, "tmp.txt"))
        os.rename(os.path.join(self.d, "tmp.txt"), os.path.join(self.d, "a.txt"))
        r = self.verifier(m)
        self.assertEqual(r.code, 1)
        self.assertEqual(r.out, "MANQUANT\tA.txt\nEN_TROP\ta.txt\n" + ligne_bilan(0, 0, 1, 1, 0) + "\n")

    def test_ca21_manifeste_dans_le_dossier(self):
        self.peupler_trois()
        m = os.path.join(self.d, "manifeste.json")
        self.assertEqual(lancer("manifeste", self.d, "-o", m).code, 0)
        r = self.verifier(m)
        self.assertEqual(r.code, 0)
        self.assertEqual(r.out, ligne_bilan(3, 0, 0, 0, 0) + "\n")
        # manifeste ecrit a la main (donc non exclu du manifeste), designe par chemin different en casse
        r = self.verifier(os.path.join(self.d, "MANIFESTE.JSON"))
        self.assertEqual(r.code, 0)

    def ecrire_manifeste(self, contenu, nom="m.json"):
        if not isinstance(contenu, bytes):
            contenu = json.dumps(contenu).encode("utf-8")
        return self.ecrire(nom, contenu, dossier=self.hors)

    def doc_valide(self):
        return {"format": "integrite-manifeste", "version": 1, "algorithme": "sha256",
                "fichiers": [{"chemin": "a.txt", "taille": 5, "sha256": sha(b"alpha")}]}

    def test_ca22_manifestes_corrompus(self):
        self.ecrire("a.txt", b"alpha")
        valide = self.doc_valide()
        self.assertEqual(self.verifier(self.ecrire_manifeste(valide)).code, 0)  # temoin

        def avec(**kw):
            d = json.loads(json.dumps(valide))
            d.update(kw)
            return d

        def entree(**kw):
            d = json.loads(json.dumps(valide))
            d["fichiers"][0].update(kw)
            return d

        sans_cle = {k: v for k, v in valide.items() if k != "algorithme"}
        entree_sans = json.loads(json.dumps(valide))
        del entree_sans["fichiers"][0]["taille"]
        dup = json.dumps(valide).encode()
        cas = {
            "vide": b"",
            "espaces": b"  \n",
            "tronque": json.dumps(valide).encode()[:-5],
            "utf16": json.dumps(valide).encode("utf-16"),
            "utf8_invalide": b"\xff\xfe\xfa{}",
            "racine_liste": b"[]",
            "racine_nulle": b"null",
            "cle_absente": sans_cle,
            "cle_inconnue_racine": avec(extra=1),
            "cle_inconnue_entree": entree(extra=1),
            "entree_cle_absente": entree_sans,
            "format_autre": avec(format="autre"),
            "algorithme_autre": avec(algorithme="md5"),
            "version_2": avec(version=2),
            "version_bool": avec(version=True),
            "version_decimale": avec(version=1.0),
            "fichiers_non_tableau": avec(fichiers={}),
            "entree_non_objet": avec(fichiers=["a.txt"]),
            "sha_majuscules": entree(sha256=sha(b"alpha").upper()),
            "sha_court": entree(sha256="ab"),
            "sha_non_hexa": entree(sha256="z" * 64),
            "sha_nombre": entree(sha256=5),
            "taille_negative": entree(taille=-1),
            "taille_booleenne": entree(taille=True),
            "taille_decimale": entree(taille=5.0),
            "taille_chaine": entree(taille="5"),
            "chemin_point_point": entree(chemin="../a.txt"),
            "chemin_point_point_milieu": entree(chemin="x/../a.txt"),
            "chemin_point": entree(chemin="./a.txt"),
            "chemin_absolu": entree(chemin="/a.txt"),
            "chemin_lecteur": entree(chemin="C:/a.txt"),
            "chemin_lecteur_relatif": entree(chemin="C:a.txt"),
            "chemin_antislash": entree(chemin="s\\a.txt"),
            "chemin_vide": entree(chemin=""),
            "chemin_segment_vide": entree(chemin="s//a.txt"),
            "chemin_final": entree(chemin="a.txt/"),
            "chemin_non_chaine": entree(chemin=3),
            "chemin_substitut_isole": b'{"format":"integrite-manifeste","version":1,"algorithme":"sha256",'
                                      b'"fichiers":[{"chemin":"\\ud800","taille":0,"sha256":"' + b"0" * 64 + b'"}]}',
            "chemin_duplique": avec(fichiers=valide["fichiers"] * 2),
            "cle_dupliquee": dup.replace(b'"version": 1', b'"version": 1, "version": 1'),
            "nan": dup.replace(b'"taille": 5', b'"taille": NaN'),
        }
        self.assertGreaterEqual(len(cas), 10)
        for nom, contenu in cas.items():
            with self.subTest(cas=nom):
                r = self.verifier(self.ecrire_manifeste(contenu))
                self.assertEqual(r.code, 2)
                self.assertEqual(r.out_octets, b"")
                self.assertTrue(r.err.startswith("integrite: erreur: "))

    def test_ca22_manifeste_dossier_ou_inexistant(self):
        r = self.verifier(self.hors)
        self.assertEqual((r.code, r.out), (2, ""))
        r = self.verifier(os.path.join(self.hors, "absent.json"))
        self.assertEqual((r.code, r.out), (2, ""))

    def test_ca23_bom_et_crlf(self):
        self.ecrire("a.txt", b"alpha")
        texte = json.dumps(self.doc_valide(), indent=4).replace("\n", "\r\n")
        m = self.ecrire_manifeste(b"\xef\xbb\xbf" + texte.encode("utf-8"))
        r = self.verifier(m)
        self.assertEqual(r.code, 0, r.err)
        self.assertEqual(r.out, ligne_bilan(1, 0, 0, 0, 0) + "\n")

    def test_ca23_ordre_des_cles_et_des_entrees_libre(self):
        self.ecrire("a.txt", b"alpha")
        self.ecrire("b.txt", b"b")
        doc = {"fichiers": [{"sha256": sha(b"b"), "taille": 1, "chemin": "b.txt"},
                            {"sha256": sha(b"alpha"), "taille": 5, "chemin": "a.txt"}],
               "algorithme": "sha256", "version": 1, "format": "integrite-manifeste"}
        self.assertEqual(self.verifier(self.ecrire_manifeste(doc)).code, 0)

    def test_ca24_fichier_illisible(self):
        self.ecrire("ok.txt", b"ok")
        v = self.ecrire("sous/verrou.txt", b"secret")
        m = self.manifeste_hors()
        with verrou_exclusif(v):
            r = self.verifier(m)
        self.assertEqual(r.code, 2)
        self.assertEqual(r.out, "ILLISIBLE\tsous/verrou.txt\n" + ligne_bilan(1, 0, 0, 0, 1) + "\n")
        self.assertIn("sous/verrou.txt", r.err)

    def test_ca24_illisible_avec_autres_ecarts(self):
        self.ecrire("a.txt", b"a")
        self.ecrire("b.txt", b"b")
        v = self.ecrire("v.txt", b"v")
        m = self.manifeste_hors()
        self.ecrire("a.txt", b"A")
        os.remove(os.path.join(self.d, "b.txt"))
        self.ecrire("c.txt", b"c")
        with verrou_exclusif(v):
            r = self.verifier(m)
        self.assertEqual(r.code, 2)
        self.assertEqual(r.out, "MODIFIE\ta.txt\nMANQUANT\tb.txt\nEN_TROP\tc.txt\nILLISIBLE\tv.txt\n"
                         + ligne_bilan(0, 1, 1, 1, 1) + "\n")

    def test_ca25_dossier_ou_manifeste_inexistant(self):
        self.peupler_trois()
        m = self.manifeste_hors()
        r = lancer("verifier", os.path.join(self.base, "absent"), m)
        self.assertEqual((r.code, r.out), (2, ""))
        r = lancer("verifier", self.d, os.path.join(self.hors, "absent.json"))
        self.assertEqual((r.code, r.out), (2, ""))
        r = lancer("verifier", os.path.join(self.d, "a.txt"), m)
        self.assertEqual((r.code, r.out), (2, ""))

    def test_dossier_vide_cas_limites(self):
        m = self.manifeste_hors()
        r = self.verifier(m)
        self.assertEqual((r.code, r.out), (0, ligne_bilan(0, 0, 0, 0, 0) + "\n"))
        self.ecrire("a.txt", b"a")
        m2 = self.manifeste_hors("m2.json")
        os.remove(os.path.join(self.d, "a.txt"))
        r = self.verifier(m2)
        self.assertEqual(r.code, 1)
        self.assertIn("MANQUANT\ta.txt\n", r.out)


if __name__ == "__main__":
    unittest.main()

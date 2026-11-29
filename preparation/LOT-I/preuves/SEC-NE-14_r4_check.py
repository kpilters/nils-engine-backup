import re, sys
p = sys.argv[1]
raw = open(p, "rb").read()
print("BOM_utf8", raw.startswith(b"\xef\xbb\xbf"), "BOM_utf16", raw[:2] in (b"\xff\xfe", b"\xfe\xff"))
raw.decode("utf-8")  # leve une erreur si non UTF-8
l171 = [l for l in raw.split(b"\n") if l.startswith(b"NAIS = ")][0]
print("e_aigu_utf8_dans_NAIS", b"\xc3\xa9" in l171)
src = raw.decode("utf-8")
exec(src.split("# R4 (expressions")[1].split("r4 = collections")[0].split("\n", 1)[1])
cas = [
 ("P date numerique, nee le", "Personne fictive née le 12/03/1985 a Lyon", 1),
 ("P date en lettres, naissance :", "naissance : 3 mars 1990", 1),
 ("P ne le + 1er", "Il est né le 1er février 1970", 1),
 ("P majuscules", "NÉE LE 05.06.1977", 1),
 ("P ISO", "date de naissance 1990-01-01", 1),
 ("P JSON echappe", "n\\u00e9e le 01-02-1999", 1),
 ("P NFD combinant", "né le 01/02/1999", 1),
 ("P a 40 car.", "naissance" + " " * 40 + "01/02/1999", 1),
 ("N a 41 car.", "naissance" + " " * 41 + "01/02/1999", 0),
 ("N donne le", "il donne le 12/03/1985 au service", 0),
 ("N donnee le", "la donnée le 12/03/1985", 0),
 ("N date_naissance", "date_naissance 1990-01-01", 0),
 ("N date_naissance JSON", '"date_naissance": "1990-01-01"', 0),
 ("N pluriel suffixe (info)", "naissanceX 01/02/1999", 0),
 ("N mot seul", "la naissance du projet", 0),
 ("N mot sans date", "naissance : inconnue", 0),
]
ok = True
for nom, t, att in cas:
    n = len(NAIS.findall(t)); ok &= (n > 0) == bool(att)
    print("NAIS", nom, n, "OK" if (n > 0) == bool(att) else "ECART")
mails = [("perso", "contact prenom.nom@exemple-perso.fr", 1), ("example.com", "a@example.com", 0), ("sous-dom example.org", "b@mail.example.org", 0),
         (".test", "c@x.test", 0), (".invalid", "d@y.invalid", 0), (".local", "e@srv.local", 0), ("localhost", "f@localhost", 0) , ("noreply", "noreply@site-fictif.fr", 0),
         ("leurre example.com.fr", "g@example.com.fr", 1), ("leurre example.community", "h@example.community", 1)]
for nom, t, att in mails:
    n = len([m for m in MAIL.findall(t) if not NONPERS.match(m)]); ok &= n == att
    print("MAIL", nom, n, "OK" if n == att else "ECART")
tels = [("espaces", "appel 06 12 34 56 78 fin", 1), ("+33", "+33 6 12 34 56 78", 1), ("points", "01.23.45.67.89", 1), ("brut long", "id 0612345678901", 0), ("colle lettre", "x0612345678", 0)]
for nom, t, att in tels:
    n = len(TEL.findall(t)); ok &= n == att
    print("TEL", nom, n, "OK" if n == att else "ECART")
print("GLOBAL", "OK" if ok else "ECART")

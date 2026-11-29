"""Lecture stricte et ecriture du manifeste (contrat 3.2 et 4.4)."""

import json
import re

CLES_RACINE = ("format", "version", "algorithme", "fichiers")
CLES_ENTREE = ("chemin", "taille", "sha256")
_SHA = re.compile(r"[0-9a-f]{64}")


class ManifesteInvalide(Exception):
    pass


def serialiser(entrees):
    """entrees : liste de (chemin, taille, sha256) deja triee."""
    doc = {
        "format": "integrite-manifeste",
        "version": 1,
        "algorithme": "sha256",
        "fichiers": [
            {"chemin": c, "taille": t, "sha256": s} for (c, t, s) in entrees
        ],
    }
    return json.dumps(doc, ensure_ascii=False, indent=2) + "\n"


def _paires(paires):
    d = {}
    for cle, val in paires:
        if cle in d:
            raise ManifesteInvalide("cle dupliquee : %r" % cle)
        d[cle] = val
    return d


def _constante(nom):
    raise ManifesteInvalide("constante JSON non admise : %s" % nom)


def chemin_valide(chemin):
    if not isinstance(chemin, str) or chemin == "":
        return False
    if "\\" in chemin or chemin.startswith("/") or chemin.endswith("/"):
        return False
    if len(chemin) >= 2 and chemin[1] == ":" and chemin[0].isalpha():
        return False
    if any(seg in ("", ".", "..") for seg in chemin.split("/")):
        return False
    try:
        chemin.encode("utf-8")
    except UnicodeEncodeError:
        return False
    return True


def lire_manifeste(chemin_fichier):
    """Renvoie {chemin: (taille, sha256)} ou leve ManifesteInvalide."""
    try:
        with open(chemin_fichier, "rb") as f:
            brut = f.read()
    except OSError as e:
        raise ManifesteInvalide("manifeste illisible : %s" % (e.strerror or e))
    try:
        texte = brut.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise ManifesteInvalide("manifeste non encode en UTF-8")
    try:
        doc = json.loads(texte, object_pairs_hook=_paires, parse_constant=_constante)
    except ManifesteInvalide:
        raise
    except (ValueError, RecursionError) as e:
        raise ManifesteInvalide("JSON invalide : %s" % e)

    if not isinstance(doc, dict):
        raise ManifesteInvalide("la racine n'est pas un objet")
    if set(doc) != set(CLES_RACINE):
        raise ManifesteInvalide("cles de la racine incorrectes")
    if doc["format"] != "integrite-manifeste" or not isinstance(doc["format"], str):
        raise ManifesteInvalide("format incorrect")
    if doc["algorithme"] != "sha256" or not isinstance(doc["algorithme"], str):
        raise ManifesteInvalide("algorithme incorrect")
    if type(doc["version"]) is not int or doc["version"] != 1:
        raise ManifesteInvalide("version non prise en charge")
    if not isinstance(doc["fichiers"], list):
        raise ManifesteInvalide("'fichiers' n'est pas un tableau")

    resultat = {}
    for entree in doc["fichiers"]:
        if not isinstance(entree, dict) or set(entree) != set(CLES_ENTREE):
            raise ManifesteInvalide("entree incorrecte")
        c, t, s = entree["chemin"], entree["taille"], entree["sha256"]
        if not chemin_valide(c):
            raise ManifesteInvalide("chemin invalide : %r" % (c,))
        if type(t) is not int or t < 0:
            raise ManifesteInvalide("taille invalide pour %r" % (c,))
        if not isinstance(s, str) or not _SHA.fullmatch(s):
            raise ManifesteInvalide("sha256 invalide pour %r" % (c,))
        if c in resultat:
            raise ManifesteInvalide("chemin duplique : %r" % (c,))
        resultat[c] = (t, s)
    return resultat

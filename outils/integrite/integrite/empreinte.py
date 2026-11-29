"""Calcul d'empreinte SHA-256 par blocs (contrat 2 et 8.2)."""

import hashlib

TAILLE_BLOC = 1024 * 1024  # 1 Mio maximum par lecture


def empreinte_fichier(chemin):
    """Renvoie (sha256 hexadecimal minuscule, taille en octets).

    Lecture binaire par blocs d'au plus 1 Mio. Toute erreur de lecture
    leve OSError.
    """
    h = hashlib.sha256()
    total = 0
    tampon = bytearray(TAILLE_BLOC)
    vue = memoryview(tampon)
    try:
        with open(chemin, "rb", buffering=0) as f:
            while True:
                n = f.readinto(tampon)
                if not n:
                    break
                h.update(vue[:n])
                total += n
    finally:
        vue.release()
    return h.hexdigest(), total

"""integrite : manifeste, verification et doublons (CONTRAT-INTEGRITE v1.0)."""

from ._version import VERSION as __version__
from .empreinte import empreinte_fichier

__all__ = ["__version__", "empreinte_fichier"]

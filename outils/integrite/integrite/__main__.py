"""Point d'entree de python -m integrite."""

import sys

from .cli import main

if __name__ == "__main__":
    sys.exit(main())

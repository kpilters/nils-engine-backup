"""Verrou exclusif Windows (CreateFileW, partage 0) pour simuler un fichier illisible."""

import contextlib
import ctypes
from ctypes import wintypes


@contextlib.contextmanager
def verrou_exclusif(chemin):
    k32 = ctypes.WinDLL("kernel32", use_last_error=True)
    k32.CreateFileW.argtypes = [wintypes.LPCWSTR, wintypes.DWORD, wintypes.DWORD,
                                ctypes.c_void_p, wintypes.DWORD, wintypes.DWORD,
                                ctypes.c_void_p]
    k32.CreateFileW.restype = ctypes.c_void_p
    k32.CloseHandle.argtypes = [ctypes.c_void_p]
    h = k32.CreateFileW(chemin, 0x80000000, 0, None, 3, 0x80, None)
    if h is None or h == ctypes.c_void_p(-1).value:
        raise OSError("verrou impossible : %d" % ctypes.get_last_error())
    try:
        yield
    finally:
        k32.CloseHandle(h)

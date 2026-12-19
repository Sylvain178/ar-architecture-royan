"""Public catalogue routes: houses are readable without a caller, visitors submit comments."""

from fastapi import params

segment = ""

dependencies: tuple[params.Depends, ...] = ()

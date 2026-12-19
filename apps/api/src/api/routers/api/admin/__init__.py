"""Administration routes: every module requires the admin token."""

from fastapi import Depends, params

from api.routers.api.admin._auth import require_admin

segment = "admin"

dependencies: tuple[params.Depends, ...] = (Depends(require_admin),)

import hmac
import os
from typing import Annotated

from fastapi import Header, HTTPException


async def require_admin(x_admin_token: Annotated[str | None, Header()] = None) -> None:
    expected = os.environ.get("ADMIN_TOKEN", "")
    if (
        not expected
        or x_admin_token is None
        or not hmac.compare_digest(x_admin_token, expected)
    ):
        raise HTTPException(status_code=403, detail="Accès administrateur refusé")

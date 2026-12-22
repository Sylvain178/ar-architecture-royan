from typing import Annotated

from db.accessors.comments import get_comment, list_pending_comments, set_comment_status
from db.models.comment import STATUS_APPROVED, STATUS_REJECTED
from fastapi import APIRouter, HTTPException, Path

from api.routers.api._common import CommentRead, SessionDep, comment_read

router = APIRouter(tags=["admin"])


@router.get("/pending", operation_id="admin_list_pending_comments")
async def admin_list_pending_comments(session: SessionDep) -> list[CommentRead]:
    comments = await list_pending_comments(session)
    return [comment_read(comment) for comment in comments]


@router.post("/{comment_id}/approve", operation_id="admin_approve_comment")
async def admin_approve_comment(
    comment_id: Annotated[int, Path(ge=1)], session: SessionDep
) -> CommentRead:
    comment = await get_comment(session, comment_id)
    if comment is None:
        raise HTTPException(status_code=404, detail="Commentaire introuvable")
    updated = await set_comment_status(session, comment, STATUS_APPROVED)
    return comment_read(updated)


@router.post("/{comment_id}/reject", operation_id="admin_reject_comment")
async def admin_reject_comment(
    comment_id: Annotated[int, Path(ge=1)], session: SessionDep
) -> CommentRead:
    comment = await get_comment(session, comment_id)
    if comment is None:
        raise HTTPException(status_code=404, detail="Commentaire introuvable")
    updated = await set_comment_status(session, comment, STATUS_REJECTED)
    return comment_read(updated)

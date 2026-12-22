from collections.abc import Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from db.models.comment import STATUS_PENDING, Comment


async def list_comments(
    session: AsyncSession, house_id: int, *, status: str
) -> Sequence[Comment]:
    result = await session.execute(
        select(Comment)
        .where(Comment.house_id == house_id, Comment.status == status)
        .order_by(Comment.created_at, Comment.id)
    )
    return result.scalars().all()


async def list_pending_comments(session: AsyncSession) -> Sequence[Comment]:
    result = await session.execute(
        select(Comment)
        .where(Comment.status == STATUS_PENDING)
        .order_by(Comment.created_at, Comment.id)
    )
    return result.scalars().all()


async def get_comment(session: AsyncSession, comment_id: int) -> Comment | None:
    return await session.get(Comment, comment_id)


async def add_comment(
    session: AsyncSession, *, house_id: int, author: str, body: str
) -> Comment:
    comment = Comment(
        house_id=house_id, author=author, body=body, status=STATUS_PENDING
    )
    session.add(comment)
    await session.commit()
    await session.refresh(comment)
    return comment


async def set_comment_status(
    session: AsyncSession, comment: Comment, status: str
) -> Comment:
    comment.status = status
    session.add(comment)
    await session.commit()
    await session.refresh(comment)
    return comment

from typing import Annotated

from db.accessors.comments import add_comment, list_comments
from db.accessors.house_photos import get_house_photo, list_house_photos
from db.accessors.houses import get_house, list_houses
from db.models.comment import STATUS_APPROVED
from fastapi import APIRouter, HTTPException, Path, Response

from api.routers.api._common import (
    CommentRead,
    CommentWrite,
    HouseDetail,
    HouseSummary,
    SessionDep,
    comment_read,
    house_summary,
    photo_read,
)

router = APIRouter(tags=["houses"])


@router.get("", operation_id="list_houses")
async def list_houses_route(session: SessionDep) -> list[HouseSummary]:
    houses = await list_houses(session)
    return [house_summary(house) for house in houses]


@router.get("/{house_id}", operation_id="get_house")
async def get_house_route(
    house_id: Annotated[int, Path(ge=1)], session: SessionDep
) -> HouseDetail:
    house = await get_house(session, house_id)
    if house is None:
        raise HTTPException(status_code=404, detail="Maison introuvable")
    photos = await list_house_photos(session, house_id)
    comments = await list_comments(session, house_id, status=STATUS_APPROVED)
    return HouseDetail(
        **house_summary(house).model_dump(),
        photos=[photo_read(photo) for photo in photos],
        comments=[comment_read(comment) for comment in comments],
    )


@router.get(
    "/{house_id}/photos/{photo_id}/file",
    operation_id="get_house_photo_file",
    include_in_schema=False,
)
async def get_house_photo_file(
    house_id: Annotated[int, Path(ge=1)],
    photo_id: Annotated[int, Path(ge=1)],
    session: SessionDep,
) -> Response:
    photo = await get_house_photo(session, house_id, photo_id)
    if photo is None:
        raise HTTPException(status_code=404, detail="Photo introuvable")
    return Response(
        content=photo.data,
        media_type=photo.content_type,
        headers={"Cache-Control": "public, max-age=86400"},
    )


@router.post("/{house_id}/comments", operation_id="create_comment", status_code=201)
async def create_comment_route(
    house_id: Annotated[int, Path(ge=1)], payload: CommentWrite, session: SessionDep
) -> CommentRead:
    house = await get_house(session, house_id)
    if house is None:
        raise HTTPException(status_code=404, detail="Maison introuvable")
    comment = await add_comment(
        session, house_id=house_id, author=payload.author, body=payload.body
    )
    return comment_read(comment)

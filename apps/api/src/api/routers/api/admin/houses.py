from typing import Annotated

from db.accessors.house_photos import (
    add_house_photo,
    delete_house_photo,
    get_photo,
    list_house_photos,
)
from db.accessors.houses import create_house, get_house, update_house
from fastapi import APIRouter, File, Form, HTTPException, Path, Response, UploadFile

from api.routers.api._common import (
    HouseSummary,
    HouseWrite,
    PhotoRead,
    SessionDep,
    house_summary,
    photo_read,
)

router = APIRouter(tags=["admin"])


@router.post("", operation_id="admin_create_house", status_code=201)
async def admin_create_house(payload: HouseWrite, session: SessionDep) -> HouseSummary:
    house = await create_house(session, **payload.model_dump())
    return house_summary(house)


@router.put("/{house_id}", operation_id="admin_update_house")
async def admin_update_house(
    house_id: Annotated[int, Path(ge=1)], payload: HouseWrite, session: SessionDep
) -> HouseSummary:
    house = await get_house(session, house_id)
    if house is None:
        raise HTTPException(status_code=404, detail="Maison introuvable")
    updated = await update_house(session, house, **payload.model_dump())
    return house_summary(updated)


@router.post(
    "/{house_id}/photos", operation_id="admin_add_house_photo", status_code=201
)
async def admin_add_house_photo(
    house_id: Annotated[int, Path(ge=1)],
    session: SessionDep,
    photo: Annotated[UploadFile, File()],
    caption: Annotated[str, Form()] = "",
) -> PhotoRead:
    house = await get_house(session, house_id)
    if house is None:
        raise HTTPException(status_code=404, detail="Maison introuvable")
    content_type = photo.content_type or "image/jpeg"
    if not content_type.startswith("image/"):
        raise HTTPException(status_code=415, detail="Seules les images sont acceptées")
    data = await photo.read()
    if not data:
        raise HTTPException(status_code=422, detail="Fichier vide")
    position = len(await list_house_photos(session, house_id))
    created = await add_house_photo(
        session,
        house_id=house_id,
        caption=caption,
        content_type=content_type,
        data=data,
        position=position,
    )
    return photo_read(created)


@router.delete(
    "/photos/{photo_id}", operation_id="admin_delete_house_photo", status_code=204
)
async def admin_delete_house_photo(
    photo_id: Annotated[int, Path(ge=1)], session: SessionDep
) -> Response:
    photo = await get_photo(session, photo_id)
    if photo is None:
        raise HTTPException(status_code=404, detail="Photo introuvable")
    await delete_house_photo(session, photo)
    return Response(status_code=204)

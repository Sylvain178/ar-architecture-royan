from collections.abc import Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from db.models.house_photo import HousePhoto


async def list_house_photos(
    session: AsyncSession, house_id: int
) -> Sequence[HousePhoto]:
    result = await session.execute(
        select(HousePhoto)
        .where(HousePhoto.house_id == house_id)
        .order_by(HousePhoto.position, HousePhoto.id)
    )
    return result.scalars().all()


async def get_house_photo(
    session: AsyncSession, house_id: int, photo_id: int
) -> HousePhoto | None:
    result = await session.execute(
        select(HousePhoto).where(
            HousePhoto.id == photo_id, HousePhoto.house_id == house_id
        )
    )
    return result.scalars().first()


async def get_photo(session: AsyncSession, photo_id: int) -> HousePhoto | None:
    return await session.get(HousePhoto, photo_id)


async def add_house_photo(
    session: AsyncSession,
    *,
    house_id: int,
    caption: str,
    content_type: str,
    data: bytes,
    position: int,
) -> HousePhoto:
    photo = HousePhoto(
        house_id=house_id,
        caption=caption,
        content_type=content_type,
        data=data,
        position=position,
    )
    session.add(photo)
    await session.commit()
    await session.refresh(photo)
    return photo


async def delete_house_photo(session: AsyncSession, photo: HousePhoto) -> None:
    await session.delete(photo)
    await session.commit()

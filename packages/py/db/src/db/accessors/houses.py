from collections.abc import Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from db.models.house import House


async def list_houses(session: AsyncSession) -> Sequence[House]:
    result = await session.execute(select(House).order_by(House.name))
    return result.scalars().all()


async def get_house(session: AsyncSession, house_id: int) -> House | None:
    return await session.get(House, house_id)


async def create_house(
    session: AsyncSession,
    *,
    name: str,
    address: str,
    latitude: float,
    longitude: float,
    description: str,
    links: list[str],
) -> House:
    house = House(
        name=name,
        address=address,
        latitude=latitude,
        longitude=longitude,
        description=description,
        links=links,
    )
    session.add(house)
    await session.commit()
    await session.refresh(house)
    return house


async def update_house(
    session: AsyncSession,
    house: House,
    *,
    name: str,
    address: str,
    latitude: float,
    longitude: float,
    description: str,
    links: list[str],
) -> House:
    house.name = name
    house.address = address
    house.latitude = latitude
    house.longitude = longitude
    house.description = description
    house.links = links
    session.add(house)
    await session.commit()
    await session.refresh(house)
    return house

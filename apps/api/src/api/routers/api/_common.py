from collections.abc import AsyncGenerator
from datetime import datetime
from typing import Annotated, cast

from db import get_session_maker
from db.models.comment import Comment
from db.models.house import House
from db.models.house_photo import HousePhoto
from fastapi import Depends
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession


async def _session() -> AsyncGenerator[AsyncSession]:
    async with get_session_maker()() as session:
        yield session


SessionDep = Annotated[AsyncSession, Depends(_session)]


class HouseWrite(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    address: str = Field(default="", max_length=500)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    description: str = ""
    links: list[str] = Field(default_factory=list)


class HouseSummary(BaseModel):
    id: int
    name: str
    address: str
    latitude: float
    longitude: float
    description: str
    links: list[str]


class PhotoRead(BaseModel):
    id: int
    caption: str
    url: str


class CommentWrite(BaseModel):
    author: str = Field(min_length=1, max_length=120)
    body: str = Field(min_length=1)


class CommentRead(BaseModel):
    id: int
    house_id: int
    author: str
    body: str
    status: str
    created_at: datetime


class HouseDetail(HouseSummary):
    photos: list[PhotoRead]
    comments: list[CommentRead]


def house_summary(house: House) -> HouseSummary:
    return HouseSummary(
        id=cast(int, house.id),
        name=house.name,
        address=house.address,
        latitude=house.latitude,
        longitude=house.longitude,
        description=house.description,
        links=list(house.links),
    )


def photo_read(photo: HousePhoto) -> PhotoRead:
    return PhotoRead(
        id=cast(int, photo.id),
        caption=photo.caption,
        url=f"/api/houses/{photo.house_id}/photos/{cast(int, photo.id)}/file",
    )


def comment_read(comment: Comment) -> CommentRead:
    return CommentRead(
        id=cast(int, comment.id),
        house_id=comment.house_id,
        author=comment.author,
        body=comment.body,
        status=comment.status,
        created_at=comment.created_at,
    )

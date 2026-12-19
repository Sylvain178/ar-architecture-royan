from sqlalchemy import Column, LargeBinary
from sqlmodel import Field, SQLModel


class HousePhoto(SQLModel, table=True):
    __tablename__ = "house_photos"

    id: int | None = Field(default=None, primary_key=True)
    house_id: int = Field(index=True)
    caption: str = Field(default="", max_length=500)
    content_type: str = Field(default="image/jpeg", max_length=100)
    data: bytes = Field(sa_column=Column(LargeBinary, nullable=False))
    position: int = Field(default=0)

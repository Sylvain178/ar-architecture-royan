from datetime import UTC, datetime

from sqlmodel import Field, SQLModel

STATUS_PENDING = "pending"
STATUS_APPROVED = "approved"
STATUS_REJECTED = "rejected"


class Comment(SQLModel, table=True):
    __tablename__ = "comments"

    id: int | None = Field(default=None, primary_key=True)
    house_id: int = Field(index=True)
    author: str = Field(max_length=120)
    body: str
    status: str = Field(default=STATUS_PENDING, max_length=20)
    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))

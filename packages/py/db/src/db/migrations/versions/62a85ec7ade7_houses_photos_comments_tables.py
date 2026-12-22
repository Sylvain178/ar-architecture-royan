"""houses photos comments tables

Revision ID: 62a85ec7ade7
Revises:
Create Date: 2026-12-19 12:45:32.074503

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "62a85ec7ade7"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = ("houses",)
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "houses",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("address", sa.String(length=500), nullable=False),
        sa.Column("latitude", sa.Float(), nullable=False),
        sa.Column("longitude", sa.Float(), nullable=False),
        sa.Column("description", sa.String(), nullable=False),
        sa.Column("links", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_table(
        "house_photos",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("house_id", sa.Integer(), nullable=False),
        sa.Column("caption", sa.String(length=500), nullable=False),
        sa.Column("content_type", sa.String(length=100), nullable=False),
        sa.Column("data", sa.LargeBinary(), nullable=False),
        sa.Column("position", sa.Integer(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_house_photos_house_id"), "house_photos", ["house_id"], unique=False
    )
    op.create_table(
        "comments",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("house_id", sa.Integer(), nullable=False),
        sa.Column("author", sa.String(length=120), nullable=False),
        sa.Column("body", sa.String(), nullable=False),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_comments_house_id"), "comments", ["house_id"], unique=False
    )


def downgrade() -> None:
    op.drop_index(op.f("ix_comments_house_id"), table_name="comments")
    op.drop_table("comments")
    op.drop_index(op.f("ix_house_photos_house_id"), table_name="house_photos")
    op.drop_table("house_photos")
    op.drop_table("houses")

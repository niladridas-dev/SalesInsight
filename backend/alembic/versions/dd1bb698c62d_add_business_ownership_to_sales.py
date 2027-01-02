
"""add business ownership to sales

Revision ID: dd1bb698c62d
Revises:
Create Date: 2027-01-02 20:34:20.851822
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "dd1bb698c62d"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Create a legacy business for existing sales.
    connection = op.get_bind()

    connection.execute(
    sa.text(
        """
        INSERT INTO businesses (name, created_at)
        VALUES (:name, CURRENT_TIMESTAMP)
        """
    ),
    {"name": "Legacy Business"}
)

    legacy_business_id = connection.execute(
        sa.text(
            "SELECT id FROM businesses "
            "WHERE name = :name ORDER BY id DESC LIMIT 1"
        ),
        {"name": "Legacy Business"}
    ).scalar_one()

    # 2. Add business_id temporarily as nullable.
    op.add_column(
        "sales",
        sa.Column("business_id", sa.Integer(), nullable=True)
    )

    # 3. Assign all existing sales to Legacy Business.
    connection.execute(
        sa.text(
            "UPDATE sales SET business_id = :business_id"
        ),
        {"business_id": legacy_business_id}
    )

    # 4. Remove the old global order_id unique index.
    op.drop_index("ix_sales_order_id", table_name="sales")

    # 5. Rebuild the SQLite table to enforce constraints.
    with op.batch_alter_table("sales", recreate="always") as batch_op:
        batch_op.alter_column(
            "business_id",
            existing_type=sa.Integer(),
            nullable=False
        )

        batch_op.alter_column(
            "order_id",
            existing_type=sa.Integer(),
            nullable=False
        )

        batch_op.create_foreign_key(
            "fk_sales_business_id_businesses",
            "businesses",
            ["business_id"],
            ["id"]
        )

        batch_op.create_unique_constraint(
            "uq_business_order",
            ["business_id", "order_id"]
        )

        batch_op.create_index(
            "ix_sales_business_id",
            ["business_id"],
            unique=False
        )


def downgrade() -> None:
    # Restore the original global order_id uniqueness.
    with op.batch_alter_table("sales", recreate="always") as batch_op:
        batch_op.drop_constraint(
            "fk_sales_business_id_businesses",
            type_="foreignkey"
        )

        batch_op.drop_constraint(
            "uq_business_order",
            type_="unique"
        )

        batch_op.drop_index("ix_sales_business_id")

        batch_op.alter_column(
            "order_id",
            existing_type=sa.Integer(),
            nullable=True
        )

        batch_op.drop_column("business_id")

        batch_op.create_index(
            "ix_sales_order_id",
            ["order_id"],
            unique=True
        )

    # Keep the Legacy Business record rather than deleting it.

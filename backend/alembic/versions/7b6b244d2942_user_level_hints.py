"""user level hints

Revision ID: 7b6b244d2942
Revises: 061b9bf5b772
Create Date: 2026-12-09 13:05:39.401983

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '7b6b244d2942'
down_revision: Union[str, Sequence[str], None] = '061b9bf5b772'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table('user_level_hints',
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('level_id', sa.Integer(), nullable=False),
    sa.Column('used_at', sa.DateTime(timezone=True), nullable=True),
    sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('user_id', 'level_id')
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_table('user_level_hints')

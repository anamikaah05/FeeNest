"""
Database seed script to create initial platform admin user.
Usage:
    python -m app.scripts.seed
"""
import asyncio
import logging
from sqlalchemy import select
from app.database import AsyncSessionLocal
from app.models.user import User, UserRole
from app.utils.security import hash_password

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("seed")


async def seed_data():
    async with AsyncSessionLocal() as db:
        # Check if platform admin exists
        stmt = select(User).where(User.role == UserRole.PLATFORM_ADMIN)
        result = await db.execute(stmt)
        existing_admin = result.scalars().first()

        if existing_admin:
            logger.info("Platform admin already exists: %s", existing_admin.email)
            return

        admin = User(
            email="admin@feenest.com",
            password_hash=hash_password("FeeNest@2024!"),
            full_name="Platform Administrator",
            role=UserRole.PLATFORM_ADMIN,
            organization_id=None,
            is_active=True,
        )
        db.add(admin)
        await db.commit()
        logger.info("Created default platform admin: admin@feenest.com / FeeNest@2024!")


if __name__ == "__main__":
    asyncio.run(seed_data())

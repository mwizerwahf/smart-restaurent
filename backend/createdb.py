"""
Run this instead of  alembic upgrade head
Usage:  python createdb.py
"""
import asyncio
import sys
import os

# Make sure Python can find the app package
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.db.session import init_db


async def main():
    print("Connecting to PostgreSQL and creating tables...")
    await init_db()
    print("Done. All tables created successfully.")


if __name__ == "__main__":
    asyncio.run(main())

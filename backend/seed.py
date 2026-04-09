"""
Seed script – run once to populate demo data.
Usage:  python seed.py
"""
import asyncio
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.db.session import AsyncSessionLocal, init_db
from app.models.models import User, Category, MenuItem, RestaurantTable, UserRole, TableStatus
from app.core.security import hash_password


USERS = [
    {"name": "Admin User",   "email": "admin@ikoro.com",   "password": "Admin1234",   "role": UserRole.ADMIN},
    {"name": "Manager Jane", "email": "manager@ikoro.com", "password": "Manager1234", "role": UserRole.MANAGER},
    {"name": "Chef Kwame",   "email": "kitchen@ikoro.com", "password": "Kitchen1234", "role": UserRole.KITCHEN},
    {"name": "Staff Ama",    "email": "staff@ikoro.com",   "password": "Staff1234",   "role": UserRole.STAFF},
    {"name": "Guest Demo",   "email": "guest@ikoro.com",   "password": "Guest1234",   "role": UserRole.GUEST},
]

CATEGORIES = [
    {"name": "Starters",    "sort_order": 1},
    {"name": "Main Course", "sort_order": 2},
    {"name": "Grills",      "sort_order": 3},
    {"name": "Seafood",     "sort_order": 4},
    {"name": "Desserts",    "sort_order": 5},
    {"name": "Drinks",      "sort_order": 6},
]

MENU_ITEMS = [
    # Starters (cat index 0)
    {"cat": 0, "name": "Suya Skewers",        "price": 12.00, "desc": "Spiced beef skewers with peanut crust",       "prep": 10},
    {"cat": 0, "name": "Puff Puff",            "price": 6.00,  "desc": "Fluffy fried dough balls, honey dip",         "prep": 8},
    {"cat": 0, "name": "Pepper Soup",          "price": 9.00,  "desc": "Spicy broth with goat meat & uziza leaves",   "prep": 12},
    # Main Course (cat index 1)
    {"cat": 1, "name": "Jollof Rice & Chicken","price": 18.00, "desc": "Party jollof with grilled chicken & plantain","prep": 20},
    {"cat": 1, "name": "Egusi Soup & Fufu",    "price": 16.00, "desc": "Melon seed soup with assorted meat",          "prep": 25},
    {"cat": 1, "name": "Ofada Rice & Stew",    "price": 15.00, "desc": "Local rice with designer stew",               "prep": 20},
    # Grills (cat index 2)
    {"cat": 2, "name": "Whole Grilled Tilapia","price": 22.00, "desc": "Charcoal-grilled tilapia, pepper sauce",      "prep": 25},
    {"cat": 2, "name": "T-Bone Steak",         "price": 35.00, "desc": "250g prime cut, chimichurri, fries",          "prep": 20},
    # Seafood (cat index 3)
    {"cat": 3, "name": "Grilled Prawns",       "price": 28.00, "desc": "Tiger prawns, garlic butter, lemon",          "prep": 15},
    {"cat": 3, "name": "Lobster Thermidor",    "price": 55.00, "desc": "Half lobster, cream sauce, gratin",           "prep": 30},
    # Desserts (cat index 4)
    {"cat": 4, "name": "Chin Chin Parfait",    "price": 8.00,  "desc": "Layered cream, chin chin crumble, mango",     "prep": 5},
    {"cat": 4, "name": "Pineapple Sorbet",     "price": 7.00,  "desc": "Fresh pineapple sorbet, mint",                "prep": 5},
    # Drinks (cat index 5)
    {"cat": 5, "name": "Zobo Cocktail",        "price": 6.00,  "desc": "Hibiscus, ginger, lime, sparkling water",     "prep": 3},
    {"cat": 5, "name": "Fresh Coconut Water",  "price": 5.00,  "desc": "Chilled straight from the coconut",           "prep": 2},
    {"cat": 5, "name": "Chapman",              "price": 7.00,  "desc": "Classic Nigerian cocktail, grenadine, Fanta", "prep": 3},
]

TABLES = [
    {"number": "T01", "capacity": 2,  "location": "Terrace"},
    {"number": "T02", "capacity": 2,  "location": "Terrace"},
    {"number": "T03", "capacity": 4,  "location": "Garden"},
    {"number": "T04", "capacity": 4,  "location": "Garden"},
    {"number": "T05", "capacity": 6,  "location": "Main Hall"},
    {"number": "T06", "capacity": 6,  "location": "Main Hall"},
    {"number": "T07", "capacity": 8,  "location": "Private Dining"},
    {"number": "T08", "capacity": 10, "location": "Banquet"},
]


async def seed():
    await init_db()
    async with AsyncSessionLocal() as db:
        # Users
        from sqlalchemy import select
        for u in USERS:
            exists = await db.execute(select(User).where(User.email == u["email"]))
            if not exists.scalar_one_or_none():
                db.add(User(
                    name=u["name"], email=u["email"],
                    hashed_password=hash_password(u["password"]),
                    role=u["role"], is_active=True,
                ))
        await db.flush()

        # Categories
        cats = []
        for c in CATEGORIES:
            exists = await db.execute(select(Category).where(Category.name == c["name"]))
            cat = exists.scalar_one_or_none()
            if not cat:
                cat = Category(name=c["name"], sort_order=c["sort_order"], is_active=True)
                db.add(cat)
                await db.flush()
            cats.append(cat)

        # Menu items
        for m in MENU_ITEMS:
            cat = cats[m["cat"]]
            exists = await db.execute(
                select(MenuItem).where(MenuItem.name == m["name"], MenuItem.category_id == cat.id)
            )
            if not exists.scalar_one_or_none():
                db.add(MenuItem(
                    category_id=cat.id, name=m["name"], description=m["desc"],
                    price=m["price"], prep_time_minutes=m["prep"],
                    is_available=True, allergens=[], tags=[],
                ))

        # Tables
        for t in TABLES:
            exists = await db.execute(
                select(RestaurantTable).where(RestaurantTable.table_number == t["number"])
            )
            if not exists.scalar_one_or_none():
                db.add(RestaurantTable(
                    table_number=t["number"], capacity=t["capacity"],
                    location=t["location"], status=TableStatus.AVAILABLE,
                    qr_code=f"http://localhost:3000/menu?table={t['number']}",
                ))

        await db.commit()
        print("\n✅  Seed complete!\n")
        print("Demo accounts:")
        for u in USERS:
            print(f"  {u['role'].value:10}  {u['email']:30}  password: {u['password']}")
        print("\nOpen http://localhost:3000 to start.\n")


if __name__ == "__main__":
    asyncio.run(seed())

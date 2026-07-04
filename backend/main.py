import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.future import select

from bot.database.db import get_db, async_session, engine
from bot.database.models import Base, Category, Product
from backend.routers import menu, orders, admin

app = FastAPI(
    title="Barokat Restaurant API",
    description="Backend API for Barokat restaurant bot and webapp client/admin",
    version="1.0.0"
)

# CORS middleware for React development server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static directory to serve uploaded receipt images
STATIC_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "static")
os.makedirs(os.path.join(STATIC_DIR, "receipts"), exist_ok=True)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# Include Routers
app.include_router(menu.router)
app.include_router(orders.router)
app.include_router(admin.router)


# Seed initial categories and products
async def seed_data():
    async with async_session() as session:
        async with session.begin():
            # Check if we already have categories
            stmt_cat = select(Category)
            result = await session.execute(stmt_cat)
            if result.scalars().first():
                print("Database is already seeded.")
                return

            print("Seeding database with initial restaurant menu...")
            
            # Initial Categories
            cats = [
                Category(name="Taomlar (Osh)", order=1),
                Category(name="Shashliklar", order=2),
                Category(name="Manti & Somsa", order=3),
                Category(name="Sho'rvalar", order=4),
                Category(name="Ichimliklar", order=5),
                Category(name="Dessertlar", order=6)
            ]
            session.add_all(cats)
            await session.flush()  # populate IDs
            
            # Category ID Mapping
            cat_map = {c.name: c.id for c in cats}
            
            # Initial Products
            products = [
                # Osh
                Product(
                    category_id=cat_map["Taomlar (Osh)"],
                    name="Toshkentcha Bayram Oshi",
                    description="Bedana tuxumi, qazi, no'xat, mayiz va sershira qo'y go'shti bilan pishirilgan bayramona osh.",
                    price=45000,
                    image_url="https://raw.githubusercontent.com/barokat-restaurant/assets/main/osh.jpg",
                    is_available=True
                ),
                Product(
                    category_id=cat_map["Taomlar (Osh)"],
                    name="Choyxona Oshi",
                    description="Klassik uslubda qovurilgan dumba yog'i va achchiq qalampir bilan pishirilgan choyxona oshi.",
                    price=42000,
                    image_url="https://raw.githubusercontent.com/barokat-restaurant/assets/main/choyxona.jpg",
                    is_available=True
                ),
                # Shashlik
                Product(
                    category_id=cat_map["Shashliklar"],
                    name="Qiymalangan Shashlik",
                    description="Mayin mol go'shtidan tayyorlangan klassik qiymali kabob (1 dona).",
                    price=15000,
                    image_url="https://raw.githubusercontent.com/barokat-restaurant/assets/main/qiymali.jpg",
                    is_available=True
                ),
                Product(
                    category_id=cat_map["Shashliklar"],
                    name="Kushkabor (Go'shtli)",
                    description="Tovuq va mol go'shtining sershira bo'laklari (1 dona).",
                    price=19000,
                    image_url="https://raw.githubusercontent.com/barokat-restaurant/assets/main/kushkabor.jpg",
                    is_available=True
                ),
                # Manti & Somsa
                Product(
                    category_id=cat_map["Manti & Somsa"],
                    name="Go'shtli Tandir Somsa",
                    description="Qarsildoq xamir, sershira to'g'ralgan mol go'shti va dumba yog'i bilan tandemda yopilgan an'anaviy somsa.",
                    price=10000,
                    image_url="https://raw.githubusercontent.com/barokat-restaurant/assets/main/somsa.jpg",
                    is_available=True
                ),
                Product(
                    category_id=cat_map["Manti & Somsa"],
                    name="Milliy Manti (1 dona)",
                    description="Bug'da pishirilgan, mayda to'g'ralgan shirin go'sht va dumba yog'i solingan manti.",
                    price=7000,
                    image_url="https://raw.githubusercontent.com/barokat-restaurant/assets/main/manti.jpg",
                    is_available=True
                ),
                # Shorva
                Product(
                    category_id=cat_map["Sho'rvalar"],
                    name="Qaynatma Sho'rva",
                    description="Qo'y qovurg'asi, sabzi, kartoshka va shifobaxsh ko'katlar bilan uzoq vaqt qaynatilgan xushxo'r sho'rva.",
                    price=30000,
                    image_url="https://raw.githubusercontent.com/barokat-restaurant/assets/main/shurpa.jpg",
                    is_available=True
                ),
                # Ichimliklar
                Product(
                    category_id=cat_map["Ichimliklar"],
                    name="Ko'k Choy (Choynak)",
                    description="Limon bo'laklari va asal bilan choynakda damlangan ko'k choy.",
                    price=6000,
                    image_url="https://raw.githubusercontent.com/barokat-restaurant/assets/main/greentea.jpg",
                    is_available=True
                ),
                Product(
                    category_id=cat_map["Ichimliklar"],
                    name="Limonad (Anorli)",
                    description="Barokat uslubida anor sharbati, limon, yalpiz va muz bilan tayyorlangan tetiklashtiruvchi ichimlik.",
                    price=18000,
                    image_url="https://raw.githubusercontent.com/barokat-restaurant/assets/main/lemonade.jpg",
                    is_available=True
                )
            ]
            session.add_all(products)
            await session.commit()
            print("Database successfully seeded with menu items!")


@app.on_event("startup")
async def startup_event():
    # Verify tables exist
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    # Seed data
    await seed_data()


@app.get("/")
async def root():
    return {"status": "ok", "message": "Barokat Restaurant API is running!"}

from aiogram import Router, types
from aiogram.filters import CommandStart
from aiogram.types import ReplyKeyboardMarkup, KeyboardButton, WebAppInfo
from sqlalchemy.future import select

from bot.config import WEBAPP_URL
from bot.database.db import async_session
from bot.database.models import User

client_router = Router()

@client_router.message(CommandStart())
async def cmd_start(message: types.Message):
    tg_user = message.from_user
    user_id = tg_user.id
    username = tg_user.username
    full_name = tg_user.full_name or tg_user.first_name or "Mijoz"

    async with async_session() as session:
        async with session.begin():
            # Check if user already exists
            stmt = select(User).where(User.id == user_id)
            result = await session.execute(stmt)
            db_user = result.scalar_one_or_none()

            if db_user:
                # User exists, check blocking
                if db_user.is_blocked:
                    await message.answer("Kechirasiz, siz tizimda bloklangansiz. Buyurtma bera olmaysiz.")
                    return
                # Update username and full name if changed
                db_user.username = username
                db_user.full_name = full_name
            else:
                # Create new user
                new_user = User(
                    id=user_id,
                    username=username,
                    full_name=full_name,
                    is_blocked=False,
                    fraud_count=0
                )
                session.add(new_user)
            
            await session.commit()

    # Create Web App Button
    web_app_btn = KeyboardButton(
        text="🌐 Menyuni ochish",
        web_app=WebAppInfo(url=WEBAPP_URL)
    )
    keyboard = ReplyKeyboardMarkup(
        keyboard=[[web_app_btn]],
        resize_keyboard=True,
        placeholder="Taomlarni ko'rish uchun bosing"
    )

    greeting = (
        f"Assalomu alaykum, {full_name}!\n\n"
        f"«Barokat» milliy taomlar restoranining Telegram botiga xush kelibsiz! 🍽\n\n"
        f"Laganlarimizda bug'i chiqib turgan osh, sershira shashliklar va "
        f"issiqgina somsalarni buyurtma qilish uchun quyidagi tugmani bosing 👇"
    )
    
    await message.answer(greeting, reply_markup=keyboard)

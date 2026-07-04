from aiogram import Bot
from bot.config import BOT_TOKEN_CLIENT, BOT_TOKEN_ADMIN

# Initialize bot instances
client_bot = Bot(token=BOT_TOKEN_CLIENT)
admin_bot = Bot(token=BOT_TOKEN_ADMIN)

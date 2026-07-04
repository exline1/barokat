import os
from dotenv import load_dotenv

load_dotenv()

BOT_TOKEN_CLIENT = os.getenv("BOT_TOKEN_CLIENT")
BOT_TOKEN_ADMIN = os.getenv("BOT_TOKEN_ADMIN")
DATABASE_URL = os.getenv("DATABASE_URL")
WEBAPP_URL = os.getenv("WEBAPP_URL", "http://localhost:5173")

# Parse administrative IDs
ADMIN_IDS_RAW = os.getenv("ADMIN_IDS", "")
ADMIN_IDS = []
if ADMIN_IDS_RAW:
    for admin_id in ADMIN_IDS_RAW.split(","):
        try:
            ADMIN_IDS.append(int(admin_id.strip()))
        except ValueError:
            pass

# Quick validation
if not BOT_TOKEN_CLIENT:
    raise ValueError("BOT_TOKEN_CLIENT is not set in environment!")
if not BOT_TOKEN_ADMIN:
    raise ValueError("BOT_TOKEN_ADMIN is not set in environment!")
if not DATABASE_URL:
    raise ValueError("DATABASE_URL is not set in environment!")

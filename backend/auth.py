import hmac
import hashlib
import json
from urllib.parse import parse_qsl
from fastapi import Header, HTTPException, Depends

from bot.config import BOT_TOKEN_CLIENT, BOT_TOKEN_ADMIN, ADMIN_IDS

def verify_init_data(init_data: str) -> dict:
    """Verifies the Telegram Web App initData signature using bot tokens."""
    try:
        parsed = dict(parse_qsl(init_data))
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid query string format")

    if "hash" not in parsed:
        raise HTTPException(status_code=401, detail="Missing hash in Telegram initData")
    
    received_hash = parsed.pop("hash")
    # Sort remaining fields alphabetically
    sorted_items = sorted(parsed.items())
    data_check_string = "\n".join(f"{k}={v}" for k, v in sorted_items)
    
    # Dev bypass for browser testing
    if received_hash == "mock_hash":
        user_data_str = parsed.get("user")
        if user_data_str:
            return json.loads(user_data_str)
        return {}
    
    # Try verifying with both client and admin bot tokens
    for token in [BOT_TOKEN_CLIENT, BOT_TOKEN_ADMIN]:
        # HMAC-SHA256(key="WebAppData", msg=token)
        secret_key = hmac.new(b"WebAppData", token.encode("utf-8"), hashlib.sha256).digest()
        # HMAC-SHA256(key=secret_key, msg=data_check_string)
        calculated_hash = hmac.new(secret_key, data_check_string.encode("utf-8"), hashlib.sha256).hexdigest()
        if calculated_hash == received_hash:
            # Signature matches!
            user_data_str = parsed.get("user")
            if user_data_str:
                return json.loads(user_data_str)
            return {}
            
    raise HTTPException(status_code=401, detail="Telegram signature verification failed")


async def get_current_user(x_telegram_init_data: str = Header(None, alias="X-Telegram-Init-Data")) -> dict:
    """FastAPI Dependency to get verified Telegram user data."""
    if not x_telegram_init_data:
        raise HTTPException(status_code=401, detail="Missing X-Telegram-Init-Data header")
    return verify_init_data(x_telegram_init_data)


async def get_current_admin(user: dict = Depends(get_current_user)) -> dict:
    """FastAPI Dependency that verifies if the user is in ADMIN_IDS."""
    user_id = user.get("id")
    if not user_id or user_id not in ADMIN_IDS:
        raise HTTPException(status_code=403, detail="Forbidden: User is not an administrator")
    return user

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from bot.database.db import get_db
from bot.database.models import Order, User
from backend.auth import get_current_admin
from bot.instances import client_bot

router = APIRouter(prefix="/api/admin", tags=["admin"])

# --- Pydantic Schemas ---
class OrderStatusUpdateSchema(BaseModel):
    status: str
    payment_status: Optional[str] = None

class UserResponseSchema(BaseModel):
    id: int
    full_name: str
    username: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    is_blocked: bool
    fraud_count: int
    created_at: str

    class Config:
        from_attributes = True

# --- Endpoints ---

@router.get("/orders")
async def get_all_orders(
    status_filter: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    admin: dict = Depends(get_current_admin)
):
    """Retrieves orders filtered by status or sorted by date."""
    if status_filter:
        stmt = select(Order).where(Order.status == status_filter).order_by(Order.id.desc())
    else:
        stmt = select(Order).order_by(Order.id.desc())
        
    result = await db.execute(stmt)
    orders = result.scalars().all()
    
    response_list = []
    for order in orders:
        response_list.append({
            "id": order.id,
            "user_id": order.user_id,
            "items": order.items,
            "total_price": order.total_price,
            "phone": order.phone,
            "address": order.address,
            "comment": order.comment,
            "status": order.status,
            "payment_status": order.payment_status,
            "payment_method": order.payment_method,
            "payment_confirmation_photo": order.payment_confirmation_photo,
            "created_at": order.created_at.isoformat()
        })
    return response_list


@router.post("/orders/{order_id}/status")
async def update_order_status(
    order_id: int,
    payload: OrderStatusUpdateSchema,
    db: AsyncSession = Depends(get_db),
    admin: dict = Depends(get_current_admin)
):
    """Updates order status from the web app admin panel and triggers a Telegram notification to the client."""
    stmt = select(Order).where(Order.id == order_id)
    res = await db.execute(stmt)
    order = res.scalar_one_or_none()
    
    if not order:
        raise HTTPException(status_code=404, detail="Buyurtma topilmadi!")
        
    old_status = order.status
    order.status = payload.status
    if payload.payment_status:
        order.payment_status = payload.payment_status
        if payload.payment_status == "paid":
            order.payment_confirmed_by = admin.get("id")

    # Increment fraud count if transitioning to rejected/failed check
    if payload.status == "cancelled" and order.payment_status == "waiting_confirmation":
        stmt_user = select(User).where(User.id == order.user_id)
        res_user = await db.execute(stmt_user)
        user_obj = res_user.scalar_one_or_none()
        if user_obj:
            user_obj.fraud_count += 1
            if user_obj.fraud_count > 2:
                user_obj.is_blocked = True

    await db.commit()
    await db.refresh(order)
    
    # Notify User through Telegram Client Bot
    status_msg_map = {
        "accepted": f"✅ Buyurtmangiz #{order.id} admin tomonidan qabul qilindi!",
        "preparing": f"👨🍳 Buyurtmangiz #{order.id} tayyorlanmoqda!",
        "delivering": f"🚗 Buyurtmangiz #{order.id} yo'lga chiqdi!",
        "delivered": f"✅ Buyurtmangiz #{order.id} yetkazildi. Yoqimli ishtaha!",
        "cancelled": f"❌ Buyurtmangiz #{order.id} bekor qilindi."
    }
    
    msg_text = status_msg_map.get(order.status)
    if msg_text:
        try:
            await client_bot.send_message(chat_id=order.user_id, text=msg_text)
        except Exception as e:
            print(f"Error notifying client {order.user_id}: {e}")

    return {
        "id": order.id,
        "status": order.status,
        "payment_status": order.payment_status,
        "success": True
    }


@router.get("/users", response_model=List[UserResponseSchema])
async def get_users(
    db: AsyncSession = Depends(get_db),
    admin: dict = Depends(get_current_admin)
):
    """Retrieves all registered users."""
    stmt = select(User).order_by(User.created_at.desc())
    result = await db.execute(stmt)
    users = result.scalars().all()
    
    response_list = []
    for user in users:
        response_list.append({
            "id": user.id,
            "full_name": user.full_name,
            "username": user.username,
            "phone": user.phone,
            "address": user.address,
            "is_blocked": user.is_blocked,
            "fraud_count": user.fraud_count,
            "created_at": user.created_at.isoformat()
        })
    return response_list


@router.post("/users/{user_id}/block")
async def toggle_user_block(
    user_id: int,
    is_blocked: bool,
    db: AsyncSession = Depends(get_db),
    admin: dict = Depends(get_current_admin)
):
    """Blocks or unblocks a specific user."""
    stmt = select(User).where(User.id == user_id)
    res = await db.execute(stmt)
    db_user = res.scalar_one_or_none()
    
    if not db_user:
        raise HTTPException(status_code=404, detail="Foydalanuvchi topilmadi!")
        
    db_user.is_blocked = is_blocked
    if not is_blocked:
        db_user.fraud_count = 0  # reset fraud counter on manual unblock
        
    await db.commit()
    
    # Notify user if blocked
    if is_blocked:
        try:
            await client_bot.send_message(
                chat_id=user_id,
                text="⚠️ Siz tizimda qoidalarni buzganligingiz sababli bloklandingiz!"
            )
        except Exception as e:
            print(f"Error notifying user {user_id}: {e}")
            
    return {"user_id": user_id, "is_blocked": is_blocked, "success": True}

import os
import uuid
import shutil
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from aiogram.types import FSInputFile

from bot.database.db import get_db
from bot.database.models import Order, User, Product
from backend.auth import get_current_user
from bot.instances import admin_bot
from bot.config import ADMIN_IDS
from bot.handlers.admin import get_admin_keyboard

router = APIRouter(prefix="/api/orders", tags=["orders"])

# Ensure directory for receipts exists
RECEIPTS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "static", "receipts")
os.makedirs(RECEIPTS_DIR, exist_ok=True)

# --- Pydantic Schemas ---
class OrderItemSchema(BaseModel):
    product_id: int
    name: str
    qty: int
    price: int

class OrderCreateSchema(BaseModel):
    items: List[OrderItemSchema]
    phone: str
    address: str
    comment: Optional[str] = None
    payment_method: str = "card_transfer"

class OrderResponseSchema(BaseModel):
    id: int
    user_id: int
    items: List[OrderItemSchema]
    total_price: int
    phone: str
    address: str
    comment: Optional[str] = None
    status: str
    payment_status: str
    payment_method: str
    payment_confirmation_photo: Optional[str] = None
    created_at: str
    
    class Config:
        from_attributes = True

# --- Helper to format order details text for Telegram ---
def format_order_msg(order: Order) -> str:
    items_text = ""
    for item in order.items:
        items_text += f"- {item.get('name')} ({item.get('qty')}) — {item.get('price'):,} so'm\n"
    
    comment_text = order.comment if order.comment else "Izoh yo'q"
    
    return (
        f"🆕 YANGI BUYURTMA #{order.id}\n"
        f"👤 Mijoz ID: {order.user_id}\n"
        f"📞 Telefon: {order.phone}\n"
        f"📍 Manzil: {order.address}\n\n"
        f"🍽 Taomlar:\n{items_text}\n"
        f"💰 Jami: {order.total_price:,} so'm\n"
        f"📝 Izoh: {comment_text}\n"
        f"💳 To'lov: {order.payment_method} (Chek kutilmoqda)"
    )

# --- Endpoints ---

@router.post("", response_model=OrderResponseSchema, status_code=status.HTTP_201_CREATED)
async def place_order(
    payload: OrderCreateSchema,
    db: AsyncSession = Depends(get_db),
    user_info: dict = Depends(get_current_user)
):
    user_id = user_info.get("id")
    
    # 1. Verify user is not blocked
    stmt_user = select(User).where(User.id == user_id)
    res_user = await db.execute(stmt_user)
    db_user = res_user.scalar_one_or_none()
    
    if not db_user:
        # Create user record if not present
        db_user = User(
            id=user_id,
            full_name=user_info.get("first_name", "Mijoz"),
            username=user_info.get("username"),
            is_blocked=False,
            fraud_count=0
        )
        db.add(db_user)
        await db.commit()
        await db.refresh(db_user)
    elif db_user.is_blocked:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Kechirasiz, siz tizimda bloklangansiz va buyurtma bera olmaysiz."
        )
        
    # 2. Calculate total price and compile items
    total_price = 0
    serialized_items = []
    for item in payload.items:
        # Validate product availability
        stmt_prod = select(Product).where(Product.id == item.product_id, Product.is_available == True)
        res_prod = await db.execute(stmt_prod)
        db_prod = res_prod.scalar_one_or_none()
        if not db_prod:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Kechirasiz, {item.name} ayni vaqtda sotuvda mavjud emas!"
            )
        
        item_total = db_prod.price * item.qty
        total_price += item_total
        serialized_items.append({
            "product_id": db_prod.id,
            "name": db_prod.name,
            "qty": item.qty,
            "price": db_prod.price
        })

    # 3. Create the Order
    new_order = Order(
        user_id=user_id,
        items=serialized_items,
        total_price=total_price,
        phone=payload.phone,
        address=payload.address,
        comment=payload.comment,
        status="new",
        payment_status="pending",
        payment_method=payload.payment_method
    )
    
    db.add(new_order)
    await db.commit()
    await db.refresh(new_order)
    
    # Send a quick text notification to admins about a pending order
    admin_text = f"⏳ YANGI BUYURTMA #{new_order.id} yaratildi. To'lov cheki kutilmoqda...\n👤 Mijoz: {new_order.phone}"
    for admin_id in ADMIN_IDS:
        try:
            await admin_bot.send_message(chat_id=admin_id, text=admin_text)
        except Exception as e:
            print(f"Error alerting admin {admin_id}: {e}")

    # Prepare order dictionary with string created_at for matching Pydantic schema
    response_data = {
        "id": new_order.id,
        "user_id": new_order.user_id,
        "items": new_order.items,
        "total_price": new_order.total_price,
        "phone": new_order.phone,
        "address": new_order.address,
        "comment": new_order.comment,
        "status": new_order.status,
        "payment_status": new_order.payment_status,
        "payment_method": new_order.payment_method,
        "payment_confirmation_photo": new_order.payment_confirmation_photo,
        "created_at": new_order.created_at.isoformat()
    }
    return response_data


@router.post("/{order_id}/upload-receipt", response_model=OrderResponseSchema)
async def upload_receipt(
    order_id: int,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    user_info: dict = Depends(get_current_user)
):
    user_id = user_info.get("id")
    
    # 1. Fetch Order
    stmt = select(Order).where(Order.id == order_id)
    res = await db.execute(stmt)
    order = res.scalar_one_or_none()
    
    if not order:
        raise HTTPException(status_code=404, detail="Buyurtma topilmadi!")
    if order.user_id != user_id:
        raise HTTPException(status_code=403, detail="Ruxsat berilmagan! Bu buyurtma sizga tegishli emas.")
        
    # 2. Save Receipt Image Locally
    file_ext = os.path.splitext(file.filename)[1]
    # Restrict extensions
    if file_ext.lower() not in [".jpg", ".jpeg", ".png", ".webp"]:
        raise HTTPException(status_code=400, detail="Faqat tasvir fayllarini yuklash mumkin (.jpg, .png, .webp)!")
        
    filename = f"receipt_{order_id}_{uuid.uuid4().hex}{file_ext}"
    filepath = os.path.join(RECEIPTS_DIR, filename)
    
    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Relative URL path to serve the file
    relative_url = f"/static/receipts/{filename}"
    
    # 3. Update Order Database State
    order.payment_confirmation_photo = relative_url
    order.payment_status = "waiting_confirmation"
    await db.commit()
    await db.refresh(order)
    
    # 4. Notify Admins with the receipt photo and management buttons
    caption_text = format_order_msg(order)
    markup = get_admin_keyboard(order.id, order.status)
    
    photo_input = FSInputFile(filepath)
    
    telegram_file_id = None
    for admin_id in ADMIN_IDS:
        try:
            if not telegram_file_id:
                # Send raw local file on first attempt
                sent_msg = await admin_bot.send_photo(
                    chat_id=admin_id,
                    photo=photo_input,
                    caption=caption_text,
                    reply_markup=markup
                )
                # Cache telegram file ID to optimize sending to subsequent admins
                if sent_msg.photo:
                    telegram_file_id = sent_msg.photo[-1].file_id
            else:
                # Send cached file ID
                await admin_bot.send_photo(
                    chat_id=admin_id,
                    photo=telegram_file_id,
                    caption=caption_text,
                    reply_markup=markup
                )
        except Exception as e:
            print(f"Error sending receipt photo to admin {admin_id}: {e}")
            
    # Relative URL path is preserved in database for the Web App Admin Panel to render
    response_data = {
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
    }
    return response_data


@router.get("/my-active", response_model=List[OrderResponseSchema])
async def get_my_active_orders(
    db: AsyncSession = Depends(get_db),
    user_info: dict = Depends(get_current_user)
):
    user_id = user_info.get("id")
    stmt = select(Order).where(
        Order.user_id == user_id,
        Order.status.notin_(["delivered", "cancelled"])
    ).order_by(Order.id.desc())
    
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


@router.get("/{order_id}", response_model=OrderResponseSchema)
async def get_order_details(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    user_info: dict = Depends(get_current_user)
):
    user_id = user_info.get("id")
    stmt = select(Order).where(Order.id == order_id)
    res = await db.execute(stmt)
    order = res.scalar_one_or_none()
    
    if not order:
        raise HTTPException(status_code=404, detail="Buyurtma topilmadi!")
    # Check if admin or owner
    if order.user_id != user_id and user_id not in ADMIN_IDS:
        raise HTTPException(status_code=403, detail="Ruxsat berilmagan!")
        
    return {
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
    }

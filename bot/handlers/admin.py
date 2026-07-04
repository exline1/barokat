from aiogram import Router, types
from aiogram.filters import Command
from aiogram.types import InlineKeyboardMarkup, InlineKeyboardButton
from sqlalchemy.future import select

from bot.config import ADMIN_IDS
from bot.database.db import async_session
from bot.database.models import Order, User
from bot.instances import client_bot

admin_router = Router()

def get_admin_keyboard(order_id: int, status: str) -> InlineKeyboardMarkup:
    buttons = []
    if status == "new":
        buttons.append([
            InlineKeyboardButton(text="✅ Qabul qilish", callback_data=f"admin_accept:{order_id}"),
            InlineKeyboardButton(text="❌ Rad etish", callback_data=f"admin_reject:{order_id}")
        ])
    elif status == "accepted":
        buttons.append([
            InlineKeyboardButton(text="👨🍳 Tayyorlanmoqda", callback_data=f"admin_preparing:{order_id}"),
            InlineKeyboardButton(text="❌ Rad etish", callback_data=f"admin_reject:{order_id}")
        ])
    elif status == "preparing":
        buttons.append([
            InlineKeyboardButton(text="🚗 Yetkazilmoqda", callback_data=f"admin_delivering:{order_id}"),
            InlineKeyboardButton(text="❌ Rad etish", callback_data=f"admin_reject:{order_id}")
        ])
    elif status == "delivering":
        buttons.append([
            InlineKeyboardButton(text="✅ Yetkazildi", callback_data=f"admin_delivered:{order_id}"),
            InlineKeyboardButton(text="❌ Rad etish", callback_data=f"admin_reject:{order_id}")
        ])
    return InlineKeyboardMarkup(inline_keyboard=buttons)


@admin_router.message(Command("start"))
async def admin_start(message: types.Message):
    if message.from_user.id not in ADMIN_IDS:
        await message.answer("Kechirasiz, siz admin emassiz.")
        return
    await message.answer(
        "«Barokat» restorani admin botiga xush kelibsiz!\n\n"
        "Bu yerda yangi buyurtmalar haqida bildirishnomalar olasiz "
        "va ularning holatini boshqara olasiz."
    )


@admin_router.callback_query(lambda c: c.data.startswith("admin_"))
async def process_admin_callback(callback: types.CallbackQuery):
    if callback.from_user.id not in ADMIN_IDS:
        await callback.answer("Ruxsat berilmagan!", show_alert=True)
        return

    data_parts = callback.data.split(":")
    action = data_parts[0]
    order_id = int(data_parts[1])

    async with async_session() as session:
        async with session.begin():
            stmt = select(Order).where(Order.id == order_id)
            result = await session.execute(stmt)
            order = result.scalar_one_or_none()

            if not order:
                await callback.answer("Buyurtma topilmadi!", show_alert=True)
                return

            old_status = order.status
            
            # Map action to new states
            if action == "admin_accept":
                order.payment_status = "paid"
                order.status = "accepted"
                order.payment_confirmed_by = callback.from_user.id
                user_msg = f"✅ Buyurtmangiz #{order.id} qabul qilindi va tayyorlanmoqda!"
            elif action == "admin_reject":
                order.status = "cancelled"
                order.payment_status = "failed"
                # Increment fraud count if they uploaded a fake receipt
                if order.payment_status == "waiting_confirmation":
                    stmt_user = select(User).where(User.id == order.user_id)
                    res_user = await session.execute(stmt_user)
                    user_obj = res_user.scalar_one_or_none()
                    if user_obj:
                        user_obj.fraud_count += 1
                        if user_obj.fraud_count > 2:
                            user_obj.is_blocked = True
                user_msg = f"❌ Buyurtmangiz #{order.id} bekor qilindi."
            elif action == "admin_preparing":
                order.status = "preparing"
                user_msg = f"👨🍳 Buyurtmangiz #{order.id} oshxonada tayyorlanmoqda!"
            elif action == "admin_delivering":
                order.status = "delivering"
                user_msg = f"🚗 Buyurtmangiz #{order.id} taksiga topshirildi va yetkazilmoqda!"
            elif action == "admin_delivered":
                order.status = "delivered"
                user_msg = f"✅ Buyurtmangiz #{order.id} yetkazildi. Yoqimli ishtaha! 🍽"
            else:
                await callback.answer("Noma'lum amal!", show_alert=True)
                return

            await session.commit()

    # Notify User via client bot
    try:
        await client_bot.send_message(chat_id=order.user_id, text=user_msg)
    except Exception as e:
        print(f"Error notifying user {order.user_id}: {e}")

    # Update Admin Message
    # Build updated text
    text_lines = callback.message.text.split("\n")
    # Update the status line if it exists
    new_text = callback.message.text
    # Append status change history
    status_emoji_map = {
        "new": "⏳ Kutilmoqda",
        "accepted": "✅ Qabul qilindi",
        "preparing": "👨🍳 Tayyorlanmoqda",
        "delivering": "🚗 Yetkazilmoqda",
        "delivered": "✅ Yetkazildi",
        "cancelled": "❌ Bekor qilindi"
    }
    
    # We edit the message with the new status details
    updated_info = f"\n\n🔄 Holati: {status_emoji_map.get(order.status, order.status)} (O'zgartirdi: {callback.from_user.full_name})"
    new_markup = get_admin_keyboard(order.id, order.status)
    
    await callback.message.edit_text(
        text=callback.message.text + updated_info,
        reply_markup=new_markup
    )
    
    await callback.answer(f"Buyurtma holati o'zgartirildi: {order.status}")

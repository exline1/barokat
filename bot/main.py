import asyncio
import datetime
from sqlalchemy.future import select
from aiogram import Dispatcher
from apscheduler.schedulers.asyncio import AsyncIOScheduler

from bot.database.db import engine, async_session
from bot.database.models import Base, Order
from bot.instances import client_bot, admin_bot
from bot.handlers.client import client_router
from bot.handlers.admin import admin_router

async def check_order_timeouts():
    """Background task to check for orders that are unpaid/unconfirmed after 30 minutes."""
    now = datetime.datetime.utcnow()
    timeout_limit = now - datetime.timedelta(minutes=30)
    
    async with async_session() as session:
        async with session.begin():
            # Get new orders with pending or waiting_confirmation payment status that are older than 30 mins
            stmt = select(Order).where(
                Order.status == "new",
                Order.payment_status.in_(["pending", "waiting_confirmation"]),
                Order.created_at < timeout_limit
            )
            result = await session.execute(stmt)
            expired_orders = result.scalars().all()
            
            for order in expired_orders:
                order.status = "cancelled"
                order.payment_status = "failed"
                
                # Notify User
                try:
                    await client_bot.send_message(
                        chat_id=order.user_id,
                        text=f"⏳ To'lov 30 daqiqa ichida tasdiqlanmaganligi sababli, "
                             f"buyurtmangiz #{order.id} avtomatik ravishda bekor qilindi."
                    )
                except Exception as e:
                    print(f"Error notifying user {order.user_id} of timeout: {e}")
            
            if expired_orders:
                await session.commit()
                print(f"[{datetime.datetime.now()}] Cancelled {len(expired_orders)} expired orders.")


async def main():
    # 1. Create database tables if they do not exist
    print("Database jadvallari tekshirilmoqda va yaratilmoqda...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("Database jadvallari tayyor.")

    # 2. Setup Dispatchers
    client_dp = Dispatcher()
    client_dp.include_router(client_router)

    admin_dp = Dispatcher()
    admin_dp.include_router(admin_router)

    # 3. Setup Scheduler for unpaid orders
    scheduler = AsyncIOScheduler()
    scheduler.add_job(check_order_timeouts, "interval", minutes=1)
    scheduler.start()
    print("Order timeout scheduler ishga tushdi.")

    # Delete webhooks (since we are in polling mode)
    await client_bot.delete_webhook(drop_pending_updates=True)
    await admin_bot.delete_webhook(drop_pending_updates=True)

    print("Mijoz va Admin botlari polling rejimida ishga tushmoqda...")
    
    # 4. Start polling for both bots concurrently
    await asyncio.gather(
        client_dp.start_polling(client_bot),
        admin_dp.start_polling(admin_bot)
    )

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except (KeyboardInterrupt, SystemExit):
        print("Botlar to'xtatildi.")

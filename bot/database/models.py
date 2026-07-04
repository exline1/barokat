import datetime
from typing import List, Optional
from sqlalchemy import BigInteger, String, Text, Boolean, Integer, ForeignKey, DateTime, JSON, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)  # Telegram User ID
    username: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    full_name: Mapped[str] = mapped_column(String(255))
    phone: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    address: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_blocked: Mapped[bool] = mapped_column(Boolean, default=False)
    fraud_count: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime.datetime] = mapped_column(DateTime, default=func.now())

    orders: Mapped[List["Order"]] = relationship(back_populates="user")


class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), unique=True)
    order: Mapped[int] = mapped_column(Integer, default=0)

    products: Mapped[List["Product"]] = relationship(back_populates="category", cascade="all, delete-orphan")


class Product(Base):
    __tablename__ = "products"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    category_id: Mapped[int] = mapped_column(Integer, ForeignKey("categories.id", ondelete="CASCADE"))
    name: Mapped[str] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    price: Mapped[int] = mapped_column(Integer)  # in Uzbek Soum (int)
    image_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # URL or telegram file_id
    is_available: Mapped[bool] = mapped_column(Boolean, default=True)

    category: Mapped["Category"] = relationship(back_populates="products")


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id"))
    items: Mapped[list] = mapped_column(JSON)  # JSON: [{product_id, name, qty, price}]
    total_price: Mapped[int] = mapped_column(Integer)
    phone: Mapped[str] = mapped_column(String(50))
    address: Mapped[str] = mapped_column(Text)
    comment: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    # Statuses: new, accepted, preparing, delivering, delivered, cancelled
    status: Mapped[str] = mapped_column(String(50), default="new")
    
    # Payment status: pending, waiting_confirmation, paid, failed
    payment_status: Mapped[str] = mapped_column(String(50), default="pending")
    
    # Payment method: card_transfer, click (future), payme (future)
    payment_method: Mapped[str] = mapped_column(String(50), default="card_transfer")
    
    payment_confirmation_photo: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # Telegram file_id
    payment_confirmed_by: Mapped[Optional[int]] = mapped_column(BigInteger, nullable=True)  # Admin Telegram ID
    
    created_at: Mapped[datetime.datetime] = mapped_column(DateTime, default=func.now())
    updated_at: Mapped[datetime.datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now())

    user: Mapped["User"] = relationship(back_populates="orders")

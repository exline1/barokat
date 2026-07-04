from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from bot.database.db import get_db
from bot.database.models import Category, Product
from backend.auth import get_current_admin

router = APIRouter(prefix="/api/menu", tags=["menu"])

# --- Pydantic Schemas ---
class CategoryBase(BaseModel):
    name: str
    order: int = 0

class CategoryResponse(CategoryBase):
    id: int
    class Config:
        from_attributes = True

class ProductBase(BaseModel):
    category_id: int
    name: str
    description: Optional[str] = None
    price: int
    image_url: Optional[str] = None
    is_available: bool = True

class ProductResponse(ProductBase):
    id: int
    class Config:
        from_attributes = True

# --- Public Endpoints ---

@router.get("/categories", response_model=List[CategoryResponse])
async def get_categories(db: AsyncSession = Depends(get_db)):
    stmt = select(Category).order_by(Category.order)
    result = await db.execute(stmt)
    return result.scalars().all()

@router.get("/products", response_model=List[ProductResponse])
async def get_products(category_id: Optional[int] = None, db: AsyncSession = Depends(get_db)):
    if category_id:
        stmt = select(Product).where(Product.category_id == category_id).order_by(Product.name)
    else:
        stmt = select(Product).order_by(Product.name)
    result = await db.execute(stmt)
    return result.scalars().all()

# --- Admin Endpoints ---

@router.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
async def create_category(
    category: CategoryBase,
    db: AsyncSession = Depends(get_db),
    admin: dict = Depends(get_current_admin)
):
    # Check if category name already exists
    stmt = select(Category).where(Category.name == category.name)
    res = await db.execute(stmt)
    if res.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Kategoriya allaqachon mavjud!")
        
    db_cat = Category(name=category.name, order=category.order)
    db.add(db_cat)
    await db.commit()
    await db.refresh(db_cat)
    return db_cat

@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_category(
    category_id: int,
    db: AsyncSession = Depends(get_db),
    admin: dict = Depends(get_current_admin)
):
    stmt = select(Category).where(Category.id == category_id)
    res = await db.execute(stmt)
    db_cat = res.scalar_one_or_none()
    if not db_cat:
        raise HTTPException(status_code=404, detail="Kategoriya topilmadi!")
        
    await db.delete(db_cat)
    await db.commit()
    return None

@router.post("/products", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
async def create_product(
    product: ProductBase,
    db: AsyncSession = Depends(get_db),
    admin: dict = Depends(get_current_admin)
):
    # Verify category exists
    stmt_cat = select(Category).where(Category.id == product.category_id)
    res_cat = await db.execute(stmt_cat)
    if not res_cat.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Kategoriya topilmadi!")
        
    db_prod = Product(
        category_id=product.category_id,
        name=product.name,
        description=product.description,
        price=product.price,
        image_url=product.image_url,
        is_available=product.is_available
    )
    db.add(db_prod)
    await db.commit()
    await db.refresh(db_prod)
    return db_prod

@router.patch("/products/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: int,
    product_update: ProductBase,
    db: AsyncSession = Depends(get_db),
    admin: dict = Depends(get_current_admin)
):
    stmt = select(Product).where(Product.id == product_id)
    res = await db.execute(stmt)
    db_prod = res.scalar_one_or_none()
    if not db_prod:
        raise HTTPException(status_code=404, detail="Mahsulot topilmadi!")
        
    for var, val in vars(product_update).items():
        setattr(db_prod, var, val) if val is not None else None
        
    await db.commit()
    await db.refresh(db_prod)
    return db_prod

@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: int,
    db: AsyncSession = Depends(get_db),
    admin: dict = Depends(get_current_admin)
):
    stmt = select(Product).where(Product.id == product_id)
    res = await db.execute(stmt)
    db_prod = res.scalar_one_or_none()
    if not db_prod:
        raise HTTPException(status_code=404, detail="Mahsulot topilmadi!")
        
    await db.delete(db_prod)
    await db.commit()
    return None

from typing import Optional, List
from decimal import Decimal
from datetime import datetime
from pydantic import BaseModel, EmailStr, field_validator, model_validator
import bleach
from app.models.models import UserRole, OrderStatus, PaymentStatus, PaymentMethod, TableStatus


# ── Auth ──────────────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None
    role: UserRole = UserRole.GUEST

    @field_validator("name", "phone")
    @classmethod
    def sanitize(cls, v):
        return bleach.clean(v.strip()) if v else v

    @field_validator("password")
    @classmethod
    def strong_password(cls, v):
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    phone: Optional[str]
    role: UserRole
    is_active: bool
    created_at: datetime
    model_config = {"from_attributes": True}


class TokenOut(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class LoginIn(BaseModel):
    email: EmailStr
    password: str


# ── Category ──────────────────────────────────────────────────────────────────
class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    sort_order: int = 0

    @field_validator("name", "description")
    @classmethod
    def sanitize(cls, v):
        return bleach.clean(v.strip()) if v else v


class CategoryOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    image_url: Optional[str]
    is_active: bool
    sort_order: int
    model_config = {"from_attributes": True}


# ── Menu Item ─────────────────────────────────────────────────────────────────
class MenuItemCreate(BaseModel):
    category_id: int
    name: str
    description: Optional[str] = None
    price: Decimal
    image_url: Optional[str] = None
    prep_time_minutes: int = 15
    allergens: List[str] = []
    tags: List[str] = []

    @field_validator("name", "description")
    @classmethod
    def sanitize(cls, v):
        return bleach.clean(v.strip()) if v else v

    @field_validator("price")
    @classmethod
    def positive_price(cls, v):
        if v <= 0:
            raise ValueError("Price must be positive")
        return v


class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[Decimal] = None
    image_url: Optional[str] = None
    is_available: Optional[bool] = None
    is_featured: Optional[bool] = None
    prep_time_minutes: Optional[int] = None
    allergens: Optional[List[str]] = None
    tags: Optional[List[str]] = None


class MenuItemOut(BaseModel):
    id: int
    category_id: int
    name: str
    description: Optional[str]
    price: Decimal
    image_url: Optional[str]
    is_available: bool
    is_featured: bool
    prep_time_minutes: int
    allergens: List[str]
    tags: List[str]
    model_config = {"from_attributes": True}


# ── Table ─────────────────────────────────────────────────────────────────────
class TableCreate(BaseModel):
    table_number: str
    capacity: int
    location: Optional[str] = None


class TableOut(BaseModel):
    id: int
    table_number: str
    capacity: int
    status: TableStatus
    qr_code: Optional[str]
    location: Optional[str]
    model_config = {"from_attributes": True}


# ── Order ─────────────────────────────────────────────────────────────────────
class OrderItemIn(BaseModel):
    menu_item_id: int
    quantity: int
    notes: Optional[str] = None

    @field_validator("quantity")
    @classmethod
    def positive_qty(cls, v):
        if v < 1:
            raise ValueError("Quantity must be at least 1")
        return v


class OrderCreate(BaseModel):
    table_id: int
    items: List[OrderItemIn]
    special_instructions: Optional[str] = None

    @field_validator("special_instructions")
    @classmethod
    def sanitize(cls, v):
        return bleach.clean(v.strip()) if v else v


class OrderItemOut(BaseModel):
    id: int
    menu_item_id: int
    quantity: int
    unit_price: Decimal
    subtotal: Decimal
    notes: Optional[str]
    model_config = {"from_attributes": True}


class OrderOut(BaseModel):
    id: int
    table_id: int
    user_id: Optional[int]
    status: OrderStatus
    special_instructions: Optional[str]
    subtotal: Decimal
    tax: Decimal
    total: Decimal
    items: List[OrderItemOut]
    created_at: datetime
    model_config = {"from_attributes": True}


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


# ── Payment ───────────────────────────────────────────────────────────────────
class PaymentCreate(BaseModel):
    order_id: int
    method: PaymentMethod
    currency: str = "USD"


class PaymentOut(BaseModel):
    id: int
    order_id: int
    method: PaymentMethod
    status: PaymentStatus
    amount: Decimal
    currency: str
    provider_ref: Optional[str]
    created_at: datetime
    model_config = {"from_attributes": True}


# ── Inventory ─────────────────────────────────────────────────────────────────
class InventoryUpdate(BaseModel):
    quantity: Decimal
    unit: Optional[str] = None
    low_stock_threshold: Optional[Decimal] = None


class InventoryOut(BaseModel):
    id: int
    menu_item_id: int
    quantity: Decimal
    unit: str
    low_stock_threshold: Decimal
    updated_at: datetime
    model_config = {"from_attributes": True}


# ── Analytics ─────────────────────────────────────────────────────────────────
class DailySummary(BaseModel):
    date: str
    total_orders: int
    total_revenue: Decimal
    avg_order_value: Decimal
    top_items: List[dict]

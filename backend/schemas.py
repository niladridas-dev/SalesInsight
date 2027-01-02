from pydantic import EmailStr
from pydantic import BaseModel, Field, ConfigDict
from datetime import date
from typing import Optional


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    business_name: str = Field(min_length=2, max_length=150)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    business_id: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class SaleCreate(BaseModel):
    order_id: int
    product: str
    category: str
    quantity: int = Field(gt=0)
    price: float = Field(gt=0)
    region: str
    sale_date: Optional[date] = None


class SaleResponse(BaseModel):
    id: int
    order_id: int
    product: str
    category: str
    quantity: int
    price: float
    region: str
    revenue: float
    sale_date: Optional[date] = None

    model_config = ConfigDict(from_attributes=True)
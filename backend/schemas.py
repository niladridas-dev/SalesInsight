from pydantic import BaseModel, Field, ConfigDict
from datetime import date
from typing import Optional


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
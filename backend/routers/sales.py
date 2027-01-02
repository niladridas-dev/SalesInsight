from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models import Sale, User
from schemas import SaleCreate, SaleResponse
from authentication import get_current_user

from datetime import date
from typing import Optional
router = APIRouter(
    prefix="/sales",
    tags=["Sales"]
)


# Database session dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# CREATE: Add a new sale
@router.post("/", response_model=SaleResponse)
def create_sale(
    sale: SaleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    existing_sale = db.query(Sale).filter(
        Sale.order_id == sale.order_id,
        Sale.business_id == current_user.business_id
    ).first()

    if existing_sale:
        raise HTTPException(
            status_code=409,
            detail="Order ID already exists"
        )

    new_sale = Sale(
        **sale.model_dump(),
        revenue=sale.quantity * sale.price,
        business_id=current_user.business_id
    )

    db.add(new_sale)
    db.commit()
    db.refresh(new_sale)

    return new_sale



# READ: Get all sales with Date Filtering
@router.get("/", response_model=list[SaleResponse])
def get_sales(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date"
        )

    query = db.query(Sale).filter(
        Sale.business_id == current_user.business_id
    )

    if start_date:
        query = query.filter(Sale.sale_date >= start_date)

    if end_date:
        query = query.filter(Sale.sale_date <= end_date)

    return query.all()



# UPDATE: Update a sale
@router.put("/{sale_id}", response_model=SaleResponse)
def update_sale(
    sale_id: int,
    updated_sale: SaleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    sale = db.query(Sale).filter(
        Sale.id == sale_id,
        Sale.business_id == current_user.business_id
    ).first()

    if not sale:
        raise HTTPException(
            status_code=404,
            detail="Sale not found"
        )

    for key, value in updated_sale.model_dump().items():
        setattr(sale, key, value)

    sale.revenue = sale.quantity * sale.price

    db.commit()
    db.refresh(sale)

    return sale


# DELETE: Delete a sale
@router.delete("/{sale_id}")
def delete_sale(
    sale_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    sale = db.query(Sale).filter(
        Sale.id == sale_id,
        Sale.business_id == current_user.business_id
    ).first()

    if not sale:
        raise HTTPException(
            status_code=404,
            detail="Sale not found"
        )

    db.delete(sale)
    db.commit()

    return {"message": "Sale deleted successfully"}
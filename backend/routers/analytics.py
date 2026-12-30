from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, extract

from database import SessionLocal
from models import Sale

router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)


# Database session dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# GET: Sales Summary
@router.get("/summary")
def get_sales_summary(db: Session = Depends(get_db)):

    total_orders = db.query(func.count(Sale.id)).scalar() or 0

    total_revenue = db.query(
        func.sum(Sale.revenue)
    ).scalar() or 0

    total_quantity = db.query(
        func.sum(Sale.quantity)
    ).scalar() or 0

    average_order_value = (
        total_revenue / total_orders if total_orders > 0 else 0
    )

    return {
        "total_orders": total_orders,
        "total_revenue": total_revenue,
        "total_quantity": total_quantity,
        "average_order_value": average_order_value
    }

# GET: Product-wise Revenue
@router.get("/products")
def get_product_analytics(db: Session = Depends(get_db)):

    results = db.query(
        Sale.product,
        func.sum(Sale.revenue).label("total_revenue")
    ).group_by(
        Sale.product
    ).order_by(
        func.sum(Sale.revenue).desc()
    ).all()

    return [
        {
            "product": result.product,
            "total_revenue": result.total_revenue
        }
        for result in results
    ]

# GET: Category-wise Revenue
@router.get("/categories")
def get_category_analytics(db: Session = Depends(get_db)):

    results = db.query(
        Sale.category,
        func.sum(Sale.revenue).label("total_revenue")
    ).group_by(
        Sale.category
    ).order_by(
        func.sum(Sale.revenue).desc()
    ).all()

    return [
        {
            "category": result.category,
            "total_revenue": result.total_revenue
        }
        for result in results
    ]

# GET: Region-wise Revenue
@router.get("/regions")
def get_region_analytics(db: Session = Depends(get_db)):

    results = db.query(
        Sale.region,
        func.sum(Sale.revenue).label("total_revenue")
    ).group_by(
        Sale.region
    ).order_by(
        func.sum(Sale.revenue).desc()
    ).all()

    return [
        {
            "region": result.region,
            "total_revenue": result.total_revenue
        }
        for result in results
    ]

# GET: Monthly Revenue Analytics
@router.get("/monthly-revenue")
def get_monthly_revenue(db: Session = Depends(get_db)):

    results = db.query(
        extract("year", Sale.sale_date).label("year"),
        extract("month", Sale.sale_date).label("month"),
        func.sum(Sale.revenue).label("total_revenue")
    ).filter(
        Sale.sale_date.isnot(None)
    ).group_by(
        extract("year", Sale.sale_date),
        extract("month", Sale.sale_date)
    ).order_by(
        extract("year", Sale.sale_date),
        extract("month", Sale.sale_date)
    ).all()

    return [
        {
            "year": int(result.year),
            "month": int(result.month),
            "total_revenue": result.total_revenue
        }
        for result in results
    ]

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, extract

from database import SessionLocal
from models import Sale, User
from schemas import SaleResponse
from authentication import get_current_user

from datetime import date, timedelta
from typing import Optional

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



# GET: Sales Summary with Date Filtering

@router.get("/summary")
def get_sales_summary(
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

    def calculate_metrics(query):
        total_orders = query.with_entities(
            func.count(Sale.id)
        ).scalar() or 0

        total_revenue = query.with_entities(
            func.sum(Sale.revenue)
        ).scalar() or 0

        total_quantity = query.with_entities(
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

    # Current period
    current_query = db.query(Sale).filter(
    Sale.business_id == current_user.business_id
)

    if start_date:
        current_query = current_query.filter(
            Sale.sale_date >= start_date
        )

    if end_date:
        current_query = current_query.filter(
            Sale.sale_date <= end_date
        )

    current_metrics = calculate_metrics(current_query)

    result = {
        **current_metrics,
        "previous_period": None,
        "percentage_change": None
    }

    # Previous period comparison
    if start_date and end_date:
        period_days = (end_date - start_date).days + 1

        previous_end = start_date - timedelta(days=1)
        previous_start = previous_end - timedelta(days=period_days - 1)

        previous_query = db.query(Sale).filter(
    Sale.business_id == current_user.business_id,
    Sale.sale_date >= previous_start,
    Sale.sale_date <= previous_end
)

        previous_metrics = calculate_metrics(previous_query)

        percentage_change = {}

        for metric in current_metrics:
            previous_value = previous_metrics[metric]
            current_value = current_metrics[metric]

            if previous_value == 0:
                percentage_change[metric] = None
            else:
                percentage_change[metric] = round(
                    ((current_value - previous_value) / previous_value) * 100,
                    2
                )

        result["previous_period"] = previous_metrics
        result["percentage_change"] = percentage_change

    return result




# GET: Product-wise Revenue with Date Filtering
@router.get("/products")
def get_product_analytics(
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

    query = db.query(
    Sale.product,
    func.sum(Sale.revenue).label("total_revenue")
    ).filter(
    Sale.business_id == current_user.business_id
)

    if start_date:
        query = query.filter(Sale.sale_date >= start_date)

    if end_date:
        query = query.filter(Sale.sale_date <= end_date)

    results = query.group_by(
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



# GET: Category-wise Revenue with Date Filtering
@router.get("/categories")
def get_category_analytics(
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

    query = db.query(
    Sale.category,
    func.sum(Sale.revenue).label("total_revenue")
).filter(
    Sale.business_id == current_user.business_id
)

    if start_date:
        query = query.filter(Sale.sale_date >= start_date)

    if end_date:
        query = query.filter(Sale.sale_date <= end_date)

    results = query.group_by(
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



# GET: Region-wise Revenue with Date Filtering
@router.get("/regions")
def get_region_analytics(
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

    query = db.query(
    Sale.region,
    func.sum(Sale.revenue).label("total_revenue")
).filter(
    Sale.business_id == current_user.business_id
)

    if start_date:
        query = query.filter(Sale.sale_date >= start_date)

    if end_date:
        query = query.filter(Sale.sale_date <= end_date)

    results = query.group_by(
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



# GET: Monthly Revenue Analytics with Date Filtering
@router.get("/monthly-revenue")
def get_monthly_revenue(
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

    query = db.query(
    extract("year", Sale.sale_date).label("year"),
    extract("month", Sale.sale_date).label("month"),
    func.sum(Sale.revenue).label("total_revenue")
).filter(
    Sale.business_id == current_user.business_id,
    Sale.sale_date.isnot(None)
)

    if start_date:
        query = query.filter(Sale.sale_date >= start_date)

    if end_date:
        query = query.filter(Sale.sale_date <= end_date)

    results = query.group_by(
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

# GET: Monthly Revenue Growth
@router.get("/monthly-growth")
def get_monthly_revenue_growth(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    results = db.query(
        extract("year", Sale.sale_date).label("year"),
        extract("month", Sale.sale_date).label("month"),
        func.sum(Sale.revenue).label("total_revenue")
    ).filter(
    Sale.business_id == current_user.business_id,
    Sale.sale_date.isnot(None)
    ).group_by(
        extract("year", Sale.sale_date),
        extract("month", Sale.sale_date)
    ).order_by(
        extract("year", Sale.sale_date),
        extract("month", Sale.sale_date)
    ).all()

    monthly_data = [
        {
            "year": int(result.year),
            "month": int(result.month),
            "total_revenue": float(result.total_revenue or 0)
        }
        for result in results
    ]

    growth_data = []

    for i in range(1, len(monthly_data)):
        current = monthly_data[i]
        previous = monthly_data[i - 1]

        current_month = current["year"] * 12 + current["month"]
        previous_month = previous["year"] * 12 + previous["month"]

        if current_month - previous_month != 1:
            continue

        previous_revenue = previous["total_revenue"]
        current_revenue = current["total_revenue"]

        if previous_revenue == 0:
            percentage_change = None
        else:
            percentage_change = round(
                ((current_revenue - previous_revenue) / previous_revenue) * 100,
                2
            )

        growth_data.append({
            "year": current["year"],
            "month": current["month"],
            "current_revenue": current_revenue,
            "previous_revenue": previous_revenue,
            "percentage_change": percentage_change
        })

    return growth_data


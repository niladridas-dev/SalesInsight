import csv
import io

from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models import Sale, User
from authentication import get_current_user
from datetime import date

router = APIRouter(
    prefix="/upload",
    tags=["CSV Upload"]
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/csv")
async def upload_csv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV file"
        )

    try:
        content = await file.read()
        csv_file = io.StringIO(
            content.decode("utf-8-sig")
        )
        

        reader = csv.DictReader(csv_file)

        required_columns = {
            "order_id",
            "product",
            "category",
            "quantity",
            "price",
            "region"
        }

        if not reader.fieldnames:
            raise HTTPException(
                status_code=400,
                detail="CSV file is empty"
            )

        reader.fieldnames = [
            name.strip() for name in reader.fieldnames
        ]

        if not required_columns.issubset(set(reader.fieldnames)):
            raise HTTPException(
                status_code=400,
                detail="CSV is missing required columns"
            )

        imported = 0
        skipped = 0
        errors = []
        processed_ids = set()

        for row_number, row in enumerate(reader, start=2):

            try:
                order_id = int(row["order_id"])
                product = row["product"].strip()
                category = row["category"].strip()
                quantity = int(row["quantity"])
                price = float(row["price"])
                region = row["region"].strip()
                sale_date_text = (row.get("sale_date") or "").strip()
                sale_date = (
                            date.fromisoformat(sale_date_text)
                            if sale_date_text
                            else None
                            )


                if not product or not category or not region:
                    raise ValueError("Required text fields cannot be empty")

                if quantity <= 0 or price <= 0:
                    raise ValueError("Quantity and price must be greater than zero")

                if order_id in processed_ids:
                    raise ValueError("Duplicate Order ID in CSV")

                existing = db.query(Sale).filter(
                    Sale.order_id == order_id,
                    Sale.business_id == current_user.business_id
                ).first()

                if existing:
                    raise ValueError("Order ID already exists in database")

                sale = Sale(
    order_id=order_id,
    product=product,
    category=category,
    quantity=quantity,
    price=price,
    region=region,
    sale_date=sale_date,
    revenue=quantity * price,
    business_id=current_user.business_id
)

                db.add(sale)
                processed_ids.add(order_id)
                imported += 1

            except (ValueError, KeyError, TypeError) as error:
                skipped += 1
                errors.append({
                    "row": row_number,
                    "error": str(error)
                })

        db.commit()

        return {
            "message": "CSV processing completed",
            "records_imported": imported,
            "records_skipped": skipped,
            "errors": errors
        }

    except UnicodeDecodeError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Invalid file encoding. Please use UTF-8 CSV."
        )

    except Exception:
        db.rollback()
        raise
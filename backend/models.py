from sqlalchemy import Column, Integer, String, Float, Date
from database import Base


class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, unique=True, index=True)
    product = Column(String, nullable=False)
    category = Column(String, nullable=False)
    quantity = Column(Integer, nullable=False)
    price = Column(Float, nullable=False)
    region = Column(String, nullable=False)
    revenue = Column(Float, nullable=False)
    sale_date = Column(Date, nullable=True)
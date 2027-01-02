
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Date,
    DateTime,
    ForeignKey,
    UniqueConstraint,
    func
)
from sqlalchemy.orm import relationship
from database import Base


class Business(Base):
    __tablename__ = "businesses"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    created_at = Column(DateTime, default=func.now(), nullable=False)

    users = relationship("User", back_populates="business")
    sales = relationship("Sale", back_populates="business")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)

    # Roles: platform_admin, owner, staff
    role = Column(String, nullable=False, default="owner")

    # Platform administrators may have no business.
    business_id = Column(
        Integer,
        ForeignKey("businesses.id"),
        nullable=True
    )

    is_active = Column(Integer, nullable=False, default=1)
    created_at = Column(DateTime, default=func.now(), nullable=False)

    business = relationship("Business", back_populates="users")


class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)

    order_id = Column(Integer, nullable=False)

    product = Column(String, nullable=False)
    category = Column(String, nullable=False)
    quantity = Column(Integer, nullable=False)
    price = Column(Float, nullable=False)
    region = Column(String, nullable=False)
    revenue = Column(Float, nullable=False)
    sale_date = Column(Date, nullable=True)

    # Every sale must belong to a business.
    business_id = Column(
        Integer,
        ForeignKey("businesses.id"),
        nullable=False,
        index=True
    )

    business = relationship("Business", back_populates="sales")

    # Order IDs only need to be unique within a business.
    __table_args__ = (
        UniqueConstraint(
            "business_id",
            "order_id",
            name="uq_business_order"
        ),
    )

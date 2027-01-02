
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from authentication import get_db, get_current_user
from models import Business, User
from schemas import (
    RegisterRequest,
    LoginRequest,
    UserResponse,
    TokenResponse
)
from security import hash_password, verify_password, create_access_token


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED
)
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db)
):
    email = str(data.email).strip().lower()

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists."
        )

    try:
        # Create the business first.
        business = Business(name=data.business_name.strip())
        db.add(business)
        db.flush()

        # Create its first user as owner.
        user = User(
            full_name=data.full_name.strip(),
            email=email,
            hashed_password=hash_password(data.password),
            role="owner",
            business_id=business.id,
            is_active=1
        )

        db.add(user)
        db.commit()
        db.refresh(user)

    except Exception:
        db.rollback()
        raise

    access_token = create_access_token({
        "sub": str(user.id)
    })

    return TokenResponse(
        access_token=access_token,
        user=user
    )


@router.post("/login", response_model=TokenResponse)
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):
    email = str(data.email).strip().lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if (
        user is None
        or not user.is_active
        or not verify_password(data.password, user.hashed_password)
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )

    access_token = create_access_token({
        "sub": str(user.id)
    })

    return TokenResponse(
        access_token=access_token,
        user=user
    )


@router.get("/me", response_model=UserResponse)
def get_me(
    current_user: User = Depends(get_current_user)
):
    return current_user

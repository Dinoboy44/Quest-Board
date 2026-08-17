from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

import schemas
import crud
import models
from routers.auth import get_current_user,get_db

router = APIRouter(prefix="/reviews", tags=["reviews"])


@router.post("/", response_model=schemas.ReviewOut, status_code=status.HTTP_201_CREATED)
def create_review(
    review: schemas.ReviewCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return crud.create_review(db, review, reviewer_id=current_user.id)


@router.get("/user/{user_id}", response_model=list[schemas.ReviewOut])
def get_reviews_for_user(user_id: int, db: Session = Depends(get_db)):
    return crud.get_reviews_for_user(db, user_id)
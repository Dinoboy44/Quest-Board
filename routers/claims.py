from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

import schemas
import crud
import models
from routers.auth import get_current_user,get_db

router = APIRouter(prefix="/claims", tags=["claims"])


@router.post("/", response_model=schemas.ClaimOut, status_code=status.HTTP_201_CREATED)
def create_claim(
    claim: schemas.ClaimCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return crud.create_claim(db, claim, user_id=current_user.id)


@router.get("/quest/{quest_id}", response_model=list[schemas.ClaimOut])
def list_claims_for_quest(
    quest_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):

    return crud.get_claims_for_quest(db, quest_id,user_id=current_user.id)


@router.patch("/{claim_id}", response_model=schemas.ClaimOut)
def update_claim(
    claim_id: int,
    claim_update: schemas.ClaimUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return crud.update_claim_status(db, claim_id, claim_update, current_user_id=current_user.id)

@router.get("/mine", response_model=list[schemas.ClaimOut])
def list_my_claims(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return crud.my_claims(db,current_user=current_user)

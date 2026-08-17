from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import Optional

import schemas
import crud
import models
from routers.auth import get_current_user,get_db

router = APIRouter(prefix="/quests", tags=["quests"])


@router.post("/", response_model=schemas.QuestOut, status_code=status.HTTP_201_CREATED)
def create_quest(
    quest: schemas.QuestCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return crud.create_quest(db, quest, poster_id=current_user.id)


@router.get("/", response_model=schemas.QuestPage)
def list_quests(
    skip: int = 0,
    limit: int = 20,
    status_filter: Optional[models.QuestStatus] = None,
    db: Session = Depends(get_db),
):
    return crud.get_quests(db, skip=skip, limit=limit, status_filter=status_filter)


@router.get("/{quest_id}", response_model=schemas.QuestOut)
def get_quest(quest_id: int, db: Session = Depends(get_db)):
    return crud.get_quest(db, quest_id)


@router.patch("/{quest_id}", response_model=schemas.QuestOut)
def update_quest(
    quest_id: int,
    quest_update: schemas.QuestUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return crud.update_quest(db, quest_id, quest_update, user_id=current_user.id)

@router.post("/{quest_id}/complete", response_model=schemas.QuestOut)
def complete_quest(
    quest_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return crud.complete_quest(db, quest_id, current_user_id=current_user.id)

@router.delete("/{quest_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_quest(
    quest_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    crud.delete_quest(db, quest_id, current_user_id=current_user.id)
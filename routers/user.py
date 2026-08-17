from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

import schemas
import crud
import models
from routers.auth import get_current_user,get_db

router = APIRouter(prefix="/users", tags=["users"])

@router.get("/me", response_model=schemas.UserOut)
def read_own_profile(current_user: models.User = Depends(get_current_user)):
    return current_user


@router.get("/{user_id}", response_model=schemas.UserOut)
def read_user_profile(user_id: int, db: Session = Depends(get_db)):
    return crud.read_user(db,user_id)

@router.get("/", response_model=schemas.LeaderboardPage) 
def list_users(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)): 
    total, rows = crud.get_leaderboard(db, skip=skip, limit=limit) 
    items = [ schemas.LeaderboardEntry
             ( id=r.id, username=r.username, reputation=r.reputation, completed_quests=r.completed_quests ) 
             for r in rows ] 
    return schemas.LeaderboardPage(total=total, items=items)

@router.patch("/me/password", status_code=status.HTTP_204_NO_CONTENT)
def update_password(
    password_update: schemas.PasswordUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    crud.change_password(db, current_user, password_update)
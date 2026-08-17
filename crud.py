from sqlalchemy.orm import Session
from sqlalchemy.sql import func 
from fastapi import HTTPException, status
import schemas
import models
from routers.auth import bcrypt_context

def read_user(db:Session, user_id: int):
    user =  db.query(models.User).filter(models.User.id==user_id).first()
    if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user

def change_password(db: Session, user: models.User, password_update: schemas.PasswordUpdate):
    if not bcrypt_context.verify(password_update.current_password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Current password is incorrect")

    user.hashed_password = bcrypt_context.hash(password_update.new_password)
    db.commit()

def get_leaderboard(db: Session, skip: int = 0, limit: int = 50): 
    completed_counts = ( db.query( models.Quests.claimer_id.label("user_id"), 
                                  func.count(models.Quests.id).label("completed_quests"), ) 
                                  .filter(models.Quests.status == "Completed") 
                                  .group_by(models.Quests.claimer_id) .subquery() ) 
    query = ( db.query( models.User.id, models.User.username, models.User.reputation,
                        func.coalesce(completed_counts.c.completed_quests, 0)
                        .label("completed_quests"), ) 
                        .outerjoin(completed_counts, models.User.id == completed_counts.c.user_id) 
                        .order_by(models.User.reputation.desc(), 
                                  func.coalesce(completed_counts.c.completed_quests, 0)
                                  .desc()) ) 
    total = query.count() 
    rows = query.offset(skip).limit(limit).all() 
    return total, rows
#===============Quest
def create_quest(db: Session,quest: schemas.QuestCreate, poster_id: int) -> models.Quests:
    new_quest = models.Quests(title=quest.title,description=quest.description,
                              reward=quest.reward,deadline=quest.deadline,poster_id=poster_id)

    db.add(new_quest)
    db.commit()
    db.refresh(new_quest)
    return new_quest

def get_quest(db:Session,quest_id:int):
    quest = db.query(models.Quests).filter(models.Quests.id == quest_id).first()

    if not quest:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail="Quest Not Found")
    return quest

def get_quests(db: Session, skip: int = 0, limit: int = 20, status_filter: models.QuestStatus | None = None):
    query = db.query(models.Quests)
    if status_filter:
        query = query.filter(models.Quests.status == status_filter)
    items = query.offset(skip).limit(limit).all()
    total = query.count()
    return {"total":total,"items":items}

def update_quest(db: Session,quest_id: int, quest_update: schemas.QuestUpdate,user_id:int) -> models.Quests:
    quest = get_quest(db, quest_id)

    if quest.poster_id != user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,detail="Only poster can edit the Quest")

    update_data = quest_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(quest, field, value)

    db.commit()
    db.refresh(quest)
    return quest

def complete_quest(db: Session, quest_id: int, current_user_id: int) -> models.Quests:
    quest = get_quest(db, quest_id)

    if quest.poster_id != current_user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the poster can mark this quest complete")

    if quest.status != models.QuestStatus.in_progress:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Quest must be in progress to complete")

    if quest.claimer_id is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Quest has no claimer to complete for")

    quest.status = models.QuestStatus.completed
    db.commit()
    db.refresh(quest)
    return quest

def delete_quest(db: Session, quest_id: int, current_user_id: int):
    quest = get_quest(db, quest_id)

    if quest.poster_id != current_user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the poster can delete this quest")

    db.delete(quest)
    db.commit()


# ==================== CLAIMS ====================

def create_claim(db: Session, claim: schemas.ClaimCreate, user_id: int) -> models.Claims:
    quest = get_quest(db, claim.quest_id)

    if quest.poster_id == user_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You cannot claim your own quest")

    if quest.status != models.QuestStatus.open:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Quest is not open for claims")

    existing = db.query(models.Claims).filter(
        models.Claims.quest_id == claim.quest_id,
        models.Claims.user_id == user_id
    ).first()
    if existing:
        if existing.status == models.ClaimStatus.rejected:
            existing.status = models.ClaimStatus.applied
            db.commit()
            db.refresh(existing)
            return existing
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You already applied to this quest")

    new_claim = models.Claims(quest_id=claim.quest_id, user_id=user_id)
    db.add(new_claim)
    db.commit()
    db.refresh(new_claim)
    return new_claim


def get_claims_for_quest(db: Session, quest_id: int,user_id: int):
    quest = get_quest(db,quest_id)
    if quest.poster_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the poster can view claims for this quest")
    return db.query(models.Claims).filter(models.Claims.quest_id == quest_id).all()


def update_claim_status(db: Session, claim_id: int, claim_update: schemas.ClaimUpdate, current_user_id: int) -> models.Claims:
    claim = db.query(models.Claims).filter(models.Claims.id == claim_id).first()
    if not claim:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Claim not found")

    quest = get_quest(db, claim.quest_id)
    if quest.poster_id != current_user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only the poster can update claim status")

    claim.status = claim_update.status

    # if the poster accepts this claim, assign it and lock the quest
    if claim_update.status == models.ClaimStatus.accepted:
        quest.claimer_id = claim.user_id
        quest.status = models.QuestStatus.in_progress

        # auto-reject all other pending claims on this quest
        other_claims = db.query(models.Claims).filter(
            models.Claims.quest_id == quest.id,
            models.Claims.id != claim.id,
            models.Claims.status == models.ClaimStatus.applied
        ).all()
        for c in other_claims:
            c.status = models.ClaimStatus.rejected

    db.commit()
    db.refresh(claim)
    return claim

def my_claims(db: Session, current_user: int):
    return db.query(models.Claims).filter(models.Claims.user_id == current_user.id).all()

# ==================== REVIEWS ====================

def create_review(db: Session, review: schemas.ReviewCreate, reviewer_id: int) -> models.Reviews:
    quest = get_quest(db, review.quest_id)

    if quest.status != models.QuestStatus.completed:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Can only review completed quests")

    if reviewer_id not in (quest.poster_id, quest.claimer_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only quest participants can leave a review")

    if review.reviewee_id not in (quest.poster_id, quest.claimer_id) or review.reviewee_id == reviewer_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid reviewee for this quest")

    existing = db.query(models.Reviews).filter(
        models.Reviews.quest_id == review.quest_id,
        models.Reviews.reviewer_id == reviewer_id
    ).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You already reviewed this quest")

    new_review = models.Reviews(
        quest_id=review.quest_id,
        reviewer_id=reviewer_id,
        reviewee_id=review.reviewee_id,
        review=review.review,
        rating=review.rating,
    )
    db.add(new_review)
    db.commit()
    db.refresh(new_review)

    avg_rating = db.query(func.avg(models.Reviews.rating)).filter(
        models.Reviews.reviewee_id == review.reviewee_id
    ).scalar()

    reviewee = db.query(models.User).filter(models.User.id == review.reviewee_id).first()
    reviewee.reputation = round(avg_rating, 2)    
    db.commit()

    return new_review


def get_reviews_for_user(db: Session, user_id: int):
    return db.query(models.Reviews).filter(models.Reviews.reviewee_id == user_id).all()
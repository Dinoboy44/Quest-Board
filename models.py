from sqlalchemy import String,Integer,FLOAT , Column, ForeignKey,DateTime,Enum,UniqueConstraint
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime
import enum


#========================================
class QuestStatus(str,enum.Enum):
    open = "Open"
    in_progress = "In Progress"
    completed = "Completed"
    Cancelled = "Cancelled"
#============status options==============
class ClaimStatus(str,enum.Enum):
    applied = "Applied"
    rejected = "Rejected"
    accepted = "Accepted"
#========================================

class User(Base):
    __tablename__ = "users"
    id = Column(Integer,primary_key=True,index=True)
    username = Column(String, unique=True,nullable=False)
    hashed_password = Column(String,nullable=False)
    reputation = Column(FLOAT,default=0,nullable=False)

    posted_quests = relationship("Quests" ,foreign_keys="Quests.poster_id",back_populates="poster")
    claimed_quests = relationship("Quests" ,foreign_keys="Quests.claimer_id",back_populates="claimer")

    reviewed = relationship("Reviews",foreign_keys="Reviews.reviewer_id",back_populates="i_reviewed")
    got_review = relationship("Reviews",foreign_keys="Reviews.reviewee_id",back_populates="i_got_reviewed")

    claims = relationship("Claims",back_populates="user")

class Quests(Base):
    __tablename__ = "quests"
    id = Column(Integer,primary_key=True,index=True)
    title = Column(String,nullable=False)
    description = Column(String,nullable=False)
    reward = Column(Integer,nullable=False)
    status = Column(Enum(QuestStatus, values_callable=lambda e: [member.value for member in e]),default=QuestStatus.open,nullable=False)
    created_at = Column(DateTime,default=datetime.utcnow)
    deadline = Column(DateTime,nullable=False)
    poster_id = Column(Integer,ForeignKey("users.id"),nullable=False)
    claimer_id = Column(Integer,ForeignKey("users.id"))

    poster = relationship("User",foreign_keys=[poster_id],back_populates="posted_quests")
    claimer = relationship("User",foreign_keys=[claimer_id],back_populates="claimed_quests")

    review = relationship("Reviews", back_populates="review_to")

    claims = relationship("Claims", back_populates="quest")

class Reviews(Base):
    __tablename__ = "reviews"
    review_id = Column(Integer,primary_key=True,index=True)
    review = Column(String,nullable=False)
    quest_id = Column(Integer,ForeignKey("quests.id",ondelete="CASCADE"),nullable=False)
    reviewer_id = Column(Integer,ForeignKey("users.id",ondelete="CASCADE"),nullable=False)
    reviewee_id = Column(Integer,ForeignKey("users.id",ondelete="CASCADE"),nullable=False)
    rating = Column(Integer,default=0)

    i_reviewed = relationship("User",foreign_keys=[reviewer_id],back_populates="reviewed")
    i_got_reviewed = relationship("User",foreign_keys=[reviewee_id],back_populates="got_review")

    review_to = relationship("Quests",foreign_keys=[quest_id],back_populates="review")

class Claims(Base):
    __tablename__ = "claims"
    id = Column(Integer,primary_key=True,index=True)
    quest_id = Column(Integer,ForeignKey("quests.id",ondelete="CASCADE"),nullable=False)
    user_id = Column(Integer,ForeignKey("users.id",ondelete="CASCADE"),nullable=False)
    status = Column(Enum(ClaimStatus, values_callable=lambda e: [member.value for member in e]),default=ClaimStatus.applied,nullable=False)

    quest = relationship("Quests" ,back_populates="claims")
    user = relationship("User",back_populates="claims")

    __table_args__ = (UniqueConstraint("quest_id", "user_id", name="uq_claim_per_user_quest"),)
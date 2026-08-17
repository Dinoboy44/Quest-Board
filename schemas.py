from pydantic import BaseModel, ConfigDict,Field
from typing import Optional
from datetime import datetime
from models import QuestStatus, ClaimStatus

class UserBase(BaseModel):
    username: str

class UserCreate(BaseModel):
    username: str
    password: str

class UserOut(BaseModel):
    id: int
    username: str
    reputation: float
    model_config = ConfigDict(from_attributes=True)

class LeaderboardEntry(BaseModel): 
    id: int 
    username: str 
    reputation: float 
    completed_quests: int 
    model_config = ConfigDict(from_attributes=True)

class LeaderboardPage(BaseModel): 
    total: int 
    items: list[LeaderboardEntry]

class PasswordUpdate(BaseModel):
    current_password: str
    new_password: str

class QuestCreate(BaseModel):
    title: str
    description: str
    reward: int
    deadline: datetime

class QuestUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    reward: Optional[int] = Field(default=None, gt=0)
    deadline: Optional[datetime] = None
    status: Optional[QuestStatus] = None

class QuestOut(BaseModel):
    id: int
    title: str
    description: str
    reward: int
    status: QuestStatus
    created_at: datetime
    deadline: datetime
    poster_id: int
    claimer_id: Optional[int] = None
    model_config = ConfigDict(from_attributes=True)

class QuestPage(BaseModel):
    total : int
    items : list[QuestOut]

class ClaimCreate(BaseModel):
    quest_id: int

class ClaimUpdate(BaseModel):
    status: ClaimStatus

class ClaimOut(BaseModel):
    id: int
    quest_id: int
    user_id: int
    status: ClaimStatus
    model_config = ConfigDict(from_attributes=True)

class ReviewCreate(BaseModel):
    quest_id: int
    reviewee_id: int
    review: str
    rating: int = Field(ge=1, le=5)

class ReviewOut(BaseModel):
    review_id: int
    review: str
    quest_id: int
    reviewer_id: int
    reviewee_id: int
    rating: int
    model_config = ConfigDict(from_attributes=True)
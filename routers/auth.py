from fastapi import APIRouter,Depends,HTTPException,status,Request
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from datetime import datetime, timedelta
from jose import JWTError,jwt
from passlib.context import CryptContext
from pydantic import BaseModel
from typing import Annotated
from sqlalchemy.orm import Session
from database import SessionLocal
import models
import schemas
from config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, limiter

router = APIRouter(prefix='/auth',tags=['auth'])

bcrypt_context = CryptContext(schemes=['bcrypt'], deprecated ='auto')
oauth_bearer = OAuth2PasswordBearer(tokenUrl='auth/token')

class Token(BaseModel):
    access_token : str
    token_type : str

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

db_dependancy = Annotated[Session,Depends(get_db)]

@router.post('/createuser',status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
async def create_user(request :Request,db : db_dependancy, create_user_request: schemas.UserCreate):
    existing = db.query(models.User).filter(models.User.username == create_user_request.username).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,detail="Username already taken!")
    
    create_user_model = models.User(username = create_user_request.username,hashed_password = bcrypt_context.hash(create_user_request.password))
    db.add(create_user_model)
    db.commit()
    db.refresh(create_user_model)
    return create_user_model

@router.post('/token',response_model=Token)
@limiter.limit("5/minute")
async def login_for_access_token(request: Request,form_data: Annotated[OAuth2PasswordRequestForm,Depends()],db: db_dependancy):
    user = authenticate_user(form_data.username,form_data.password,db)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,detail="Athentication Failed!!")

    token = create_user_token(user.username,user.id,timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))

    return {'access_token': token,'token_type':'bearer'}
    
def authenticate_user(username: str, password: str,db):
    user = db.query(models.User).filter(models.User.username == username).first()
    if not user or not bcrypt_context.verify(password,user.hashed_password):
        return False
    return user

def create_user_token(username: str,userid:int,expiring:timedelta):
    encode = {'sub': username,'id':userid}
    expires_in = datetime.utcnow()+expiring
    encode.update({'exp':expires_in})

    return jwt.encode(encode,SECRET_KEY,algorithm=ALGORITHM)

async def get_current_user(token : Annotated[str, Depends(oauth_bearer)],db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(token,SECRET_KEY,algorithms=[ALGORITHM])
        username = payload.get('sub')
        user_id = payload.get('id')
        if username is None or user_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,detail="Athentication Failed!!")
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,detail="Athentication Failed!!")

    user = db.query(models.User).filter(models.User.id == int(user_id)).first()
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,detail="Athentication Failed!!")

    return user
    
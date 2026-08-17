from fastapi import FastAPI,Request
from fastapi.responses import JSONResponse
import logging
app = FastAPI()

from routers import quest, auth, claims, reviews, user
from fastapi.middleware.cors import CORSMiddleware

from config import limiter,FRONTEND_ORIGIN
from slowapi.errors import RateLimitExceeded
from slowapi import _rate_limit_exceeded_handler


app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(auth.router)
app.include_router(quest.router)
app.include_router(claims.router)
app.include_router(reviews.router)
app.include_router(user.router)


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("quest_board")

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error on {request.method} {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected error occurred. Please try again later."},
    )

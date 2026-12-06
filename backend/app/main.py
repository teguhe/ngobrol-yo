"""Ngobrol Yo FastAPI Application Entrypoint."""

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.routers import admin, auth, history, master, sessions

settings = get_settings()

app = FastAPI(
    title="Ngobrol Yo API",
    description="AI-Powered English Conversation & Dialect Practice Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(_: Request, exc: Exception) -> JSONResponse:
    """Catch-all exception handler to prevent leaking internal stack traces."""
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal server error"},
    )


@app.get("/health", tags=["health"])
def health_check() -> dict:
    return {"status": "ok", "service": "ngobrol-yo-backend"}


app.include_router(auth.router)
app.include_router(master.router)
app.include_router(sessions.router)
app.include_router(history.router)
app.include_router(admin.router)

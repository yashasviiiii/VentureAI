"""
VentureLens AI - FastAPI Application Entry Point
"""
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import init_db
from app.api.routes import analyze, health

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown lifecycle."""
    logger.info("🚀 VentureLens AI starting up...")
    await init_db()
    logger.info("✅ Database initialized")

    # Install Playwright browsers if needed (first run)
    try:
        from playwright.async_api import async_playwright
        async with async_playwright() as p:
            _ = await p.chromium.launch(headless=True)
        logger.info("✅ Playwright browser available")
    except Exception as e:
        logger.warning(f"⚠️ Playwright browser not available: {e}. Install with: playwright install chromium")

    yield

    logger.info("VentureLens AI shutting down...")


app = FastAPI(
    title="VentureLens AI",
    description="Multi-agent startup intelligence platform",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(health.router, prefix="/api", tags=["Health"])
app.include_router(analyze.router, prefix="/api", tags=["Analysis"])


@app.get("/")
async def root():
    return {"message": "VentureLens AI API", "docs": "/docs"}

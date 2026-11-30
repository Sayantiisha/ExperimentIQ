import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers.statistics import router as statistics_router
from app.routers.causal import router as causal_router
from app.routers.upload import router as upload_router


app = FastAPI(
    title="ExperimentIQ API",
    description=(
        "An Experimentation and Causal Inference Platform "
        "for statistical analysis, A/B testing, and causal estimation."
    ),
    version="1.0.0"
)

allowed_origins = [
    "https://experiment-iq-pi.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))


# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# REGISTER API ROUTERS
# ==========================================

app.include_router(statistics_router)
app.include_router(causal_router)
app.include_router(upload_router)


# ==========================================
# ROOT ENDPOINT
# ==========================================

@app.get("/")
def root():

    return {
        "message": "Welcome to ExperimentIQ API",
        "status": "running",
        "version": "1.0.0",
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health/")
def health_check():

    return {
        "status": "healthy",
        "project": "ExperimentIQ",
    }

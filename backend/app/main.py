
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers.statistics import router as statistics_router
from app.routers.causal import router as causal_router
from app.routers.upload import router as upload_router


app = FastAPI(
    title="ExperimentIQ API",
    description="Experimentation and Causal Inference Platform",
    version="1.0.0"
)

# Allow requests from the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(statistics_router)
app.include_router(causal_router)
app.include_router(upload_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to ExperimentIQ API",
        "status": "running"
    }


@app.get("/health/")
def health_check():
    return {
        "status": "healthy",
        "project": "ExperimentIQ"
    }

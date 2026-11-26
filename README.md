
# ExperimentIQ

### Experimentation and Causal Inference Platform

ExperimentIQ is an end-to-end data science platform designed to analyze A/B tests and estimate causal effects using statistical and machine learning techniques.

## Key Features

- A/B Testing and Statistical Analysis
- Sample Size and Statistical Power Calculator
- Bayesian A/B Testing
- Sequential Experiment Monitoring
- Propensity Score Matching
- Difference-in-Differences
- Synthetic Control
- Interactive Analytics Dashboard

## Technology Stack

**Backend:** Python, FastAPI

**Frontend:** React, Vite, JavaScript

**Data Science:** Pandas, NumPy, SciPy, Statsmodels, Scikit-learn

**Causal Inference:** DoWhy, EconML

**Bayesian Analysis:** PyMC, ArviZ

**Visualization:** Plotly

## Project Status

Phase 1: Environment and Project Setup

- [x] Project structure created
- [x] Python environment configured
- [x] FastAPI backend created
- [x] React frontend created
- [x] Frontend-backend connection established
- [ ] Statistical analysis modules
- [ ] Causal inference modules
- [ ] Dashboard development
- [ ] Testing and deployment

## Running the Project

### Backend

```bash
cd backend
python -m uvicorn app.main:app --reload
```

Backend URL: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173

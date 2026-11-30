
# ExperimentIQ

### Experimentation and Causal Inference Platform

ExperimentIQ is an end-to-end data science platform designed to analyze A/B tests and estimate causal effects using statistical and machine learning techniques.

##  Project Overview

**ExperimentIQ** is an end-to-end experimentation and causal inference platform designed to help businesses, researchers, and data analysts evaluate experiments and measure the impact of decisions using statistical and causal inference techniques.

The platform provides an integrated environment for designing A/B tests, calculating required sample sizes, analyzing experimental results, and estimating causal effects from observational data.

It combines classical statistical methods, Bayesian analysis, and causal inference techniques through an interactive web-based interface.

ExperimentIQ is designed as a decision-support platform that helps users interpret results, understand uncertainty, and make evidence-based decisions. It does not make autonomous business or scientific decisions.

## Key Features

- A/B Testing and Statistical Analysis
- Sample Size and Statistical Power Calculator
- Bayesian A/B Testing
- Sequential Experiment Monitoring
- Propensity Score Matching
- Difference-in-Differences
- Synthetic Control
- Interactive Analytics Dashboard

##  Technology Stack

| Category | Technologies |
|---|---|
| Programming | Python, JavaScript |
| Data Processing | Pandas, NumPy |
| Statistics | SciPy, Statsmodels |
| Machine Learning | Scikit-learn |
| Bayesian Analysis | PyMC, ArviZ |
| Causal Inference | DoWhy, EconML |
| Backend | FastAPI, Pydantic, Uvicorn |
| Frontend | React.js, Vite |
| Visualization | Plotly |
| Testing | Pytest, HTTPX |
| API Documentation | Swagger / OpenAPI |
| Deployment | Render, Vercel |
| Version Control | Git, GitHub |

 ## System Architecture

ExperimentIQ follows a frontend-backend architecture.

```text
             USER
               |
               v
       REACT FRONTEND
          (Vite)
               |
          REST API
               |
               v
        FASTAPI BACKEND
               |
       -----------------
       |       |       |
       v       v       v
   Statistical Causal  Data
    Analysis  Analysis Processing
       |       |       |
       -----------------
               |
               v
       RESULTS & METRICS
               |
               v
       PLOTLY VISUALIZATION
               |
               v
       INTERACTIVE DASHBOARD
```


### Backend

```bash
cd backend
python -m uvicorn app.main:app --reload
```

Backend URL: https://experimentiq-uc8n.onrender.com/

API documentation: https://experimentiq-uc8n.onrender.com//docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: https://experiment-iq-pi.vercel.app/
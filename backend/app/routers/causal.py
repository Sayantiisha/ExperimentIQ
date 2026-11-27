
import pandas as pd

from fastapi import APIRouter, HTTPException

from app.schemas.analysis import PSMRequest

from app.causal.propensity_score import (
    propensity_score_matching,
)

from app.causal.diagnostics import (
    generate_balance_report,
    plot_propensity_score_overlap,
)


router = APIRouter(
    prefix="/causal",
    tags=["Causal Inference"],
)


# ==========================================
# PROPENSITY SCORE MATCHING
# ==========================================

@router.post("/psm")
def run_propensity_score_matching(request: PSMRequest):

    try:
        df = pd.DataFrame(request.data)

        result = propensity_score_matching(
            data=df,
            treatment_col=request.treatment_col,
            outcome_col=request.outcome_col,
            covariate_cols=request.covariate_cols,
            caliper=request.caliper,
        )

        matched_treated = pd.DataFrame(
            result["matched_treated"]
        )

        matched_control = pd.DataFrame(
            result["matched_control"]
        )

        balance_report = generate_balance_report(
            original_data=df,
            matched_treated=matched_treated,
            matched_control=matched_control,
            covariate_cols=request.covariate_cols,
        )

        overlap_figure = plot_propensity_score_overlap(
            df,
            treatment_col=request.treatment_col,
        )

        return {
            "status": "success",
            "analysis": "Propensity Score Matching",
            "result": result,
            "balance_report": balance_report,
            "overlap_chart": overlap_figure.to_json(),
        }

    except (ValueError, KeyError, TypeError) as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"PSM analysis failed: {str(error)}",
        )

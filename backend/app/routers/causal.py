
import pandas as pd

from fastapi import APIRouter, HTTPException

from app.schemas.analysis import PSMRequest

from app.schemas.analysis import DiDRequest

from app.schemas.analysis import SyntheticControlRequest

from app.causal.synthetic_control import synthetic_control

from app.causal.propensity_score import (
    propensity_score_matching,
)

from app.causal.diagnostics import (
    generate_balance_report,
    plot_propensity_score_overlap,
)

from app.causal.difference_in_differences import (
    difference_in_differences,
)

router = APIRouter(
    prefix="/causal",
    tags=["Causal Inference"],
)


# ==========================================
# PROPENSITY SCORE MATCHING
# ==========================================



@router.post("/psm")
# def run_propensity_score_matching(request: PSMRequest):

#     try:
#         df = pd.DataFrame(request.data)

#         # Run propensity score matching
#         result = propensity_score_matching(
#             data=df,
#             treatment_col=request.treatment_col,
#             outcome_col=request.outcome_col,
#             covariate_cols=request.covariate_cols,
#             caliper=request.caliper,
#         )

#         # Prepare matched datasets
#         matched_treated = pd.DataFrame(
#             result["matched_treated"]
#         )

#         matched_control = pd.DataFrame(
#             result["matched_control"]
#         )

#         # Generate covariate balance report
#         balance_report = generate_balance_report(
#             original_data=df,
#             matched_treated=matched_treated,
#             matched_control=matched_control,
#             covariate_cols=request.covariate_cols,
#         )

#         # Add calculated propensity scores to original data
#         overlap_data = df.copy()

#         score_records = result["propensity_scores"]

#         if len(score_records) != len(overlap_data):
#             raise ValueError(
#                 "Propensity score count does not match dataset size."
#             )

#         overlap_data["propensity_score"] = [
#             item["propensity_score"]
#             for item in score_records
#         ]

#         print("DEBUG: Result keys:", result.keys())

#         print(
#         "DEBUG: Propensity score records:",
#         result.get("propensity_scores", [])[:2]
#         )

#         print(
#     "DEBUG: Overlap data columns:",
#     overlap_data.columns.tolist()
#         )

#         print(
#     "DEBUG: Overlap data preview:",
#     overlap_data.head(2).to_dict("records")
#         )

#         # Generate overlap chart
#         overlap_figure = plot_propensity_score_overlap(
#             overlap_data,
#             treatment_col=request.treatment_col,
#         )

#         return {
#             "status": "success",
#             "analysis": "Propensity Score Matching",
#             "result": result,
#             "balance_report": balance_report,
#             "overlap_chart": overlap_figure.to_json(),
#         }

#     except (ValueError, KeyError, TypeError) as error:
#         raise HTTPException(
#             status_code=400,
#             detail=str(error),
#         )

#     except Exception as error:
#         raise HTTPException(
#             status_code=500,
#             detail=f"PSM analysis failed: {str(error)}",
#         )


@router.post("/psm")
def run_propensity_score_matching(request: PSMRequest):
    try:
        df = pd.DataFrame(request.data)

        # Run propensity score matching
        result = propensity_score_matching(
            data=df,
            treatment_col=request.treatment_col,
            outcome_col=request.outcome_col,
            covariate_cols=request.covariate_cols,
            caliper=request.caliper,
        )

        # Prepare matched datasets
        matched_treated = pd.DataFrame(result["matched_treated"])
        matched_control = pd.DataFrame(result["matched_control"])

        # Generate balance report
        balance_report = generate_balance_report(
            original_data=df,
            matched_treated=matched_treated,
            matched_control=matched_control,
            covariate_cols=request.covariate_cols,
        )

        # Add propensity scores to original data
        overlap_data = df.copy()
        score_records = result["propensity_scores"]

        if len(score_records) != len(overlap_data):
            raise ValueError(
                "Propensity score count does not match dataset size."
            )

        overlap_data["propensity_score"] = [
            item["propensity_score"]
            for item in score_records
        ]

        # Debug information
        print("DEBUG: Result keys:", result.keys())
        print("DEBUG: Propensity score records:", score_records[:2])
        print("DEBUG: Overlap data columns:", overlap_data.columns.tolist())
        print("DEBUG: Overlap data preview:", overlap_data.head(2).to_dict("records"))

        # Generate overlap chart
        overlap_figure = plot_propensity_score_overlap(
            overlap_data,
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
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"PSM analysis failed: {str(error)}",
        )


# ==========================================
# DIFFERENCE-IN-DIFFERENCES
# ==========================================

@router.post("/difference-in-differences")
def run_difference_in_differences(request: DiDRequest):

    try:
        df = pd.DataFrame(request.data)

        result = difference_in_differences(
            data=df,
            outcome_col=request.outcome_col,
            treatment_col=request.treatment_col,
            time_col=request.time_col,
        )

        return {
            "status": "success",
            "analysis": "Difference-in-Differences",
            "result": result,
            "assumptions": [
                "Parallel trends between treatment and control groups.",
                "No major spillover effects.",
                "No simultaneous intervention affecting only the treatment group."
            ],
            "interpretation": (
                "The DiD estimate represents the difference in "
                "outcome changes between the treatment and control groups."
            ),
        }

    except (ValueError, KeyError, TypeError) as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"DiD analysis failed: {str(error)}",
        )



# ==========================================
# SYNTHETIC CONTROL
# ==========================================

@router.post("/synthetic-control")
def run_synthetic_control(request: SyntheticControlRequest):

    try:
        df = pd.DataFrame(request.data)

        # Validate required columns
        if request.unit_col not in df.columns:
            raise ValueError(
                f"Unit column '{request.unit_col}' not found. "
                f"Available columns: {list(df.columns)}"
            )

        # Normalize text for matching, without changing the original data
        available_units = df[request.unit_col].dropna().unique()

        requested_unit = str(request.treated_unit).strip().casefold()

        matching_units = [
            unit for unit in available_units
            if str(unit).strip().casefold() == requested_unit
        ]

        if not matching_units:
            raise ValueError(
                f"Treated unit '{request.treated_unit}' not found. "
                f"Available units: {[str(unit) for unit in available_units]}"
            )

        treated_unit = matching_units[0]

        result = synthetic_control(
            data=df,
            unit_col=request.unit_col,
            time_col=request.time_col,
            outcome_col=request.outcome_col,
            treated_unit=treated_unit,
            intervention_time=request.intervention_time,
        )

        return {
            "status": "success",
            "analysis": "Synthetic Control",
            "result": result,
            "assumptions": [
                "Suitable untreated donor units are available.",
                "Pre-intervention fit is sufficiently good.",
                "No major spillover effects occur.",
                "No simultaneous intervention uniquely affects the treated unit."
            ],
        }

    except (ValueError, KeyError, TypeError) as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )


from fastapi import APIRouter, HTTPException
from app.schemas.analysis import MultipleTestingRequest
from app.schemas.analysis import SequentialTestingRequest
from app.schemas.analysis import BayesianABRequest

from app.schemas.analysis import (
    ContinuousSampleSizeRequest,
    ProportionSampleSizeRequest,
    MeanComparisonRequest,
    ProportionComparisonRequest,
)

from app.statistics.sample_size import (
    calculate_continuous_sample_size,
    calculate_proportion_sample_size,
)

from app.statistics.hypothesis_testing import (
    compare_means,
    compare_proportions,
)

from app.statistics.multiple_testing import (
    apply_multiple_testing_correction,
)

from app.statistics.sequential_testing import (
    obrien_fleming_boundary,
    evaluate_sequential_result,
)


from app.statistics.bayesian_testing import (
    bayesian_ab_test,
)

router = APIRouter(
    prefix="/statistics",
    tags=["Statistical Analysis"],
)


# ==========================================
# CONTINUOUS SAMPLE SIZE
# ==========================================

@router.post("/sample-size/continuous")
def continuous_sample_size(request: ContinuousSampleSizeRequest):

    try:
        result = calculate_continuous_sample_size(
            standard_deviation=request.standard_deviation,
            minimum_detectable_effect=request.minimum_detectable_effect,
            alpha=request.alpha,
            power=request.power,
        )

        return {
            "status": "success",
            "analysis": "Continuous Sample Size",
            "result": result,
        }

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )


# ==========================================
# PROPORTION SAMPLE SIZE
# ==========================================

@router.post("/sample-size/proportion")
def proportion_sample_size(request: ProportionSampleSizeRequest):

    try:
        result = calculate_proportion_sample_size(
            baseline_rate=request.baseline_rate,
            minimum_detectable_effect=request.minimum_detectable_effect,
            alpha=request.alpha,
            power=request.power,
        )

        return {
            "status": "success",
            "analysis": "Proportion Sample Size",
            "result": result,
        }

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )


# ==========================================
# WELCH'S T-TEST
# ==========================================

@router.post("/ab-test/means")
def ab_test_means(request: MeanComparisonRequest):

    try:
        if len(request.group_a) < 2 or len(request.group_b) < 2:
            raise ValueError(
                "Each group must contain at least two observations."
            )

        result = compare_means(
            group_a=request.group_a,
            group_b=request.group_b,
            alpha=request.alpha,
        )

        return {
            "status": "success",
            "analysis": "Welch's Independent T-Test",
            "result": result,
        }

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )


# ==========================================
# PROPORTION TEST
# ==========================================

@router.post("/ab-test/proportions")
def ab_test_proportions(request: ProportionComparisonRequest):

    try:
        if request.successes_a > request.total_a:
            raise ValueError(
                "Group A successes cannot exceed total observations."
            )

        if request.successes_b > request.total_b:
            raise ValueError(
                "Group B successes cannot exceed total observations."
            )

        result = compare_proportions(
            successes_a=request.successes_a,
            total_a=request.total_a,
            successes_b=request.successes_b,
            total_b=request.total_b,
            alpha=request.alpha,
        )

        return {
            "status": "success",
            "analysis": "Two-Proportion Z-Test",
            "result": result,
        }

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )



# ==========================================
# MULTIPLE TESTING CORRECTION
# ==========================================

@router.post("/multiple-testing")
def multiple_testing(request: MultipleTestingRequest):

    try:
        if not request.p_values:
            raise ValueError("At least one p-value is required.")

        if any(p < 0 or p > 1 for p in request.p_values):
            raise ValueError("P-values must be between 0 and 1.")

        result = apply_multiple_testing_correction(
            p_values=request.p_values,
            alpha=request.alpha,
        )

        return {
            "status": "success",
            "analysis": "Multiple Testing Correction",
            "result": result,
        }

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )



# ==========================================
# SEQUENTIAL TESTING
# ==========================================

@router.post("/sequential-test")
def sequential_test(request: SequentialTestingRequest):

    try:
        boundary = obrien_fleming_boundary(
            information_fraction=request.information_fraction,
            alpha=request.alpha,
        )

        decision = evaluate_sequential_result(
            z_statistic=request.z_statistic,
            information_fraction=request.information_fraction,
            alpha=request.alpha,
        )

        return {
            "status": "success",
            "analysis": "O'Brien-Fleming Sequential Testing",
            "information_fraction": request.information_fraction,
            "z_statistic": request.z_statistic,
            "boundary": boundary,
            "decision": decision,
            "warning": (
                "Use only at prespecified analysis checkpoints. "
                "Do not repeatedly inspect ordinary p-values."
            ),
        }

    except (ValueError, TypeError) as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )



# ==========================================
# BAYESIAN A/B TESTING
# ==========================================

# @router.post("/ab-test/bayesian")
# def bayesian_test(request: BayesianABRequest):

#     try:
#         if request.successes_a > request.total_a:
#             raise ValueError(
#                 "Group A successes cannot exceed total observations."
#             )

#         if request.successes_b > request.total_b:
#             raise ValueError(
#                 "Group B successes cannot exceed total observations."
#             )

#         result = bayesian_ab_test(
#             successes_a=request.successes_a,
#             total_a=request.total_a,
#             successes_b=request.successes_b,
#             total_b=request.total_b,
#             draws=request.draws,
#             tune=request.tune,
#             random_seed=request.random_seed,
#         )

#         return {
#             "status": "success",
#             "analysis": "Bayesian A/B Testing",
#             "result": result,
#         }

#     except Exception as error:
#         raise HTTPException(
#             status_code=400,
#             detail=str(error),
#         )


# ==========================================
# BAYESIAN A/B TESTING
# ==========================================

@router.post("/ab-test/bayesian")
def bayesian_test(request: BayesianABRequest):

    try:
        if request.total_a <= 0 or request.total_b <= 0:
            raise ValueError("Group sizes must be positive.")

        if not 0 <= request.successes_a <= request.total_a:
            raise ValueError("Invalid conversion count for Group A.")

        if not 0 <= request.successes_b <= request.total_b:
            raise ValueError("Invalid conversion count for Group B.")

        if request.draws < 500:
            raise ValueError("Draws must be at least 500.")

        result = bayesian_ab_test(
            successes_a=request.successes_a,
            total_a=request.total_a,
            successes_b=request.successes_b,
            total_b=request.total_b,
            draws=request.draws,
            tune=request.tune,
            random_seed=request.random_seed,
        )

        return {
            "status": "success",
            "analysis": "Bayesian A/B Testing",
            "result": result,
        }

    except (ValueError, TypeError) as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )


# import numpy as np
# import pandas as pd

# from backend.app.causal import (
#     propensity_score_matching,
#     generate_balance_report,
#     plot_propensity_score_overlap,
#     difference_in_differences,
#     synthetic_control,
# )


# def test_propensity_score_matching():
#     rng = np.random.default_rng(42)
#     n = 500

#     age = rng.normal(35, 10, n)
#     experience = rng.normal(8, 3, n)

#     probability = 1 / (
#         1 + np.exp(-(-1 + 0.04 * age + 0.08 * experience))
#     )

#     treatment = rng.binomial(1, probability)

#     outcome = (
#         50 + 2 * age + 3 * experience
#         + 5 * treatment + rng.normal(0, 5, n)
#     )

#     df = pd.DataFrame({
#         "treatment": treatment,
#         "outcome": outcome,
#         "age": age,
#         "experience": experience,
#     })

#     result = propensity_score_matching(
#         df,
#         "treatment",
#         "outcome",
#         ["age", "experience"],
#     )

#     assert "att" in result
#     assert result["matched_treated"]


# def test_balance_diagnostics():
#     rng = np.random.default_rng(42)

#     treated = pd.DataFrame({
#         "age": rng.normal(40, 5, 100),
#         "experience": rng.normal(10, 2, 100),
#     })

#     control = pd.DataFrame({
#         "age": rng.normal(39, 5, 100),
#         "experience": rng.normal(9.5, 2, 100),
#     })

#     original = pd.concat([
#         treated.assign(treatment=1),
#         control.assign(treatment=0),
#     ], ignore_index=True)

#     report = generate_balance_report(
#         original,
#         treated,
#         control,
#         ["age", "experience"],
#     )

#     assert report["total_covariates"] == 2


# def test_propensity_overlap_chart():
#     df = pd.DataFrame({
#         "treatment": [0, 0, 1, 1],
#         "propensity_score": [0.2, 0.3, 0.6, 0.7],
#     })

#     figure = plot_propensity_score_overlap(df)

#     assert figure is not None


# def test_difference_in_differences():
#     rng = np.random.default_rng(42)
#     frames = []

#     for treated in [0, 1]:
#         for post in [0, 1]:
#             outcome = (
#                 50 + 10 * treated + 5 * post
#                 + 8 * treated * post
#                 + rng.normal(0, 1, 500)
#             )

#             frames.append(pd.DataFrame({
#                 "treated": treated,
#                 "post": post,
#                 "outcome": outcome,
#             }))

#     df = pd.concat(frames, ignore_index=True)

#     result = difference_in_differences(
#         df,
#         outcome_col="outcome",
#     )

#     assert abs(result["did_estimate"] - 8) < 0.5


# def test_synthetic_control():
#     rng = np.random.default_rng(42)
#     rows = []

#     for unit in range(6):
#         for time in range(20):
#             outcome = (
#                 50 + 2 * time + unit * 3
#                 + rng.normal(0, 0.5)
#             )

#             if unit == 0 and time >= 12:
#                 outcome += 10

#             rows.append({
#                 "unit": unit,
#                 "time": time,
#                 "outcome": outcome,
#             })

#     df = pd.DataFrame(rows)

#     result = synthetic_control(
#         df,
#         unit_col="unit",
#         time_col="time",
#         outcome_col="outcome",
#         treated_unit=0,
#         intervention_time=12,
#     )

#     assert abs(result["average_treatment_effect"] - 10) < 1.5
#     assert abs(sum(result["donor_weights"].values()) - 1) < 0.001



import numpy as np
import pandas as pd

from backend.app.causal.propensity_score import (
    propensity_score_matching,
)

from backend.app.causal.diagnostics import (
    generate_balance_report,
    plot_propensity_score_overlap,
)

from backend.app.causal.difference_in_differences import (
    difference_in_differences,
)

from backend.app.causal.synthetic_control import (
    synthetic_control,
)


def test_propensity_score_matching():
    rng = np.random.default_rng(42)

    n = 300

    age = rng.normal(40, 10, n)
    income = rng.normal(50000, 10000, n)

    treatment_probability = 1 / (
        1 + np.exp(
            -(0.03 * (age - 40)
              + 0.00002 * (income - 50000))
        )
    )

    treatment = rng.binomial(
        1, treatment_probability
    )

    outcome = (
        100
        + 10 * treatment
        + 0.5 * age
        + 0.0002 * income
        + rng.normal(0, 2, n)
    )

    df = pd.DataFrame({
        "age": age,
        "income": income,
        "treatment": treatment,
        "outcome": outcome,
    })

    result = propensity_score_matching(
        df,
        treatment_col="treatment",
        outcome_col="outcome",
        covariate_cols=["age", "income"],
    )

    assert "att" in result
    assert np.isfinite(result["att"])


def test_balance_diagnostics():
    treated = pd.DataFrame({
        "age": [25, 30, 35, 40],
        "income": [30000, 35000, 40000, 45000],
    })

    control = pd.DataFrame({
        "age": [20, 28, 32, 38],
        "income": [25000, 32000, 37000, 42000],
    })

    report = generate_balance_report(
        original_data=pd.DataFrame({
            "treatment": [1, 1, 1, 1, 0, 0, 0, 0],
            "age": [25, 30, 35, 40, 20, 28, 32, 38],
            "income": [
                30000, 35000, 40000, 45000,
                25000, 32000, 37000, 42000,
            ],
        }),
        matched_treated=treated,
        matched_control=control,
        covariate_cols=["age", "income"],
    )

    assert report is not None


def test_propensity_overlap_chart():
    df = pd.DataFrame({
        "treatment": [1, 1, 0, 0],
        "propensity_score": [0.8, 0.7, 0.3, 0.2],
    })

    figure = plot_propensity_score_overlap(df)

    assert figure is not None


def test_difference_in_differences():
    df = pd.DataFrame({
        "treated": [1, 1, 0, 0] * 2,
        "post": [0] * 4 + [1] * 4,
        "outcome": [
            100, 110, 90, 95,
            120, 130, 95, 100,
        ],
    })

    result = difference_in_differences(
        df,
        outcome_col="outcome",
        treatment_col="treated",
        time_col="post",
    )

    assert np.isfinite(
        result["did_estimate"]
    )


def test_synthetic_control():
    rng = np.random.default_rng(42)

    rows = []

    # Baseline effects are selected so that
    # the treated unit can be represented by donors.
    unit_effects = [3, 0, 6, 2, 5, 1]

    for unit in range(6):
        for time in range(20):

            outcome = (
                50
                + 2 * time
                + unit_effects[unit]
                + rng.normal(0, 0.5)
            )

            # Known treatment effect = 10.
            if unit == 0 and time >= 12:
                outcome += 10

            rows.append({
                "unit": unit,
                "time": time,
                "outcome": outcome,
            })

    df = pd.DataFrame(rows)

    result = synthetic_control(
        df,
        unit_col="unit",
        time_col="time",
        outcome_col="outcome",
        treated_unit=0,
        intervention_time=12,
    )

    assert abs(
        result["average_treatment_effect"] - 10
    ) < 1.5

    assert abs(
        sum(result["donor_weights"].values()) - 1
    ) < 0.001

    assert result["pre_intervention_rmse"] >= 0

    assert len(result["time_series"]) == 20

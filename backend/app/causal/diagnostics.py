
import numpy as np
import pandas as pd
import plotly.graph_objects as go


def calculate_smd(treated, control):
    """
    Calculate standardized mean difference.

    Uses the pooled standard deviation.
    """

    treated = np.asarray(treated, dtype=float)
    control = np.asarray(control, dtype=float)

    if len(treated) < 2 or len(control) < 2:
        raise ValueError("Both groups need at least 2 observations.")

    if not np.isfinite(treated).all() or not np.isfinite(control).all():
        raise ValueError("Inputs must contain finite values.")

    pooled_variance = (
        np.var(treated, ddof=1)
        + np.var(control, ddof=1)
    ) / 2

    difference = np.mean(treated) - np.mean(control)

    if pooled_variance == 0:
        return 0.0 if difference == 0 else float("inf")

    return float(difference / np.sqrt(pooled_variance))


def generate_balance_report(
    original_data: pd.DataFrame,
    matched_treated: pd.DataFrame,
    matched_control: pd.DataFrame,
    covariate_cols: list,
):
    """
    Compare covariate balance before and after matching.
    """

    if not covariate_cols:
        raise ValueError("At least one covariate is required.")

    if not isinstance(original_data, pd.DataFrame):
        raise ValueError("Original data must be a DataFrame.")

    for col in covariate_cols:
        if col not in original_data.columns:
            raise ValueError(f"Missing column: {col}")

        if col not in matched_treated.columns:
            raise ValueError(f"Missing matched treated column: {col}")

        if col not in matched_control.columns:
            raise ValueError(f"Missing matched control column: {col}")

    treatment_col = "treatment"

    if treatment_col not in original_data.columns:
        raise ValueError("Original data must contain 'treatment'.")

    if not original_data[treatment_col].isin([0, 1]).all():
        raise ValueError("Treatment must contain only 0 and 1.")

    treated = original_data[
        original_data[treatment_col] == 1
    ]

    control = original_data[
        original_data[treatment_col] == 0
    ]

    report = []

    for col in covariate_cols:

        before = calculate_smd(
            treated[col],
            control[col],
        )

        after = calculate_smd(
            matched_treated[col],
            matched_control[col],
        )

        report.append({
            "covariate": col,
            "smd_before": round(before, 4),
            "smd_after": round(after, 4),
            "balanced": abs(after) < 0.1,
        })

    return {
        "balance_threshold": 0.1,
        "covariates": report,
        "balanced_count": sum(
            item["balanced"] for item in report
        ),
        "total_covariates": len(report),
    }


def plot_propensity_score_overlap(
    data: pd.DataFrame,
    treatment_col: str = "treatment",
    propensity_col: str = "propensity_score",
):
    """
    Plot propensity score distributions for
    treatment and control groups.
    """

    required = [treatment_col, propensity_col]

    for col in required:
        if col not in data.columns:
            raise ValueError(f"Missing column: {col}")

    if not data[treatment_col].isin([0, 1]).all():
        raise ValueError("Treatment must contain only 0 and 1.")

    scores = data[propensity_col].to_numpy(dtype=float)

    if not np.isfinite(scores).all():
        raise ValueError("Propensity scores must be finite.")

    if np.any((scores < 0) | (scores > 1)):
        raise ValueError("Propensity scores must be between 0 and 1.")

    treated_scores = data.loc[
        data[treatment_col] == 1,
        propensity_col,
    ]

    control_scores = data.loc[
        data[treatment_col] == 0,
        propensity_col,
    ]

    fig = go.Figure()

    fig.add_trace(
        go.Histogram(
            x=treated_scores,
            name="Treatment Group",
            opacity=0.65,
            histnorm="probability density",
        )
    )

    fig.add_trace(
        go.Histogram(
            x=control_scores,
            name="Control Group",
            opacity=0.65,
            histnorm="probability density",
        )
    )

    fig.update_layout(
        title="Propensity Score Distribution",
        xaxis_title="Propensity Score",
        yaxis_title="Density",
        barmode="overlay",
        template="plotly_white",
    )

    return fig

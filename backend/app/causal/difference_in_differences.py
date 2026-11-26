
import numpy as np
import pandas as pd
import statsmodels.api as sm


def difference_in_differences(
    data: pd.DataFrame,
    outcome_col: str,
    treatment_col: str = "treated",
    time_col: str = "post",
):
    """
    Estimate Difference-in-Differences using OLS.

    treatment_col:
        1 = treatment group
        0 = control group

    time_col:
        1 = post-intervention period
        0 = pre-intervention period

    The interaction coefficient estimates the DiD effect.

    Uses HC3 heteroskedasticity-robust standard errors.
    """

    required = [outcome_col, treatment_col, time_col]

    if not isinstance(data, pd.DataFrame):
        raise ValueError("Input must be a pandas DataFrame.")

    missing = [col for col in required if col not in data.columns]

    if missing:
        raise ValueError(f"Missing columns: {missing}")

    df = data[required].copy()

    for col in required:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    if df.isnull().any().any():
        raise ValueError("Missing or non-numeric values found.")

    if not np.isfinite(df.to_numpy(dtype=float)).all():
        raise ValueError("Data must contain finite values.")

    if not df[treatment_col].isin([0, 1]).all():
        raise ValueError("Treatment column must contain only 0 and 1.")

    if not df[time_col].isin([0, 1]).all():
        raise ValueError("Time column must contain only 0 and 1.")

    # Verify that all four group-period combinations exist
    cell_counts = df.groupby(
        [treatment_col, time_col]
    ).size()

    expected_cells = [(0, 0), (0, 1), (1, 0), (1, 1)]

    for cell in expected_cells:
        if cell not in cell_counts.index:
            raise ValueError(
                f"Missing group-period combination: {cell}"
            )

    # Calculate average outcomes in each cell
    means = df.groupby(
        [treatment_col, time_col]
    )[outcome_col].mean()

    control_before = float(means.loc[(0, 0)])
    control_after = float(means.loc[(0, 1)])

    treated_before = float(means.loc[(1, 0)])
    treated_after = float(means.loc[(1, 1)])

    # Calculate manual DiD estimate
    control_change = control_after - control_before
    treated_change = treated_after - treated_before

    did_estimate = treated_change - control_change

    # Regression-based DiD
    df["interaction"] = (
        df[treatment_col] * df[time_col]
    )

    X = df[
        [treatment_col, time_col, "interaction"]
    ]

    X = sm.add_constant(X)

    model = sm.OLS(
        df[outcome_col],
        X,
    ).fit(cov_type="HC3")

    interaction_result = model.params["interaction"]

    standard_error = model.bse["interaction"]
    p_value = model.pvalues["interaction"]

    confidence_interval = model.conf_int().loc["interaction"]

    return {
        "method": "Difference-in-Differences",
        "control_before": round(control_before, 4),
        "control_after": round(control_after, 4),
        "treated_before": round(treated_before, 4),
        "treated_after": round(treated_after, 4),
        "control_change": round(control_change, 4),
        "treated_change": round(treated_change, 4),
        "did_estimate": round(float(did_estimate), 4),
        "regression_did_estimate": round(
            float(interaction_result), 4
        ),
        "standard_error_hc3": round(
            float(standard_error), 4
        ),
        "p_value": round(float(p_value), 6),
        "confidence_interval_95": [
            round(float(confidence_interval.iloc[0]), 4),
            round(float(confidence_interval.iloc[1]), 4),
        ],
        "statistically_significant": bool(p_value < 0.05),
        "n_observations": len(df),
        "standard_error_method": "HC3",
    }

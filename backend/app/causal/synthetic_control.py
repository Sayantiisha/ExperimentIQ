
import numpy as np
import pandas as pd

from scipy.optimize import minimize


def synthetic_control(
    data: pd.DataFrame,
    unit_col: str,
    time_col: str,
    outcome_col: str,
    treated_unit,
    intervention_time,
):
    """
    Estimate a synthetic control using non-negative donor weights
    that sum to one.

    Donor weights are fitted using pre-intervention outcomes.
    """

    required = [
        unit_col,
        time_col,
        outcome_col,
    ]

    if not isinstance(data, pd.DataFrame):
        raise ValueError("Input must be a pandas DataFrame.")

    if len(set(required)) != len(required):
        raise ValueError("Column names must be different.")

    missing = [col for col in required if col not in data.columns]

    if missing:
        raise ValueError(f"Missing columns: {missing}")

    df = data[required].copy()

    if df.isnull().any().any():
        raise ValueError("Missing values found in input data.")

    df[outcome_col] = pd.to_numeric(
        df[outcome_col], errors="coerce"
    )

    df[time_col] = pd.to_numeric(
        df[time_col], errors="coerce"
    )

    if not np.isfinite(
        df[[time_col, outcome_col]].to_numpy(dtype=float)
    ).all():
        raise ValueError("Time and outcome must be finite.")

    if treated_unit not in df[unit_col].unique():
        raise ValueError("Treated unit was not found.")

    if not df[time_col].lt(intervention_time).any():
        raise ValueError("No pre-intervention periods found.")

    if not df[time_col].ge(intervention_time).any():
        raise ValueError("No post-intervention periods found.")

    if df.duplicated([unit_col, time_col]).any():
        raise ValueError(
            "Each unit must have exactly one observation per time period."
        )

    pivot = df.pivot(
        index=time_col,
        columns=unit_col,
        values=outcome_col,
    ).sort_index()

    treated = pivot[treated_unit]

    donor_units = [
        unit for unit in pivot.columns
        if unit != treated_unit
    ]

    if len(donor_units) < 2:
        raise ValueError(
            "At least two untreated donor units are required."
        )

    # Use common complete periods to avoid missing donor outcomes
    pre_periods = pivot.index < intervention_time

    pre_data = pivot.loc[pre_periods]

    if pre_data.isnull().any().any():
        raise ValueError(
            "Missing pre-intervention outcomes. "
            "Provide a balanced donor panel."
        )

    if treated.loc[pre_periods].nunique() < 2:
        raise ValueError(
            "Treated unit needs variation in pre-intervention outcomes."
        )

    Y_treated_pre = treated.loc[pre_periods].to_numpy()

    Y_donors_pre = pivot.loc[
        pre_periods, donor_units
    ].to_numpy()

    n_donors = len(donor_units)

    # Find weights that minimize pre-treatment squared error
    def objective(weights):
        synthetic = Y_donors_pre @ weights

        return np.mean(
            (Y_treated_pre - synthetic) ** 2
        )

    constraints = [
        {
            "type": "eq",
            "fun": lambda weights: np.sum(weights) - 1,
        }
    ]

    bounds = [(0, 1)] * n_donors

    initial_weights = np.ones(n_donors) / n_donors

    result = minimize(
        objective,
        initial_weights,
        method="SLSQP",
        bounds=bounds,
        constraints=constraints,
    )

    if not result.success:
        raise RuntimeError(
            f"Weight optimization failed: {result.message}"
        )

    weights = result.x

    # Calculate actual and synthetic outcomes
    synthetic_outcomes = pivot[donor_units].to_numpy() @ weights

    actual_outcomes = treated.to_numpy()

    output = pd.DataFrame({
        "time": pivot.index.to_numpy(),
        "actual_outcome": actual_outcomes,
        "synthetic_outcome": synthetic_outcomes,
    })

    output["treatment_effect"] = (
        output["actual_outcome"]
        - output["synthetic_outcome"]
    )

    output["period"] = np.where(
        output["time"] < intervention_time,
        "Pre-intervention",
        "Post-intervention",
    )

    pre_output = output[
        output["time"] < intervention_time
    ]

    post_output = output[
        output["time"] >= intervention_time
    ]

    pre_rmse = np.sqrt(
        np.mean(
            (
                pre_output["actual_outcome"]
                - pre_output["synthetic_outcome"]
            ) ** 2
        )
    )

    average_effect = post_output[
        "treatment_effect"
    ].mean()

    weights_output = {
        str(unit): round(float(weight), 6)
        for unit, weight in zip(donor_units, weights)
    }

    return {
        "method": "Synthetic Control",
        "treated_unit": str(treated_unit),
        "intervention_time": intervention_time,
        "donor_weights": weights_output,
        "pre_intervention_rmse": round(
            float(pre_rmse), 4
        ),
        "average_treatment_effect": round(
            float(average_effect), 4
        ),
        "time_series": output.to_dict(orient="records"),
        "interpretation": (
            "Average post-intervention gap between "
            "the treated unit and synthetic control."
        ),
    }

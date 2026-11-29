
import numpy as np
import pandas as pd

from scipy.special import logit

from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.neighbors import NearestNeighbors


def standardized_mean_difference(
    treated,
    control,
):
    """Calculate standardized mean difference between groups."""

    treated = np.asarray(treated, dtype=float)
    control = np.asarray(control, dtype=float)

    pooled_variance = (
        np.var(treated, ddof=1) + np.var(control, ddof=1)
    ) / 2

    if pooled_variance == 0:
        difference = np.mean(treated) - np.mean(control)
        return 0.0 if difference == 0 else float("inf")

    return float(
        (np.mean(treated) - np.mean(control))
        / np.sqrt(pooled_variance)
    )


def propensity_score_matching(
    data: pd.DataFrame,
    treatment_col: str,
    outcome_col: str,
    covariate_cols: list,
    caliper: float = 0.2,
):
    """
    One-to-one nearest-neighbor propensity score matching.

    Matching is performed with replacement using the logit
    of propensity scores and a standardized caliper.

    Estimates ATT for the successfully matched treated units.
    """

    if not isinstance(data, pd.DataFrame):
        raise ValueError("Input must be a pandas DataFrame.")

    if not covariate_cols:
        raise ValueError("At least one covariate is required.")

    if caliper <= 0:
        raise ValueError("Caliper must be positive.")

    required_cols = [
        treatment_col,
        outcome_col,
        *covariate_cols,
    ]

    if len(set(required_cols)) != len(required_cols):
        raise ValueError("Column names must be unique.")

    missing = [
        col for col in required_cols
        if col not in data.columns
    ]

    if missing:
        raise ValueError(f"Missing columns: {missing}")

    df = data[required_cols].copy()

    # Validate numeric data and missing values
    for col in required_cols:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    if df.isnull().any().any():
        raise ValueError(
            "Missing or non-numeric values found. "
            "Clean the data before matching."
        )

    if not np.isfinite(df.to_numpy(dtype=float)).all():
        raise ValueError("Data must contain finite values only.")

    treatment = df[treatment_col].to_numpy()

    if not np.isin(treatment, [0, 1]).all():
        raise ValueError("Treatment must contain only 0 and 1.")

    df[treatment_col] = treatment.astype(int)

    treated = df[df[treatment_col] == 1].copy()
    control = df[df[treatment_col] == 0].copy()

    if len(treated) < 2 or len(control) < 2:
        raise ValueError(
            "At least two treated and two control observations are required."
        )

    # Prepare covariates
    X = df[covariate_cols]

    if (X.nunique() <= 1).any():
        raise ValueError(
            "Remove constant covariates before matching."
        )

    # Estimate propensity scores
    model = make_pipeline(
        StandardScaler(),
        LogisticRegression(max_iter=2000),
    )

    model.fit(X, df[treatment_col])

    df["propensity_score"] = model.predict_proba(X)[:, 1]

    treated = df[df[treatment_col] == 1].copy()
    control = df[df[treatment_col] == 0].copy()

    # Calculate logit propensity scores
    epsilon = 1e-6

    treated_logit = logit(
        np.clip(treated["propensity_score"], epsilon, 1 - epsilon)
    )

    control_logit = logit(
        np.clip(control["propensity_score"], epsilon, 1 - epsilon)
    )

    # Standardize the caliper using the pooled logit-score SD
    pooled_logit = np.concatenate([
        treated_logit.to_numpy(),
        control_logit.to_numpy(),
    ])

    logit_sd = np.std(pooled_logit, ddof=1)

    if logit_sd == 0 or not np.isfinite(logit_sd):
        raise ValueError(
            "Propensity scores have no usable variation."
        )

    caliper_width = caliper * logit_sd

    # Find nearest control for each treated observation
    matcher = NearestNeighbors(n_neighbors=1)

    matcher.fit(control_logit.to_numpy().reshape(-1, 1))

    distances, indices = matcher.kneighbors(
        treated_logit.to_numpy().reshape(-1, 1)
    )

    # Apply caliper
    matched_positions = np.where(
        distances.flatten() <= caliper_width
    )[0]

    if len(matched_positions) == 0:
        raise ValueError(
            "No matches found within the caliper. "
            "Review overlap or caliper settings."
        )

    matched_treated = treated.iloc[matched_positions].copy()

    matched_control = control.iloc[
        indices[matched_positions].flatten()
    ].copy()

    matched_treated = matched_treated.reset_index(drop=True)
    matched_control = matched_control.reset_index(drop=True)

    # Estimate ATT
    treatment_effects = (
        matched_treated[outcome_col].to_numpy()
        - matched_control[outcome_col].to_numpy()
    )

    att = float(np.mean(treatment_effects))

    # Covariate balance before and after matching
    balance = []

    for col in covariate_cols:

        smd_before = standardized_mean_difference(
            treated[col],
            control[col],
        )

        smd_after = standardized_mean_difference(
            matched_treated[col],
            matched_control[col],
        )

        balance.append({
            "covariate": col,
            "smd_before": round(smd_before, 4),
            "smd_after": round(smd_after, 4),
            "balanced_after_matching": (
                abs(smd_after) < 0.1
            ),
        })

    # return {
    #     "method": "One-to-one Propensity Score Matching",
    #     "matching_with_replacement": True,
    #     "caliper": caliper,
    #     "treated_count": len(treated),
    #     "control_count": len(control),
    #     "matched_pairs": len(matched_treated),
    #     "unmatched_treated": (
    #         len(treated) - len(matched_treated)
    #     ),
    #     "att": round(att, 4),
    #     "mean_treated_outcome": round(
    #         float(matched_treated[outcome_col].mean()), 4
    #     ),
    #     "mean_matched_control_outcome": round(
    #         float(matched_control[outcome_col].mean()), 4
    #     ),
    #     "covariate_balance": balance,
    #     "matched_treated": matched_treated.to_dict("records"),
    #     "matched_control": matched_control.to_dict("records"),
    # }

    return {
    "method": "One-to-one Propensity Score Matching",
    "matching_with_replacement": True,
    "caliper": caliper,

    "treated_count": len(treated),
    "control_count": len(control),
    "matched_pairs": len(matched_treated),

    "unmatched_treated": (
        len(treated) - len(matched_treated)
    ),

    "att": round(att, 4),

    "mean_treated_outcome": round(
        float(matched_treated[outcome_col].mean()), 4
    ),

    "mean_matched_control_outcome": round(
        float(matched_control[outcome_col].mean()), 4
    ),

    "covariate_balance": balance,

    "propensity_scores": df[
        [treatment_col, "propensity_score"]
    ].to_dict("records"),

    "propensity_score_column": "propensity_score",

    "matched_treated": matched_treated.to_dict("records"),
    "matched_control": matched_control.to_dict("records"),
}


    
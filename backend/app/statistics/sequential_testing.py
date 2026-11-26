
import numpy as np
from scipy.stats import norm


def obrien_fleming_boundary(
    information_fraction: float,
    alpha: float = 0.05,
):
    """
    Calculate a two-sided O'Brien-Fleming-style
    critical z boundary using Lan-DeMets alpha spending.

    information_fraction must increase from 0 to 1.
    """

    if not 0 < information_fraction <= 1:
        raise ValueError(
            "Information fraction must be greater than 0 and at most 1."
        )

    if not 0 < alpha < 1:
        raise ValueError("Alpha must be between 0 and 1.")

    # O'Brien-Fleming alpha-spending function
    spent_alpha = 2 * (
        1 - norm.cdf(
            norm.ppf(1 - alpha / 2)
            / np.sqrt(information_fraction)
        )
    )

    # Two-sided critical boundary
    boundary = norm.ppf(1 - spent_alpha / 2)

    return {
        "information_fraction": round(information_fraction, 4),
        "alpha_spent": round(float(spent_alpha), 8),
        "critical_z_boundary": round(float(boundary), 4),
    }


def evaluate_sequential_result(
    z_statistic: float,
    information_fraction: float,
    alpha: float = 0.05,
):
    """
    Compare an interim z-statistic against the
    O'Brien-Fleming-style critical boundary.
    """

    if not np.isfinite(z_statistic):
        raise ValueError("Z-statistic must be finite.")

    boundary_result = obrien_fleming_boundary(
        information_fraction=information_fraction,
        alpha=alpha,
    )

    boundary = boundary_result["critical_z_boundary"]

    significant = abs(z_statistic) >= boundary

    return {
        **boundary_result,
        "observed_z_statistic": round(float(z_statistic), 4),
        "stop_for_statistical_significance": significant,
        "decision": (
            "Statistical stopping boundary crossed."
            if significant
            else "Continue monitoring at the next planned analysis."
        ),
    }

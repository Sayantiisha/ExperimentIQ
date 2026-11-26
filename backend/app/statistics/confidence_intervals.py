
import numpy as np
from scipy import stats


def calculate_mean_confidence_interval(
    data: list,
    confidence_level: float = 0.95,
):
    """
    Calculate the confidence interval for a sample mean.
    Uses the t-distribution.
    """

    values = np.asarray(data, dtype=float)

    if len(values) < 2:
        raise ValueError("At least 2 observations are required.")

    if not np.all(np.isfinite(values)):
        raise ValueError("Data must contain only finite values.")

    if not 0 < confidence_level < 1:
        raise ValueError("Confidence level must be between 0 and 1.")

    mean = np.mean(values)
    standard_error = stats.sem(values)

    lower, upper = stats.t.interval(
        confidence_level,
        df=len(values) - 1,
        loc=mean,
        scale=standard_error,
    )

    return {
        "mean": round(float(mean), 4),
        "standard_error": round(float(standard_error), 4),
        "confidence_level": confidence_level,
        "lower_bound": round(float(lower), 4),
        "upper_bound": round(float(upper), 4),
    }


def compare_groups_effect_size(
    group_a: list,
    group_b: list,
):
    """
    Calculate Cohen's d using the pooled standard deviation.
    Assumes independent groups and a common variance for this
    standardized effect-size calculation.
    """

    a = np.asarray(group_a, dtype=float)
    b = np.asarray(group_b, dtype=float)

    if len(a) < 2 or len(b) < 2:
        raise ValueError("Each group needs at least 2 observations.")

    if not np.all(np.isfinite(a)) or not np.all(np.isfinite(b)):
        raise ValueError("Groups must contain only finite values.")

    pooled_variance = (
        ((len(a) - 1) * np.var(a, ddof=1))
        + ((len(b) - 1) * np.var(b, ddof=1))
    ) / (len(a) + len(b) - 2)

    pooled_std = np.sqrt(pooled_variance)

    if pooled_std == 0:
        raise ValueError(
            "Effect size cannot be calculated when pooled variance is zero."
        )

    difference = np.mean(b) - np.mean(a)
    cohens_d = difference / pooled_std

    magnitude = abs(cohens_d)

    if magnitude < 0.2:
        interpretation = "Negligible effect"
    elif magnitude < 0.5:
        interpretation = "Small effect"
    elif magnitude < 0.8:
        interpretation = "Medium effect"
    else:
        interpretation = "Large effect"

    return {
        "mean_difference_b_minus_a": round(float(difference), 4),
        "cohens_d": round(float(cohens_d), 4),
        "interpretation": interpretation,
    }

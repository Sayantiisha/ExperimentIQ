
import numpy as np
from scipy import stats


def compare_means(
    group_a: list,
    group_b: list,
    alpha: float = 0.05,
):
    """
    Compare two independent groups using Welch's t-test.
    Suitable when group variances may be unequal.
    """

    if not 0 < alpha < 1:
        raise ValueError("Alpha must be between 0 and 1.")

    if len(group_a) < 2 or len(group_b) < 2:
        raise ValueError("Each group must contain at least 2 observations.")

    a = np.asarray(group_a, dtype=float)
    b = np.asarray(group_b, dtype=float)

    if not np.all(np.isfinite(a)) or not np.all(np.isfinite(b)):
        raise ValueError("Groups must contain only finite numeric values.")

    statistic, p_value = stats.ttest_ind(
        a,
        b,
        equal_var=False,
        alternative="two-sided",
    )

    mean_a = float(np.mean(a))
    mean_b = float(np.mean(b))
    difference = mean_b - mean_a

    return {
        "test": "Welch's independent t-test",
        "mean_group_a": round(mean_a, 4),
        "mean_group_b": round(mean_b, 4),
        "difference_b_minus_a": round(difference, 4),
        "t_statistic": round(float(statistic), 4),
        "p_value": round(float(p_value), 6),
        "alpha": alpha,
        "statistically_significant": bool(p_value < alpha),
        "conclusion": (
            "Statistically significant difference detected."
            if p_value < alpha
            else "No statistically significant difference detected."
        ),
    }


def compare_proportions(
    successes_a: int,
    total_a: int,
    successes_b: int,
    total_b: int,
    alpha: float = 0.05,
):
    """
    Compare two independent conversion rates using
    a two-proportion z-test.
    """

    if not 0 < alpha < 1:
        raise ValueError("Alpha must be between 0 and 1.")

    if total_a <= 0 or total_b <= 0:
        raise ValueError("Group sizes must be positive.")

    if not 0 <= successes_a <= total_a:
        raise ValueError("Invalid successes for Group A.")

    if not 0 <= successes_b <= total_b:
        raise ValueError("Invalid successes for Group B.")

    from statsmodels.stats.proportion import proportions_ztest

    count = np.array([successes_a, successes_b])
    nobs = np.array([total_a, total_b])

    statistic, p_value = proportions_ztest(
        count,
        nobs,
        alternative="two-sided",
    )

    rate_a = successes_a / total_a
    rate_b = successes_b / total_b

    return {
        "test": "Two-proportion z-test",
        "conversion_rate_a": round(rate_a, 4),
        "conversion_rate_b": round(rate_b, 4),
        "difference_b_minus_a": round(rate_b - rate_a, 4),
        "z_statistic": round(float(statistic), 4),
        "p_value": round(float(p_value), 6),
        "alpha": alpha,
        "statistically_significant": bool(p_value < alpha),
        "conclusion": (
            "Statistically significant difference detected."
            if p_value < alpha
            else "No statistically significant difference detected."
        ),
    }

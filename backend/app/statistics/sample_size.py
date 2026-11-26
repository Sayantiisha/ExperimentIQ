
from math import ceil

from statsmodels.stats.power import TTestIndPower, NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize


def calculate_continuous_sample_size(
    standard_deviation: float,
    minimum_detectable_effect: float,
    alpha: float = 0.05,
    power: float = 0.80,
):
    """
    Calculate sample size for an experiment comparing
    the means of two independent groups.
    """

    if standard_deviation <= 0:
        raise ValueError("Standard deviation must be positive.")

    if minimum_detectable_effect <= 0:
        raise ValueError("Minimum detectable effect must be positive.")

    if not 0 < alpha < 1:
        raise ValueError("Alpha must be between 0 and 1.")

    if not 0 < power < 1:
        raise ValueError("Power must be between 0 and 1.")

    effect_size = minimum_detectable_effect / standard_deviation

    analysis = TTestIndPower()

    required = analysis.solve_power(
        effect_size=effect_size,
        alpha=alpha,
        power=power,
        ratio=1.0,
        alternative="two-sided",
    )

    return {
        "metric_type": "continuous",
        "effect_size": round(effect_size, 4),
        "sample_size_per_group": ceil(required),
        "total_sample_size": 2 * ceil(required),
        "alpha": alpha,
        "power": power,
    }


def calculate_proportion_sample_size(
    baseline_rate: float,
    minimum_detectable_effect: float,
    alpha: float = 0.05,
    power: float = 0.80,
):
    """
    Calculate sample size for comparing two conversion rates.

    minimum_detectable_effect is an absolute difference.
    Example: 0.10 baseline + 0.02 effect = 0.12.
    """

    if not 0 < baseline_rate < 1:
        raise ValueError("Baseline rate must be between 0 and 1.")

    if minimum_detectable_effect <= 0:
        raise ValueError("Minimum detectable effect must be positive.")

    if not 0 < baseline_rate + minimum_detectable_effect < 1:
        raise ValueError("The expected conversion rate must be between 0 and 1.")

    if not 0 < alpha < 1:
        raise ValueError("Alpha must be between 0 and 1.")

    if not 0 < power < 1:
        raise ValueError("Power must be between 0 and 1.")

    expected_rate = baseline_rate + minimum_detectable_effect

    effect_size = proportion_effectsize(
        baseline_rate,
        expected_rate,
    )

    analysis = NormalIndPower()

    required = analysis.solve_power(
        effect_size=abs(effect_size),
        alpha=alpha,
        power=power,
        ratio=1.0,
        alternative="two-sided",
    )

    return {
        "metric_type": "proportion",
        "baseline_rate": baseline_rate,
        "expected_rate": expected_rate,
        "effect_size": round(abs(effect_size), 4),
        "sample_size_per_group": ceil(required),
        "total_sample_size": 2 * ceil(required),
        "alpha": alpha,
        "power": power,
    }

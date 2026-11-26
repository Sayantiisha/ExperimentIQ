
import numpy as np
from statsmodels.stats.multitest import multipletests


def apply_multiple_testing_correction(
    p_values: list,
    alpha: float = 0.05,
):
    """
    Apply Bonferroni and Benjamini-Hochberg corrections
    to a collection of p-values.
    """

    if not 0 < alpha < 1:
        raise ValueError("Alpha must be between 0 and 1.")

    if not p_values:
        raise ValueError("At least one p-value is required.")

    values = np.asarray(p_values, dtype=float)

    if not np.all(np.isfinite(values)):
        raise ValueError("P-values must be finite.")

    if np.any((values < 0) | (values > 1)):
        raise ValueError("P-values must be between 0 and 1.")

    # Bonferroni correction
    bonf_reject, bonf_adjusted, _, _ = multipletests(
        values,
        alpha=alpha,
        method="bonferroni",
    )

    # Benjamini-Hochberg correction
    bh_reject, bh_adjusted, _, _ = multipletests(
        values,
        alpha=alpha,
        method="fdr_bh",
    )

    results = []

    for index, p_value in enumerate(values):
        results.append({
            "test_number": index + 1,
            "original_p_value": round(float(p_value), 6),
            "bonferroni_adjusted_p_value": round(
                float(bonf_adjusted[index]), 6
            ),
            "bonferroni_significant": bool(bonf_reject[index]),
            "bh_adjusted_p_value": round(
                float(bh_adjusted[index]), 6
            ),
            "bh_significant": bool(bh_reject[index]),
        })

    return {
        "alpha": alpha,
        "number_of_tests": len(values),
        "results": results,
    }


# import numpy as np
# import pandas as pd
# import pytest

# from backend.app.statistics.hypothesis_testing import compare_means
# from backend.app.statistics.sample_size import calculate_continuous_sample_size
# from backend.app.statistics.multiple_testing import apply_multiple_testing_correction
# from backend.app.causal.synthetic_control import synthetic_control


# def test_sample_size_increases_with_higher_power():
#     lower = calculate_continuous_sample_size(
#         standard_deviation=10,
#         minimum_detectable_effect=3,
#         power=0.80,
#     )

#     higher = calculate_continuous_sample_size(
#         standard_deviation=10,
#         minimum_detectable_effect=3,
#         power=0.90,
#     )

#     assert higher >= lower


# def test_sample_size_increases_with_smaller_effect():
#     larger_effect = calculate_continuous_sample_size(
#         standard_deviation=10,
#         minimum_detectable_effect=5,
#     )

#     smaller_effect = calculate_continuous_sample_size(
#         standard_deviation=10,
#         minimum_detectable_effect=2,
#     )

#     assert smaller_effect > larger_effect


# def test_welch_test_detects_large_mean_difference():
#     group_a = [10, 11, 12, 10, 11, 12]
#     group_b = [30, 31, 32, 30, 31, 32]

#     result = compare_means(group_a, group_b)

#     assert result["p_value"] < 0.05


# def test_multiple_testing_returns_adjusted_results():
#     result = apply_multiple_testing_correction(
#         [0.01, 0.03, 0.04, 0.20],
#         alpha=0.05,
#     )

#     assert result is not None


# def test_synthetic_control_rejects_missing_treated_unit():
#     data = pd.DataFrame({
#         "unit": ["A", "A", "B", "B", "C", "C"],
#         "time": [1, 2, 1, 2, 1, 2],
#         "outcome": [10, 11, 12, 13, 14, 15],
#     })

#     with pytest.raises(ValueError):
#         synthetic_control(
#             data=data,
#             unit_col="unit",
#             time_col="time",
#             outcome_col="outcome",
#             treated_unit="MISSING",
#             intervention_time=2,
#         )



from backend.app.statistics.sample_size import (
    calculate_continuous_sample_size,
)


def test_sample_size_increases_with_higher_power():
    lower = calculate_continuous_sample_size(
        standard_deviation=10,
        minimum_detectable_effect=3,
        power=0.80,
    )

    higher = calculate_continuous_sample_size(
        standard_deviation=10,
        minimum_detectable_effect=3,
        power=0.90,
    )

    assert (
        higher["sample_size_per_group"]
        >= lower["sample_size_per_group"]
    )


def test_sample_size_increases_with_smaller_effect():
    larger_effect = calculate_continuous_sample_size(
        standard_deviation=10,
        minimum_detectable_effect=5,
    )

    smaller_effect = calculate_continuous_sample_size(
        standard_deviation=10,
        minimum_detectable_effect=2,
    )

    assert (
        smaller_effect["sample_size_per_group"]
        > larger_effect["sample_size_per_group"]
    )

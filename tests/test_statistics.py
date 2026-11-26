
from backend.app.statistics.sample_size import (
    calculate_proportion_sample_size,
    calculate_continuous_sample_size,
)

from backend.app.statistics.hypothesis_testing import (
    compare_means,
    compare_proportions,
)

from backend.app.statistics.confidence_intervals import (
    calculate_mean_confidence_interval,
    compare_groups_effect_size,
)

from backend.app.statistics.multiple_testing import (
    apply_multiple_testing_correction,
)

from backend.app.statistics.sequential_testing import (
    obrien_fleming_boundary,
    evaluate_sequential_result,
)


def test_proportion_sample_size():
    result = calculate_proportion_sample_size(0.10, 0.02)

    assert result["sample_size_per_group"] > 0
    assert result["total_sample_size"] > 0


def test_continuous_sample_size():
    result = calculate_continuous_sample_size(10, 2)

    assert result["sample_size_per_group"] > 0


def test_compare_means():
    result = compare_means(
        [10, 12, 11, 13, 12, 14],
        [15, 16, 17, 18, 16, 19],
    )

    assert result["p_value"] < 0.05
    assert result["statistically_significant"] is True


def test_compare_proportions():
    result = compare_proportions(
        100, 1000,
        150, 1000,
    )

    assert result["p_value"] < 0.05


def test_confidence_interval():
    result = calculate_mean_confidence_interval(
        [10, 12, 11, 13, 12, 14]
    )

    assert result["lower_bound"] < result["mean"]
    assert result["upper_bound"] > result["mean"]


def test_effect_size():
    result = compare_groups_effect_size(
        [10, 12, 11, 13, 12, 14],
        [15, 16, 17, 18, 16, 19],
    )

    assert result["cohens_d"] > 0


def test_multiple_testing():
    result = apply_multiple_testing_correction(
        [0.001, 0.01, 0.03, 0.20]
    )

    assert result["number_of_tests"] == 4
    assert len(result["results"]) == 4


def test_sequential_boundary():
    result = obrien_fleming_boundary(0.50)

    assert result["critical_z_boundary"] > 1.96


def test_sequential_decision():
    result = evaluate_sequential_result(5.0, 0.50)

    assert result["stop_for_statistical_significance"] is True


# import numpy as np
# import pymc as pm


# def bayesian_ab_test(
#     successes_a: int,
#     total_a: int,
#     successes_b: int,
#     total_b: int,
#     draws: int = 2000,
#     tune: int = 1000,
#     random_seed: int = 42,
# ):
#     """
#     Bayesian A/B test using Beta-Binomial models.

#     Estimates:
#     - Posterior conversion rates for A and B
#     - Probability that B performs better than A
#     - 95% credible intervals
#     - Posterior mean conversion rates
#     """

#     # Input validation
#     if total_a <= 0 or total_b <= 0:
#         raise ValueError("Group sizes must be positive.")

#     if not 0 <= successes_a <= total_a:
#         raise ValueError("Invalid conversion count for Group A.")

#     if not 0 <= successes_b <= total_b:
#         raise ValueError("Invalid conversion count for Group B.")

#     if draws < 500 or tune < 500:
#         raise ValueError("Use at least 500 draws and 500 tuning steps.")

#     with pm.Model() as model:

#         # Uniform Beta priors
#         rate_a = pm.Beta(
#             "rate_a",
#             alpha=1,
#             beta=1,
#         )

#         rate_b = pm.Beta(
#             "rate_b",
#             alpha=1,
#             beta=1,
#         )

#         # Observed conversion data
#         pm.Binomial(
#             "observed_a",
#             n=total_a,
#             p=rate_a,
#             observed=successes_a,
#         )

#         pm.Binomial(
#             "observed_b",
#             n=total_b,
#             p=rate_b,
#             observed=successes_b,
#         )

#         # Posterior difference
#         difference = pm.Deterministic(
#             "difference_b_minus_a",
#             rate_b - rate_a,
#         )

#         # Run Bayesian sampling
#         trace = pm.sample(
#             draws=draws,
#             tune=tune,
#             chains=2,
#             cores=1,
#             random_seed=random_seed,
#             target_accept=0.90,
#             progressbar=False,
#             return_inferencedata=True,
#         )

#     # Extract posterior samples
#     posterior_a = (
#         trace.posterior["rate_a"].values.flatten()
#     )

#     posterior_b = (
#         trace.posterior["rate_b"].values.flatten()
#     )

#     posterior_difference = (
#         trace.posterior["difference_b_minus_a"].values.flatten()
#     )

#     # Calculate posterior statistics
#     probability_b_better = np.mean(
#         posterior_difference > 0
#     )

#     ci_a = np.quantile(posterior_a, [0.025, 0.975])
#     ci_b = np.quantile(posterior_b, [0.025, 0.975])

#     ci_difference = np.quantile(
#         posterior_difference,
#         [0.025, 0.975],
#     )

#     return {
#         "method": "Bayesian Beta-Binomial A/B Test",

#         "group_a": {
#             "conversions": successes_a,
#             "visitors": total_a,
#             "observed_conversion_rate": round(
#                 successes_a / total_a, 4
#             ),
#             "posterior_mean": round(
#                 float(np.mean(posterior_a)), 4
#             ),
#             "credible_interval_95": [
#                 round(float(ci_a[0]), 4),
#                 round(float(ci_a[1]), 4),
#             ],
#         },

#         "group_b": {
#             "conversions": successes_b,
#             "visitors": total_b,
#             "observed_conversion_rate": round(
#                 successes_b / total_b, 4
#             ),
#             "posterior_mean": round(
#                 float(np.mean(posterior_b)), 4
#             ),
#             "credible_interval_95": [
#                 round(float(ci_b[0]), 4),
#                 round(float(ci_b[1]), 4),
#             ],
#         },

#         "probability_b_better_than_a": round(
#             float(probability_b_better), 4
#         ),

#         "difference_b_minus_a": {
#             "posterior_mean": round(
#                 float(np.mean(posterior_difference)), 4
#             ),
#             "credible_interval_95": [
#                 round(float(ci_difference[0]), 4),
#                 round(float(ci_difference[1]), 4),
#             ],
#         },
#     }



import numpy as np


def bayesian_ab_test(
    successes_a: int,
    total_a: int,
    successes_b: int,
    total_b: int,
    draws: int = 2000,
    tune: int = 1000,
    random_seed: int = 42,
):
    """
    Bayesian A/B test using conjugate Beta-Binomial models.

    Uses NumPy posterior sampling instead of PyMC.
    """

    # Input validation
    if total_a <= 0 or total_b <= 0:
        raise ValueError("Group sizes must be positive.")

    if not 0 <= successes_a <= total_a:
        raise ValueError("Invalid conversion count for Group A.")

    if not 0 <= successes_b <= total_b:
        raise ValueError("Invalid conversion count for Group B.")

    if draws < 500:
        raise ValueError("Use at least 500 posterior draws.")

    # Reproducible random generator
    rng = np.random.default_rng(random_seed)

    # Uniform Beta(1, 1) priors
    # Posterior = Beta(1 + successes, 1 + failures)

    alpha_a = 1 + successes_a
    beta_a = 1 + total_a - successes_a

    alpha_b = 1 + successes_b
    beta_b = 1 + total_b - successes_b

    # Generate posterior samples
    posterior_a = rng.beta(
        alpha_a,
        beta_a,
        size=draws,
    )

    posterior_b = rng.beta(
        alpha_b,
        beta_b,
        size=draws,
    )

    # Posterior difference
    posterior_difference = posterior_b - posterior_a

    # Probability that B is better than A
    probability_b_better = np.mean(
        posterior_difference > 0
    )

    # Credible intervals
    ci_a = np.quantile(posterior_a, [0.025, 0.975])
    ci_b = np.quantile(posterior_b, [0.025, 0.975])

    ci_difference = np.quantile(
        posterior_difference,
        [0.025, 0.975],
    )

    return {
        "method": "Bayesian Beta-Binomial A/B Test",

        "group_a": {
            "conversions": successes_a,
            "visitors": total_a,
            "observed_conversion_rate": round(
                successes_a / total_a, 4
            ),
            "posterior_mean": round(
                float(np.mean(posterior_a)), 4
            ),
            "credible_interval_95": [
                round(float(ci_a[0]), 4),
                round(float(ci_a[1]), 4),
            ],
        },

        "group_b": {
            "conversions": successes_b,
            "visitors": total_b,
            "observed_conversion_rate": round(
                successes_b / total_b, 4
            ),
            "posterior_mean": round(
                float(np.mean(posterior_b)), 4
            ),
            "credible_interval_95": [
                round(float(ci_b[0]), 4),
                round(float(ci_b[1]), 4),
            ],
        },

        "probability_b_better_than_a": round(
            float(probability_b_better), 4
        ),

        "difference_b_minus_a": {
            "posterior_mean": round(
                float(np.mean(posterior_difference)), 4
            ),
            "credible_interval_95": [
                round(float(ci_difference[0]), 4),
                round(float(ci_difference[1]), 4),
            ],
        },
    }

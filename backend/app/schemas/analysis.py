
from typing import Dict, List
from pydantic import BaseModel, Field
from typing import Any, Dict, List

# ==========================================
# SAMPLE SIZE CALCULATOR
# ==========================================

class ContinuousSampleSizeRequest(BaseModel):
    standard_deviation: float = Field(gt=0)
    minimum_detectable_effect: float = Field(gt=0)
    alpha: float = Field(default=0.05, gt=0, lt=1)
    power: float = Field(default=0.80, gt=0, lt=1)


class ProportionSampleSizeRequest(BaseModel):
    baseline_rate: float = Field(gt=0, lt=1)
    minimum_detectable_effect: float = Field(gt=0, lt=1)
    alpha: float = Field(default=0.05, gt=0, lt=1)
    power: float = Field(default=0.80, gt=0, lt=1)


# ==========================================
# CLASSICAL A/B TESTING
# ==========================================

class MeanComparisonRequest(BaseModel):
    group_a: List[float]
    group_b: List[float]
    alpha: float = Field(default=0.05, gt=0, lt=1)


class ProportionComparisonRequest(BaseModel):
    successes_a: int = Field(ge=0)
    total_a: int = Field(gt=0)
    successes_b: int = Field(ge=0)
    total_b: int = Field(gt=0)
    alpha: float = Field(default=0.05, gt=0, lt=1)


# ==========================================
# BAYESIAN A/B TESTING
# ==========================================

class BayesianABRequest(BaseModel):
    successes_a: int = Field(ge=0)
    total_a: int = Field(gt=0)
    successes_b: int = Field(ge=0)
    total_b: int = Field(gt=0)
    draws: int = Field(default=2000, ge=500, le=10000)
    tune: int = Field(default=1000, ge=500, le=10000)
    random_seed: int = 42


# ==========================================
# PROPENSITY SCORE MATCHING
# ==========================================

class PSMRequest(BaseModel):
    data: List[Dict[str, float]]
    treatment_col: str
    outcome_col: str
    covariate_cols: List[str]
    caliper: float = Field(default=0.2, gt=0)


# ==========================================
# DIFFERENCE-IN-DIFFERENCES
# ==========================================

class DiDRequest(BaseModel):
    data: List[Dict[str, float]]
    outcome_col: str
    treatment_col: str = "treated"
    time_col: str = "post"


# ==========================================
# SYNTHETIC CONTROL
# ==========================================

class SyntheticControlRequest(BaseModel):
    data: List[Dict[str, Any]]
    unit_col: str
    time_col: str
    outcome_col: str
    treated_unit: str
    intervention_time: float



from app.statistics.multiple_testing import (
    apply_multiple_testing_correction,
)

class MultipleTestingRequest(BaseModel):
    p_values: List[float]
    alpha: float = Field(default=0.05, gt=0, lt=1)



class SequentialTestingRequest(BaseModel):
    z_statistic: float
    information_fraction: float = Field(gt=0, le=1)
    alpha: float = Field(default=0.05, gt=0, lt=1)



class BayesianABRequest(BaseModel):
    successes_a: int = Field(ge=0)
    total_a: int = Field(gt=0)
    successes_b: int = Field(ge=0)
    total_b: int = Field(gt=0)
    draws: int = Field(default=2000, ge=500, le=10000)
    tune: int = Field(default=1000, ge=500, le=10000)
    random_seed: int = 42



class PSMRequest(BaseModel):
    data: List[Dict[str, float]]
    treatment_col: str
    outcome_col: str
    covariate_cols: List[str]
    caliper: float = Field(default=0.2, gt=0)




# class SyntheticControlRequest(BaseModel):
#     data: List[Dict[str, float]]
#     unit_col: str
#     time_col: str
#     outcome_col: str
#     treated_unit: str
#     intervention_time: float

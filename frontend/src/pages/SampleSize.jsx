
import { useState } from "react";
import { Calculator, Users, LoaderCircle } from "lucide-react";

import {
  calculateContinuousSampleSize,
  calculateProportionSampleSize,
} from "../services/api";

export default function SampleSize() {
  const [method, setMethod] = useState("continuous");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const [form, setForm] = useState({
    standard_deviation: 15,
    minimum_detectable_effect: 5,
    baseline_rate: 0.10,
    alpha: 0.05,
    power: 0.80,
  });

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setResult(null);
  };

  const calculateSampleSize = async (event) => {
    event.preventDefault();

    setError("");
    setResult(null);

    const alpha = Number(form.alpha);
    const power = Number(form.power);
    const mde = Number(form.minimum_detectable_effect);

    if (!Number.isFinite(mde) || mde <= 0) {
      setError("Minimum detectable effect must be greater than 0.");
      return;
    }

    if (alpha <= 0 || alpha >= 1) {
      setError("Alpha must be between 0 and 1.");
      return;
    }

    if (power <= 0 || power >= 1) {
      setError("Power must be between 0 and 1.");
      return;
    }

    if (method === "continuous") {
      const sd = Number(form.standard_deviation);

      if (!Number.isFinite(sd) || sd <= 0) {
        setError("Standard deviation must be greater than 0.");
        return;
      }
    }

    if (method === "proportion") {
      const baseline = Number(form.baseline_rate);

      if (
        !Number.isFinite(baseline) ||
        baseline <= 0 ||
        baseline >= 1
      ) {
        setError("Baseline rate must be between 0 and 1.");
        return;
      }

      if (mde >= 1 || baseline + mde > 1) {
        setError(
          "MDE is too large. Baseline rate plus MDE must not exceed 1."
        );
        return;
      }
    }

    setLoading(true);

    try {
      let response;

      if (method === "continuous") {
        response = await calculateContinuousSampleSize({
          standard_deviation: Number(form.standard_deviation),
          minimum_detectable_effect: mde,
          alpha,
          power,
        });
      } else {
        response = await calculateProportionSampleSize({
          baseline_rate: Number(form.baseline_rate),
          minimum_detectable_effect: mde,
          alpha,
          power,
        });
      }

      setResult(response);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to calculate sample size. Check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sample-page">
      <div className="page-title">
        <h1>Sample Size Calculator</h1>
        <p>
          Estimate the number of participants needed for your experiment.
        </p>
      </div>

      <div className="sample-grid">
        <form className="designer-card" onSubmit={calculateSampleSize}>
          <div className="form-section-heading">
            <Calculator size={21} />
            <div>
              <h3>Calculation Settings</h3>
              <p>Choose your outcome type and statistical assumptions.</p>
            </div>
          </div>

          <div className="form-group">
            <label>Outcome Type</label>
            <select
              value={method}
              onChange={(event) => {
                setMethod(event.target.value);
                setResult(null);
                setError("");
              }}
            >
              <option value="continuous">Continuous Outcome</option>
              <option value="proportion">Proportion / Conversion Rate</option>
            </select>
          </div>

          {method === "continuous" ? (
            <>
              <div className="form-group">
                <label>Standard Deviation</label>
                <input
                  type="number"
                  name="standard_deviation"
                  min="0.000001"
                  step="any"
                  value={form.standard_deviation}
                  onChange={updateField}
                  required
                />
                <span className="field-hint">
                  Expected variability in the outcome.
                </span>
              </div>

              <div className="form-group">
                <label>Minimum Detectable Effect</label>
                <input
                  type="number"
                  name="minimum_detectable_effect"
                  min="0.000001"
                  step="any"
                  value={form.minimum_detectable_effect}
                  onChange={updateField}
                  required
                />
                <span className="field-hint">
                  Smallest meaningful difference between groups.
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="form-group">
                <label>Baseline Conversion Rate</label>
                <input
                  type="number"
                  name="baseline_rate"
                  min="0.000001"
                  max="0.999999"
                  step="any"
                  value={form.baseline_rate}
                  onChange={updateField}
                  required
                />
                <span className="field-hint">
                  Enter as a decimal, for example 0.10 for 10%.
                </span>
              </div>

              <div className="form-group">
                <label>Minimum Detectable Effect</label>
                <input
                  type="number"
                  name="minimum_detectable_effect"
                  min="0.000001"
                  max="0.999999"
                  step="any"
                  value={form.minimum_detectable_effect}
                  onChange={updateField}
                  required
                />
                <span className="field-hint">
                  Enter the absolute difference as a decimal.
                </span>
              </div>
            </>
          )}

          <div className="form-group">
            <label>Significance Level (Alpha)</label>
            <select
              name="alpha"
              value={form.alpha}
              onChange={updateField}
            >
              <option value="0.01">0.01 (99% confidence)</option>
              <option value="0.05">0.05 (95% confidence)</option>
              <option value="0.10">0.10 (90% confidence)</option>
            </select>
          </div>

          <div className="form-group">
            <label>Statistical Power</label>
            <select
              name="power"
              value={form.power}
              onChange={updateField}
            >
              <option value="0.80">80%</option>
              <option value="0.85">85%</option>
              <option value="0.90">90%</option>
              <option value="0.95">95%</option>
            </select>
          </div>

          <button
            type="submit"
            className="primary-button"
            disabled={loading}
          >
            {loading ? (
              <LoaderCircle size={17} className="loading-icon" />
            ) : (
              <Calculator size={17} />
            )}
            {loading ? "Calculating..." : "Calculate Sample Size"}
          </button>

          {error && <p className="sample-error">{error}</p>}
        </form>

        <div className="sample-side">
          <div className="info-card">
            <div className="info-icon">
              <Users size={21} />
            </div>
            <h3>Why Sample Size Matters</h3>
            <p>
              An appropriately powered experiment helps detect meaningful
              effects while controlling the risk of false positives.
            </p>
          </div>

          <div className="info-card">
            <h3>Statistical Assumptions</h3>
            <div className="configuration-row">
              <span>Significance level</span>
              <strong>{(Number(form.alpha) * 100).toFixed(0)}%</strong>
            </div>
            <div className="configuration-row">
              <span>Statistical power</span>
              <strong>{(Number(form.power) * 100).toFixed(0)}%</strong>
            </div>
            <div className="configuration-row">
              <span>Outcome type</span>
              <strong>
                {method === "continuous" ? "Continuous" : "Proportion"}
              </strong>
            </div>
          </div>

          <div className="info-card tip-card">
            <h3>Interpretation</h3>
            <p>
              The calculation estimates the required sample size for each
              group under the selected assumptions. It does not guarantee
              that the experiment will achieve the expected effect.
            </p>
          </div>
        </div>
      </div>

      {result && (
        <div className="sample-result">
          <h3>Sample Size Calculation Result</h3>
          <p className="result-caption">
            Successfully calculated by the ExperimentIQ statistical backend.
          </p>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

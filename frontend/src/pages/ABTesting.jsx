
import { useState } from "react";
import {
  FlaskConical,
  BarChart3,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import {
  runMeanABTest,
  runProportionABTest,
} from "../services/api";

import AnalysisResult from "../components/AnalysisResult";
import AnalysisChart from "../components/AnalysisChart";

export default function ABTesting() {
  const [method, setMethod] = useState("means");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    group_a: "100, 105, 110, 95, 102, 108, 99, 104",
    group_b: "115, 120, 118, 112, 125, 119, 121, 117",
    successes_a: 100,
    total_a: 1000,
    successes_b: 130,
    total_b: 1000,
    alpha: 0.05,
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

  const getGroupValues = (input) => {
    const values = input
      .split(",")
      .map((value) => value.trim())
      .filter((value) => value !== "")
      .map(Number);

    if (values.length < 2) {
      throw new Error(
        "Enter at least two observations in each group."
      );
    }

    if (values.some((value) => !Number.isFinite(value))) {
      throw new Error(
        "Enter only valid numeric observations separated by commas."
      );
    }

    return values;
  };

  const calculateMean = (values) => {
    return (
      values.reduce((sum, value) => sum + value, 0) /
      values.length
    );
  };

  const runAnalysis = async (event) => {
    event.preventDefault();

    setError("");
    setResult(null);

    const alpha = Number(form.alpha);

    if (!Number.isFinite(alpha) || alpha <= 0 || alpha >= 1) {
      setError("Significance level must be between 0 and 1.");
      return;
    }

    setLoading(true);

    try {
      let response;

      if (method === "means") {
        const groupAValues = getGroupValues(form.group_a);
        const groupBValues = getGroupValues(form.group_b);

        response = await runMeanABTest({
          group_a: groupAValues,
          group_b: groupBValues,
          alpha,
        });
      } else {
        const successesA = Number(form.successes_a);
        const totalA = Number(form.total_a);
        const successesB = Number(form.successes_b);
        const totalB = Number(form.total_b);

        const counts = [
          successesA,
          totalA,
          successesB,
          totalB,
        ];

        if (
          counts.some((value) => !Number.isInteger(value)) ||
          totalA <= 0 ||
          totalB <= 0 ||
          successesA < 0 ||
          successesB < 0 ||
          successesA > totalA ||
          successesB > totalB
        ) {
          throw new Error(
            "Enter valid conversion counts. Successes cannot exceed total participants."
          );
        }

        response = await runProportionABTest({
          successes_a: successesA,
          total_a: totalA,
          successes_b: successesB,
          total_b: totalB,
          alpha,
        });
      }

      setResult(response);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail
                .map((item) => item.msg || "Invalid input")
                .join(", ")
            : err.message || "A/B testing analysis failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const groupAValues =
    method === "means"
      ? form.group_a
          .split(",")
          .map((value) => Number(value.trim()))
          .filter((value) => Number.isFinite(value))
      : [];

  const groupBValues =
    method === "means"
      ? form.group_b
          .split(",")
          .map((value) => Number(value.trim()))
          .filter((value) => Number.isFinite(value))
      : [];

  const groupAMean =
    groupAValues.length > 0
      ? calculateMean(groupAValues)
      : 0;

  const groupBMean =
    groupBValues.length > 0
      ? calculateMean(groupBValues)
      : 0;

  return (
    <div className="ab-page">
      <div className="page-title">
        <h1>A/B Testing Analysis</h1>

        <p>
          Compare control and treatment groups using frequentist
          hypothesis testing.
        </p>
      </div>

      <div className="ab-grid">
        <form
          className="designer-card"
          onSubmit={runAnalysis}
        >
          <div className="form-section-heading">
            <FlaskConical size={21} />

            <div>
              <h3>Experiment Data</h3>
              <p>
                Enter your control and treatment observations.
              </p>
            </div>
          </div>

          <div className="form-group">
            <label>Analysis Type</label>

            <select
              value={method}
              onChange={(event) => {
                setMethod(event.target.value);
                setResult(null);
                setError("");
              }}
            >
              <option value="means">
                Compare Group Means
              </option>

              <option value="proportions">
                Compare Conversion Rates
              </option>
            </select>
          </div>

          {method === "means" ? (
            <>
              <div className="form-group">
                <label>Control Group (A)</label>

                <textarea
                  name="group_a"
                  rows="4"
                  value={form.group_a}
                  onChange={updateField}
                  placeholder="100, 105, 110, 95..."
                  required
                />

                <span className="field-hint">
                  Enter numeric observations separated by commas.
                </span>
              </div>

              <div className="form-group">
                <label>Treatment Group (B)</label>

                <textarea
                  name="group_b"
                  rows="4"
                  value={form.group_b}
                  onChange={updateField}
                  placeholder="115, 120, 118, 112..."
                  required
                />
              </div>
            </>
          ) : (
            <>
              <div className="ab-group-card">
                <h4>Control Group (A)</h4>

                <div className="form-group">
                  <label>Conversions</label>

                  <input
                    type="number"
                    name="successes_a"
                    min="0"
                    step="1"
                    value={form.successes_a}
                    onChange={updateField}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Total Participants</label>

                  <input
                    type="number"
                    name="total_a"
                    min="1"
                    step="1"
                    value={form.total_a}
                    onChange={updateField}
                    required
                  />
                </div>
              </div>

              <div className="ab-group-card">
                <h4>Treatment Group (B)</h4>

                <div className="form-group">
                  <label>Conversions</label>

                  <input
                    type="number"
                    name="successes_b"
                    min="0"
                    step="1"
                    value={form.successes_b}
                    onChange={updateField}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Total Participants</label>

                  <input
                    type="number"
                    name="total_b"
                    min="1"
                    step="1"
                    value={form.total_b}
                    onChange={updateField}
                    required
                  />
                </div>
              </div>
            </>
          )}

          <div className="form-group">
            <label>Significance Level</label>

            <select
              name="alpha"
              value={form.alpha}
              onChange={updateField}
            >
              <option value="0.01">0.01</option>
              <option value="0.05">0.05</option>
              <option value="0.10">0.10</option>
            </select>
          </div>

          <button
            className="primary-button"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <LoaderCircle
                size={17}
                className="loading-icon"
              />
            ) : (
              <BarChart3 size={17} />
            )}

            {loading
              ? "Analyzing..."
              : "Run A/B Analysis"}
          </button>

          {error && (
            <p className="sample-error">
              {error}
            </p>
          )}
        </form>

        <div className="ab-side">
          <div className="info-card">
            <div className="info-icon">
              <BarChart3 size={21} />
            </div>

            <h3>Statistical Analysis</h3>

            <p>
              Mean comparisons use Welch's independent
              two-sample t-test. Conversion comparisons use
              a two-proportion z-test.
            </p>
          </div>

          <div className="info-card">
            <h3>Group Overview</h3>

            <div className="configuration-row">
              <span>Control</span>
              <strong>Group A</strong>
            </div>

            <div className="configuration-row">
              <span>Treatment</span>
              <strong>Group B</strong>
            </div>

            <div className="configuration-row">
              <span>Significance level</span>
              <strong>{form.alpha}</strong>
            </div>
          </div>

          <div className="info-card tip-card">
            <h3>Interpretation Guide</h3>

            <p>
              A p-value below your chosen significance level
              provides evidence against the null hypothesis.
              Statistical significance does not automatically
              imply business significance.
            </p>
          </div>
        </div>
      </div>

      {result && (
        <div className="sample-result">
          <div className="result-heading">
            <CheckCircle2 size={21} />
            <h3>Analysis Completed</h3>
          </div>

          <AnalysisResult
            title={
              method === "means"
                ? "Frequentist A/B Test - Mean Comparison"
                : "Frequentist A/B Test - Conversion Comparison"
            }
            result={result}
          />

          {method === "means" && (
            <AnalysisChart
              title="A/B Group Mean Comparison"
              labels={["Group A", "Group B"]}
              values={[groupAMean, groupBMean]}
              chartType="bar"
              yLabel="Average Outcome"
            />
          )}
        </div>
      )}
    </div>
  );
}

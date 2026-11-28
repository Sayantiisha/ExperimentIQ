
import { useState } from "react";
import { runSequentialTest } from "../services/api";
import AnalysisResult from "../components/AnalysisResult";

export default function SequentialTesting() {
  const [zStatistic, setZStatistic] = useState("2.5");
  const [informationFraction, setInformationFraction] = useState("0.5");
  const [alpha, setAlpha] = useState("0.05");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const z = Number(zStatistic);
      const fraction = Number(informationFraction);
      const significanceLevel = Number(alpha);

      if (!Number.isFinite(z)) {
        throw new Error("Enter a valid Z statistic.");
      }

      if (
        !Number.isFinite(fraction) ||
        fraction <= 0 ||
        fraction > 1
      ) {
        throw new Error("Information fraction must be greater than 0 and at most 1.");
      }

      if (
        !Number.isFinite(significanceLevel) ||
        significanceLevel <= 0 ||
        significanceLevel >= 1
      ) {
        throw new Error("Alpha must be between 0 and 1.");
      }

      const response = await runSequentialTest({
        z_statistic: z,
        information_fraction: fraction,
        alpha: significanceLevel,
      });

      setResult(response);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Sequential testing analysis failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="analysis-page">
      <div className="page-title">
        <h1>Sequential Testing</h1>
        <p>
          Evaluate a test statistic against a prespecified
          O'Brien-Fleming sequential boundary.
        </p>
      </div>

      <div className="designer-card">
        <h3>Sequential Analysis Configuration</h3>

        <div className="form-group">
          <label>Z Statistic</label>
          <input
            type="number"
            step="0.01"
            value={zStatistic}
            onChange={(e) => setZStatistic(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Information Fraction (0–1)</label>
          <input
            type="number"
            min="0.01"
            max="1"
            step="0.05"
            value={informationFraction}
            onChange={(e) => setInformationFraction(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Significance Level (Alpha)</label>
          <input
            type="number"
            min="0.001"
            max="0.999"
            step="0.01"
            value={alpha}
            onChange={(e) => setAlpha(e.target.value)}
          />
        </div>

        <button
          className="primary-button"
          onClick={handleAnalyze}
          disabled={loading}
        >
          {loading ? "Evaluating..." : "Evaluate Sequential Test"}
        </button>

        {error && <p className="sample-error">{error}</p>}
      </div>

      {result && (
        <AnalysisResult
          title="Sequential Testing Results"
          result={result}
        />
      )}

      <div className="designer-card">
        <h3>Important Statistical Note</h3>
        <p>
          This tool evaluates a statistic at a specified information
          fraction. It is not a complete sequential experiment
          management system.
        </p>
        <p>
          The monitoring schedule, information fractions, stopping
          boundaries, and final analysis must be specified before
          examining interim results. Repeated ordinary p-value
          checks are not a valid substitute.
        </p>
      </div>
    </div>
  );
}


import { useState } from "react";
import { runMultipleTesting } from "../services/api";
import AnalysisResult from "../components/AnalysisResult";

export default function MultipleTesting() {
  const [pValues, setPValues] = useState("0.01, 0.03, 0.04, 0.20, 0.60");
  const [alpha, setAlpha] = useState("0.05");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const values = pValues
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean)
        .map(Number);

      if (
        values.length === 0 ||
        values.some((value) => !Number.isFinite(value) || value < 0 || value > 1)
      ) {
        throw new Error("Enter valid p-values between 0 and 1.");
      }

      const significanceLevel = Number(alpha);

      if (
        !Number.isFinite(significanceLevel) ||
        significanceLevel <= 0 ||
        significanceLevel >= 1
      ) {
        throw new Error("Alpha must be between 0 and 1.");
      }

      const response = await runMultipleTesting({
        p_values: values,
        alpha: significanceLevel,
      });

      setResult(response);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Multiple testing analysis failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="analysis-page">
      <div className="page-title">
        <h1>Multiple Testing Correction</h1>
        <p>
          Control false-positive findings when conducting multiple
          hypothesis tests.
        </p>
      </div>

      <div className="designer-card">
        <h3>Analysis Configuration</h3>

        <div className="form-group">
          <label>P-values (comma-separated)</label>
          <textarea
            rows={4}
            value={pValues}
            onChange={(e) => setPValues(e.target.value)}
            placeholder="0.01, 0.03, 0.04, 0.20"
          />
        </div>

        <div className="form-group">
          <label>Significance level (Alpha)</label>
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
          {loading ? "Analyzing..." : "Apply Corrections"}
        </button>

        {error && <p className="sample-error">{error}</p>}
      </div>

      {result && (
        <AnalysisResult
          title="Multiple Testing Results"
          result={result}
        />
      )}

      <div className="designer-card">
        <h3>Available Methods</h3>
        <p><strong>Bonferroni:</strong> Controls family-wise error rate.</p>
        <p><strong>Benjamini-Hochberg:</strong> Controls false discovery rate under its applicable assumptions.</p>
      </div>
    </div>
  );
}

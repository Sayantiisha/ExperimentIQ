

import { useState } from "react";

import { runDiD } from "../services/api";

import {
  TrendingUp,
  LoaderCircle,
  CheckCircle2,
  GitCompareArrows,
} from "lucide-react";

// ==================================================
// SAMPLE DATA
// ==================================================

const sampleData = [
  { treated: 1, post: 0, outcome: 500 },
  { treated: 1, post: 0, outcome: 520 },
  { treated: 1, post: 0, outcome: 510 },
  { treated: 1, post: 0, outcome: 530 },

  { treated: 1, post: 1, outcome: 620 },
  { treated: 1, post: 1, outcome: 640 },
  { treated: 1, post: 1, outcome: 630 },
  { treated: 1, post: 1, outcome: 650 },

  { treated: 0, post: 0, outcome: 480 },
  { treated: 0, post: 0, outcome: 490 },
  { treated: 0, post: 0, outcome: 500 },
  { treated: 0, post: 0, outcome: 510 },

  { treated: 0, post: 1, outcome: 520 },
  { treated: 0, post: 1, outcome: 530 },
  { treated: 0, post: 1, outcome: 520 },
  { treated: 0, post: 1, outcome: 540 },
];

// ==================================================
// MAIN COMPONENT
// ==================================================

export default function DiD() {
  const [dataText, setDataText] = useState(
    JSON.stringify(sampleData, null, 2)
  );

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ==================================================
  // RUN DID ANALYSIS
  // ==================================================

  const runAnalysis = async (event) => {
    event.preventDefault();

    setLoading(true);
    setResult(null);
    setError("");

    try {
      // 1. Parse JSON dataset
      const data = JSON.parse(dataText);

      if (!Array.isArray(data) || data.length < 4) {
        throw new Error(
          "Enter a JSON array containing at least four records."
        );
      }

      // 2. Validate observations
      const valid = data.every(
        (row) =>
          row &&
          typeof row === "object" &&
          !Array.isArray(row) &&
          row.treated !== undefined &&
          row.post !== undefined &&
          row.outcome !== undefined &&
          [0, 1].includes(Number(row.treated)) &&
          [0, 1].includes(Number(row.post)) &&
          Number.isFinite(Number(row.outcome))
      );

      if (!valid) {
        throw new Error(
          "Every record must contain treated (0/1), post (0/1), and numeric outcome fields."
        );
      }

      // 3. Validate all four groups
      const cells = [
        data.filter(
          (r) => Number(r.treated) === 1 && Number(r.post) === 0
        ),
        data.filter(
          (r) => Number(r.treated) === 1 && Number(r.post) === 1
        ),
        data.filter(
          (r) => Number(r.treated) === 0 && Number(r.post) === 0
        ),
        data.filter(
          (r) => Number(r.treated) === 0 && Number(r.post) === 1
        ),
      ];

      if (cells.some((group) => group.length === 0)) {
        throw new Error(
          "All four groups must have at least one observation."
        );
      }

      // 4. Prepare backend payload
      const payload = {
        data: data.map((row) => ({
          treated: Number(row.treated),
          post: Number(row.post),
          outcome: Number(row.outcome),
        })),
        outcome_col: "outcome",
        treatment_col: "treated",
        time_col: "post",
      };

      // 5. Call centralized FastAPI service
      const response = await runDiD(payload);

      // 6. Display backend result
      setResult(response);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.message ||
          "DiD analysis failed. Check the backend and input data."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // USER INTERFACE
  // ==================================================

  return (
    <div className="did-page">
      <div className="page-title">
        <h1>Difference-in-Differences</h1>
        <p>
          Estimate intervention effects using treatment and control
          groups across two time periods.
        </p>
      </div>

      <div className="did-grid">
        <form className="designer-card" onSubmit={runAnalysis}>
          <div className="form-section-heading">
            <GitCompareArrows size={21} />

            <div>
              <h3>DiD Experiment Configuration</h3>
              <p>Enter your treatment and control observations.</p>
            </div>
          </div>

          <div className="form-group">
            <label>Observational Dataset (JSON)</label>

            <textarea
              className="psm-data-input"
              rows="20"
              value={dataText}
              onChange={(event) => setDataText(event.target.value)}
              spellCheck="false"
              required
            />

            <span className="field-hint">
              Required fields: treated, post, outcome.
            </span>
          </div>

          <button
            className="primary-button"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <LoaderCircle size={17} className="loading-icon" />
            ) : (
              <TrendingUp size={17} />
            )}

            {loading
              ? "Calculating Treatment Effect..."
              : "Run DiD Analysis"}
          </button>

          {error && (
            <p className="sample-error">{String(error)}</p>
          )}
        </form>

        <div className="did-side">
          <div className="info-card">
            <div className="info-icon">
              <TrendingUp size={21} />
            </div>

            <h3>Four-Group Design</h3>

            <div className="configuration-row">
              <span>Treatment before</span>
              <strong>treated = 1, post = 0</strong>
            </div>

            <div className="configuration-row">
              <span>Treatment after</span>
              <strong>treated = 1, post = 1</strong>
            </div>

            <div className="configuration-row">
              <span>Control before</span>
              <strong>treated = 0, post = 0</strong>
            </div>

            <div className="configuration-row">
              <span>Control after</span>
              <strong>treated = 0, post = 1</strong>
            </div>
          </div>

          <div className="info-card">
            <h3>DiD Formula</h3>

            <div className="did-formula">
              (Treatment After − Treatment Before)
              <br />
              − (Control After − Control Before)
            </div>
          </div>

          <div className="info-card tip-card">
            <h3>Key Assumption</h3>

            <p>
              Parallel trends: without treatment, the treatment and
              control groups would have followed comparable outcome
              trends. Two time periods alone cannot establish this
              assumption; use pre-treatment periods when available.
            </p>
          </div>
        </div>
      </div>

      {result && (
        <div className="sample-result">
          <div className="result-heading">
            <CheckCircle2 size={21} />
            <h3>Difference-in-Differences Completed</h3>
          </div>

          <p className="result-caption">
            Treatment effect and regression results returned by the backend.
          </p>

          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

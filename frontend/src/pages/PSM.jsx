
import { useState } from "react";
import {
  GitCompareArrows,
  LoaderCircle,
  CheckCircle2,
  Users,
  TrendingUp,
  BarChart3,
} from "lucide-react";

import { runPSM } from "../services/api";

const sampleData = [
  { treatment: 1, outcome: 520, age: 25, prior_spend: 200, visits: 5 },
  { treatment: 1, outcome: 610, age: 30, prior_spend: 250, visits: 7 },
  { treatment: 1, outcome: 580, age: 28, prior_spend: 220, visits: 6 },
  { treatment: 1, outcome: 700, age: 35, prior_spend: 300, visits: 8 },
  { treatment: 1, outcome: 490, age: 24, prior_spend: 180, visits: 4 },
  { treatment: 1, outcome: 650, age: 32, prior_spend: 280, visits: 7 },
  { treatment: 1, outcome: 560, age: 27, prior_spend: 210, visits: 5 },
  { treatment: 1, outcome: 720, age: 38, prior_spend: 320, visits: 9 },
  { treatment: 0, outcome: 450, age: 26, prior_spend: 190, visits: 5 },
  { treatment: 0, outcome: 500, age: 31, prior_spend: 240, visits: 6 },
  { treatment: 0, outcome: 470, age: 29, prior_spend: 230, visits: 6 },
  { treatment: 0, outcome: 530, age: 34, prior_spend: 290, visits: 7 },
  { treatment: 0, outcome: 420, age: 23, prior_spend: 170, visits: 4 },
  { treatment: 0, outcome: 550, age: 33, prior_spend: 270, visits: 7 },
  { treatment: 0, outcome: 460, age: 28, prior_spend: 215, visits: 5 },
  { treatment: 0, outcome: 570, age: 37, prior_spend: 310, visits: 8 },
];

const REQUIRED_COLUMNS = [
  "treatment",
  "outcome",
  "age",
  "prior_spend",
  "visits",
];

// Build histogram bins from propensity scores
function buildHistogram(records, binCount = 10) {
  const bins = Array.from({ length: binCount }, (_, index) => ({
    start: index / binCount,
    treated: 0,
    control: 0,
  }));

  records.forEach((item) => {
    const score = Number(item.propensity_score);
    const treatment = Number(item.treatment);

    if (
      !Number.isFinite(score) ||
      score < 0 ||
      score > 1
    ) {
      return;
    }

    const index = Math.min(
      Math.floor(score * binCount),
      binCount - 1
    );

    if (treatment === 1) {
      bins[index].treated += 1;
    } else if (treatment === 0) {
      bins[index].control += 1;
    }
  });

  return bins;
}

function OverlapChart({ records }) {
  if (!Array.isArray(records) || records.length === 0) {
    return (
      <div className="info-card">
        <p>Propensity score data is not available for this chart.</p>
      </div>
    );
  }

  const bins = buildHistogram(records);
  const maxCount = Math.max(
    1,
    ...bins.map((bin) =>
      Math.max(bin.treated, bin.control)
    )
  );

  const chartWidth = 720;
  const chartHeight = 300;
  const left = 55;
  const right = 20;
  const top = 25;
  const bottom = 55;

  const plotWidth = chartWidth - left - right;
  const plotHeight = chartHeight - top - bottom;
  const groupWidth = plotWidth / bins.length;
  const barWidth = groupWidth * 0.34;

  return (
    <div className="info-card psm-chart-card">
      <div className="form-section-heading">
        <BarChart3 size={21} />
        <div>
          <h3>Propensity Score Overlap</h3>
          <p>
            Distribution of estimated scores across both groups.
          </p>
        </div>
      </div>

      <div style={{ width: "100%", overflowX: "auto" }}>
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          role="img"
          aria-label="Histogram comparing propensity scores for treatment and control groups"
          style={{
            width: "100%",
            minWidth: "420px",
            height: "auto",
            display: "block",
          }}
        >
          {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
            const y = top + plotHeight * (1 - fraction);

            return (
              <g key={fraction}>
                <line
                  x1={left}
                  y1={y}
                  x2={chartWidth - right}
                  y2={y}
                  stroke="currentColor"
                  opacity="0.13"
                  strokeDasharray="4 4"
                />
                <text
                  x={left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="currentColor"
                >
                  {Math.round(maxCount * fraction)}
                </text>
              </g>
            );
          })}

          {bins.map((bin, index) => {
            const x = left + index * groupWidth;
            const treatedHeight =
              (bin.treated / maxCount) * plotHeight;
            const controlHeight =
              (bin.control / maxCount) * plotHeight;

            return (
              <g key={index}>
                <rect
                  x={x + groupWidth * 0.12}
                  y={top + plotHeight - treatedHeight}
                  width={barWidth}
                  height={treatedHeight}
                  rx="3"
                  fill="#6366f1"
                  opacity="0.85"
                />

                <rect
                  x={x + groupWidth * 0.53}
                  y={top + plotHeight - controlHeight}
                  width={barWidth}
                  height={controlHeight}
                  rx="3"
                  fill="#14b8a6"
                  opacity="0.85"
                />

                <text
                  x={x + groupWidth / 2}
                  y={top + plotHeight + 20}
                  textAnchor="middle"
                  fontSize="10"
                  fill="currentColor"
                >
                  {bin.start.toFixed(1)}
                </text>
              </g>
            );
          })}

          <line
            x1={left}
            y1={top + plotHeight}
            x2={chartWidth - right}
            y2={top + plotHeight}
            stroke="currentColor"
            opacity="0.5"
          />

          <text
            x={chartWidth / 2}
            y={chartHeight - 8}
            textAnchor="middle"
            fontSize="12"
            fill="currentColor"
          >
            Propensity Score
          </text>

          <text
            x="14"
            y={chartHeight / 2}
            transform={`rotate(-90 14 ${chartHeight / 2})`}
            textAnchor="middle"
            fontSize="12"
            fill="currentColor"
          >
            Number of observations
          </text>
        </svg>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "24px",
          flexWrap: "wrap",
          marginTop: "12px",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <span style={{
            width: 12,
            height: 12,
            background: "#6366f1",
            borderRadius: 3,
          }} />
          Treatment Group
        </span>

        <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <span style={{
            width: 12,
            height: 12,
            background: "#14b8a6",
            borderRadius: 3,
          }} />
          Control Group
        </span>
      </div>
    </div>
  );
}

export default function PSM() {
  const [dataText, setDataText] = useState(
    JSON.stringify(sampleData, null, 2)
  );

  const [caliper, setCaliper] = useState("0.2");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validateDataset = (parsedData) => {
    if (!Array.isArray(parsedData) || parsedData.length < 4) {
      throw new Error(
        "Dataset must contain at least four observations."
      );
    }

    const cleanedData = parsedData.map((row, index) => {
      if (!row || typeof row !== "object" || Array.isArray(row)) {
        throw new Error(`Invalid record at row ${index + 1}.`);
      }

      const cleanedRow = {};

      for (const column of REQUIRED_COLUMNS) {
        if (
          row[column] === undefined ||
          row[column] === null ||
          String(row[column]).trim() === ""
        ) {
          throw new Error(
            `Missing value for "${column}" at row ${index + 1}.`
          );
        }

        const value = Number(row[column]);

        if (!Number.isFinite(value)) {
          throw new Error(
            `Invalid numeric value for "${column}" at row ${index + 1}.`
          );
        }

        cleanedRow[column] = value;
      }

      if (![0, 1].includes(cleanedRow.treatment)) {
        throw new Error(
          `Treatment must be 0 or 1 at row ${index + 1}.`
        );
      }

      return cleanedRow;
    });

    const treated = cleanedData.filter(
      (row) => row.treatment === 1
    );
    const control = cleanedData.filter(
      (row) => row.treatment === 0
    );

    if (treated.length < 2 || control.length < 2) {
      throw new Error(
        "At least two treated and two control observations are required."
      );
    }

    return cleanedData;
  };

  const runMatching = async (event) => {
    event.preventDefault();

    setError("");
    setResult(null);

    try {
      const parsedData = JSON.parse(dataText);
      const cleanedData = validateDataset(parsedData);
      const caliperValue = Number(caliper);

      if (
        !Number.isFinite(caliperValue) ||
        caliperValue < 0.01 ||
        caliperValue > 2
      ) {
        throw new Error("Caliper must be between 0.01 and 2.");
      }

      const payload = {
        data: cleanedData,
        treatment_col: "treatment",
        outcome_col: "outcome",
        covariate_cols: ["age", "prior_spend", "visits"],
        caliper: caliperValue,
      };

      setLoading(true);

      const response = await runPSM(payload);
      setResult(response);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail.map((item) => item.msg || JSON.stringify(item)).join(", ")
            : err.message || "Propensity Score Matching failed."
      );
    } finally {
      setLoading(false);
    }
  };

  // Support the backend response structure
  const analysis = result?.result || result || {};
  const balance = result?.balance_report || {};
  const covariates = balance?.covariates || [];
  const scoreRecords = analysis?.propensity_scores || [];

  const att = analysis?.att;
  const matchedPairs = analysis?.matched_pairs;
  const treatedCount = analysis?.treated_count;
  const controlCount = analysis?.control_count;

  return (
    <div className="psm-page">
      <div className="page-title">
        <h1>Propensity Score Matching</h1>
        <p>
          Estimate treatment effects by matching similar treated
          and control observations.
        </p>
      </div>

      <div className="psm-grid">
        <form className="designer-card" onSubmit={runMatching}>
          <div className="form-section-heading">
            <GitCompareArrows size={21} />
            <div>
              <h3>Matching Configuration</h3>
              <p>Enter your observational dataset in JSON format.</p>
            </div>
          </div>

          <div className="form-group">
            <label>Observational Dataset (JSON)</label>
            <textarea
              className="psm-data-input"
              rows="18"
              value={dataText}
              onChange={(event) => setDataText(event.target.value)}
              spellCheck="false"
              required
            />
            <span className="field-hint">
              Required fields: treatment, outcome, age, prior_spend, visits.
            </span>
          </div>

          <div className="form-group">
            <label>Matching Caliper</label>
            <input
              type="number"
              min="0.01"
              max="2"
              step="0.01"
              value={caliper}
              onChange={(event) => setCaliper(event.target.value)}
              required
            />
            <span className="field-hint">
              Default: 0.2. Passed to the backend matching algorithm.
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
              <GitCompareArrows size={17} />
            )}
            {loading ? "Matching Observations..." : "Run Propensity Matching"}
          </button>

          {error && <p className="sample-error">{error}</p>}
        </form>

        <div className="psm-side">
          <div className="info-card">
            <div className="info-icon">
              <Users size={21} />
            </div>
            <h3>Matching Variables</h3>
            <div className="configuration-row">
              <span>Treatment Variable</span>
              <strong>treatment</strong>
            </div>
            <div className="configuration-row">
              <span>Outcome Variable</span>
              <strong>outcome</strong>
            </div>
            <div className="configuration-row">
              <span>Covariates</span>
              <strong>3 variables</strong>
            </div>
          </div>

          <div className="info-card">
            <h3>How PSM Works</h3>
            <p>1. Estimate propensity scores using logistic regression.</p>
            <p>2. Match treated observations with similar controls.</p>
            <p>3. Compare matched outcomes to estimate the ATT.</p>
          </div>

          <div className="info-card tip-card">
            <h3>Important Assumption</h3>
            <p>
              Matching controls only for measured covariates.
              Unmeasured confounding can still bias the estimated
              treatment effect. Always examine overlap and balance.
            </p>
          </div>
        </div>
      </div>

      {result && (
        <div className="sample-result">
          <div className="result-heading">
            <CheckCircle2 size={21} />
            <h3>Propensity Matching Completed</h3>
          </div>

          <p className="result-caption">
            Matching results and diagnostics.
          </p>

          <div className="psm-grid">
            <div className="info-card">
              <TrendingUp size={22} />
              <p>Average Treatment Effect on Treated (ATT)</p>
              <h2>
                {Number.isFinite(Number(att))
                  ? Number(att).toFixed(3)
                  : "Not available"}
              </h2>
            </div>

            <div className="info-card">
              <Users size={22} />
              <p>Matched Pairs</p>
              <h2>{matchedPairs ?? "Not available"}</h2>
              <span>
                Treated: {treatedCount ?? "—"} | Control: {controlCount ?? "—"}
              </span>
            </div>
          </div>

          <OverlapChart records={scoreRecords} />

          <div className="info-card">
            <h3>Covariate Balance Diagnostics</h3>

            {covariates.length > 0 ? (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left", padding: 10 }}>Covariate</th>
                      <th style={{ padding: 10 }}>SMD Before</th>
                      <th style={{ padding: 10 }}>SMD After</th>
                      <th style={{ padding: 10 }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {covariates.map((item) => (
                      <tr key={item.covariate}>
                        <td style={{ padding: 10 }}>
                          {item.covariate}
                        </td>
                        <td style={{ padding: 10, textAlign: "center" }}>
                          {Number(item.smd_before).toFixed(4)}
                        </td>
                        <td style={{ padding: 10, textAlign: "center" }}>
                          {Number(item.smd_after).toFixed(4)}
                        </td>
                        <td style={{ padding: 10, textAlign: "center" }}>
                          {item.balanced ? "Balanced" : "Needs review"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>Covariate balance details are not available.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

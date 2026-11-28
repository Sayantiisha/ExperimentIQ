
import { useState } from "react";
import {
  GitCompareArrows,
  LoaderCircle,
  CheckCircle2,
  Users,
} from "lucide-react";

import { runPSM } from "../services/api";

// Sample observational dataset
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

export default function PSM() {
  const [dataText, setDataText] = useState(
    JSON.stringify(sampleData, null, 2)
  );

  const [caliper, setCaliper] = useState("0.2");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Validate and prepare observational data
  const validateDataset = (parsedData) => {
    if (!Array.isArray(parsedData) || parsedData.length < 4) {
      throw new Error(
        "Dataset must be a JSON array containing at least four observations."
      );
    }

    const cleanedData = parsedData.map((row, index) => {
      if (
        !row ||
        typeof row !== "object" ||
        Array.isArray(row)
      ) {
        throw new Error(
          `Invalid record at row ${index + 1}. Each record must be an object.`
        );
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

  // Run Propensity Score Matching
  const runMatching = async (event) => {
    event.preventDefault();

    setError("");
    setResult(null);

    let parsedData;
    let cleanedData;

    try {
      parsedData = JSON.parse(dataText);
      cleanedData = validateDataset(parsedData);

      const caliperValue = Number(caliper);

      if (
        !Number.isFinite(caliperValue) ||
        caliperValue < 0.01 ||
        caliperValue > 2
      ) {
        throw new Error(
          "Caliper must be between 0.01 and 2."
        );
      }

      const payload = {
        data: cleanedData,
        treatment_col: "treatment",
        outcome_col: "outcome",
        covariate_cols: [
          "age",
          "prior_spend",
          "visits",
        ],
        caliper: caliperValue,
      };

      setLoading(true);

      // Send request to FastAPI backend
      const response = await runPSM(payload);

      // The API service should return response.data
      setResult(response);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail
                .map((item) => item.msg || JSON.stringify(item))
                .join(", ")
            : err.message || "Propensity Score Matching failed."
      );
    } finally {
      setLoading(false);
    }
  };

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
        <form
          className="designer-card"
          onSubmit={runMatching}
        >
          <div className="form-section-heading">
            <GitCompareArrows size={21} />

            <div>
              <h3>Matching Configuration</h3>
              <p>
                Enter your observational dataset in JSON format.
              </p>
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
              Required fields: treatment, outcome, age,
              prior_spend, visits.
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
              onChange={(event) =>
                setCaliper(event.target.value)
              }
              required
            />

            <span className="field-hint">
              Default: 0.2. This value is passed to the
              backend matching algorithm.
            </span>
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
              <GitCompareArrows size={17} />
            )}

            {loading
              ? "Matching Observations..."
              : "Run Propensity Matching"}
          </button>

          {error && (
            <p className="sample-error">
              {error}
            </p>
          )}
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

            <p>
              1. Estimate propensity scores using logistic regression.
            </p>

            <p>
              2. Match treated observations with similar controls.
            </p>

            <p>
              3. Compare matched outcomes to estimate the ATT.
            </p>
          </div>

          <div className="info-card tip-card">
            <h3>Important Assumption</h3>

            <p>
              Matching controls only for measured covariates.
              Unmeasured confounding can still bias the estimated
              treatment effect. Always examine overlap and
              covariate balance.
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
            Matching results and diagnostics returned by the backend.
          </p>

          <pre>
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}


import { useState } from "react";
import {
  Activity,
  LoaderCircle,
  CheckCircle2,
  GitBranch,
} from "lucide-react";

import { runSyntheticControl } from "../services/api";

// Sample balanced panel dataset
const sampleData = [
  { unit: "California", time: 1, outcome: 100 },
  { unit: "California", time: 2, outcome: 105 },
  { unit: "California", time: 3, outcome: 110 },
  { unit: "California", time: 4, outcome: 115 },
  { unit: "California", time: 5, outcome: 125 },
  { unit: "California", time: 6, outcome: 130 },

  { unit: "State_A", time: 1, outcome: 98 },
  { unit: "State_A", time: 2, outcome: 103 },
  { unit: "State_A", time: 3, outcome: 108 },
  { unit: "State_A", time: 4, outcome: 113 },
  { unit: "State_A", time: 5, outcome: 116 },
  { unit: "State_A", time: 6, outcome: 119 },

  { unit: "State_B", time: 1, outcome: 102 },
  { unit: "State_B", time: 2, outcome: 106 },
  { unit: "State_B", time: 3, outcome: 111 },
  { unit: "State_B", time: 4, outcome: 116 },
  { unit: "State_B", time: 5, outcome: 120 },
  { unit: "State_B", time: 6, outcome: 124 },

  { unit: "State_C", time: 1, outcome: 97 },
  { unit: "State_C", time: 2, outcome: 104 },
  { unit: "State_C", time: 3, outcome: 109 },
  { unit: "State_C", time: 4, outcome: 114 },
  { unit: "State_C", time: 5, outcome: 118 },
  { unit: "State_C", time: 6, outcome: 122 },
];

export default function SyntheticControl() {
  const [dataText, setDataText] = useState(
    JSON.stringify(sampleData, null, 2)
  );

  const [treatedUnit, setTreatedUnit] = useState("California");
  const [interventionTime, setInterventionTime] = useState("5");

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Validate and prepare panel dataset
  const validateDataset = (parsedData) => {
    if (!Array.isArray(parsedData) || parsedData.length < 6) {
      throw new Error(
        "Dataset must be a JSON array containing at least six observations."
      );
    }

    const cleanedData = parsedData.map((row, index) => {
      if (
        !row ||
        typeof row !== "object" ||
        Array.isArray(row)
      ) {
        throw new Error(
          `Invalid record at row ${index + 1}.`
        );
      }

      const unit =
        typeof row.unit === "string" ? row.unit.trim() : "";

      const time = Number(row.time);
      const outcome = Number(row.outcome);

      if (!unit) {
        throw new Error(
          `Missing unit name at row ${index + 1}.`
        );
      }

      if (
        row.time === undefined ||
        row.time === null ||
        String(row.time).trim() === "" ||
        !Number.isFinite(time)
      ) {
        throw new Error(
          `Invalid time value at row ${index + 1}.`
        );
      }

      if (
        row.outcome === undefined ||
        row.outcome === null ||
        String(row.outcome).trim() === "" ||
        !Number.isFinite(outcome)
      ) {
        throw new Error(
          `Invalid outcome value at row ${index + 1}.`
        );
      }

      return {
        unit,
        time,
        outcome,
      };
    });

    const units = [
      ...new Set(cleanedData.map((row) => row.unit)),
    ];

    const times = [
      ...new Set(cleanedData.map((row) => row.time)),
    ].sort((a, b) => a - b);

    if (units.length < 3) {
      throw new Error(
        "At least three units are required: one treated unit and two donor units."
      );
    }

    if (times.length < 2) {
      throw new Error(
        "At least two time periods are required."
      );
    }

    // Check duplicate unit-time combinations
    const observedPairs = new Set();

    for (const row of cleanedData) {
      const pairKey = JSON.stringify([row.unit, row.time]);

      if (observedPairs.has(pairKey)) {
        throw new Error(
          `Duplicate observation found for unit "${row.unit}" at time ${row.time}.`
        );
      }

      observedPairs.add(pairKey);
    }

    // Check balanced panel
    const expectedObservations = units.length * times.length;

    if (cleanedData.length !== expectedObservations) {
      throw new Error(
        "The dataset must be a balanced panel. Every unit must have an observation for every time period."
      );
    }

    for (const unit of units) {
      const unitTimes = cleanedData
        .filter((row) => row.unit === unit)
        .map((row) => row.time);

      if (
        unitTimes.length !== times.length ||
        times.some((time) => !unitTimes.includes(time))
      ) {
        throw new Error(
          `Unit "${unit}" has missing time-period observations.`
        );
      }
    }

    return {
      cleanedData,
      units,
      times,
    };
  };

  // Run Synthetic Control Analysis
  const runAnalysis = async (event) => {
    event.preventDefault();

    setError("");
    setResult(null);

    let parsedData;
    let cleanedData;
    let units;
    let times;

    try {
      parsedData = JSON.parse(dataText);

      const validated = validateDataset(parsedData);

      cleanedData = validated.cleanedData;
      units = validated.units;
      times = validated.times;

      const selectedUnit = treatedUnit.trim();

      if (!selectedUnit) {
        throw new Error("Please enter the treated unit name.");
      }

      // Match unit name without case sensitivity
      const matchedUnit = units.find(
        (unit) =>
          unit.toLowerCase() === selectedUnit.toLowerCase()
      );

      if (!matchedUnit) {
        throw new Error(
          `Treated unit "${selectedUnit}" was not found. Available units: ${units.join(", ")}`
        );
      }

      const intervention = Number(interventionTime);

      if (
        interventionTime.trim() === "" ||
        !Number.isFinite(intervention)
      ) {
        throw new Error(
          "Please enter a valid numeric intervention time."
        );
      }

      if (!times.some((time) => time < intervention)) {
        throw new Error(
          "At least one pre-intervention period is required."
        );
      }

      if (!times.some((time) => time >= intervention)) {
        throw new Error(
          "At least one post-intervention period is required."
        );
      }

      const payload = {
        data: cleanedData,
        unit_col: "unit",
        time_col: "time",
        outcome_col: "outcome",
        treated_unit: matchedUnit,
        intervention_time: intervention,
      };

      setLoading(true);

      // Send request to FastAPI backend
      const response = await runSyntheticControl(payload);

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
            : err.message || "Synthetic Control analysis failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const unitsCount = (() => {
    try {
      const data = JSON.parse(dataText);

      if (!Array.isArray(data)) return 0;

      return new Set(
        data
          .filter((row) => row && typeof row.unit === "string")
          .map((row) => row.unit.trim())
          .filter(Boolean)
      ).size;
    } catch {
      return 0;
    }
  })();

  return (
    <div className="synthetic-page">
      <div className="page-title">
        <h1>Synthetic Control Analysis</h1>

        <p>
          Construct a weighted synthetic comparison to estimate
          intervention effects.
        </p>
      </div>

      <div className="synthetic-grid">
        <form
          className="designer-card"
          onSubmit={runAnalysis}
        >
          <div className="form-section-heading">
            <GitBranch size={21} />

            <div>
              <h3>Model Configuration</h3>
              <p>
                Define your treated unit and intervention period.
              </p>
            </div>
          </div>

          <div className="form-group">
            <label>Observational Panel Dataset (JSON)</label>

            <textarea
              className="psm-data-input"
              rows="20"
              value={dataText}
              onChange={(event) =>
                setDataText(event.target.value)
              }
              spellCheck="false"
              required
            />

            <span className="field-hint">
              Required fields: unit, time, outcome.
              Dataset must be a balanced panel.
            </span>
          </div>

          <div className="form-group">
            <label>Treated Unit</label>

            <input
              type="text"
              value={treatedUnit}
              onChange={(event) =>
                setTreatedUnit(event.target.value)
              }
              placeholder="Example: California"
              required
            />
          </div>

          <div className="form-group">
            <label>Intervention Time</label>

            <input
              type="number"
              value={interventionTime}
              onChange={(event) =>
                setInterventionTime(event.target.value)
              }
              required
            />

            <span className="field-hint">
              Periods before this value are pre-intervention.
              This period and later periods are post-intervention.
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
              <Activity size={17} />
            )}

            {loading
              ? "Building Synthetic Control..."
              : "Run Synthetic Control"}
          </button>

          {error && (
            <p className="sample-error">
              {error}
            </p>
          )}
        </form>

        <div className="synthetic-side">
          <div className="info-card">
            <div className="info-icon">
              <GitBranch size={21} />
            </div>

            <h3>Model Structure</h3>

            <div className="configuration-row">
              <span>Treated Unit</span>
              <strong>{treatedUnit || "Not selected"}</strong>
            </div>

            <div className="configuration-row">
              <span>Intervention Time</span>
              <strong>{interventionTime || "Not selected"}</strong>
            </div>

            <div className="configuration-row">
              <span>Available Units</span>
              <strong>{unitsCount}</strong>
            </div>

            <div className="configuration-row">
              <span>Donor Units</span>
              <strong>{Math.max(0, unitsCount - 1)}</strong>
            </div>
          </div>

          <div className="info-card">
            <h3>How It Works</h3>

            <p>1. Select the treated unit.</p>
            <p>2. Fit donor weights using pre-intervention outcomes.</p>
            <p>3. Construct the synthetic comparison.</p>
            <p>4. Estimate the post-intervention gap.</p>
          </div>

          <div className="info-card tip-card">
            <h3>Important Assumptions</h3>

            <p>
              The donor pool must be suitable, pre-intervention
              fit should be credible, and spillovers should not
              contaminate donor units. Placebo tests and
              sensitivity checks are useful for assessing robustness.
            </p>
          </div>
        </div>
      </div>

      {result && (
        <div className="sample-result">
          <div className="result-heading">
            <CheckCircle2 size={21} />

            <h3>Synthetic Control Completed</h3>
          </div>

          <p className="result-caption">
            Donor weights, pre-intervention fit, and treatment
            effects returned by the backend.
          </p>

          <pre>
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

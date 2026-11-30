

import React from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

function formatValue(value) {
  if (value === null || value === undefined) return "N/A";

  if (typeof value === "number") {
    return Number.isFinite(value) ? value.toFixed(4) : String(value);
  }

  if (typeof value === "object") {
    return JSON.stringify(value, null, 2);
  }

  return String(value);
}

export default function AnalysisResult({ title = "Analysis Result", result }) {
  if (!result) return null;

  return (
    <section className="analysis-result">
      <div className="result-heading">
        <CheckCircle2 size={20} />
        <h3>{title}</h3>
      </div>

      {typeof result === "object" && !Array.isArray(result) ? (
        <div className="result-content">
          {Object.entries(result).map(([key, value]) => (
            <div className="result-row" key={key}>
              <strong>
                {key.replaceAll("_", " ")}
              </strong>

              <span>{formatValue(value)}</span>
            </div>
          ))}
        </div>
      ) : (
        <pre>{formatValue(result)}</pre>
      )}
    </section>
  );
}

// import { CheckCircle2, AlertCircle, BarChart3 } from "lucide-react";

// function formatLabel(key) {
//   return key
//     .replaceAll("_", " ")
//     .replace(/\b\w/g, (char) => char.toUpperCase());
// }

// function formatValue(value) {
//   if (typeof value === "number") {
//     return Number(value.toFixed(4)).toString();
//   }

//   if (typeof value === "boolean") {
//     return value ? "Yes" : "No";
//   }

//   if (value === null || value === undefined) {
//     return "N/A";
//   }

//   if (Array.isArray(value)) {
//     return `${value.length} records`;
//   }

//   if (typeof value === "object") {
//     return JSON.stringify(value, null, 2);
//   }

//   return String(value);
// }

// function findPValue(data) {
//   for (const [key, value] of Object.entries(data)) {
//     if (
//       key.toLowerCase().includes("p_value") &&
//       typeof value === "number"
//     ) {
//       return value;
//     }
//   }

//   return null;
// }

// export default function AnalysisResult({
//   title = "Analysis Results",
//   result,
// }) {
//   if (!result) return null;

//   const pValue = findPValue(result);
//   const isSignificant =
//     pValue !== null && pValue < 0.05;

//   return (
//     <div className="analysis-result">
//       <div className="analysis-result-header">
//         <div className="info-icon">
//           <BarChart3 size={22} />
//         </div>

//         <div>
//           <h3>{title}</h3>
//           <p>Backend analysis response</p>
//         </div>
//       </div>

//       {pValue !== null && (
//         <div className="analysis-significance">
//           {isSignificant ? (
//             <CheckCircle2 size={20} />
//           ) : (
//             <AlertCircle size={20} />
//           )}

//           <div>
//             <strong>
//               {isSignificant
//                 ? "Statistically significant"
//                 : "Not statistically significant"}
//             </strong>

//             <p>
//               P-value: {formatValue(pValue)} · Reference alpha: 0.05
//             </p>
//           </div>
//         </div>
//       )}

//       <div className="analysis-result-grid">
//         {Object.entries(result).map(([key, value]) => (
//           <div className="analysis-result-item" key={key}>
//             <span>{formatLabel(key)}</span>

//             <strong>
//               {typeof value === "object" && value !== null
//                 ? Array.isArray(value)
//                   ? `${value.length} records`
//                   : "Structured data"
//                 : formatValue(value)}
//             </strong>
//           </div>
//         ))}
//       </div>

//       <details className="analysis-raw">
//         <summary>View complete JSON response</summary>
//         <pre>{JSON.stringify(result, null, 2)}</pre>
//       </details>
//     </div>
//   );
// }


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
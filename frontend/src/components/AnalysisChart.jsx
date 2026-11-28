
// import Plot from "react-plotly.js";

// export default function AnalysisChart({
//   title = "Analysis Visualization",
//   labels = [],
//   values = [],
//   chartType = "bar",
//   xLabel = "Category",
//   yLabel = "Value",
// }) {
//   const validData =
//     Array.isArray(labels) &&
//     Array.isArray(values) &&
//     labels.length > 0 &&
//     labels.length === values.length &&
//     values.every((value) => Number.isFinite(Number(value)));

//   if (!validData) {
//     return (
//       <div className="chart-card">
//         <h3>{title}</h3>
//         <p className="result-caption">
//           Visualization data is not available yet.
//         </p>
//       </div>
//     );
//   }

//   const trace = {
//     type: chartType === "pie" ? "pie" : chartType,
//     labels: chartType === "pie" ? labels : undefined,
//     values: chartType === "pie" ? values : undefined,
//     x: chartType === "pie" ? undefined : labels,
//     y: chartType === "pie" ? undefined : values,
//     mode: chartType === "line" ? "lines+markers" : undefined,
//     textinfo: chartType === "pie" ? "label+percent" : undefined,
//   };

//   return (
//     <div className="chart-card">
//       <h3>{title}</h3>

//       <Plot
//         data={[trace]}
//         layout={{
//           autosize: true,
//           height: 320,
//           margin: { t: 20, b: 55, l: 55, r: 20 },
//           xaxis: { title: xLabel },
//           yaxis: { title: yLabel },
//         }}
//         config={{
//           responsive: true,
//           displayModeBar: false,
//         }}
//         style={{ width: "100%" }}
//         useResizeHandler
//       />
//     </div>
//   );
// }


import React from "react";
import Plot from "react-plotly.js";

export default function AnalysisChart({
  title = "Analysis Chart",
  labels = [],
  values = [],
  chartType = "bar",
  yLabel = "Value",
}) {
  if (!Array.isArray(labels) || !Array.isArray(values)) {
    return null;
  }

  if (labels.length === 0 || values.length === 0) {
    return null;
  }

  return (
    <div className="analysis-chart">
      <h3>{title}</h3>

      <Plot
        data={[
          {
            x: labels,
            y: values,
            type: chartType,
            mode: chartType === "line" ? "lines+markers" : undefined,
            marker: { opacity: 0.85 },
          },
        ]}
        layout={{
          autosize: true,
          height: 350,
          title: { text: title },
          xaxis: { title: "Group" },
          yaxis: { title: yLabel },
          margin: { t: 50, l: 60, r: 25, b: 60 },
        }}
        config={{
          responsive: true,
          displaylogo: false,
        }}
        style={{ width: "100%" }}
        useResizeHandler
      />
    </div>
  );
}
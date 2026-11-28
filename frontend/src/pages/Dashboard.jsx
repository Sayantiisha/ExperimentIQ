
import { useEffect, useState } from "react";
import Plot from "react-plotly.js";
import {
  FlaskConical,
  CheckCircle2,
  PlayCircle,
  Clock,
} from "lucide-react";

import { getExperiments, getExperimentMetrics } from "../services/experimentStore";

export default function Dashboard() {
  const [experiments, setExperiments] = useState([]);
  const [metrics, setMetrics] = useState({
    totalExperiments: 0,
    completedExperiments: 0,
    runningExperiments: 0,
    plannedExperiments: 0,
  });

  useEffect(() => {
    const loadExperiments = () => {
      const stored = getExperiments();
      setExperiments(stored);
      setMetrics(getExperimentMetrics(stored));
    };

    loadExperiments();

    window.addEventListener("storage", loadExperiments);

    return () => {
      window.removeEventListener("storage", loadExperiments);
    };
  }, []);

  const cards = [
    {
      title: "Total Experiments",
      value: metrics.totalExperiments,
      icon: FlaskConical,
    },
    {
      title: "Completed",
      value: metrics.completedExperiments,
      icon: CheckCircle2,
    },
    {
      title: "Running",
      value: metrics.runningExperiments,
      icon: PlayCircle,
    },
    {
      title: "Planned",
      value: metrics.plannedExperiments,
      icon: Clock,
    },
  ];

  const statusLabels = ["Completed", "Running", "Planned"];

  const statusValues = [
    metrics.completedExperiments,
    metrics.runningExperiments,
    metrics.plannedExperiments,
  ];

  return (
    <div className="dashboard-page">
      <div className="page-title">
        <h1>ExperimentIQ Dashboard</h1>
        <p>
          Monitor your experiments and experimentation workflow.
        </p>
      </div>

      <div className="dashboard-stats">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="stat-card" key={card.title}>
              <div className="stat-card-icon">
                <Icon size={21} />
              </div>

              <div>
                <p>{card.title}</p>
                <h2>{card.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-chart-grid">
        <div className="designer-card">
          <h3>Experiment Status</h3>

          <Plot
            data={[
              {
                type: "pie",
                labels: statusLabels,
                values: statusValues,
                hole: 0.55,
                textinfo: "label+value",
              },
            ]}
            layout={{
              autosize: true,
              height: 300,
              margin: { t: 15, b: 15, l: 15, r: 15 },
              showlegend: true,
            }}
            config={{ responsive: true, displayModeBar: false }}
            style={{ width: "100%" }}
            useResizeHandler
          />
        </div>

        <div className="designer-card">
          <h3>Experiment Overview</h3>

          <div className="configuration-row">
            <span>Total experiments</span>
            <strong>{metrics.totalExperiments}</strong>
          </div>

          <div className="configuration-row">
            <span>Completed experiments</span>
            <strong>{metrics.completedExperiments}</strong>
          </div>

          <div className="configuration-row">
            <span>Running experiments</span>
            <strong>{metrics.runningExperiments}</strong>
          </div>

          <div className="configuration-row">
            <span>Planned experiments</span>
            <strong>{metrics.plannedExperiments}</strong>
          </div>
        </div>
      </div>

      <div className="designer-card recent-experiments">
        <h3>Recent Experiments</h3>

        {experiments.length === 0 ? (
          <p className="result-caption">
            No experiments created yet. Visit Experiment Designer to
            create your first experiment.
          </p>
        ) : (
          <div className="table-scroll">
            <table className="data-preview-table">
              <thead>
                <tr>
                  <th>Experiment</th>
                  <th>Method</th>
                  <th>Metric</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {experiments.slice(0, 8).map((experiment) => (
                  <tr key={experiment.id}>
                    <td>{experiment.name}</td>
                    <td>{experiment.method}</td>
                    <td>{experiment.metric}</td>
                    <td>{experiment.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="result-caption">
        Dashboard metrics currently use experiments saved in this browser.
        They are not yet synchronized with a persistent backend database.
      </p>
    </div>
  );
}

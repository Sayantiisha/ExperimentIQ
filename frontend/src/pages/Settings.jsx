
import { Settings as SettingsIcon, Server, ShieldCheck, Info } from "lucide-react";
import { useEffect, useState } from "react";
import { checkBackendHealth } from "../services/api";

export default function Settings() {
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [backendError, setBackendError] = useState("");

  useEffect(() => {
    checkBackendHealth()
      .then((data) => {
        setBackendStatus(data.status || "Connected");
        setBackendError("");
      })
      .catch(() => {
        setBackendStatus("Disconnected");
        setBackendError("Unable to connect to the FastAPI backend.");
      });
  }, []);

  return (
    <div className="settings-page">
      <div className="page-title">
        <h1>Platform Settings</h1>
        <p>ExperimentIQ application configuration and information.</p>
      </div>

      <div className="settings-grid">
        <div className="info-card">
          <div className="info-icon">
            <Server size={22} />
          </div>
          <h3>Backend Configuration</h3>
          <div className="configuration-row">
            <span>API URL</span>
            <strong>127.0.0.1:8000</strong>
          </div>
          <div className="configuration-row">
            <span>Framework</span>
            <strong>FastAPI</strong>
          </div>
          <div className="configuration-row">
            <span>API documentation</span>
            <strong>Swagger / OpenAPI</strong>
          </div>
        </div>

        <div className="info-card">
          <div className="info-icon">
            <ShieldCheck size={22} />
          </div>
          <h3>Analysis Methods</h3>
          <p>Frequentist A/B Testing</p>
          <p>Bayesian A/B Testing</p>
          <p>Propensity Score Matching</p>
          <p>Difference-in-Differences</p>
          <p>Synthetic Control</p>
        </div>

        <div className="info-card">
          <div className="info-icon">
            <Info size={22} />
          </div>
          <h3>About ExperimentIQ</h3>
          <p>
            ExperimentIQ is an experimentation and causal inference
            platform for statistical analysis, treatment effect
            estimation, and evidence-based decision support.
          </p>
          <div className="configuration-row">
            <span>Version</span>
            <strong>1.0.0</strong>
          </div>
          <div className="configuration-row">
            <span>Environment</span>
            <strong>Development</strong>
          </div>
        </div>

        <div className="info-card">
          <div className="info-icon">
            <Server size={22} />
          </div>
          <h3>Live Backend Connection</h3>
          <div className="configuration-row">
            <span>Connection status</span>
            <strong>{backendStatus}</strong>
          </div>

          {backendError && (
            <p className="sample-error">{backendError}</p>
          )}
        </div>
      </div>
    </div>
  );
}

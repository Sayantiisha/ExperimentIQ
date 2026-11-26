
import { useEffect, useState } from "react";
import { checkBackendHealth } from "./api";
import "./App.css";

function App() {
  const [backendStatus, setBackendStatus] = useState("Checking...");

  useEffect(() => {
    async function getHealth() {
      const data = await checkBackendHealth();

      if (data && data.status === "healthy") {
        setBackendStatus("Connected");
      } else {
        setBackendStatus("Disconnected");
      }
    }

    getHealth();
  }, []);

  return (
    <div className="app">
      <h1>ExperimentIQ</h1>

      <p>Experimentation and Causal Inference Platform</p>

      <div className="status-card">
        <h2>Backend Connection</h2>
        <h3>{backendStatus}</h3>
      </div>
    </div>
  );
}

export default App;

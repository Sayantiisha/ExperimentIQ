

import { useState } from "react";
import {
  FlaskConical,
  Users,
  Target,
  CalendarDays,
  Save,
} from "lucide-react";

import { saveExperiment as saveExperimentToStore } from "../services/experimentStore";

const initialForm = {
  name: "",
  description: "",
  method: "A/B Testing",
  hypothesis: "",
  metric: "Conversion Rate",
  traffic: 50,
  startDate: "",
  endDate: "",
};

export default function ExperimentDesigner() {
  const [form, setForm] = useState(initialForm);

  const [savedExperiments, setSavedExperiments] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("experimentiq_experiments") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [message, setMessage] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "traffic" ? Number(value) : value,
    }));

    setMessage("");
  };

  const handleSaveExperiment = (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setMessage("Please enter an experiment name.");
      return;
    }

    if (
      form.startDate &&
      form.endDate &&
      form.endDate < form.startDate
    ) {
      setMessage("End date cannot be earlier than start date.");
      return;
    }

    const newExperiment = {
      ...form,
      id: Date.now(),
      status: "Planned",
      createdAt: new Date().toISOString(),
    };

    try {
      const updated = saveExperimentToStore(newExperiment);

      setSavedExperiments(
        Array.isArray(updated) ? updated : (previous) => [
          newExperiment,
          ...previous,
        ]
      );

      setMessage("Experiment saved successfully!");
      setForm({ ...initialForm });
    } catch (error) {
      console.error("Experiment save failed:", error);
      setMessage("Unable to save experiment. Please try again.");
    }
  };

  return (
    <div className="experiment-page">
      <div className="page-title">
        <div>
          <h1>Experiment Designer</h1>
          <p>
            Design, configure, and organize your research experiments.
          </p>
        </div>
      </div>

      <div className="designer-grid">
        <form
          className="designer-card"
          onSubmit={handleSaveExperiment}
        >
          <div className="form-section-heading">
            <FlaskConical size={20} />
            <div>
              <h3>Experiment Configuration</h3>
              <p>Define the basic details of your experiment.</p>
            </div>
          </div>

          <div className="form-group">
            <label>Experiment Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={updateField}
              placeholder="Example: Checkout Optimization"
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={updateField}
              placeholder="Describe the purpose of this experiment..."
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Statistical Method</label>
            <select
              name="method"
              value={form.method}
              onChange={updateField}
            >
              <option>A/B Testing</option>
              <option>Bayesian Analysis</option>
              <option>Propensity Score Matching</option>
              <option>Difference-in-Differences</option>
              <option>Synthetic Control</option>
            </select>
          </div>

          <div className="form-group">
            <label>Research Hypothesis</label>
            <textarea
              name="hypothesis"
              value={form.hypothesis}
              onChange={updateField}
              placeholder="Example: The new checkout design will increase conversion rate..."
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Primary Success Metric</label>
            <select
              name="metric"
              value={form.metric}
              onChange={updateField}
            >
              <option>Conversion Rate</option>
              <option>Revenue</option>
              <option>Average Order Value</option>
              <option>Retention Rate</option>
              <option>Customer Engagement</option>
            </select>
          </div>

          <div className="form-group">
            <label>
              <Users size={15} />
              Treatment Traffic Allocation: {form.traffic}%
            </label>

            <input
              type="range"
              name="traffic"
              min="10"
              max="90"
              value={form.traffic}
              onChange={updateField}
            />

            <div className="traffic-labels">
              <span>10%</span>
              <span>90%</span>
            </div>
          </div>

          <div className="date-grid">
            <div className="form-group">
              <label>
                <CalendarDays size={14} />
                Start Date
              </label>
              <input
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={updateField}
              />
            </div>

            <div className="form-group">
              <label>
                <CalendarDays size={14} />
                End Date
              </label>
              <input
                type="date"
                name="endDate"
                value={form.endDate}
                onChange={updateField}
              />
            </div>
          </div>

          {message && (
            <p className="form-message">{message}</p>
          )}

          <button type="submit" className="primary-button">
            <Save size={17} />
            Save Experiment
          </button>
        </form>

        <div className="designer-side">
          <div className="info-card">
            <div className="info-icon">
              <Target size={21} />
            </div>
            <h3>Experiment Planning</h3>
            <p>
              Define your research question, choose the correct
              statistical method, and identify the metric that
              determines success.
            </p>
          </div>

          <div className="info-card">
            <h3>Current Configuration</h3>

            <div className="configuration-row">
              <span>Method</span>
              <strong>{form.method}</strong>
            </div>

            <div className="configuration-row">
              <span>Success Metric</span>
              <strong>{form.metric}</strong>
            </div>

            <div className="configuration-row">
              <span>Treatment Traffic</span>
              <strong>{form.traffic}%</strong>
            </div>

            <div className="configuration-row">
              <span>Control Traffic</span>
              <strong>{100 - Number(form.traffic)}%</strong>
            </div>
          </div>

          <div className="info-card tip-card">
            <h3>Research Tip</h3>
            <p>
              Calculate sample size and statistical power before
              starting a randomized experiment. Define your primary
              outcome and analysis plan in advance.
            </p>
          </div>
        </div>
      </div>

      <div className="saved-experiments">
        <h3>Saved Experiments</h3>

        {savedExperiments.length === 0 ? (
          <p className="empty-message">
            No experiments saved yet. Create your first experiment above.
          </p>
        ) : (
          savedExperiments.map((experiment) => (
            <div className="saved-experiment" key={experiment.id}>
              <div>
                <strong>{experiment.name}</strong>
                <p>
                  {experiment.method} · {experiment.metric}
                </p>
              </div>

              <span className="status-badge draft">
                {experiment.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

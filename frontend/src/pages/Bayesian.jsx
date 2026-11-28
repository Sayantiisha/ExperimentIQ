
import { useState } from "react";
import {
  BrainCircuit,
  LoaderCircle,
  CheckCircle2,
  Activity,
} from "lucide-react";

import { runBayesianABTest } from "../services/api";

import AnalysisResult from "../components/AnalysisResult";

import AnalysisChart from "../components/AnalysisChart";

export default function Bayesian() {
  const [form, setForm] = useState({
    successes_a: "100",
    total_a: "1000",
    successes_b: "130",
    total_b: "1000",
    draws: "1000",
    tune: "500",
    random_seed: "42",
  });

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const findProbability = (obj) => {
    if (!obj || typeof obj !== "object") {
      return null;
    }

    for (const [key, value] of Object.entries(obj)) {
      const normalizedKey = key.toLowerCase();

      if (
        typeof value === "number" &&
        normalizedKey.includes("probability") &&
        normalizedKey.includes("better")
      ) {
        return value;
      }

      if (value && typeof value === "object") {
        const nested = findProbability(value);

        if (nested !== null) {
          return nested;
        }
      }
    }

    return null;
  };

  const runBayesianAnalysis = async (event) => {
    event.preventDefault();

    setError("");
    setResult(null);

    const payload = {
      successes_a: Number(form.successes_a),
      total_a: Number(form.total_a),
      successes_b: Number(form.successes_b),
      total_b: Number(form.total_b),
      draws: Number(form.draws),
      tune: Number(form.tune),
      random_seed: Number(form.random_seed),
    };

    // Validate conversion counts
    const {
      successes_a,
      total_a,
      successes_b,
      total_b,
      draws,
      tune,
      random_seed,
    } = payload;

    if (
      !Number.isInteger(successes_a) ||
      !Number.isInteger(total_a) ||
      !Number.isInteger(successes_b) ||
      !Number.isInteger(total_b) ||
      total_a <= 0 ||
      total_b <= 0 ||
      successes_a < 0 ||
      successes_b < 0 ||
      successes_a > total_a ||
      successes_b > total_b
    ) {
      setError(
        "Please enter valid conversion counts. Successes cannot exceed total participants."
      );
      return;
    }

    if (
      !Number.isInteger(draws) ||
      !Number.isInteger(tune) ||
      draws < 500 ||
      tune < 500 ||
      draws > 10000 ||
      tune > 10000
    ) {
      setError(
        "Posterior draws and tuning iterations must be between 500 and 10000."
      );
      return;
    }

    if (!Number.isInteger(random_seed) || random_seed < 0) {
      setError("Random seed must be a non-negative integer.");
      return;
    }

    try {
      setLoading(true);

      // Connect React frontend to FastAPI backend
      const response = await runBayesianABTest(payload);

      setResult(response);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail.map((item) => item.msg || JSON.stringify(item)).join(", ")
            : err.message || "Bayesian analysis failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const probability = findProbability(result);

  const probabilityPercent =
    probability === null
      ? null
      : probability <= 1
        ? probability * 100
        : probability;

  const conversionRateA =
    Number(form.total_a) > 0
      ? (Number(form.successes_a) / Number(form.total_a)) * 100
      : 0;

  const conversionRateB =
    Number(form.total_b) > 0
      ? (Number(form.successes_b) / Number(form.total_b)) * 100
      : 0;

  // return (
  //   <div className="bayesian-page">
  //     <div className="page-title">
  //       <h1>Bayesian A/B Testing</h1>
  //       <p>
  //         Estimate posterior conversion rates and the probability
  //         that treatment B performs better than control A.
  //       </p>
  //     </div>

  //     <div className="bayesian-grid">
  //       <form
  //         className="designer-card"
  //         onSubmit={runBayesianAnalysis}
  //       >
  //         <div className="form-section-heading">
  //           <BrainCircuit size={21} />

  //           <div>
  //             <h3>Bayesian Experiment Configuration</h3>
  //             <p>
  //               Configure control and treatment observations.
  //             </p>
  //           </div>
  //         </div>

  //         <div className="ab-group-card">
  //           <h4>Control Group (A)</h4>

  //           <div className="form-group">
  //             <label>Conversions</label>

  //             <input
  //               type="number"
  //               name="successes_a"
  //               min="0"
  //               value={form.successes_a}
  //               onChange={updateField}
  //               required
  //             />
  //           </div>

  //           <div className="form-group">
  //             <label>Total Participants</label>

  //             <input
  //               type="number"
  //               name="total_a"
  //               min="1"
  //               value={form.total_a}
  //               onChange={updateField}
  //               required
  //             />
  //           </div>

  //           <p>
  //             Conversion Rate: {conversionRateA.toFixed(2)}%
  //           </p>
  //         </div>

  //         <div className="ab-group-card">
  //           <h4>Treatment Group (B)</h4>

  //           <div className="form-group">
  //             <label>Conversions</label>

  //             <input
  //               type="number"
  //               name="successes_b"
  //               min="0"
  //               value={form.successes_b}
  //               onChange={updateField}
  //               required
  //             />
  //           </div>

  //           <div className="form-group">
  //             <label>Total Participants</label>

  //             <input
  //               type="number"
  //               name="total_b"
  //               min="1"
  //               value={form.total_b}
  //               onChange={updateField}
  //               required
  //             />
  //           </div>

  //           <p>
  //             Conversion Rate: {conversionRateB.toFixed(2)}%
  //           </p>
  //         </div>

  //         <div className="form-group">
  //           <label>Posterior Draws</label>

  //           <input
  //             type="number"
  //             name="draws"
  //             min="500"
  //             max="10000"
  //             value={form.draws}
  //             onChange={updateField}
  //             required
  //           />
  //         </div>

  //         <div className="form-group">
  //           <label>Tuning Iterations</label>

  //           <input
  //             type="number"
  //             name="tune"
  //             min="500"
  //             max="10000"
  //             value={form.tune}
  //             onChange={updateField}
  //             required
  //           />
  //         </div>

  //         <div className="form-group">
  //           <label>Random Seed</label>

  //           <input
  //             type="number"
  //             name="random_seed"
  //             min="0"
  //             value={form.random_seed}
  //             onChange={updateField}
  //             required
  //           />
  //         </div>

  //         <button
  //           className="primary-button"
  //           type="submit"
  //           disabled={loading}
  //         >
  //           {loading ? (
  //             <LoaderCircle
  //               size={17}
  //               className="loading-icon"
  //             />
  //           ) : (
  //             <BrainCircuit size={17} />
  //           )}

  //           {loading
  //             ? "Running Bayesian Model..."
  //             : "Run Bayesian Analysis"}
  //         </button>

  //         {error && (
  //           <p className="sample-error">
  //             {error}
  //           </p>
  //         )}
  //       </form>

  //       <div className="bayesian-side">
  //         <div className="info-card">
  //           <div className="info-icon">
  //             <Activity size={21} />
  //           </div>

  //           <h3>Bayesian Method</h3>

  //           <p>
  //             The backend uses a Beta-Binomial model with
  //             independent Beta(1,1) priors for the two
  //             conversion rates.
  //           </p>
  //         </div>

  //         <div className="info-card">
  //           <h3>Model Configuration</h3>

  //           <div className="configuration-row">
  //             <span>Prior Distribution</span>
  //             <strong>Beta(1,1)</strong>
  //           </div>

  //           <div className="configuration-row">
  //             <span>Posterior Draws</span>
  //             <strong>{form.draws}</strong>
  //           </div>

  //           <div className="configuration-row">
  //             <span>Tuning Iterations</span>
  //             <strong>{form.tune}</strong>
  //           </div>

  //           <div className="configuration-row">
  //             <span>Random Seed</span>
  //             <strong>{form.random_seed}</strong>
  //           </div>
  //         </div>

  //         <div className="info-card tip-card">
  //           <h3>How to Interpret</h3>

  //           <p>
  //             A high posterior probability that B exceeds A
  //             provides evidence in favor of treatment B
  //             under the selected model and prior.
  //           </p>
  //         </div>
  //       </div>
  //     </div>

  //     {result && (
  //       <div className="sample-result">
  //         <div className="result-heading">
  //           <CheckCircle2 size={21} />
  //           <h3>Bayesian Analysis Completed</h3>
  //         </div>

  //         {probabilityPercent !== null && (
  //           <div className="bayesian-probability">
  //             <span>
  //               Probability that B is better than A
  //             </span>

  //             <strong>
  //               {probabilityPercent.toFixed(2)}%
  //             </strong>
  //           </div>
  //         )}

  //         <p className="result-caption">
  //           Complete posterior analysis returned by the backend.
  //         </p>

  //         <pre>
  //           {JSON.stringify(result, null, 2)}
  //         </pre>

  //       <AnalysisResult
  //       title="Bayesian A/B Test Results"
  //       result={result}
  //     />
  //       </div>

     
  //     )}


  //     {result && (
  //       <AnalysisChart
  //         title="Observed Conversion Rates"
  //         labels={["Group A", "Group B"]}
  //         values={[
  //           (Number(successesA) / Number(totalA)) * 100,
  //           (Number(successesB) / Number(totalB)) * 100,
  //         ]}
  //         chartType="bar"
  //         yLabel="Conversion Rate (%)"
  //       />
  //     )}
  //   </div>
  // );


  return (
  <div className="bayesian-page">
    <div className="page-title">
      <h1>Bayesian A/B Testing</h1>
      <p>
        Estimate posterior conversion rates and the probability
        that treatment B performs better than control A.
      </p>
    </div>

    <div className="bayesian-grid">
      <form
        className="designer-card"
        onSubmit={runBayesianAnalysis}
      >
        <div className="form-section-heading">
          <BrainCircuit size={21} />

          <div>
            <h3>Bayesian Experiment Configuration</h3>
            <p>Configure control and treatment observations.</p>
          </div>
        </div>

        <div className="ab-group-card">
          <h4>Control Group (A)</h4>

          <div className="form-group">
            <label>Conversions</label>
            <input
              type="number"
              name="successes_a"
              min="0"
              value={form.successes_a}
              onChange={updateField}
              required
            />
          </div>

          <div className="form-group">
            <label>Total Participants</label>
            <input
              type="number"
              name="total_a"
              min="1"
              value={form.total_a}
              onChange={updateField}
              required
            />
          </div>

          <p>Conversion Rate: {conversionRateA.toFixed(2)}%</p>
        </div>

        <div className="ab-group-card">
          <h4>Treatment Group (B)</h4>

          <div className="form-group">
            <label>Conversions</label>
            <input
              type="number"
              name="successes_b"
              min="0"
              value={form.successes_b}
              onChange={updateField}
              required
            />
          </div>

          <div className="form-group">
            <label>Total Participants</label>
            <input
              type="number"
              name="total_b"
              min="1"
              value={form.total_b}
              onChange={updateField}
              required
            />
          </div>

          <p>Conversion Rate: {conversionRateB.toFixed(2)}%</p>
        </div>

        <div className="form-group">
          <label>Posterior Draws</label>
          <input
            type="number"
            name="draws"
            min="500"
            max="10000"
            value={form.draws}
            onChange={updateField}
            required
          />
        </div>

        <div className="form-group">
          <label>Tuning Iterations</label>
          <input
            type="number"
            name="tune"
            min="500"
            max="10000"
            value={form.tune}
            onChange={updateField}
            required
          />
        </div>

        <div className="form-group">
          <label>Random Seed</label>
          <input
            type="number"
            name="random_seed"
            min="0"
            value={form.random_seed}
            onChange={updateField}
            required
          />
        </div>

        <button
          className="primary-button"
          type="submit"
          disabled={loading}
        >
          {loading ? (
            <LoaderCircle size={17} className="loading-icon" />
          ) : (
            <BrainCircuit size={17} />
          )}

          {loading
            ? "Running Bayesian Model..."
            : "Run Bayesian Analysis"}
        </button>

        {error && (
          <p className="sample-error">{error}</p>
        )}
      </form>

      <div className="bayesian-side">
        <div className="info-card">
          <div className="info-icon">
            <Activity size={21} />
          </div>

          <h3>Bayesian Method</h3>
          <p>
            The backend uses a Beta-Binomial model with
            independent Beta(1,1) priors for the two
            conversion rates.
          </p>
        </div>

        <div className="info-card">
          <h3>Model Configuration</h3>

          <div className="configuration-row">
            <span>Prior Distribution</span>
            <strong>Beta(1,1)</strong>
          </div>

          <div className="configuration-row">
            <span>Posterior Draws</span>
            <strong>{form.draws}</strong>
          </div>

          <div className="configuration-row">
            <span>Tuning Iterations</span>
            <strong>{form.tune}</strong>
          </div>

          <div className="configuration-row">
            <span>Random Seed</span>
            <strong>{form.random_seed}</strong>
          </div>
        </div>

        <div className="info-card tip-card">
          <h3>How to Interpret</h3>
          <p>
            A high posterior probability that B exceeds A
            provides evidence in favor of treatment B
            under the selected model and prior.
          </p>
        </div>
      </div>
    </div>

    {result && (
      <div className="sample-result">
        <div className="result-heading">
          <CheckCircle2 size={21} />
          <h3>Bayesian Analysis Completed</h3>
        </div>

        {probabilityPercent !== null && (
          <div className="bayesian-probability">
            <span>Probability that B is better than A</span>
            <strong>{probabilityPercent.toFixed(2)}%</strong>
          </div>
        )}

        <p className="result-caption">
          Complete posterior analysis returned by the backend.
        </p>

        <AnalysisResult
          title="Bayesian A/B Test Results"
          result={result}
        />

        <h3 className="preview-title">Complete API Response</h3>
        <pre>{JSON.stringify(result, null, 2)}</pre>
      </div>
    )}

    {result && (
      <AnalysisChart
        title="Observed Conversion Rates"
        labels={["Group A", "Group B"]}
        values={[
          conversionRateA,
          conversionRateB,
        ]}
        chartType="bar"
        yLabel="Conversion Rate (%)"
      />
    )}
  </div>
);

}

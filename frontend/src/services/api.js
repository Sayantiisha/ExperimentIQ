
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||  "https://experimentiq-uc8n.onrender.com";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
  headers: {
    Accept: "application/json",
  },
});

// Backend health check
export async function checkBackendHealth() {
  const response = await api.get("/health/");
  return response.data;
}

// Statistical analysis APIs
export async function calculateContinuousSampleSize(payload) {
  const response = await api.post(
    "/statistics/sample-size/continuous",
    payload
  );
  return response.data;
}

export async function calculateProportionSampleSize(payload) {
  const response = await api.post(
    "/statistics/sample-size/proportion",
    payload
  );
  return response.data;
}

export async function runMeanABTest(payload) {
  const response = await api.post(
    "/statistics/ab-test/means",
    payload
  );
  return response.data;
}

export async function runProportionABTest(payload) {
  const response = await api.post(
    "/statistics/ab-test/proportions",
    payload
  );
  return response.data;
}

// Causal inference APIs

export const runPSM = async (payload) => {
  const response = await api.post("/causal/psm", payload);
  return response.data;
};



export async function runDiD(payload) {
  const response = await api.post(
    "/causal/difference-in-differences",
    payload
  );

  return response.data;
}



export const runSyntheticControl = async (payload) => {
  const response = await api.post(
    "/causal/synthetic-control",
    payload
  );

  return response.data;
};


// Dataset API
export async function uploadDataset(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/data/upload", formData);
  return response.data;
}

export const runBayesianABTest = async (payload) => {
  const response = await api.post(
    "/statistics/ab-test/bayesian",
    payload
  );

  return response.data;
};


export async function runMultipleTesting(payload) {
  const response = await api.post(
    "/statistics/multiple-testing",
    payload
  );
  return response.data;
}

export async function runSequentialTest(payload) {
  const response = await api.post(
    "/statistics/sequential-test",
    payload
  );
  return response.data;
}

export default api;

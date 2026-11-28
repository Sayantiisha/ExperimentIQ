
const STORAGE_KEY = "experimentiq_uploaded_dataset";

export function saveDataset(dataset) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(dataset));
}

export function getDataset() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function clearDataset() {
  localStorage.removeItem(STORAGE_KEY);
}

export function saveDatasetRows(fileName, rows) {
  const dataset = {
    fileName,
    uploadedAt: new Date().toISOString(),
    rows,
    rowCount: rows.length,
    columns: rows.length ? Object.keys(rows[0]) : [],
  };

  saveDataset(dataset);
  return dataset;
}

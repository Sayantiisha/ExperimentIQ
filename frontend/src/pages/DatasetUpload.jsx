
import { useState, useEffect } from "react";
import {
  Upload,
  FileSpreadsheet,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import Papa from "papaparse";
import { uploadDataset } from "../services/api";

import {
  getDataset,
  saveDatasetRows,
} from "../services/datasetStore";

export default function DatasetUpload() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [savedDataset, setSavedDataset] = useState(null);

  useEffect(() => {
    const dataset = getDataset();
    setSavedDataset(dataset || null);
  }, []);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0] || null;

    setFile(null);
    setResult(null);
    setError("");

    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
      setError("Please select a valid CSV file.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File size must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async (event) => {
    event.preventDefault();

    if (!file) {
      setError("Please select a CSV file first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await uploadDataset(file);

      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,

        complete: (parsed) => {
          if (parsed.errors.length > 0) {
            setError("CSV parsing failed. Please check the file format.");
            setLoading(false);
            return;
          }

          if (!parsed.data.length) {
            setError("The CSV file contains no data rows.");
            setLoading(false);
            return;
          }

          try {
            const dataset = saveDatasetRows(
              file.name,
              parsed.data
            );

            setSavedDataset(dataset);
            setResult(response);
          } catch (storageError) {
            setError(
              "CSV uploaded, but browser storage failed: " +
              storageError.message
            );
          } finally {
            setLoading(false);
          }
        },

        error: () => {
          setError("Unable to read the CSV file.");
          setLoading(false);
        },
      });
    } catch (err) {
      console.error("Dataset upload error:", err);

      setError(
        err.response?.data?.detail ||
        err.message ||
        "Dataset upload failed."
      );

      setLoading(false);
    }
  };

  const preview = result?.preview;

  const rows = Array.isArray(preview)
    ? preview
    : Array.isArray(preview?.data)
      ? preview.data
      : [];

  const columns =
    rows.length > 0
      ? Object.keys(rows[0])
      : Array.isArray(result?.column_names)
        ? result.column_names
        : [];

  const columnCount =
    result?.columns ??
    result?.columns_count ??
    (Array.isArray(result?.column_names)
      ? result.column_names.length
      : "—");

  return (
    <div className="upload-page">

      <div className="page-title">
        <h1>Dataset Upload</h1>
        <p>
          Upload CSV datasets and inspect their structure and data quality.
        </p>
      </div>

      <div className="upload-grid">

        <form
          className="designer-card"
          onSubmit={handleUpload}
        >

          <div className="form-section-heading">
            <FileSpreadsheet size={22} />

            <div>
              <h3>Upload Your Dataset</h3>
              <p>Supported format: CSV · Maximum size: 10 MB</p>
            </div>
          </div>

          <label className="upload-dropzone">

            <Upload size={34} />

            <strong>
              {file ? file.name : "Select a CSV dataset"}
            </strong>

            <span>Click here to browse files</span>

            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              hidden
              disabled={loading}
            />

          </label>

          {file && (
            <div className="selected-file">
              <FileSpreadsheet size={19} />

              <div>
                <strong>{file.name}</strong>
                <span>
                  {(file.size / 1024).toFixed(2)} KB
                </span>
              </div>
            </div>
          )}

          <button
            className="primary-button"
            type="submit"
            disabled={loading || !file}
          >

            {loading ? (
              <LoaderCircle
                size={17}
                className="loading-icon"
              />
            ) : (
              <Upload size={17} />
            )}

            {loading
              ? "Uploading Dataset..."
              : "Upload and Validate"}

          </button>

          {error && (
            <div className="upload-error">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

        </form>

        <div className="upload-side">

          <div className="info-card">

            <div className="info-icon">
              <FileSpreadsheet size={21} />
            </div>

            <h3>Dataset Requirements</h3>
            <p>• CSV file format</p>
            <p>• Maximum file size: 10 MB</p>
            <p>• Include column headers</p>
            <p>• Use consistent data types</p>

          </div>

          <div className="info-card tip-card">
            <h3>Data Validation</h3>

            <p>
              The backend checks dataset dimensions,
              column types, missing values, and provides
              a preview of uploaded data.
            </p>
          </div>

        </div>

      </div>

      {savedDataset && (
        <div className="designer-card">

          <h3>Reusable Dataset</h3>

          <p>
            <strong>File:</strong> {savedDataset.fileName}
          </p>

          <p>
            <strong>Rows:</strong> {savedDataset.rowCount}
          </p>

          <p>
            <strong>Columns:</strong>{" "}
            {savedDataset.columns.join(", ")}
          </p>

          <p className="result-caption">
            CSV rows are available through the shared
            frontend dataset service.
          </p>

        </div>
      )}

      {result && (
        <div className="sample-result upload-results">

          <div className="result-heading">
            <CheckCircle2 size={21} />
            <h3>Dataset Validated Successfully</h3>
          </div>

          <div className="upload-metrics">

            <div>
              <span>Rows</span>
              <strong>{result.rows ?? result.row_count ?? "—"}</strong>
            </div>

            <div>
              <span>Columns</span>
              <strong>{columnCount}</strong>
            </div>

            <div>
              <span>File</span>
              <strong>{result.filename ?? file?.name ?? "—"}</strong>
            </div>

          </div>

          <h3 className="preview-title">Dataset Preview</h3>

          {rows.length > 0 ? (
            <div className="table-scroll">

              <table className="data-preview-table">

                <thead>
                  <tr>
                    {columns.map((column) => (
                      <th key={column}>{column}</th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row, index) => (
                    <tr key={index}>
                      {columns.map((column) => (
                        <td key={column}>
                          {String(row[column] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          ) : (
            <p className="result-caption">
              No preview rows were returned by the backend.
            </p>
          )}

          <h3 className="preview-title">
            Missing Values
          </h3>

          <pre>
            {JSON.stringify(result.missing_values ?? {}, null, 2)}
          </pre>

          <h3 className="preview-title">
            Complete Validation Response
          </h3>

          <pre>{JSON.stringify(result, null, 2)}</pre>

        </div>
      )}

      {savedDataset && (
        <div className="info-card">

          <h3>Current Dataset</h3>

          <p>
            File: <strong>{savedDataset.fileName}</strong>
          </p>

          <p>
            Uploaded:{" "}
            {savedDataset.uploadedAt
              ? new Date(savedDataset.uploadedAt).toLocaleString()
              : "—"}
          </p>

          <p className="result-caption">
            Dataset metadata and parsed rows are stored
            locally in this browser.
          </p>

        </div>
      )}

    </div>
  );
}

import React, { useState, useRef, useCallback } from "react";
import "./App.css";

// ─── API ────────────────────────────────────────────────────────────────────
const API_BASE = process.env.REACT_APP_API_URL || "";

async function processClaim(claimId, file, onProgress) {
  const formData = new FormData();
  formData.append("claim_id", claimId);
  formData.append("file", file);

  // allow long-running request
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    console.warn("Request taking long time...");
    // do NOT abort, just warn
  }, 120000); // 2 minutes

  const res = await fetch(`${API_BASE}/api/process`, {
    method: "POST",
    body: formData,
    signal: controller.signal,
  });

  clearTimeout(timeout);

  if (!res.ok) {
    let message = `Server error ${res.status}`;

    try {
      const err = await res.json();
      message = err.detail || message;
    } catch {}

    throw new Error(message);
  }

  return res.json();
}

// ─── ICONS ──────────────────────────────────────────────────────────────────
const Icons = {
  Upload: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
    </svg>
  ),
  File: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  ),
  X: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  ChevronDown: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  ),
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  ),
  Hospital: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
    </svg>
  ),
  Receipt: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 14.25l6-6m4.5-3.493V21.75l-3.75-1.5-3.75 1.5-3.75-1.5-3.75 1.5V4.757c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0c1.1.128 1.907 1.077 1.907 2.185z" />
    </svg>
  ),
  Pages: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z" />
    </svg>
  ),
};

// ─── DOC TYPE BADGE ─────────────────────────────────────────────────────────
const DOC_TYPE_COLORS = {
  claim_forms: "#3B82F6",
  cheque_or_bank_details: "#10B981",
  identity_document: "#8B5CF6",
  itemized_bill: "#F59E0B",
  discharge_summary: "#EF4444",
  prescription: "#EC4899",
  investigation_report: "#06B6D4",
  cash_receipt: "#84CC16",
  other: "#6B7280",
};

function DocBadge({ type }) {
  const color = DOC_TYPE_COLORS[type] || "#6B7280";
  const label = type.replace(/_/g, " ");
  return (
    <span className="doc-badge" style={{ "--badge-color": color }}>
      {label}
    </span>
  );
}

// ─── COLLAPSIBLE SECTION ─────────────────────────────────────────────────────
function Section({ icon, title, count, children, accent }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="result-section" style={{ "--accent": accent }}>
<button
  className="section-header"
  onClick={() => setOpen(o => !o)}
>        <span className="section-icon">{icon}</span>
        <span className="section-title">{title}</span>
        {count !== undefined && <span className="section-count">{count}</span>}
        <span className={`chevron ${open ? "open" : ""}`}><Icons.ChevronDown /></span>
      </button>
      {open && <div className="section-body">{children}</div>}
    </div>
  );
}

// ─── KV ROW ──────────────────────────────────────────────────────────────────
function KV({ label, value }) {
  if (!value && value !== 0) return null;
  return (
    <div className="kv-row">
      <span className="kv-label">{label}</span>
      <span className="kv-value">{value}</span>
    </div>
  );
}

// ─── RESULTS PANEL ───────────────────────────────────────────────────────────
function ResultsPanel({ data }) {
  const { identity, discharge_summary, itemized_bill, document_classification, processing_summary } = data.data;

  return (
    <div className="results-panel">
      {/* Header */}
      <div className="results-header">
        <div className="results-status success">
          <Icons.Check />
          <span>{data.status === "success" ? "Processing Complete" : "Partial Success"}</span>
        </div>
        <div className="results-meta">
          <span className="mono">#{data.claim_id}</span>
          <span className="dot" />
          <span>{processing_summary.total_pages} pages</span>
          <span className="dot" />
          <span>{processing_summary.document_types_found.length} doc types</span>
        </div>
      </div>

      {/* Identity */}
      <Section icon={<Icons.User />} title="Patient Identity" accent="#8B5CF6">
        <KV label="Patient Name" value={identity?.patient_name} />
        <KV label="Date of Birth" value={identity?.date_of_birth} />
        <KV label="Address" value={identity?.address} />
        <KV label="Contact" value={identity?.contact} />
        {identity?.id_numbers && Object.entries(identity.id_numbers)
          .filter(([, v]) => v)
          .map(([k, v]) => <KV key={k} label={k.replace(/_/g, " ")} value={v} />)}
        {identity?.policy_details && Object.entries(identity.policy_details)
          .filter(([, v]) => v)
          .map(([k, v]) => <KV key={k} label={k.replace(/_/g, " ")} value={v} />)}
      </Section>

      {/* Discharge Summary */}
      <Section icon={<Icons.Hospital />} title="Discharge Summary" accent="#EF4444">
        <KV label="Hospital" value={discharge_summary?.hospital_name} />
        <KV label="Diagnosis" value={discharge_summary?.admission_diagnosis} />
        <KV label="Admission Date" value={discharge_summary?.admission_date} />
        <KV label="Discharge Date" value={discharge_summary?.discharge_date} />
        <KV label="Length of Stay" value={discharge_summary?.length_of_stay} />
        <KV label="Physician" value={discharge_summary?.attending_physician} />
        <KV label="Condition at Discharge" value={discharge_summary?.discharge_condition} />
        <KV label="Follow-up" value={discharge_summary?.follow_up_instructions} />
        {discharge_summary?.discharge_medications?.length > 0 && (
          <div className="kv-row">
            <span className="kv-label">Medications</span>
            <span className="kv-value">
              <ul className="med-list">
                {discharge_summary.discharge_medications.map((m, i) => <li key={i}>{m}</li>)}
              </ul>
            </span>
          </div>
        )}
        {discharge_summary?.clinical_summary && (
          <div className="clinical-summary">
            <span className="kv-label">Clinical Summary</span>
            <p>{discharge_summary.clinical_summary}</p>
          </div>
        )}
      </Section>

      {/* Itemized Bill */}
      <Section icon={<Icons.Receipt />} title="Itemized Bill" count={itemized_bill?.items?.length} accent="#F59E0B">
        <div className="bill-meta">
          <KV label="Bill Number" value={itemized_bill?.bill_number} />
          <KV label="Bill Date" value={itemized_bill?.bill_date} />
          <KV label="Patient" value={itemized_bill?.patient_name} />
        </div>
        {itemized_bill?.items?.length > 0 && (
          <div className="bill-table-wrap">
            <table className="bill-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>Rate</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {itemized_bill.items.map((item, i) => (
                  <tr key={i}>
                    <td className="mono">{item.date || "—"}</td>
                    <td>{item.description}</td>
                    <td className="mono">{item.quantity ?? "—"}</td>
                    <td className="mono">${item.unit_rate?.toFixed(2) ?? "—"}</td>
                    <td className="mono amount">${item.amount?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="bill-totals">
          {itemized_bill?.subtotal && <div className="total-row"><span>Subtotal</span><span className="mono">${itemized_bill.subtotal.toFixed(2)}</span></div>}
          {itemized_bill?.tax && <div className="total-row"><span>Tax</span><span className="mono">${itemized_bill.tax.toFixed(2)}</span></div>}
          {itemized_bill?.total_amount > 0 && <div className="total-row grand"><span>Total</span><span className="mono">${itemized_bill.total_amount.toFixed(2)}</span></div>}
          {itemized_bill?.insurance_payment && <div className="total-row deduct"><span>Insurance Payment</span><span className="mono">−${itemized_bill.insurance_payment.toFixed(2)}</span></div>}
          {itemized_bill?.patient_responsibility && <div className="total-row final"><span>Patient Responsibility</span><span className="mono">${itemized_bill.patient_responsibility.toFixed(2)}</span></div>}
        </div>
      </Section>

      {/* Page Classification */}
      <Section icon={<Icons.Pages />} title="Page Classification" count={document_classification?.length} accent="#06B6D4">
        <div className="page-grid">
          {document_classification?.map((page) => (
            <div key={page.page_number} className="page-card">
              <span className="page-num mono">P{page.page_number}</span>
              <DocBadge type={page.doc_type} />
              <span className="confidence">{(page.confidence * 100).toFixed(0)}%</span>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

// ─── UPLOAD FORM ─────────────────────────────────────────────────────────────
function UploadForm({ onResult, onError, loading, setLoading }) {
  const [claimId, setClaimId] = useState("CLM-" + Date.now().toString().slice(-6));
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  const handleFile = (f) => {
    if (f && f.type === "application/pdf") setFile(f);
    else onError("Please upload a PDF file.");
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    handleFile(f);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !claimId.trim()) return;
    setLoading(true);
    onError(null);
    try {
      const result = await processClaim(claimId.trim(), file);
      onResult(result);
    } catch (err) {
      onError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="upload-form" onSubmit={handleSubmit}>
      <div className="field">
        <label className="field-label">Claim ID</label>
        <input
          className="field-input mono"
          type="text"
          value={claimId}
          onChange={(e) => setClaimId(e.target.value)}
          placeholder="CLM-2024-000001"
          required
        />
      </div>

      <div
        className={`drop-zone ${dragging ? "dragging" : ""} ${file ? "has-file" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          style={{ display: "none" }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
        {file ? (
          <div className="file-selected">
            <span className="file-icon"><Icons.File /></span>
            <div className="file-info">
              <span className="file-name">{file.name}</span>
              <span className="file-size mono">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
            </div>
            <button
              type="button"
              className="file-remove"
              onClick={(e) => { e.stopPropagation(); setFile(null); }}
            >
              <Icons.X />
            </button>
          </div>
        ) : (
          <div className="drop-hint">
            <span className="drop-icon"><Icons.Upload /></span>
            <span className="drop-text">Drop PDF here or <u>browse</u></span>
            <span className="drop-sub">Max 20 MB</span>
          </div>
        )}
      </div>

      <button
        type="submit"
        className={`submit-btn ${loading ? "loading" : ""}`}
        disabled={!file || !claimId || loading}
      >
        {loading ? (
          <>
            <span className="spinner" />
            <span>Processing claim…</span>
          </>
        ) : (
          <>
            <Icons.Check />
            <span>Process Claim</span>
          </>
        )}
      </button>
    </form>
  );
}

// ─── PROGRESS STEPS ──────────────────────────────────────────────────────────
function ProgressSteps({ loading }) {
  const steps = [
    "Segregating pages",
    "Extracting identity",
    "Extracting discharge summary",
    "Extracting itemized bill",
    "Aggregating results",
  ];
  const [active, setActive] = useState(0);

  React.useEffect(() => {
    if (!loading) { setActive(0); return; }
    const id = setInterval(() => setActive(a => (a + 1) % steps.length), 6000);
    return () => clearInterval(id);
  }, [loading]);

  if (!loading) return null;

  return (
    <div className="progress-steps">
      {steps.map((s, i) => (
        <div key={i} className={`step ${i === active ? "active" : i < active ? "done" : ""}`}>
          <span className="step-dot" />
          <span className="step-label">{s}</span>
        </div>
      ))}
    </div>
  );
}

// ─── APP ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="app">
      <div className="bg-grid" />

      <header className="app-header">
        <div className="logo">
          <span className="logo-mark">SC</span>
          <span className="logo-text">SuperClaims</span>
        </div>
        <span className="header-tag">AI Claim Processor</span>
      </header>

      <main className="app-main">
        <div className="left-panel">
          <div className="panel-intro">
            <h1 className="headline">
              Process<br />
              <em>medical claims</em><br />
              instantly.
            </h1>
            <p className="subline">
              Upload any insurance claim PDF. Our AI segregates pages, extracts patient data, discharge summaries, and itemized bills — all in one pass.
            </p>
          </div>

          <div className="upload-card">
            <UploadForm
              onResult={setResult}
              onError={setError}
              loading={loading}
              setLoading={setLoading}
            />
            {error && (
              <div className="error-banner">
                <Icons.X />
                <span>{error}</span>
              </div>
            )}
            <ProgressSteps loading={loading} />
          </div>
        </div>

        <div className="right-panel">
          {result ? (
            <ResultsPanel data={result} />
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <Icons.File />
              </div>
              <p>Results will appear here after processing.</p>
              <div className="empty-tags">
                {["claim_forms", "identity_document", "discharge_summary", "itemized_bill", "investigation_report"].map(t => (
                  <DocBadge key={t} type={t} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

import { useState } from "react";
import {
  Building2, UserRound, ShieldCheck, ShieldAlert, LogOut, FilePlus2,
  FileText, CheckCircle2, XCircle, Clock3, AlertTriangle, ArrowLeft,
  ClipboardList, Activity, Stethoscope,
} from "lucide-react";

const colors = {
  ink: "#16302E",
  teal: "#2F6F6B",
  tealDark: "#1F4F4B",
  tealLight: "#E7F0EE",
  bg: "#F3F6F4",
  surface: "#FFFFFF",
  border: "#DCE6E2",
  muted: "#6B7C78",
  green: "#3F8F5E",
  greenBg: "#E6F3EA",
  amber: "#C4811E",
  amberBg: "#FCEFD9",
  red: "#B3402F",
  redBg: "#FBE6E2",
};

const fontHead = "'Fraunces', serif";
const fontBody = "'IBM Plex Sans', sans-serif";
const fontMono = "'IBM Plex Mono', monospace";

const HOSPITALS = ["City Care Hospital", "Greenfield Medical Center", "Lakeside General Hospital"];

const DIAGNOSES = [
  "Fracture - Lower Limb",
  "Cardiac Arrhythmia",
  "Appendicitis",
  "Pneumonia",
  "Maternity - Delivery",
  "Cataract Surgery",
  "Cosmetic Surgery",
  "Experimental Cancer Therapy",
];

const HIGH_RISK_DIAGNOSES = ["Cosmetic Surgery", "Experimental Cancer Therapy"];

const initialClaims = [
  { id: "CLM-2026-0001", patientName: "Ayesha Raheel", policyNumber: "POL-44210", hospital: "City Care Hospital", diagnosis: "Fracture - Lower Limb", treatment: "Surgical Fixation", amount: 185000, date: "2026-05-12", documents: true, status: "Approved", riskScore: 18 },
  { id: "CLM-2026-0002", patientName: "Bilal Aslam", policyNumber: "POL-77890", hospital: "City Care Hospital", diagnosis: "Cardiac Arrhythmia", treatment: "ECG Monitoring & Medication", amount: 95000, date: "2026-05-20", documents: true, status: "Pending Review", riskScore: 24 },
  { id: "CLM-2026-0003", patientName: "Sana Tariq", policyNumber: "POL-12345", hospital: "Greenfield Medical Center", diagnosis: "Cosmetic Surgery", treatment: "Rhinoplasty", amount: 620000, date: "2026-05-28", documents: false, status: "Pending Review", riskScore: 88 },
  { id: "CLM-2026-0004", patientName: "Imran Qureshi", policyNumber: "POL-44210", hospital: "City Care Hospital", diagnosis: "Cataract Surgery", treatment: "Lens Replacement", amount: 110000, date: "2026-06-02", documents: true, status: "Pending Review", riskScore: 22 },
  { id: "CLM-2026-0005", patientName: "Hina Malik", policyNumber: "POL-99887", hospital: "Lakeside General Hospital", diagnosis: "Maternity - Delivery", treatment: "Normal Delivery", amount: 75000, date: "2026-06-05", documents: true, status: "Approved", riskScore: 15 },
  { id: "CLM-2026-0006", patientName: "Faraz Ahmed", policyNumber: "POL-55410", hospital: "Lakeside General Hospital", diagnosis: "Experimental Cancer Therapy", treatment: "Targeted Immunotherapy", amount: 1450000, date: "2026-06-08", documents: false, status: "Pending Review", riskScore: 92 },
  { id: "CLM-2026-0007", patientName: "Zara Khan", policyNumber: "POL-77890", hospital: "Greenfield Medical Center", diagnosis: "Pneumonia", treatment: "Hospitalization & IV Antibiotics", amount: 130000, date: "2026-05-15", documents: true, status: "Rejected", riskScore: 35 },
];

function computeRiskScore(amount, diagnosis, documents) {
  let score = 10;
  if (amount > 1000000) score += 55;
  else if (amount > 500000) score += 35;
  else if (amount > 200000) score += 15;
  else score += 5;
  if (HIGH_RISK_DIAGNOSES.includes(diagnosis)) score += 25;
  if (!documents) score += 20;
  return Math.min(score, 100);
}

function riskLevel(score) {
  if (score < 30) return "low";
  if (score < 60) return "medium";
  return "high";
}

function riskColors(score) {
  const level = riskLevel(score);
  if (level === "low") return { fg: colors.green, bg: colors.greenBg, label: "Low risk" };
  if (level === "medium") return { fg: colors.amber, bg: colors.amberBg, label: "Medium risk" };
  return { fg: colors.red, bg: colors.redBg, label: "High risk" };
}

function statusColors(status) {
  if (status === "Approved") return { fg: colors.green, bg: colors.greenBg };
  if (status === "Rejected") return { fg: colors.red, bg: colors.redBg };
  return { fg: colors.amber, bg: colors.amberBg };
}

function formatPKR(amount) {
  return "PKR " + amount.toLocaleString("en-PK");
}

function RiskBadge({ score }) {
  const c = riskColors(score);
  return (
    <span style={{ background: c.bg, color: c.fg, fontFamily: fontMono }}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap">
      {score}
      <span style={{ fontFamily: fontBody }}>{c.label}</span>
    </span>
  );
}

function StatusBadge({ status }) {
  const c = statusColors(status);
  const Icon = status === "Approved" ? CheckCircle2 : status === "Rejected" ? XCircle : Clock3;
  return (
    <span style={{ background: c.bg, color: c.fg }}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap">
      <Icon size={13} />
      {status}
    </span>
  );
}

function RiskGauge({ score, size = 120 }) {
  const c = riskColors(score);
  const r = size / 2 - 10;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={colors.border} strokeWidth="10" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={c.fg} strokeWidth="10"
        strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`} />
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize={size * 0.22} fontWeight="600"
        fill={colors.ink} fontFamily={fontHead}>{score}</text>
      <text x={cx} y={cy + size * 0.16} textAnchor="middle" fontSize={size * 0.09}
        fill={colors.muted} fontFamily={fontBody}>{c.label}</text>
    </svg>
  );
}

function StatCard({ label, value, icon: Icon, accent }) {
  return (
    <div className="rounded-xl p-4 flex items-center gap-3"
      style={{ background: colors.surface, border: `1px solid ${colors.border}` }}>
      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: accent ? accent.bg : colors.tealLight, color: accent ? accent.fg : colors.teal }}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xs" style={{ color: colors.muted, fontFamily: fontBody }}>{label}</p>
        <p className="text-xl font-semibold" style={{ color: colors.ink, fontFamily: fontHead }}>{value}</p>
      </div>
    </div>
  );
}

function LoginScreen({ onLogin }) {
  const [role, setRole] = useState("hospital");
  const [name, setName] = useState("");
  const [hospital, setHospital] = useState(HOSPITALS[0]);
  const [policyNumber, setPolicyNumber] = useState("POL-44210");

  const roles = [
    { id: "hospital", label: "Hospital staff", icon: Building2 },
    { id: "policyholder", label: "Policyholder", icon: UserRound },
    { id: "officer", label: "Insurance officer", icon: ShieldCheck },
  ];

  function handleSubmit() {
    if (!name.trim()) return;
    if (role === "hospital") onLogin({ role, name, hospital });
    else if (role === "policyholder") onLogin({ role, name, policyNumber });
    else onLogin({ role, name });
  }

  return (
    <div className="min-h-screen flex" style={{ background: colors.bg, fontFamily: fontBody }}>
      <div className="hidden md:flex md:w-5/12 flex-col justify-between p-10"
        style={{ background: colors.tealDark, color: "#FFFFFF" }}>
        <div className="flex items-center gap-2">
          <ShieldCheck size={24} />
          <span className="text-lg font-medium" style={{ fontFamily: fontHead }}>ClaimSentry</span>
        </div>
        <div>
          <h1 className="text-4xl mb-4 leading-tight" style={{ fontFamily: fontHead, fontWeight: 600 }}>
            Smart claim processing.<br />Sharper fraud detection.
          </h1>
          <p className="text-sm opacity-80 leading-relaxed">
            A single portal for hospitals to submit claims, policyholders to track them,
            and insurance officers to review fraud risk before approval.
          </p>
        </div>
        <div className="space-y-3 text-sm opacity-80">
          <div className="flex items-center gap-2"><FileText size={16} /> Online claim submission &amp; validation</div>
          <div className="flex items-center gap-2"><Activity size={16} /> Automated fraud risk scoring</div>
          <div className="flex items-center gap-2"><ClipboardList size={16} /> Role-based dashboards &amp; audit trail</div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="md:hidden flex items-center gap-2 mb-8" style={{ color: colors.teal }}>
            <ShieldCheck size={22} />
            <span className="text-lg font-medium" style={{ fontFamily: fontHead }}>ClaimSentry</span>
          </div>
          <h2 className="text-2xl mb-1" style={{ fontFamily: fontHead, color: colors.ink, fontWeight: 600 }}>Sign in</h2>
          <p className="text-sm mb-6" style={{ color: colors.muted }}>Choose your role to continue.</p>

          <div className="grid grid-cols-3 gap-2 mb-5">
            {roles.map((r) => {
              const Icon = r.icon;
              const active = role === r.id;
              return (
                <button key={r.id} onClick={() => setRole(r.id)}
                  className="flex flex-col items-center gap-1.5 py-3 rounded-lg text-xs transition-colors"
                  style={{
                    border: `1px solid ${active ? colors.teal : colors.border}`,
                    background: active ? colors.tealLight : colors.surface,
                    color: active ? colors.tealDark : colors.muted,
                  }}>
                  <Icon size={18} />
                  {r.label}
                </button>
              );
            })}
          </div>

          <label className="block text-xs mb-1.5" style={{ color: colors.muted }}>Full name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Dr. Saima Yousuf"
            className="w-full mb-4 px-3 py-2 rounded-lg text-sm outline-none"
            style={{ border: `1px solid ${colors.border}`, background: colors.surface, color: colors.ink }} />

          {role === "hospital" && (
            <>
              <label className="block text-xs mb-1.5" style={{ color: colors.muted }}>Hospital</label>
              <select value={hospital} onChange={(e) => setHospital(e.target.value)}
                className="w-full mb-4 px-3 py-2 rounded-lg text-sm outline-none"
                style={{ border: `1px solid ${colors.border}`, background: colors.surface, color: colors.ink }}>
                {HOSPITALS.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </>
          )}

          {role === "policyholder" && (
            <>
              <label className="block text-xs mb-1.5" style={{ color: colors.muted }}>Policy number</label>
              <input value={policyNumber} onChange={(e) => setPolicyNumber(e.target.value)}
                className="w-full mb-4 px-3 py-2 rounded-lg text-sm outline-none"
                style={{ border: `1px solid ${colors.border}`, background: colors.surface, color: colors.ink, fontFamily: fontMono }} />
            </>
          )}

          <button onClick={handleSubmit} disabled={!name.trim()}
            className="w-full py-2.5 rounded-lg text-sm font-medium transition-opacity"
            style={{ background: colors.teal, color: "#FFFFFF", opacity: name.trim() ? 1 : 0.5 }}>
            Sign in
          </button>
          <p className="text-xs mt-4" style={{ color: colors.muted }}>
            Prototype only &mdash; no password required.
          </p>
        </div>
      </div>
    </div>
  );
}

function Shell({ user, onLogout, title, subtitle, children }) {
  const roleLabel = {
    hospital: "Hospital portal",
    policyholder: "Policyholder portal",
    officer: "Insurance officer portal",
  }[user.role];

  const roleIcon = {
    hospital: Building2,
    policyholder: UserRound,
    officer: ShieldCheck,
  }[user.role];
  const RoleIcon = roleIcon;

  return (
    <div className="min-h-screen" style={{ background: colors.bg, fontFamily: fontBody }}>
      <header className="flex items-center justify-between px-6 py-4"
        style={{ background: colors.surface, borderBottom: `1px solid ${colors.border}` }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: colors.tealDark, color: "#FFFFFF" }}>
            <ShieldCheck size={18} />
          </div>
          <div>
            <p className="text-sm font-medium" style={{ fontFamily: fontHead, color: colors.ink }}>ClaimSentry</p>
            <p className="text-xs flex items-center gap-1" style={{ color: colors.muted }}>
              <RoleIcon size={12} /> {roleLabel}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium" style={{ color: colors.ink }}>{user.name}</p>
            <p className="text-xs" style={{ color: colors.muted, fontFamily: fontMono }}>
              {user.hospital || user.policyNumber || "Officer"}
            </p>
          </div>
          <button onClick={onLogout} className="p-2 rounded-lg transition-colors"
            style={{ border: `1px solid ${colors.border}`, color: colors.muted }}>
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl" style={{ fontFamily: fontHead, color: colors.ink, fontWeight: 600 }}>{title}</h1>
          {subtitle && <p className="text-sm mt-1" style={{ color: colors.muted }}>{subtitle}</p>}
        </div>
        {children}
      </main>
    </div>
  );
}

function ClaimsTable({ claims, columns }) {
  return (
    <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${colors.border}`, background: colors.surface }}>
      <table className="w-full text-sm">
        <thead>
          <tr style={{ background: colors.tealLight }}>
            <th className="text-left px-4 py-3 font-medium" style={{ color: colors.tealDark }}>Claim ID</th>
            <th className="text-left px-4 py-3 font-medium" style={{ color: colors.tealDark }}>Patient</th>
            {columns.includes("hospital") && <th className="text-left px-4 py-3 font-medium" style={{ color: colors.tealDark }}>Hospital</th>}
            <th className="text-left px-4 py-3 font-medium" style={{ color: colors.tealDark }}>Diagnosis</th>
            <th className="text-left px-4 py-3 font-medium" style={{ color: colors.tealDark }}>Amount</th>
            {columns.includes("risk") && <th className="text-left px-4 py-3 font-medium" style={{ color: colors.tealDark }}>Risk</th>}
            <th className="text-left px-4 py-3 font-medium" style={{ color: colors.tealDark }}>Status</th>
            {columns.includes("actions") && <th className="text-left px-4 py-3 font-medium" style={{ color: colors.tealDark }}>Action</th>}
          </tr>
        </thead>
        <tbody>
          {claims.length === 0 && (
            <tr><td colSpan={8} className="px-4 py-8 text-center text-sm" style={{ color: colors.muted }}>
              No claims to show.
            </td></tr>
          )}
          {claims.map((c) => (
            <tr key={c.id} style={{ borderTop: `1px solid ${colors.border}` }}>
              <td className="px-4 py-3" style={{ fontFamily: fontMono, color: colors.ink }}>{c.id}</td>
              <td className="px-4 py-3" style={{ color: colors.ink }}>{c.patientName}</td>
              {columns.includes("hospital") && <td className="px-4 py-3" style={{ color: colors.ink }}>{c.hospital}</td>}
              <td className="px-4 py-3" style={{ color: colors.ink }}>{c.diagnosis}</td>
              <td className="px-4 py-3" style={{ fontFamily: fontMono, color: colors.ink }}>{formatPKR(c.amount)}</td>
              {columns.includes("risk") && <td className="px-4 py-3"><RiskBadge score={c.riskScore} /></td>}
              <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
              {columns.includes("actions") && (
                <td className="px-4 py-3">
                  {c.status === "Pending Review" ? (
                    <div className="flex gap-2">
                      <button onClick={() => columns.onApprove(c.id)} className="px-2.5 py-1 rounded-md text-xs font-medium"
                        style={{ background: colors.greenBg, color: colors.green }}>Approve</button>
                      <button onClick={() => columns.onReject(c.id)} className="px-2.5 py-1 rounded-md text-xs font-medium"
                        style={{ background: colors.redBg, color: colors.red }}>Reject</button>
                    </div>
                  ) : (
                    <span className="text-xs" style={{ color: colors.muted }}>&mdash;</span>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HospitalDashboard({ user, claims, onSubmitClaim }) {
  const [view, setView] = useState("dashboard");
  const myClaims = claims.filter((c) => c.hospital === user.hospital);
  const pending = myClaims.filter((c) => c.status === "Pending Review").length;
  const approved = myClaims.filter((c) => c.status === "Approved").length;
  const rejected = myClaims.filter((c) => c.status === "Rejected").length;

  if (view === "submit") {
    return <ClaimForm user={user} onCancel={() => setView("dashboard")}
      onSubmitted={(claim) => { onSubmitClaim(claim); setView("confirm-" + claim.id); }} />;
  }
  if (view.startsWith("confirm-")) {
    const claim = claims.find((c) => c.id === view.replace("confirm-", "")) ||
      { id: view.replace("confirm-", ""), riskScore: 0 };
    return <ConfirmationScreen claim={claim} onDone={() => setView("dashboard")} />;
  }

  return (
    <Shell user={user} onLogout={user.onLogout} title="Hospital dashboard" subtitle={user.hospital}>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <StatCard label="Total claims" value={myClaims.length} icon={FileText} />
        <StatCard label="Pending review" value={pending} icon={Clock3} accent={{ bg: colors.amberBg, fg: colors.amber }} />
        <StatCard label="Approved" value={approved} icon={CheckCircle2} accent={{ bg: colors.greenBg, fg: colors.green }} />
        <StatCard label="Rejected" value={rejected} icon={XCircle} accent={{ bg: colors.redBg, fg: colors.red }} />
      </div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-medium" style={{ color: colors.ink, fontFamily: fontHead }}>Submitted claims</h2>
        <button onClick={() => setView("submit")} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium"
          style={{ background: colors.teal, color: "#FFFFFF" }}>
          <FilePlus2 size={16} /> Submit new claim
        </button>
      </div>
      <ClaimsTable claims={myClaims} columns={["risk"]} />
    </Shell>
  );
}

function ClaimForm({ user, onCancel, onSubmitted }) {
  const [patientName, setPatientName] = useState("");
  const [policyNumber, setPolicyNumber] = useState("");
  const [diagnosis, setDiagnosis] = useState(DIAGNOSES[0]);
  const [treatment, setTreatment] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [documents, setDocuments] = useState(false);

  const ready = patientName && policyNumber && treatment && amount && date;

  function handleSubmit() {
    if (!ready) return;
    const score = computeRiskScore(Number(amount), diagnosis, documents);
    const claim = {
      id: "CLM-2026-" + String(Math.floor(1000 + Math.random() * 9000)),
      patientName, policyNumber, hospital: user.hospital, diagnosis, treatment,
      amount: Number(amount), date, documents, status: "Pending Review", riskScore: score,
    };
    onSubmitted(claim);
  }

  return (
    <Shell user={user} onLogout={user.onLogout} title="Submit a claim" subtitle={user.hospital}>
      <button onClick={onCancel} className="flex items-center gap-1.5 text-sm mb-5" style={{ color: colors.teal }}>
        <ArrowLeft size={15} /> Back to dashboard
      </button>
      <div className="rounded-xl p-6 max-w-lg" style={{ background: colors.surface, border: `1px solid ${colors.border}` }}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs mb-1.5" style={{ color: colors.muted }}>Patient name</label>
            <input value={patientName} onChange={(e) => setPatientName(e.target.value)} placeholder="Full name"
              className="w-full px-3 py-2 rounded-lg text-sm outline-none" style={{ border: `1px solid ${colors.border}`, color: colors.ink }} />
          </div>
          <div>
            <label className="block text-xs mb-1.5" style={{ color: colors.muted }}>Policy number</label>
            <input value={policyNumber} onChange={(e) => setPolicyNumber(e.target.value)} placeholder="POL-XXXXX"
              className="w-full px-3 py-2 rounded-lg text-sm outline-none" style={{ border: `1px solid ${colors.border}`, color: colors.ink, fontFamily: fontMono }} />
          </div>
          <div>
            <label className="block text-xs mb-1.5" style={{ color: colors.muted }}>Treatment date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none" style={{ border: `1px solid ${colors.border}`, color: colors.ink }} />
          </div>
          <div>
            <label className="block text-xs mb-1.5" style={{ color: colors.muted }}>Diagnosis</label>
            <select value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none" style={{ border: `1px solid ${colors.border}`, color: colors.ink }}>
              {DIAGNOSES.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs mb-1.5" style={{ color: colors.muted }}>Claim amount (PKR)</label>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0"
              className="w-full px-3 py-2 rounded-lg text-sm outline-none" style={{ border: `1px solid ${colors.border}`, color: colors.ink, fontFamily: fontMono }} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs mb-1.5" style={{ color: colors.muted }}>Treatment / procedure</label>
            <input value={treatment} onChange={(e) => setTreatment(e.target.value)} placeholder="e.g. Surgical fixation, IV antibiotics"
              className="w-full px-3 py-2 rounded-lg text-sm outline-none" style={{ border: `1px solid ${colors.border}`, color: colors.ink }} />
          </div>
          <div className="sm:col-span-2 flex items-center gap-2 mt-1">
            <input type="checkbox" id="docs" checked={documents} onChange={(e) => setDocuments(e.target.checked)} />
            <label htmlFor="docs" className="text-sm" style={{ color: colors.ink }}>Supporting documents attached (medical records, invoices)</label>
          </div>
        </div>
        <button onClick={handleSubmit} disabled={!ready}
          className="w-full mt-6 py-2.5 rounded-lg text-sm font-medium transition-opacity"
          style={{ background: colors.teal, color: "#FFFFFF", opacity: ready ? 1 : 0.5 }}>
          Submit claim for review
        </button>
        {!documents && (
          <p className="flex items-center gap-1.5 text-xs mt-3" style={{ color: colors.amber }}>
            <AlertTriangle size={13} /> Claims without supporting documents receive a higher fraud risk score.
          </p>
        )}
      </div>
    </Shell>
  );
}

function ConfirmationScreen({ claim, onDone }) {
  const c = riskColors(claim.riskScore);
  return (
    <Shell user={claim.userShell} onLogout={claim.onLogout} title="Claim submitted" subtitle={claim.id}>
      <div className="rounded-xl p-8 max-w-lg flex flex-col items-center text-center"
        style={{ background: colors.surface, border: `1px solid ${colors.border}` }}>
        <CheckCircle2 size={32} style={{ color: colors.green }} className="mb-3" />
        <h2 className="text-lg mb-1" style={{ fontFamily: fontHead, color: colors.ink, fontWeight: 600 }}>
          Claim {claim.id} submitted
        </h2>
        <p className="text-sm mb-6" style={{ color: colors.muted }}>
          It has been added to the insurance officer&rsquo;s review queue with the following fraud risk assessment.
        </p>
        <RiskGauge score={claim.riskScore} size={140} />
        {riskLevel(claim.riskScore) === "high" && (
          <p className="flex items-center gap-1.5 text-xs mt-4 px-3 py-2 rounded-lg" style={{ background: c.bg, color: c.fg }}>
            <ShieldAlert size={14} /> This claim has been flagged for closer review.
          </p>
        )}
        <button onClick={onDone} className="mt-6 px-4 py-2 rounded-lg text-sm font-medium"
          style={{ background: colors.teal, color: "#FFFFFF" }}>
          Back to dashboard
        </button>
      </div>
    </Shell>
  );
}

function OfficerDashboard({ user, claims, onApprove, onReject }) {
  const [filter, setFilter] = useState("all");
  const pending = claims.filter((c) => c.status === "Pending Review");
  const highRisk = claims.filter((c) => riskLevel(c.riskScore) === "high");
  const approved = claims.filter((c) => c.status === "Approved");
  const rejected = claims.filter((c) => c.status === "Rejected");

  const filters = [
    { id: "all", label: "All claims", data: claims },
    { id: "pending", label: "Pending review", data: pending },
    { id: "highrisk", label: "High risk", data: highRisk },
    { id: "approved", label: "Approved", data: approved },
    { id: "rejected", label: "Rejected", data: rejected },
  ];
  const active = filters.find((f) => f.id === filter);

  const tableColumns = ["hospital", "risk", "actions"];
  tableColumns.onApprove = onApprove;
  tableColumns.onReject = onReject;

  return (
    <Shell user={user} onLogout={user.onLogout} title="Claim review queue" subtitle="All hospitals">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <StatCard label="Total claims" value={claims.length} icon={FileText} />
        <StatCard label="Pending review" value={pending.length} icon={Clock3} accent={{ bg: colors.amberBg, fg: colors.amber }} />
        <StatCard label="High risk" value={highRisk.length} icon={ShieldAlert} accent={{ bg: colors.redBg, fg: colors.red }} />
        <StatCard label="Approved" value={approved.length} icon={CheckCircle2} accent={{ bg: colors.greenBg, fg: colors.green }} />
      </div>
      <div className="flex gap-2 mb-3 flex-wrap">
        {filters.map((f) => (
          <button key={f.id} onClick={() => setFilter(f.id)} className="px-3 py-1.5 rounded-full text-xs font-medium"
            style={{
              background: filter === f.id ? colors.tealDark : colors.surface,
              color: filter === f.id ? "#FFFFFF" : colors.muted,
              border: `1px solid ${filter === f.id ? colors.tealDark : colors.border}`,
            }}>
            {f.label} ({f.data.length})
          </button>
        ))}
      </div>
      <ClaimsTable claims={active.data} columns={tableColumns} />
    </Shell>
  );
}

function PolicyholderDashboard({ user, claims }) {
  const myClaims = claims.filter((c) => c.policyNumber === user.policyNumber);
  return (
    <Shell user={user} onLogout={user.onLogout} title="My claims" subtitle={`Policy ${user.policyNumber}`}>
      {myClaims.length === 0 ? (
        <div className="rounded-xl p-8 text-center" style={{ background: colors.surface, border: `1px solid ${colors.border}` }}>
          <p className="text-sm" style={{ color: colors.muted }}>No claims found for this policy number.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {myClaims.map((c) => {
            const s = statusColors(c.status);
            const StatusIcon = c.status === "Approved" ? CheckCircle2 : c.status === "Rejected" ? XCircle : Clock3;
            return (
              <div key={c.id} className="rounded-xl p-5 flex items-center gap-4"
                style={{ background: colors.surface, border: `1px solid ${colors.border}` }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: s.bg, color: s.fg }}>
                  <StatusIcon size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="text-sm font-medium" style={{ color: colors.ink, fontFamily: fontMono }}>{c.id}</p>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-sm mt-1" style={{ color: colors.ink }}>{c.diagnosis} &mdash; {c.treatment}</p>
                  <p className="text-xs mt-1" style={{ color: colors.muted }}>
                    {c.hospital} &middot; {c.date} &middot; <span style={{ fontFamily: fontMono }}>{formatPKR(c.amount)}</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Shell>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [claims, setClaims] = useState(initialClaims);

  function handleLogin(u) {
    setUser({ ...u, onLogout: () => setUser(null) });
  }

  function handleSubmitClaim(claim) {
    setClaims((prev) => [...prev, { ...claim, userShell: user, onLogout: () => setUser(null) }]);
  }

  function handleApprove(id) {
    setClaims((prev) => prev.map((c) => (c.id === id ? { ...c, status: "Approved" } : c)));
  }

  function handleReject(id) {
    setClaims((prev) => prev.map((c) => (c.id === id ? { ...c, status: "Rejected" } : c)));
  }

  return (
    <div>
      <style>{"@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');"}</style>
      {!user && <LoginScreen onLogin={handleLogin} />}
      {user && user.role === "hospital" && (
        <HospitalDashboard user={user} claims={claims} onSubmitClaim={handleSubmitClaim} />
      )}
      {user && user.role === "officer" && (
        <OfficerDashboard user={user} claims={claims} onApprove={handleApprove} onReject={handleReject} />
      )}
      {user && user.role === "policyholder" && (
        <PolicyholderDashboard user={user} claims={claims} />
      )}
    </div>
  );
}
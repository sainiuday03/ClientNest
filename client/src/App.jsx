import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  Filter,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trash2,
  Users,
  X,
  Pencil,
  Phone,
  Clock3,
  LockKeyhole,
  UserRound,
} from "lucide-react";
import api, { messageFrom } from "./api";

const STATUSES = ["New", "Contacted", "Interested", "Converted", "Lost"];
const SOURCES = [
  "Website",
  "Referral",
  "LinkedIn",
  "Social media",
  "Cold call",
  "Other",
];
const blankLead = {
  fullName: "",
  email: "",
  phone: "",
  company: "",
  source: "Website",
  status: "New",
  followUpDate: "",
  notes: "",
};

function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
function dateLabel(date) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
function StatusPill({ status }) {
  return (
    <span className={`status-pill status-${status.toLowerCase()}`}>
      <i />
      {status}
    </span>
  );
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post(`/auth/${mode}`, form);
      localStorage.setItem("leadflow_token", data.token);
      onAuth(data.user);
    } catch (err) {
      setError(messageFrom(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-shell">
      <section className="auth-art">
        <div className="brand brand-light">
          <span className="brand-mark">
            <Activity size={18} />
          </span>{" "}
          clientnest
        </div>
        <div className="art-copy">
          <span className="eyebrow">THE RELATIONSHIP WORKSPACE</span>
          <h1>
            Good conversations
            <br />
            make great business.
          </h1>
          <p>
            Every lead has a story. Keep yours moving, one thoughtful follow-up
            at a time.
          </p>
          <div className="art-stat">
            <div className="avatar-stack">
              <b>AS</b>
              <b>MK</b>
              <b>JD</b>
              <b>+8</b>
            </div>
            <span>Built for teams that care about the details.</span>
          </div>
        </div>
        <div className="art-orbit orbit-one" />
        <div className="art-orbit orbit-two" />
        <div className="art-footer">LESS SPREADSHEETS. MORE MOMENTUM.</div>
      </section>
      <section className="auth-panel">
        <div className="auth-mobile-brand brand">
          <span className="brand-mark">
            <Activity size={18} />
          </span>{" "}
          clientnest
        </div>
        <div className="auth-form-wrap">
          <span className="eyebrow muted">
            {mode === "login" ? "WELCOME BACK" : "GET STARTED"}
          </span>
          <h2>
            {mode === "login"
              ? "Sign in to your space."
              : "Create your workspace."}
          </h2>
          <p className="subtle">
            {mode === "login"
              ? "Pick up right where your conversations left off."
              : "A clearer view of every opportunity starts here."}
          </p>
          <form onSubmit={submit} className="auth-form">
            {mode === "register" && (
              <label>
                Your name
                <div className="field-icon">
                  <UserRound size={17} />
                  <input
                    name="name"
                    value={form.name}
                    onChange={update}
                    placeholder="e.g. Alex Morgan"
                    required
                    maxLength="60"
                  />
                </div>
              </label>
            )}
            <label>
              Email address
              <div className="field-icon">
                <Mail size={17} />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={update}
                  placeholder="you@company.com"
                  required
                />
              </div>
            </label>
            <label>
              Password
              <div className="field-icon">
                <LockKeyhole size={17} />
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={update}
                  placeholder="At least 8 characters"
                  required
                  minLength="8"
                />
              </div>
            </label>
            {error && <div className="alert-error">{error}</div>}
            <button className="primary-btn auth-submit" disabled={busy}>
              {busy
                ? "One moment..."
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}{" "}
              <span>→</span>
            </button>
          </form>
          <p className="auth-switch">
            {mode === "login" ? "New around here?" : "Already have an account?"}{" "}
            <button
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
            >
              {" "}
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
        <span className="auth-legal">
          A LITTLE MORE CLARITY IN YOUR WORKDAY.
        </span>
      </section>
    </main>
  );
}

function LeadModal({ lead, onClose, onSave }) {
  const [form, setForm] = useState(lead || blankLead);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!/^[+\d()\-\s]{7,25}$/.test(form.phone.trim()))
      return setError("Please enter a valid phone number.");
    setBusy(true);
    try {
      await onSave({ ...form, followUpDate: form.followUpDate || null });
      onClose();
    } catch (err) {
      setError(messageFrom(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section className="modal-card">
        <div className="modal-head">
          <div>
            <span className="eyebrow muted">
              {lead ? "KEEP IT CURRENT" : "A NEW CONNECTION"}
            </span>
            <h2>{lead ? "Edit lead" : "Add a lead"}</h2>
            <p className="subtle">The useful details, all in one place.</p>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        <form onSubmit={submit} className="lead-form">
          <div className="form-grid">
            <label className="wide">
              Full name *
              <input
                name="fullName"
                value={form.fullName}
                onChange={change}
                placeholder="e.g. Jordan Lee"
                required
                maxLength="90"
              />
            </label>
            <label>
              Email address *
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={change}
                placeholder="jordan@company.com"
                required
              />
            </label>
            <label>
              Phone number *
              <input
                name="phone"
                value={form.phone}
                onChange={change}
                placeholder="+91 98765 43210"
                required
              />
            </label>
            <label>
              Company
              <input
                name="company"
                value={form.company}
                onChange={change}
                placeholder="Company name"
              />
            </label>
            <label>
              Lead source
              <select name="source" value={form.source} onChange={change}>
                {SOURCES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Lead status
              <select name="status" value={form.status} onChange={change}>
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Follow-up date
              <input
                type="date"
                name="followUpDate"
                value={form.followUpDate ? form.followUpDate.slice(0, 10) : ""}
                onChange={change}
              />
            </label>
            <label className="wide">
              Notes
              <textarea
                name="notes"
                value={form.notes}
                onChange={change}
                placeholder="A detail worth remembering..."
                rows="3"
                maxLength="1000"
              />
            </label>
          </div>
          {error && <div className="alert-error">{error}</div>}
          <div className="modal-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button className="primary-btn" disabled={busy}>
              {busy ? "Saving..." : lead ? "Save changes" : "Add lead"}{" "}
              <span>→</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [leads, setLeads] = useState([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [sourceFilter, setSourceFilter] = useState("All sources");
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("leadflow_token");
    if (!token) {
      setChecking(false);
      return;
    }
    api
      .get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => localStorage.removeItem("leadflow_token"))
      .finally(() => setChecking(false));
  }, []);

  async function loadLeads() {
    setLoading(true);
    try {
      const params = {};
      if (query.trim()) params.q = query.trim();
      if (statusFilter !== "All statuses") params.status = statusFilter;
      if (sourceFilter !== "All sources") params.source = sourceFilter;
      const { data } = await api.get("/leads", { params });
      setLeads(data.leads);
    } catch (err) {
      notify(messageFrom(err));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (user) loadLeads();
  }, [user, query, statusFilter, sourceFilter]);
  function notify(text) {
    setToast(text);
    window.setTimeout(() => setToast(""), 3200);
  }

  async function saveLead(payload) {
    if (modal?.lead) {
      const { data } = await api.put(`/leads/${modal.lead._id}`, payload);
      setLeads((current) =>
        current.map((item) => (item._id === data.lead._id ? data.lead : item)),
      );
      notify("Lead details updated.");
    } else {
      const { data } = await api.post("/leads", payload);
      setLeads((current) => [data.lead, ...current]);
      notify("New lead added to your pipeline.");
    }
  }
  async function deleteLead(lead) {
    if (
      !window.confirm(
        `Delete ${lead.fullName} from your leads? This can't be undone.`,
      )
    )
      return;
    try {
      await api.delete(`/leads/${lead._id}`);
      setLeads((current) => current.filter((item) => item._id !== lead._id));
      notify("Lead removed.");
    } catch (err) {
      notify(messageFrom(err));
    }
  }
  async function changeStatus(lead, status) {
    try {
      const { data } = await api.put(`/leads/${lead._id}`, { status });
      setLeads((current) =>
        current.map((item) => (item._id === lead._id ? data.lead : item)),
      );
      notify(`Moved ${lead.fullName} to ${status}.`);
    } catch (err) {
      notify(messageFrom(err));
    }
  }
  function logout() {
    localStorage.removeItem("leadflow_token");
    setUser(null);
    setLeads([]);
  }

  const metrics = useMemo(
    () => ({
      total: leads.length,
      fresh: leads.filter((l) => l.status === "New").length,
      contacted: leads.filter((l) => l.status === "Contacted").length,
      converted: leads.filter((l) => l.status === "Converted").length,
    }),
    [leads],
  );
  const conversion = metrics.total
    ? Math.round((metrics.converted / metrics.total) * 100)
    : 0;

  if (checking)
    return (
      <div className="loading-screen">
        <span className="brand-mark">
          <Activity />
        </span>
        <p>Getting your workspace ready...</p>
      </div>
    );
  if (!user) return <AuthScreen onAuth={setUser} />;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">
            <Activity size={18} />
          </span>{" "}
          clientnest<span className="brand-dot">.</span>
        </div>
        <div className="workspace-switch">
          <div className="workspace-icon">W</div>
          <div>
            <b>Workspace</b>
            <small>Personal account</small>
          </div>
          <ChevronDown size={15} />
        </div>
        <div className="side-label">WORKSPACE</div>
        <button className="nav-item active">
          <LayoutDashboard size={17} /> Overview{" "}
          <span className="nav-active-dot" />
        </button>
        <button
          className="nav-item"
          onClick={() => {
            setStatusFilter("All statuses");
            setMobileNav(false);
          }}
        >
          <Users size={17} /> All leads{" "}
          <span className="nav-count">{leads.length}</span>
        </button>
        <div className="side-label pipeline-label">YOUR PIPELINE</div>
        {STATUSES.map((status) => (
          <button
            key={status}
            className="nav-item status-nav"
            onClick={() => {
              setStatusFilter(status);
              setMobileNav(false);
            }}
          >
            <span className={`mini-dot dot-${status.toLowerCase()}`} />
            {status}
            <span className="nav-count">
              {leads.filter((l) => l.status === status).length}
            </span>
          </button>
        ))}
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <Sparkles size={16} />
            </div>
            <b>Small steps add up.</b>
            <p>A thoughtful follow-up can turn a maybe into a yes.</p>
          </div>
          <div className="profile-row">
            <div className="profile-avatar">{initials(user.name)}</div>
            <div className="profile-info">
              <b>{user.name}</b>
              <small>{user.email}</small>
            </div>
            <button
              className="icon-btn logout-btn"
              title="Log out"
              onClick={logout}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu icon-btn"
            onClick={() => setMobileNav(!mobileNav)}
          >
            <Menu />
          </button>
          <div className="breadcrumb">
            Workspace <span>/</span> <b>Overview</b>
          </div>
          <div className="topbar-right">
            <span className="today-label">
              <CalendarDays size={15} />
              {new Date().toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
              })}
            </span>
            <span className="topbar-divider" />
            <button className="icon-btn notification-btn" title="Notifications">
              <Bell size={18} />
              <i />
            </button>
            <div className="top-avatar">{initials(user.name)}</div>
          </div>
        </header>
        <div className="content-wrap">
          <section className="welcome-row">
            <div>
              <span className="eyebrow muted">
                YOUR WORKSPACE, YOUR PROGRESS
              </span>
              <h1>
                {new Date().getHours() < 12 && new Date().getHours() >= 5
                  ? "Good morning"
                  : new Date().getHours() < 17 && new Date().getHours() >= 12
                    ? "Good afternoon"
                    : "Good evening"}
                , {user.name.split(" ")[0]}
                <span className="wave"> ✳</span>
              </h1>
              <p className="subtle">
                Here's what's happening with your relationships today.
              </p>
            </div>
            <button
              className="primary-btn add-top"
              onClick={() => setModal({ lead: null })}
            >
              <Plus size={17} /> Add a lead
            </button>
          </section>

          <section className="metric-grid">
            <article className="metric-card metric-total">
              <div className="metric-top">
                <span>Total leads</span>
                <span className="metric-icon">
                  <Users size={17} />
                </span>
              </div>
              <div className="metric-value">{metrics.total}</div>
              <div className="metric-foot">
                <span className="metric-foot-mark">
                  <Activity size={13} />
                </span>{" "}
                All your opportunities in one view
              </div>
              <div className="metric-decoration">01</div>
            </article>
            <article className="metric-card">
              <div className="metric-top">
                <span>New leads</span>
                <span className="metric-icon green-icon">
                  <Sparkles size={17} />
                </span>
              </div>
              <div className="metric-value">{metrics.fresh}</div>
              <div className="metric-foot">
                <span className="tiny-dot green-dot" /> Ready for a first hello
              </div>
            </article>
            <article className="metric-card">
              <div className="metric-top">
                <span>Contacted</span>
                <span className="metric-icon blue-icon">
                  <Phone size={17} />
                </span>
              </div>
              <div className="metric-value">{metrics.contacted}</div>
              <div className="metric-foot">
                <span className="tiny-dot blue-dot" /> Conversations underway
              </div>
            </article>
            <article className="metric-card">
              <div className="metric-top">
                <span>Converted</span>
                <span className="metric-icon orange-icon">
                  <Target size={17} />
                </span>
              </div>
              <div className="metric-value">{metrics.converted}</div>
              <div className="metric-foot">
                <span className="metric-foot-mark orange-mark">
                  <ArrowUpRight size={13} />
                </span>{" "}
                {conversion}% conversion rate
              </div>
            </article>
          </section>

          <section className="pipeline-strip">
            <div className="pipeline-intro">
              <span className="eyebrow muted">AT A GLANCE</span>
              <b>Your pipeline</b>
              <small>A quick read on where things stand.</small>
            </div>
            <div className="pipeline-track">
              {STATUSES.map((s, i) => (
                <div className="pipeline-stage" key={s}>
                  <div className="pipeline-stage-top">
                    <span
                      className={`pipeline-marker marker-${s.toLowerCase()}`}
                    />
                    <b>{leads.filter((l) => l.status === s).length}</b>
                  </div>
                  <span>{s}</span>
                  <div className="pipeline-bar">
                    <i
                      style={{
                        width: `${metrics.total ? (leads.filter((l) => l.status === s).length / metrics.total) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="pipeline-conversion">
              <span>{conversion}%</span>
              <small>converted</small>
            </div>
          </section>

          <section className="leads-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow muted">
                  THE PEOPLE BEHIND THE NUMBERS
                </span>
                <h2>
                  All leads <span className="count-badge">{leads.length}</span>
                </h2>
              </div>
              <button
                className="secondary-btn export-btn"
                onClick={() => {
                  const headers = [
                    "Full Name",
                    "Email",
                    "Phone",
                    "Company",
                    "Source",
                    "Status",
                    "Created Date",
                  ];
                  const rows = leads.map((l) => [
                    l.fullName,
                    l.email,
                    l.phone,
                    l.company,
                    l.source,
                    l.status,
                    dateLabel(l.createdAt),
                  ]);
                  const csv = [headers, ...rows]
                    .map((row) =>
                      row
                        .map(
                          (v) => `"${String(v ?? "").replaceAll('"', '""')}"`,
                        )
                        .join(","),
                    )
                    .join("\n");
                  const link = document.createElement("a");
                  link.href = URL.createObjectURL(
                    new Blob([csv], { type: "text/csv" }),
                  );
                  link.download = "clientnest-leads.csv";
                  link.click();
                  URL.revokeObjectURL(link.href);
                }}
              >
                Export CSV <ArrowDownRight size={15} />
              </button>
            </div>
            <div className="toolbar">
              <div className="search-box">
                <Search size={17} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search people, companies, email..."
                />
                {query && (
                  <button onClick={() => setQuery("")}>
                    <X size={14} />
                  </button>
                )}
              </div>
              <div className="filter-group">
                <SlidersHorizontal size={16} />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option>All statuses</option>
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <span className="filter-divider" />
                <select
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value)}
                >
                  <option>All sources</option>
                  {SOURCES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table className="leads-table">
                <thead>
                  <tr>
                    <th>CONTACT</th>
                    <th>COMPANY</th>
                    <th>SOURCE</th>
                    <th>STATUS</th>
                    <th>ADDED</th>
                    <th>FOLLOW-UP</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7">
                        <div className="empty-state">
                          <div className="empty-icon">
                            <Activity />
                          </div>
                          <b>Loading your leads...</b>
                        </div>
                      </td>
                    </tr>
                  ) : leads.length ? (
                    leads.map((lead) => (
                      <tr key={lead._id}>
                        <td>
                          <div className="contact-cell">
                            <div
                              className={`contact-avatar avatar-${lead.fullName.charCodeAt(0) % 5}`}
                            >
                              {initials(lead.fullName)}
                            </div>
                            <div>
                              <b>{lead.fullName}</b>
                              <small>{lead.email}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="company-cell">
                            {lead.company || "—"}
                          </span>
                        </td>
                        <td>
                          <span className="source-cell">{lead.source}</span>
                        </td>
                        <td>
                          <select
                            aria-label={`Status for ${lead.fullName}`}
                            className={`status-select status-${lead.status.toLowerCase()}`}
                            value={lead.status}
                            onChange={(e) => changeStatus(lead, e.target.value)}
                          >
                            {STATUSES.map((s) => (
                              <option key={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                        <td className="date-cell">
                          {dateLabel(lead.createdAt)}
                        </td>
                        <td className="date-cell">
                          {dateLabel(lead.followUpDate)}
                        </td>
                        <td>
                          <div className="row-actions">
                            <button
                              className="icon-btn"
                              title="Edit lead"
                              onClick={() => setModal({ lead })}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              className="icon-btn delete-action"
                              title="Delete lead"
                              onClick={() => deleteLead(lead)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7">
                        <div className="empty-state">
                          <div className="empty-icon">
                            <Users size={22} />
                          </div>
                          <b>
                            {query ||
                            statusFilter !== "All statuses" ||
                            sourceFilter !== "All sources"
                              ? "No leads match those filters."
                              : "Your next great connection starts here."}
                          </b>
                          <p>
                            {query ||
                            statusFilter !== "All statuses" ||
                            sourceFilter !== "All sources"
                              ? "Try a different search or clear a filter."
                              : "Add your first lead and start building momentum."}
                          </p>
                          {!query &&
                            statusFilter === "All statuses" &&
                            sourceFilter === "All sources" && (
                              <button
                                className="primary-btn"
                                onClick={() => setModal({ lead: null })}
                              >
                                <Plus size={16} /> Add your first lead
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="table-foot">
              <span>
                Showing <b>{leads.length}</b>{" "}
                {leads.length === 1 ? "lead" : "leads"}
              </span>
              <span>
                Keep the conversation going{" "}
                <span className="foot-spark">✳</span>
              </span>
            </div>
          </section>
          <footer className="page-footer">
            <span>
              CLIENTNEST <b>·</b> MAKE EVERY CONNECTION COUNT.
            </span>
            <span>Made for thoughtful follow-through.</span>
          </footer>
        </div>
      </main>
      {mobileNav && (
        <div className="mobile-scrim" onClick={() => setMobileNav(false)} />
      )}
      {modal && (
        <LeadModal
          lead={modal.lead}
          onClose={() => setModal(null)}
          onSave={saveLead}
        />
      )}
      {toast && (
        <div className="toast">
          <Check size={16} />
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;

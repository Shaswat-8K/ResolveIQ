import { useEffect, useMemo, useState } from "react";
import {
  Activity, AlertCircle, Bell, CheckCircle2, Clock3, Command,
  Layers3, Plus, RefreshCw, Search, Sparkles, Ticket, TrendingUp,
  Users, X, Zap, CircleHelp, Settings2, ArrowUpRight, Bot,
  ScanSearch, ChartNoAxesCombined,
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie,
  PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import Sidebar from "./components/Sidebar";

const API = "http://localhost:5001";
const COLORS = ["#22d3ee", "#2dd4bf", "#fbbf24", "#fb7185", "#a78bfa", "#60a5fa"];

function Panel({ title, subtitle, action, children, className = "" }) {
  return (
    <section className={`rounded-2xl border border-slate-800/90 bg-[#111827]/90 p-5 shadow-[0_12px_40px_rgba(0,0,0,0.14)] ${className}`}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-wide text-slate-100">{title}</h2>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function MetricCard({ label, value, detail, icon: Icon, accent = "cyan" }) {
  const accents = {
    cyan: "text-cyan-300 border-cyan-400/20 bg-cyan-400/10",
    teal: "text-teal-300 border-teal-400/20 bg-teal-400/10",
    amber: "text-amber-300 border-amber-400/20 bg-amber-400/10",
    rose: "text-rose-300 border-rose-400/20 bg-rose-400/10",
  };
  return (
    <div className="group rounded-2xl border border-slate-800 bg-[#111827] p-4 transition hover:-translate-y-0.5 hover:border-cyan-400/30 hover:shadow-[0_0_26px_rgba(34,211,238,0.07)] sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</p>
        <span className={`rounded-xl border p-2 ${accents[accent]}`}><Icon size={17} /></span>
      </div>
      <p className="mt-5 text-3xl font-semibold tracking-tight text-white">{value}</p>
      <p className="mt-2 text-[11px] text-slate-500">{detail}</p>
    </div>
  );
}

function EmptyState({ text }) {
  return <div className="flex h-full min-h-36 items-center justify-center rounded-xl border border-dashed border-slate-800 px-4 text-center text-xs text-slate-500">{text}</div>;
}

function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [analytics, setAnalytics] = useState({ totalTickets: 0, categoryStats: [], priorityStats: [], statusStats: [], dailyStats: [] });
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [submitting, setSubmitting] = useState(false);
  const [analyzingId, setAnalyzingId] = useState(null);
  const [checkingDuplicateId, setCheckingDuplicateId] = useState(null);
  const [duplicateResults, setDuplicateResults] = useState({});
  const [clusters, setClusters] = useState([]);
  const [clusterStats, setClusterStats] = useState({ totalTicketsAnalyzed: 0, totalClusters: 0, unclusteredTickets: 0 });
  const [loadingClusters, setLoadingClusters] = useState(false);
  const [clusterError, setClusterError] = useState("");
  const [clustersGenerated, setClustersGenerated] = useState(false);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  async function fetchTickets() {
    try {
      const response = await fetch(`${API}/api/tickets`);
      if (!response.ok) throw new Error("Failed to fetch tickets");
      setTickets(await response.json());
      setError("");
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  async function fetchAnalytics() {
    setAnalyticsLoading(true); setAnalyticsError("");
    try {
      const response = await fetch(`${API}/api/analytics`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to fetch analytics");
      setAnalytics(data);
    } catch (err) { setAnalyticsError(err.message); }
    finally { setAnalyticsLoading(false); }
  }

  useEffect(() => { fetchTickets(); fetchAnalytics(); }, []);

  async function createTicket(e) {
    e.preventDefault(); setSubmitting(true); setError("");
    try {
      const response = await fetch(`${API}/api/tickets`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, priority, category: "Uncategorized" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create ticket");
      setTickets((previous) => [data, ...previous]);
      setTitle(""); setDescription(""); setPriority("Medium"); setShowCreate(false);
      setClustersGenerated(false); await fetchAnalytics();
    } catch (err) { setError(err.message); }
    finally { setSubmitting(false); }
  }

  async function analyzeTicket(ticketId) {
    setAnalyzingId(ticketId); setError("");
    try {
      const response = await fetch(`${API}/api/tickets/${ticketId}/analyze`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "AI analysis failed");
      setTickets((previous) => previous.map((ticket) => ticket.id === ticketId ? data : ticket));
      setClustersGenerated(false); await fetchAnalytics();
    } catch (err) { setError(err.message); }
    finally { setAnalyzingId(null); }
  }

  async function findDuplicates(ticketId) {
    setCheckingDuplicateId(ticketId);
    setDuplicateResults((previous) => { const next = { ...previous }; delete next[ticketId]; return next; });
    try {
      const response = await fetch(`${API}/api/tickets/${ticketId}/duplicates`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Duplicate detection failed");
      setDuplicateResults((previous) => ({ ...previous, [ticketId]: data }));
    } catch (err) { setError(err.message); }
    finally { setCheckingDuplicateId(null); }
  }

  async function fetchClusters() {
    setLoadingClusters(true); setClusterError("");
    try {
      const response = await fetch(`${API}/api/clusters`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to fetch clusters");
      setClusters(data.clusters || []);
      setClusterStats({ totalTicketsAnalyzed: data.totalTicketsAnalyzed || 0, totalClusters: data.totalClusters || 0, unclusteredTickets: data.unclusteredTickets || 0 });
      setClustersGenerated(true);
    } catch (err) { setClusterError(err.message); }
    finally { setLoadingClusters(false); }
  }

  const totalTickets = tickets.length;
  const openTickets = tickets.filter((t) => t.status === "Open" || t.status === "In Progress").length;
  const resolvedTickets = tickets.filter((t) => t.status === "Resolved").length;
  const highPriority = tickets.filter((t) => t.priority === "High").length;
  const analyzedTickets = tickets.filter((t) => t.summary || (t.category && t.category !== "Uncategorized")).length;
  const negativeTickets = tickets.filter((t) => t.sentiment === "Negative").length;

  const trendData = useMemo(() => (analytics.dailyStats || []).map((item) => ({
    day: new Date(`${item.day}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    tickets: item.tickets,
  })), [analytics.dailyStats]);
  const filteredTickets = useMemo(() => tickets.filter((ticket) => `${ticket.title} ${ticket.description} ${ticket.category} ${ticket.status}`.toLowerCase().includes(search.toLowerCase())), [tickets, search]);
  const categoryData = (analytics.categoryStats || []).map((item) => ({ name: item.category || "Uncategorized", value: item.count }));
  const priorityData = (analytics.priorityStats || []).map((item) => ({ name: item.priority || "Unknown", count: item.count }));

  return (
    <div className="min-h-screen bg-[#090e19] text-slate-100 lg:flex">
      <Sidebar />
      <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8">
        <header className="mb-7 flex flex-col gap-4 border-b border-slate-800/80 pb-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-cyan-300"><span className="h-1.5 w-1.5 rounded-full bg-teal-400 shadow-[0_0_10px_#2dd4bf]" /> SUPPORT INTELLIGENCE</div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Overview</h1>
            <p className="mt-1 text-sm text-slate-500">A live view of your customer support operations.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-800 bg-[#111827] px-3 py-2.5 sm:min-w-64 sm:flex-none">
              <Search size={15} className="text-slate-500" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tickets..." className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600" />
              {search && <button onClick={() => setSearch("")} aria-label="Clear search"><X size={14} className="text-slate-500" /></button>}
            </label>
            <button onClick={() => { fetchTickets(); fetchAnalytics(); }} className="rounded-xl border border-slate-800 bg-[#111827] p-2.5 text-slate-400 transition hover:border-cyan-400/30 hover:text-cyan-300" title="Refresh dashboard"><RefreshCw size={16} /></button>
            <button className="relative rounded-xl border border-slate-800 bg-[#111827] p-2.5 text-slate-400" title="Notifications"><Bell size={16} /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-cyan-400" /></button>
            <span className="flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-3 py-2 text-[11px] font-medium text-teal-300"><span className="h-1.5 w-1.5 rounded-full bg-teal-400" /> API connected*</span>
          </div>
        </header>

        {error && <div className="mb-5 flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-300"><AlertCircle size={16} />{error}</div>}
        {analyticsError && <div className="mb-5 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-300">Analytics: {analyticsError}</div>}

        <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
          <MetricCard label="Total tickets" value={loading ? "—" : totalTickets} detail="Tickets stored in your database" icon={Ticket} accent="cyan" />
          <MetricCard label="Open tickets" value={loading ? "—" : openTickets} detail="Open and in-progress issues" icon={AlertCircle} accent="amber" />
          <MetricCard label="Resolved tickets" value={loading ? "—" : resolvedTickets} detail="Marked as successfully resolved" icon={CheckCircle2} accent="teal" />
          <MetricCard label="High priority" value={loading ? "—" : highPriority} detail="Tickets requiring attention" icon={Zap} accent="rose" />
        </section>

        <section className="mb-6 grid grid-cols-1 gap-4 2xl:grid-cols-[1.05fr_0.95fr_1.1fr]">
          <Panel title="Ticket activity" subtitle="Daily ticket creation · latest available dates" action={<span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2.5 py-1 text-[10px] text-cyan-300">LIVE DATA</span>}>
            <div className="h-56">
              {analyticsLoading ? <EmptyState text="Loading ticket activity..." /> : trendData.length === 0 ? <EmptyState text="No ticket creation data available yet." /> : (
                <ResponsiveContainer width="100%" height="100%"><AreaChart data={trendData} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
                  <defs><linearGradient id="resolveIqTrend" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22d3ee" stopOpacity={0.32} /><stop offset="95%" stopColor="#22d3ee" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid stroke="#243044" strokeDasharray="3 5" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 10, color: "#e2e8f0", fontSize: 12 }} />
                  <Area type="monotone" dataKey="tickets" stroke="#22d3ee" strokeWidth={2.5} fill="url(#resolveIqTrend)" activeDot={{ r: 5, fill: "#22d3ee" }} />
                </AreaChart></ResponsiveContainer>
              )}
            </div>
          </Panel>

          <Panel title="Tickets by category" subtitle="Distribution of classified issues">
            <div className="flex h-56 items-center gap-2">
              {analyticsLoading ? <div className="w-full"><EmptyState text="Loading categories..." /></div> : categoryData.length === 0 ? <div className="w-full"><EmptyState text="No category data available." /></div> : <>
                <div className="h-full min-w-0 flex-1"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryData} dataKey="value" nameKey="name" innerRadius="54%" outerRadius="78%" paddingAngle={3} stroke="none">{categoryData.map((entry, index) => <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 10, color: "#e2e8f0", fontSize: 12 }} /></PieChart></ResponsiveContainer></div>
                <div className="w-[46%] space-y-3">{categoryData.slice(0, 5).map((item, index) => <div key={item.name} className="flex items-center justify-between gap-2 text-[11px]"><span className="flex min-w-0 items-center gap-2 text-slate-400"><i className="h-2 w-2 shrink-0 rounded-full" style={{ background: COLORS[index % COLORS.length] }} /><span className="truncate">{item.name}</span></span><span className="font-medium text-slate-200">{item.value}</span></div>)}</div>
              </>}
            </div>
          </Panel>

          <Panel title="Priority distribution" subtitle="Current ticket urgency breakdown">
            <div className="h-56">
              {analyticsLoading ? <EmptyState text="Loading priorities..." /> : priorityData.length === 0 ? <EmptyState text="No priority data available." /> : <ResponsiveContainer width="100%" height="100%"><BarChart data={priorityData} layout="vertical" margin={{ top: 5, right: 12, left: 8, bottom: 0 }}>
                <CartesianGrid stroke="#243044" strokeDasharray="3 5" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={62} tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 10, color: "#e2e8f0", fontSize: 12 }} />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={17}>{priorityData.map((item) => <Cell key={item.name} fill={item.name === "High" ? "#fb7185" : item.name === "Medium" ? "#fbbf24" : "#2dd4bf"} />)}</Bar>
              </BarChart></ResponsiveContainer>}
            </div>
          </Panel>
        </section>

        <section className="mb-6 grid grid-cols-1 gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <Panel title="Ticket status" subtitle="Current distribution across your workflow" action={<span className="text-[10px] text-slate-500">{totalTickets} total</span>}>
            <div className="space-y-5">
              {[{ name: "Open / In Progress", count: openTickets, color: "#22d3ee" }, { name: "Resolved", count: resolvedTickets, color: "#2dd4bf" }].map((item) => {
                const percent = totalTickets ? Math.round(item.count / totalTickets * 100) : 0;
                return <div key={item.name}><div className="mb-2 flex justify-between text-xs"><span className="text-slate-400">{item.name}</span><span className="font-medium text-slate-200">{item.count} <span className="text-slate-500">({percent}%)</span></span></div><div className="h-2 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full transition-all" style={{ width: `${percent}%`, background: item.color }} /></div></div>;
              })}
            </div>
            <div className="mt-6 grid grid-cols-3 gap-2 border-t border-slate-800 pt-4 text-center"><div><p className="text-lg font-semibold text-white">{analyzedTickets}</p><p className="text-[10px] text-slate-500">AI analyzed*</p></div><div><p className="text-lg font-semibold text-rose-300">{negativeTickets}</p><p className="text-[10px] text-slate-500">Negative sentiment</p></div><div><p className="text-lg font-semibold text-amber-300">{highPriority}</p><p className="text-[10px] text-slate-500">High priority</p></div></div>
          </Panel>
          <Panel title="AI intelligence" subtitle="Analysis coverage and issue discovery" action={<span className="rounded-full border border-teal-400/20 bg-teal-400/10 px-2.5 py-1 text-[10px] text-teal-300">LOCAL AI</span>}>
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3"><span className="rounded-lg bg-cyan-400/10 p-2 text-cyan-300"><Bot size={17} /></span><div className="min-w-0 flex-1"><p className="text-xs font-medium text-slate-200">Tickets analyzed</p><p className="mt-1 text-[10px] text-slate-500">Tickets with AI-generated classification or summary</p></div><strong className="text-lg text-white">{analyzedTickets}</strong></div>
              <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3"><span className="rounded-lg bg-teal-400/10 p-2 text-teal-300"><Layers3 size={17} /></span><div className="min-w-0 flex-1"><p className="text-xs font-medium text-slate-200">Related issue clusters</p><p className="mt-1 text-[10px] text-slate-500">Run clustering to refresh detected groups</p></div><strong className="text-lg text-white">{clustersGenerated ? clusterStats.totalClusters : "—"}</strong></div>
              <button onClick={fetchClusters} disabled={loadingClusters} className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-xs font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50"><Sparkles size={15} />{loadingClusters ? "Analyzing ticket relationships..." : "Generate issue clusters"}</button>
            </div>
          </Panel>
        </section>

        <section className="mb-6">
          <Panel title="Recent tickets" subtitle="Search, analyze and identify related customer issues" action={<button onClick={() => setShowCreate((v) => !v)} className="flex items-center gap-2 rounded-lg bg-cyan-400 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-300"><Plus size={14} /> New ticket</button>}>
            {showCreate && <form onSubmit={createTicket} className="mb-5 grid gap-3 rounded-xl border border-cyan-400/20 bg-slate-900/80 p-4 md:grid-cols-2"><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ticket title" required className="rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2.5 text-xs outline-none focus:border-cyan-400/50" /><select value={priority} onChange={(e) => setPriority(e.target.value)} className="rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2.5 text-xs outline-none"><option>Low</option><option>Medium</option><option>High</option></select><textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the customer issue..." required rows={3} className="rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2.5 text-xs outline-none focus:border-cyan-400/50 md:col-span-2" /><div className="flex justify-end gap-2 md:col-span-2"><button type="button" onClick={() => setShowCreate(false)} className="rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-400 hover:text-white">Cancel</button><button disabled={submitting} className="rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-slate-950 disabled:opacity-50">{submitting ? "Creating..." : "Create ticket"}</button></div></form>}
            {loading ? <EmptyState text="Loading tickets..." /> : filteredTickets.length === 0 ? <EmptyState text={search ? "No tickets match your search." : "No tickets found yet. Create your first ticket."} /> : <div className="space-y-2">{filteredTickets.map((ticket) => {
              const duplicateData = duplicateResults[ticket.id];
              const statusClass = ticket.status === "Resolved" ? "border-teal-400/20 bg-teal-400/10 text-teal-300" : ticket.status === "In Progress" ? "border-amber-400/20 bg-amber-400/10 text-amber-300" : "border-cyan-400/20 bg-cyan-400/10 text-cyan-300";
              const priorityClass = ticket.priority === "High" ? "text-rose-300" : ticket.priority === "Medium" ? "text-amber-300" : "text-teal-300";
              return <article key={ticket.id} className="rounded-xl border border-slate-800 bg-slate-900/55 p-4 transition hover:border-slate-700">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-medium text-slate-100">{ticket.title}</h3><span className="text-[10px] text-slate-600">#{ticket.id}</span></div><p className="mt-1 line-clamp-2 text-xs text-slate-500">{ticket.summary || ticket.description}</p><div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-slate-500"><span>{ticket.category || "Uncategorized"}</span><span>·</span><span className={priorityClass}>{ticket.priority || "Medium"} priority</span>{ticket.sentiment && <><span>·</span><span>{ticket.sentiment} sentiment</span></>}</div></div>
                  <div className="flex flex-wrap items-center gap-2"><span className={`rounded-full border px-2.5 py-1 text-[10px] ${statusClass}`}>{ticket.status}</span><button onClick={() => analyzeTicket(ticket.id)} disabled={analyzingId === ticket.id} className="flex items-center gap-1.5 rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-2.5 py-2 text-[10px] text-cyan-300 hover:bg-cyan-400/10 disabled:opacity-50"><Sparkles size={12} />{analyzingId === ticket.id ? "Analyzing" : "Analyze"}</button><button onClick={() => findDuplicates(ticket.id)} disabled={checkingDuplicateId === ticket.id} className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-2 text-[10px] text-slate-300 hover:border-slate-500 disabled:opacity-50"><ScanSearch size={12} />{checkingDuplicateId === ticket.id ? "Searching" : "Find similar"}</button></div>
                </div>
                {duplicateData && <div className="mt-3 rounded-lg border border-slate-700 bg-[#0b1220] p-3"><div className="mb-2 flex justify-between text-xs"><span className="font-medium text-cyan-300">Similar tickets</span><span className="text-slate-500">{duplicateData.matchesFound} match(es)</span></div>{duplicateData.matchesFound === 0 ? <p className="text-xs text-slate-500">No similar tickets found. This appears to be a unique issue.</p> : duplicateData.duplicates.map((match) => <div key={match.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 py-2 text-xs"><span className="text-slate-300">#{match.id} · {match.title}</span><strong className="text-teal-300">{(match.similarity * 100).toFixed(1)}%</strong></div>)}</div>}
              </article>;
            })}</div>}
          </Panel>
        </section>

        <section className="mb-8">
          <Panel title="Issue clusters" subtitle="Tickets grouped by semantic similarity using graph connected components" action={<button onClick={fetchClusters} disabled={loadingClusters} className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-cyan-400/30 hover:text-cyan-300 disabled:opacity-50"><RefreshCw size={13} className={loadingClusters ? "animate-spin" : ""} /> Refresh clusters</button>}>
            {clusterError && <p className="mb-3 text-xs text-rose-300">{clusterError}</p>}
            <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">{[{ label: "Tickets analyzed", value: clusterStats.totalTicketsAnalyzed }, { label: "Clusters found", value: clusterStats.totalClusters }, { label: "Unclustered tickets", value: clusterStats.unclusteredTickets }].map((item) => <div key={item.label} className="rounded-xl border border-slate-800 bg-slate-900/70 p-3"><p className="text-[10px] text-slate-500">{item.label}</p><p className="mt-1 text-xl font-semibold text-white">{item.value}</p></div>)}</div>
            {!clustersGenerated && !loadingClusters ? <EmptyState text="Generate clusters to discover groups of related support tickets." /> : loadingClusters ? <EmptyState text="Analyzing ticket embeddings and building clusters..." /> : clusters.length === 0 ? <EmptyState text="No related ticket groups found. Your tickets may represent unique issues." /> : <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">{clusters.map((cluster) => <div key={cluster.clusterId} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"><div className="mb-3 flex items-center justify-between gap-2"><div><h3 className="text-xs font-semibold text-cyan-300">{cluster.name}</h3><p className="mt-1 text-[10px] text-slate-500">{cluster.ticketCount} related tickets</p></div><span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-1 text-[10px] text-cyan-300">Cluster #{cluster.clusterId}</span></div><div className="space-y-2">{cluster.tickets.map((ticket) => <div key={ticket.id} className="rounded-lg border border-slate-800 bg-[#0b1220] p-3"><p className="text-xs font-medium text-slate-200">{ticket.title}</p><p className="mt-1 text-[10px] text-slate-500">Ticket #{ticket.id} · {ticket.category} · {ticket.priority} · {ticket.status}</p></div>)}</div></div>)}</div>}
          </Panel>
        </section>
        <footer className="border-t border-slate-800/80 py-4 text-center text-[10px] text-slate-600">ResolveIQ · Customer support intelligence · Built with React, Express, SQLite and local AI</footer>
      </main>
    </div>
  );
}

export default Dashboard;

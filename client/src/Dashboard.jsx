
import { useEffect, useState } from "react";

import {
  Search,
  Bell,
  AlertCircle,
  CheckCircle2,
  Clock,
  Ticket,
  Sparkles,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import Sidebar from "./components/Sidebar";

// Demo chart data
const ticketData = [
  { day: "Mon", tickets: 45 },
  { day: "Tue", tickets: 60 },
  { day: "Wed", tickets: 52 },
  { day: "Thu", tickets: 85 },
  { day: "Fri", tickets: 70 },
  { day: "Sat", tickets: 95 },
  { day: "Sun", tickets: 78 },
];

function StatCard({ title, value, change, icon: Icon }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <div className="flex justify-between items-center">
        <p className="text-slate-400 text-sm">{title}</p>
        <Icon className="text-violet-400" size={20} />
      </div>

      <h2 className="text-3xl font-bold mt-4">{value}</h2>

      <p className="text-xs mt-3 text-slate-400">{change}</p>
    </div>
  );
}

function Dashboard() {
  // Ticket data and loading states
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Ticket creation form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [submitting, setSubmitting] = useState(false);

  // AI analysis state
  const [analyzingId, setAnalyzingId] = useState(null);

  // Duplicate detection states
  const [checkingDuplicateId, setCheckingDuplicateId] = useState(null);
  const [duplicateResults, setDuplicateResults] = useState({});

  // Issue clustering states
  const [clusters, setClusters] = useState([]);
  const [clusterStats, setClusterStats] = useState({
    totalTicketsAnalyzed: 0,
    totalClusters: 0,
    unclusteredTickets: 0,
  });
  const [loadingClusters, setLoadingClusters] = useState(false);
  const [clusterError, setClusterError] = useState("");
  const [clustersGenerated, setClustersGenerated] = useState(false);

  // Fetch tickets when dashboard loads
  useEffect(() => {
    async function fetchTickets() {
      try {
        const response = await fetch(
          "http://localhost:5001/api/tickets"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch tickets");
        }

        const data = await response.json();
        setTickets(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchTickets();
  }, []);

  // Create a new ticket
  async function createTicket(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5001/api/tickets",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title,
            description,
            priority,
            category: "Uncategorized",
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Could not create ticket");
      }

      const newTicket = await response.json();

      setTickets((previousTickets) => [
        newTicket,
        ...previousTickets,
      ]);

      setTitle("");
      setDescription("");
      setPriority("Medium");

      // New tickets can change existing clusters
      setClustersGenerated(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  // Analyze a ticket using Llama through Ollama
  async function analyzeTicket(ticketId) {
    setAnalyzingId(ticketId);
    setError("");

    try {
      const response = await fetch(
        `http://localhost:5001/api/tickets/${ticketId}/analyze`,
        {
          method: "POST",
        }
      );

      if (!response.ok) {
        throw new Error("AI analysis failed");
      }

      const updatedTicket = await response.json();

      setTickets((previousTickets) =>
        previousTickets.map((ticket) =>
          ticket.id === ticketId ? updatedTicket : ticket
        )
      );

      setClustersGenerated(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzingId(null);
    }
  }

  // Find semantically similar tickets
  async function findDuplicates(ticketId) {
    setCheckingDuplicateId(ticketId);
    setError("");

    // Clear previous results for this ticket
    setDuplicateResults((previous) => {
      const updated = { ...previous };
      delete updated[ticketId];
      return updated;
    });

    try {
      const response = await fetch(
        `http://localhost:5001/api/tickets/${ticketId}/duplicates`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Duplicate detection failed"
        );
      }

      setDuplicateResults((previous) => ({
        ...previous,
        [ticketId]: data,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setCheckingDuplicateId(null);
    }
  }

  // Generate issue clusters
  async function fetchClusters() {
    setLoadingClusters(true);
    setClusterError("");

    try {
      const response = await fetch(
        "http://localhost:5001/api/clusters"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Failed to fetch clusters"
        );
      }

      setClusters(data.clusters);

      setClusterStats({
        totalTicketsAnalyzed: data.totalTicketsAnalyzed,
        totalClusters: data.totalClusters,
        unclusteredTickets: data.unclusteredTickets,
      });

      setClustersGenerated(true);
    } catch (err) {
      setClusterError(err.message);
    } finally {
      setLoadingClusters(false);
    }
  }

  // Calculate dashboard statistics
  const totalTickets = tickets.length;

  const openTickets = tickets.filter(
    (ticket) =>
      ticket.status === "Open" ||
      ticket.status === "In Progress"
  ).length;

  const resolvedTickets = tickets.filter(
    (ticket) => ticket.status === "Resolved"
  ).length;

  const statusPercentage = (count) =>
    totalTickets === 0
      ? 0
      : Math.round((count / totalTickets) * 100);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto">

        {/* Header */}
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-slate-400 mt-2">
              Here's what's happening with your support tickets.
            </p>
          </div>

          <div className="flex items-center gap-5">
            <Search className="text-slate-400" />
            <Bell className="text-slate-400" />

            <div className="w-10 h-10 rounded-full bg-violet-600 flex items-center justify-center font-bold">
              S
            </div>
          </div>
        </header>

        {/* Error message */}
        {error && (
          <div className="bg-red-500/10 text-red-400 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Statistics */}
        <section className="grid grid-cols-4 gap-5 mb-8">
          <StatCard
            title="Total Tickets"
            value={loading ? "..." : totalTickets}
            change="From your database"
            icon={Ticket}
          />

          <StatCard
            title="Open Issues"
            value={loading ? "..." : openTickets}
            change="Open + In Progress"
            icon={AlertCircle}
          />

          <StatCard
            title="Resolved"
            value={loading ? "..." : resolvedTickets}
            change="Successfully resolved"
            icon={CheckCircle2}
          />

          <StatCard
            title="Avg. Resolution"
            value="—"
            change="Requires resolution time tracking"
            icon={Clock}
          />
        </section>

        {/* Charts */}
        <section className="grid grid-cols-3 gap-5">

          {/* Ticket Trends */}
          <div className="col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex justify-between mb-6">
              <h2 className="font-semibold text-lg">
                Ticket Trends
              </h2>

              <span className="text-sm text-slate-400">
                Demo data
              </span>
            </div>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ticketData}>
                  <defs>
                    <linearGradient
                      id="ticketGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#8b5cf6"
                        stopOpacity={0.4}
                      />

                      <stop
                        offset="95%"
                        stopColor="#8b5cf6"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="#334155"
                    strokeDasharray="3 3"
                  />

                  <XAxis dataKey="day" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />

                  <Tooltip
                    contentStyle={{
                      background: "#0f172a",
                      border: "1px solid #334155",
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="tickets"
                    stroke="#8b5cf6"
                    fill="url(#ticketGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Ticket Status */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="font-semibold text-lg mb-6">
              Ticket Status
            </h2>

            {[
              {
                name: "Resolved",
                count: resolvedTickets,
                color: "bg-emerald-500",
              },
              {
                name: "Open / In Progress",
                count: openTickets,
                color: "bg-violet-500",
              },
            ].map((item) => (
              <div key={item.name} className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">
                    {item.name}
                  </span>

                  <span>
                    {loading
                      ? "..."
                      : `${statusPercentage(item.count)}%`}
                  </span>
                </div>

                <div className="h-2 bg-slate-800 rounded-full">
                  <div
                    className={`h-2 ${item.color} rounded-full`}
                    style={{
                      width: `${statusPercentage(item.count)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Create Ticket Form */}
        <section className="mt-8 bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="font-semibold text-lg mb-5">
            Create New Ticket
          </h2>

          <form onSubmit={createTicket} className="space-y-4">
            <input
              className="w-full bg-slate-800 rounded-lg p-3 outline-none"
              placeholder="Ticket title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <textarea
              className="w-full bg-slate-800 rounded-lg p-3 outline-none"
              placeholder="Describe the issue"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />

            <select
              className="bg-slate-800 rounded-lg p-3"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <button
              type="submit"
              disabled={submitting}
              className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 px-5 py-3 rounded-lg"
            >
              {submitting ? "Creating..." : "Create Ticket"}
            </button>
          </form>
        </section>

        {/* Recent Tickets */}
        <section className="mt-8 bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex justify-between mb-6">
            <h2 className="font-semibold text-lg">
              Recent Tickets
            </h2>

            <span className="text-sm text-slate-400">
              {totalTickets} total
            </span>
          </div>

          {loading ? (
            <p className="text-slate-400">
              Loading tickets...
            </p>
          ) : tickets.length === 0 ? (
            <p className="text-slate-400">
              No tickets found.
            </p>
          ) : (
            <div className="space-y-5">
              {tickets.map((ticket) => {
                const duplicateData = duplicateResults[ticket.id];

                return (
                  <div
                    key={ticket.id}
                    className="border-b border-slate-800 pb-5 last:border-0"
                  >
                    {/* Ticket information and actions */}
                    <div className="flex flex-wrap justify-between items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">
                          {ticket.title}
                        </p>

                        <p className="text-sm text-slate-500 mt-1">
                          {ticket.category} · Ticket #{ticket.id}
                        </p>

                        {ticket.summary && (
                          <p className="text-sm text-slate-400 mt-2">
                            <span className="text-violet-400">
                              AI Summary:
                            </span>{" "}
                            {ticket.summary}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs text-slate-400">
                          {ticket.priority}
                        </span>

                        <span className="text-xs text-slate-400">
                          {ticket.sentiment}
                        </span>

                        <span
                          className={`text-xs px-3 py-1 rounded-full ${
                            ticket.status === "Resolved"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : ticket.status === "In Progress"
                              ? "bg-amber-500/10 text-amber-400"
                              : "bg-violet-500/10 text-violet-400"
                          }`}
                        >
                          {ticket.status}
                        </span>

                        {/* AI analysis button */}
                        <button
                          onClick={() => analyzeTicket(ticket.id)}
                          disabled={analyzingId === ticket.id}
                          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 px-3 py-2 rounded-lg text-xs whitespace-nowrap"
                        >
                          <Sparkles size={14} />

                          {analyzingId === ticket.id
                            ? "Analyzing..."
                            : "Analyze with AI"}
                        </button>

                        {/* Duplicate detection button */}
                        <button
                          onClick={() => findDuplicates(ticket.id)}
                          disabled={checkingDuplicateId === ticket.id}
                          className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 px-3 py-2 rounded-lg text-xs whitespace-nowrap"
                        >
                          <Search size={14} />

                          {checkingDuplicateId === ticket.id
                            ? "Searching..."
                            : "Find Similar"}
                        </button>
                      </div>
                    </div>

                    {/* Duplicate detection results */}
                    {duplicateData && (
                      <div className="mt-4 ml-2 bg-slate-800/70 border border-slate-700 rounded-xl p-4">
                        <div className="flex justify-between items-center mb-3">
                          <h3 className="font-semibold text-sm text-violet-300">
                            Similar Tickets
                          </h3>

                          <span className="text-xs text-slate-400">
                            {duplicateData.matchesFound} match(es)
                          </span>
                        </div>

                        {duplicateData.matchesFound === 0 ? (
                          <p className="text-sm text-slate-400">
                            No similar tickets found. This appears to be a unique issue.
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {duplicateData.duplicates.map((match) => (
                              <div
                                key={match.id}
                                className="bg-slate-900 rounded-lg p-3 flex flex-wrap justify-between items-center gap-3"
                              >
                                <div className="min-w-0 flex-1">
                                  <p className="font-medium text-sm">
                                    {match.title}
                                  </p>

                                  <p className="text-xs text-slate-400 mt-1">
                                    Ticket #{match.id} · {match.category}
                                  </p>

                                  <p className="text-xs text-slate-500 mt-1">
                                    {match.description}
                                  </p>
                                </div>

                                <div className="text-right shrink-0">
                                  <p className="text-lg font-bold text-emerald-400">
                                    {(match.similarity * 100).toFixed(2)}%
                                  </p>

                                  <p className="text-xs text-slate-500">
                                    Similarity
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Issue Clusters */}
        <section className="mt-8 bg-slate-900 border border-slate-800 rounded-xl p-6">

          <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
            <div>
              <h2 className="font-semibold text-lg">
                Issue Clusters
              </h2>

              <p className="text-sm text-slate-400 mt-1">
                Automatically grouped related support tickets
              </p>
            </div>

            <button
              onClick={fetchClusters}
              disabled={loadingClusters}
              className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 px-4 py-2 rounded-lg text-sm"
            >
              {loadingClusters ? "Analyzing..." : "Generate Clusters"}
            </button>
          </div>

          {/* Cluster error */}
          {clusterError && (
            <p className="text-red-400 text-sm mb-4">
              {clusterError}
            </p>
          )}

          {/* Cluster statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

            <div className="bg-slate-800 rounded-lg p-4">
              <p className="text-slate-400 text-xs">
                Tickets Analyzed
              </p>

              <h3 className="text-2xl font-bold mt-2">
                {clusterStats.totalTicketsAnalyzed}
              </h3>
            </div>

            <div className="bg-slate-800 rounded-lg p-4">
              <p className="text-slate-400 text-xs">
                Clusters Found
              </p>

              <h3 className="text-2xl font-bold mt-2 text-violet-400">
                {clusterStats.totalClusters}
              </h3>
            </div>

            <div className="bg-slate-800 rounded-lg p-4">
              <p className="text-slate-400 text-xs">
                Unclustered Tickets
              </p>

              <h3 className="text-2xl font-bold mt-2">
                {clusterStats.unclusteredTickets}
              </h3>
            </div>

          </div>

          {/* Cluster results */}
          {!clustersGenerated && !loadingClusters ? (
            <p className="text-slate-400 text-sm">
              Click Generate Clusters to discover related customer issues.
            </p>
          ) : loadingClusters ? (
            <p className="text-slate-400 text-sm">
              Analyzing ticket similarities and generating clusters...
            </p>
          ) : clusters.length === 0 ? (
            <p className="text-slate-400 text-sm">
              No related ticket groups found. Your tickets may represent unique issues.
            </p>
          ) : (
            <div className="space-y-5">

              {clusters.map((cluster) => (
                <div
                  key={cluster.clusterId}
                  className="border border-slate-700 rounded-xl p-5"
                >

                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="font-semibold text-violet-300">
                        {cluster.name}
                      </h3>

                      <p className="text-xs text-slate-400 mt-1">
                        {cluster.ticketCount} related tickets
                      </p>
                    </div>

                    <span className="bg-violet-500/10 text-violet-400 text-xs px-3 py-1 rounded-full">
                      Cluster #{cluster.clusterId}
                    </span>
                  </div>

                  <div className="space-y-3">

                    {cluster.tickets.map((ticket) => (
                      <div
                        key={ticket.id}
                        className="bg-slate-800 rounded-lg p-4"
                      >

                        <div className="flex flex-wrap justify-between gap-3">

                          <div className="min-w-0">
                            <p className="font-medium text-sm">
                              {ticket.title}
                            </p>

                            <p className="text-xs text-slate-400 mt-1">
                              Ticket #{ticket.id} · {ticket.category}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">

                            <span
                              className={`text-xs px-2 py-1 rounded-full ${
                                ticket.priority === "High"
                                  ? "bg-red-500/10 text-red-400"
                                  : ticket.priority === "Medium"
                                  ? "bg-amber-500/10 text-amber-400"
                                  : "bg-emerald-500/10 text-emerald-400"
                              }`}
                            >
                              {ticket.priority}
                            </span>

                            <span
                              className={`text-xs px-2 py-1 rounded-full ${
                                ticket.status === "Resolved"
                                  ? "bg-emerald-500/10 text-emerald-400"
                                  : ticket.status === "In Progress"
                                  ? "bg-amber-500/10 text-amber-400"
                                  : "bg-violet-500/10 text-violet-400"
                              }`}
                            >
                              {ticket.status}
                            </span>

                          </div>

                        </div>

                        <p className="text-sm text-slate-400 mt-3">
                          {ticket.description}
                        </p>

                      </div>
                    ))}

                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default Dashboard;

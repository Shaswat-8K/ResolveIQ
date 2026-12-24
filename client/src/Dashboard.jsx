
import {
  Search,
  Bell,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle2,
  Clock,
  Ticket,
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

const ticketData = [
  { day: "Mon", tickets: 45 },
  { day: "Tue", tickets: 60 },
  { day: "Wed", tickets: 52 },
  { day: "Thu", tickets: 85 },
  { day: "Fri", tickets: 70 },
  { day: "Sat", tickets: 95 },
  { day: "Sun", tickets: 78 },
];

const issues = [
  { name: "Login failures", tickets: 128, priority: "High" },
  { name: "Payment duplication", tickets: 86, priority: "High" },
  { name: "Slow dashboard loading", tickets: 64, priority: "Medium" },
  { name: "Password reset issues", tickets: 42, priority: "Low" },
];

function StatCard({ title, value, change, icon: Icon, positive }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <div className="flex justify-between items-center">
        <p className="text-slate-400 text-sm">{title}</p>
        <Icon className="text-violet-400" size={20} />
      </div>

      <h2 className="text-3xl font-bold mt-4">{value}</h2>

      <p className={`text-xs mt-3 ${positive ? "text-emerald-400" : "text-red-400"}`}>
        {change}
      </p>
    </div>
  );
}

function Dashboard() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto">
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

        <section className="grid grid-cols-4 gap-5 mb-8">
          <StatCard title="Total Tickets" value="1,284" change="+12.5% this week" icon={Ticket} positive />
          <StatCard title="Open Issues" value="186" change="+8.2% this week" icon={AlertCircle} positive={false} />
          <StatCard title="Resolved" value="1,098" change="+18.4% this week" icon={CheckCircle2} positive />
          <StatCard title="Avg. Resolution" value="4.2 hrs" change="-15% this week" icon={Clock} positive />
        </section>

        <section className="grid grid-cols-3 gap-5">
          <div className="col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex justify-between mb-6">
              <h2 className="font-semibold text-lg">Ticket Trends</h2>
              <span className="text-sm text-slate-400">Last 7 days</span>
            </div>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ticketData}>
                  <defs>
                    <linearGradient id="ticketGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                  <XAxis dataKey="day" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #334155" }} />
                  <Area type="monotone" dataKey="tickets" stroke="#8b5cf6" fill="url(#ticketGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="font-semibold text-lg mb-6">Ticket Status</h2>

            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Resolved</span>
                  <span>85%</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full">
                  <div className="h-2 bg-emerald-500 rounded-full w-[85%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Open</span>
                  <span>12%</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full">
                  <div className="h-2 bg-violet-500 rounded-full w-[12%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Pending</span>
                  <span>3%</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full">
                  <div className="h-2 bg-amber-500 rounded-full w-[3%]" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex justify-between mb-6">
            <h2 className="font-semibold text-lg">Top Recurring Issues</h2>
            <button className="text-violet-400 text-sm">View all</button>
          </div>

          <div className="space-y-4">
            {issues.map((issue) => (
              <div key={issue.name} className="flex justify-between items-center border-b border-slate-800 pb-4 last:border-0">
                <div>
                  <p className="font-medium">{issue.name}</p>
                  <p className="text-sm text-slate-500 mt-1">
                    {issue.tickets} related tickets
                  </p>
                </div>

                <span className={`text-xs px-3 py-1 rounded-full ${
                  issue.priority === "High"
                    ? "bg-red-500/10 text-red-400"
                    : issue.priority === "Medium"
                    ? "bg-amber-500/10 text-amber-400"
                    : "bg-emerald-500/10 text-emerald-400"
                }`}>
                  {issue.priority} Priority
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;

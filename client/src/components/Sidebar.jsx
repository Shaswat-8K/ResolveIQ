import { useState } from "react";
import {
  Activity, BarChart3, CircleHelp, Command, LayoutDashboard,
  Layers3, Settings, Ticket, Zap,
} from "lucide-react";

function Sidebar() {
  const [active, setActive] = useState("Overview");
  const items = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Tickets", icon: Ticket },
    { name: "Issue Clusters", icon: Layers3 },
    { name: "Analytics", icon: BarChart3 },
  ];

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-slate-800 bg-[#080d17] px-4 py-4 text-white lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:border-b-0 lg:border-r lg:px-4 lg:py-5">
      <div className="mb-6 flex items-center gap-3 lg:mb-10">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-300/20 bg-cyan-400/10 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.12)]"><Zap size={19} /></div>
        <div><h1 className="text-base font-semibold tracking-tight">Resolve<span className="text-cyan-300">IQ</span></h1><p className="mt-0.5 text-[9px] uppercase tracking-[0.18em] text-slate-600">Support intelligence</p></div>
      </div>
      <p className="mb-3 hidden px-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-600 lg:block">Workspace</p>
      <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-1.5">
        {items.map(({ name, icon: Icon }) => <button key={name} onClick={() => setActive(name)} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition ${active === name ? "border border-cyan-400/10 bg-slate-800/90 text-cyan-200 shadow-[inset_2px_0_0_#22d3ee]" : "text-slate-500 hover:bg-slate-800/60 hover:text-slate-200"}`}><Icon size={16} />{name}</button>)}
      </nav>
      <div className="mt-5 hidden border-t border-slate-800 pt-4 lg:mt-auto lg:block">
        <button onClick={() => setActive("Settings")} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs ${active === "Settings" ? "text-cyan-200" : "text-slate-500 hover:bg-slate-800/60 hover:text-slate-200"}`}><Settings size={16} />Settings</button>
        <button onClick={() => setActive("Help")} className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs text-slate-500 hover:bg-slate-800/60 hover:text-slate-200"><CircleHelp size={16} />Help & support</button>
        <div className="mt-5 flex items-center gap-3 border-t border-slate-800 pt-4"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-400/15 text-[10px] font-semibold text-cyan-200">JD</div><div className="min-w-0"><p className="text-xs font-medium text-slate-300">Workspace</p><p className="text-[10px] text-slate-600">Local environment</p></div></div>
      </div>
    </aside>
  );
}

export default Sidebar;

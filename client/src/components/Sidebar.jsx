
import {
  LayoutDashboard,
  Ticket,
  Layers,
  BookOpen,
  BarChart3,
  Settings,
  LifeBuoy,
} from "lucide-react";

function Sidebar() {
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Tickets", icon: Ticket },
    { name: "Recurring Issues", icon: Layers },
    { name: "Knowledge Base", icon: BookOpen },
    { name: "Analytics", icon: BarChart3 },
  ];

  return (
    <aside className="w-64 min-h-screen bg-slate-950 text-white border-r border-slate-800 flex flex-col p-5">
      <h1 className="text-2xl font-bold mb-10">
        Resolve<span className="text-violet-400">IQ</span>
      </h1>

      <p className="text-xs text-slate-500 uppercase mb-4">
        Workspace
      </p>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm ${
                item.name === "Dashboard"
                  ? "bg-violet-600 text-white"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {item.name}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 pt-5 space-y-3">
        <button className="flex items-center gap-3 text-slate-400 text-sm">
          <Settings size={18} />
          Settings
        </button>

        <button className="flex items-center gap-3 text-slate-400 text-sm">
          <LifeBuoy size={18} />
          Help & Support
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;

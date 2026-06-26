import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Mail,
  Download,
  Upload,
  Rocket,
  BarChart3,
  FileText,
  Activity,
  Settings,
  Info,
  LogOut,
  Trophy,
  Menu,
  X,
  Circle,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLocation as useWouterLocation } from "wouter";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" },
  { icon: Users, label: "Lista de Espera", href: "/admin/waitlist" },
  { icon: Mail, label: "Emails", href: "/admin/emails" },
  { icon: Download, label: "Downloads", href: "/admin/analytics" },
  { icon: Upload, label: "Uploads", href: "/admin/files" },
  { icon: Rocket, label: "Lançamento", href: "/admin/launch" },
  { icon: BarChart3, label: "Analytics", href: "/admin/analytics" },
  { icon: FileText, label: "Logs do Sistema", href: "/admin/logs" },
  { icon: Activity, label: "Status do Sistema", href: "/admin/status" },
  { icon: Settings, label: "Configurações", href: "/admin/settings" },
  { icon: Info, label: "Sobre", href: "/admin/about" },
];

interface AdminLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export default function AdminLayout({ children, title, subtitle }: AdminLayoutProps) {
  const [location, navigate] = useWouterLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
    } catch {
      // ignore
    }
    toast.success("Sessão encerrada");
    navigate("/admin/login");
  };

  const { data: healthData } = trpc.adminHealth.check.useQuery(undefined, {
    refetchInterval: 30000,
  });

  const allOnline = healthData
    ? Object.values(healthData).every((v) => v.status === "online")
    : true;

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-[#1f1f1f]">
        <div className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-400 flex-shrink-0" />
          <span className="font-black text-lg text-white leading-tight">
            WIDCUP <span className="text-green-400">2026</span>
          </span>
        </div>
        <p className="text-gray-600 text-xs mt-1 uppercase tracking-wider">Painel Administrativo</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/admin/dashboard" && location.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href}>
              <a
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  isActive
                    ? "bg-green-400/10 text-green-400 font-semibold"
                    : "text-gray-400 hover:text-white hover:bg-[#1a1a1a]"
                }`}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                {item.label}
              </a>
            </Link>
          );
        })}
      </nav>

      {/* User / Logout */}
      <div className="px-3 py-4 border-t border-[#1f1f1f] space-y-1">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 bg-green-400/20 rounded-full flex items-center justify-center text-green-400 font-bold text-sm">
            YG
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-semibold truncate">Ytallo Gabriel</p>
            <span className="text-[10px] bg-green-400/10 text-green-400 px-2 py-0.5 rounded font-semibold uppercase">
              Administrador
            </span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-[#1a1a1a] transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sair do Sistema
        </button>
      </div>

      {/* Version */}
      <div className="px-5 py-3 border-t border-[#1f1f1f]">
        <p className="text-gray-700 text-xs">WidCup 2026 Admin</p>
        <p className="text-gray-700 text-xs">v1.0.0</p>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-white overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-52 bg-[#0d0d0d] border-r border-[#1f1f1f] flex-shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-52 bg-[#0d0d0d] border-r border-[#1f1f1f] z-50 lg:hidden"
            >
              <Sidebar />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-[#1f1f1f] bg-[#0d0d0d] flex-shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-gray-400 hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-white font-bold text-xl">{title}</h1>
              {subtitle && <p className="text-gray-500 text-sm">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Circle className={`w-2.5 h-2.5 fill-current ${allOnline ? "text-green-400" : "text-red-400"}`} />
              <span className="text-sm text-gray-400 hidden sm:block">
                {allOnline ? "Sistema Online" : "Atenção"}
              </span>
            </div>
            <div className="text-right hidden sm:block">
              <p className="text-gray-400 text-xs">{new Date().toLocaleDateString("pt-BR")}</p>
              <p className="text-gray-400 text-xs">{new Date().toLocaleTimeString("pt-BR")}</p>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

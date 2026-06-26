import { useAdmin } from "@/contexts/AdminContext";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { BarChart3, Download, Users, TrendingUp } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

export default function AdminAnalytics() {
  const [, navigate] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAdmin();
  const { data: stats } = trpc.dashboard.stats.useQuery(undefined, { refetchInterval: 30000 });
  const { data: downloadStats } = trpc.adminDownloads.stats.useQuery(undefined, { refetchInterval: 30000 });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) navigate("/admin/login");
  }, [isAuthenticated, authLoading, navigate]);

  // Build chart data
  const chartData = (() => {
    if (!stats?.registrations30d) return [];
    const map = new Map<string, number>();
    stats.registrations30d.forEach((r) => map.set(r.date, Number(r.count)));
    const result = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().split("T")[0];
      const label = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
      result.push({ date: label, cadastros: map.get(key) || 0 });
    }
    return result;
  })();

  const downloadData = [
    { name: "Android", downloads: downloadStats?.android ?? 0, fill: "#3b82f6" },
    { name: "iOS", downloads: downloadStats?.ios ?? 0, fill: "#a855f7" },
  ];

  return (
    <AdminLayout title="Analytics" subtitle="Estatísticas e métricas do sistema">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Cadastros", value: stats?.waitlistCount ?? 0, icon: Users, color: "text-green-400" },
          { label: "Emails Enviados", value: stats?.emailStats?.sent ?? 0, icon: TrendingUp, color: "text-blue-400" },
          { label: "Downloads Android", value: downloadStats?.android ?? 0, icon: Download, color: "text-blue-400" },
          { label: "Downloads iOS", value: downloadStats?.ios ?? 0, icon: Download, color: "text-purple-400" },
        ].map((item) => (
          <div key={item.label} className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <item.icon className={`w-4 h-4 ${item.color}`} />
              <p className="text-gray-500 text-xs">{item.label}</p>
            </div>
            <p className={`text-2xl font-black ${item.color}`}>{item.value.toLocaleString("pt-BR")}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Registrations Chart */}
        <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4 text-sm">Cadastros — Últimos 30 dias</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" />
              <XAxis dataKey="date" tick={{ fill: "#6b7280", fontSize: 10 }} tickLine={false} axisLine={false} interval={4} />
              <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: "#111", border: "1px solid #1f1f1f", borderRadius: 8 }} labelStyle={{ color: "#9ca3af" }} itemStyle={{ color: "#22c55e" }} />
              <Line type="monotone" dataKey="cadastros" stroke="#22c55e" strokeWidth={2} dot={{ fill: "#22c55e", r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Downloads Chart */}
        <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4 text-sm">Downloads por Plataforma</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={downloadData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" />
              <XAxis dataKey="name" tick={{ fill: "#6b7280", fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: "#111", border: "1px solid #1f1f1f", borderRadius: 8 }} labelStyle={{ color: "#9ca3af" }} />
              <Bar dataKey="downloads" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AdminLayout>
  );
}

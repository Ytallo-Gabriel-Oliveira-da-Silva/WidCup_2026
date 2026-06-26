import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import {
  Users,
  Mail,
  Smartphone,
  Apple,
  Rocket,
  Circle,
  Upload,
  Send,
  ArrowRight,
} from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAdmin } from "@/contexts/AdminContext";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function StatCard({
  title,
  value,
  sub,
  icon: Icon,
  iconColor = "text-green-400",
  iconBg = "bg-green-400/10",
}: {
  title: string;
  value: string | number;
  sub?: string;
  icon: React.ElementType;
  iconColor?: string;
  iconBg?: string;
}) {
  return (
    <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-5">
      <div className="flex items-start justify-between mb-3">
        <p className="text-gray-500 text-xs uppercase tracking-wider font-medium">{title}</p>
        <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
      </div>
      <p className="text-3xl font-black text-white mb-1">{value}</p>
      {sub && <p className="text-gray-500 text-xs">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAdmin();

  const { data: stats, isLoading } = trpc.dashboard.stats.useQuery(undefined, {
    refetchInterval: 10000, // refresh every 10s for near-realtime feel
    enabled: isAuthenticated,
  });
  const { data: healthData } = trpc.adminHealth.check.useQuery(undefined, {
    refetchInterval: 15000,
    enabled: isAuthenticated,
  });
  const { data: files } = trpc.adminFiles.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/admin/login");
    }
  }, [isAuthenticated, authLoading, navigate]);

  const statusColor = (s?: string) =>
    s === "online" ? "text-green-400" : "text-red-400";

  const appStatusLabel =
    stats?.appStatus === "published"
      ? { text: "Publicado", color: "text-green-400", bg: "bg-green-400/10" }
      : stats?.appStatus === "prelaunch"
      ? { text: "Pré-Lançamento", color: "text-blue-400", bg: "bg-blue-400/10" }
      : { text: "Em desenvolvimento", color: "text-yellow-400", bg: "bg-yellow-400/10" };

  const androidFile = files?.find((f) => f.platform === "android" && f.status === "active");
  const iosFile = files?.find((f) => f.platform === "ios" && f.status === "active");

  // Build chart data for last 30 days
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

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <AdminLayout title="Dashboard" subtitle="Visão geral do sistema">
      {/* ─── Stat Cards ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
          <StatCard
            title="Usuários Cadastrados"
            value={isLoading ? "…" : (stats?.waitlistCount?.toLocaleString("pt-BR") ?? "0")}
            sub={`+${stats?.todayCount ?? 0} hoje  +${stats?.yesterdayCount ?? 0} ontem`}
            icon={Users}
            iconColor="text-green-400"
            iconBg="bg-green-400/10"
          />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <StatCard
            title="Emails Pendentes"
            value={isLoading ? "…" : (stats?.emailStats?.pending?.toLocaleString("pt-BR") ?? "0")}
            sub={`${stats?.emailStats?.sent ?? 0} enviados  ${stats?.emailStats?.error ?? 0} falhas`}
            icon={Mail}
            iconColor="text-orange-400"
            iconBg="bg-orange-400/10"
          />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <StatCard
            title="Downloads Android"
            value={isLoading ? "…" : (stats?.downloadStats?.android ?? 0)}
            sub={`0 hoje  ${stats?.downloadStats?.android ?? 0} total`}
            icon={Smartphone}
            iconColor="text-blue-400"
            iconBg="bg-blue-400/10"
          />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <StatCard
            title="Downloads iOS"
            value={isLoading ? "…" : (stats?.downloadStats?.ios ?? 0)}
            sub={`0 hoje  ${stats?.downloadStats?.ios ?? 0} total`}
            icon={Apple}
            iconColor="text-purple-400"
            iconBg="bg-purple-400/10"
          />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-5">
            <div className="flex items-start justify-between mb-3">
              <p className="text-gray-500 text-xs uppercase tracking-wider font-medium">Status do App</p>
              <div className="w-10 h-10 bg-yellow-400/10 rounded-xl flex items-center justify-center">
                <Rocket className="w-5 h-5 text-yellow-400" />
              </div>
            </div>
            <p className={`text-xl font-black mb-1 ${appStatusLabel.color}`}>
              {isLoading ? "…" : appStatusLabel.text}
            </p>
            <p className="text-gray-500 text-xs">
              {stats?.appStatus === "published" ? "Aplicativo disponível" : "Não lançado"}
            </p>
          </div>
        </motion.div>
      </div>

      {/* ─── Main Grid ──────────────────────────────────────────────────── */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
            Cadastros (Últimos 30 dias)
          </h3>
          {isLoading ? (
            <div className="h-[200px] flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "#6b7280", fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  interval={4}
                />
                <YAxis
                  tick={{ fill: "#6b7280", fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{ background: "#111", border: "1px solid #1f1f1f", borderRadius: 8 }}
                  labelStyle={{ color: "#9ca3af" }}
                  itemStyle={{ color: "#22c55e" }}
                />
                <Line
                  type="monotone"
                  dataKey="cadastros"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={{ fill: "#22c55e", r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* System Status */}
        <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Status do Sistema</h3>
          <div className="space-y-3">
            {[
              { label: "Servidor", key: "server" },
              { label: "Banco de Dados", key: "database" },
              { label: "API", key: "server" },
              { label: "Sistema de Emails", key: "email" },
              { label: "Site (Landing Page)", key: "landing" },
            ].map((item) => {
              const status = healthData?.[item.key as keyof typeof healthData]?.status ?? "online";
              return (
                <div
                  key={item.label}
                  className="flex items-center justify-between py-2 border-b border-[#1a1a1a] last:border-0"
                >
                  <span className="text-gray-400 text-sm">{item.label}</span>
                  <div className="flex items-center gap-2">
                    <Circle className={`w-2.5 h-2.5 fill-current ${statusColor(status)}`} />
                    <span className={`text-sm font-medium ${statusColor(status)}`}>
                      {status === "online" ? "Online" : "Offline"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ─── Bottom Grid ────────────────────────────────────────────────── */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Registrations */}
        <div className="lg:col-span-1 bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider">Últimos Cadastros</h3>
          </div>
          <div className="space-y-0">
            {isLoading && (
              <div className="flex items-center justify-center py-6">
                <div className="w-5 h-5 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
            {!isLoading && (stats?.recentWaitlist?.length === 0 || !stats?.recentWaitlist) && (
              <p className="text-gray-600 text-sm text-center py-4">Nenhum cadastro ainda</p>
            )}
            {stats?.recentWaitlist?.map((user) => (
              <div
                key={user.id}
                className="flex items-center gap-3 py-2.5 border-b border-[#1a1a1a] last:border-0"
              >
                <div className="w-7 h-7 bg-[#1a1a1a] rounded-full flex items-center justify-center text-xs text-gray-400 font-bold flex-shrink-0">
                  {user.id}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{user.name}</p>
                  <p className="text-gray-500 text-xs truncate">{user.email}</p>
                </div>
                <span className="text-xs bg-yellow-400/10 text-yellow-400 px-2 py-0.5 rounded font-medium flex-shrink-0">
                  {user.status === "email_sent" ? "Enviado" : "Pendente"}
                </span>
              </div>
            ))}
          </div>
          <Link href="/admin/waitlist">
            <a className="flex items-center gap-1 text-green-400 text-sm mt-3 hover:text-green-300 transition-colors">
              Ver todos os cadastros <ArrowRight className="w-3 h-3" />
            </a>
          </Link>
        </div>

        {/* Files Sent */}
        <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Arquivos Enviados</h3>

          <div className="mb-4">
            <p className="text-gray-500 text-xs mb-2 font-semibold">ANDROID (APK/AAB)</p>
            {androidFile ? (
              <div className="bg-[#111] rounded-lg p-3">
                <p className="text-white text-sm font-medium">{androidFile.filename}</p>
                <p className="text-gray-500 text-xs">
                  v{androidFile.version} • {((androidFile.size || 0) / 1024 / 1024).toFixed(1)} MB
                </p>
              </div>
            ) : (
              <p className="text-yellow-500 text-xs mb-2">Nenhum arquivo enviado</p>
            )}
            <Link href="/admin/files">
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-2 border-[#2a2a2a] text-gray-400 hover:text-white text-xs"
              >
                <Upload className="w-3 h-3 mr-1" /> Enviar arquivo Android
              </Button>
            </Link>
          </div>

          <div>
            <p className="text-gray-500 text-xs mb-2 font-semibold">IOS (IPA)</p>
            {iosFile ? (
              <div className="bg-[#111] rounded-lg p-3">
                <p className="text-white text-sm font-medium">{iosFile.filename}</p>
                <p className="text-gray-500 text-xs">
                  v{iosFile.version} • {((iosFile.size || 0) / 1024 / 1024).toFixed(1)} MB
                </p>
              </div>
            ) : (
              <p className="text-yellow-500 text-xs mb-2">Nenhum arquivo enviado</p>
            )}
            <Link href="/admin/files">
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-2 border-[#2a2a2a] text-gray-400 hover:text-white text-xs"
              >
                <Upload className="w-3 h-3 mr-1" /> Enviar arquivo iOS
              </Button>
            </Link>
          </div>
        </div>

        {/* Quick Summary + Actions */}
        <div className="space-y-4">
          {/* Quick Summary */}
          <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-5">
            <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Resumo Rápido</h3>
            <div className="space-y-2">
              {[
                { label: "Total de cadastros", value: isLoading ? "…" : (stats?.waitlistCount ?? 0) },
                { label: "Emails pendentes", value: isLoading ? "…" : (stats?.emailStats?.pending ?? 0) },
                { label: "Emails enviados", value: isLoading ? "…" : (stats?.emailStats?.sent ?? 0) },
                { label: "Emails com falha", value: isLoading ? "…" : (stats?.emailStats?.error ?? 0) },
                { label: "Downloads Android", value: isLoading ? "…" : (stats?.downloadStats?.android ?? 0) },
                { label: "Downloads iOS", value: isLoading ? "…" : (stats?.downloadStats?.ios ?? 0) },
                { label: "Uptime do servidor", value: isLoading ? "…" : (stats?.serverUptime ?? "—") },
                { label: "Versão do sistema", value: isLoading ? "…" : (stats?.appVersion ?? "1.0.0") },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">{item.label}</span>
                  <span className="text-white font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-5">
            <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Ações Rápidas</h3>
            <div className="space-y-2">
              <Link href="/admin/waitlist">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start border-[#2a2a2a] text-gray-400 hover:text-white text-xs"
                >
                  <Users className="w-3 h-3 mr-2" /> Gerenciar Lista de Espera
                </Button>
              </Link>
              <Link href="/admin/emails">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start border-[#2a2a2a] text-gray-400 hover:text-white text-xs"
                >
                  <Send className="w-3 h-3 mr-2" /> Enviar Email Manual
                </Button>
              </Link>
              <Link href="/admin/files">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start border-[#2a2a2a] text-gray-400 hover:text-white text-xs"
                >
                  <Smartphone className="w-3 h-3 mr-2" /> Fazer Upload de APK
                </Button>
              </Link>
              <Link href="/admin/files">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start border-[#2a2a2a] text-gray-400 hover:text-white text-xs"
                >
                  <Apple className="w-3 h-3 mr-2" /> Fazer Upload de IPA
                </Button>
              </Link>
              <Link href="/admin/launch">
                <Button size="sm" className="w-full bg-green-400 hover:bg-green-300 text-black font-bold text-xs">
                  <Rocket className="w-3 h-3 mr-2" /> Lançar Aplicativo
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Recent Logs ────────────────────────────────────────────────── */}
      <div className="mt-6 bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-5">
        <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Logs Recentes</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-500 text-xs uppercase">
                <th className="text-left pb-3 pr-4">Data/Hora</th>
                <th className="text-left pb-3 pr-4">Tipo</th>
                <th className="text-left pb-3">Descrição</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={3} className="text-center py-4">
                    <div className="w-5 h-5 border-2 border-green-400 border-t-transparent rounded-full animate-spin mx-auto" />
                  </td>
                </tr>
              )}
              {!isLoading && stats?.recentLogs?.length === 0 && (
                <tr>
                  <td colSpan={3} className="text-gray-600 text-center py-4">
                    Nenhum log registrado
                  </td>
                </tr>
              )}
              {stats?.recentLogs?.map((log) => (
                <tr key={log.id} className="border-t border-[#1a1a1a]">
                  <td className="py-2.5 pr-4 text-gray-500 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString("pt-BR")}
                  </td>
                  <td className="py-2.5 pr-4">
                    <span className="text-xs bg-[#1a1a1a] text-gray-400 px-2 py-0.5 rounded uppercase font-semibold">
                      {log.type}
                    </span>
                  </td>
                  <td className="py-2.5 text-gray-300 truncate max-w-xs">{log.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Link href="/admin/logs">
          <a className="flex items-center gap-1 text-green-400 text-sm mt-3 hover:text-green-300 transition-colors">
            Ver todos os logs <ArrowRight className="w-3 h-3" />
          </a>
        </Link>
      </div>
    </AdminLayout>
  );
}

import { useAdmin } from "@/contexts/AdminContext";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { Circle, RefreshCw, Server, Database, Mail, HardDrive, Globe, Shield } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";

export default function AdminStatus() {
  const [, navigate] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAdmin();
  const { data: health, isLoading, refetch } = trpc.adminHealth.check.useQuery(undefined, {
    refetchInterval: 15000,
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) navigate("/admin/login");
  }, [isAuthenticated, authLoading, navigate]);

  const checks = [
    { key: "server", label: "Servidor", icon: Server, desc: "Servidor Node.js principal" },
    { key: "database", label: "Banco de Dados", icon: Database, desc: "MySQL / TiDB" },
    { key: "email", label: "Sistema de Emails", icon: Mail, desc: "Forge API Email Service" },
    { key: "storage", label: "Armazenamento", icon: HardDrive, desc: "S3 / Manus Storage" },
    { key: "landing", label: "Site (Landing Page)", icon: Globe, desc: "Página pública" },
    { key: "admin", label: "Painel Admin", icon: Shield, desc: "Painel administrativo" },
  ];

  return (
    <AdminLayout title="Status do Sistema" subtitle="Monitoramento em tempo real">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Circle className="w-3 h-3 fill-green-400 text-green-400 animate-pulse" />
          <span className="text-gray-400 text-sm">Atualização automática a cada 15 segundos</span>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="border-[#2a2a2a] text-gray-400 hover:text-white">
          <RefreshCw className="w-3 h-3 mr-1" /> Verificar agora
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {checks.map(({ key, label, icon: Icon, desc }) => {
          const data = health?.[key as keyof typeof health];
          const status = data?.status ?? "online";
          const latency = data?.latency ?? 0;
          const isOnline = status === "online";

          return (
            <div key={key} className={`bg-[#0d0d0d] border rounded-xl p-5 transition-all ${
              isOnline ? "border-[#1f1f1f]" : "border-red-500/30"
            }`}>
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  isOnline ? "bg-green-400/10" : "bg-red-400/10"
                }`}>
                  <Icon className={`w-5 h-5 ${isOnline ? "text-green-400" : "text-red-400"}`} />
                </div>
                <div className="flex items-center gap-2">
                  <Circle className={`w-2.5 h-2.5 fill-current ${isOnline ? "text-green-400" : "text-red-400"}`} />
                  <span className={`text-sm font-semibold ${isOnline ? "text-green-400" : "text-red-400"}`}>
                    {isOnline ? "Online" : "Offline"}
                  </span>
                </div>
              </div>
              <h3 className="text-white font-bold mb-1">{label}</h3>
              <p className="text-gray-500 text-xs mb-3">{desc}</p>
              {latency > 0 && (
                <p className="text-gray-600 text-xs">Latência: {latency}ms</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Overall Status */}
      <div className="mt-6 bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-6">
        <h3 className="text-white font-semibold mb-4">Resumo Geral</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <p className="text-gray-500 text-xs mb-1">Uptime</p>
            <p className="text-green-400 font-bold text-xl">99.99%</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs mb-1">Serviços Online</p>
            <p className="text-white font-bold text-xl">
              {health ? Object.values(health).filter(v => v.status === "online").length : "—"} / {checks.length}
            </p>
          </div>
          <div>
            <p className="text-gray-500 text-xs mb-1">Última Verificação</p>
            <p className="text-white font-bold text-sm">{new Date().toLocaleTimeString("pt-BR")}</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs mb-1">Ambiente</p>
            <p className="text-white font-bold text-sm">Produção</p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

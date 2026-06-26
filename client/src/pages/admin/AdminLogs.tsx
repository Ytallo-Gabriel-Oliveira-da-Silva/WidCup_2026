import { useAdmin } from "@/contexts/AdminContext";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { RefreshCw } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AdminLogs() {
  const [, navigate] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAdmin();
  const [page, setPage] = useState(1);
  const [levelFilter, setLevelFilter] = useState<string | undefined>(undefined);
  const [typeFilter, setTypeFilter] = useState<string | undefined>(undefined);

  const { data, isLoading, refetch } = trpc.adminLogs.list.useQuery(
    { page, limit: 50, level: levelFilter, type: typeFilter },
    { refetchInterval: 15000 }
  );

  useEffect(() => {
    if (!authLoading && !isAuthenticated) navigate("/admin/login");
  }, [isAuthenticated, authLoading, navigate]);

  const levelBadge = (level: string) => {
    const map: Record<string, string> = {
      info: "bg-blue-400/10 text-blue-400",
      warning: "bg-yellow-400/10 text-yellow-400",
      error: "bg-red-400/10 text-red-400",
      critical: "bg-red-600/20 text-red-300",
    };
    return (
      <span className={`text-xs px-2 py-0.5 rounded font-semibold uppercase ${map[level] || "bg-gray-400/10 text-gray-400"}`}>
        {level}
      </span>
    );
  };

  return (
    <AdminLayout title="Logs do Sistema" subtitle="Registro de eventos e atividades">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <Select value={levelFilter ?? "all"} onValueChange={(v) => { setLevelFilter(v === "all" ? undefined : v); setPage(1); }}>
          <SelectTrigger className="w-36 bg-[#0d0d0d] border-[#2a2a2a] text-white">
            <SelectValue placeholder="Nível" />
          </SelectTrigger>
          <SelectContent className="bg-[#111] border-[#2a2a2a]">
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="info">Info</SelectItem>
            <SelectItem value="warning">Alerta</SelectItem>
            <SelectItem value="error">Erro</SelectItem>
            <SelectItem value="critical">Crítico</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter ?? "all"} onValueChange={(v) => { setTypeFilter(v === "all" ? undefined : v); setPage(1); }}>
          <SelectTrigger className="w-40 bg-[#0d0d0d] border-[#2a2a2a] text-white">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent className="bg-[#111] border-[#2a2a2a]">
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="login">Login</SelectItem>
            <SelectItem value="logout">Logout</SelectItem>
            <SelectItem value="register">Cadastro</SelectItem>
            <SelectItem value="upload">Upload</SelectItem>
            <SelectItem value="download">Download</SelectItem>
            <SelectItem value="publish">Publicação</SelectItem>
            <SelectItem value="email">Email</SelectItem>
            <SelectItem value="security">Segurança</SelectItem>
            <SelectItem value="system">Sistema</SelectItem>
            <SelectItem value="config">Config</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="border-[#2a2a2a] text-gray-400 hover:text-white">
          <RefreshCw className="w-3 h-3 mr-1" /> Atualizar
        </Button>
        <span className="text-gray-500 text-sm self-center">{data?.total ?? 0} registros</span>
      </div>

      {/* Table */}
      <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1f1f1f]">
                {["Data/Hora", "Nível", "Tipo", "Descrição", "IP"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-gray-500 text-xs uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr><td colSpan={5} className="text-center py-8 text-gray-500">Carregando...</td></tr>
              )}
              {!isLoading && data?.items?.length === 0 && (
                <tr><td colSpan={5} className="text-center py-8 text-gray-500">Nenhum log encontrado</td></tr>
              )}
              {data?.items?.map((log) => (
                <tr key={log.id} className="border-b border-[#1a1a1a] hover:bg-[#111] transition-colors">
                  <td className="px-4 py-2.5 text-gray-500 whitespace-nowrap text-xs">
                    {new Date(log.createdAt).toLocaleString("pt-BR")}
                  </td>
                  <td className="px-4 py-2.5">{levelBadge(log.level)}</td>
                  <td className="px-4 py-2.5">
                    <span className="text-xs bg-[#1a1a1a] text-gray-400 px-2 py-0.5 rounded uppercase font-semibold">
                      {log.type}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-gray-300 max-w-md truncate">{log.message}</td>
                  <td className="px-4 py-2.5 text-gray-600 text-xs">{log.ip || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data && (data.totalPages ?? 0) > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#1f1f1f]">
            <p className="text-gray-500 text-xs">Página {page} de {data.totalPages ?? 1}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="border-[#2a2a2a] text-gray-400 hover:text-white text-xs">Anterior</Button>
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(data.totalPages ?? 1, p + 1))} disabled={page === (data.totalPages ?? 1)} className="border-[#2a2a2a] text-gray-400 hover:text-white text-xs">Próxima</Button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

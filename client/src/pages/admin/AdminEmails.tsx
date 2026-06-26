import { useAdmin } from "@/contexts/AdminContext";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Mail, Send, RefreshCw } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AdminEmails() {
  const [, navigate] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAdmin();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);

  const { data: stats } = trpc.adminEmails.stats.useQuery(undefined, { refetchInterval: 10000 });
  const { data, isLoading, refetch } = trpc.adminEmails.list.useQuery(
    { page, limit: 20, status: statusFilter },
    { refetchInterval: 15000 }
  );

  useEffect(() => {
    if (!authLoading && !isAuthenticated) navigate("/admin/login");
  }, [isAuthenticated, authLoading, navigate]);

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      pending: "bg-yellow-400/10 text-yellow-400",
      sending: "bg-blue-400/10 text-blue-400",
      sent: "bg-green-400/10 text-green-400",
      resent: "bg-green-400/10 text-green-400",
      error: "bg-red-400/10 text-red-400",
      cancelled: "bg-gray-400/10 text-gray-400",
    };
    const labels: Record<string, string> = {
      pending: "Pendente", sending: "Enviando", sent: "Enviado",
      resent: "Reenviado", error: "Erro", cancelled: "Cancelado",
    };
    return (
      <span className={`text-xs px-2 py-0.5 rounded font-semibold ${map[status] || "bg-gray-400/10 text-gray-400"}`}>
        {labels[status] || status}
      </span>
    );
  };

  return (
    <AdminLayout title="Emails" subtitle="Gerenciar fila de emails">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total", value: stats?.total ?? 0, color: "text-white" },
          { label: "Pendentes", value: stats?.pending ?? 0, color: "text-yellow-400" },
          { label: "Enviados", value: stats?.sent ?? 0, color: "text-green-400" },
          { label: "Erros", value: stats?.error ?? 0, color: "text-red-400" },
        ].map((s) => (
          <div key={s.label} className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-4">
            <p className="text-gray-500 text-xs mb-1">{s.label}</p>
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <Select value={statusFilter ?? "all"} onValueChange={(v) => { setStatusFilter(v === "all" ? undefined : v); setPage(1); }}>
          <SelectTrigger className="w-40 bg-[#0d0d0d] border-[#2a2a2a] text-white">
            <SelectValue placeholder="Todos os status" />
          </SelectTrigger>
          <SelectContent className="bg-[#111] border-[#2a2a2a]">
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="pending">Pendente</SelectItem>
            <SelectItem value="sending">Enviando</SelectItem>
            <SelectItem value="sent">Enviado</SelectItem>
            <SelectItem value="error">Erro</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="border-[#2a2a2a] text-gray-400 hover:text-white">
          <RefreshCw className="w-3 h-3 mr-1" /> Atualizar
        </Button>
      </div>

      {/* Table */}
      <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1f1f1f]">
                {["ID", "Nome", "Email", "Tipo", "Tentativas", "Status", "Data"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-gray-500 text-xs uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr><td colSpan={7} className="text-center py-8 text-gray-500">Carregando...</td></tr>
              )}
              {!isLoading && data?.items?.length === 0 && (
                <tr><td colSpan={7} className="text-center py-8 text-gray-500">Nenhum email encontrado</td></tr>
              )}
              {data?.items?.map((item) => (
                <tr key={item.id} className="border-b border-[#1a1a1a] hover:bg-[#111] transition-colors">
                  <td className="px-4 py-3 text-gray-500">{item.id}</td>
                  <td className="px-4 py-3 text-white">{item.name || "—"}</td>
                  <td className="px-4 py-3 text-gray-300">{item.email || "—"}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-[#1a1a1a] text-gray-400 px-2 py-0.5 rounded uppercase font-semibold">
                      {item.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-center">{item.attempts}</td>
                  <td className="px-4 py-3">{statusBadge(item.status)}</td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                    {new Date(item.createdAt).toLocaleString("pt-BR")}
                  </td>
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

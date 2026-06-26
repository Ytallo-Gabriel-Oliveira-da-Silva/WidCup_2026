import { useAdmin } from "@/contexts/AdminContext";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Search, Users, Download } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function AdminWaitlist() {
  const [, navigate] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAdmin();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const { data, isLoading } = trpc.adminWaitlist.list.useQuery({ page, limit: 20, search });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) navigate("/admin/login");
  }, [isAuthenticated, authLoading, navigate]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      pending: "bg-yellow-400/10 text-yellow-400",
      confirmed: "bg-green-400/10 text-green-400",
      email_sent: "bg-blue-400/10 text-blue-400",
      email_error: "bg-red-400/10 text-red-400",
    };
    const labels: Record<string, string> = {
      pending: "Pendente",
      confirmed: "Confirmado",
      email_sent: "Email Enviado",
      email_error: "Erro Email",
    };
    return (
      <span className={`text-xs px-2 py-0.5 rounded font-semibold ${map[status] || "bg-gray-400/10 text-gray-400"}`}>
        {labels[status] || status}
      </span>
    );
  };

  return (
    <AdminLayout title="Lista de Espera" subtitle="Gerenciar usuários cadastrados">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Buscar por nome ou email..."
              className="bg-[#0d0d0d] border-[#2a2a2a] text-white placeholder:text-gray-600 pl-10 h-10"
            />
          </div>
          <Button type="submit" className="bg-green-400 hover:bg-green-300 text-black font-bold h-10 px-4">
            Buscar
          </Button>
        </form>
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <Users className="w-4 h-4" />
          <span>{data?.total ?? 0} cadastros</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1f1f1f]">
                {["ID", "Nome", "Email", "País", "Data", "Status"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-gray-500 text-xs uppercase tracking-wider font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr><td colSpan={6} className="text-center py-8 text-gray-500">Carregando...</td></tr>
              )}
              {!isLoading && data?.items?.length === 0 && (
                <tr><td colSpan={6} className="text-center py-8 text-gray-500">Nenhum cadastro encontrado</td></tr>
              )}
              {data?.items?.map((user) => (
                <tr key={user.id} className="border-b border-[#1a1a1a] hover:bg-[#111] transition-colors">
                  <td className="px-4 py-3 text-gray-500">{user.id}</td>
                  <td className="px-4 py-3 text-white font-medium">{user.name}</td>
                  <td className="px-4 py-3 text-gray-300">{user.email}</td>
                  <td className="px-4 py-3 text-gray-400">{user.country || "—"}</td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                    {new Date(user.createdAt).toLocaleString("pt-BR")}
                  </td>
                  <td className="px-4 py-3">{statusBadge(user.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && (data.totalPages ?? 0) > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#1f1f1f]">
            <p className="text-gray-500 text-xs">
              Página {page} de {data.totalPages ?? 1} ({data.total} registros)
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="border-[#2a2a2a] text-gray-400 hover:text-white text-xs"
              >
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(data.totalPages ?? 1, p + 1))}
                disabled={page === (data.totalPages ?? 1)}
                className="border-[#2a2a2a] text-gray-400 hover:text-white text-xs"
              >
                Próxima
              </Button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

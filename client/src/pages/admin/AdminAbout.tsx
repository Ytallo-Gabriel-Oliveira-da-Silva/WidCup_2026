import { useAdmin } from "@/contexts/AdminContext";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { Trophy, Info, Code, Heart } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";

export default function AdminAbout() {
  const [, navigate] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAdmin();
  const { data: settings } = trpc.adminSettings.get.useQuery();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) navigate("/admin/login");
  }, [isAuthenticated, authLoading, navigate]);

  return (
    <AdminLayout title="Sobre" subtitle="Informações do sistema">
      <div className="max-w-2xl space-y-5">
        {/* App Info */}
        <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 bg-green-400/10 rounded-xl flex items-center justify-center">
              <Trophy className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <h2 className="text-white font-black text-xl">WidCup 2026</h2>
              <p className="text-gray-500 text-sm">A Copa do Mundo na palma da sua mão</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Versão do App", value: settings?.app_version || "1.0.0" },
              { label: "Versão do Sistema", value: settings?.system_version || "1.0.0" },
              { label: "Status", value: settings?.app_status || "development" },
              { label: "Domínio", value: settings?.domain || "widcup.app" },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-gray-500 text-xs mb-1">{item.label}</p>
                <p className="text-white font-semibold text-sm">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Developer */}
        <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-6">
          <h3 className="text-white font-semibold mb-4">Desenvolvedor</h3>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-400/20 rounded-full flex items-center justify-center text-green-400 font-black text-lg">
              YG
            </div>
            <div>
              <p className="text-white font-bold">{settings?.developer_name || "Ytallo Gabriel"}</p>
              <p className="text-gray-500 text-sm">{settings?.developer_role || "Desenvolvedor Full Stack"}</p>
            </div>
          </div>
        </div>

        {/* Tech Stack */}
        <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Code className="w-4 h-4 text-green-400" />
            <h3 className="text-white font-semibold">Stack Tecnológico</h3>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              "React 19", "TypeScript", "tRPC 11", "Drizzle ORM",
              "Express 4", "Tailwind CSS 4", "MySQL / TiDB", "Framer Motion",
            ].map((tech) => (
              <div key={tech} className="flex items-center gap-2 bg-[#111] rounded-lg px-3 py-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                <span className="text-gray-300 text-sm">{tech}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-gray-600 text-sm">
          <p className="flex items-center justify-center gap-1">
            Feito com <Heart className="w-3 h-3 text-red-500 fill-red-500" /> por Ytallo Gabriel
          </p>
          <p className="mt-1">© {new Date().getFullYear()} WidCup 2026. Todos os direitos reservados.</p>
        </div>
      </div>
    </AdminLayout>
  );
}

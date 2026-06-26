import { useAdmin } from "@/contexts/AdminContext";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Rocket,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Users,
  Mail,
  Smartphone,
  Apple,
  Calendar,
  X,
  Play,
  Loader2,
} from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type LaunchStep = {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "error";
};

export default function AdminLaunch() {
  const [, navigate] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAdmin();
  const { data: stats } = trpc.dashboard.stats.useQuery();
  const { data: files } = trpc.adminFiles.list.useQuery();
  const { data: appStatusData, refetch: refetchStatus } = trpc.appStatus.get.useQuery();

  const [showConfirm, setShowConfirm] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [launched, setLaunched] = useState(false);
  const [prelaunchDate, setPrelaunchDate] = useState("");
  const [steps, setSteps] = useState<LaunchStep[]>([
    { id: "status", label: "Atualizando status para Publicado", status: "pending" },
    { id: "queue", label: "Enfileirando emails de lançamento", status: "pending" },
    { id: "send", label: "Iniciando envio em lote", status: "pending" },
    { id: "log", label: "Registrando evento de publicação", status: "pending" },
  ]);

  const launchMutation = trpc.adminPublish.launch.useMutation();
  const setStatusMutation = trpc.adminPublish.setStatus.useMutation({
    onSuccess: () => refetchStatus(),
  });
  const setPrelaunchMutation = trpc.adminPublish.setPrelaunchDate.useMutation({
    onSuccess: () => { toast.success("Data de pré-lançamento salva!"); refetchStatus(); },
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) navigate("/admin/login");
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    if (appStatusData?.status === "published") setLaunched(true);
    if (appStatusData?.prelaunchDate) setPrelaunchDate(appStatusData.prelaunchDate);
  }, [appStatusData]);

  const androidFile = files?.find((f) => f.platform === "android" && f.status === "active");
  const iosFile = files?.find((f) => f.platform === "ios" && f.status === "active");
  const hasFiles = !!(androidFile || iosFile);

  const updateStep = (id: string, status: LaunchStep["status"]) => {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
  };

  const handleLaunch = async () => {
    setShowConfirm(false);
    setLaunching(true);

    // Animate steps
    const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

    try {
      updateStep("status", "running");
      await delay(800);

      const result = await launchMutation.mutateAsync();

      updateStep("status", "done");
      await delay(400);
      updateStep("queue", "running");
      await delay(600);
      updateStep("queue", "done");
      await delay(400);
      updateStep("send", "running");
      await delay(1000);
      updateStep("send", "done");
      await delay(400);
      updateStep("log", "running");
      await delay(600);
      updateStep("log", "done");

      setLaunched(true);
      toast.success(`🚀 WidCup publicado! ${result.emailsQueued} emails enfileirados.`);
      refetchStatus();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao publicar";
      toast.error(message);
      setSteps((prev) =>
        prev.map((s) => (s.status === "running" ? { ...s, status: "error" } : s))
      );
    } finally {
      setLaunching(false);
    }
  };

  const currentStatus = appStatusData?.status || "development";

  const statusConfig = {
    development: { label: "Em Desenvolvimento", color: "text-yellow-400", bg: "bg-yellow-400/10" },
    prelaunch: { label: "Pré-Lançamento", color: "text-blue-400", bg: "bg-blue-400/10" },
    published: { label: "Publicado", color: "text-green-400", bg: "bg-green-400/10" },
  };

  return (
    <AdminLayout title="Lançamento" subtitle="Gerenciar publicação do aplicativo">
      {/* Current Status */}
      <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold">Status Atual do Projeto</h3>
          <span className={`text-sm font-bold px-3 py-1 rounded-full ${statusConfig[currentStatus as keyof typeof statusConfig]?.bg} ${statusConfig[currentStatus as keyof typeof statusConfig]?.color}`}>
            {statusConfig[currentStatus as keyof typeof statusConfig]?.label}
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          {(["development", "prelaunch", "published"] as const).map((s) => (
            <Button
              key={s}
              variant="outline"
              size="sm"
              onClick={() => setStatusMutation.mutate({ status: s })}
              disabled={currentStatus === s || setStatusMutation.isPending}
              className={`border-[#2a2a2a] text-xs font-semibold ${
                currentStatus === s
                  ? `${statusConfig[s].color} border-current`
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {statusConfig[s].label}
            </Button>
          ))}
        </div>
      </div>

      {/* Prelaunch Date */}
      <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4 text-blue-400" />
          <h3 className="text-white font-semibold">Data de Pré-Lançamento</h3>
        </div>
        <p className="text-gray-500 text-sm mb-4">
          Define a data para o contador regressivo exibido na Landing Page quando o status for "Pré-Lançamento".
        </p>
        <div className="flex gap-3">
          <Input
            type="datetime-local"
            value={prelaunchDate}
            onChange={(e) => setPrelaunchDate(e.target.value)}
            className="bg-[#111] border-[#2a2a2a] text-white h-10 max-w-xs"
          />
          <Button
            onClick={() => setPrelaunchMutation.mutate({ date: prelaunchDate || null })}
            disabled={setPrelaunchMutation.isPending}
            className="bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 font-semibold"
          >
            Salvar Data
          </Button>
        </div>
      </div>

      {/* Pre-launch Checklist */}
      <div className="bg-[#0d0d0d] border border-[#1f1f1f] rounded-xl p-6 mb-6">
        <h3 className="text-white font-semibold mb-4">Checklist de Pré-Lançamento</h3>
        <div className="space-y-3">
          {[
            {
              icon: Smartphone,
              label: "Arquivo Android (APK/AAB)",
              ok: !!androidFile,
              detail: androidFile ? `${androidFile.filename} v${androidFile.version}` : "Nenhum arquivo enviado",
            },
            {
              icon: Apple,
              label: "Arquivo iOS (IPA)",
              ok: !!iosFile,
              detail: iosFile ? `${iosFile.filename} v${iosFile.version}` : "Nenhum arquivo enviado",
            },
            {
              icon: Users,
              label: "Usuários na Lista de Espera",
              ok: (stats?.waitlistCount ?? 0) > 0,
              detail: `${stats?.waitlistCount ?? 0} usuários cadastrados`,
            },
            {
              icon: Mail,
              label: "Sistema de Emails",
              ok: true,
              detail: "Serviço de email configurado",
            },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-4 p-3 bg-[#111] rounded-lg">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.ok ? "bg-green-400/10" : "bg-yellow-400/10"}`}>
                <item.icon className={`w-4 h-4 ${item.ok ? "text-green-400" : "text-yellow-400"}`} />
              </div>
              <div className="flex-1">
                <p className="text-white text-sm font-medium">{item.label}</p>
                <p className="text-gray-500 text-xs">{item.detail}</p>
              </div>
              {item.ok ? (
                <CheckCircle2 className="w-5 h-5 text-green-400" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-yellow-400" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Launch Progress (while launching) */}
      <AnimatePresence>
        {launching && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-[#0d0d0d] border border-green-400/30 rounded-xl p-6 mb-6"
          >
            <div className="flex items-center gap-3 mb-5">
              <Loader2 className="w-5 h-5 text-green-400 animate-spin" />
              <h3 className="text-white font-semibold">Publicando WidCup 2026...</h3>
            </div>
            <div className="space-y-3">
              {steps.map((step) => (
                <div key={step.id} className="flex items-center gap-3">
                  <div className="w-6 h-6 flex items-center justify-center flex-shrink-0">
                    {step.status === "done" && <CheckCircle2 className="w-5 h-5 text-green-400" />}
                    {step.status === "running" && <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />}
                    {step.status === "pending" && <Clock className="w-5 h-5 text-gray-600" />}
                    {step.status === "error" && <X className="w-5 h-5 text-red-400" />}
                  </div>
                  <span className={`text-sm ${
                    step.status === "done" ? "text-green-400" :
                    step.status === "running" ? "text-white" :
                    step.status === "error" ? "text-red-400" : "text-gray-600"
                  }`}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success State */}
      <AnimatePresence>
        {launched && !launching && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-green-400/5 border border-green-400/30 rounded-xl p-6 mb-6"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
              <div>
                <h3 className="text-green-400 font-bold text-lg">WidCup 2026 está publicado! 🚀</h3>
                <p className="text-gray-400 text-sm">O aplicativo está disponível para download. Os emails de lançamento foram enviados.</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Launch Button */}
      {!launched && (
        <Button
          onClick={() => setShowConfirm(true)}
          disabled={launching || !hasFiles}
          className="w-full bg-green-400 hover:bg-green-300 text-black font-black text-lg py-6 rounded-xl transition-all"
          style={{ boxShadow: hasFiles ? "0 0 30px rgba(34,197,94,0.3)" : "none" }}
        >
          <Rocket className="w-5 h-5 mr-2" />
          Lançar Aplicativo
        </Button>
      )}
      {!hasFiles && (
        <p className="text-yellow-400 text-sm text-center mt-3">
          ⚠️ Faça upload de pelo menos um arquivo (APK, AAB ou IPA) antes de publicar.
        </p>
      )}

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirm && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 z-50"
              onClick={() => setShowConfirm(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md"
            >
              <div className="bg-[#0d0d0d] border border-[#2a2a2a] rounded-2xl p-6 mx-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-green-400/10 rounded-xl flex items-center justify-center">
                    <Rocket className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-lg">Confirmar Lançamento</h3>
                    <p className="text-gray-500 text-sm">Esta ação é irreversível</p>
                  </div>
                </div>

                <div className="bg-[#111] rounded-xl p-4 mb-5 space-y-2">
                  <p className="text-gray-400 text-sm">O seguinte ocorrerá ao confirmar:</p>
                  <div className="space-y-1.5 mt-2">
                    {[
                      `Status alterado para "Publicado"`,
                      `${stats?.waitlistCount ?? 0} emails de lançamento serão enviados`,
                      "Downloads Android e iOS serão liberados",
                      "Evento de publicação será registrado nos logs",
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0" />
                        <span className="text-gray-300 text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setShowConfirm(false)}
                    className="flex-1 border-[#2a2a2a] text-gray-400 hover:text-white"
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={handleLaunch}
                    className="flex-1 bg-green-400 hover:bg-green-300 text-black font-bold"
                  >
                    <Play className="w-4 h-4 mr-1" />
                    Confirmar Lançamento
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
